import React, { useState, useEffect } from 'react';
import type { FoodToken, FoodMealType, FoodPaymentType, FoodDepartment, FoodStudent, FoodUser } from '../../types';
import LiveStats from './LiveStats';
import RealTimeActivity from './RealTimeActivity';
import TokenGenerator from './TokenGenerator';
import ReportsAnalytics from './ReportsAnalytics';
import UserManagement from './UserManagement';
import StudentManagement from './StudentManagement';
import Settings from './Settings';

interface AdminDashboardProps {
    currentUser: FoodUser;
    onLogout: () => void;
    onNavigateBack: () => void;
    onNavigate?: (view: string) => void;
}

type AdminView = 'dashboard' | 'generator' | 'reports' | 'users' | 'students' | 'settings';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, onLogout, onNavigateBack, onNavigate }) => {
    const [view, setView] = useState<AdminView>('dashboard');
    const [tokens, setTokens] = useState<FoodToken[]>([]);
    const [students, setStudents] = useState<FoodStudent[]>([]);
    const [users, setUsers] = useState<FoodUser[]>([]);
    const [departments, setDepartments] = useState<FoodDepartment[]>([]);
    const [lastUpdate, setLastUpdate] = useState(Date.now());

    // Initialize data
    useEffect(() => {
        const initialDepartments = [
            { id: 'dept-1', name: 'RPS' },
            { id: 'dept-2', name: 'KPM' },
            { id: 'dept-3', name: 'RTC' },
            { id: 'dept-4', name: 'RCAS' },
            { id: 'dept-5', name: 'Admin' },
            { id: 'dept-6', name: 'Chairman Office' },
            { id: 'dept-7', name: 'HR' }
        ];
        setDepartments(initialDepartments);

        // Load users from database first, then localStorage fallback
        const loadUsers = async () => {
            try {
                const { supabase } = await import('../../lib/supabase');
                const { data: dbUsers, error } = await supabase.from('users').select('*');
                
                if (!error && dbUsers && dbUsers.length > 0) {
                    const users = dbUsers.map(u => ({
                        id: u.id,
                        username: u.username,
                        password: u.password,
                        email: u.email,
                        role: u.role,
                        department: u.department,
                        isEnabled: u.is_enabled !== false,
                        lastLogin: u.last_login
                    }));
                    setUsers(users);
                    localStorage.setItem('food-users', JSON.stringify(users));
                    return;
                }
            } catch (error) {
                console.error('Database load error:', error);
            }
            
            // Fallback to localStorage or defaults
            const savedUsers = localStorage.getItem('food-users');
            if (savedUsers) {
                try {
                    const parsedUsers = JSON.parse(savedUsers);
                    setUsers(parsedUsers);
                } catch (error) {
                    console.error('Error loading users:', error);
                    createDefaultUsers();
                }
            } else {
                createDefaultUsers();
            }
        };
        
        const createDefaultUsers = () => {
            const defaultUsers: FoodUser[] = [
                { id: 'food-admin', username: 'admin', password: 'admin123', role: 'Admin' as any, isEnabled: true, lastLogin: new Date().toISOString() },
                { id: 'food-scanner', username: 'scanner', password: 'scanner123', role: 'Scanner' as any, isEnabled: true },
                { id: 'food-user', username: 'user', password: 'user123', role: 'User' as any, isEnabled: true }
            ];
            setUsers(defaultUsers);
            localStorage.setItem('food-users', JSON.stringify(defaultUsers));
        };
        
        loadUsers();
    }, []);

    // Load tokens, students, and users with real-time sync
    useEffect(() => {
        const loadData = async () => {
            // Load tokens from Supabase first
            try {
                const { supabase } = await import('../../lib/supabase');
                const { data: dbTokens, error } = await supabase
                    .from('tokens')
                    .select('*')
                    .order('issued_at', { ascending: false });
                
                if (!error && dbTokens && dbTokens.length > 0) {
                    const mappedTokens = dbTokens.map(t => ({
                        id: t.token_number,
                        mealType: t.meal_type,
                        userCategory: t.department,
                        paymentType: t.payment_type,
                        price: t.price,
                        reason: t.reason,
                        issuedAt: t.issued_at,
                        issuedBy: t.issued_by,
                        expiresAt: t.expires_at,
                        used: t.used,
                        usedAt: t.used_at,
                        claimedBy: t.claimed_by,
                        claimedAt: t.claimed_at,
                        studentName: t.student_name,
                        studentRollNo: t.student_roll_no,
                        status: t.used ? 'used' : t.claimed_by ? 'claimed' : 'available'
                    }));
                    setTokens(mappedTokens);
                    localStorage.setItem('food-tokens', JSON.stringify(mappedTokens));
                    console.log(`✅ Loaded ${mappedTokens.length} tokens from Supabase`);
                } else {
                    console.log('No tokens in database, loading from localStorage');
                    loadFromLocalStorage();
                }
            } catch (error) {
                console.error('Database load error:', error);
                loadFromLocalStorage();
            }
        };
        
        const loadFromLocalStorage = () => {
            const savedTokens = localStorage.getItem('food-tokens');
            if (savedTokens) {
                try {
                    const parsedTokens = JSON.parse(savedTokens);
                    setTokens(parsedTokens);
                } catch (error) {
                    console.error('Error loading tokens:', error);
                    setTokens([]);
                }
            } else {
                setTokens([]);
            }

            const savedStudents = localStorage.getItem('students');
            if (savedStudents) {
                try {
                    const parsedStudents = JSON.parse(savedStudents);
                    setStudents(parsedStudents);
                } catch (error) {
                    console.error('Error loading students:', error);
                    setStudents([]);
                }
            } else {
                setStudents([]);
            }

            const savedUsers = localStorage.getItem('food-users');
            if (savedUsers) {
                try {
                    const parsedUsers = JSON.parse(savedUsers);
                    setUsers(parsedUsers);
                } catch (error) {
                    console.error('Error loading users:', error);
                }
            }
        };

        loadData();
        
        // Listen for localStorage changes from other components
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'food-tokens') {
                loadData();
                setLastUpdate(Date.now());
            } else if (e.key === 'students') {
                const savedStudents = localStorage.getItem('students');
                if (savedStudents) {
                    try {
                        setStudents(JSON.parse(savedStudents));
                    } catch (error) {
                        console.error('Error loading students:', error);
                    }
                }
                setLastUpdate(Date.now());
            } else if (e.key === 'food-users') {
                const savedUsers = localStorage.getItem('food-users');
                if (savedUsers) {
                    try {
                        setUsers(JSON.parse(savedUsers));
                    } catch (error) {
                        console.error('Error loading users:', error);
                    }
                }
                setLastUpdate(Date.now());
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        
        const interval = setInterval(async () => {
            try {
                const { supabase } = await import('../../lib/supabase');
                const { data: dbTokens } = await supabase
                    .from('tokens')
                    .select('*')
                    .order('issued_at', { ascending: false });
                
                if (dbTokens && dbTokens.length > 0) {
                    const mappedTokens = dbTokens.map(t => ({
                        id: t.token_number,
                        mealType: t.meal_type,
                        userCategory: t.department,
                        paymentType: t.payment_type,
                        price: t.price,
                        reason: t.reason,
                        issuedAt: t.issued_at,
                        issuedBy: t.issued_by,
                        expiresAt: t.expires_at,
                        used: t.used,
                        usedAt: t.used_at,
                        claimedBy: t.claimed_by,
                        claimedAt: t.claimed_at,
                        studentName: t.student_name,
                        studentRollNo: t.student_roll_no,
                        status: t.used ? 'used' : t.claimed_by ? 'claimed' : 'available'
                    }));
                    setTokens(mappedTokens);
                }
            } catch (error) {
                console.error('Error reloading tokens:', error);
            }
            
            const savedStudents = localStorage.getItem('students');
            if (savedStudents) {
                try {
                    const parsedStudents = JSON.parse(savedStudents);
                    setStudents(parsedStudents);
                } catch (error) {
                    console.error('Error loading students:', error);
                }
            }
            
            setLastUpdate(Date.now());
        }, 2000);

        return () => {
            clearInterval(interval);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const addToken = async (tokenData: Partial<FoodToken>): Promise<FoodToken> => {
        const now = new Date();
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        const tokenId = `FT${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}-${String(timestamp).slice(-6)}${random}`;
        
        const price = tokenData.paymentType === 'Paid' ? getMealPrice(tokenData.mealType!) : 0;
        
        const newToken: FoodToken = {
            id: tokenId,
            mealType: tokenData.mealType!,
            userCategory: tokenData.userCategory!,
            paymentType: tokenData.paymentType!,
            price: price,
            reason: tokenData.reason,
            issuedAt: now.toISOString(),
            issuedBy: currentUser.username,
            expiresAt: tokenData.expiresAt || getDefaultExpiry().toISOString(),
            used: false,
            status: 'available'
        };

        setTokens(prevTokens => {
            const updatedTokens = [newToken, ...prevTokens];
            localStorage.setItem('food-tokens', JSON.stringify(updatedTokens));
            return updatedTokens;
        });
        
        try {
            const { DatabaseSync } = await import('../../services/DatabaseSync');
            await DatabaseSync.syncTokens([newToken]);
        } catch (error) {
            console.error('Failed to sync token:', error);
        }

        setLastUpdate(Date.now());
        return newToken;
    };

    const getMealPrice = (mealType: FoodMealType): number => {
        const prices = {
            'Breakfast': 20,
            'Lunch': 30,
            'Dinner': 25
        };
        return prices[mealType] || 0;
    };

    const getDefaultExpiry = (): Date => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    };

    const renderDashboard = () => (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <LiveStats tokens={tokens} users={users} lastUpdate={lastUpdate} />
                <RealTimeActivity tokens={tokens} users={users} lastUpdate={lastUpdate} />
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Recent Tokens</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700">
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Token ID</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Meal</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Department</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Type</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Status</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Issued</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {tokens.slice(0, 10).map(token => (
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
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                            token.used 
                                                ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                                : token.claimedBy
                                                    ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400'
                                                    : new Date(token.expiresAt) < new Date()
                                                        ? 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                                        : 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                        }`}>
                                            {token.used ? 'Used' : token.claimedBy ? 'Claimed' : new Date(token.expiresAt) < new Date() ? 'Expired' : 'Available'}
                                        </span>
                                    </td>
                                    <td className="p-3 text-sm text-slate-600 dark:text-slate-400">
                                        {new Date(token.issuedAt).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const renderView = () => {
        switch (view) {
            case 'generator':
                return <TokenGenerator departments={departments} onAddToken={addToken} />;
            case 'reports':
                return <ReportsAnalytics tokens={tokens} departments={departments} students={students} />;
            case 'users':
                return <UserManagement users={users} setUsers={setUsers} />;
            case 'students':
                return <StudentManagement students={students} setStudents={setStudents} tokens={tokens} departments={departments} />;
            case 'settings':
                return <Settings />;
            default:
                return renderDashboard();
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6 mb-6">
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                        Food Token Management
                    </h1>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6 mb-6">
                    <nav className="flex flex-wrap gap-2">
                        {[
                            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
                            { id: 'generator', label: 'Token Generator', icon: '🎫' },
                            { id: 'reports', label: 'Reports & Analytics', icon: '📈' },
                            { id: 'users', label: 'User Management', icon: '👥' },
                            { id: 'students', label: 'Student Management', icon: '🎓' },
                            { id: 'settings', label: 'Settings', icon: '⚙️' }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setView(tab.id as AdminView)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                                    view === tab.id
                                        ? 'bg-indigo-100 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
                                }`}
                            >
                                <span>{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {renderView()}
            </div>
        </div>
    );
};

export default AdminDashboard;