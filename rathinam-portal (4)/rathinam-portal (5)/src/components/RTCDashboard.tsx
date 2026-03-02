import React, { useState } from 'react';

interface RTCDashboardProps {
    onLogout: () => void;
}

const RTCDashboard: React.FC<RTCDashboardProps> = ({ onLogout }) => {
    const [guestName, setGuestName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [sendMethod, setSendMethod] = useState('whatsapp');
    const [email, setEmail] = useState('');
    const [purpose, setPurpose] = useState('');
    const [mealType, setMealType] = useState('Lunch');

    const handleDistribute = async () => {
        if (!guestName || !phoneNumber || phoneNumber.length !== 10 || !purpose) {
            alert('Please fill all required fields correctly');
            return;
        }
        
        if (sendMethod === 'mail' && !email) {
            alert('Please enter email address');
            return;
        }
        
        const tokenId = `FT${Date.now()}`;
        
        if (sendMethod === 'mail') {
            try {
                const response = await fetch('http://localhost:3001/api/send-token-email', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        to: email,
                        guestName,
                        mealType,
                        tokenId
                    })
                });
                
                const result = await response.json();
                if (result.success) {
                    alert(`Token ${tokenId} generated and sent to ${email}!`);
                } else {
                    alert('Failed to send email. Please try again.');
                }
            } catch (error) {
                console.error('Email error:', error);
                alert('Failed to send email. Please check if backend server is running.');
            }
        } else if (sendMethod === 'whatsapp') {
            const message = `Hello ${guestName}, your food token has been generated!%0A%0AToken ID: ${tokenId}%0AMeal Type: ${mealType}%0APurpose: ${purpose}%0A%0APlease show this at the canteen.`;
            window.open(`https://wa.me/91${phoneNumber}?text=${message}`, '_blank');
            alert(`Token ${tokenId} generated! WhatsApp opened.`);
        }
    };

    const handleBulkDistribute = () => {
        alert('Bulk tokens distributed!');
    };

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-lg">
                <div className="w-full px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <h1 className="text-2xl font-bold text-slate-800">RTC Food Token System</h1>
                        <button
                            onClick={onLogout}
                            className="px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-all duration-200"
                        >
                            🚪 Logout
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto p-6">
                <div className="bg-white rounded-xl shadow-md mb-6 overflow-hidden">
                    <img src="/rtc-logo.jpeg" alt="RTC Logo" className="w-full" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm mb-1">Breakfast</p>
                                <p className="text-white text-3xl font-bold">0</p>
                            </div>
                            <div className="text-5xl">🌅</div>
                        </div>
                    </div>
                    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm mb-1">Lunch</p>
                                <p className="text-white text-3xl font-bold">0</p>
                            </div>
                            <div className="text-5xl">🍽️</div>
                        </div>
                    </div>
                    <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm mb-1">Dinner</p>
                                <p className="text-white text-3xl font-bold">0</p>
                            </div>
                            <div className="text-5xl">🌙</div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                            <h2 className="text-slate-800 text-xl font-bold mb-6">Distribute Token to Guest</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-slate-800 text-sm font-semibold block mb-2">Guest Name *</label>
                                    <input 
                                        type="text" 
                                        value={guestName}
                                        onChange={(e) => setGuestName(e.target.value)}
                                        placeholder="Enter guest name"
                                        className="w-full p-3 rounded-lg bg-gray-50 border border-gray-300 focus:ring-2 focus:ring-slate-500 focus:border-transparent" 
                                    />
                                </div>
                                <div>
                                    <label className="text-slate-800 text-sm font-semibold block mb-2">Phone Number *</label>
                                    <input 
                                        type="text" 
                                        value={phoneNumber}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '');
                                            if (value.length <= 10) setPhoneNumber(value);
                                        }}
                                        placeholder="Enter 10 digit phone number"
                                        maxLength={10}
                                        className="w-full p-3 rounded-lg bg-gray-50 border border-gray-300 focus:ring-2 focus:ring-slate-500 focus:border-transparent" 
                                    />
                                    {phoneNumber && phoneNumber.length !== 10 && (
                                        <p className="text-red-600 text-xs mt-1">Phone number must be exactly 10 digits</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-slate-800 text-sm font-semibold block mb-2">Send Method *</label>
                                    <select 
                                        value={sendMethod}
                                        onChange={(e) => setSendMethod(e.target.value)}
                                        className="w-full p-3 rounded-lg bg-gray-50 border border-gray-300 focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                    >
                                        <option value="whatsapp">WhatsApp</option>
                                        <option value="mail">Email</option>
                                    </select>
                                </div>
                                {sendMethod === 'mail' && (
                                    <div>
                                        <label className="text-slate-800 text-sm font-semibold block mb-2">Email *</label>
                                        <input 
                                            type="email" 
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="Enter email address"
                                            className="w-full p-3 rounded-lg bg-gray-50 border border-gray-300 focus:ring-2 focus:ring-slate-500 focus:border-transparent" 
                                        />
                                    </div>
                                )}
                                <div>
                                    <label className="text-slate-800 text-sm font-semibold block mb-2">Purpose *</label>
                                    <input 
                                        type="text" 
                                        value={purpose}
                                        onChange={(e) => setPurpose(e.target.value)}
                                        placeholder="e.g., Meeting, Interview, Event"
                                        className="w-full p-3 rounded-lg bg-gray-50 border border-gray-300 focus:ring-2 focus:ring-slate-500 focus:border-transparent" 
                                    />
                                </div>
                                <div>
                                    <label className="text-slate-800 text-sm font-semibold block mb-2">Meal Type</label>
                                    <select 
                                        value={mealType}
                                        onChange={(e) => setMealType(e.target.value)}
                                        className="w-full p-3 rounded-lg bg-gray-50 border border-gray-300 focus:ring-2 focus:ring-slate-500 focus:border-transparent"
                                    >
                                        <option value="Breakfast">Breakfast</option>
                                        <option value="Lunch">Lunch</option>
                                        <option value="Dinner">Dinner</option>
                                    </select>
                                </div>
                                <button 
                                    onClick={handleDistribute}
                                    className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg"
                                >
                                    Distribute Token
                                </button>
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <p className="text-blue-800 text-sm">💡 After distributing, share the Token ID with the guest</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                            <h2 className="text-slate-800 text-xl font-bold mb-6">Today's Distributed Tokens</h2>
                            <div className="bg-slate-800 rounded-lg p-8 text-center">
                                <p className="text-slate-300 text-lg">No tokens distributed today</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RTCDashboard;
