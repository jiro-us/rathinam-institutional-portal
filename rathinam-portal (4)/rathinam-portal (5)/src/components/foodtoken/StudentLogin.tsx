import React, { useState, useEffect } from 'react';

interface StudentLoginProps {
    onLogin: (email: string, name: string, rollNo: string, department: string, password: string) => void;
    departments: string[];
    onBack?: () => void;
}

// SMTP OTP Service using backend API
class SMTPOTPService {
    private readonly API_BASE = 'http://localhost:3002/api';

    async sendOTP(email: string): Promise<{ success: boolean; message: string }> {
        console.log('🚀 FRONTEND: Sending OTP request to:', `${this.API_BASE}/otp/send`);
        console.log('🚀 FRONTEND: Email:', email);
        try {
            const response = await fetch(`${this.API_BASE}/otp/send`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });

            console.log('🚀 FRONTEND: Response status:', response.status);
            const result = await response.json();
            console.log('🚀 FRONTEND: Response data:', result);
            return result;
        } catch (error) {
            console.error('🚀 FRONTEND: Failed to send OTP:', error);
            return { success: false, message: 'Failed to connect to server. Please try again.' };
        }
    }

    async verifyOTP(email: string, otp: string): Promise<{ success: boolean; message: string }> {
        try {
            const response = await fetch(`${this.API_BASE}/otp/verify`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, otp })
            });

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Failed to verify OTP:', error);
            return { success: false, message: 'Failed to connect to server. Please try again.' };
        }
    }
}

const otpService = new SMTPOTPService();

const StudentLogin: React.FC<StudentLoginProps> = ({ onLogin, departments, onBack }) => {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [rollNo, setRollNo] = useState('');
    const [department, setDepartment] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [existingStudent, setExistingStudent] = useState<any>(null);
    const [otpStep, setOtpStep] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [otpSending, setOtpSending] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);

    useEffect(() => {
        if (email && email.toLowerCase().endsWith('@rathinam.in')) {
            const savedStudents = localStorage.getItem('students');
            if (savedStudents) {
                const students = JSON.parse(savedStudents);
                const student = students.find((s: any) => s.email === email.toLowerCase());
                if (student) {
                    setExistingStudent(student);
                    setName(student.name);
                    setRollNo(student.rollNo);
                    setDepartment(student.department);
                } else {
                    setExistingStudent(null);
                    setName('');
                    setRollNo('');
                    setDepartment('');
                }
            } else {
                setExistingStudent(null);
                setName('');
                setRollNo('');
                setDepartment('');
            }
        } else {
            setExistingStudent(null);
            setName('');
            setRollNo('');
            setDepartment('');
            setError('');
        }
    }, [email]);

    const handleSendOTP = async () => {
        if (!email.toLowerCase().endsWith('@rathinam.in')) {
            setError('Please use your college email (@rathinam.in)');
            return;
        }

        setOtpSending(true);
        const result = await otpService.sendOTP(email.toLowerCase());
        setOtpSending(false);

        if (result.success) {
            setOtpStep(true);
            setError('');
        } else {
            setError(result.message);
        }
    };

    const handleVerifyOTP = async () => {
        const result = await otpService.verifyOTP(email.toLowerCase(), otpCode);
        
        if (result.success) {
            setOtpVerified(true);
            setOtpStep(false);
            setError('');
        } else {
            setError(result.message);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email.trim() || !name.trim() || !rollNo.trim() || !department || !password.trim()) {
            setError('Please fill all fields');
            return;
        }

        if (!email.toLowerCase().endsWith('@rathinam.in')) {
            setError('Please use your college email (@rathinam.in)');
            return;
        }

        if (!existingStudent && !otpVerified) {
            setError('Please verify your email with OTP first');
            return;
        }

        if (!existingStudent && password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        if (existingStudent && existingStudent.password !== password) {
            setError('Incorrect password');
            return;
        }

        onLogin(email.toLowerCase(), name, rollNo, department, password);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900 p-4">
            <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-8">
                {onBack && (
                    <button
                        onClick={onBack}
                        className="mb-4 flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                    >
                        <span className="text-xl">←</span>
                        <span className="text-sm font-medium">Back to Main Portal</span>
                    </button>
                )}
                <div className="text-center mb-8">
                    <img src="/rathinam-logo.png" alt="Rathinam" className="w-24 h-24 mx-auto mb-4 object-contain" />
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                        Student Portal
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400">
                        Login with your college email
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            College Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            placeholder="your.name@rathinam.in"
                        />
                        {existingStudent && (
                            <p className="text-green-600 dark:text-green-400 text-sm">✓ Welcome back, {existingStudent.name}!</p>
                        )}
                        {!existingStudent && email.toLowerCase().endsWith('@rathinam.in') && !otpVerified && (
                            <div className="mt-2">
                                <button
                                    type="button"
                                    onClick={handleSendOTP}
                                    disabled={otpSending}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {otpSending ? 'Sending OTP...' : 'Send Verification Code'}
                                </button>
                            </div>
                        )}
                        {otpVerified && (
                            <p className="text-green-600 dark:text-green-400 text-sm mt-1">✓ Email verified successfully!</p>
                        )}
                    </div>

                    {otpStep && (
                        <div className="space-y-2">
                            <label htmlFor="otp" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Verification Code
                            </label>
                            <input
                                type="text"
                                id="otp"
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                placeholder="Enter 6-digit code"
                                maxLength={6}
                            />
                            <button
                                type="button"
                                onClick={handleVerifyOTP}
                                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                            >
                                Verify Code
                            </button>
                        </div>
                    )}

                    <div className="space-y-2">
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Full Name
                        </label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            placeholder="Enter your full name"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="rollNo" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Roll Number
                        </label>
                        <input
                            type="text"
                            id="rollNo"
                            value={rollNo}
                            onChange={(e) => setRollNo(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            placeholder="Enter your roll number"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="department" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Department
                        </label>
                        <select
                            id="department"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        >
                            <option value="">Select Department</option>
                            {departments.map((dept) => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-3 py-2 pr-10 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                placeholder={existingStudent ? "Enter your password" : "Create a password (min 6 characters)"}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                            >
                                {showPassword ? '👁️' : '👁️🗨️'}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        {existingStudent ? 'Login' : 'Register & Login'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default StudentLogin;