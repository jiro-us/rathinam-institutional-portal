import React, { useState, useMemo, useRef, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FoodToken as Token, PaymentType, MealType, Department } from '../types';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { MEAL_TYPES } from '../constants';

interface ReportsAnalyticsProps {
    departments: Department[];
    tokens?: Token[];
}

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#f97316'];

const todayISO = () => new Date().toISOString().split('T')[0];

const ReportsAnalytics: React.FC<ReportsAnalyticsProps> = ({ departments, tokens: propTokens }) => {
    const [tokens, setTokens] = useState<Token[]>(propTokens || []);
    
    useEffect(() => {
        if (propTokens) {
            setTokens(propTokens);
        }
    }, [propTokens]);

    const [activeTab, setActiveTab] = useState<'overview' | 'daily' | 'department' | 'reason' | 'detailed'>('overview');
    const [dailyDate, setDailyDate] = useState(todayISO());
    const [startDate, setStartDate] = useState(todayISO());
    const [endDate, setEndDate] = useState(todayISO());
    const [mealFilter, setMealFilter] = useState<MealType | 'All'>('All');
    const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
    const exportMenuRef = useRef<HTMLDivElement>(null);
    
    // Detailed report filters
    const [detailedFilters, setDetailedFilters] = useState({
        department: 'All',
        mealType: 'All',
        paymentType: 'All',
        status: 'All', // All, Used, Unused, Expired
        dateFrom: '2020-01-01', // Start from 2020 to catch all tokens
        dateTo: todayISO(),
        searchTerm: '',
        issuedBy: 'All',
        claimedBy: 'All'
    });

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
                setIsExportMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredTokensByDateRange = useMemo(() => {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        return tokens.filter(t => {
            const tokenDate = new Date(t.issuedAt);
            return tokenDate >= start && tokenDate <= end;
        });
    }, [tokens, startDate, endDate]);

    const overviewStats = useMemo(() => {
        const totalRevenue = tokens.reduce((sum: number, t: any) => sum + (t.price || 0), 0);
        const usedTokens = tokens.filter((t: any) => t.used).length;
        const unusedTokens = tokens.length - usedTokens;
        const expiredTokens = tokens.filter((t: any) => t.expiresAt && new Date(t.expiresAt) < new Date() && !t.used).length;
        const validTokens = tokens.filter((t: any) => !t.used && (!t.expiresAt || new Date(t.expiresAt) >= new Date())).length;
        
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            return date.toISOString().split('T')[0];
        });
        const dailyData = last7Days.map(date => ({
            date: date.slice(5),
            count: tokens.filter(t => t.issuedAt.startsWith(date)).length
        }));
        const mealData = MEAL_TYPES.map(meal => ({
            name: meal,
            value: tokens.filter(t => t.mealType === meal).length
        })).filter(d => d.value > 0);
        const deptData = departments.map(dept => ({
            name: dept.name,
            value: tokens.filter(t => t.userCategory === dept.name).length
        })).filter(d => d.value > 0);

        return { totalTokens: tokens.length, totalRevenue, usedTokens, unusedTokens, expiredTokens, validTokens, dailyData, mealData, deptData };
    }, [tokens, departments]);

    const dailySummaryData = useMemo(() => {
        let dailyTokens = tokens.filter(t => t.issuedAt.startsWith(dailyDate));
        if (mealFilter !== 'All') {
            dailyTokens = dailyTokens.filter(t => t.mealType === mealFilter);
        }
        return MEAL_TYPES.map(meal => {
            const mealTokens = dailyTokens.filter(t => t.mealType === meal);
            const paidTokens = mealTokens.filter(t => t.paymentType === PaymentType.Paid);
            const revenue = paidTokens.reduce((sum, token) => sum + (token.price || 0), 0);
            return { meal, total: mealTokens.length, paid: paidTokens.length, free: mealTokens.filter(t => t.paymentType === PaymentType.Free).length, revenue };
        }).filter(d => mealFilter === 'All' || d.meal === mealFilter);
    }, [tokens, dailyDate, mealFilter]);

    const departmentWiseData = useMemo(() => {
        return departments.map(dept => {
            const catTokens = filteredTokensByDateRange.filter(t => t.userCategory === dept.name);
            return {
                name: dept.name,
                total: catTokens.length,
                paid: catTokens.filter(t => t.paymentType === PaymentType.Paid).length,
                free: catTokens.filter(t => t.paymentType === PaymentType.Free).length,
            };
        }).filter(d => d.total > 0);
    }, [filteredTokensByDateRange, departments]);

    const reasonWiseData = useMemo(() => {
        const freeTokens = filteredTokensByDateRange.filter(t => t.paymentType === PaymentType.Free);
        const reasonCounts = freeTokens.reduce((acc, token) => {
            const reason = token.reason || 'Unspecified';
            acc[reason] = (acc[reason] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        return Object.entries(reasonCounts).map(([name, value]) => ({ name, value }));
    }, [filteredTokensByDateRange]);
    
    // Detailed filtered tokens
    const detailedFilteredTokens = useMemo(() => {
        let filtered = tokens;
        
        // Date range filter
        const startDate = new Date(detailedFilters.dateFrom);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(detailedFilters.dateTo);
        endDate.setHours(23, 59, 59, 999);
        
        filtered = filtered.filter(t => {
            const tokenDate = new Date(t.issuedAt);
            const inRange = tokenDate >= startDate && tokenDate <= endDate;
            return inRange;
        });
        
        // Department filter
        if (detailedFilters.department !== 'All') {
            filtered = filtered.filter(t => t.userCategory === detailedFilters.department);
        }
        
        // Meal type filter
        if (detailedFilters.mealType !== 'All') {
            filtered = filtered.filter(t => t.mealType === detailedFilters.mealType);
        }
        
        // Payment type filter
        if (detailedFilters.paymentType !== 'All') {
            filtered = filtered.filter(t => t.paymentType === detailedFilters.paymentType);
        }
        
        // Status filter
        if (detailedFilters.status !== 'All') {
            const now = new Date();
            filtered = filtered.filter(t => {
                if (detailedFilters.status === 'Used') return t.used;
                if (detailedFilters.status === 'Unused') return !t.used;
                if (detailedFilters.status === 'Expired') return !t.used && t.expiresAt && new Date(t.expiresAt) < now;
                if (detailedFilters.status === 'Valid') return !t.used && (!t.expiresAt || new Date(t.expiresAt) >= now);
                return true;
            });
        }
        
        // Issued by filter
        if (detailedFilters.issuedBy !== 'All') {
            filtered = filtered.filter(t => t.issuedBy === detailedFilters.issuedBy);
        }
        
        // Claimed by filter
        if (detailedFilters.claimedBy !== 'All') {
            if (detailedFilters.claimedBy === 'Students') {
                filtered = filtered.filter(t => t.claimedBy && !t.claimedBy.startsWith('GUEST'));
            } else if (detailedFilters.claimedBy === 'Guests') {
                filtered = filtered.filter(t => t.claimedBy && t.claimedBy.startsWith('GUEST'));
            } else if (detailedFilters.claimedBy === 'Unclaimed') {
                filtered = filtered.filter(t => !t.claimedBy);
            }
        }
        
        // Search term filter
        if (detailedFilters.searchTerm.trim()) {
            const search = detailedFilters.searchTerm.toLowerCase();
            filtered = filtered.filter(t => 
                t.id.toLowerCase().includes(search) ||
                (t.studentName && t.studentName.toLowerCase().includes(search)) ||
                (t.studentRollNo && t.studentRollNo.toLowerCase().includes(search)) ||
                (t.reason && t.reason.toLowerCase().includes(search))
            );
        }
        
        return filtered.sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime());
    }, [tokens, detailedFilters]);
    
    // Get unique values for filter dropdowns
    const uniqueIssuers = useMemo(() => {
        const issuers = [...new Set(tokens.map(t => t.issuedBy).filter(Boolean))];
        return issuers.sort();
    }, [tokens]);

    const handleExport = (format: 'csv' | 'excel' | 'pdf') => {
        let data: any[] = [];
        let headers: string[] = [];
        let filenamePrefix = 'report';
        let title = '';

        switch (activeTab) {
            case 'daily':
                headers = ['Meal Type', 'Total', 'Paid', 'Free', 'Revenue'];
                data = dailySummaryData.map(d => ({ [headers[0]]: d.meal, [headers[1]]: d.total, [headers[2]]: d.paid, [headers[3]]: d.free, [headers[4]]: `₹${d.revenue.toFixed(2)}` }));
                filenamePrefix = `daily_${dailyDate}`;
                title = 'Daily Summary Report';
                break;
            case 'department':
                headers = ['Institution', 'Total', 'Paid', 'Free'];
                data = departmentWiseData.map(d => ({ [headers[0]]: d.name, [headers[1]]: d.total, [headers[2]]: d.paid, [headers[3]]: d.free }));
                filenamePrefix = `institution_${startDate}_to_${endDate}`;
                title = 'Institution-Wise Report';
                break;
            case 'reason':
                headers = ['Reason', 'Count'];
                data = reasonWiseData.map(d => ({ [headers[0]]: d.name, [headers[1]]: d.value }));
                filenamePrefix = `reason_${startDate}_to_${endDate}`;
                title = 'Reason-Wise Report';
                break;
            case 'detailed':
                headers = ['Token ID', 'Meal Type', 'Institution', 'Payment Type', 'Price', 'Status', 'Issued At', 'Issued By', 'Claimed By', 'Name', 'Used At', 'Reason'];
                data = detailedFilteredTokens.map(t => ({
                    [headers[0]]: t.id,
                    [headers[1]]: t.mealType,
                    [headers[2]]: t.userCategory,
                    [headers[3]]: t.paymentType,
                    [headers[4]]: t.price ? `₹${t.price}` : 'Free',
                    [headers[5]]: t.used ? 'Used' : (!t.expiresAt || new Date(t.expiresAt) >= new Date() ? 'Valid' : 'Expired'),
                    [headers[6]]: new Date(t.issuedAt).toLocaleString(),
                    [headers[7]]: t.issuedBy || 'System',
                    [headers[8]]: t.claimedBy ? (t.claimedBy.startsWith('GUEST') ? 'Guest' : 'Student') : 'Unclaimed',
                    [headers[9]]: t.studentName || '-',
                    [headers[10]]: t.usedAt ? new Date(t.usedAt).toLocaleString() : '-',
                    [headers[11]]: t.reason || '-'
                }));
                filenamePrefix = `detailed_${detailedFilters.dateFrom}_to_${detailedFilters.dateTo}`;
                title = 'Detailed Token Report';
                break;
            default:
                headers = ['Metric', 'Value'];
                data = [{ [headers[0]]: 'Total Tokens', [headers[1]]: overviewStats.totalTokens }, { [headers[0]]: 'Total Revenue', [headers[1]]: `₹${overviewStats.totalRevenue.toFixed(2)}` }];
                filenamePrefix = 'overview';
                title = 'Overview Report';
        }

        if (!data || data.length === 0) {
            alert("No data to export.");
            return;
        }

        if (format === 'csv') {
            const csvContent = [headers.join(','), ...data.map(row => headers.map(header => `"${String(row[header]).replace(/"/g, '""')}"`).join(','))].join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `${filenamePrefix}.csv`;
            link.click();
            URL.revokeObjectURL(link.href);
        } else if (format === 'excel') {
            const XLSX = (window as any).XLSX;
            if (!XLSX) { alert("Excel export library not available."); return; }
            const ws = XLSX.utils.json_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Report");
            XLSX.writeFile(wb, `${filenamePrefix}.xlsx`);
        } else if (format === 'pdf') {
            const { jsPDF } = (window as any).jspdf;
            const doc = new jsPDF();
            doc.text(title, 14, 16);
            doc.setFontSize(10);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
            (doc as any).autoTable({ startY: 28, head: [headers], body: data.map(row => headers.map(header => row[header])), theme: 'striped', headStyles: { fillColor: [139, 92, 246] } });
            doc.save(`${filenamePrefix}.pdf`);
        }
        setIsExportMenuOpen(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-2">
                {[{ id: 'overview', label: '📊 Overview' }, { id: 'daily', label: '📅 Daily' }, { id: 'department', label: '🏢 Institution' }, { id: 'reason', label: '📝 Reason' }, { id: 'detailed', label: '📋 Detailed Report' }].map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === tab.id ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'overview' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
                            <h3 className="text-sm font-semibold mb-2 opacity-90">🎫 Total Tokens</h3>
                            <p className="text-4xl font-bold">{overviewStats.totalTokens}</p>
                            <p className="text-xs mt-2 opacity-75">All time issued</p>
                        </div>
                        <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl p-6 text-white">
                            <h3 className="text-sm font-semibold mb-2 opacity-90">✅ Used Tokens</h3>
                            <p className="text-4xl font-bold">{overviewStats.usedTokens}</p>
                            <p className="text-xs mt-2 opacity-75">{overviewStats.totalTokens > 0 ? ((overviewStats.usedTokens / overviewStats.totalTokens) * 100).toFixed(1) : 0}% utilization</p>
                        </div>
                        <div className="bg-gradient-to-br from-orange-600 to-orange-800 rounded-2xl p-6 text-white">
                            <h3 className="text-sm font-semibold mb-2 opacity-90">⏰ Expired Tokens</h3>
                            <p className="text-4xl font-bold">{overviewStats.expiredTokens}</p>
                            <p className="text-xs mt-2 opacity-75">Unused & expired</p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-6 text-white">
                            <h3 className="text-sm font-semibold mb-2 opacity-90">🟢 Valid Tokens</h3>
                            <p className="text-4xl font-bold">{overviewStats.validTokens}</p>
                            <p className="text-xs mt-2 opacity-75">Active & unused</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6 text-white">
                            <h3 className="text-lg font-semibold mb-2">💰 Total Revenue</h3>
                            <p className="text-4xl font-bold">₹{overviewStats.totalRevenue.toFixed(2)}</p>
                            <p className="text-sm mt-2 opacity-75">From paid tokens</p>
                        </div>
                        <div className="bg-gradient-to-br from-cyan-600 to-cyan-800 rounded-2xl p-6 text-white">
                            <h3 className="text-lg font-semibold mb-2">📈 Token Status</h3>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span>Unused:</span>
                                    <span className="font-bold">{overviewStats.unusedTokens} ({overviewStats.totalTokens > 0 ? ((overviewStats.unusedTokens / overviewStats.totalTokens) * 100).toFixed(1) : 0}%)</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Used:</span>
                                    <span className="font-bold">{overviewStats.usedTokens} ({overviewStats.totalTokens > 0 ? ((overviewStats.usedTokens / overviewStats.totalTokens) * 100).toFixed(1) : 0}%)</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Expired:</span>
                                    <span className="font-bold">{overviewStats.expiredTokens} ({overviewStats.totalTokens > 0 ? ((overviewStats.expiredTokens / overviewStats.totalTokens) * 100).toFixed(1) : 0}%)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-800 rounded-2xl p-6">
                            <h3 className="text-xl font-bold text-white mb-4">Meal Distribution</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={overviewStats.mealData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                        {overviewStats.mealData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="bg-gray-800 rounded-2xl p-6">
                            <h3 className="text-xl font-bold text-white mb-4">Institution Distribution</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={overviewStats.deptData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" stroke="#fff" />
                                    <YAxis stroke="#fff" />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#8b5cf6" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="bg-gray-800 rounded-2xl p-6">
                        <h3 className="text-xl font-bold text-white mb-4">7-Day Trend</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={overviewStats.dailyData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" stroke="#fff" />
                                <YAxis stroke="#fff" />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {activeTab === 'daily' && (
                <div className="bg-gray-800 rounded-2xl p-6">
                    <div className="flex gap-4 mb-6">
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Date</label>
                            <input type="date" value={dailyDate} onChange={e => setDailyDate(e.target.value)} className="bg-gray-700 p-2 rounded-lg text-white" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Meal Type</label>
                            <select value={mealFilter} onChange={e => setMealFilter(e.target.value as any)} className="bg-gray-700 p-2 rounded-lg text-white">
                                <option value="All">All Meals</option>
                                {MEAL_TYPES.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                    </div>
                    <table className="w-full text-sm text-left text-gray-400">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-700">
                            <tr>
                                <th className="px-6 py-3">Meal</th>
                                <th className="px-6 py-3">Total</th>
                                <th className="px-6 py-3">Paid</th>
                                <th className="px-6 py-3">Free</th>
                                <th className="px-6 py-3">Revenue</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dailySummaryData.map(row => (
                                <tr key={row.meal} className="bg-gray-800 border-b border-gray-700">
                                    <th className="px-6 py-4 font-medium text-white">{row.meal}</th>
                                    <td className="px-6 py-4">{row.total}</td>
                                    <td className="px-6 py-4">{row.paid}</td>
                                    <td className="px-6 py-4">{row.free}</td>
                                    <td className="px-6 py-4">₹{row.revenue.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'department' && (
                <div className="bg-gray-800 rounded-2xl p-6">
                    <div className="flex gap-4 mb-6">
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Start Date</label>
                            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-gray-700 p-2 rounded-lg text-white" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">End Date</label>
                            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-gray-700 p-2 rounded-lg text-white" />
                        </div>
                    </div>
                    <table className="w-full text-sm text-left text-gray-400">
                        <thead className="text-xs text-gray-300 uppercase bg-gray-700">
                            <tr>
                                <th className="px-6 py-3">Institution</th>
                                <th className="px-6 py-3">Total</th>
                                <th className="px-6 py-3">Paid</th>
                                <th className="px-6 py-3">Free</th>
                            </tr>
                        </thead>
                        <tbody>
                            {departmentWiseData.map(row => (
                                <tr key={row.name} className="bg-gray-800 border-b border-gray-700">
                                    <th className="px-6 py-4 font-medium text-white">{row.name}</th>
                                    <td className="px-6 py-4">{row.total}</td>
                                    <td className="px-6 py-4">{row.paid}</td>
                                    <td className="px-6 py-4">{row.free}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'reason' && (
                <div className="bg-gray-800 rounded-2xl p-6">
                    <div className="flex gap-4 mb-6">
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Start Date</label>
                            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-gray-700 p-2 rounded-lg text-white" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">End Date</label>
                            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-gray-700 p-2 rounded-lg text-white" />
                        </div>
                    </div>
                    {reasonWiseData.length === 0 ? (
                        <p className="text-center text-gray-400 py-10">No free tokens in this period.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={400}>
                            <PieChart>
                                <Pie data={reasonWiseData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} label>
                                    {reasonWiseData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            )}
            
            {activeTab === 'detailed' && (
                <div className="space-y-6">
                    {/* Advanced Filters */}
                    <div className="bg-gray-800 rounded-2xl p-6">
                        <h3 className="text-xl font-bold text-white mb-4">🔍 Advanced Filters</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">From Date</label>
                                <input 
                                    type="date" 
                                    value={detailedFilters.dateFrom} 
                                    onChange={e => setDetailedFilters(prev => ({...prev, dateFrom: e.target.value}))}
                                    className="w-full bg-gray-700 p-2 rounded-lg text-white text-sm" 
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">To Date</label>
                                <input 
                                    type="date" 
                                    value={detailedFilters.dateTo} 
                                    onChange={e => setDetailedFilters(prev => ({...prev, dateTo: e.target.value}))}
                                    className="w-full bg-gray-700 p-2 rounded-lg text-white text-sm" 
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Institution</label>
                                <select 
                                    value={detailedFilters.department} 
                                    onChange={e => setDetailedFilters(prev => ({...prev, department: e.target.value}))}
                                    className="w-full bg-gray-700 p-2 rounded-lg text-white text-sm"
                                >
                                    <option value="All">All Institutions</option>
                                    {departments.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Meal Type</label>
                                <select 
                                    value={detailedFilters.mealType} 
                                    onChange={e => setDetailedFilters(prev => ({...prev, mealType: e.target.value}))}
                                    className="w-full bg-gray-700 p-2 rounded-lg text-white text-sm"
                                >
                                    <option value="All">All Meals</option>
                                    {MEAL_TYPES.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Payment Type</label>
                                <select 
                                    value={detailedFilters.paymentType} 
                                    onChange={e => setDetailedFilters(prev => ({...prev, paymentType: e.target.value}))}
                                    className="w-full bg-gray-700 p-2 rounded-lg text-white text-sm"
                                >
                                    <option value="All">All Types</option>
                                    <option value="Paid">Paid</option>
                                    <option value="Free">Free</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Status</label>
                                <select 
                                    value={detailedFilters.status} 
                                    onChange={e => setDetailedFilters(prev => ({...prev, status: e.target.value}))}
                                    className="w-full bg-gray-700 p-2 rounded-lg text-white text-sm"
                                >
                                    <option value="All">All Status</option>
                                    <option value="Used">Used</option>
                                    <option value="Unused">Unused</option>
                                    <option value="Valid">Valid</option>
                                    <option value="Expired">Expired</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Issued By</label>
                                <select 
                                    value={detailedFilters.issuedBy} 
                                    onChange={e => setDetailedFilters(prev => ({...prev, issuedBy: e.target.value}))}
                                    className="w-full bg-gray-700 p-2 rounded-lg text-white text-sm"
                                >
                                    <option value="All">All Issuers</option>
                                    {uniqueIssuers.map(issuer => <option key={issuer} value={issuer}>{issuer}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-gray-400 block mb-1">Claimed By</label>
                                <select 
                                    value={detailedFilters.claimedBy} 
                                    onChange={e => setDetailedFilters(prev => ({...prev, claimedBy: e.target.value}))}
                                    className="w-full bg-gray-700 p-2 rounded-lg text-white text-sm"
                                >
                                    <option value="All">All</option>
                                    <option value="Students">Students</option>
                                    <option value="Guests">Guests</option>
                                    <option value="Unclaimed">Unclaimed</option>
                                </select>
                            </div>
                        </div>
                        <div className="mt-4">
                            <label className="text-xs text-gray-400 block mb-1">Search (Token ID, Student Name, Roll No, Reason)</label>
                            <input 
                                type="text" 
                                value={detailedFilters.searchTerm} 
                                onChange={e => setDetailedFilters(prev => ({...prev, searchTerm: e.target.value}))}
                                placeholder="Search tokens..."
                                className="w-full bg-gray-700 p-2 rounded-lg text-white text-sm" 
                            />
                        </div>
                        <div className="mt-4 flex gap-2">
                            <button 
                                onClick={() => setDetailedFilters({
                                    department: 'All',
                                    mealType: 'All',
                                    paymentType: 'All',
                                    status: 'All',
                                    dateFrom: '2020-01-01',
                                    dateTo: todayISO(),
                                    searchTerm: '',
                                    issuedBy: 'All',
                                    claimedBy: 'All'
                                })}
                                className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg text-sm transition-all"
                            >
                                🔄 Reset Filters
                            </button>
                            <div className="text-sm text-gray-400 flex items-center">
                                Showing {detailedFilteredTokens.length} of {tokens.length} tokens
                            </div>
                        </div>
                    </div>
                    
                    {/* Detailed Table */}
                    <div className="bg-gray-800 rounded-2xl p-6">
                        <h3 className="text-xl font-bold text-white mb-4">📋 Token Details</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-400">
                                <thead className="text-xs text-gray-300 uppercase bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-3">Token ID</th>
                                        <th className="px-4 py-3">Meal</th>
                                        <th className="px-4 py-3">Institution</th>
                                        <th className="px-4 py-3">Type</th>
                                        <th className="px-4 py-3">Price</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Issued</th>
                                        <th className="px-4 py-3">Issued By</th>
                                        <th className="px-4 py-3">Claimed By</th>
                                        <th className="px-4 py-3">Name</th>
                                        <th className="px-4 py-3">Used At</th>
                                        <th className="px-4 py-3">Reason</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {detailedFilteredTokens.length === 0 ? (
                                        <tr>
                                            <td colSpan={12} className="px-4 py-8 text-center text-gray-500">
                                                {tokens.length === 0 ? 'No tokens available. Generate some tokens first.' : 'No tokens found matching the filters'}
                                            </td>
                                        </tr>
                                    ) : (
                                        detailedFilteredTokens.map(token => {
                                            const isExpired = !token.used && token.expiresAt && new Date(token.expiresAt) < new Date();
                                            const isValid = !token.used && (!token.expiresAt || new Date(token.expiresAt) >= new Date());
                                            
                                            return (
                                                <tr key={token.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-750">
                                                    <td className="px-4 py-3 font-mono text-xs">{token.id}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 rounded text-xs ${
                                                            token.mealType === 'Breakfast' ? 'bg-orange-500/20 text-orange-300' :
                                                            token.mealType === 'Lunch' ? 'bg-green-500/20 text-green-300' :
                                                            'bg-purple-500/20 text-purple-300'
                                                        }`}>
                                                            {token.mealType}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-xs">{token.userCategory}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 rounded text-xs ${
                                                            token.paymentType === 'Paid' ? 'bg-blue-500/20 text-blue-300' : 'bg-gray-500/20 text-gray-300'
                                                        }`}>
                                                            {token.paymentType}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">{token.price ? `₹${token.price}` : 'Free'}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 rounded text-xs ${
                                                            token.used ? 'bg-green-500/20 text-green-300' :
                                                            isExpired ? 'bg-red-500/20 text-red-300' :
                                                            isValid ? 'bg-yellow-500/20 text-yellow-300' :
                                                            'bg-gray-500/20 text-gray-300'
                                                        }`}>
                                                            {token.used ? 'Used' : isExpired ? 'Expired' : isValid ? 'Valid' : 'Unknown'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-xs">{new Date(token.issuedAt).toLocaleDateString()}</td>
                                                    <td className="px-4 py-3 text-xs">{token.issuedBy || 'System'}</td>
                                                    <td className="px-4 py-3 text-xs">
                                                        {token.claimedBy ? 
                                                            (token.claimedBy.startsWith('GUEST') ? 
                                                                <span className="text-orange-300">Guest</span> : 
                                                                <span className="text-blue-300">Student</span>
                                                            ) : 
                                                            <span className="text-gray-500">Unclaimed</span>
                                                        }
                                                    </td>
                                                    <td className="px-4 py-3 text-xs">{token.studentName || '-'}</td>
                                                    <td className="px-4 py-3 text-xs">{token.usedAt ? new Date(token.usedAt).toLocaleDateString() : '-'}</td>
                                                    <td className="px-4 py-3 text-xs">{token.reason || '-'}</td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportsAnalytics;