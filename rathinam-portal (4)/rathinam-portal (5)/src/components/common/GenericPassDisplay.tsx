import React, { useState } from 'react';
import { PrinterIcon, WhatsAppIcon, DownloadIcon, LinkIcon } from '../icons';

export interface PassDisplayInfoRow {
    icon: React.FC<{ className?: string, style?: React.CSSProperties }>;
    label: string;
    value: string;
    mono?: boolean;
}

interface GenericPassDisplayProps {
    title: string;
    companyName: string;
    qrCodeUrl: string;
    passNumber: string;
    validUntil: Date;
    photoUrl: string;
    name: string;
    subtitle: string;
    infoRows: PassDisplayInfoRow[];
    onDone: () => void;
    shareUrl: string;
    shareDetails: {
        whatsAppNumber?: string;
        whatsAppMessage: string;
    };
    onGenerateImage: () => Promise<Blob | null>;
}

export const GenericPassDisplay: React.FC<GenericPassDisplayProps> = (props) => {
    const {
        title, companyName, qrCodeUrl, passNumber, validUntil, photoUrl,
        name, subtitle, infoRows, onDone, shareUrl, shareDetails, onGenerateImage
    } = props;
    
    const [isLinkCopied, setIsLinkCopied] = useState(false);
    const [enableQR, setEnableQR] = useState(true);

    const handlePrint = () => {
        window.print();
    };
      
    const handleDownloadImage = async () => {
        if (enableQR) {
            // Generate PNG with QR code
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            
            canvas.width = 400; canvas.height = 700;
            ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 400, 700);
            
            // Header with gradient effect
            const gradient = ctx.createLinearGradient(0, 0, 0, 100);
            gradient.addColorStop(0, '#4f46e5');
            gradient.addColorStop(1, '#3730a3');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, 400, 100);
            
            // Company name and title
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 22px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(companyName, 200, 35);
            ctx.font = 'bold 18px Arial';
            ctx.fillText(title, 200, 65);
            
            // Name and subtitle
            ctx.fillStyle = '#1f2937';
            ctx.font = 'bold 26px Arial';
            ctx.fillText(name, 200, 140);
            ctx.font = '16px Arial';
            ctx.fillStyle = '#6b7280';
            ctx.fillText(subtitle, 200, 165);
            
            // Pass number with background
            ctx.fillStyle = '#f3f4f6';
            ctx.fillRect(50, 180, 300, 35);
            ctx.strokeStyle = '#d1d5db';
            ctx.lineWidth = 1;
            ctx.strokeRect(50, 180, 300, 35);
            ctx.fillStyle = '#1f2937';
            ctx.font = 'bold 18px monospace';
            ctx.fillText(`Pass: ${passNumber}`, 200, 202);
            
            try {
                // Generate QR code with pass data
                const qrData = JSON.stringify({
                    passId: passNumber,
                    name: name,
                    company: subtitle,
                    validUntil: validUntil.toISOString(),
                    shareUrl: shareUrl,
                    timestamp: new Date().toISOString()
                });
                
                // Use backend to generate complete pass with QR code
                const passResponse = await fetch('/api/gate-pass/generate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        passNumber: passNumber,
                        name: name,
                        type: title.toLowerCase().includes('temporary') ? 'temporary' : 'gate_pass',
                        company: companyName,
                        vehicle: infoRows.find(row => row.label.includes('License'))?.value || '',
                        purpose: subtitle,
                        validUntil: validUntil.toISOString()
                    })
                });
                
                if (passResponse.ok) {
                    // Backend generated the complete pass
                    const passBlob = await passResponse.blob();
                    const url = URL.createObjectURL(passBlob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${title.replace(/\s+/g, '_')}_${passNumber}_QR.png`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                } else {
                    // Fallback to client-side generation
                    const QRCode = (await import('qrcode')).default;
                    const qrDataURL = await QRCode.toDataURL(qrData, {
                        width: 200,
                        margin: 2,
                        color: {
                            dark: '#000000',
                            light: '#ffffff'
                        }
                    });
                    
                    const qrImg = new Image();
                    qrImg.onload = () => {
                        // QR code with border
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(90, 230, 220, 220);
                        ctx.strokeStyle = '#d1d5db';
                        ctx.lineWidth = 2;
                        ctx.strokeRect(90, 230, 220, 220);
                        ctx.drawImage(qrImg, 100, 240, 200, 200);
                        
                        // Info rows
                        let yPos = 480;
                        ctx.fillStyle = '#374151';
                        ctx.font = '14px Arial';
                        ctx.textAlign = 'left';
                        
                        infoRows.forEach((row, index) => {
                            if (row.value && row.value !== 'N/A') {
                                ctx.fillText(`${row.label}: ${row.value}`, 30, yPos);
                                yPos += 25;
                            }
                        });
                        
                        // Valid until
                        ctx.fillStyle = '#dc2626';
                        ctx.font = 'bold 16px Arial';
                        ctx.textAlign = 'center';
                        ctx.fillText(`Valid Until: ${validUntil.toLocaleString()}`, 200, yPos + 20);
                        
                        // Footer
                        ctx.fillStyle = '#9ca3af';
                        ctx.font = '12px Arial';
                        ctx.fillText('Scan QR code for verification', 200, yPos + 50);
                        
                        // Download the canvas as PNG
                        canvas.toBlob((blob) => {
                            if (blob) {
                                const url = URL.createObjectURL(blob);
                                const link = document.createElement('a');
                                link.href = url;
                                link.download = `${title.replace(/\s+/g, '_')}_${passNumber}_QR.png`;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                                URL.revokeObjectURL(url);
                            }
                        }, 'image/png');
                    };
                    qrImg.src = qrDataURL;
                }
                
            } catch (error) {
                console.error('Pass generation error:', error);
                // Final fallback without QR
                ctx.fillStyle = '#ef4444';
                ctx.font = '16px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('Pass Generation Failed', 200, 350);
                
                canvas.toBlob((blob) => {
                    if (blob) {
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = `${title.replace(/\s+/g, '_')}_${passNumber}.png`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        URL.revokeObjectURL(url);
                    }
                }, 'image/png');
            }
        } else {
            // Original download without QR
            const imageBlob = await onGenerateImage();
            if (imageBlob) {
                const url = URL.createObjectURL(imageBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${title.replace(/\s+/g, '_')}_${passNumber}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            }
        }
    };

    const handleShareWhatsApp = async () => {
        const { whatsAppNumber, whatsAppMessage } = shareDetails;
        if (!whatsAppNumber) {
            alert('Contact mobile number is not available.');
            return;
        }
        
        const phoneNumber = whatsAppNumber.replace(/\D/g, '');
        const encodedText = encodeURIComponent(whatsAppMessage);
        
        const isMobile = /Mobi|Android/i.test(navigator.userAgent);
        const whatsappUrl = isMobile
            ? `https://wa.me/${phoneNumber}?text=${encodedText}`
            : `https://web.whatsapp.com/send?phone=${phoneNumber}&text=${encodedText}`;
        
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
            setIsLinkCopied(true);
            setTimeout(() => setIsLinkCopied(false), 2000);
        });
    };

    return (
        <>
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #print-section, #print-section * { visibility: visible; }
                    #print-section { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
                }
            `}</style>
            <div className="max-w-md mx-auto">
                <div id="print-section" className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
                    <div className="bg-gradient-to-br from-indigo-600 to-blue-500 p-6 text-white text-center">
                        <h2 className="text-2xl font-bold">{title}</h2>
                        <p className="opacity-80">{companyName}</p>
                    </div>
                    <div className="p-8 pt-4 flex flex-col items-center space-y-4">
                        <img src={photoUrl} alt={name} className="-mt-12 w-24 h-24 rounded-full object-cover shadow-lg border-4 border-white dark:border-gray-800" />
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{name}</h3>
                        <p className="text-gray-500 dark:text-gray-400 -mt-2">{subtitle}</p>
                        <img src={qrCodeUrl} alt="QR Code" className="rounded-lg shadow-lg"/>
                    </div>
                    <div className="text-center">
                        <p className="text-gray-500 dark:text-gray-400">Pass Number</p>
                        <p className="text-2xl font-mono font-bold tracking-wider text-gray-800 dark:text-gray-100">{passNumber}</p>
                    </div>
                    <div className="border-t dark:border-gray-700 pt-6 space-y-4 p-6">
                        {infoRows.map((row, index) => (
                            <div key={index} className="flex items-start">
                                <div className="w-8 pt-1"><row.icon className="w-5 h-5 text-indigo-500 dark:text-indigo-400"/></div>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{row.label}</p>
                                    <p className={`font-semibold text-gray-800 dark:text-gray-100 ${row.mono ? 'font-mono' : ''}`}>{row.value}</p>
                                </div>
                            </div>
                        ))}
                        <div className="text-center pt-2">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Valid Until</p>
                            <p className="font-semibold text-gray-700 dark:text-gray-300">{validUntil.toLocaleString()}</p>
                        </div>
                    </div>
                    <div className="p-6 bg-gray-50 dark:bg-gray-800/50 flex flex-col space-y-4 print:hidden">
                        <div className="p-4 rounded-lg bg-gray-100 dark:bg-gray-900/50">
                            <div className="flex items-center justify-between mb-3">
                                <label className="text-sm font-semibold text-gray-600 dark:text-gray-300 flex items-center">
                                    <LinkIcon className="w-5 h-5 mr-2"/> Manual Check-in Link
                                </label>
                                <label className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                    <input 
                                        type="checkbox" 
                                        checked={enableQR} 
                                        onChange={(e) => setEnableQR(e.target.checked)}
                                        className="mr-2"
                                    />
                                    Enable QR
                                </label>
                            </div>
                            <div className="flex gap-2">
                                <input type="text" readOnly value={shareUrl} className="w-full text-sm bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none"/>
                                <button onClick={handleCopyLink} className="px-3 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 font-semibold text-sm transition-colors w-24">
                                    {isLinkCopied ? 'Copied!' : 'Copy'}
                                </button>
                            </div>
                        </div>

                        <button onClick={onDone} className="w-full py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700">Done</button>
                        <div className="grid grid-cols-3 gap-2">
                            <button onClick={handleShareWhatsApp} className="action-btn bg-green-500 hover:bg-green-600"><WhatsAppIcon className="w-5 h-5"/><span>Share</span></button>
                            <button onClick={handleDownloadImage} className="action-btn bg-gray-600 hover:bg-gray-700"><DownloadIcon className="w-5 h-5"/><span>PNG</span></button>
                            <button onClick={handlePrint} className="action-btn bg-gray-600 hover:bg-gray-700"><PrinterIcon className="w-5 h-5"/><span>Print</span></button>
                        </div>
                         <style>{`.action-btn { width: 100%; padding-top: 0.5rem; padding-bottom: 0.5rem; color: white; font-weight: 600; font-size: 0.875rem; line-height: 1.25rem; border-radius: 0.5rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); transition: all 0.2s; display: flex; align-items: center; justify-content: center; column-gap: 0.5rem; }`}</style>
                    </div>
                </div>
            </div>
        </>
    );
};
