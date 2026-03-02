import React, { useState } from 'react';
import type { FoodToken, FoodMealType, FoodPaymentType, FoodDepartment } from '../../types';

interface FoodTokenGeneratorProps {
    departments: FoodDepartment[];
    onAddToken: (tokenData: Partial<FoodToken>) => Promise<FoodToken>;
    addNotification: (message: string, type: 'success' | 'error') => void;
}

const FoodTokenGenerator: React.FC<FoodTokenGeneratorProps> = ({
    departments,
    onAddToken,
    addNotification
}) => {
    const [quantity, setQuantity] = useState<number | ''>('');
    const [mealType, setMealType] = useState<FoodMealType>('Lunch');
    const [department, setDepartment] = useState(departments[0]?.name || '');
    const [paymentType, setPaymentType] = useState<FoodPaymentType>('Paid');
    const [reason, setReason] = useState('');
    const [customExpiry, setCustomExpiry] = useState('');
    const [generating, setGenerating] = useState(false);
    const [generatedTokens, setGeneratedTokens] = useState<FoodToken[]>([]);
    const [showTokens, setShowTokens] = useState(false);

    const handleBulkGenerate = async () => {
        const qty = Number(quantity);
        if (!qty || qty < 1 || qty > 100) {
            addNotification('Please enter a valid quantity (1-100)', 'error');
            return;
        }
        
        setGenerating(true);
        const tokens: FoodToken[] = [];
        
        try {
            for (let i = 0; i < qty; i++) {
                const tokenData: Partial<FoodToken> = {
                    mealType,
                    userCategory: department,
                    paymentType
                };
                
                if (paymentType === 'Free' && reason.trim()) {
                    tokenData.reason = reason.trim();
                }
                
                if (customExpiry) {
                    const localDate = new Date(customExpiry);
                    tokenData.expiresAt = localDate.toISOString();
                }
                
                const token = await onAddToken(tokenData);
                tokens.push(token);
            }
            
            setGeneratedTokens(tokens);
            setShowTokens(true);
            addNotification(`✅ Generated ${qty} tokens successfully!`, 'success');
        } catch (error) {
            addNotification('Error generating tokens', 'error');
        } finally {
            setGenerating(false);
        }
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
                t.expiresAt ? new Date(t.expiresAt).toLocaleString() : 'N/A'
            ].join(','))
        ].join('\n');
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `food-tokens-${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="p-6">
            <div className="max-w-4xl mx-auto">
                <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-lg border border-indigo-200 dark:border-indigo-700 mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        🎫 Bulk Token Generation
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                        Generate multiple food tokens at once for events or large groups
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Quantity
                        </label>
                        <input
                            type="number"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                            min="1"
                            max="100"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Enter quantity"
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Maximum 100 tokens per batch</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Meal Type
                        </label>
                        <select
                            value={mealType}
                            onChange={(e) => setMealType(e.target.value as FoodMealType)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="Breakfast">Breakfast</option>
                            <option value="Lunch">Lunch</option>
                            <option value="Dinner">Dinner</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Department
                        </label>
                        <select
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        >
                            {departments.map(d => (
                                <option key={d.id} value={d.name}>{d.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Payment Type
                        </label>
                        <select
                            value={paymentType}
                            onChange={(e) => setPaymentType(e.target.value as FoodPaymentType)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="Paid">Paid</option>
                            <option value="Free">Free</option>
                        </select>
                    </div>
                    
                    {paymentType === 'Free' && (
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Reason for Free Token
                            </label>
                            <input
                                type="text"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                                placeholder="e.g., Event, Meeting, Special Occasion"
                            />
                        </div>
                    )}
                    
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Custom Expiry Date (Optional)
                        </label>
                        <input
                            type="datetime-local"
                            value={customExpiry}
                            onChange={(e) => setCustomExpiry(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Leave empty for default end-of-day expiry</p>
                    </div>
                </div>

                <button
                    onClick={handleBulkGenerate}
                    disabled={generating}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-md transition-colors"
                >
                    {generating ? '⏳ Generating Tokens...' : `🚀 Generate ${quantity || 0} Token${(quantity || 0) > 1 ? 's' : ''}`}
                </button>

                {showTokens && generatedTokens.length > 0 && (
                    <div className="mt-6 bg-green-50 dark:bg-green-900/20 p-6 rounded-lg border border-green-200 dark:border-green-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">
                                ✅ {generatedTokens.length} Tokens Generated!
                            </h3>
                            <button
                                onClick={() => setShowTokens(false)}
                                className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div className="flex gap-4 mb-4">
                            <button
                                onClick={downloadTokenList}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                            >
                                💾 Download CSV
                            </button>
                        </div>

                        <div className="max-h-96 overflow-y-auto bg-white dark:bg-gray-800 rounded-lg border">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                    <tr>
                                        <th className="px-4 py-2 text-left font-medium text-gray-900 dark:text-gray-100">Token ID</th>
                                        <th className="px-4 py-2 text-left font-medium text-gray-900 dark:text-gray-100">Meal</th>
                                        <th className="px-4 py-2 text-left font-medium text-gray-900 dark:text-gray-100">Department</th>
                                        <th className="px-4 py-2 text-left font-medium text-gray-900 dark:text-gray-100">Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {generatedTokens.map((token, index) => (
                                        <tr key={token.id} className={index % 2 === 0 ? 'bg-gray-50 dark:bg-gray-700' : 'bg-white dark:bg-gray-800'}>
                                            <td className="px-4 py-2 font-mono text-xs text-gray-900 dark:text-gray-100">{token.id}</td>
                                            <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{token.mealType}</td>
                                            <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{token.userCategory}</td>
                                            <td className="px-4 py-2 text-gray-900 dark:text-gray-100">₹{token.price || 0}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FoodTokenGenerator;