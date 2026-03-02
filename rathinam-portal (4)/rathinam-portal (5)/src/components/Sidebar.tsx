import React, { useState } from 'react';
import type { UserWithRole, View } from '../types';
import { Module } from '../types';
import { DashboardIcon, UsersIcon, IdentificationIcon, ClipboardListIcon, CalendarDaysIcon, ChartPieIcon, Cog6ToothIcon, LogoutIcon, ShieldCheckIcon, ChevronDownIcon, QrCodeIcon, UserPlusIcon, TicketIcon, PlusIcon, UserCircleIcon, XIcon, LifebuoyIcon, CarIcon, BuildingOfficeIcon, AirplaneIcon, AcademicCapIcon } from './icons';

// Food Token Icon Component
const FoodTokenIcon: React.FC<any> = (props) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    <circle cx="12" cy="12" r="3" strokeWidth={1.5} />
  </svg>
);

interface NavItem {
    view?: View;
    label: string;
    icon: React.FC<any>;
    module: Module;
    permission?: 'create' | 'read' | 'update' | 'delete';
    subItems?: NavItem[];
    isExternalLink?: boolean;
    url?: string;
}

const navItems: NavItem[] = [
  { view: 'dashboard', label: 'Dashboard', icon: DashboardIcon, module: Module.Dashboard },



  {
    label: 'Visitor Management',
    icon: UsersIcon,
    module: Module.Visitors,
    subItems: [
      { view: 'visitors', label: 'All Visitors', icon: UsersIcon, module: Module.Visitors },
      { view: 'register', label: 'New Visitor Pass', icon: UserPlusIcon, module: Module.Visitors, permission: 'create' },
      { view: 'gate_pass', label: 'Gate Pass', icon: TicketIcon, module: Module.Passes },
      { view: 'vehicle_qr', label: 'Vehicle QR Generator', icon: CarIcon, module: Module.Passes, permission: 'create' },
      { view: 'employees', label: 'Employee List', icon: IdentificationIcon, module: Module.Employees },
      { view: 'scan', label: 'Scan Pass', icon: QrCodeIcon, module: Module.Visitors, permission: 'create' },
    ]
  },

  {
    label: 'Hall Bookings',
    icon: CalendarDaysIcon,
    module: Module.HallBooking,
    subItems: [
      { view: 'bookings', label: 'View Bookings', icon: CalendarDaysIcon, module: Module.HallBooking },
      { view: 'new_booking', label: 'New Booking', icon: PlusIcon, module: Module.HallBooking, permission: 'create' },
    ]
  },




  { view: 'helpdesk', label: 'Helpdesk Management', icon: LifebuoyIcon, module: Module.Helpdesk },
  { view: 'flight_booking', label: 'Flight Booking', icon: AirplaneIcon, module: Module.FlightBooking },
  { view: 'food_tokens_admin', label: 'Food Token Management', icon: FoodTokenIcon, module: Module.FoodToken },
  { view: 'reports', label: 'Reports', icon: ChartPieIcon, module: Module.Reports },
  { view: 'settings', label: 'Settings & Management', icon: Cog6ToothIcon, module: Module.Settings },
];


interface SidebarProps {
    user: UserWithRole;
    onNavigate: (view: View) => void;
    onLogout: () => void;
    onOpenProfile: () => void;
    isSidebarOpen: boolean;
    setIsSidebarOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, onNavigate, onLogout, onOpenProfile, isSidebarOpen, setIsSidebarOpen }) => {
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

    const hasPermission = (module: Module, permission: 'create' | 'read' | 'update' | 'delete' = 'read') => {
        if (user.role.isSuperAdmin) return true;
        return user.role.permissions[module]?.includes(permission);
    };

    const renderNavItems = () => {
        return navItems.filter(item => hasPermission(item.module)).map(item => {
            if (item.subItems) {
                const filteredSubItems = item.subItems.filter(sub => hasPermission(sub.module, sub.permission));
                if (filteredSubItems.length === 0) return null;

                return (
                    <div key={item.label}>
                        <button
                            onClick={() => setOpenDropdown(openDropdown === item.label ? null : item.label)}
                            className="w-full text-left flex items-center justify-between p-2 rounded-md font-medium text-slate-300 hover:bg-slate-700 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <item.icon className="w-5 h-5" />
                                {item.label}
                            </div>
                            <ChevronDownIcon className={`w-4 h-4 transition-transform ${openDropdown === item.label ? 'rotate-180' : ''}`} />
                        </button>
                        {openDropdown === item.label && (
                            <div className="pl-6 mt-1 space-y-1">
                                {filteredSubItems.map(subItem => {
                                    if (subItem.isExternalLink && subItem.url) {
                                        return (
                                            <a
                                                key={subItem.label}
                                                href={subItem.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full text-left flex items-center gap-3 p-2 text-sm rounded-md text-slate-400 hover:bg-slate-700 hover:text-slate-100"
                                            >
                                                <subItem.icon className="w-5 h-5" />
                                                {subItem.label}
                                            </a>
                                        );
                                    }
                                    return (
                                        <button
                                            key={subItem.view}
                                            onClick={() => subItem.view && onNavigate(subItem.view)}
                                            className="w-full text-left flex items-center gap-3 p-2 text-sm rounded-md text-slate-400 hover:bg-slate-700 hover:text-slate-100"
                                        >
                                            <subItem.icon className="w-5 h-5" />
                                            {subItem.label}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            }
            if (item.isExternalLink && item.url) {
                return (
                    <a
                        key={item.label}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full text-left flex items-center gap-3 p-2 rounded-md font-medium text-slate-300 hover:bg-slate-700 transition-colors"
                    >
                        <item.icon className="w-5 h-5" />
                        {item.label}
                    </a>
                );
            }
            return (
                <button
                    key={item.view}
                    onClick={() => item.view && onNavigate(item.view)}
                    className="w-full text-left flex items-center gap-3 p-2 rounded-md font-medium text-slate-300 hover:bg-slate-700 transition-colors"
                >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                </button>
            );
        });
    };
    
    return (
        <>
            {/* Overlay for mobile */}
            <div
                className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setIsSidebarOpen(false)}
            ></div>

            <aside className={`fixed lg:relative inset-y-0 left-0 bg-slate-800 dark:bg-slate-900 shadow-lg w-64 z-50 flex flex-col transform transition-transform lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Logo */}
                <div className="flex items-center justify-center h-20 px-4 border-b border-slate-700 dark:border-slate-700 flex-shrink-0 bg-slate-750">
                     <div className="flex items-center justify-center w-full">
                        <img src="/Rathinam group it.jpg" alt="Rathinam Logo" className="h-16 w-auto brightness-125 contrast-110 drop-shadow-lg" />
                    </div>
                    <button className="lg:hidden p-1 -mr-1 rounded-md" onClick={() => setIsSidebarOpen(false)}>
                        <XIcon className="w-6 h-6 text-slate-400"/>
                    </button>
                </div>
                
                {/* Nav */}
                <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
                    {renderNavItems()}
                </nav>

                {/* Profile Section */}
                <div className="px-2 py-3 border-t border-slate-700 relative">
                     <div className="relative">
                        <button onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)} className="w-full flex items-center space-x-3 p-2 rounded-md hover:bg-slate-700 text-left">
                            <img 
                                src={user.photoUrl} 
                                alt={user.name} 
                                className="w-10 h-10 rounded-full object-cover" 
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiM5Q0EzQUYiLz4KPHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSI4IiB5PSI4Ij4KPHBhdGggZD0iTTEyIDEyQzE0LjIwOTEgMTIgMTYgMTAuMjA5MSAxNiA4QzE2IDUuNzkwODYgMTQuMjA5MSA0IDEyIDRDOS43OTA4NiA0IDggNS43OTA4NiA4IDhDOCAxMC4yMDkxIDkuNzkwODYgMTIgMTIgMTJaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMTIgMTRDOC42ODYyOSAxNCA2IDE2LjY4NjMgNiAyMEg2VjIwSDZIMThIMThWMjBDMTggMTYuNjg2MyAxNS4zMTM3IDE0IDEyIDE0WiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cjwvc3ZnPgo=';
                                }}
                            />
                            <div className="flex-1">
                                <p className="font-semibold text-sm text-slate-100">{user.name}</p>
                                <p className="text-xs text-slate-400">{user.role.name}</p>
                            </div>
                            <ChevronDownIcon className={`w-4 h-4 text-slate-400 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isProfileMenuOpen && (
                            <div className="absolute bottom-full left-0 mb-2 w-full rounded-md shadow-lg bg-slate-700 ring-1 ring-black ring-opacity-5 z-20">
                                <div className="py-1">
                                    <button
                                        onClick={() => { onOpenProfile(); setIsProfileMenuOpen(false); }}
                                        className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-200 hover:bg-slate-600"
                                    >
                                        <UserCircleIcon className="w-5 h-5 text-slate-400"/>
                                        My Profile
                                    </button>
                                    <div className="border-t border-slate-600 my-1"></div>
                                    <button
                                        onClick={() => { onLogout(); setIsProfileMenuOpen(false); }}
                                        className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-200 hover:bg-slate-600"
                                    >
                                        <LogoutIcon className="w-5 h-5 text-slate-400"/>
                                        Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
};