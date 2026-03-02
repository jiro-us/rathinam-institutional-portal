import React, { useState } from 'react';
import type { FoodStudent, FoodToken, FoodDepartment } from '../../types';

interface FoodStudentManagementProps {
    students: FoodStudent[];
    setStudents: React.Dispatch<React.SetStateAction<FoodStudent[]>>;
    tokens: FoodToken[];
    departments: FoodDepartment[];
    onClaimToken: (tokenId: string, student: FoodStudent) => Promise<boolean>;
    addNotification: (message: string, type: 'success' | 'error') => void;
}

const FoodStudentManagement: React.FC<FoodStudentManagementProps> = ({
    students,
    setStudents,
    tokens,
    departments,
    onClaimToken,
    addNotification
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('all');
    const [showAddForm, setShowAddForm] = useState(false);
    const [newStudent, setNewStudent] = useState({
        name: '',
        rollNo: '',
        email: '',
        department: departments[0]?.name || '',
        password: ''
    });

    const filteredStudents = students.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            student.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            student.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDepartment = selectedDepartment === 'all' || student.department === selectedDepartment;
        return matchesSearch && matchesDepartment;
    });

    const handleAddStudent = () => {
        if (!newStudent.name || !newStudent.rollNo || !newStudent.email || !newStudent.password) {
            addNotification('Please fill all required fields', 'error');
            return;
        }

        if (!newStudent.email.endsWith('@rathinam.in')) {
            addNotification('Email must be a valid @rathinam.in address', 'error');
            return;
        }

        // Check if student already exists
        if (students.some(s => s.email === newStudent.email || s.rollNo === newStudent.rollNo)) {
            addNotification('Student with this email or roll number already exists', 'error');
            return;
        }

        const student: FoodStudent = {
            id: `student-${Date.now()}`,
            ...newStudent,
            claimedTokens: [],
            createdAt: new Date().toISOString()
        };

        const updatedStudents = [...students, student];
        setStudents(updatedStudents);
        localStorage.setItem('students', JSON.stringify(updatedStudents));

        addNotification('Student added successfully!', 'success');
        setNewStudent({
            name: '',
            rollNo: '',
            email: '',
            department: departments[0]?.name || '',
            password: ''
        });
        setShowAddForm(false);
    };

    const handleDeleteStudent = async (studentId: string) => {
        alert('DELETE FUNCTION CALLED!');
        console.log('🚨 DELETE BUTTON CLICKED for student ID:', studentId);
        if (window.confirm('Are you sure you want to delete this student?')) {
            console.log('✅ User confirmed deletion');
            const studentToDelete = students.find(s => s.id === studentId);
            console.log('🗑️ Deleting student:', studentToDelete);
            
            const updatedStudents = students.filter(s => s.id !== studentId);
            setStudents(updatedStudents);
            localStorage.setItem('students', JSON.stringify(updatedStudents));
            
            // Delete from database
            if (studentToDelete) {
                console.log('🔄 Attempting database deletion for:', studentToDelete.email);
                try {
                    const { DatabaseSync } = await import('../../services/DatabaseSync');
                    const result = await DatabaseSync.deleteStudent(studentToDelete.email, studentToDelete.rollNo);
                    
                    if (result.success) {
                        console.log('✅ Student deleted from database:', studentToDelete.email);
                        addNotification('Student deleted from both local and database!', 'success');
                    } else {
                        console.error('❌ Database deletion failed:', result.error);
                        addNotification(`Warning: Student removed locally but database deletion failed: ${result.error?.message || 'Unknown error'}`, 'error');
                    }
                } catch (error) {
                    console.error('💥 Database deletion exception:', error);
                    addNotification(`Warning: Student removed locally but database deletion failed: ${error}`, 'error');
                }
            } else {
                console.log('⚠️ No student found to delete from database');
                addNotification('Student deleted locally!', 'success');
            }
            
            // Trigger storage event for cross-component sync
            window.dispatchEvent(new StorageEvent('storage', {
                key: 'students',
                newValue: JSON.stringify(updatedStudents)
            }));
        }
    };

    const getStudentStats = (student: FoodStudent) => {
        const studentTokens = tokens.filter(t => t.claimedBy === student.email);
        const usedTokens = studentTokens.filter(t => t.used);
        const todayTokens = studentTokens.filter(t => 
            t.claimedAt && t.claimedAt.startsWith(new Date().toISOString().slice(0, 10))
        );
        
        return {
            total: studentTokens.length,
            used: usedTokens.length,
            today: todayTokens.length
        };
    };

    // Test console logging
    console.log('🚀 FoodStudentManagement component loaded');
    
    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        🎓 Student Management
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                        Manage student accounts and token claims
                    </p>
                </div>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                >
                    + Add Student
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Search Students
                    </label>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by name, roll number, or email"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                    />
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
            </div>

            {/* Students Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStudents.map(student => {
                    const stats = getStudentStats(student);
                    return (
                        <div key={student.id} className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center">
                                        <span className="text-indigo-600 dark:text-indigo-400 font-semibold text-lg">
                                            {student.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 dark:text-white">{student.name}</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{student.rollNo}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        console.log('🔥 DELETE BUTTON CLICKED!');
                                        handleDeleteStudent(student.id);
                                    }}
                                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200 p-1"
                                    type="button"
                                >
                                    🗑️
                                </button>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">Email:</span>
                                    <span className="text-gray-900 dark:text-white font-mono text-xs">{student.email}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">Department:</span>
                                    <span className="text-gray-900 dark:text-white">{student.department}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">Joined:</span>
                                    <span className="text-gray-900 dark:text-white">
                                        {new Date(student.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>

                            {/* Token Stats */}
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="bg-gray-50 dark:bg-gray-700 p-2 rounded">
                                    <div className="text-lg font-semibold text-gray-900 dark:text-white">{stats.total}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Total</div>
                                </div>
                                <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded">
                                    <div className="text-lg font-semibold text-green-600 dark:text-green-400">{stats.used}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Used</div>
                                </div>
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                                    <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">{stats.today}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Today</div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredStudents.length === 0 && (
                <div className="text-center py-12">
                    <span className="text-6xl mb-4 block">👥</span>
                    <p className="text-lg text-gray-500 dark:text-gray-400">No students found</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">Try adjusting your search or filters</p>
                </div>
            )}

            {/* Add Student Modal */}
            {showAddForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Student</h3>
                            <button
                                onClick={() => setShowAddForm(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    value={newStudent.name}
                                    onChange={(e) => setNewStudent(prev => ({ ...prev, name: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Enter student name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Roll Number *
                                </label>
                                <input
                                    type="text"
                                    value={newStudent.rollNo}
                                    onChange={(e) => setNewStudent(prev => ({ ...prev, rollNo: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Enter roll number"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    value={newStudent.email}
                                    onChange={(e) => setNewStudent(prev => ({ ...prev, email: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="student@rathinam.in"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Department *
                                </label>
                                <select
                                    value={newStudent.department}
                                    onChange={(e) => setNewStudent(prev => ({ ...prev, department: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                >
                                    {departments.map(d => (
                                        <option key={d.id} value={d.name}>{d.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Password *
                                </label>
                                <input
                                    type="password"
                                    value={newStudent.password}
                                    onChange={(e) => setNewStudent(prev => ({ ...prev, password: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Enter password"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowAddForm(false)}
                                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium py-2 px-4 rounded-md transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddStudent}
                                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                            >
                                Add Student
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FoodStudentManagement;