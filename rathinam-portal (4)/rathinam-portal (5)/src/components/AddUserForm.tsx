import React, { useState, useEffect } from 'react';

interface Department {
    id: string;
    name: string;
}

const AddUserForm: React.FC = () => {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [showPassword, setShowPassword] = useState(false);
    const [newUser, setNewUser] = useState({ 
        username: '', 
        email: '', 
        department: '', 
        password: '', 
        role: 'User' 
    });

    useEffect(() => {
        const loadDepartments = () => {
            const savedSettings = localStorage.getItem('foodTokenSettings');
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);
                const depts = settings.departments.map((name: string, index: number) => ({ 
                    id: `dept-${index}`, 
                    name 
                }));
                setDepartments(depts);
                if (depts.length > 0 && !newUser.department) {
                    setNewUser(prev => ({ ...prev, department: depts[0].name }));
                }
            }
        };
        
        loadDepartments();
    }, []);

    const handleCreateUser = () => {
        if (!newUser.username || !newUser.email || !newUser.department || !newUser.password) {
            alert('Please fill all fields');
            return;
        }

        // Call the global function exposed by FoodToken component
        if ((window as any).createFoodTokenUser) {
            (window as any).createFoodTokenUser(newUser);
            setNewUser({ username: '', email: '', department: '', password: '', role: 'User' });
            alert('User created successfully!');
        } else {
            alert('Food Token System not loaded. Please navigate to Food Token System first.');
        }
    };

    return (
        <div className="bg-slate-800 rounded-xl p-6 mt-6">
            <h3 className="text-white text-lg font-semibold mb-6">Add New User</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <div>
                        <label className="block text-white text-sm mb-2">Username</label>
                        <input
                            type="text"
                            value={newUser.username}
                            onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                            className="w-full bg-slate-700 text-white rounded-lg p-3 border border-slate-600 focus:border-blue-500 focus:outline-none"
                            placeholder="Enter username"
                        />
                    </div>
                    <div>
                        <label className="block text-white text-sm mb-2">Email</label>
                        <input
                            type="email"
                            value={newUser.email}
                            onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                            className="w-full bg-slate-700 text-white rounded-lg p-3 border border-slate-600 focus:border-blue-500 focus:outline-none"
                            placeholder="Enter email"
                        />
                    </div>
                    <div>
                        <label className="block text-white text-sm mb-2">Department</label>
                        <select 
                            value={newUser.department} 
                            onChange={(e) => setNewUser({...newUser, department: e.target.value})} 
                            className="w-full bg-slate-700 text-white rounded-lg p-3 border border-slate-600 focus:border-blue-500 focus:outline-none"
                        >
                            <option value="">Select Department</option>
                            {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                        </select>
                    </div>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-white text-sm mb-2">Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={newUser.password}
                                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                                className="w-full bg-slate-700 text-white rounded-lg p-3 border border-slate-600 focus:border-blue-500 focus:outline-none pr-10"
                                placeholder="Enter password"
                            />
                            <button 
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                            >
                                {showPassword ? (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                                    </svg>
                                ) : (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-white text-sm mb-2">Role</label>
                        <select 
                            value={newUser.role} 
                            onChange={(e) => setNewUser({...newUser, role: e.target.value})} 
                            className="w-full bg-slate-700 text-white rounded-lg p-3 border border-slate-600 focus:border-blue-500 focus:outline-none"
                        >
                            <option value="Admin">Admin</option>
                            <option value="User">User</option>
                            <option value="Scanner">Scanner</option>
                        </select>
                    </div>
                    <button 
                        onClick={handleCreateUser}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors"
                    >
                        Create User
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddUserForm;