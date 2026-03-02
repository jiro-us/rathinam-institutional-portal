

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowLeftIcon, UploadIcon, PencilIcon, QrCodeIcon } from './icons';
import type { ScannablePassDetails, Visitor, Employee, Company, Pass, UnifiedEmployeePass } from '../types';
import { sanitizeForLog } from '../utils/security';

declare const Html5Qrcode: any;
declare const Html5QrcodeSupportedFormats: any;

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError: (errorMessage: string) => void;
  onManualSearch: (term: string) => void;
  onBack: () => void;
  onCheckOut: (passId: string) => void;
  onReCheckIn: (passId: string) => void;
  onUpdatePass: (passId: string, updates: { validUntil?: Date; vehicle?: { licensePlate: string; type: string } }) => void;
  scannedPass: ScannablePassDetails | null;
  scanError: string | null;
  companies: Company[];
}

const QRScanner: React.FC<QRScannerProps> = ({ onScanSuccess, onScanError, onManualSearch, onBack, onCheckOut, onReCheckIn, onUpdatePass, scannedPass, scanError, companies }) => {
  const html5QrCodeRef = useRef<any>(null);
  const scannerStateRef = useRef<'idle' | 'starting' | 'scanning' | 'stopping'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualSearchTerm, setManualSearchTerm] = useState('');

  const onScanSuccessRef = useRef(onScanSuccess);
  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
  }, [onScanSuccess]);

  const stopScanner = useCallback(async () => {
    const scanner = html5QrCodeRef.current;
    if (!scanner || (scannerStateRef.current !== 'scanning' && scannerStateRef.current !== 'starting')) {
        return;
    }

    try {
        if (scanner.isScanning) {
            scannerStateRef.current = 'stopping';
            await scanner.stop();
        }
    } catch (err) {
        console.error("Failed to stop scanner.", err);
    } finally {
        scannerStateRef.current = 'idle';
        setIsScanning(false);
    }
  }, []);

  const startScanner = useCallback(async () => {
    const scanner = html5QrCodeRef.current;
    if (!scanner || scannerStateRef.current !== 'idle') {
        return;
    }
    
    try {
        onScanSuccessRef.current(''); // Clear previous results
        setCameraError(null);
        setManualSearchTerm('');
        
        scannerStateRef.current = 'starting';
        setIsScanning(true);
        
        await scanner.start(
            { facingMode: "environment" },
            { fps: 10, qrbox: { width: 250, height: 250 } },
            (decodedText: string) => {
                onScanSuccessRef.current(decodedText);
                stopScanner();
            },
            (errorMessage: string) => { /* ignore */ }
        );
        scannerStateRef.current = 'scanning';
    } catch (err: any) {
        console.error("Unable to start scanning.", err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            setCameraError("Camera permission was denied. Please grant permission in your browser settings and try again, or scan from an image file.");
        } else {
            setCameraError("Could not access camera. Please ensure it's not used by another app. You can try scanning from an image file instead.");
        }
        scannerStateRef.current = 'idle';
        setIsScanning(false);
    }
  }, [stopScanner]);

  useEffect(() => {
    if (!html5QrCodeRef.current) {
      const config = {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE]
      };
      html5QrCodeRef.current = new Html5Qrcode("qr-code-full-region", config);
    }

    return () => {
      const scanner = html5QrCodeRef.current;
      if (scanner && typeof scanner.stop === 'function' && scanner.isScanning) {
        scanner.stop().catch((error: any) => {
          console.warn('QR scanner stop failed on cleanup, which is often ignorable.', error);
        });
      }
    };
  }, []);

  const handleScanButtonClick = () => {
    if (isScanning) {
        stopScanner();
    } else {
        startScanner();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    await stopScanner();
    onScanSuccess(''); 

    const scanner = html5QrCodeRef.current;
    if (!scanner) return;

    try {
      const decodedText = await scanner.scanFile(file, false);
      onScanSuccess(decodedText);
    } catch (err: any) {
      onScanError("Could not find a QR code in the selected image. Please try another file.");
      console.error("Error scanning file:", sanitizeForLog(String(err)));
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleManualSearch = async () => {
    await stopScanner();
    onScanSuccess('');
    onManualSearch(manualSearchTerm);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        handleManualSearch();
    }
  };


  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
      <div className="flex items-center mb-4">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 mr-4">
          <ArrowLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Scan & Validate Pass</h2>
      </div>
      
      <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-900 mb-4">
        <div id="qr-code-full-region"></div>
        {cameraError && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/80 p-4 text-center">
                 <p className="text-red-400 font-semibold">{cameraError}</p>
                 <button
                    onClick={handleScanButtonClick}
                    className="mt-4 px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    Retry Camera
                </button>
             </div>
        )}
        {!isScanning && !scannedPass && !scanError && !cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 p-4">
                <div className="text-center text-white">
                    <QrCodeIcon className="w-16 h-16 mx-auto mb-4 text-gray-400"/>
                    <p className="text-lg font-semibold">Ready to scan</p>
                    <p className="text-sm text-gray-300 mb-6">Click the button below to start your camera.</p>
                </div>
                <button
                    onClick={handleScanButtonClick}
                    className="w-full max-w-xs py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
                >
                    Start Camera Scan
                </button>
            </div>
        )}
        {!isScanning && (scannedPass || scanError) && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                <ValidationResult passDetails={scannedPass} error={scanError} onCheckOut={onCheckOut} onReCheckIn={onReCheckIn} onUpdatePass={onUpdatePass} companies={companies} />
            </div>
        )}
        {isScanning && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-[250px] h-[250px] border-4 border-white/50 rounded-lg shadow-lg relative overflow-hidden">
                    <div className="scan-line"></div>
                </div>
            </div>
        )}
      </div>

      <div className="my-4 flex items-center text-gray-500 dark:text-gray-400">
        <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
        <span className="flex-shrink mx-4 text-sm font-semibold">OR</span>
        <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
      </div>

      <div className="flex gap-2">
          <input
              type="text"
              value={manualSearchTerm}
              onChange={(e) => setManualSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter Name, Plate, or Pass #"
              className="flex-grow px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-gray-700"
          />
          <button
              onClick={handleManualSearch}
              className="px-6 py-2 bg-gray-800 dark:bg-gray-700 text-white font-bold rounded-lg shadow-md hover:bg-gray-900 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition"
          >
              Search
          </button>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 mt-4">
        <button
            onClick={handleScanButtonClick}
            className="w-full py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
        >
            {isScanning ? 'Stop Camera' : 'Scan Another Pass'}
        </button>
        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
        <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3 bg-gray-600 text-white font-bold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition flex items-center justify-center space-x-2"
        >
           <UploadIcon className="w-5 h-5"/>
           <span>Scan from Image</span>
        </button>
      </div>

       <style>{`
        #qr-code-full-region video {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover;
        }
        #qr-code-full-region_dashboard_section_csr {
            display: none;
        }
        .scan-line {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, transparent, rgba(0, 255, 0, 0.8), transparent);
          box-shadow: 0 0 10px rgba(0, 255, 0, 0.8);
          animation: scan 2s infinite linear;
        }

        @keyframes scan {
          0% { transform: translateY(0); }
          100% { transform: translateY(245px); }
        }
      `}</style>
    </div>
  );
};

const ValidationResult: React.FC<{
    passDetails?: ScannablePassDetails | null;
    error?: string | null;
    onCheckOut?: (passId: string) => void;
    onReCheckIn?: (passId: string) => void;
    onUpdatePass?: (passId: string, updates: { validUntil?: Date; vehicle?: { licensePlate: string; type: string } }) => void;
    companies: Company[];
}> = ({ passDetails, error, onCheckOut, onReCheckIn, onUpdatePass, companies }) => {
    const [isEditing, setIsEditing] = useState(false);

    if (error) {
        return (
            <div className="m-4 p-6 rounded-xl w-full max-w-sm text-center bg-red-100 dark:bg-red-900/50 border-red-500 border">
                <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-red-500">
                    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </div>
                <h3 className="text-2xl font-bold text-red-800 dark:text-red-200">Access Denied</h3>
                <p className="mt-2 text-red-700 dark:text-red-300">{error}</p>
            </div>
        );
    }

    if (!passDetails) return null;

    if (isEditing && onUpdatePass) {
        // This EditPassForm needs to be adapted for ScannablePassDetails if editing employee passes is required.
        // For now, let's assume it only works for visitors for simplicity, or disable it.
        // A more complex Edit form would be needed for ScannablePassDetails.
        return <p>Editing not supported for this pass type yet.</p>
    }

    const { pass, principal, vehicle, type, companyId } = passDetails;
    const isCheckedOut = pass.status === 'checked-out';
    const title = isCheckedOut ? `${type === 'visitor' ? 'Visitor' : 'Employee'} Checked Out` : 'Access Granted';
    const companyName = companies.find(c => c.id === companyId)?.name || 'Unknown Company';
    
    const InfoRowCompact: React.FC<{ label: string; value?: string | null; }> = ({ label, value }) => (
        <div className="flex justify-between items-start py-1.5 border-b border-gray-200 dark:border-gray-700/50 last:border-b-0">
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">{label}</p>
            <p className="text-sm text-gray-800 dark:text-gray-100 text-right">{value}</p>
        </div>
    );

    return (
        <div className="m-2 p-4 rounded-xl w-full max-w-sm text-center bg-green-100 dark:bg-green-900/50 border-green-500 border-2 shadow-lg">
            <div className="mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-2 bg-green-500">
                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h3 className="text-xl font-bold text-green-800 dark:text-green-200">{title}</h3>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">{companyName}</p>
            
            <div className="text-left mt-3 bg-white/50 dark:bg-gray-800/30 p-3 rounded-lg">
                <InfoRowCompact label="Name" value={principal.name} />
                {type === 'visitor' && <InfoRowCompact label="Company" value={(principal as Visitor).company} />}
                {type === 'employee' && <InfoRowCompact label="Department" value={(principal as Employee).department} />}
                {type === 'visitor' && <InfoRowCompact label="To Meet" value={(principal as Visitor).whomToMeet} />}
                {vehicle && (
                  <>
                    <InfoRowCompact label="License Plate" value={vehicle.licensePlate} />
                    <InfoRowCompact label="Vehicle Type" value={vehicle.type} />
                  </>
                )}
                 {vehicle?.vehiclePhotoUrl && (
                    <div className="pt-2 flex justify-center">
                        <img src={vehicle.vehiclePhotoUrl} alt="Vehicle" className="rounded-lg max-h-24 shadow-md"/>
                    </div>
                )}
            </div>

            <div className="text-left mt-3 bg-white/50 dark:bg-gray-800/30 p-3 rounded-lg">
                 {/* FIX: Use type assertions with the `in` operator as type-guarding doesn't work in the 'else' part of a ternary operator in this context. */}
                 <InfoRowCompact label="Valid Until" value={('validUntil' in pass ? pass.validUntil : (pass as UnifiedEmployeePass).expiryDate).toLocaleString()} />
                 <InfoRowCompact label="Checked In" value={('checkInTime' in pass ? pass.checkInTime : (pass as UnifiedEmployeePass).startDate)?.toLocaleString() || 'N/A'} />
                 {isCheckedOut && <InfoRowCompact label="Checked Out" value={'checkOutTime' in pass && pass.checkOutTime ? pass.checkOutTime.toLocaleString() : 'N/A'} />}
            </div>

            <div className="mt-4 space-y-2">
                {isCheckedOut && onReCheckIn && (
                    <button onClick={() => onReCheckIn(pass.id)} className="w-full py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition text-sm">
                        Check-In Again
                    </button>
                )}
                {!isCheckedOut && (
                  <div className="flex flex-col space-y-2">
                     {onCheckOut && (
                         <button onClick={() => onCheckOut(pass.id)} className="w-full py-2 bg-yellow-500 text-white font-bold rounded-lg hover:bg-yellow-600 transition text-sm">
                             Check-Out
                         </button>
                     )}
                  </div>
                )}
            </div>
        </div>
    );
};

export default QRScanner;
