import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="bg-white dark:bg-gray-800 mt-8 border-t dark:border-gray-700">
            <div className="container mx-auto px-4 md:px-8 py-4 text-center text-gray-500 dark:text-gray-400">
                <p>&copy; {new Date().getFullYear()} Rathinam Portal. All rights reserved.</p>
            </div>
        </footer>
    );
};
