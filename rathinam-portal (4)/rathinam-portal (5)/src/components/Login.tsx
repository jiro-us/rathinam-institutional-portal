import React, { useState } from 'react';
import type { User } from '../types';
import { ShieldCheckIcon, LinkIcon, MicrosoftIcon } from './icons';
import { InputField } from './common/InputField';

interface LoginProps {
    onLogin: (user: User) => void;
    onNavigatePublicRequest: () => void;
    onNavigateStudentLogin: () => void;
    users: User[];
}

const Login: React.FC<LoginProps> = ({ onLogin, onNavigatePublicRequest, onNavigateStudentLogin, users }) => {
    const [email, setEmail] = useState('superadmin@rathinam.com');
    const [password, setPassword] = useState('password');
    const [error, setError] = useState('');
    const [showMsModal, setShowMsModal] = useState(false);
    const [msEmail, setMsEmail] = useState('');
    const [msPassword, setMsPassword] = useState('');
    const [msError, setMsError] = useState('');
    const [showForgotModal, setShowForgotModal] = useState(false);
    const [forgotEmail, setForgotEmail] = useState('');
    const [forgotMessage, setForgotMessage] = useState('');
    const [forgotError, setForgotError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        console.log('Login attempt:', email);
        console.log('Available users:', users.map(u => u.email));
        const foundUser = users.find(u => u.email === email);
        console.log('Found user:', foundUser);

        // Mock password check - in a real app, this would be a secure API call
        if (foundUser && password === 'password') {
            onLogin(foundUser);
        } else {
            setError('Invalid email or password. Please try again.');
        }
    };

    const handleSsoLogin = (ssoUserEmail: string) => {
        const user = users.find(u => u.email === ssoUserEmail);
        if (user) {
            onLogin(user);
        } else {
            setError(`Mock SSO user (${ssoUserEmail}) not found.`);
        }
    };

    const handleMsLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setMsError('');
        
        // Check if email is Rathinam Outlook domain
        const rathinamDomains = ['@rathinam.com', '@rathinamcollege.com', '@rathinam.in', '@outlook.com'];
        const isRathinamEmail = rathinamDomains.some(domain => msEmail.toLowerCase().endsWith(domain));
        
        if (!isRathinamEmail) {
            setMsError('Only Rathinam Outlook accounts are allowed.');
            return;
        }
        
        const user = users.find(u => u.email === msEmail);
        if (user && msPassword === 'password') {
            setShowMsModal(false);
            onLogin(user);
        } else {
            setMsError('Invalid Rathinam Microsoft account or not registered.');
        }
    };

    const handleForgotPassword = (e: React.FormEvent) => {
        e.preventDefault();
        setForgotError('');
        setForgotMessage('');
        
        const user = users.find(u => u.email === forgotEmail);
        if (user) {
            setForgotMessage('Password reset instructions have been sent to your email address.');
        } else {
            setForgotError('Email address not found in our system.');
        }
    };

    return (
        <div className="min-h-screen bg-cover bg-top bg-no-repeat flex items-center justify-center p-4" style={{backgroundImage: 'url(/Rathinambg.%20jpg.jpg)'}}>
            <div className="w-full max-w-sm p-6 space-y-4 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-2xl shadow-2xl">
                <div className="text-center">
                    <div className="flex justify-center mb-6">
                        <img src="/Rathinam_glow_logo-removebg-preview.png" alt="Rathinam Logo" className="w-32 h-18 object-contain" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Rathinam Portal</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Securely sign in to your account</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    <SsoButton provider="Microsoft" icon={MicrosoftIcon} onClick={() => setShowMsModal(true)} />
                </div>

                <div className="flex items-center text-gray-400 dark:text-gray-500">
                    <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                    <span className="flex-shrink mx-4 text-sm">Or continue with</span>
                    <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                </div>


                <form className="space-y-6" onSubmit={handleSubmit}>
                    <InputField
                        id="email"
                        label="Email Address"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <InputField
                        id="password"
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <p className="text-sm text-red-600 dark:text-red-400 text-center">{error}</p>
                    )}

                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-indigo-600 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500" />
                            <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                                Remember me
                            </label>
                        </div>
                        <div className="text-sm">
                            <button
                                type="button"
                                onClick={() => setShowForgotModal(true)}
                                className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                            >
                                Forgot password?
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full px-4 py-3 font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
                    >
                        Sign In
                    </button>
                </form>

                <div className="text-center space-y-2">
                    <button onClick={onNavigatePublicRequest} className="inline-flex items-center gap-2 font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
                        <LinkIcon className="w-4 h-4" />
                        Are you a visitor? Request a pass here.
                    </button>
                    <div>
                        <button onClick={onNavigateStudentLogin} className="inline-flex items-center gap-2 font-medium text-green-600 hover:text-green-500 dark:text-green-400 dark:hover:text-green-300">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            Are you a student? Login/Register here!
                        </button>
                    </div>
                </div>
            </div>
            
            {showMsModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <MicrosoftIcon className="w-6 h-6" />
                                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Microsoft Account</h2>
                            </div>
                            <button
                                onClick={() => setShowMsModal(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <form onSubmit={handleMsLogin} className="space-y-4">
                            <InputField
                                label="Microsoft Email"
                                type="email"
                                value={msEmail}
                                onChange={(e) => setMsEmail(e.target.value)}
                                placeholder="user@rathinam.in"
                                required
                            />
                            <InputField
                                label="Password"
                                type="password"
                                value={msPassword}
                                onChange={(e) => setMsPassword(e.target.value)}
                                required
                            />
                            
                            {msError && (
                                <p className="text-sm text-red-600 dark:text-red-400">{msError}</p>
                            )}
                            
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowMsModal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    Sign In
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            {showForgotModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Reset Password</h2>
                            <button
                                onClick={() => {
                                    setShowForgotModal(false);
                                    setForgotEmail('');
                                    setForgotMessage('');
                                    setForgotError('');
                                }}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <form onSubmit={handleForgotPassword} className="space-y-4">
                            <InputField
                                label="Email Address"
                                type="email"
                                value={forgotEmail}
                                onChange={(e) => setForgotEmail(e.target.value)}
                                placeholder="Enter your email address"
                                required
                            />
                            
                            {forgotMessage && (
                                <p className="text-sm text-green-600 dark:text-green-400">{forgotMessage}</p>
                            )}
                            
                            {forgotError && (
                                <p className="text-sm text-red-600 dark:text-red-400">{forgotError}</p>
                            )}
                            
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForgotModal(false);
                                        setForgotEmail('');
                                        setForgotMessage('');
                                        setForgotError('');
                                    }}
                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                                >
                                    Send Reset Link
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const SsoButton: React.FC<{ provider: string, icon: React.FC<{ className: string }>, onClick: () => void }> = ({ provider, icon: Icon, onClick }) => (
    <button
        onClick={onClick}
        className="w-full inline-flex items-center justify-center gap-3 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700"
    >
        <Icon className="w-5 h-5" />
        <span className="truncate">Sign in with {provider}</span>
    </button>
);




export default Login;
