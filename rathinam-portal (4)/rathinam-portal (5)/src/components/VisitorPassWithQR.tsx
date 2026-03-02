import React, { useState } from 'react';

interface VisitorPassWithQRProps {
    passData: {
        pass_id: string;
        full_name: string;
        mobile: string;
        vehicle_number?: string;
        meet_person: string;
        purpose: string;
        profile_photo?: string;
        valid_from: string;
        valid_to: string;
        qr_png_url: string;
        token: string;
    };
    onClose: () => void;
}

const VisitorPassWithQR: React.FC<VisitorPassWithQRProps> = ({ passData, onClose }) => {
    const [qrPreview, setQrPreview] = useState<string>('');

    React.useEffect(() => {
        // Load QR code preview
        if (passData.qr_png_url) {
            setQrPreview(`/api${passData.qr_png_url}`);
        }
    }, [passData.qr_png_url]);

    const downloadQR = async () => {
        try {
            const response = await fetch(`/api/visitor/qr/${passData.pass_id}.png`);
            const blob = await response.blob();
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `QR_${passData.full_name.replace(/\s+/g, '_')}_${passData.pass_id}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading QR code:', error);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full mx-4">
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                            Visitor Pass - {passData.pass_id}
                        </h2>
                        <button
                            onClick={onClose}
                            className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="text-center mb-6">
                        <img
                            src={passData.profile_photo || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(passData.full_name)}`}
                            alt={passData.full_name}
                            className="w-20 h-20 rounded-full mx-auto mb-4 border-2 border-slate-200"
                        />
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                            {passData.full_name}
                        </h3>
                        <p className="text-slate-600 dark:text-slate-400">{passData.mobile}</p>
                    </div>

                    <div className="space-y-3 mb-6">
                        {passData.vehicle_number && (
                            <div className="flex justify-between">
                                <span className="text-slate-600 dark:text-slate-400">Vehicle:</span>
                                <span className="text-slate-800 dark:text-slate-100">{passData.vehicle_number}</span>
                            </div>
                        )}
                        <div className="flex justify-between">
                            <span className="text-slate-600 dark:text-slate-400">To Meet:</span>
                            <span className="text-slate-800 dark:text-slate-100">{passData.meet_person}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-600 dark:text-slate-400">Purpose:</span>
                            <span className="text-slate-800 dark:text-slate-100">{passData.purpose}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-600 dark:text-slate-400">Valid Until:</span>
                            <span className="text-slate-800 dark:text-slate-100">
                                {new Date(passData.valid_to).toLocaleString()}
                            </span>
                        </div>
                    </div>

                    {qrPreview && (
                        <div className="text-center mb-6">
                            <img
                                src={qrPreview}
                                alt="QR Code"
                                className="w-48 h-48 mx-auto border border-slate-200 rounded"
                            />
                            <p className="text-sm text-slate-500 mt-2">
                                Scan to view pass details
                            </p>
                        </div>
                    )}

                    <div className="flex space-x-3">
                        <button
                            onClick={downloadQR}
                            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition"
                        >
                            Download QR
                        </button>
                        <button
                            onClick={onClose}
                            className="flex-1 bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-200 py-2 px-4 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500 transition"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VisitorPassWithQR;
