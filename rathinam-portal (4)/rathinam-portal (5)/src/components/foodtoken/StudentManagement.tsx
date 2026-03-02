import React, { useState } from 'react';
import type { FoodStudent, FoodToken, FoodDepartment } from '../../types';

interface StudentManagementProps {
    students: FoodStudent[];
    setStudents: React.Dispatch<React.SetStateAction<FoodStudent[]>>;
    tokens: FoodToken[];
    departments: FoodDepartment[];
}

const StudentManagement: React.FC<StudentManagementProps> = ({ students, setStudents, tokens, departments }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingStudent, setEditingStudent] = useState<FoodStudent | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        rollNo: '',
        email: '',
        department: '',
        password: ''
    });

    const filteredStudents = students.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            student.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            student.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDepartment = !selectedDepartment || student.department === selectedDepartment;
        return matchesSearch && matchesDepartment;
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingStudent) {
            // Update existing student
            const updatedStudents = students.map(student => 
                student.id === editingStudent.id 
                    ? { ...student, ...formData }
                    : student
            );
            setStudents(updatedStudents);
            localStorage.setItem('students', JSON.stringify(updatedStudents));
            
            // Sync to database
            import('../../services/DatabaseSync').then(({ DatabaseSync }) => {
                DatabaseSync.syncStudents(updatedStudents);
            });
            
            setEditingStudent(null);
        } else {
            // Add new student
            const newStudent: FoodStudent = {
                id: `student-${Date.now()}`,
                ...formData,
                claimedTokens: [],
                createdAt: new Date().toISOString()
            };
            const updatedStudents = [...students, newStudent];
            setStudents(updatedStudents);
            localStorage.setItem('students', JSON.stringify(updatedStudents));
            
            // Sync to database
            import('../../services/DatabaseSync').then(({ DatabaseSync }) => {
                DatabaseSync.syncStudents(updatedStudents);
            });
        }
        
        // Reset form
        setFormData({
            name: '',
            rollNo: '',
            email: '',
            department: '',
            password: ''
        });
        setShowAddForm(false);
    };

    const handleEdit = (student: FoodStudent) => {
        setEditingStudent(student);
        setFormData({
            name: student.name,
            rollNo: student.rollNo,
            email: student.email,
            department: student.department,
            password: student.password
        });
        setShowAddForm(true);
    };

    const handleCleanupDatabase = async () => {
        if (!window.confirm('This will delete all students from the database that are not in your current list. Continue?')) {
            return;
        }
        
        try {
            const { supabase } = await import('../../lib/supabase');
            const { data: dbStudents } = await supabase.from('students').select('email');
            
            if (!dbStudents) return;
            
            const currentEmails = students.map(s => s.email);
            const toDelete = dbStudents.filter(db => !currentEmails.includes(db.email));
            
            let deleted = 0;
            for (const student of toDelete) {
                const { error } = await supabase.from('students').delete().eq('email', student.email);
                if (!error) deleted++;
            }
            
            alert(`Deleted ${deleted} old students from database.`);
        } catch (error) {
            alert('Cleanup failed');
        }
    };

    const handleDelete = async (studentId: string) => {
        if (window.confirm('Are you sure you want to delete this student?')) {
            const student = students.find(s => s.id === studentId);
            if (!student) return;
            
            console.log('Attempting to delete student:', student);
            
            // Delete from database first
            try {
                const { supabase } = await import('../../lib/supabase');
                
                // Try deleting by email
                let { data, error } = await supabase
                    .from('students')
                    .delete()
                    .eq('email', student.email);
                
                if (error) {
                    console.error('Delete by email failed:', error);
                    // Try by roll_no as fallback
                    const result = await supabase
                        .from('students')
                        .delete()
                        .eq('roll_no', student.rollNo);
                    
                    if (result.error) {
                        console.error('Delete by roll_no also failed:', result.error);
                        alert(`Failed to delete from database: ${result.error.message}`);
                        return;
                    }
                    console.log('✅ Student deleted by roll_no:', student.rollNo);
                } else {
                    console.log('✅ Student deleted by email:', student.email);
                }
            } catch (error) {
                console.error('Database delete error:', error);
                alert('Failed to delete from database');
                return;
            }
            
            // Only update local state if database delete succeeded
            const updatedStudents = students.filter(s => s.id !== studentId);
            setStudents(updatedStudents);
            localStorage.setItem('students', JSON.stringify(updatedStudents));
        }
    };

    const getStudentTokenStats = (student: FoodStudent) => {
        const studentTokens = tokens.filter(token => token.claimedBy === student.email);
        return {
            total: studentTokens.length,
            used: studentTokens.filter(token => token.used).length,
            pending: studentTokens.filter(token => !token.used).length
        };
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                        🎓 Student Management
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400">
                        Manage student accounts and track token usage
                    </p>
                </div>
                <button
                    onClick={() => {
                        setShowAddForm(true);
                        setEditingStudent(null);
                        setFormData({
                            name: '',
                            rollNo: '',
                            email: '',
                            department: departments[0]?.name || '',
                            password: ''
                        });
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2"
                >
                    ➕ Add Student
                </button>
                <button
                    onClick={handleCleanupDatabase}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                    🗑️ Cleanup DB
                </button>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex-1 min-w-64">
                    <input
                        type="text"
                        placeholder="Search by name, roll number, or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                    />
                </div>
                <div>
                    <select
                        value={selectedDepartment}
                        onChange={(e) => setSelectedDepartment(e.target.value)}
                        className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                    >
                        <option value="">All Departments</option>
                        {departments.map(dept => (
                            <option key={dept.id} value={dept.name}>{dept.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Add/Edit Form */}
            {showAddForm && (
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-6 mb-6">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                        {editingStudent ? 'Edit Student' : 'Add New Student'}
                    </h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Roll Number
                            </label>
                            <input
                                type="text"
                                value={formData.rollNo}
                                onChange={(e) => setFormData(prev => ({ ...prev, rollNo: e.target.value }))}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                College Email
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                placeholder="student@rathinam.in"
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Department
                            </label>
                            <select
                                value={formData.department}
                                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                required
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.name}>{dept.name}</option>
                                ))}
                            </select>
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
                                    {showPassword ? '👁️' : '👁️🗨️'}
                                </button>
                            </div>
                        </div>
                        <div className="md:col-span-2 flex gap-3">
                            <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                            >
                                {editingStudent ? 'Update Student' : 'Add Student'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowAddForm(false);
                                    setEditingStudent(null);
                                }}
                                className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Students Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700">
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Name</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Roll No</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Email</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Department</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Tokens</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Joined</th>
                            <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {filteredStudents.map(student => {
                            const stats = getStudentTokenStats(student);
                            return (
                                <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                    <td className="p-3 font-medium">{student.name}</td>
                                    <td className="p-3 font-mono text-sm">{student.rollNo}</td>
                                    <td className="p-3 text-sm">{student.email}</td>
                                    <td className="p-3">
                                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                                            {student.department}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        <div className="text-sm">
                                            <span className="text-green-600 dark:text-green-400">Used: {stats.used}</span>
                                            <span className="text-slate-400 mx-1">•</span>
                                            <span className="text-yellow-600 dark:text-yellow-400">Pending: {stats.pending}</span>
                                        </div>
                                    </td>
                                    <td className="p-3 text-sm text-slate-600 dark:text-slate-400">
                                        {new Date(student.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="p-3">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEdit(student)}
                                                className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 text-sm"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(student.id)}
                                                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {filteredStudents.length === 0 && (
                <div className="text-center py-8">
                    <span className="text-4xl mb-4 block">🎓</span>
                    <p className="text-slate-500 dark:text-slate-400">No students found</p>
                </div>
            )}
        </div>
    );
};

export default StudentManagement;