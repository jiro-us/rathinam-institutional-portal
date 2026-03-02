import React from 'react';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
    const handlePrevious = () => {
        if (currentPage > 1) {
            onPageChange(currentPage - 1);
        }
    };
    const handleNext = () => {
        if (currentPage < totalPages) {
            onPageChange(currentPage + 1);
        }
    };
    
    const getPageNumbers = (): (number | string)[] => {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }
        
        const pages: (number | string)[] = [1];
        if (currentPage > 4) {
            pages.push('...');
        }
        
        const start = Math.max(2, currentPage - 2);
        const end = Math.min(totalPages - 1, currentPage + 2);
        
        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        
        if (currentPage < totalPages - 3) {
            pages.push('...');
        }
        
        pages.push(totalPages);
        return pages;
    };

    return (
        <nav>
            <ul className="inline-flex items-center -space-x-px text-sm">
                <li>
                    <button
                        onClick={handlePrevious}
                        disabled={currentPage === 1}
                        className="flex items-center justify-center px-3 h-8 ml-0 leading-tight text-slate-500 bg-white border border-slate-300 rounded-l-lg hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                    >
                        Previous
                    </button>
                </li>
                {getPageNumbers().map((page, index) =>
                    typeof page === 'number' ? (
                        <li key={index}>
                            <button
                                onClick={() => onPageChange(page)}
                                className={`flex items-center justify-center px-3 h-8 leading-tight border ${
                                    currentPage === page
                                        ? 'z-10 text-indigo-600 bg-indigo-50 border-indigo-300 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-700 dark:border-slate-600 dark:text-white'
                                        : 'text-slate-500 bg-white border-slate-300 hover:bg-slate-100 hover:text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white'
                                }`}
                            >
                                {page}
                            </button>
                        </li>
                    ) : (
                        <li key={index}><span className="flex items-center justify-center px-3 h-8 leading-tight text-slate-500 bg-white border border-slate-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400">...</span></li>
                    )
                )}
                <li>
                    <button
                        onClick={handleNext}
                        disabled={currentPage === totalPages}
                        className="flex items-center justify-center px-3 h-8 leading-tight text-slate-500 bg-white border border-slate-300 rounded-r-lg hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                    >
                        Next
                    </button>
                </li>
            </ul>
        </nav>
    );
};