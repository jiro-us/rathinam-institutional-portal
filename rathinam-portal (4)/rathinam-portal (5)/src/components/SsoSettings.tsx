import React, { useState, useEffect } from 'react';
import { Module, Permission } from '../types';
import { ArrowLeftIcon, GoogleIcon, MicrosoftIcon } from './icons';

interface SsoSettingsProps {
    onBack: () => void;
    addNotification: (message: string, type: 'success' | 'error') => void;
    hasPermission: (module: Module, permission: Permission) => boolean;
}

const SsoSettings: React.FC<SsoSettingsProps> = ({ onBack, addNotification, hasPermission }) => {
    const [settings, setSettings] = useState({
        google: {
            enabled: false,
            clientId: '',
            clientSecret: '',
        },
        microsoft: {
            enabled: false,
            clientId: '',
            clientSecret: '',
            tenantId: '',
        }
    });

    const canUpdate = hasPermission(Module.SsoSettings, 'update');

    useEffect(() => {
        try {
            const loadedSettings = localStorage.getItem('sso.settings');
            if (loadedSettings) {
                setSettings(JSON.parse(loadedSettings));
            }
        } catch (error) {
            console.error("Failed to load SSO settings from localStorage", error);
        }
    }, []);

    const handleSave = () => {
        if (!canUpdate) {
            addNotification("Access Denied: You cannot update SSO settings.", "error");
            return;
        }
        try {
            localStorage.setItem('sso.settings', JSON.stringify(settings));
            addNotification("SSO settings saved successfully.", "success");
        } catch (error) {
            console.error("Failed to save SSO settings to localStorage", error);
            addNotification("Failed to save SSO settings.", "error");
        }
    };
    
    const handleToggle = (provider: 'google' | 'microsoft') => {
        setSettings(prev => ({
            ...prev,
            [provider]: { ...prev[provider], enabled: !prev[provider].enabled }
        }));
    };
    
    const handleChange = (provider: 'google' | 'microsoft', field: string, value: string) => {
        setSettings(prev => ({
            ...prev,
            [provider]: { ...prev[provider], [field]: value }
        }));
    };

    return (
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
             <div className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 mr-4">
                  <ArrowLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                </button>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">SSO Provider Configuration</h2>
            </div>
            
            <div className="space-y-8">
                <SsoProviderCard
                    icon={GoogleIcon}
                    title="Google SSO"
                    enabled={settings.google.enabled}
                    onToggle={() => handleToggle('google')}
                    disabled={!canUpdate}
                >
                    <InputField
                        label="Google Client ID"
                        value={settings.google.clientId}
                        onChange={(e) => handleChange('google', 'clientId', e.target.value)}
                        placeholder="your-client-id.apps.googleusercontent.com"
                        disabled={!canUpdate}
                    />
                    <InputField
                        label="Google Client Secret"
                        type="password"
                        value={settings.google.clientSecret}
                        onChange={(e) => handleChange('google', 'clientSecret', e.target.value)}
                        placeholder="******************"
                        disabled={!canUpdate}
                    />
                </SsoProviderCard>
                
                <SsoProviderCard
                    icon={MicrosoftIcon}
                    title="Microsoft SSO"
                    enabled={settings.microsoft.enabled}
                    onToggle={() => handleToggle('microsoft')}
                    disabled={!canUpdate}
                >
                     <InputField
                        label="Microsoft Client ID"
                        value={settings.microsoft.clientId}
                        onChange={(e) => handleChange('microsoft', 'clientId', e.target.value)}
                        placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                        disabled={!canUpdate}
                    />
                    <InputField
                        label="Microsoft Client Secret"
                        type="password"
                        value={settings.microsoft.clientSecret}
                        onChange={(e) => handleChange('microsoft', 'clientSecret', e.target.value)}
                        placeholder="******************"
                        disabled={!canUpdate}
                    />
                     <InputField
                        label="Microsoft Tenant ID"
                        value={settings.microsoft.tenantId}
                        onChange={(e) => handleChange('microsoft', 'tenantId', e.target.value)}
                        placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                        disabled={!canUpdate}
                    />
                </SsoProviderCard>
            </div>
            
            {canUpdate && (
                <div className="flex justify-end pt-8 mt-8 border-t dark:border-gray-700">
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Save Changes
                    </button>
                </div>
            )}
        </div>
    );
};

const SsoProviderCard: React.FC<{
    icon: React.FC<{className: string}>;
    title: string;
    enabled: boolean;
    onToggle: () => void;
    disabled: boolean;
    children: React.ReactNode;
}> = ({ icon: Icon, title, enabled, onToggle, disabled, children }) => (
    <div className={`p-6 rounded-lg border ${enabled ? 'bg-green-50/50 dark:bg-green-900/10 border-green-200 dark:border-green-800' : 'bg-gray-50 dark:bg-gray-700/30 border-gray-200 dark:border-gray-700'}`}>
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
                <Icon className="w-6 h-6"/>
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{title}</h3>
            </div>
            <ToggleSwitch checked={enabled} onChange={onToggle} disabled={disabled} />
        </div>
        <div className={`space-y-4 transition-all duration-300 ${enabled ? 'opacity-100' : 'opacity-50'}`}>
            {children}
        </div>
    </div>
);

const InputField: React.FC<{
    label: string,
    value: string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
    type?: string,
    placeholder?: string,
    disabled: boolean,
}> = ({ label, value, onChange, type = 'text', placeholder, disabled }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            className="w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 dark:disabled:bg-gray-600/50"
        />
    </div>
);


const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void; disabled: boolean }> = ({ checked, onChange, disabled }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        disabled={disabled}
        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 disabled:cursor-not-allowed disabled:opacity-50 ${
            checked ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'
        }`}
    >
        <span
            className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
                checked ? 'translate-x-6' : 'translate-x-1'
            }`}
        />
    </button>
);


export default SsoSettings;
