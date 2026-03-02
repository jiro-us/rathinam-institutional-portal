import React, { useState, useEffect, useRef } from 'react';

// QR Code detection using jsQR library
const detectQRCode = async (canvas: HTMLCanvasElement, video: HTMLVideoElement): Promise<string | null> => {
    const ctx = canvas.getContext('2d');
    if (!ctx || !video.videoWidth || !video.videoHeight) return null;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // Use jsQR library if available, otherwise fallback to basic detection
    if (typeof window !== 'undefined' && (window as any).jsQR) {
        const code = (window as any).jsQR(imageData.data, imageData.width, imageData.height);
        return code ? code.data : null;
    }
    
    return null;
};

interface CameraScannerProps {
    onScanSuccess: (decodedText: string) => void;
    onScanError?: (error: string) => void;
    isActive: boolean;
    onClose: () => void;
}

const CameraScanner: React.FC<CameraScannerProps> = ({ 
    onScanSuccess, 
    onScanError, 
    isActive, 
    onClose 
}) => {
    const [cameras, setCameras] = useState<{id: string, label: string}[]>([]);
    const [selectedCamera, setSelectedCamera] = useState<string>('');
    const [scanning, setScanning] = useState(false);
    const [cameraReady, setCameraReady] = useState(false);
    const [error, setError] = useState<string>('');
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (isActive) {
            initializeCameras();
        } else {
            stopScanning();
        }
        return () => stopScanning();
    }, [isActive]);

    useEffect(() => {
        if (selectedCamera && isActive) {
            startScanning();
        }
    }, [selectedCamera, isActive]);

    const initializeCameras = async () => {
        try {
            // Request camera permission first
            await navigator.mediaDevices.getUserMedia({ video: true });
            
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            
            if (videoDevices.length > 0) {
                const cameraList = videoDevices.map(d => ({
                    id: d.deviceId, 
                    label: d.label || `Camera ${d.deviceId.slice(0, 8)}`
                }));
                setCameras(cameraList);
                
                // Prefer back camera for mobile devices
                const backCamera = videoDevices.find(d => 
                    d.label.toLowerCase().includes('back') || 
                    d.label.toLowerCase().includes('rear') ||
                    d.label.toLowerCase().includes('environment')
                );
                setSelectedCamera(backCamera?.deviceId || videoDevices[0].deviceId);
            } else {
                setError('No cameras found');
                onScanError?.('No cameras available');
            }
        } catch (err: any) {
            console.error('Camera init error:', err);
            setError('Camera permission denied. Please allow camera access.');
            onScanError?.('Camera access denied');
        }
    };

    const startScanning = async () => {
        if (!selectedCamera) return;

        try {
            setError('Initializing camera...');
            setCameraReady(false);
            
            // Stop any existing stream
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
            
            const constraints = {
                video: {
                    deviceId: { exact: selectedCamera },
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            streamRef.current = stream;
            
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                
                videoRef.current.onloadedmetadata = async () => {
                    try {
                        await videoRef.current!.play();
                        setCameraReady(true);
                        setScanning(true);
                        setError('');
                        
                        // Load jsQR and start detection
                        if (!(window as any).jsQR) {
                            const script = document.createElement('script');
                            script.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
                            script.onload = () => startQRDetection();
                            document.head.appendChild(script);
                        } else {
                            startQRDetection();
                        }
                    } catch (playError) {
                        console.error('Video play error:', playError);
                        setError('Failed to start video');
                    }
                };
                
                videoRef.current.onerror = (e) => {
                    console.error('Video error:', e);
                    setError('Video stream error');
                };
            }

        } catch (err: any) {
            console.error('Camera start error:', err);
            setScanning(false);
            setCameraReady(false);
            setError(err.message || 'Failed to access camera. Check permissions.');
            onScanError?.(err.message || 'Failed to start camera');
        }
    };

    const startQRDetection = () => {
        if (scanIntervalRef.current) {
            clearInterval(scanIntervalRef.current);
        }
        
        scanIntervalRef.current = setInterval(async () => {
            if (videoRef.current && canvasRef.current && videoRef.current.readyState === 4) {
                const result = await detectQRCode(canvasRef.current, videoRef.current);
                if (result) {
                    onScanSuccess(result);
                    stopScanning();
                }
            }
        }, 300);
    };

    const stopScanning = async () => {
        if (scanIntervalRef.current) {
            clearInterval(scanIntervalRef.current);
            scanIntervalRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setScanning(false);
    };

    const switchCamera = async () => {
        if (cameras.length > 1) {
            const currentIndex = cameras.findIndex(c => c.id === selectedCamera);
            const nextIndex = (currentIndex + 1) % cameras.length;
            setSelectedCamera(cameras[nextIndex].id);
            
            if (scanning) {
                await stopScanning();
                setTimeout(startScanning, 100);
            }
        }
    };

    if (!isActive) return null;

    return (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-slate-800 rounded-xl overflow-hidden">
                {/* Header */}
                <div className="p-4 bg-slate-700">
                    <div className="flex items-center justify-between">
                        <h3 className="text-white font-bold text-lg">📷 QR Scanner</h3>
                        <button 
                            onClick={onClose}
                            className="text-white hover:bg-white/20 p-2 rounded"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Camera View */}
                <div className="relative bg-black">
                    <video 
                        ref={videoRef}
                        className="w-full h-96 object-cover"
                        autoPlay
                        playsInline
                        muted
                    />
                    <canvas 
                        ref={canvasRef}
                        className="hidden"
                    />
                    
                    {/* Scanning Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-64 h-64 border-2 border-white/50 rounded-lg">
                            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-green-400 rounded-tl-lg"></div>
                            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-green-400 rounded-tr-lg"></div>
                            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-green-400 rounded-bl-lg"></div>
                            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-green-400 rounded-br-lg"></div>
                        </div>
                    </div>
                    
                    {/* Status Text */}
                    <div className="absolute bottom-4 left-4 right-4 text-center pointer-events-none">
                        <p className="text-white bg-black/70 px-4 py-2 rounded-lg text-sm font-medium">
                            {cameraReady && scanning ? '🔍 Scanning for QR codes...' : error || 'Initializing...'}
                        </p>
                    </div>
                    
                    {/* Manual Input Button */}
                    <div className="absolute bottom-16 left-4 right-4 text-center pointer-events-auto">
                        <button
                            onClick={() => {
                                const tokenId = prompt('Enter token ID manually:');
                                if (tokenId) {
                                    onScanSuccess(tokenId);
                                    stopScanning();
                                }
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm transition-colors"
                        >
                            ⌨️ Manual Entry
                        </button>
                    </div>

                    {/* Control Buttons */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2 pointer-events-auto">
                        {cameras.length > 1 && (
                            <button
                                onClick={switchCamera}
                                className="p-3 rounded-lg bg-white/20 text-white hover:bg-white/30 transition-colors"
                            >
                                🔄
                            </button>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 bg-slate-700 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => {
                                const tokenId = prompt('Enter token ID:');
                                if (tokenId) {
                                    onScanSuccess(tokenId);
                                }
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded transition-colors"
                        >
                            ⌨️ Manual
                        </button>
                        <button
                            onClick={onClose}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded transition-colors"
                        >
                            ⏹️ Close
                        </button>
                    </div>

                    {cameras.length > 1 && (
                        <select
                            value={selectedCamera}
                            onChange={(e) => setSelectedCamera(e.target.value)}
                            className="w-full bg-slate-600 text-white rounded p-3 border border-slate-500"
                        >
                            {cameras.map(cam => (
                                <option key={cam.id} value={cam.id}>{cam.label}</option>
                            ))}
                        </select>
                    )}

                    {error && (
                        <div className="bg-red-900/50 border border-red-500 text-red-200 p-3 rounded text-sm">
                            ❌ {error}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CameraScanner;