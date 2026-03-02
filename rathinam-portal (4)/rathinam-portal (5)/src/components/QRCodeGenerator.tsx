import React, { useState } from 'react';
import { QrCodeIcon, ArrowLeftIcon, DownloadIcon } from './icons';

interface QRCodeGeneratorProps {
    onBack: () => void;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({ onBack }) => {
    const [passId, setPassId] = useState('');
    const [name, setName] = useState('');
    const [type, setType] = useState<'temporary' | 'permanent'>('temporary');
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const generateQRCode = async () => {
        if (!passId || !name) return;
        
        setIsGenerating(true);
        try {
            const params = new URLSearchParams({
                passId,
                name,
                type
            });
            
            const response = await fetch(`http://localhost:3001/api/gate-pass/qr/generate?${params}`);
            if (response.ok) {
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                setQrCodeUrl(url);
            } else {
                console.error('Failed to generate QR code');
            }
        } catch (error) {
            console.error('Error generating QR code:', error);
        } finally {
            setIsGenerating(false);
        }
    };

    const downloadQRCode = () => {
        if (!qrCodeUrl) return;
        
        const link = document.createElement('a');
        link.href = qrCodeUrl;
        link.download = `qr-code-${passId}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
                <div className="flex items-center gap-4 mb-6">
                    <button
                        onClick={onBack}
                        className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                        <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-3">
                        <QrCodeIcon className="w-8 h-8 text-indigo-600" />
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                            Generate QR Code
                        </h1>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                Pass ID
                            </label>
                            <input
                                type="text"
                                value={passId}
                                onChange={(e) => setPassId(e.target.value)}
                                placeholder="Enter pass ID (e.g., T1234)"
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-700 dark:text-slate-100"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter person's name"
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-700 dark:text-slate-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Pass Type
                        </label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value as 'temporary' | 'permanent')}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-700 dark:text-slate-100"
                        >
                            <option value="temporary">Temporary</option>
                            <option value="permanent">Permanent</option>
                        </select>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={generateQRCode}
                            disabled={!passId || !name || isGenerating}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            <QrCodeIcon className="w-4 h-4" />
                            {isGenerating ? 'Generating...' : 'Generate QR Code'}
                        </button>

                        {qrCodeUrl && (
                            <button
                                onClick={downloadQRCode}
                                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2"
                            >
                                <DownloadIcon className="w-4 h-4" />
                                Download
                            </button>
                        )}
                    </div>

                    {qrCodeUrl && (
                        <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                            <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-4">
                                Generated QR Code
                            </h3>
                            <div className="flex justify-center">
                                <img
                                    src={qrCodeUrl}
                                    alt="Generated QR Code"
                                    className="max-w-xs border border-slate-200 dark:border-slate-600 rounded-lg"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default QRCodeGenerator;
