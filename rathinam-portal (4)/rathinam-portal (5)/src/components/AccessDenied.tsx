import React from 'react';
import { ShieldCheckIcon, ArrowLeftIcon } from './icons';

interface AccessDeniedProps {
    onNavigateDashboard: () => void;
}

const AccessDenied: React.FC<AccessDeniedProps> = ({ onNavigateDashboard }) => {
    return (
        <div className="flex flex-col items-center justify-center text-center bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
            <ShieldCheckIcon className="w-24 h-24 text-red-500" />
            <h2 className="mt-6 text-3xl font-bold text-gray-800 dark:text-gray-100">Access Denied</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
                You do not have the necessary permissions to view this page.
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-500">
                Please contact your system administrator if you believe this is an error.
            </p>
            <button
                onClick={onNavigateDashboard}
                className="mt-8 flex items-center space-x-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
            >
                <ArrowLeftIcon className="w-5 h-5" />
                <span>Go to Dashboard</span>
            </button>
        </div>
    );
};

export default AccessDenied;
