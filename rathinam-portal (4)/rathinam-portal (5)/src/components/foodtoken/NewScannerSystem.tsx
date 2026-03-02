import React, { useState, useEffect } from 'react';
import type { FoodToken } from '../../types';
import CameraScanner from './CameraScanner';
import { DatabaseSync } from '../../services/DatabaseSync';

interface NewScannerSystemProps {
    onLogout: () => void;
    scannerName: string;
    onNavigate?: (view: string) => void;
}

const NewScannerSystem: React.FC<NewScannerSystemProps> = ({ onLogout, scannerName, onNavigate }) => {
    const [tokenId, setTokenId] = useState('');
    const [result, setResult] = useState<{ success: boolean; message: string; token?: any } | null>(null);
    const [scanning, setScanning] = useState(false);
    const [stats, setStats] = useState({ todayScanned: 0, totalTokens: 0, availableToday: 0 });
    const [recentScans, setRecentScans] = useState<any[]>([]);
    const [showCamera, setShowCamera] = useState(false);

    const loadStats = async () => {
        const saved = localStorage.getItem('food-tokens');
        const tokens = saved ? JSON.parse(saved) : [];
        const today = new Date().toISOString().slice(0, 10);
        const todayScanned = tokens.filter((t: any) => t.used && t.usedAt?.startsWith(today)).length;
        const availableToday = tokens.filter((t: any) => !t.used && (!t.expiresAt || new Date(t.expiresAt) > new Date())).length;
        setStats({ todayScanned, totalTokens: tokens.length, availableToday });
    };

    const getRecentScans = async () => {
        const saved = localStorage.getItem('food-tokens');
        const tokens = saved ? JSON.parse(saved) : [];
        const today = new Date().toISOString().slice(0, 10);
        
        return tokens
            .filter((t: any) => t.used && t.usedAt?.startsWith(today))
            .sort((a: any, b: any) => new Date(b.usedAt).getTime() - new Date(a.usedAt).getTime())
            .slice(0, 10);
    };

    useEffect(() => {
        loadStats();
        const loadRecentScans = async () => {
            const scans = await getRecentScans();
            setRecentScans(scans);
        };
        loadRecentScans();
        
        const interval = setInterval(() => {
            loadStats();
            loadRecentScans();
        }, 5000);
        
        return () => clearInterval(interval);
    }, []);

    const handleScan = async () => {
        if (!tokenId.trim()) return;

        setScanning(true);

        try {
            const saved = localStorage.getItem('food-tokens');
            const tokens = saved ? JSON.parse(saved) : [];
            
            // Try to parse as JSON (from QR code)
            let scannedId = tokenId.trim();
            try {
                const parsed = JSON.parse(tokenId.trim());
                if (parsed.tokenId) {
                    scannedId = parsed.tokenId;
                }
            } catch {
                // Not JSON, use as-is
            }
            
            const token = tokens.find((t: any) => t.id === scannedId);
            
            if (!token) {
                setResult({ success: false, message: 'Token not found' });
            } else {
                const isExpired = token.expiresAt && new Date(token.expiresAt) < new Date();
                if (isExpired) {
                    setResult({ success: false, message: 'Expired', token });
                } else if (token.used) {
                    setResult({ success: false, message: 'Already used!', token });
                } else {
                    // Guest tokens don't need to be claimed
                    const updatedTokens = tokens.map((t: any) => 
                        t.id === scannedId
                            ? { ...t, used: true, usedAt: new Date().toISOString(), usedBy: scannerName }
                            : t
                    );

                    localStorage.setItem('food-tokens', JSON.stringify(updatedTokens));
                    window.dispatchEvent(new StorageEvent('storage', {
                        key: 'food-tokens',
                        newValue: JSON.stringify(updatedTokens)
                    }));
                    
                    // Sync to database
                    DatabaseSync.syncTokens(updatedTokens).catch(error => {
                        console.error('❌ Failed to sync token usage:', error);
                    });
                    
                    setResult({ success: true, message: 'Valid token', token });
                }
            }
        } catch (error) {
            setResult({ success: false, message: 'Scan failed' });
        }

        setScanning(false);
        loadStats();
        const scans = await getRecentScans();
        setRecentScans(scans);

        setTimeout(() => {
            setTokenId('');
            setResult(null);
        }, 3000);
    };

    return (
        <>
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
            {/* Header */}
            <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 px-6 py-4">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <span className="text-4xl">📱</span>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Scanner System</h1>
                            <p className="text-slate-600 dark:text-slate-400 text-sm">Operator: {scannerName}</p>
                        </div>
                    </div>
                    <button onClick={onLogout} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg transition-colors">
                        Logout
                    </button>
                </div>
            </div>
            
            <div className="p-6">
                <div className="max-w-4xl mx-auto">

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-6 mb-8">
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-6 rounded-lg shadow-sm">
                            <div className="text-center">
                                <span className="text-4xl mb-3 block">✅</span>
                                <p className="text-slate-600 dark:text-slate-400 text-sm mb-2 font-medium">Scanned Today</p>
                                <p className="text-3xl font-bold text-green-600 dark:text-green-400">{stats.todayScanned}</p>
                            </div>
                        </div>
                        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 p-6 rounded-lg shadow-sm">
                            <div className="text-center">
                                <span className="text-4xl mb-3 block">🔄</span>
                                <p className="text-slate-600 dark:text-slate-400 text-sm mb-2 font-medium">Ready to Scan</p>
                                <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{stats.availableToday}</p>
                            </div>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-6 rounded-lg shadow-sm">
                            <div className="text-center">
                                <span className="text-4xl mb-3 block">🎫</span>
                                <p className="text-slate-600 dark:text-slate-400 text-sm mb-2 font-medium">Total Tokens</p>
                                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{stats.totalTokens}</p>
                            </div>
                        </div>
                    </div>

                    {/* Scanner Interface */}
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm mb-8">
                        <div className="text-center mb-8">
                            <div className={`inline-block p-8 rounded-full mb-6 ${
                                scanning ? 'bg-yellow-100 dark:bg-yellow-900/30 animate-pulse' : 
                                result?.success ? 'bg-green-100 dark:bg-green-900/30' : 
                                result ? 'bg-red-100 dark:bg-red-900/30' : 'bg-indigo-100 dark:bg-indigo-900/30'
                            }`}>
                                <span className="text-7xl">
                                    {scanning ? '⏳' : result?.success ? '✅' : result ? '❌' : '🔍'}
                                </span>
                            </div>
                            <h2 className={`text-2xl font-bold mb-2 ${
                                scanning ? 'text-yellow-600 dark:text-yellow-400' : 
                                result?.success ? 'text-green-600 dark:text-green-400' : 
                                result ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-slate-100'
                            }`}>
                                {scanning ? 'Scanning...' : result ? result.message : 'Ready to Scan'}
                            </h2>
                        </div>

                        <div className="space-y-6">
                            <input
                                type="text"
                                value={tokenId}
                                onChange={(e) => setTokenId(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleScan()}
                                className="w-full text-2xl py-4 text-center font-mono bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                placeholder="FT-XXXXXXXX-XXX"
                                autoFocus
                                disabled={scanning}
                            />

                            <div className="grid grid-cols-2 gap-6">
                                <button
                                    onClick={handleScan}
                                    disabled={scanning || !tokenId.trim()}
                                    className={`py-6 text-lg font-bold rounded-lg transition-colors ${
                                        scanning ? 'bg-yellow-500 cursor-wait' :
                                        result?.success ? 'bg-green-600 hover:bg-green-700' :
                                        result ? 'bg-red-600 hover:bg-red-700' :
                                        'bg-indigo-600 hover:bg-indigo-700'
                                    } text-white disabled:opacity-50`}
                                >
                                    {scanning ? '⏳ Scanning...' : result?.success ? '✅ Valid' : result ? '❌ INVALID' : '🔍 Scan'}
                                </button>
                                <button
                                    onClick={() => setShowCamera(true)}
                                    disabled={scanning}
                                    className="py-6 text-lg font-bold rounded-lg bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 transition-colors"
                                >
                                    📷 Camera
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Recent Scans */}
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">Recent Scans (Today)</h3>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            {recentScans.map((token: any, index: number) => (
                                <div key={`${token.id}-${index}`} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
                                    <div className="flex items-center gap-4">
                                        <span className="text-2xl">
                                            {token.mealType === 'Breakfast' ? '🌅' : token.mealType === 'Lunch' ? '🍱' : '🌙'}
                                        </span>
                                        <div>
                                            <p className="text-slate-800 dark:text-slate-100 font-semibold text-sm">{token.id}</p>
                                            <p className="text-slate-600 dark:text-slate-400 text-xs">
                                                {token.studentName || token.userCategory} • {new Date(token.usedAt).toLocaleTimeString()}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-green-600 dark:text-green-400 text-xl">✓</span>
                                </div>
                            ))}
                            {recentScans.length === 0 && (
                                <div className="text-center py-12">
                                    <div className="text-6xl mb-4">📋</div>
                                    <p className="text-slate-500 dark:text-slate-400 font-medium">No scans yet today</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Camera Scanner */}
            {showCamera && <CameraScanner
                    isActive={showCamera}
                    onClose={() => setShowCamera(false)}
                    onScanSuccess={async (decodedText) => {
                        setShowCamera(false);
                        
                        // Try to parse as JSON (from QR code)
                        let scannedId = decodedText;
                        try {
                            const data = JSON.parse(decodedText);
                            scannedId = data.tokenId || data.id || decodedText;
                        } catch {}
                        
                        setTokenId(scannedId);
                        
                        // Process scan immediately
                        setScanning(true);
                        try {
                            const saved = localStorage.getItem('food-tokens');
                            const tokens = saved ? JSON.parse(saved) : [];
                            const token = tokens.find((t: any) => t.id === scannedId.trim());
                            
                            if (!token) {
                                setResult({ success: false, message: 'Token not found' });
                            } else {
                                const isExpired = token.expiresAt && new Date(token.expiresAt) < new Date();
                                if (isExpired) {
                                    setResult({ success: false, message: 'Expired', token });
                                } else if (token.used) {
                                    setResult({ success: false, message: 'Already used!', token });
                                } else {
                                    // Guest tokens don't need to be claimed
                                    const updatedTokens = tokens.map((t: any) => 
                                        t.id === scannedId.trim() 
                                            ? { ...t, used: true, usedAt: new Date().toISOString(), usedBy: scannerName }
                                            : t
                                    );
                                    localStorage.setItem('food-tokens', JSON.stringify(updatedTokens));
                                    window.dispatchEvent(new StorageEvent('storage', {
                                        key: 'food-tokens',
                                        newValue: JSON.stringify(updatedTokens)
                                    }));
                                    
                                    // Sync to database
                                    DatabaseSync.syncTokens(updatedTokens).catch(error => {
                                        console.error('❌ Failed to sync token usage:', error);
                                    });
                                    
                                    setResult({ success: true, message: 'Valid token', token });
                                }
                            }
                        } catch (error) {
                            setResult({ success: false, message: 'Scan failed' });
                        }
                        setScanning(false);
                        
                        loadStats();
                        const scans = await getRecentScans();
                        setRecentScans(scans);
                        
                        setTimeout(() => {
                            setTokenId('');
                            setResult(null);
                        }, 3000);
                    }}
                    onScanError={(error) => {
                        setResult({ success: false, message: error });
                        setTimeout(() => setResult(null), 3000);
                    }}
                />}
        </div>
        </>
    );
};

export default NewScannerSystem;