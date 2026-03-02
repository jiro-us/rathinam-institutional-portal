import React, { useState } from 'react';
import { InputField } from './common/InputField';
import { UploadIcon } from './icons';

interface VisitorPassFormProps {
    onSubmit: (data: VisitorPassData) => void;
    onCancel: () => void;
}

interface VisitorPassData {
    full_name: string;
    mobile: string;
    vehicle_number: string;
    meet_person: string;
    purpose: string;
    profile_photo: string;
    valid_from: string;
    valid_to: string;
}

const VisitorPassForm: React.FC<VisitorPassFormProps> = ({ onSubmit, onCancel }) => {
    const [formData, setFormData] = useState<VisitorPassData>({
        full_name: '',
        mobile: '',
        vehicle_number: '',
        meet_person: '',
        purpose: '',
        profile_photo: '',
        valid_from: new Date().toISOString().slice(0, 16),
        valid_to: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 16)
    });

    const [photoPreview, setPhotoPreview] = useState<string>('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                setPhotoPreview(result);
                setFormData(prev => ({ ...prev, profile_photo: result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Create Visitor Pass</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputField
                        label="Full Name"
                        name="full_name"
                        value={formData.full_name}
                        onChange={handleInputChange}
                        required
                    />
                    
                    <InputField
                        label="Mobile Number"
                        name="mobile"
                        type="tel"
                        value={formData.mobile}
                        onChange={handleInputChange}
                        required
                    />
                    
                    <InputField
                        label="Vehicle Number"
                        name="vehicle_number"
                        value={formData.vehicle_number}
                        onChange={handleInputChange}
                        placeholder="Optional"
                    />
                    
                    <InputField
                        label="Person to Meet"
                        name="meet_person"
                        value={formData.meet_person}
                        onChange={handleInputChange}
                        required
                    />
                    
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Purpose
                        </label>
                        <select
                            name="purpose"
                            value={formData.purpose}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                        >
                            <option value="">Select Purpose</option>
                            <option value="Meeting">Meeting</option>
                            <option value="Interview">Interview</option>
                            <option value="Delivery">Delivery</option>
                            <option value="Personal">Personal</option>
                            <option value="Official">Official</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    
                    <InputField
                        label="Valid From"
                        name="valid_from"
                        type="datetime-local"
                        value={formData.valid_from}
                        onChange={handleInputChange}
                        required
                    />
                    
                    <InputField
                        label="Valid To"
                        name="valid_to"
                        type="datetime-local"
                        value={formData.valid_to}
                        onChange={handleInputChange}
                        required
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Profile Photo
                    </label>
                    <div className="flex items-center space-x-4">
                        <div className="flex-1">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoChange}
                                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700"
                            />
                        </div>
                        {photoPreview && (
                            <img
                                src={photoPreview}
                                alt="Preview"
                                className="w-16 h-16 rounded-full object-cover border-2 border-slate-200"
                            />
                        )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">Or provide photo URL below</p>
                    <InputField
                        label=""
                        name="profile_photo"
                        value={formData.profile_photo}
                        onChange={handleInputChange}
                        placeholder="https://example.com/photo.jpg"
                        className="mt-2"
                    />
                </div>
                
                <div className="flex justify-end space-x-4">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                    >
                        Create Pass
                    </button>
                </div>
            </form>
        </div>
    );
};

export default VisitorPassForm;
