import React, { useState, useMemo } from 'react';
import type { Company, Organization } from '../types';
import { SunIcon, MoonIcon, MenuIcon, ChevronDownIcon, BuildingOfficeIcon } from './icons';

interface HeaderProps {
    onToggleSidebar: () => void;
    selection: { type: 'company' | 'organization', id: string };
    onSelectionChange: (selection: { type: 'company' | 'organization', id: string }) => void;
    companies: Company[];
    organizations: Organization[];
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, selection, onSelectionChange, companies, organizations }) => {
    const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));

    const toggleTheme = () => {
        setIsDarkMode(!isDarkMode);
        document.documentElement.classList.toggle('dark');
    };

    return (
        <header className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm h-16 flex items-center justify-between px-4 md:px-8 flex-shrink-0 border-b border-slate-200 dark:border-slate-700">
            {/* Mobile Menu Button */}
            <button onClick={onToggleSidebar} className="lg:hidden p-2 -ml-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                <MenuIcon className="w-6 h-6" />
            </button>
            
            {/* Spacer to push right content. Can be replaced with breadcrumbs or page title later. */}
            <div className="hidden lg:block flex-1"></div>

            {/* Right-side controls */}
            <div className="flex items-center space-x-3">
                <CompanySelector 
                    companies={companies}
                    selection={selection}
                    onSelectionChange={onSelectionChange}
                    organizations={organizations}
                />
                <button onClick={toggleTheme} className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                    {isDarkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                </button>
            </div>
        </header>
    );
};

const CompanySelector: React.FC<{
    companies: Company[], 
    organizations: Organization[], 
    selection: { type: 'company' | 'organization', id: string }, 
    onSelectionChange: (selection: { type: 'company' | 'organization', id: string }) => void
}> = ({ companies, organizations, selection, onSelectionChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    const activeSelectionText = useMemo(() => {
        if (!selection) return 'Select...';
        if (selection.type === 'company') {
            return companies.find(c => c.id === selection.id)?.name || '...';
        }
        const orgName = organizations.find(o => o.id === selection.id)?.name;
        return `All in ${orgName}`;
    }, [selection, companies, organizations]);

    const groupedCompanies = useMemo(() => {
        return organizations.map(org => ({
            ...org,
            companies: companies.filter(c => c.organizationId === org.id)
        })).filter(org => org.companies.length > 0);
    }, [companies, organizations]);

    return (
        <div className="relative">
            <button onClick={() => setIsOpen(!isOpen)} className="flex items-center space-x-2 px-3 py-2 rounded-md bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                <BuildingOfficeIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200 hidden md:inline">{activeSelectionText}</span>
                <ChevronDownIcon className="w-4 h-4 text-slate-500" />
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-md shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black ring-opacity-5 z-50 border border-slate-200 dark:border-slate-700">
                    <div className="py-1">
                        {groupedCompanies.map(org => (
                            <div key={org.id}>
                                <h3 className="px-4 pt-2 pb-1 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">{org.name}</h3>
                                <button
                                    onClick={() => { onSelectionChange({ type: 'organization', id: org.id }); setIsOpen(false); }}
                                    className={`w-full text-left px-4 py-2 text-sm font-semibold ${selection.type === 'organization' && selection.id === org.id ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                                >
                                    All in {org.name}
                                </button>
                                <div className="pl-4">
                                    {org.companies.map(company => (
                                        <button
                                            key={company.id}
                                            onClick={() => { onSelectionChange({ type: 'company', id: company.id }); setIsOpen(false); }}
                                            className={`w-full text-left px-4 py-2 text-sm ${selection.type === 'company' && selection.id === company.id ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                                        >
                                            {company.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
