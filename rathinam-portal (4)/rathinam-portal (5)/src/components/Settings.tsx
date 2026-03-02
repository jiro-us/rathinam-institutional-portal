import React, { useState, useEffect } from 'react';
import { View, UserWithRole, Module } from '../types';
import { UserGroupIcon, BuildingLibraryIcon, Cog6ToothIcon, ArrowRightIcon, BuildingOfficeIcon, KeyIcon, WorkflowIcon, LifebuoyIcon } from './icons';
import { Modal } from './common/Modal';
// FIX: Import InputField component.
import { InputField } from './common/InputField';

interface SettingsProps {
    onNavigate: (view: View) => void;
    currentUser: UserWithRole;
}

const Settings: React.FC<SettingsProps> = ({ onNavigate, currentUser }) => {
    const [settings, setSettings] = useState({
        portalDomain: '',
        apiIp: '',
        qrBaseUrl: '',
    });
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);

    useEffect(() => {
        const loadedSettings = {
            portalDomain: localStorage.getItem('settings.portalDomain') || '',
            apiIp: localStorage.getItem('settings.apiIp') || '',
            qrBaseUrl: localStorage.getItem('settings.qrBaseUrl') || window.location.origin,
        };
        setSettings(loadedSettings);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(prevSettings => ({
            ...prevSettings,
            [name]: value,
        }));
    };

    const handleSave = () => {
        try {
            localStorage.setItem('settings.portalDomain', settings.portalDomain);
            localStorage.setItem('settings.apiIp', settings.apiIp);
            localStorage.setItem('settings.qrBaseUrl', settings.qrBaseUrl);
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } catch (error) {
            console.error("Failed to save settings:", error);
            setSaveStatus('error');
            setTimeout(() => setSaveStatus('idle'), 3000);
        }
    };

    const hasPermission = (module: Module, permission: 'read' | 'create' | 'update' | 'delete' = 'read') => {
        if (currentUser.role.isSuperAdmin) return true;
        return currentUser.role.permissions[module]?.includes(permission);
    };

    const domainModalFooter = (
        <>
            {saveStatus === 'success' && <p className="text-green-600 dark:text-green-400 mr-4">Settings saved successfully!</p>}
            {saveStatus === 'error' && <p className="text-red-600 dark:text-red-400 mr-4">Failed to save settings.</p>}
             <button
                type="button"
                onClick={() => setIsDomainModalOpen(false)}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg"
            >
                Cancel
            </button>
            <button
                onClick={handleSave}
                className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-transform transform hover:scale-105"
            >
                Save Changes
            </button>
        </>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-8">
             <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Settings & Management</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SettingsCard
                    icon={UserGroupIcon}
                    title="User Management"
                    description="Manage users and their roles."
                    onClick={() => onNavigate('users')}
                />
                <SettingsCard
                    icon={BuildingLibraryIcon}
                    title="Hall Management"
                    description="Add, edit, or remove halls."
                    onClick={() => onNavigate('halls')}
                />
                <SettingsCard
                    icon={KeyIcon}
                    title="SSO Setup"
                    description="Configure single sign-on providers."
                    onClick={() => onNavigate('sso_settings')}
                />
                {currentUser.role.isSuperAdmin && (
                    <SettingsCard
                        icon={BuildingOfficeIcon}
                        title="Organization Management"
                        description="Manage organizations and companies."
                        onClick={() => onNavigate('organization_management')}
                    />
                )}
                 <SettingsCard
                    icon={Cog6ToothIcon}
                    title="Domain Configuration"
                    description="Configure portal, API, and QR code domains."
                    onClick={() => setIsDomainModalOpen(true)}
                />
                {hasPermission(Module.WorkflowManagement) && (
                     <SettingsCard
                        icon={WorkflowIcon}
                        title="Workflow Automation"
                        description="Automate approvals and notifications."
                        onClick={() => onNavigate('workflow_management')}
                    />
                )}
                {hasPermission(Module.Helpdesk, 'update') && (
                     <SettingsCard
                        icon={LifebuoyIcon}
                        title="Helpdesk Settings"
                        description="Manage ticket categories and automations."
                        onClick={() => onNavigate('helpdesk_settings')}
                    />
                )}
                <SettingsCard
                    icon={({ className }) => (
                        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            <circle cx="12" cy="12" r="3" strokeWidth={1.5} />
                        </svg>
                    )}
                    title="Food Token Management"
                    description="Manage food tokens, pricing, and meal settings."
                    onClick={() => onNavigate('food_token_settings' as View)}
                />
                <SettingsCard
                    icon={BuildingLibraryIcon}
                    title="Flight Management"
                    description="Manage flight bookings and travel settings."
                    onClick={() => onNavigate('flight_booking_management')}
                />
                 

            </div>
            
            <Modal
                isOpen={isDomainModalOpen}
                onClose={() => setIsDomainModalOpen(false)}
                title="Domain Configuration"
                footer={domainModalFooter}
            >
                 <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputField
                            label="Portal Domain"
                            id="portalDomain"
                            name="portalDomain"
                            type="text"
                            value={settings.portalDomain}
                            onChange={handleChange}
                            placeholder="portal.rathinam.com"
                            helpText="The main domain where the portal is hosted."
                        />
                        <InputField
                            label="API Server IP / Domain"
                            id="apiIp"
                            name="apiIp"
                            type="text"
                            value={settings.apiIp}
                            onChange={handleChange}
                            placeholder="192.168.1.100 or api.rathinam.com"
                            helpText="The address of the backend API server."
                        />
                         <div className="md:col-span-2">
                             <InputField
                                 label="QR Code Link Base URL"
                                 id="qrBaseUrl"
                                 name="qrBaseUrl"
                                 type="text"
                                 value={settings.qrBaseUrl}
                                 onChange={handleChange}
                                 placeholder="https://your-portal-url.com"
                                 helpText="The base URL for links embedded in QR codes. Defaults to the current site's origin."
                             />
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

const SettingsCard: React.FC<{
    icon: React.ComponentType<{ className: string }>;
    title: string;
    description: string;
    onClick: () => void;
}> = ({ icon: Icon, title, description, onClick }) => (
    <button onClick={onClick} className="group bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left w-full flex items-center justify-between">
        <div className="flex items-center gap-4">
             <div className="p-3 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg">
                <Icon className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
            </div>
        </div>
        <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 transition-colors" />
    </button>
);

// FIX: Add default export
export default Settings;
