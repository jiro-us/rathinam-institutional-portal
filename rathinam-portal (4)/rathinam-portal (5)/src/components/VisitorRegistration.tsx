
import React, { useState, useRef } from 'react';
import type { PassWithDetails, Visitor } from '../types';
import { VisitorPurpose } from '../types';
import { ArrowLeftIcon, BuildingOfficeIcon, UploadIcon, UsersIcon, CarIcon, CameraIcon } from './icons';
import CameraModal from './CameraModal';


interface VisitorRegistrationProps {
    onRegister: (passDetails: PassWithDetails) => void;
    onBack: () => void;
    activeCompanyId: string;
}

type FormData = Omit<Visitor, 'id' | 'checkInTime' | 'checkOutTime' | 'isStarred' | 'companyId'>;

const VisitorRegistration: React.FC<VisitorRegistrationProps> = ({ onRegister, onBack, activeCompanyId }) => {
    const [formData, setFormData] = useState<FormData>({
        name: '',
        contact: '',
        mobileNumber: '',
        company: '',
        purpose: VisitorPurpose.Meeting,
        whomToMeet: '',
        department: '',
        photoUrl: '',
    });
    const [vehicleData, setVehicleData] = useState({
        hasVehicle: false,
        licensePlate: '',
        type: '',
        vehiclePhotoUrl: '',
    });
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [cameraForField, setCameraForField] = useState<'photoUrl' | 'vehiclePhotoUrl' | null>(null);
    const visitorFileInputRef = useRef<HTMLInputElement>(null);
    const vehicleFileInputRef = useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleVehicleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setVehicleData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };
    
    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, fieldName: 'photoUrl' | 'vehiclePhotoUrl') => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (fieldName === 'photoUrl') {
                setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
            } else {
                setVehicleData(prev => ({ ...prev, vehiclePhotoUrl: reader.result as string }));
            }
        };
        reader.readAsDataURL(file);
      }
    };
    
    const openCamera = (field: 'photoUrl' | 'vehiclePhotoUrl') => {
        setCameraForField(field);
        setIsCameraOpen(true);
    };

    const handleCapture = (imageDataUrl: string) => {
        if (cameraForField === 'photoUrl') {
            setFormData(prev => ({ ...prev, photoUrl: imageDataUrl }));
        } else if (cameraForField === 'vehiclePhotoUrl') {
            setVehicleData(prev => ({ ...prev, vehiclePhotoUrl: imageDataUrl }));
        }
        setIsCameraOpen(false);
        setCameraForField(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const checkInTime = new Date();
        const visitor: Visitor = {
            ...formData,
            id: `v-${Date.now()}`,
            checkInTime,
            isStarred: false,
            companyId: activeCompanyId,
        };
        
        const passDetails: PassWithDetails = {
            visitor,
            pass: {
                id: `p-${Date.now()}`,
                passNumber: `V${String(Math.floor(Math.random() * 9000) + 1000)}`,
                validUntil: new Date(checkInTime.getTime() + 8 * 3600 * 1000), // 8 hours validity
                status: 'active',
                checkInTime,
            },
            vehicle: vehicleData.hasVehicle ? {
                id: `veh-${Date.now()}`,
                licensePlate: vehicleData.licensePlate,
                type: vehicleData.type,
                visitorId: visitor.id,
                vehiclePhotoUrl: vehicleData.vehiclePhotoUrl
            } : undefined,
            companyId: activeCompanyId,
        };

        onRegister(passDetails);
    };

    return (
        <>
            <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onCapture={handleCapture} />
            <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
                <div className="relative text-center mb-8">
                    <button onClick={onBack} className="absolute left-0 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                        <ArrowLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                    </button>
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Register New Visitor</h2>
                    <p className="mt-2 text-gray-500 dark:text-gray-400">Fill in the details to generate a visitor pass.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-10">
                    <FormSection title="Visitor's Details">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                               <InputField name="name" label="Full Name" value={formData.name} onChange={handleChange} required />
                                <InputField name="company" label="Company" value={formData.company} onChange={handleChange} required />
                                <InputField name="contact" label="Email" value={formData.contact} onChange={handleChange} required type="email" />
                                <InputField name="mobileNumber" label="Mobile Number" value={formData.mobileNumber} onChange={handleChange} required />
                            </div>
                            <div className="flex flex-col items-center justify-center space-y-2">
                                <input type="file" accept="image/*" ref={visitorFileInputRef} onChange={(e) => handlePhotoUpload(e, 'photoUrl')} className="hidden" />
                                <div className="w-32 h-32 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                                    {formData.photoUrl ? <img src={formData.photoUrl} alt="Visitor" className="w-full h-full object-cover" /> : <UsersIcon className="w-16 h-16 text-gray-400 dark:text-gray-500" />}
                                </div>
                                <div className="flex space-x-2 mt-2">
                                     <button type="button" onClick={() => visitorFileInputRef.current?.click()} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center space-x-1 p-2 rounded-md bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-900">
                                        <UploadIcon className="w-4 h-4" /> <span>File</span>
                                    </button>
                                     <button type="button" onClick={() => openCamera('photoUrl')} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center space-x-1 p-2 rounded-md bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-900">
                                        <CameraIcon className="w-4 h-4" /> <span>Camera</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </FormSection>

                     <FormSection title="Visit Details">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            <InputField name="whomToMeet" label="Whom to Meet" value={formData.whomToMeet} onChange={handleChange} required />
                            <InputField name="department" label="Department" value={formData.department} onChange={handleChange} required />
                             <div>
                                <label htmlFor="purpose" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Purpose of Visit</label>
                                <select name="purpose" id="purpose" value={formData.purpose} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-gray-700">
                                    {Object.values(VisitorPurpose).map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>
                        </div>
                    </FormSection>

                    <FormSection title="Vehicle Details">
                         <div className="flex items-center mb-4">
                            <input type="checkbox" id="hasVehicle" name="hasVehicle" checked={vehicleData.hasVehicle} onChange={handleVehicleChange} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"/>
                            <label htmlFor="hasVehicle" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">Visitor has a vehicle</label>
                         </div>
                         {vehicleData.hasVehicle && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <InputField name="licensePlate" label="License Plate" value={vehicleData.licensePlate} onChange={handleVehicleChange} required={vehicleData.hasVehicle} />
                                    <InputField name="type" label="Vehicle Type" value={vehicleData.type} onChange={handleVehicleChange} required={vehicleData.hasVehicle} placeholder="e.g., Sedan, SUV"/>
                                </div>
                                 <div className="flex flex-col items-center justify-center space-y-2">
                                    <input type="file" accept="image/*" ref={vehicleFileInputRef} onChange={(e) => handlePhotoUpload(e, 'vehiclePhotoUrl')} className="hidden" />
                                    <div className="w-32 h-32 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                                        {vehicleData.vehiclePhotoUrl ? <img src={vehicleData.vehiclePhotoUrl} alt="Vehicle" className="w-full h-full object-cover" /> : <CarIcon className="w-16 h-16 text-gray-400 dark:text-gray-500" />}
                                    </div>
                                    <div className="flex space-x-2 mt-2">
                                      <button type="button" onClick={() => vehicleFileInputRef.current?.click()} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center space-x-1 p-2 rounded-md bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-900">
                                         <UploadIcon className="w-4 h-4" /> <span>File</span>
                                     </button>
                                      <button type="button" onClick={() => openCamera('vehiclePhotoUrl')} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center space-x-1 p-2 rounded-md bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-900">
                                         <CameraIcon className="w-4 h-4" /> <span>Camera</span>
                                     </button>
                                 </div>
                                </div>
                            </div>
                         )}
                    </FormSection>
                    
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition">
                            Generate Pass
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

const FormSection: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div>
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b dark:border-gray-600 pb-2 mb-4">{title}</h3>
        {children}
    </div>
);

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
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-gray-700"
        />
    </div>
);

export default VisitorRegistration;
