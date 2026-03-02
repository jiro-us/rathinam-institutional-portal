import React, { useState, useRef } from 'react';
import type { FoodToken } from '../../types';

interface FoodTokenScannerProps {
    onScanToken: (tokenId: string, scannedBy: string) => Promise<{ success: boolean; message: string; token?: FoodToken }>;
    scannerName: string;
    addNotification: (message: string, type: 'success' | 'error') => void;
}

const FoodTokenScanner: React.FC<FoodTokenScannerProps> = ({
    onScanToken,
    scannerName,
    addNotification
}) => {
    const [manualTokenId, setManualTokenId] = useState('');
    const [scanning, setScanning] = useState(false);
    const [lastScannedToken, setLastScannedToken] = useState<FoodToken | null>(null);
    const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleManualScan = async () => {
        if (!manualTokenId.trim()) {
            addNotification('Please enter a token ID', 'error');
            return;
        }

        setScanning(true);
        setScanResult(null);
        setLastScannedToken(null);

        try {
            const result = await onScanToken(manualTokenId.trim(), scannerName);
            setScanResult(result);
            
            if (result.success) {
                setLastScannedToken(result.token || null);
                addNotification('Token scanned successfully!', 'success');
                setManualTokenId('');
            } else {
                addNotification(`Scan failed: ${result.message}`, 'error');
            }
        } catch (error) {
            addNotification('Error scanning token', 'error');
        } finally {
            setScanning(false);
            // Focus back to input for quick scanning
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleManualScan();
        }
    };

    const getStatusColor = (message: string) => {
        if (message === 'Valid token') return 'text-green-600 dark:text-green-400';
        if (message === 'Already used!') return 'text-orange-600 dark:text-orange-400';
        if (message === 'Expired') return 'text-red-600 dark:text-red-400';
        if (message === 'Not claimed') return 'text-yellow-600 dark:text-yellow-400';
        return 'text-red-600 dark:text-red-400';
    };

    const getStatusIcon = (message: string) => {
        if (message === 'Valid token') return '✅';
        if (message === 'Already used!') return '🔄';
        if (message === 'Expired') return '⏰';
        if (message === 'Not claimed') return '⚠️';
        return '❌';
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
            {/* Header */}
            <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 px-6 py-4">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Food Token Scanner</h1>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Scan or manually enter token IDs to validate and mark as used</p>
                </div>
            </div>
            
            <div className="p-6">
                <div className="max-w-4xl mx-auto">

                    {/* Scanner Info */}
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center">
                                <span className="text-indigo-600 dark:text-indigo-400 font-bold text-lg">
                                    {scannerName.charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-100">Scanner: {scannerName}</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    {new Date().toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Manual Input */}
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm mb-6">
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                            Token ID
                        </label>
                        <div className="flex gap-4">
                            <input
                                ref={inputRef}
                                type="text"
                                value={manualTokenId}
                                onChange={(e) => setManualTokenId(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Enter or scan token ID"
                                className="flex-1 px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-slate-700 dark:text-slate-100 text-lg font-mono"
                                disabled={scanning}
                                autoFocus
                            />
                            <button
                                onClick={handleManualScan}
                                disabled={scanning || !manualTokenId.trim()}
                                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:text-slate-600 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
                            >
                                {scanning ? '⏳' : '🔍'} Scan
                            </button>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                            Press Enter to scan quickly
                        </p>
                    </div>

                    {/* Scan Result */}
                    {scanResult && (
                        <div className={`p-8 rounded-lg border shadow-sm mb-6 ${
                            scanResult.success 
                                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                                : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                        }`}>
                            <div className="flex items-center gap-4 mb-6">
                                <span className="text-3xl">{getStatusIcon(scanResult.message)}</span>
                                <div>
                                    <h3 className={`font-bold text-lg ${getStatusColor(scanResult.message)}`}>
                                        {scanResult.message}
                                    </h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        Scanned at {new Date().toLocaleString()}
                                    </p>
                                </div>
                            </div>

                            {lastScannedToken && (
                                <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                                        <div>
                                            <span className="text-slate-500 dark:text-slate-400 font-medium">Token ID:</span>
                                            <p className="font-mono font-semibold text-slate-800 dark:text-slate-100 mt-1">{lastScannedToken.id}</p>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 dark:text-slate-400 font-medium">Meal Type:</span>
                                            <p className="font-semibold text-slate-800 dark:text-slate-100 mt-1">{lastScannedToken.mealType}</p>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 dark:text-slate-400 font-medium">Department:</span>
                                            <p className="font-semibold text-slate-800 dark:text-slate-100 mt-1">{lastScannedToken.userCategory}</p>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 dark:text-slate-400 font-medium">Payment:</span>
                                            <p className="font-semibold text-slate-800 dark:text-slate-100 mt-1">{lastScannedToken.paymentType}</p>
                                        </div>
                                        {lastScannedToken.studentName && (
                                            <>
                                                <div>
                                                    <span className="text-slate-500 dark:text-slate-400 font-medium">Student:</span>
                                                    <p className="font-semibold text-slate-800 dark:text-slate-100 mt-1">{lastScannedToken.studentName}</p>
                                                </div>
                                                <div>
                                                    <span className="text-slate-500 dark:text-slate-400 font-medium">Roll No:</span>
                                                    <p className="font-semibold text-slate-800 dark:text-slate-100 mt-1">{lastScannedToken.studentRollNo}</p>
                                                </div>
                                            </>
                                        )}
                                        {lastScannedToken.price && (
                                            <div>
                                                <span className="text-slate-500 dark:text-slate-400 font-medium">Price:</span>
                                                <p className="font-semibold text-slate-800 dark:text-slate-100 mt-1">₹{lastScannedToken.price}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Instructions */}
                    <div className="bg-slate-50 dark:bg-slate-700 p-6 rounded-lg border border-slate-200 dark:border-slate-600">
                        <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">Scanner Instructions:</h4>
                        <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                            <li>• Enter token ID manually or use a barcode scanner</li>
                            <li>• Press Enter or click Scan to validate the token</li>
                            <li>• Valid tokens will be marked as used automatically</li>
                            <li>• Check the status message for any issues</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FoodTokenScanner;