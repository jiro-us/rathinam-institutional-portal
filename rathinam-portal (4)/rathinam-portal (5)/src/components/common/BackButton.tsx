import React from 'react';

interface BackButtonProps {
    onClick: () => void;
    label?: string;
}

const BackButton: React.FC<BackButtonProps> = ({ onClick, label = "Back" }) => {
    return (
        <button
            onClick={onClick}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors mb-4"
        >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>{label}</span>
        </button>
    );
};

export default BackButton;