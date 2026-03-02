import React, { useState, useMemo } from 'react';
import type { FoodToken, FoodDepartment, FoodStudent } from '../../types';

interface FoodTokenReportsProps {
    tokens: FoodToken[];
    departments: FoodDepartment[];
    students: FoodStudent[];
}

const FoodTokenReports: React.FC<FoodTokenReportsProps> = ({
    tokens,
    departments,
    students
}) => {
    const [selectedDepartment, setSelectedDepartment] = useState('all');
    const [selectedMeal, setSelectedMeal] = useState('all');
    const [dateFilter, setDateFilter] = useState('today');

    const filteredTokens = useMemo(() => {
        let filtered = tokens;

        // Date filter
        const today = new Date().toISOString().slice(0, 10);
        const thisWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const thisMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);

        if (dateFilter === 'today') {
            filtered = filtered.filter(t => t.issuedAt.startsWith(today));
        } else if (dateFilter === 'week') {
            filtered = filtered.filter(t => t.issuedAt >= thisWeek);
        } else if (dateFilter === 'month') {
            filtered = filtered.filter(t => t.issuedAt >= thisMonth);
        }

        // Department filter
        if (selectedDepartment !== 'all') {
            filtered = filtered.filter(t => t.userCategory === selectedDepartment);
        }

        // Meal filter
        if (selectedMeal !== 'all') {
            filtered = filtered.filter(t => t.mealType === selectedMeal);
        }

        return filtered;
    }, [tokens, selectedDepartment, selectedMeal, dateFilter]);

    const stats = useMemo(() => {
        const total = filteredTokens.length;
        const used = filteredTokens.filter(t => t.used).length;
        const claimed = filteredTokens.filter(t => t.claimedBy && !t.used).length;
        const available = filteredTokens.filter(t => !t.claimedBy && !t.used).length;
        const expired = filteredTokens.filter(t => t.expiresAt && new Date() > new Date(t.expiresAt) && !t.used).length;
        const totalRevenue = filteredTokens.filter(t => t.used && t.paymentType === 'Paid').reduce((sum, t) => sum + (t.price || 0), 0);

        return { total, used, claimed, available, expired, totalRevenue };
    }, [filteredTokens]);

    const mealTypeStats = useMemo(() => {
        const breakfast = filteredTokens.filter(t => t.mealType === 'Breakfast').length;
        const lunch = filteredTokens.filter(t => t.mealType === 'Lunch').length;
        const dinner = filteredTokens.filter(t => t.mealType === 'Dinner').length;
        return { breakfast, lunch, dinner };
    }, [filteredTokens]);

    const departmentStats = useMemo(() => {
        return departments.map(dept => ({
            name: dept.name,
            total: filteredTokens.filter(t => t.userCategory === dept.name).length,
            used: filteredTokens.filter(t => t.userCategory === dept.name && t.used).length
        })).filter(d => d.total > 0);
    }, [filteredTokens, departments]);

    const exportToCSV = () => {
        const csv = [
            ['Token ID', 'Meal Type', 'Department', 'Payment Type', 'Price', 'Status', 'Issued At', 'Claimed By', 'Used At'].join(','),
            ...filteredTokens.map(t => [
                t.id,
                t.mealType,
                t.userCategory,
                t.paymentType,
                t.price || 0,
                t.used ? 'Used' : (t.claimedBy ? 'Claimed' : 'Available'),
                new Date(t.issuedAt).toLocaleString(),
                t.claimedBy || 'N/A',
                t.usedAt ? new Date(t.usedAt).toLocaleString() : 'N/A'
            ].join(','))
        ].join('\n');
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `food-token-report-${dateFilter}-${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="p-6">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    📊 Food Token Reports & Analytics
                </h2>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Date Range
                        </label>
                        <select
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="all">All Time</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Department
                        </label>
                        <select
                            value={selectedDepartment}
                            onChange={(e) => setSelectedDepartment(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="all">All Departments</option>
                            {departments.map(d => (
                                <option key={d.id} value={d.name}>{d.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Meal Type
                        </label>
                        <select
                            value={selectedMeal}
                            onChange={(e) => setSelectedMeal(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="all">All Meals</option>
                            <option value="Breakfast">Breakfast</option>
                            <option value="Lunch">Lunch</option>
                            <option value="Dinner">Dinner</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={exportToCSV}
                            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                        >
                            📥 Export CSV
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <span className="text-2xl">🎫</span>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Tokens</p>
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.total}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <span className="text-2xl">✅</span>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Used</p>
                            <p className="text-2xl font-semibold text-green-600 dark:text-green-400">{stats.used}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <span className="text-2xl">🎯</span>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Claimed</p>
                            <p className="text-2xl font-semibold text-blue-600 dark:text-blue-400">{stats.claimed}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <span className="text-2xl">📦</span>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Available</p>
                            <p className="text-2xl font-semibold text-gray-600 dark:text-gray-400">{stats.available}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <span className="text-2xl">⏰</span>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Expired</p>
                            <p className="text-2xl font-semibold text-red-600 dark:text-red-400">{stats.expired}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <span className="text-2xl">💰</span>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Revenue</p>
                            <p className="text-2xl font-semibold text-green-600 dark:text-green-400">₹{stats.totalRevenue}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Meal Type Distribution */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Meal Type Distribution</h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">🌅 Breakfast</span>
                            <span className="font-medium text-gray-900 dark:text-white">{mealTypeStats.breakfast}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">🍱 Lunch</span>
                            <span className="font-medium text-gray-900 dark:text-white">{mealTypeStats.lunch}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">🌙 Dinner</span>
                            <span className="font-medium text-gray-900 dark:text-white">{mealTypeStats.dinner}</span>
                        </div>
                    </div>
                </div>

                {/* Department Usage */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Department Usage</h3>
                    <div className="space-y-3">
                        {departmentStats.map(dept => (
                            <div key={dept.name} className="flex items-center justify-between">
                                <span className="text-sm text-gray-600 dark:text-gray-400">{dept.name}</span>
                                <div className="text-right">
                                    <span className="font-medium text-gray-900 dark:text-white">{dept.used}/{dept.total}</span>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                        {dept.total > 0 ? Math.round((dept.used / dept.total) * 100) : 0}% used
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Tokens Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Tokens</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left font-medium text-gray-900 dark:text-gray-100">Token ID</th>
                                <th className="px-6 py-3 text-left font-medium text-gray-900 dark:text-gray-100">Meal</th>
                                <th className="px-6 py-3 text-left font-medium text-gray-900 dark:text-gray-100">Department</th>
                                <th className="px-6 py-3 text-left font-medium text-gray-900 dark:text-gray-100">Status</th>
                                <th className="px-6 py-3 text-left font-medium text-gray-900 dark:text-gray-100">Student</th>
                                <th className="px-6 py-3 text-left font-medium text-gray-900 dark:text-gray-100">Price</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {filteredTokens.slice(0, 20).map((token, index) => (
                                <tr key={token.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-700'}>
                                    <td className="px-6 py-4 font-mono text-xs text-gray-900 dark:text-gray-100">{token.id}</td>
                                    <td className="px-6 py-4 text-gray-900 dark:text-gray-100">{token.mealType}</td>
                                    <td className="px-6 py-4 text-gray-900 dark:text-gray-100">{token.userCategory}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                            token.used 
                                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                : token.claimedBy
                                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                                        }`}>
                                            {token.used ? 'Used' : token.claimedBy ? 'Claimed' : 'Available'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-900 dark:text-gray-100">
                                        {token.studentName || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-gray-900 dark:text-gray-100">₹{token.price || 0}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default FoodTokenReports;