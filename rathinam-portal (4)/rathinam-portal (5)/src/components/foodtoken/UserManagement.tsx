import React, { useState, useEffect } from 'react';
import type { FoodUser } from '../../types';
import { loadFoodUsersFromSupabase } from '../../services/foodUserService';

interface UserManagementProps {
    users: FoodUser[];
    setUsers: React.Dispatch<React.SetStateAction<FoodUser[]>>;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, setUsers }) => {
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingUser, setEditingUser] = useState<FoodUser | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        email: '',
        role: 'User' as any,
        department: '',
        isEnabled: true
    });

    // Load users from Supabase on component mount
    useEffect(() => {
        const loadUsers = async () => {
            const supabaseUsers = await loadFoodUsersFromSupabase();
            if (supabaseUsers.length > 0) {
                setUsers(supabaseUsers);
            }
        };
        loadUsers();
    }, [setUsers]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        try {
            const { supabase } = await import('../../lib/supabase');
            
            if (editingUser) {
                const { error } = await supabase
                    .from('users')
                    .update({
                        username: formData.username,
                        password: formData.password,
                        email: formData.email,
                        role: formData.role,
                        department: formData.department,
                        is_enabled: formData.isEnabled
                    })
                    .eq('id', editingUser.id);
                
                if (error) throw error;
                
                setUsers(users.map(user => 
                    user.id === editingUser.id ? { ...user, ...formData } : user
                ));
                setEditingUser(null);
            } else {
                const { data, error } = await supabase
                    .from('users')
                    .insert([{
                        username: formData.username,
                        password: formData.password,
                        email: formData.email,
                        role: formData.role,
                        department: formData.department,
                        is_enabled: formData.isEnabled
                    }])
                    .select()
                    .single();
                
                if (error) throw error;
                
                const newUser: FoodUser = {
                    id: data.id,
                    username: data.username,
                    password: data.password,
                    email: data.email,
                    role: data.role,
                    department: data.department,
                    isEnabled: data.is_enabled
                };
                setUsers([...users, newUser]);
            }
        } catch (error: any) {
            console.error('Database Error:', error);
            alert(`Failed to save user: ${error.message}`);
            return;
        }
        
        setFormData({
            username: '',
            password: '',
            email: '',
            role: 'User' as any,
            department: '',
            isEnabled: true
        });
        setShowAddForm(false);
    };

    const handleEdit = (user: FoodUser) => {
        setEditingUser(user);
        setFormData({
            username: user.username,
            password: user.password,
            email: user.email || '',
            role: user.role,
            department: user.department || '',
            isEnabled: user.isEnabled
        });
        setShowAddForm(true);
    };

    const handleDelete = async (userId: string) => {
        const userToDelete = users.find(u => u.id === userId);
        if (!userToDelete) return;
        
        if (userToDelete.role === 'Admin' && users.filter(u => u.role === 'Admin').length === 1) {
            alert('Cannot delete the last admin user!');
            return;
        }
        
        if (window.confirm(`Delete user "${userToDelete.username}"?`)) {
            try {
                const { supabase } = await import('../../lib/supabase');
                const { error } = await supabase.from('users').delete().eq('id', userId);
                
                if (error) throw error;
                setUsers(users.filter(user => user.id !== userId));
            } catch (error: any) {
                alert(`Failed to delete user: ${error.message}`);
            }
        }
    };

    const toggleUserStatus = async (userId: string) => {
        const user = users.find(u => u.id === userId);
        if (!user) return;
        
        try {
            const { supabase } = await import('../../lib/supabase');
            const { error } = await supabase
                .from('users')
                .update({ is_enabled: !user.isEnabled })
                .eq('id', userId);
            
            if (error) throw error;
            
            setUsers(users.map(u => 
                u.id === userId ? { ...u, isEnabled: !u.isEnabled } : u
            ));
        } catch (error: any) {
            alert(`Failed to update user status: ${error.message}`);
        }
    };

    const getRoleColor = (role: string) => {
        switch (role) {
            case 'Admin': return 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400';
            case 'Scanner': return 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400';
            case 'User': return 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400';
            default: return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400';
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                        👥 User Management
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400">
                        Manage system users and their permissions
                    </p>
                </div>
                <button
                    onClick={() => {
                        setShowAddForm(true);
                        setEditingUser(null);
                        setFormData({
                            username: '',
                            password: '',
                            email: '',
                            role: 'User' as any,
                            department: '',
                            isEnabled: true
                        });
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2"
                >
                    ➕ Add User
                </button>
            </div>

            {/* Add/Edit Form */}
            {showAddForm && (
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-6 mb-6">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                        {editingUser ? 'Edit User' : 'Add New User'}
                    </h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Username
                            </label>
                            <input
                                type="text"
                                value={formData.username}
                                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                                    className="w-full px-3 py-2 pr-10 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                >
                                    {showPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Email (Optional)
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Role
                            </label>
                            <select
                                value={formData.role}
                                onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as any }))}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                            >
                                <option value="User">User</option>
                                <option value="Scanner">Scanner</option>
                                <option value="Admin">Admin</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Institution/Department
                            </label>
                            <select
                                value={formData.department}
                                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                            >
                                <option value="">Select Institution</option>
                                <option value="RPS">RPS</option>
                                <option value="KPM">KPM</option>
                                <option value="RTC">RTC</option>
                                <option value="RCAS">RCAS</option>
                                <option value="Admin">Admin</option>
                                <option value="Chairman Office">Chairman Office</option>
                                <option value="HR">HR</option>
                            </select>
                        </div>
                        <div>
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={formData.isEnabled}
                                    onChange={(e) => setFormData(prev => ({ ...prev, isEnabled: e.target.checked }))}
                                    className="w-4 h-4 rounded"
                                />
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                    User Enabled
                                </span>
                            </label>
                        </div>
                        <div className="md:col-span-2 flex gap-3">
                            <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                            >
                                {editingUser ? 'Update User' : 'Add User'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowAddForm(false);
                                    setEditingUser(null);
                                }}
                                className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Users Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700">
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Username</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Email</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Role</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Institution</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Status</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {users.map(user => (
                            <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                <td className="p-3 font-medium">{user.username}</td>
                                <td className="p-3">{user.email || '-'}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="p-3">{user.department || '-'}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        user.isEnabled 
                                            ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                            : 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                    }`}>
                                        {user.isEnabled ? 'Active' : 'Disabled'}
                                    </span>
                                </td>
                                <td className="p-3">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(user)}
                                            className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 text-sm"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => toggleUserStatus(user.id)}
                                            className="text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300 text-sm"
                                        >
                                            {user.isEnabled ? 'Disable' : 'Enable'}
                                        </button>
                                        <button
                                            onClick={() => handleDelete(user.id)}
                                            className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagement;