import React, { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { FoodToken, FoodMealType, FoodDepartment } from '../../types';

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

interface GuestTokenDistributionProps {
    departments: FoodDepartment[];
    tokens: FoodToken[];
    setTokens: React.Dispatch<React.SetStateAction<FoodToken[]>>;
    addNotification: (message: string, type: 'success' | 'error') => void;
}

const GuestTokenDistribution: React.FC<GuestTokenDistributionProps> = ({
    departments,
    tokens,
    setTokens,
    addNotification
}) => {
    const [selectedInstitution, setSelectedInstitution] = useState(departments[0]?.name || '');
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');
    const [guestEmail, setGuestEmail] = useState('');
    const [purpose, setPurpose] = useState('');
    const [selectedMealType, setSelectedMealType] = useState<FoodMealType>('Lunch');
    const [distributedTokens, setDistributedTokens] = useState<GuestToken[]>([]);
    const [selectedToken, setSelectedToken] = useState<GuestToken | null>(null);
    const [sendMethod, setSendMethod] = useState<'whatsapp' | 'email' | 'both'>('whatsapp');

    React.useEffect(() => {
        const saved = localStorage.getItem('distributed-tokens');
        if (saved) {
            setDistributedTokens(JSON.parse(saved));
        }
    }, []);

    const availableTokens = useMemo(() => {
        const today = new Date().toISOString().slice(0, 10);
        return tokens.filter(t => 
            t.userCategory === selectedInstitution &&
            !t.used &&
            !t.claimedBy &&
            t.issuedAt.slice(0, 10) === today &&
            !distributedTokens.some(dt => dt.tokenId === t.id)
        );
    }, [tokens, selectedInstitution, distributedTokens]);

    const todayDistributed = useMemo(() => {
        const today = new Date().toISOString().slice(0, 10);
        return distributedTokens.filter(dt => 
            dt.institution === selectedInstitution &&
            dt.distributedAt.startsWith(today)
        );
    }, [distributedTokens, selectedInstitution]);

    const handleDistributeToken = async () => {
        // Validate required fields based on send method
        if (!guestName.trim() || !purpose.trim()) {
            addNotification('Please fill guest name and purpose', 'error');
            return;
        }
        
        if (sendMethod === 'whatsapp' && !guestPhone.trim()) {
            addNotification('Phone number is required for WhatsApp', 'error');
            return;
        }
        
        if (sendMethod === 'email' && !guestEmail.trim()) {
            addNotification('Email is required for email sending', 'error');
            return;
        }
        
        if (sendMethod === 'both' && (!guestPhone.trim() || !guestEmail.trim())) {
            addNotification('Both phone number and email are required', 'error');
            return;
        }

        const availableToken = availableTokens.find(t => t.mealType === selectedMealType);
        if (!availableToken) {
            addNotification(`No ${selectedMealType} tokens available for ${selectedInstitution}`, 'error');
            return;
        }

        const guestToken: GuestToken = {
            id: `GUEST-${Date.now()}`,
            guestName: guestName.trim(),
            guestPhone: guestPhone.trim(),
            guestEmail: guestEmail.trim() || undefined,
            purpose: purpose.trim(),
            distributedBy: 'admin',
            distributedAt: new Date().toISOString(),
            tokenId: availableToken.id,
            mealType: selectedMealType,
            institution: selectedInstitution
        };

        // Send notifications directly
        const sendNotifications = async () => {
            const results = { emailSent: false, whatsappSent: false };
            
            // Send WhatsApp if method includes WhatsApp
            if ((sendMethod === 'whatsapp' || sendMethod === 'both') && guestPhone.trim()) {
                try {
                    // Download token as text file
                    const tokenText = `FOOD TOKEN - RATHINAM GROUP\n\n` +
                        `Token ID: ${availableToken.id}\n` +
                        `Guest: ${guestName.trim()}\n` +
                        `Phone: ${guestPhone.trim()}\n` +
                        `Meal: ${selectedMealType}\n` +
                        `Department: ${selectedInstitution}\n` +
                        `Purpose: ${purpose.trim()}\n\n` +
                        `Show QR code at canteen\n` +
                        `Valid for today only`;
                    
                    const blob = new Blob([tokenText], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Food-Token-${availableToken.id}.txt`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    
                    const message = `🎫 *Food Token Ready*\n\nHello *${guestName}*!\n\nYour ${selectedMealType} token is ready! Enjoy your meal!\n\nToken ID: *${availableToken.id}*\n\n🏫 Rathinam College`;
                    const whatsappUrl = `https://wa.me/${guestPhone.trim().replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
                    
                    // Open WhatsApp immediately after download
                    window.open(whatsappUrl, '_blank');
                    
                    results.whatsappSent = true;
                } catch (error) {
                    console.error('WhatsApp error:', error);
                }
            }
            
            // Only save token if at least one method succeeded or no method was selected
            if (results.whatsappSent || sendMethod === 'email') {
                // Update token in database
                try {
                    const { supabase } = await import('../../lib/supabase');
                    await supabase
                        .from('tokens')
                        .update({
                            claimed_by: `GUEST-ONLY:${guestToken.id}`,
                            claimed_at: new Date().toISOString(),
                            student_name: guestName.trim(),
                            student_roll_no: `GUEST-${guestPhone}`
                        })
                        .eq('token_number', availableToken.id);
                } catch (error) {
                    console.error('Database update error:', error);
                }
                
                // Update React state
                const updatedTokens = tokens.map(t => 
                    t.id === availableToken.id ? {
                        ...t,
                        claimedBy: `GUEST-ONLY:${guestToken.id}`,
                        claimedAt: new Date().toISOString(),
                        studentName: guestName.trim(),
                        studentRollNo: `GUEST-${guestPhone}`,
                        status: 'claimed' as const
                    } : t
                );
                setTokens(updatedTokens);
                localStorage.setItem('food-tokens', JSON.stringify(updatedTokens));
                
                // Save to localStorage
                const updated = [...distributedTokens, guestToken];
                setDistributedTokens(updated);
                localStorage.setItem('distributed-tokens', JSON.stringify(updated));
                
                // Sync guest token to database
                try {
                    const { DatabaseSync } = await import('../../services/DatabaseSync');
                    await DatabaseSync.syncGuestToken(guestToken);
                } catch (error) {
                    console.error('Failed to sync guest token to database:', error);
                }
                
                let message = `Token distributed to ${guestName}!`;
                if (results.whatsappSent) message += ' 📱 WhatsApp opened - Send the message.';
                addNotification(message, 'success');
                
                // Reset form only on success
                setGuestName('');
                setGuestPhone('');
                setGuestEmail('');
                setPurpose('');
            } else {
                addNotification(`Failed to distribute token to ${guestName}!`, 'error');
            }
        };
        
        sendNotifications();
    };

    const mealTypeStats = useMemo(() => {
        const stats = {
            'Breakfast': { available: 0, distributed: 0 },
            'Lunch': { available: 0, distributed: 0 },
            'Dinner': { available: 0, distributed: 0 }
        };

        availableTokens.forEach(t => {
            stats[t.mealType as FoodMealType].available++;
        });

        todayDistributed.forEach(dt => {
            stats[dt.mealType as FoodMealType].distributed++;
        });

        return stats;
    }, [availableTokens, todayDistributed]);

    return (
        <div className="p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 p-6 rounded-lg border border-purple-200 dark:border-purple-700 mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        🎫 Guest Token Distribution
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                        Distribute food tokens to guests and visitors
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {(['Breakfast', 'Lunch', 'Dinner'] as FoodMealType[]).map((mealType, index) => {
                        const stats = mealTypeStats[mealType];
                        const colors = [
                            'from-orange-500/10 to-yellow-500/10 border-orange-500/30',
                            'from-emerald-500/10 to-teal-500/10 border-emerald-500/30',
                            'from-indigo-500/10 to-purple-500/10 border-indigo-500/30'
                        ][index];
                        
                        return (
                            <div key={mealType} className={`bg-white dark:bg-gray-800 p-4 rounded-lg border bg-gradient-to-br ${colors}`}>
                                <div className="text-center">
                                    <span className="text-4xl mb-2 block">
                                        {mealType === 'Breakfast' ? '🌅' : mealType === 'Lunch' ? '🍱' : '🌙'}
                                    </span>
                                    <h4 className="font-bold text-gray-900 dark:text-white mb-2">{mealType}</h4>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">Available: {stats.available}</p>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">Distributed: {stats.distributed}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Distribution Form */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Distribute Token to Guest
                        </h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Department
                                </label>
                                <select
                                    value={selectedInstitution}
                                    onChange={(e) => setSelectedInstitution(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                >
                                    {departments.map(d => (
                                        <option key={d.id} value={d.name}>{d.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Guest Name *
                                </label>
                                <input
                                    type="text"
                                    value={guestName}
                                    onChange={(e) => setGuestName(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Enter guest name"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Send Method
                                </label>
                                <select
                                    value={sendMethod}
                                    onChange={(e) => setSendMethod(e.target.value as 'whatsapp' | 'email' | 'both')}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="whatsapp">📱 WhatsApp Only</option>
                                    <option value="email">📧 Email Only</option>
                                    <option value="both">📱📧 Both WhatsApp & Email</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Phone Number {(sendMethod === 'whatsapp' || sendMethod === 'both') ? '*' : '(Optional)'}
                                </label>
                                <input
                                    type="tel"
                                    value={guestPhone}
                                    onChange={(e) => setGuestPhone(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Enter phone with country code (e.g., +919876543210)"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Email {(sendMethod === 'email' || sendMethod === 'both') ? '*' : '(Optional)'}
                                </label>
                                <input
                                    type="email"
                                    value={guestEmail}
                                    onChange={(e) => setGuestEmail(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Enter email address"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Purpose *
                                </label>
                                <input
                                    type="text"
                                    value={purpose}
                                    onChange={(e) => setPurpose(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="e.g., Meeting, Interview, Event"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Meal Type
                                </label>
                                <select
                                    value={selectedMealType}
                                    onChange={(e) => setSelectedMealType(e.target.value as FoodMealType)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="Breakfast">Breakfast</option>
                                    <option value="Lunch">Lunch</option>
                                    <option value="Dinner">Dinner</option>
                                </select>
                            </div>
                            
                            <button
                                onClick={handleDistributeToken}
                                className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-bold py-3 rounded-lg transition-all"
                            >
                                🎫 Distribute Guest Token
                            </button>
                            
                            <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                <p className="text-red-600 dark:text-red-400 text-sm text-center font-semibold">
                                    ⚠️ Guest tokens cannot be claimed by students
                                </p>
                            </div>
                            
                            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                <p className="text-blue-600 dark:text-blue-400 text-sm text-center">
                                    {sendMethod === 'whatsapp' && '📱 Token will be sent via WhatsApp'}
                                    {sendMethod === 'email' && '📧 Token will be sent via Email'}
                                    {sendMethod === 'both' && '📱📧 Token will be sent via both WhatsApp & Email'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Today's Distributed Tokens */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Today's Distributed Tokens
                        </h3>
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {todayDistributed.length === 0 ? (
                                <p className="text-gray-500 dark:text-gray-400 text-center py-8">No tokens distributed today</p>
                            ) : (
                                todayDistributed.map(token => (
                                    <div key={token.id} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white">{token.guestName}</p>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">{token.mealType} • {token.purpose}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{token.guestPhone}</p>
                                            </div>
                                            <button
                                                onClick={() => setSelectedToken(token)}
                                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded text-sm"
                                            >
                                                View QR
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* QR Code Modal */}
            {selectedToken && (
                <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4" onClick={() => setSelectedToken(null)}>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
                        <div className="text-center p-6 bg-white rounded-lg">
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">🎫 FOOD TOKEN</h3>
                            <p className="text-gray-600 text-sm mb-4">Rathinam College</p>
                            <div className="bg-white p-4 rounded-lg border-2 border-dashed border-indigo-500 mb-4">
                                <QRCodeSVG value={selectedToken.tokenId} size={150} className="mx-auto" />
                            </div>
                            <p className="font-mono text-sm font-bold text-gray-900 mb-4">{selectedToken.tokenId}</p>
                            <div className="text-left bg-gray-50 p-4 rounded-lg mb-4">
                                <p className="mb-2"><strong>Meal:</strong> {selectedToken.mealType}</p>
                                <p className="mb-2"><strong>Institution:</strong> {selectedToken.institution}</p>
                                <p className="mb-2"><strong>Type:</strong> Free</p>
                                <p className="mb-2"><strong>Issued By:</strong> {selectedToken.distributedBy}</p>
                            </div>
                            <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3 mb-4">
                                <p className="text-yellow-800 text-xs">Show this token at the canteen</p>
                            </div>
                            <p className="text-xs text-gray-500">⏰ Valid for today only</p>
                            <p className="text-xs text-gray-500">{new Date(selectedToken.distributedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
                        </div>
                        
                        <div className="flex gap-2 mt-4">
                            <button 
                                onClick={async () => {
                                    if (!selectedToken.guestPhone) {
                                        addNotification('No phone number provided for WhatsApp', 'error');
                                        return;
                                    }
                                    
                                    const message = `🎫 *Food Token Ready*\n\nHello *${selectedToken.guestName}*!\n\nYour ${selectedToken.mealType} token is ready! Enjoy your meal!\n\nToken ID: *${selectedToken.tokenId}*\n\n🏫 Rathinam College`;
                                    const whatsappUrl = `https://wa.me/${selectedToken.guestPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
                                    window.open(whatsappUrl, '_blank');
                                }}
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-all text-sm"
                            >
                                📱 WhatsApp
                            </button>
                            <button onClick={() => setSelectedToken(null)} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-all text-sm">
                                ❌ Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GuestTokenDistribution;