import React, { useState, useMemo } from 'react';
import type { FoodStudent, FoodToken, FoodMealType } from '../../types';
import { QRCodeSVG } from 'qrcode.react';

interface StudentPortalProps {
    student: FoodStudent;
    tokens: FoodToken[];
    onClaimToken: (tokenId: string, student: FoodStudent) => Promise<boolean>;
    onLogout: () => void;
    onNavigate?: (view: string) => void;
}

const StudentPortal: React.FC<StudentPortalProps> = ({ student, tokens, onClaimToken, onLogout, onNavigate }) => {
    const [selectedToken, setSelectedToken] = useState<FoodToken | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const availableTokens = useMemo(() => {
        // Check if department allows student claims
        const allowStudentClaims = localStorage.getItem(`dept-${student.department}-allowStudentClaims`);
        const canClaimTokens = allowStudentClaims ? JSON.parse(allowStudentClaims) : false;
        
        if (!canClaimTokens) {
            return []; // No tokens available if department disabled student claims
        }
        
        return tokens.filter((t: any) => 
            t.userCategory === student.department && 
            !t.used &&
            !t.claimedBy &&
            // Exclude all guest tokens
            !(t.claimedBy && (t.claimedBy.startsWith('GUEST:') || t.claimedBy.startsWith('GUEST-ONLY:'))) &&
            t.issuedAt.startsWith(new Date().toISOString().slice(0, 10))
        );
    }, [tokens, student.department, refreshKey]);

    const myTokens = useMemo(() => {
        return tokens.filter((t: any) => t.claimedBy === student.email);
    }, [tokens, student.email, refreshKey]);

    const handleClaimMeal = async (mealType: FoodMealType) => {
        const alreadyClaimed = tokens.some((t: any) => 
            t.claimedBy === student.email &&
            t.mealType === mealType && 
            t.issuedAt.startsWith(new Date().toISOString().slice(0, 10))
        );
        
        // Check if trying to claim a guest token
        const targetToken = availableTokens
            .filter(t => t.mealType === mealType)
            .sort((a, b) => new Date(a.issuedAt).getTime() - new Date(b.issuedAt).getTime())[0];
            
        if (targetToken && targetToken.claimedBy && (targetToken.claimedBy.startsWith('GUEST:') || targetToken.claimedBy.startsWith('GUEST-ONLY:'))) {
            alert('This token is reserved for guests only!');
            return;
        }
        
        if (alreadyClaimed) {
            alert(`You already claimed a ${mealType} token for today!`);
            return;
        }

        const availableToken = availableTokens
            .filter(t => t.mealType === mealType)
            .sort((a, b) => new Date(a.issuedAt).getTime() - new Date(b.issuedAt).getTime())[0];
        if (!availableToken) {
            alert(`No ${mealType} tokens available for your department today.`);
            return;
        }

        const success = await onClaimToken(availableToken.id, student);
        if (success) {
            alert('Token claimed successfully!');
            setRefreshKey(prev => prev + 1);
        } else {
            alert('Failed to claim token. Please try again.');
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
            {/* Header */}
            <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Student Portal</h1>
                        <p className="text-slate-600 dark:text-slate-400 text-sm">Food Token Management</p>
                    </div>
                    <button onClick={onLogout} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg transition-colors">
                        Logout
                    </button>
                </div>
            </div>

            <div className="p-6 max-w-7xl mx-auto">
                {/* Student Info Card */}
                <div className="bg-white dark:bg-slate-800 p-6 mb-6 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
                            {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{student.name}</h2>
                            <p className="text-slate-600 dark:text-slate-400">Roll No: {student.rollNo} • {student.department}</p>
                            <p className="text-slate-500 dark:text-slate-400 text-sm">{student.email}</p>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-800 p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-xl">🎫</div>
                            <div>
                                <p className="text-slate-600 dark:text-slate-400 text-sm">Available Tokens</p>
                                <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">{availableTokens.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center text-xl">✅</div>
                            <div>
                                <p className="text-slate-600 dark:text-slate-400 text-sm">My Tokens</p>
                                <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">{myTokens.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-xl">🍽️</div>
                            <div>
                                <p className="text-slate-600 dark:text-slate-400 text-sm">Used Today</p>
                                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                    {myTokens.filter(t => t.used && t.usedAt?.startsWith(new Date().toISOString().slice(0, 10))).length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Claim Tokens */}
                <div className="bg-white dark:bg-slate-800 p-6 mb-6 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Claim Your Token</h3>
                    {availableTokens.length === 0 && tokens.filter(t => t.userCategory === student.department && !t.used && t.issuedAt.startsWith(new Date().toISOString().slice(0, 10))).length > 0 && (
                        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <p className="text-red-600 dark:text-red-400 text-center font-semibold">
                                🚫 Token claiming is currently disabled for your department
                            </p>
                            <p className="text-red-500 dark:text-red-400 text-center text-sm mt-1">
                                Contact your department manager to enable token claims
                            </p>
                        </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {(['Breakfast', 'Lunch', 'Dinner'] as FoodMealType[]).map((mealType, index) => {
                            const hasToken = availableTokens.some(t => t.mealType === mealType);
                            const alreadyClaimed = myTokens.some(t => 
                                t.mealType === mealType && 
                                t.issuedAt.startsWith(new Date().toISOString().slice(0, 10))
                            );
                            
                            const colors = [
                                { bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-200 dark:border-orange-800', btn: 'bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600' },
                                { bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', btn: 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600' },
                                { bg: 'bg-indigo-50 dark:bg-indigo-900/20', border: 'border-indigo-200 dark:border-indigo-800', btn: 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600' }
                            ][index];
                            
                            return (
                                <div key={mealType} className={`p-6 text-center rounded-lg border shadow-sm ${colors.bg} ${colors.border}`}>
                                    <span className="text-5xl mb-3 block">
                                        {mealType === 'Breakfast' ? '🌅' : mealType === 'Lunch' ? '🍱' : '🌙'}
                                    </span>
                                    <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-2 text-lg">{mealType}</h4>
                                    {alreadyClaimed ? (
                                        <span className="text-green-600 dark:text-green-400 text-sm font-semibold">✓ Already Claimed</span>
                                    ) : hasToken ? (
                                        <button 
                                            onClick={() => handleClaimMeal(mealType)} 
                                            className={`w-full ${colors.btn} text-white font-semibold py-3 mt-2 rounded-lg transition-all duration-200 transform hover:scale-105`}
                                        >
                                            Claim Token
                                        </button>
                                    ) : (
                                        <span className="text-slate-500 dark:text-slate-400 text-sm">Not Available</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* My Tokens */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">My Tokens</h3>
                    {myTokens.length === 0 ? (
                        <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                            <span className="text-6xl mb-4 block">📭</span>
                            <p className="text-lg">You haven't claimed any tokens yet</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {myTokens.map(token => {
                                const isExpired = token.expiresAt && new Date() > new Date(token.expiresAt);
                                const status = token.used ? 'used' : (isExpired ? 'expired' : 'active');
                                const statusColors = {
                                    used: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400',
                                    expired: 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400',
                                    active: 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                };
                                const cardColors = {
                                    used: 'opacity-50 bg-gray-50 dark:bg-gray-800/50',
                                    expired: 'opacity-60 bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800',
                                    active: 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800'
                                };
                                
                                return (
                                    <div key={token.id} className={`p-4 rounded-lg border shadow-sm transition-all duration-300 ${cardColors[status]}`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-2xl">
                                                {token.mealType === 'Breakfast' ? '🌅' : token.mealType === 'Lunch' ? '🍱' : '🌙'}
                                            </span>
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[status]}`}>
                                                {status.charAt(0).toUpperCase() + status.slice(1)}
                                            </span>
                                        </div>
                                        <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-1">{token.mealType}</h4>
                                        <p className="text-slate-600 dark:text-slate-400 text-sm mb-2">Token ID: {token.id}</p>
                                        <p className="text-slate-500 dark:text-slate-400 text-xs mb-3">
                                            Claimed: {new Date(token.claimedAt!).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                                        </p>
                                        {token.used && (
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                                                Used: {new Date(token.usedAt!).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                                            </p>
                                        )}
                                        {isExpired && !token.used && (
                                            <p className="text-xs text-red-600 dark:text-red-400 mt-2">
                                                Expired: {new Date(token.expiresAt!).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                                            </p>
                                        )}
                                        {status === 'active' && (
                                            <div className="bg-white dark:bg-gray-100 p-3 rounded-lg mb-3">
                                                <QRCodeSVG value={token.id} size={150} className="mx-auto" />
                                            </div>
                                        )}
                                        <button onClick={() => setSelectedToken(token)} className="w-full bg-slate-600 hover:bg-slate-700 text-white font-medium py-2 rounded-lg mt-3 transition-colors">
                                            View Details
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Token Detail Modal */}
            {selectedToken && (
                <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4" onClick={() => setSelectedToken(null)}>
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
                        <div className="text-center mb-4">
                            <span className="text-6xl mb-4 block">
                                {selectedToken.mealType === 'Breakfast' ? '🌅' : selectedToken.mealType === 'Lunch' ? '🍱' : '🌙'}
                            </span>
                            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">{selectedToken.mealType} Token</h3>
                            <p className="text-slate-600 dark:text-slate-400">{selectedToken.id}</p>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-slate-500 dark:text-slate-400">Status:</span>
                                <span className={`font-semibold ${
                                    selectedToken.used ? 'text-gray-600 dark:text-gray-400' : 
                                    (selectedToken.expiresAt && new Date() > new Date(selectedToken.expiresAt)) ? 'text-red-600 dark:text-red-400' : 
                                    'text-green-600 dark:text-green-400'
                                }`}>
                                    {selectedToken.used ? 'Used' : 
                                     (selectedToken.expiresAt && new Date() > new Date(selectedToken.expiresAt)) ? 'Expired' : 
                                     'Active'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500 dark:text-slate-400">Payment:</span>
                                <span className="text-slate-800 dark:text-slate-100">{selectedToken.paymentType}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500 dark:text-slate-400">Claimed:</span>
                                <span className="text-slate-800 dark:text-slate-100">{new Date(selectedToken.claimedAt!).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</span>
                            </div>
                            {selectedToken.used && (
                                <div className="flex justify-between">
                                    <span className="text-slate-500 dark:text-slate-400">Used:</span>
                                    <span className="text-slate-800 dark:text-slate-100">{new Date(selectedToken.usedAt!).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</span>
                                </div>
                            )}
                            {selectedToken.expiresAt && new Date() > new Date(selectedToken.expiresAt) && !selectedToken.used && (
                                <div className="flex justify-between">
                                    <span className="text-slate-500 dark:text-slate-400">Expired:</span>
                                    <span className="text-red-600 dark:text-red-400">{new Date(selectedToken.expiresAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</span>
                                </div>
                            )}
                        </div>
                        {(() => {
                            const isExpired = selectedToken.expiresAt && new Date() > new Date(selectedToken.expiresAt);
                            const showQR = !selectedToken.used && !isExpired;
                            return showQR ? (
                                <div className="bg-white dark:bg-gray-100 p-4 rounded-lg mb-4">
                                    <QRCodeSVG value={selectedToken.id} size={250} className="mx-auto" />
                                </div>
                            ) : null;
                        })()}
                        <button onClick={() => setSelectedToken(null)} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-lg mt-6 transition-colors">
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentPortal;