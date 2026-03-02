import React, { useState, useRef } from 'react';
import type { PassRequest, Company } from '../types';
import { VisitorPurpose } from '../types';
import { ArrowLeftIcon, BuildingOfficeIcon, UploadIcon, UsersIcon, CarIcon, WhatsAppIcon, CameraIcon } from './icons';
import CameraModal from './CameraModal';

interface PublicPassRequestProps {
  onSubmit: (requestData: Omit<PassRequest, 'id' | 'status'>) => void;
  onBack: () => void;
  companies: Company[];
}

type FormData = Omit<PassRequest, 'id' | 'status' | 'visitDate'> & { visitDate: string };

const PublicPassRequest: React.FC<PublicPassRequestProps> = ({ onSubmit, onBack, companies }) => {
    const [formData, setFormData] = useState<FormData>({
        visitorName: '',
        visitorContact: '',
        visitorMobileNumber: '',
        visitorCompany: '',
        purpose: VisitorPurpose.Meeting,
        visitDate: new Date().toISOString().split('T')[0],
        requesterName: '',
        requesterContact: '',
        visitorPhotoUrl: '',
        vehicleLicensePlate: '',
        vehicleType: '',
        vehiclePhotoUrl: '',
        companyId: companies[0]?.id || '',
    });
    const [submittedData, setSubmittedData] = useState<Omit<PassRequest, 'id' | 'status'> | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [cameraForField, setCameraForField] = useState<'visitorPhotoUrl' | 'vehiclePhotoUrl' | null>(null);

    const visitorFileInputRef = useRef<HTMLInputElement>(null);
    const vehicleFileInputRef = useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, fieldName: 'visitorPhotoUrl' | 'vehiclePhotoUrl') => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({ ...prev, [fieldName]: reader.result as string }));
        };
        reader.readAsDataURL(file);
      }
    };
    
    const openCamera = (field: 'visitorPhotoUrl' | 'vehiclePhotoUrl') => {
        setCameraForField(field);
        setIsCameraOpen(true);
    };

    const handleCapture = (imageDataUrl: string) => {
        if (cameraForField) {
            setFormData(prev => ({ ...prev, [cameraForField]: imageDataUrl }));
        }
        setIsCameraOpen(false);
        setCameraForField(null);
    };


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const requestData = {
            ...formData,
            visitDate: new Date(formData.visitDate),
        };
        onSubmit(requestData);
        setSubmittedData(requestData);
    };

    const handleContactSecurity = () => {
        if (!submittedData) return;
        const securityPhoneNumber = '15551234567'; // Placeholder security number
        const message = encodeURIComponent(
            `New Visitor Pass Request Submitted:\n\n` +
            `*Visitor:* ${submittedData.visitorName}\n` +
            `*Company:* ${submittedData.visitorCompany}\n` +
            `*Date of Visit:* ${submittedData.visitDate.toLocaleDateString()}\n` +
            `*To Meet:* ${submittedData.requesterName} (${submittedData.requesterContact})\n\n` +
            `Please review and approve.`
        );
        const whatsappUrl = `https://wa.me/${securityPhoneNumber.replace(/\D/g, '')}?text=${message}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    };

    if (submittedData) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
                <div className="w-full max-w-md p-8 text-center bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
                    <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-green-500">
                       <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Request Submitted!</h2>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">
                        Your request has been sent for approval. Once approved, please contact Security to collect your visitor pass QR code.
                    </p>
                    <button
                        onClick={handleContactSecurity}
                        className="mt-6 w-full px-4 py-3 font-bold text-white bg-green-500 rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition flex items-center justify-center space-x-2"
                    >
                        <WhatsAppIcon className="w-5 h-5"/>
                        <span>Contact Security via WhatsApp</span>
                    </button>
                    <button
                        onClick={onBack}
                        className="mt-4 w-full px-4 py-3 font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
                    >
                        Done
                    </button>
                </div>
            </div>
        );
    }
    
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 py-12">
            <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onCapture={handleCapture} />
            <div className="w-full max-w-3xl p-8 space-y-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
                <div className="relative text-center">
                    <button onClick={onBack} className="absolute left-0 top-1 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <ArrowLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                    </button>
                    <div className="inline-flex justify-center mb-4">
                        <BuildingOfficeIcon className="w-10 h-10 text-indigo-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Visitor Pass Request</h1>
                    <p className="mt-2 text-gray-500 dark:text-gray-400">Fill out the form to request a pass for your visit.</p>
                </div>
                <form className="space-y-8" onSubmit={handleSubmit}>
                     <div>
                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b dark:border-gray-600 pb-2 mb-4">Visit Details</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                           <div>
                                <label htmlFor="companyId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company to Visit</label>
                                <select name="companyId" id="companyId" value={formData.companyId} onChange={handleChange} className="w-full px-4 py-3 text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 border-2 border-transparent rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition">
                                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <InputField name="visitDate" label="Date of Visit" type="date" value={formData.visitDate} onChange={handleChange} required />
                            <div>
                                <label htmlFor="purpose" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Purpose of Visit</label>
                                <select name="purpose" id="purpose" value={formData.purpose} onChange={handleChange} className="w-full px-4 py-3 text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 border-2 border-transparent rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition">
                                    {Object.values(VisitorPurpose).map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>
                            <InputField name="requesterName" label="Whom to Meet" value={formData.requesterName} onChange={handleChange} required placeholder="e.g., Peter Parker" />
                            <InputField name="requesterContact" label="Department / Contact" value={formData.requesterContact} onChange={handleChange} required placeholder="e.g., Engineering" />
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b dark:border-gray-600 pb-2 mb-4">Visitor's Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <InputField name="visitorName" label="Full Name" value={formData.visitorName} onChange={handleChange} required />
                                <InputField name="visitorCompany" label="Company" value={formData.visitorCompany} onChange={handleChange} required />
                                <InputField name="visitorContact" label="Contact Number" value={formData.visitorContact} onChange={handleChange} required />
                                <InputField name="visitorMobileNumber" label="Mobile (for WhatsApp)" value={formData.visitorMobileNumber} onChange={handleChange} required />
                            </div>
                            <div className="flex flex-col items-center justify-center space-y-2">
                                <input type="file" accept="image/*" ref={visitorFileInputRef} onChange={(e) => handlePhotoUpload(e, 'visitorPhotoUrl')} className="hidden" />
                                <div className="w-32 h-32 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                                    {formData.visitorPhotoUrl ? <img src={formData.visitorPhotoUrl} alt="Visitor" className="w-full h-full object-cover" /> : <UsersIcon className="w-16 h-16 text-gray-400 dark:text-gray-500" />}
                                </div>
                                <div className="flex space-x-2 mt-2">
                                     <button type="button" onClick={() => visitorFileInputRef.current?.click()} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center space-x-1 p-2 rounded-md bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-900">
                                        <UploadIcon className="w-4 h-4" />
                                        <span>File</span>
                                    </button>
                                     <button type="button" onClick={() => openCamera('visitorPhotoUrl')} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center space-x-1 p-2 rounded-md bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-900">
                                        <CameraIcon className="w-4 h-4" />
                                        <span>Camera</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b dark:border-gray-600 pb-2 mb-4">Vehicle Details (Optional)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <InputField name="vehicleLicensePlate" label="License Plate" value={formData.vehicleLicensePlate || ''} onChange={handleChange} />
                                <InputField name="vehicleType" label="Vehicle Type" value={formData.vehicleType || ''} onChange={handleChange} placeholder="e.g., Sedan, SUV"/>
                            </div>
                             <div className="flex flex-col items-center justify-center space-y-2">
                                <input type="file" accept="image/*" ref={vehicleFileInputRef} onChange={(e) => handlePhotoUpload(e, 'vehiclePhotoUrl')} className="hidden" />
                                <div className="w-32 h-32 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                                    {formData.vehiclePhotoUrl ? <img src={formData.vehiclePhotoUrl} alt="Vehicle" className="w-full h-full object-cover" /> : <CarIcon className="w-16 h-16 text-gray-400 dark:text-gray-500" />}
                                </div>
                                 <div className="flex space-x-2 mt-2">
                                      <button type="button" onClick={() => vehicleFileInputRef.current?.click()} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center space-x-1 p-2 rounded-md bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-900">
                                         <UploadIcon className="w-4 h-4" />
                                         <span>File</span>
                                     </button>
                                      <button type="button" onClick={() => openCamera('vehiclePhotoUrl')} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center space-x-1 p-2 rounded-md bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-900">
                                         <CameraIcon className="w-4 h-4" />
                                         <span>Camera</span>
                                     </button>
                                 </div>
                            </div>
                        </div>
                    </div>
                    
                    <button
                        type="submit"
                        className="w-full px-4 py-3 font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
                    >
                        Submit Request
                    </button>
                </form>
            </div>
        </div>
    );
};

const InputField: React.FC<{label: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, required?: boolean, placeholder?: string}> = 
({label, name, value, onChange, type = 'text', required = false, placeholder = ''}) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}{required && ' *'}</label>
        <input
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            required={required}
            placeholder={placeholder}
            className="w-full px-4 py-3 text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 border-2 border-transparent rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
        />
    </div>
);

export default PublicPassRequest;
