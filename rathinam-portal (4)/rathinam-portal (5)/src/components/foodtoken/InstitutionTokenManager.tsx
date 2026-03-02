import React, { useState, useEffect, useMemo } from 'react';
import type { FoodUser, FoodToken, FoodDepartment, FoodMealType } from '../../types';

interface InstitutionTokenManagerProps {
    currentUser: FoodUser;
    tokens: FoodToken[];
    institutions: FoodDepartment[];
    onLogout: () => void;
    onNavigate: (view: string) => void;
}

interface GuestToken {
    id: string;
    guestName: string;
    guestPhone: string;
    guestEmail?: string;
    purpose: string;
    distributedBy: string;
    distributedAt: string;
    tokenId: string;
    mealType: string;
    institution: string;
}

const InstitutionTokenManager: React.FC<InstitutionTokenManagerProps> = ({
    currentUser,
    tokens,
    institutions,
    onLogout,
    onNavigate
}) => {
    const [selectedInstitution, setSelectedInstitution] = useState('');
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');
    const [guestEmail, setGuestEmail] = useState('');
    const [purpose, setPurpose] = useState('');
    const [selectedMealType, setSelectedMealType] = useState<FoodMealType>('Lunch' as FoodMealType);
    const [distributedTokens, setDistributedTokens] = useState<GuestToken[]>([]);
    const [selectedToken, setSelectedToken] = useState<GuestToken | null>(null);
    const [allowStudentClaims, setAllowStudentClaims] = useState(() => {
        const deptKey = currentUser.department;
        const saved = localStorage.getItem(`dept-${deptKey}-allowStudentClaims`);
        return saved ? JSON.parse(saved) : false;
    });
    const [allowGuestDistribution, setAllowGuestDistribution] = useState(() => {
        const deptKey = currentUser.department;
        const saved = localStorage.getItem(`dept-${deptKey}-allowGuestDistribution`);
        return saved ? JSON.parse(saved) : false;
    });
    const [sendMethod, setSendMethod] = useState<'whatsapp' | 'email' | 'both'>('whatsapp');

    useEffect(() => {
        if (currentUser.department) {
            setSelectedInstitution(currentUser.department);
        }
        loadDistributedTokens();
    }, [currentUser.department]);

    const loadDistributedTokens = async () => {
        try {
            const { supabase } = await import('../../lib/supabase');
            const { data: dbGuestTokens, error } = await supabase
                .from('guest_tokens')
                .select('*')
                .order('distributed_at', { ascending: false });
            
            if (dbGuestTokens && dbGuestTokens.length > 0) {
                const guestTokens = dbGuestTokens.map(gt => ({
                    id: gt.id,
                    guestName: gt.guest_name,
                    guestPhone: gt.guest_phone,
                    guestEmail: gt.guest_email,
                    purpose: gt.purpose,
                    distributedBy: gt.distributed_by,
                    distributedAt: gt.distributed_at,
                    tokenId: gt.token_id,
                    mealType: gt.meal_type,
                    institution: gt.department
                }));
                setDistributedTokens(guestTokens);
                localStorage.setItem('distributed-tokens', JSON.stringify(guestTokens));
            } else {
                const saved = localStorage.getItem('distributed-tokens');
                if (saved) {
                    setDistributedTokens(JSON.parse(saved));
                } else {
                    setDistributedTokens([]);
                }
            }
        } catch (error) {
            console.error('❌ Database load error:', error);
            const saved = localStorage.getItem('distributed-tokens');
            if (saved) {
                setDistributedTokens(JSON.parse(saved));
            } else {
                setDistributedTokens([]);
            }
        }
    };

    const availableTokens = useMemo(() => {
        const today = new Date().toISOString().slice(0, 10);
        const filtered = tokens.filter(t => {
            const isToday = t.issuedAt.slice(0, 10) === today;
            const isCorrectInstitution = t.userCategory === selectedInstitution;
            const isNotUsed = !t.used;
            const isNotClaimed = !t.claimedBy;
            const isNotDistributed = !distributedTokens.some(dt => dt.tokenId === t.id);
            
            return isToday && isCorrectInstitution && isNotUsed && isNotClaimed && isNotDistributed;
        });
        
        console.log('Available tokens for', selectedInstitution, ':', filtered.length);
        console.log('Total tokens:', tokens.length, 'Distributed:', distributedTokens.length);
        return filtered;
    }, [tokens, selectedInstitution, distributedTokens]);

    const todayDistributed = useMemo(() => {
        const today = new Date().toISOString().slice(0, 10);
        const filtered = distributedTokens.filter(dt => {
            const tokenDate = dt.distributedAt.slice(0, 10);
            const isToday = tokenDate === today;
            const isCorrectInstitution = dt.institution === selectedInstitution;
            return isCorrectInstitution && isToday;
        });
        return filtered;
    }, [distributedTokens, selectedInstitution]);

    const handleDistributeToken = async () => {
        if (!allowGuestDistribution) {
            alert('Guest token distribution is currently disabled for this institution');
            return;
        }
        
        if (!guestName.trim() || !purpose.trim()) {
            alert('Please fill guest name and purpose');
            return;
        }
        
        if (sendMethod === 'whatsapp' && !guestPhone.trim()) {
            alert('Phone number is required for WhatsApp');
            return;
        }
        
        if (sendMethod === 'email' && !guestEmail.trim()) {
            alert('Email is required for email sending');
            return;
        }
        
        if (sendMethod === 'both' && (!guestPhone.trim() || !guestEmail.trim())) {
            alert('Both phone number and email are required');
            return;
        }

        const availableToken = availableTokens.find(t => t.mealType === selectedMealType);
        if (!availableToken) {
            alert(`No ${selectedMealType} tokens available for ${selectedInstitution}`);
            return;
        }

        const guestToken: GuestToken = {
            id: crypto.randomUUID(),
            guestName: guestName.trim(),
            guestPhone: guestPhone.trim(),
            guestEmail: guestEmail.trim() || undefined,
            purpose: purpose.trim(),
            distributedBy: currentUser.username,
            distributedAt: new Date().toISOString(),
            tokenId: availableToken.id,
            mealType: selectedMealType,
            institution: selectedInstitution
        };

        const tokenData = {
            tokenId: availableToken.id,
            guestName: guestName.trim(),
            phone: guestPhone.trim(),
            email: guestEmail.trim(),
            purpose: purpose.trim(),
            mealType: selectedMealType,
            department: selectedInstitution,
            issuedBy: currentUser.username
        };

        const results = { emailSent: false, whatsappSent: false };

        // Send notifications
        try {
            const { GuestTokenService } = await import('../../services/GuestTokenService');
            
            if ((sendMethod === 'email' || sendMethod === 'both') && guestEmail.trim()) {
                results.emailSent = await GuestTokenService.sendTokenViaEmail(guestEmail.trim(), tokenData);
            }
            
            if ((sendMethod === 'whatsapp' || sendMethod === 'both') && guestPhone.trim()) {
                results.whatsappSent = await GuestTokenService.sendTokenViaWhatsApp(guestPhone.trim(), tokenData);
            }
        } catch (error) {
            console.error('Notification error:', error);
        }

        // Sync to database FIRST
        try {
            const { supabase } = await import('../../lib/supabase');
            const { error } = await supabase.from('guest_tokens').insert([{
                id: guestToken.id,
                guest_name: guestToken.guestName,
                guest_phone: guestToken.guestPhone,
                guest_email: guestToken.guestEmail,
                purpose: guestToken.purpose,
                distributed_by: guestToken.distributedBy,
                distributed_at: guestToken.distributedAt,
                token_id: guestToken.tokenId,
                meal_type: guestToken.mealType,
                department: guestToken.institution
            }]);
            if (error) {
                console.error('❌ Failed to sync guest token to DB:', error);
            }
        } catch (error) {
            console.error('❌ Database sync error:', error);
        }
        
        // Update state after DB sync
        const updated = [...distributedTokens, guestToken];
        setDistributedTokens(updated);
        localStorage.setItem('distributed-tokens', JSON.stringify(updated));
        
        let message = `Token distributed to ${guestName}!`;
        if (results.emailSent) message += ' ✅ Email sent.';
        if (results.whatsappSent) message += ' 📱 WhatsApp message sent with token details.';
        if (!results.emailSent && !results.whatsappSent && (sendMethod === 'email' || sendMethod === 'whatsapp' || sendMethod === 'both')) {
            message += ' ⚠️ Notification failed but token saved. A printable token has been downloaded.';
        }
        alert(message);
        
        setGuestName('');
        setGuestPhone('');
        setGuestEmail('');
        setPurpose('');
    };

    const mealTypeStats = useMemo(() => {
        const stats = {
            'Breakfast': { available: 0, distributed: 0 },
            'Lunch': { available: 0, distributed: 0 },
            'Dinner': { available: 0, distributed: 0 }
        };

        availableTokens.forEach(t => {
            stats[t.mealType as keyof typeof stats].available++;
        });

        todayDistributed.forEach(dt => {
            stats[dt.mealType as keyof typeof stats].distributed++;
        });

        return stats;
    }, [availableTokens, todayDistributed]);

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
            <div className="relative">
                {/* Header */}
                <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Institution Token Manager</h1>
                            <p className="text-slate-600 dark:text-slate-400 text-sm">Distribute tokens to guests and visitors</p>
                        </div>
                        <button onClick={onLogout} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg transition-colors">
                            Logout
                        </button>
                    </div>
                </div>

                <div className="p-6 max-w-7xl mx-auto">
                    {/* Institution Info */}
                    <div className="bg-white dark:bg-slate-800 p-8 mb-6 text-center rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                        {(selectedInstitution === 'KPM') ? (
                            <div className="flex items-center justify-center mb-4 h-48">
                                <img src="/kpm-logo.jpeg" alt="KPM Logo" className="h-48 w-full max-w-2xl object-contain" />
                            </div>
                        ) : selectedInstitution === 'RPS' ? (
                            <img 
                                src="/rps-logo.jpeg"
                                alt="RPS Logo"
                                className="mx-auto mb-4 h-48 w-96 object-cover"
                            />
                        ) : (
                            <img 
                                src={
                                    selectedInstitution === 'RTC' ? '/rtc-logo.jpeg' :
                                    selectedInstitution === 'RCAS' ? '/rcas-logo.jpeg' :
                                    '/rathinam-logo.png'
                                }
                                alt={
                                    selectedInstitution === 'RTC' ? 'RTC Logo' :
                                    selectedInstitution === 'RCAS' ? 'RCAS Logo' :
                                    'Rathinam College Logo'
                                }
                                className="mx-auto mb-4 h-48 w-200 object-contain"
                            />
                        )}
                        <h1 className="text-5xl font-bold text-slate-800 dark:text-slate-100 tracking-wider">
                            {selectedInstitution || 'INSTITUTION'}
                        </h1>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {['Breakfast', 'Lunch', 'Dinner'].map((mealType, index) => {
                            const stats = mealTypeStats[mealType as keyof typeof mealTypeStats];
                            const colors = [
                                'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800',
                                'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
                                'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                            ][index];
                            
                            return (
                                <div key={mealType} className={`${colors} p-6 rounded-lg border shadow-sm hover:shadow-md transition-shadow`}>
                                    <div className="text-center">
                                        <span className="text-4xl mb-3 block">
                                            {mealType === 'Breakfast' ? '🌅' : mealType === 'Lunch' ? '🍱' : '🌙'}
                                        </span>
                                        <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-3 text-lg">{mealType}</h4>
                                        <div className="space-y-1">
                                            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Available: <span className="text-green-600 dark:text-green-400">{stats.available}</span></p>
                                            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Distributed: <span className="text-orange-600 dark:text-orange-400">{stats.distributed}</span></p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Token Allocation Control */}
                        <div className="bg-white dark:bg-slate-800 p-8 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">Token Allocation Control</h3>
                            <div className="mb-8 p-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                                <h4 className="font-bold text-yellow-800 dark:text-yellow-200 mb-3 flex items-center gap-2">⚠️ Token Access Control</h4>
                                <p className="text-yellow-700 dark:text-yellow-300 text-sm mb-4">Choose who can access tokens from your institution:</p>
                                <div className="space-y-3">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            className="rounded w-4 h-4 text-indigo-600 bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 focus:ring-indigo-500" 
                                            checked={allowStudentClaims}
                                            onChange={(e) => {
                                                setAllowStudentClaims(e.target.checked);
                                                const deptKey = currentUser.department;
                                                localStorage.setItem(`dept-${deptKey}-allowStudentClaims`, JSON.stringify(e.target.checked));
                                            }}
                                        />
                                        <span className="text-yellow-800 dark:text-yellow-200 font-medium">Allow students to claim tokens</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            className="rounded w-4 h-4 text-indigo-600 bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 focus:ring-indigo-500" 
                                            checked={allowGuestDistribution}
                                            onChange={(e) => {
                                                setAllowGuestDistribution(e.target.checked);
                                                const deptKey = currentUser.department;
                                                localStorage.setItem(`dept-${deptKey}-allowGuestDistribution`, JSON.stringify(e.target.checked));
                                            }}
                                        />
                                        <span className="text-yellow-800 dark:text-yellow-200 font-medium">Allow guest token distribution</span>
                                    </label>
                                </div>
                            </div>
                            
                            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">Distribute Token to Guest</h4>
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Guest Name *</label>
                                    <input
                                        type="text"
                                        value={guestName}
                                        onChange={(e) => setGuestName(e.target.value)}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                        placeholder="Enter guest name"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Send Method</label>
                                    <select
                                        value={sendMethod}
                                        onChange={(e) => setSendMethod(e.target.value as 'whatsapp' | 'email' | 'both')}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    >
                                        <option value="whatsapp">📱 WhatsApp Only</option>
                                        <option value="email">📧 Email Only</option>
                                        <option value="both">📱📧 Both WhatsApp & Email</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        Phone Number {(sendMethod === 'whatsapp' || sendMethod === 'both') ? '*' : '(Optional)'}
                                    </label>
                                    <input
                                        type="tel"
                                        value={guestPhone}
                                        onChange={(e) => setGuestPhone(e.target.value)}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                        placeholder="Enter phone with country code"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        Email {(sendMethod === 'email' || sendMethod === 'both') ? '*' : '(Optional)'}
                                    </label>
                                    <input
                                        type="email"
                                        value={guestEmail}
                                        onChange={(e) => setGuestEmail(e.target.value)}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                        placeholder="Enter email address"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Purpose *</label>
                                    <input
                                        type="text"
                                        value={purpose}
                                        onChange={(e) => setPurpose(e.target.value)}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                        placeholder="e.g., Meeting, Interview, Event"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Meal Type</label>
                                    <select
                                        value={selectedMealType}
                                        onChange={(e) => setSelectedMealType(e.target.value as FoodMealType)}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    >
                                        <option value="Breakfast">Breakfast</option>
                                        <option value="Lunch">Lunch</option>
                                        <option value="Dinner">Dinner</option>
                                    </select>
                                </div>
                                
                                <button
                                    onClick={handleDistributeToken}
                                    disabled={!allowGuestDistribution}
                                    className={`w-full font-bold py-4 rounded-lg transition-colors ${
                                        allowGuestDistribution 
                                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                                            : 'bg-slate-400 text-slate-600 cursor-not-allowed'
                                    }`}
                                >
                                    🎫 {allowGuestDistribution ? 'Distribute Guest Token' : 'Guest Distribution Disabled'}
                                </button>
                            </div>
                        </div>

                        {/* Today's Distributed Tokens */}
                        <div className="bg-white dark:bg-slate-800 p-8 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">Today's Distributed Tokens</h3>
                            <div className="space-y-4 max-h-96 overflow-y-auto">
                                {todayDistributed.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="text-6xl mb-4">📋</div>
                                        <p className="text-slate-500 dark:text-slate-400 font-medium">No tokens distributed today</p>
                                    </div>
                                ) : (
                                    todayDistributed.map(token => (
                                        <div key={token.id} className="bg-slate-50 dark:bg-slate-700 p-5 rounded-lg border border-slate-200 dark:border-slate-600">
                                            <p className="font-semibold text-slate-800 dark:text-slate-100 text-lg">{token.guestName}</p>
                                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                                                <span className="inline-flex items-center gap-1">
                                                    {token.mealType === 'Breakfast' ? '🌅' : token.mealType === 'Lunch' ? '🍱' : '🌙'}
                                                    {token.mealType}
                                                </span>
                                                <span className="mx-2">•</span>
                                                {token.purpose}
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">📱 {token.guestPhone}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InstitutionTokenManager;