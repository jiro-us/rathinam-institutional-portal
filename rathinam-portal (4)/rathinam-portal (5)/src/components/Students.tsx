import React, { useState, useMemo } from 'react';
import type { TokenStudent, Company, UserWithRole, Permission } from '../types';
import { Module } from '../types';
import { PlusIcon, PencilIcon, TrashIcon, UsersIcon, AcademicCapIcon, MagnifyingGlassIcon } from './icons';

interface StudentsProps {
    students: TokenStudent[];
    onUpdateStudents: (students: TokenStudent[]) => void;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
    activeCompanyId: string;
    companies: Company[];
    currentUser: UserWithRole;
}

const Students: React.FC<StudentsProps> = ({ 
    students, 
    onUpdateStudents, 
    hasPermission, 
    addNotification, 
    activeCompanyId, 
    companies,
    currentUser 
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState<TokenStudent | null>(null);

    const canCreate = hasPermission(Module.FoodToken, 'create');
    const canUpdate = hasPermission(Module.FoodToken, 'update');
    const canDelete = hasPermission(Module.FoodToken, 'delete');

    const filteredStudents = useMemo(() => {
        if (!students) return [];
        return students.filter(student => 
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.department.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [students, searchTerm]);

    const stats = useMemo(() => {
        if (!students) return { totalStudents: 0, activeToday: 0, departments: 0, totalTokensClaimed: 0 };
        
        const totalStudents = students.length;
        const activeToday = 0;
        const departments = new Set(students.map(s => s.department)).size;
        const totalTokensClaimed = students.reduce((sum, s) => sum + s.claimedTokens.length, 0);

        return { totalStudents, activeToday, departments, totalTokensClaimed };
    }, [students]);

    const handleAddStudent = () => {
        setEditingStudent(null);
        setIsModalOpen(true);
    };

    const handleEditStudent = (student: TokenStudent) => {
        setEditingStudent(student);
        setIsModalOpen(true);
    };

    const handleDeleteStudent = (studentId: string) => {
        if (!canDelete) {
            addNotification("Access Denied: You cannot delete students.", 'error');
            return;
        }
        if (window.confirm('Are you sure you want to delete this student?')) {
            onUpdateStudents(students.filter(s => s.id !== studentId));
            addNotification("Student deleted successfully.", "success");
        }
    };

    const handleSaveStudent = (studentData: Omit<TokenStudent, 'id' | 'createdAt' | 'companyId'>) => {
        if (editingStudent) {
            if (!canUpdate) {
                addNotification("Access Denied: You cannot update students.", 'error');
                return;
            }
            const updatedStudent = {
                ...editingStudent,
                ...studentData,
            };
            onUpdateStudents(students.map(s => s.id === editingStudent.id ? updatedStudent : s));
            addNotification("Student updated successfully.", "success");
        } else {
            if (!canCreate) {
                addNotification("Access Denied: You cannot create students.", 'error');
                return;
            }
            const newStudent: TokenStudent = {
                ...studentData,
                id: `student-${Date.now()}`,
                createdAt: new Date().toISOString(),
                companyId: activeCompanyId,
                claimedTokens: [],
            };
            onUpdateStudents([...students, newStudent]);
            addNotification("Student added successfully.", "success");
        }
        setIsModalOpen(false);
        setEditingStudent(null);
    };

    return (
        <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
                <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-md border border-white/10 aspect-square flex flex-col justify-center items-center text-center relative">
                    <div className="text-5xl mb-4">🎫</div>
                    <h3 className="text-sm font-semibold mb-3 opacity-90">Today's Tokens</h3>
                    <div className="text-4xl font-bold mb-3">0</div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-white animate-pulse"></div>
                        <span className="text-xs font-medium opacity-90">🔴 LAST UPDATED</span>
                    </div>
                </div>
                <div className="bg-emerald-600 rounded-2xl p-6 text-white shadow-md border border-white/10 aspect-square flex flex-col justify-center items-center text-center relative">
                    <div className="text-5xl mb-4">💰</div>
                    <h3 className="text-sm font-semibold mb-3 opacity-90">Revenue Today</h3>
                    <div className="text-4xl font-bold mb-3">₹0</div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-white animate-pulse"></div>
                        <span className="text-xs font-medium opacity-90">🔴 LAST UPDATED</span>
                    </div>
                </div>
                <div className="bg-violet-600 rounded-2xl p-6 text-white shadow-md border border-white/10 aspect-square flex flex-col justify-center items-center text-center relative">
                    <div className="text-5xl mb-4">👥</div>
                    <h3 className="text-sm font-semibold mb-3 opacity-90">Active Users</h3>
                    <div className="text-4xl font-bold mb-3">{stats.activeToday}</div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-white/60"></div>
                        <span className="text-xs font-medium opacity-90">⚪ LAST UPDATED</span>
                    </div>
                </div>
                <div className="bg-orange-600 rounded-2xl p-6 text-white shadow-md border border-white/10 aspect-square flex flex-col relative">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold flex items-center gap-2">⚡ Live Activity</h3>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                            <span className="text-xs font-medium">🔴 LIVE</span>
                        </div>
                    </div>
                    <div className="flex-1 space-y-2 overflow-y-auto">
                        <div className="flex items-center gap-2 p-2 rounded-lg bg-white/10 backdrop-blur-sm">
                            <div className="text-lg">🎫</div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-white truncate font-medium">Token FT20252025127-100 issued for...</p>
                                <p className="text-xs text-white/70">18h ago</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 p-2 rounded-lg bg-white/10 backdrop-blur-sm">
                            <div className="text-lg">🎫</div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-white truncate font-medium">Token FT20252025127-099 issued for...</p>
                                <p className="text-xs text-white/70">18h ago</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 p-2 rounded-lg bg-white/10 backdrop-blur-sm">
                            <div className="text-lg">🎫</div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-white truncate font-medium">Token FT20252025127-098 issued for...</p>
                                <p className="text-xs text-white/70">19h ago</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Student Management Section */}
            <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-3xl p-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-purple-400/20 to-transparent rounded-t-3xl"></div>
                
                <div className="relative z-10">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-3">
                            🎓 Student Management
                        </h2>
                        <p className="text-purple-100 text-lg">Manage student records and track their activities</p>
                    </div>

                    <div className="max-w-6xl mx-auto">
                        {/* Search Bar */}
                        <div className="mb-8">
                            <div className="relative">
                                <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by name, email, roll number, or department..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-gray-800/80 text-white rounded-xl border border-gray-600/50 focus:ring-2 focus:ring-purple-400 focus:border-transparent text-lg"
                                />
                            </div>
                        </div>

                        {/* Stats Row */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                            <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-600/30 text-center">
                                <div className="text-2xl font-bold text-white">{stats.totalStudents}</div>
                                <div className="text-sm text-gray-300">Total Students</div>
                            </div>
                            <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-600/30 text-center">
                                <div className="text-2xl font-bold text-green-400">{stats.activeToday}</div>
                                <div className="text-sm text-gray-300">Active Today</div>
                            </div>
                            <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-600/30 text-center">
                                <div className="text-2xl font-bold text-blue-400">{stats.departments}</div>
                                <div className="text-sm text-gray-300">Departments</div>
                            </div>
                            <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-600/30 text-center">
                                <div className="text-2xl font-bold text-orange-400">{stats.totalTokensClaimed}</div>
                                <div className="text-sm text-gray-300">Total Tokens Claimed</div>
                            </div>
                        </div>

                        {/* Students Table */}
                        <div className="bg-gray-800/50 rounded-xl border border-gray-600/30 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-white">
                                    <thead>
                                        <tr className="border-b border-gray-600/50">
                                            <th className="text-left py-4 px-6 font-semibold text-gray-300">Name</th>
                                            <th className="text-left py-4 px-6 font-semibold text-gray-300">Roll No</th>
                                            <th className="text-left py-4 px-6 font-semibold text-gray-300">Email</th>
                                            <th className="text-left py-4 px-6 font-semibold text-gray-300">Department</th>
                                            <th className="text-left py-4 px-6 font-semibold text-gray-300">Tokens</th>
                                            <th className="text-left py-4 px-6 font-semibold text-gray-300">Joined</th>
                                            {(canUpdate || canDelete) && (
                                                <th className="text-left py-4 px-6 font-semibold text-gray-300">Actions</th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredStudents.map((student) => (
                                            <tr key={student.id} className="border-b border-gray-700/50 hover:bg-gray-700/30">
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center">
                                                            <span className="text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
                                                                {student.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-white">{student.name}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6 text-white font-mono">{student.rollNo}</td>
                                                <td className="py-4 px-6 text-white">{student.email}</td>
                                                <td className="py-4 px-6 text-white">{student.department}</td>
                                                <td className="py-4 px-6 text-white">{student.claimedTokens.length}</td>
                                                <td className="py-4 px-6 text-gray-400">{new Date(student.createdAt).toLocaleDateString()}</td>
                                                {(canUpdate || canDelete) && (
                                                    <td className="py-4 px-6">
                                                        <div className="flex items-center space-x-2">
                                                            {canUpdate && (
                                                                <button
                                                                    onClick={() => handleEditStudent(student)}
                                                                    className="text-blue-400 hover:text-blue-300 p-1"
                                                                >
                                                                    <PencilIcon className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                            {canDelete && (
                                                                <button
                                                                    onClick={() => handleDeleteStudent(student.id)}
                                                                    className="text-red-400 hover:text-red-300 p-1"
                                                                >
                                                                    <TrashIcon className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                
                                {filteredStudents.length === 0 && (
                                    <div className="text-center py-12">
                                        <AcademicCapIcon className="mx-auto h-12 w-12 text-gray-400" />
                                        <h3 className="mt-2 text-sm font-medium text-white">No students found</h3>
                                        <p className="mt-1 text-sm text-gray-400">
                                            {searchTerm ? 'Try adjusting your search criteria.' : 'Get started by adding a new student.'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Student Modal */}
            {isModalOpen && (
                <StudentModal
                    student={editingStudent}
                    onSave={handleSaveStudent}
                    onClose={() => {
                        setIsModalOpen(false);
                        setEditingStudent(null);
                    }}
                />
            )}
        </>
    );
};

const StudentModal: React.FC<{
    student: TokenStudent | null;
    onSave: (student: Omit<TokenStudent, 'id' | 'createdAt' | 'companyId'>) => void;
    onClose: () => void;
}> = ({ student, onSave, onClose }) => {
    const [formData, setFormData] = useState({
        name: student?.name || '',
        rollNo: student?.rollNo || '',
        email: student?.email || '',
        department: student?.department || '',
        year: student?.year || '',
        course: student?.course || '',
        password: student?.password || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...formData,
            claimedTokens: student?.claimedTokens || [],
        });
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-xl w-full max-w-md">
                <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-slate-100">
                    {student ? 'Edit Student' : 'Add New Student'}
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Roll Number</label>
                        <input
                            type="text"
                            name="rollNo"
                            value={formData.rollNo}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Department</label>
                        <select
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                        >
                            <option value="">Select Department</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Information Technology">Information Technology</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Mechanical">Mechanical</option>
                            <option value="Civil">Civil</option>
                            <option value="Electrical">Electrical</option>
                        </select>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Year</label>
                            <select
                                name="year"
                                value={formData.year}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                            >
                                <option value="">Select Year</option>
                                <option value="1st Year">1st Year</option>
                                <option value="2nd Year">2nd Year</option>
                                <option value="3rd Year">3rd Year</option>
                                <option value="4th Year">4th Year</option>
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Course</label>
                            <input
                                type="text"
                                name="course"
                                value={formData.course}
                                onChange={handleChange}
                                placeholder="e.g., B.Tech"
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                        />
                    </div>
                    
                    <div className="flex justify-end gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                        >
                            {student ? 'Update' : 'Add'} Student
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Students;