import React, { useState } from 'react';

const Settings: React.FC = () => {
    const [mealPrices, setMealPrices] = useState({
        Breakfast: 20,
        Lunch: 30,
        Dinner: 25
    });
    
    const [allowedReasons, setAllowedReasons] = useState([
        'Guest Visit',
        'Meeting',
        'Overtime',
        'Special Event',
        'Emergency'
    ]);
    
    const [newReason, setNewReason] = useState('');
    const [tokenPrefix, setTokenPrefix] = useState('FT');

    const handlePriceChange = (meal: string, price: number) => {
        setMealPrices(prev => ({ ...prev, [meal]: price }));
    };

    const addReason = () => {
        if (newReason.trim() && !allowedReasons.includes(newReason.trim())) {
            setAllowedReasons(prev => [...prev, newReason.trim()]);
            setNewReason('');
        }
    };

    const removeReason = (reason: string) => {
        setAllowedReasons(prev => prev.filter(r => r !== reason));
    };

    const saveSettings = () => {
        const settings = {
            mealPrices,
            allowedReasons,
            tokenPrefix
        };
        localStorage.setItem('food-token-settings', JSON.stringify(settings));
        alert('Settings saved successfully!');
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                    ⚙️ System Settings
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                    Configure system preferences and pricing
                </p>
            </div>

            <div className="space-y-8">
                {/* Meal Prices */}
                <div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                        💰 Meal Prices
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {Object.entries(mealPrices).map(([meal, price]) => (
                            <div key={meal} className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                    {meal === 'Breakfast' && '🌅'} 
                                    {meal === 'Lunch' && '🍽️'} 
                                    {meal === 'Dinner' && '🌙'} 
                                    {meal}
                                </label>
                                <div className="flex items-center">
                                    <span className="text-slate-600 dark:text-slate-400 mr-2">₹</span>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={price}
                                        onChange={(e) => handlePriceChange(meal, parseFloat(e.target.value) || 0)}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Token Prefix */}
                <div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                        🎫 Token Configuration
                    </h3>
                    <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Token ID Prefix
                        </label>
                        <input
                            type="text"
                            value={tokenPrefix}
                            onChange={(e) => setTokenPrefix(e.target.value)}
                            className="w-full max-w-xs px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                            placeholder="FT"
                        />
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Example: {tokenPrefix}20241201-001
                        </p>
                    </div>
                </div>

                {/* Allowed Reasons */}
                <div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                        📝 Free Token Reasons
                    </h3>
                    <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                        <div className="flex gap-2 mb-4">
                            <input
                                type="text"
                                value={newReason}
                                onChange={(e) => setNewReason(e.target.value)}
                                placeholder="Add new reason..."
                                className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                                onKeyPress={(e) => e.key === 'Enter' && addReason()}
                            />
                            <button
                                onClick={addReason}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                            >
                                Add
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {allowedReasons.map((reason, index) => (
                                <span
                                    key={index}
                                    className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full text-sm"
                                >
                                    {reason}
                                    <button
                                        onClick={() => removeReason(reason)}
                                        className="text-blue-400 hover:text-blue-600 dark:text-blue-300 dark:hover:text-blue-100"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* System Information */}
                <div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                        ℹ️ System Information
                    </h3>
                    <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-slate-600 dark:text-slate-400">Version:</span>
                                <span className="ml-2 font-medium">1.0.0</span>
                            </div>
                            <div>
                                <span className="text-slate-600 dark:text-slate-400">Last Updated:</span>
                                <span className="ml-2 font-medium">{new Date().toLocaleDateString()}</span>
                            </div>
                            <div>
                                <span className="text-slate-600 dark:text-slate-400">Database:</span>
                                <span className="ml-2 font-medium">LocalStorage</span>
                            </div>
                            <div>
                                <span className="text-slate-600 dark:text-slate-400">Status:</span>
                                <span className="ml-2 font-medium text-green-600 dark:text-green-400">
                                    🟢 Online
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                    <button
                        onClick={saveSettings}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                        💾 Save Settings
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Settings;