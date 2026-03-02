import React, { useState } from 'react';
import type { FoodToken, FoodMealType, FoodPaymentType, FoodDepartment } from '../../types';

interface TokenGeneratorProps {
    departments: FoodDepartment[];
    onAddToken: (tokenData: Partial<FoodToken>) => Promise<FoodToken>;
}

const TokenGenerator: React.FC<TokenGeneratorProps> = ({ departments, onAddToken }) => {
    const [mealType, setMealType] = useState<FoodMealType>('Lunch');
    const [userCategory, setUserCategory] = useState<string>(departments[0]?.name || '');
    const [paymentType, setPaymentType] = useState<FoodPaymentType>('Paid');
    const [reason, setReason] = useState('');
    const [customExpiry, setCustomExpiry] = useState(false);
    const [expiryDate, setExpiryDate] = useState('');
    const [quantity, setQuantity] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [generatedTokens, setGeneratedTokens] = useState<FoodToken[]>([]);
    const [showTokens, setShowTokens] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (paymentType === 'Free' && !reason.trim()) {
            setError('Reason is required for free tokens.');
            return;
        }

        if (!userCategory) {
            setError('Please select a department.');
            return;
        }

        if (quantity <= 0) {
            setError('Please enter a valid quantity.');
            return;
        }

        if (customExpiry && !expiryDate) {
            setError('Please select an expiry date.');
            return;
        }

        setIsSubmitting(true);

        try {
            const generatedTokens = [];
            for (let i = 0; i < quantity; i++) {
                // Add small delay to ensure unique timestamps
                if (i > 0) {
                    await new Promise(resolve => setTimeout(resolve, 10));
                }
                
                const tokenData: Partial<FoodToken> = {
                    mealType,
                    userCategory,
                    paymentType,
                    ...(paymentType === 'Free' && { reason: reason.trim() }),
                    ...(customExpiry && { expiresAt: expiryDate })
                };
                
                const newToken = await onAddToken(tokenData);
                generatedTokens.push(newToken);
                console.log(`Token ${i + 1}/${quantity} generated:`, newToken.id);
            }

            setGeneratedTokens(generatedTokens);
            setShowTokens(true);
            alert(`✅ Successfully generated ${quantity} token${quantity > 1 ? 's' : ''}!`);

            // Reset form
            setPaymentType('Paid');
            setReason('');
            setCustomExpiry(false);
            setExpiryDate('');
            setQuantity(0);
        } catch (error) {
            console.error('Token generation error:', error);
            setError('Failed to generate tokens. Please try again.');
            alert('❌ Failed to generate tokens. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getMealPrice = (meal: FoodMealType): number => {
        const prices = { 'Breakfast': 20, 'Lunch': 30, 'Dinner': 25 };
        return prices[meal] || 0;
    };

    const downloadTokenList = () => {
        const csv = [
            ['Token ID', 'Meal Type', 'Department', 'Payment Type', 'Price', 'Expires At'].join(','),
            ...generatedTokens.map(t => [
                t.id,
                t.mealType,
                t.userCategory,
                t.paymentType,
                t.price || 0,
                t.expiresAt ? new Date(t.expiresAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'N/A'
            ].join(','))
        ].join('\n');
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bulk-tokens-${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                    🎫 Token Generator
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                    Create new food tokens for meals and events
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Meal Type */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                            🍽️ Meal Type
                        </label>
                        <div className="space-y-2">
                            {(['Breakfast', 'Lunch', 'Dinner'] as FoodMealType[]).map(type => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setMealType(type)}
                                    className={`w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors border ${
                                        mealType === type
                                            ? 'bg-indigo-100 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
                                            : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600'
                                    }`}
                                >
                                    <div className="flex items-center justify-center gap-2">
                                        {type === 'Breakfast' && '🌅'}
                                        {type === 'Lunch' && '🍽️'}
                                        {type === 'Dinner' && '🌙'}
                                        {type}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Department */}
                    <div>
                        <label htmlFor="department" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                            🏢 Department
                        </label>
                        <select
                            id="department"
                            value={userCategory}
                            onChange={(e) => setUserCategory(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            {departments.map(dept => (
                                <option key={dept.id} value={dept.name}>{dept.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Payment Type */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                            💳 Payment Type
                        </label>
                        <div className="space-y-2">
                            <button
                                type="button"
                                onClick={() => setPaymentType('Paid')}
                                className={`w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors border ${
                                    paymentType === 'Paid'
                                        ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800'
                                        : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600'
                                }`}
                            >
                                💳 Paid (₹{getMealPrice(mealType)})
                            </button>
                            <button
                                type="button"
                                onClick={() => setPaymentType('Free')}
                                className={`w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors border ${
                                    paymentType === 'Free'
                                        ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                                        : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600'
                                }`}
                            >
                                🎁 Free
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quantity */}
                <div>
                    <label htmlFor="quantity" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        📊 Quantity
                    </label>
                    <input
                        type="number"
                        id="quantity"
                        min="1"
                        max="100"
                        value={quantity === 0 ? '' : quantity}
                        placeholder="0"
                        onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>

                {/* Custom Expiry */}
                <div>
                    <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 mb-2">
                        <input
                            type="checkbox"
                            checked={customExpiry}
                            onChange={(e) => setCustomExpiry(e.target.checked)}
                            className="w-4 h-4 rounded"
                        />
                        <span className="text-sm font-medium">⏰ Set Custom Expiry Date</span>
                    </label>
                    {customExpiry && (
                        <input
                            type="datetime-local"
                            value={expiryDate}
                            onChange={(e) => setExpiryDate(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    )}
                </div>

                {/* Reason for Free Tokens */}
                {paymentType === 'Free' && (
                    <div>
                        <label htmlFor="reason" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            📝 Reason for Free Token
                        </label>
                        <input
                            type="text"
                            id="reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="e.g. Guest visit, Meeting, Overtime"
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                )}

                {error && (
                    <p className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/20 py-2 px-3 rounded-lg border border-red-200 dark:border-red-800">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-medium py-3 px-4 rounded-lg transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                    {isSubmitting ? 'Generating...' : quantity > 0 ? `Generate ${quantity} Token${quantity > 1 ? 's' : ''}` : 'Generate Tokens'}
                </button>
            </form>

            {/* Generated Tokens Display */}
            {showTokens && generatedTokens.length > 0 && (
                <div className="mt-6 bg-green-50 dark:bg-green-900/20 p-6 rounded-lg border border-green-200 dark:border-green-800 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-green-800 dark:text-green-200">✅ {generatedTokens.length} Tokens Generated!</h3>
                        <button
                            onClick={() => setShowTokens(false)}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        >❌</button>
                    </div>
                    
                    <button
                        onClick={downloadTokenList}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                    >
                        💾 Download CSV
                    </button>

                    <div className="max-h-96 overflow-y-auto bg-white dark:bg-slate-700 rounded-lg p-4 border border-slate-200 dark:border-slate-600">
                        <table className="w-full text-sm">
                            <thead className="text-xs uppercase bg-slate-100 dark:bg-slate-600 sticky top-0">
                                <tr>
                                    <th className="px-3 py-2 text-slate-600 dark:text-slate-300">Token ID</th>
                                    <th className="px-3 py-2 text-slate-600 dark:text-slate-300">Meal</th>
                                    <th className="px-3 py-2 text-slate-600 dark:text-slate-300">Dept</th>
                                    <th className="px-3 py-2 text-slate-600 dark:text-slate-300">Price</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-600">
                                {generatedTokens.map(token => (
                                    <tr key={token.id} className="hover:bg-slate-50 dark:hover:bg-slate-600">
                                        <td className="px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100">{token.id}</td>
                                        <td className="px-3 py-2 text-slate-900 dark:text-slate-100">{token.mealType}</td>
                                        <td className="px-3 py-2 text-slate-900 dark:text-slate-100">{token.userCategory}</td>
                                        <td className="px-3 py-2 text-slate-900 dark:text-slate-100">₹{token.price || 0}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TokenGenerator;