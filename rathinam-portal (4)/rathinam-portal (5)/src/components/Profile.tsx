import React, { useState } from 'react';
import type { User } from '../types';
import { InputField } from './common/InputField';
import { CameraIcon, UploadIcon } from './icons';

interface ProfileProps {
    user: User;
    onUpdateProfile: (updatedUser: User) => void;
    onClose: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdateProfile, onClose }) => {
    const [formData, setFormData] = useState({
        name: user.name,
        email: user.email,
        phone: user.mobileNumber || '+91',
        photoUrl: user.photoUrl || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setIsUploading(true);
            const reader = new FileReader();
            reader.onload = (event) => {
                setFormData(prev => ({ ...prev, photoUrl: event.target?.result as string }));
                setIsUploading(false);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validate passwords if changing
        if (formData.newPassword) {
            if (formData.newPassword !== formData.confirmPassword) {
                setError('New passwords do not match');
                return;
            }
            if (formData.newPassword.length < 6) {
                setError('New password must be at least 6 characters');
                return;
            }
        }

        // Update user data
        const updatedUser: User = {
            ...user,
            name: formData.name,
            email: formData.email,
            mobileNumber: formData.phone,
            photoUrl: formData.photoUrl || user.photoUrl
        };

        onUpdateProfile(updatedUser);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Photo */}
            <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                    <img
                        src={formData.photoUrl || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(user.name)}`}
                        alt={user.name}
                        className="w-24 h-24 rounded-full object-cover border-4 border-gray-200 dark:border-gray-600"
                    />
                    <label className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full cursor-pointer hover:bg-indigo-700 transition">
                        <CameraIcon className="w-4 h-4" />
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="hidden"
                            disabled={isUploading}
                        />
                    </label>
                </div>
                {isUploading && <p className="text-sm text-gray-500">Uploading...</p>}
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                />
                <InputField
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                />
            </div>

            <InputField
                label="Phone Number"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => {
                    let value = e.target.value;
                    if (value && !value.startsWith('+91')) {
                        value = '+91' + value.replace(/^\+?91?/, '');
                    }
                    setFormData(prev => ({ ...prev, phone: value }));
                    setError('');
                }}
                placeholder="+91 98765 43210"
            />

            {/* Password Change */}
            <div className="border-t pt-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Change Password</h3>
                <div className="space-y-4">
                    <InputField
                        label="Current Password"
                        name="currentPassword"
                        type="password"
                        value={formData.currentPassword}
                        onChange={handleInputChange}
                        placeholder="Leave blank to keep current password"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputField
                            label="New Password"
                            name="newPassword"
                            type="password"
                            value={formData.newPassword}
                            onChange={handleInputChange}
                            placeholder="Enter new password"
                        />
                        <InputField
                            label="Confirm New Password"
                            name="confirmPassword"
                            type="password"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            placeholder="Confirm new password"
                        />
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-md p-3">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
                <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
                >
                    Save Changes
                </button>
            </div>
        </form>
    );
};

export default Profile;
