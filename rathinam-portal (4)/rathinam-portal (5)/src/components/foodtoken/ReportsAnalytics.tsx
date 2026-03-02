import React, { useState, useMemo } from 'react';
import type { FoodToken, FoodDepartment, FoodStudent } from '../../types';

interface ReportsAnalyticsProps {
    tokens: FoodToken[];
    departments: FoodDepartment[];
    students: FoodStudent[];
}

type ReportType = 'overview' | 'daily' | 'institution' | 'reason' | 'detailed';

const todayISO = () => new Date().toISOString().split('T')[0];

const ReportsAnalytics: React.FC<ReportsAnalyticsProps> = ({ tokens, departments, students }) => {
    const [reportType, setReportType] = useState<ReportType>('overview');
    const [dateFilter, setDateFilter] = useState(todayISO());
    const [startDate, setStartDate] = useState(todayISO());
    const [endDate, setEndDate] = useState(todayISO());
    
    // Detailed report filters
    const [detailedFilters, setDetailedFilters] = useState({
        department: 'All',
        mealType: 'All',
        paymentType: 'All',
        status: 'All',
        dateFrom: '2020-01-01',
        dateTo: todayISO(),
        searchTerm: '',
        issuedBy: 'All',
        claimedBy: 'All'
    });

    const filteredTokens = useMemo(() => {
        if (reportType === 'daily' || reportType === 'detailed') {
            return tokens.filter(t => t.issuedAt.startsWith(dateFilter));
        } else {
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            return tokens.filter(t => {
                const tokenDate = new Date(t.issuedAt);
                return tokenDate >= start && tokenDate <= end;
            });
        }
    }, [tokens, reportType, dateFilter, startDate, endDate]);

    const overviewStats = useMemo(() => {
        const totalRevenue = tokens.reduce((sum: number, t: any) => sum + (t.price || 0), 0);
        const usedTokens = tokens.filter((t: any) => t.used).length;
        const unusedTokens = tokens.length - usedTokens;
        const expiredTokens = tokens.filter((t: any) => t.expiresAt && new Date(t.expiresAt) < new Date() && !t.used).length;
        const validTokens = tokens.filter((t: any) => !t.used && (!t.expiresAt || new Date(t.expiresAt) >= new Date())).length;
        
        return { totalTokens: tokens.length, totalRevenue, usedTokens, unusedTokens, expiredTokens, validTokens };
    }, [tokens]);

    const dailySummary = useMemo(() => {
        const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];
        return mealTypes.map(meal => {
            const mealTokens = filteredTokens.filter(t => t.mealType === meal);
            const paidTokens = mealTokens.filter(t => t.paymentType === 'Paid');
            const revenue = paidTokens.reduce((sum, token) => sum + (token.price || 0), 0);
            return {
                meal,
                total: mealTokens.length,
                paid: paidTokens.length,
                free: mealTokens.filter(t => t.paymentType === 'Free').length,
                revenue: revenue
            };
        });
    }, [filteredTokens]);

    const departmentWise = useMemo(() => {
        return departments.map(dept => {
            const deptTokens = filteredTokens.filter(t => t.userCategory === dept.name);
            return {
                name: dept.name,
                total: deptTokens.length,
                paid: deptTokens.filter(t => t.paymentType === 'Paid').length,
                free: deptTokens.filter(t => t.paymentType === 'Free').length,
            };
        }).filter(d => d.total > 0);
    }, [filteredTokens, departments]);

    const reasonWise = useMemo(() => {
        const freeTokens = filteredTokens.filter(t => t.paymentType === 'Free');
        const reasonCounts = freeTokens.reduce((acc, token) => {
            const reason = token.reason || 'Unspecified';
            acc[reason] = (acc[reason] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        return Object.entries(reasonCounts).map(([name, value]) => ({ name, value }));
    }, [filteredTokens]);
    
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
            return tokenDate >= startDate && tokenDate <= endDate;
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

    const exportToCSV = (data: any[], filename: string) => {
        if (data.length === 0) return;
        
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => `"${row[header]}"`).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const renderOverview = () => (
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
        </div>
    );

    const renderDailyReport = () => (
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Meal Type</th>
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Total</th>
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Paid</th>
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Free</th>
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Revenue</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {dailySummary.map(row => (
                        <tr key={row.meal} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                            <td className="p-3 font-medium">{row.meal}</td>
                            <td className="p-3">{row.total}</td>
                            <td className="p-3">{row.paid}</td>
                            <td className="p-3">{row.free}</td>
                            <td className="p-3">₹{row.revenue.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderDepartmentReport = () => (
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Department</th>
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Total</th>
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Paid</th>
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Free</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {departmentWise.map(row => (
                        <tr key={row.name} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                            <td className="p-3 font-medium">{row.name}</td>
                            <td className="p-3">{row.total}</td>
                            <td className="p-3">{row.paid}</td>
                            <td className="p-3">{row.free}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderReasonReport = () => (
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Reason</th>
                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Count</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {reasonWise.map(row => (
                        <tr key={row.name} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                            <td className="p-3 font-medium">{row.name}</td>
                            <td className="p-3">{row.value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const getReportData = () => {
        switch (reportType) {
            case 'overview': return [overviewStats];
            case 'daily': return dailySummary;
            case 'institution': return departmentWise;
            case 'reason': return reasonWise;
            case 'detailed': return detailedFilteredTokens;
            default: return [];
        }
    };

    const reportTitles = {
        overview: 'System Overview',
        daily: 'Daily Summary Report',
        institution: 'Institution-wise Report',
        reason: 'Reason-wise Report (Free Tokens)',
        detailed: 'Detailed Token Report'
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                        📊 Reports & Analytics
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400">
                        {reportTitles[reportType]}
                    </p>
                </div>
                <button
                    onClick={() => exportToCSV(getReportData(), `${reportType}_report_${dateFilter}`)}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2"
                >
                    📥 Export CSV
                </button>
            </div>

            {/* Report Type Selector */}
            <div className="flex flex-wrap gap-2 mb-6">
                {[
                    { id: 'overview', label: 'Overview', icon: '📊' },
                    { id: 'daily', label: 'Daily', icon: '📅' },
                    { id: 'institution', label: 'Institution', icon: '🏢' },
                    { id: 'reason', label: 'Reason', icon: '📝' },
                    { id: 'detailed', label: 'Detailed Report', icon: '📋' }
                ].map((type) => (
                    <button
                        key={type.id}
                        onClick={() => setReportType(type.id as ReportType)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                            reportType === type.id
                                ? 'bg-indigo-100 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                    >
                        <span>{type.icon}</span>
                        {type.label}
                    </button>
                ))}
            </div>

            {/* Date Filters */}
            {reportType !== 'overview' && (
                <div className="flex flex-wrap gap-4 mb-6 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    {(reportType === 'daily') ? (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Date
                            </label>
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                            />
                        </div>
                    ) : reportType !== 'detailed' ? (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                />
                            </div>
                        </>
                    ) : null}
                </div>
            )}

            {/* Report Content */}
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                {reportType === 'overview' && renderOverview()}
                {reportType === 'daily' && renderDailyReport()}
                {reportType === 'institution' && renderDepartmentReport()}
                {reportType === 'reason' && renderReasonReport()}
                {reportType === 'detailed' && (
                    <div className="space-y-6">
                        {/* Advanced Filters */}
                        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">🔍 Advanced Filters</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">From Date</label>
                                    <input 
                                        type="date" 
                                        value={detailedFilters.dateFrom} 
                                        onChange={e => setDetailedFilters(prev => ({...prev, dateFrom: e.target.value}))}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">To Date</label>
                                    <input 
                                        type="date" 
                                        value={detailedFilters.dateTo} 
                                        onChange={e => setDetailedFilters(prev => ({...prev, dateTo: e.target.value}))}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Institution</label>
                                    <select 
                                        value={detailedFilters.department} 
                                        onChange={e => setDetailedFilters(prev => ({...prev, department: e.target.value}))}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    >
                                        <option value="All">All Institutions</option>
                                        {departments.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Meal Type</label>
                                    <select 
                                        value={detailedFilters.mealType} 
                                        onChange={e => setDetailedFilters(prev => ({...prev, mealType: e.target.value}))}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    >
                                        <option value="All">All Meals</option>
                                        <option value="Breakfast">Breakfast</option>
                                        <option value="Lunch">Lunch</option>
                                        <option value="Dinner">Dinner</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Payment Type</label>
                                    <select 
                                        value={detailedFilters.paymentType} 
                                        onChange={e => setDetailedFilters(prev => ({...prev, paymentType: e.target.value}))}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    >
                                        <option value="All">All Types</option>
                                        <option value="Paid">Paid</option>
                                        <option value="Free">Free</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                                    <select 
                                        value={detailedFilters.status} 
                                        onChange={e => setDetailedFilters(prev => ({...prev, status: e.target.value}))}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    >
                                        <option value="All">All Status</option>
                                        <option value="Used">Used</option>
                                        <option value="Unused">Unused</option>
                                        <option value="Valid">Valid</option>
                                        <option value="Expired">Expired</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Issued By</label>
                                    <select 
                                        value={detailedFilters.issuedBy} 
                                        onChange={e => setDetailedFilters(prev => ({...prev, issuedBy: e.target.value}))}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    >
                                        <option value="All">All Issuers</option>
                                        {uniqueIssuers.map(issuer => <option key={issuer} value={issuer}>{issuer}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Claimed By</label>
                                    <select 
                                        value={detailedFilters.claimedBy} 
                                        onChange={e => setDetailedFilters(prev => ({...prev, claimedBy: e.target.value}))}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    >
                                        <option value="All">All</option>
                                        <option value="Students">Students</option>
                                        <option value="Guests">Guests</option>
                                        <option value="Unclaimed">Unclaimed</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Search (Token ID, Student Name, Roll No, Reason)</label>
                                <input 
                                    type="text" 
                                    value={detailedFilters.searchTerm} 
                                    onChange={e => setDetailedFilters(prev => ({...prev, searchTerm: e.target.value}))}
                                    placeholder="Search tokens..."
                                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100" 
                                />
                            </div>
                            <div className="mt-4 flex gap-2 items-center">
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
                                    className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm transition-colors"
                                >
                                    🔄 Reset Filters
                                </button>
                                <div className="text-sm text-slate-600 dark:text-slate-400">
                                    Showing {detailedFilteredTokens.length} of {tokens.length} tokens
                                </div>
                            </div>
                        </div>
                        
                        {/* Detailed Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-700">
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Token ID</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Meal</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Institution</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Type</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Price</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Status</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Issued</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Issued By</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Claimed By</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Name</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Used At</th>
                                        <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Reason</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                    {detailedFilteredTokens.length === 0 ? (
                                        <tr>
                                            <td colSpan={12} className="p-8 text-center text-slate-500 dark:text-slate-400">
                                                {tokens.length === 0 ? 'No tokens available. Generate some tokens first.' : 'No tokens found matching the filters'}
                                            </td>
                                        </tr>
                                    ) : (
                                        detailedFilteredTokens.map(token => {
                                            const isExpired = !token.used && token.expiresAt && new Date(token.expiresAt) < new Date();
                                            const isValid = !token.used && (!token.expiresAt || new Date(token.expiresAt) >= new Date());
                                            
                                            return (
                                                <tr key={token.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                                    <td className="p-3 font-mono text-sm">{token.id}</td>
                                                    <td className="p-3">
                                                        <span className="flex items-center gap-2">
                                                            {token.mealType === 'Breakfast' ? '🌅' : token.mealType === 'Lunch' ? '🌞' : '🌙'}
                                                            {token.mealType}
                                                        </span>
                                                    </td>
                                                    <td className="p-3">{token.userCategory}</td>
                                                    <td className="p-3">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            token.paymentType === 'Paid' 
                                                                ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                                                : 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                                        }`}>
                                                            {token.paymentType}
                                                        </span>
                                                    </td>
                                                    <td className="p-3">{token.price ? `₹${token.price}` : 'Free'}</td>
                                                    <td className="p-3">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            token.used 
                                                                ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                                                : isExpired
                                                                    ? 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                                                    : isValid
                                                                        ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                                                        : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400'
                                                        }`}>
                                                            {token.used ? 'Used' : isExpired ? 'Expired' : isValid ? 'Valid' : 'Unknown'}
                                                        </span>
                                                    </td>
                                                    <td className="p-3 text-sm">{new Date(token.issuedAt).toLocaleDateString()}</td>
                                                    <td className="p-3">{token.issuedBy || 'System'}</td>
                                                    <td className="p-3">
                                                        {token.claimedBy ? 
                                                            (token.claimedBy.startsWith('GUEST') ? 
                                                                <span className="text-orange-600 dark:text-orange-400">Guest</span> : 
                                                                <span className="text-blue-600 dark:text-blue-400">Student</span>
                                                            ) : 
                                                            <span className="text-slate-500 dark:text-slate-400">Unclaimed</span>
                                                        }
                                                    </td>
                                                    <td className="p-3">{token.studentName || '-'}</td>
                                                    <td className="p-3 text-sm">{token.usedAt ? new Date(token.usedAt).toLocaleDateString() : '-'}</td>
                                                    <td className="p-3">{token.reason || '-'}</td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReportsAnalytics;