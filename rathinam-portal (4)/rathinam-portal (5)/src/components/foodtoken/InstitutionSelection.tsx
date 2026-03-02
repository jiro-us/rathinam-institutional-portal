import React, { useState } from 'react';
import type { FoodDepartment } from '../../types';

interface InstitutionSelectionProps {
    institutions: FoodDepartment[];
    onSelectInstitution: (institutionCode: string, username: string, password: string) => Promise<{ success: boolean, message: string }>;
    onBack: () => void;
}

const InstitutionSelection: React.FC<InstitutionSelectionProps> = ({ institutions, onSelectInstitution, onBack }) => {
    const [selectedInstitution, setSelectedInstitution] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [step, setStep] = useState<'select' | 'login'>('select');

    const handleInstitutionSelect = (code: string) => {
        setSelectedInstitution(code);
        setStep('login');
        setError('');
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (!username || !password) {
            setError('Please enter both username and password.');
            return;
        }

        const result = await onSelectInstitution(selectedInstitution, username, password);
        if (!result.success) {
            setError(result.message);
        }
    };

    const getInstitutionLogo = (code: string) => {
        switch (code) {
            case 'KPM': return '/kpm-logo.jpeg';
            case 'RPS': return '/rps-logo.jpeg';
            case 'RTC': return '/rtc-logo.jpeg';
            case 'RCAS': return '/rcas-logo.jpeg';
            default: return '/rathinam-logo.png';
        }
    };

    if (step === 'login') {
        const institution = institutions.find(i => i.code === selectedInstitution);
        
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900 p-4">
                <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-8">
                    <div className="text-center mb-8">
                        <img 
                            src={getInstitutionLogo(selectedInstitution)} 
                            alt={institution?.name} 
                            className="w-32 h-32 mx-auto mb-4 object-contain" 
                        />
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                            {institution?.name}
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400">Institution Manager Login</p>
                    </div>
                    
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label htmlFor="username" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Username</label>
                            <input
                                type="text" 
                                id="username" 
                                value={username} 
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" 
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password" 
                                    value={password} 
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-3 py-2 pr-10 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" 
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                >
                                    {showPassword ? '👁️' : '👁️🗨️'}
                                </button>
                            </div>
                        </div>
                        
                        {error && <p className="text-red-600 dark:text-red-400 text-sm text-center bg-red-50 dark:bg-red-900/20 py-2 px-3 rounded-lg border border-red-200 dark:border-red-800">{error}</p>}
                        
                        <div className="space-y-3">
                            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                                Sign In
                            </button>
                            <button 
                                type="button"
                                onClick={() => {
                                    setStep('select');
                                    setUsername('');
                                    setPassword('');
                                    setError('');
                                }}
                                className="w-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-medium py-2 px-4 rounded-lg transition-colors"
                            >
                                ← Back to Institution Selection
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-12">
                    <img src="/rathinam-logo.png" alt="Rathinam" className="w-24 h-24 mx-auto mb-4 object-contain" />
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                        Select Your Institution
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400">Choose your institution to continue</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {institutions.map((institution) => (
                        <button
                            key={institution.code}
                            onClick={() => handleInstitutionSelect(institution.code)}
                            className="bg-white dark:bg-slate-800 p-8 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-lg transition-all group"
                        >
                            <div className="flex flex-col items-center">
                                <img 
                                    src={getInstitutionLogo(institution.code)} 
                                    alt={institution.name}
                                    className="w-32 h-32 object-contain mb-4 group-hover:scale-105 transition-transform"
                                />
                                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                                    {institution.name}
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                                    {institution.code}
                                </p>
                                <div className="text-indigo-600 dark:text-indigo-400 font-medium group-hover:underline">
                                    Select →
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                <div className="text-center">
                    <button 
                        onClick={onBack}
                        className="bg-slate-600 hover:bg-slate-700 text-white font-medium px-6 py-3 rounded-lg shadow-sm transition-colors"
                    >
                        ← Back to Login
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InstitutionSelection;
