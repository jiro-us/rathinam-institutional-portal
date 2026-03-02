import React from 'react';

interface Tab {
    id: string;
    label: string;
    icon?: React.FC<{ className?: string }>;
    count?: number;
    disabled?: boolean;
}

interface TabsProps {
    tabs: Tab[];
    activeTab: string;
    onTabClick: (tabId: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onTabClick }) => {
    return (
        <div className="border-b border-slate-200 dark:border-slate-700">
            <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                {tabs.map(tab => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => !tab.disabled && onTabClick(tab.id)}
                            disabled={tab.disabled}
                            className={`flex items-center gap-2 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed
                                ${isActive
                                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                                }`}
                        >
                            {tab.icon && <tab.icon className="w-5 h-5" />}
                            <span>{tab.label}</span>
                             {tab.count !== undefined && tab.count > 0 && 
                                <span className={`ml-2 inline-block py-0.5 px-2 rounded-full text-xs font-bold ${isActive ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'bg-slate-100 dark:bg-slate-700'}`}>{tab.count}</span>
                            }
                        </button>
                    );
                })}
            </nav>
        </div>
    );
};