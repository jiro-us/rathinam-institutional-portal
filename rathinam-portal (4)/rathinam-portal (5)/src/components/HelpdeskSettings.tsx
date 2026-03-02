import React, { useState, useMemo, useEffect } from 'react';
import { Module, type Permission, type UserWithRole, type Role, type User, type SlaPolicy, TicketPriority } from '../types';
// FIX: Add PencilIcon to imports.
import { ArrowLeftIcon, PlusIcon, TrashIcon, ShieldCheckIcon, UserGroupIcon, PencilIcon } from './icons';
import { InputField } from './common/InputField';
import { Tabs } from './common/Tabs';
import { Modal } from './common/Modal';
import AccessDenied from './AccessDenied';
import { useSlaPolicies } from '../hooks/useSlaPolicies';

interface HelpdeskSettingsProps {
    categories: string[];
    onUpdateCategories: (categories: string[]) => void;
    onBack: () => void;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
    users: UserWithRole[];
    allUsers: User[];
    roles: Role[];
    allRoles: Role[];
    onUpdateUsers: (users: User[]) => void;
    // FIX: Add onUpdateRoles to the props interface.
    onUpdateRoles: (roles: Role[]) => void;
    activeCompanyId: string;
    slaPolicies: SlaPolicy[];
    onUpdateSlaPolicies: (policies: SlaPolicy[]) => void;
}

const HelpdeskSettings: React.FC<HelpdeskSettingsProps> = (props) => {
    const { onBack, hasPermission } = props;
    const [activeTab, setActiveTab] = useState('staff');

    if (!hasPermission(Module.Helpdesk, 'update')) {
        return <AccessDenied onNavigateDashboard={onBack} />;
    }

    const TABS = [
        { id: 'staff', label: 'Helpdesk Staff', icon: UserGroupIcon },
        { id: 'permissions', label: 'Permissions', icon: ShieldCheckIcon },
        { id: 'categories', label: 'Ticket Categories' },
        { id: 'sla', label: 'SLA Policies' },
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
                    <ArrowLeftIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                </button>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Helpdesk Settings</h2>
            </div>
            
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <Tabs tabs={TABS} activeTab={activeTab} onTabClick={(id) => setActiveTab(id)} />
                <div className="mt-6">
                    {activeTab === 'categories' && <CategoriesPanel {...props} />}
                    {activeTab === 'staff' && <HelpdeskStaffPanel {...props} />}
                    {activeTab === 'permissions' && <HelpdeskPermissionsPanel {...props} />}
                    {activeTab === 'sla' && <SlaPoliciesPanel addNotification={props.addNotification} />}
                </div>
            </div>
        </div>
    );
};

const CategoriesPanel: React.FC<Pick<HelpdeskSettingsProps, 'categories' | 'onUpdateCategories' | 'addNotification'>> = ({ categories, onUpdateCategories, addNotification }) => {
    const [newCategory, setNewCategory] = useState('');

    const handleAddCategory = () => {
        if (newCategory.trim() === '') {
            addNotification('Category name cannot be empty.', 'error');
            return;
        }
        if (categories.map(c => c.toLowerCase()).includes(newCategory.trim().toLowerCase())) {
            addNotification('Category already exists.', 'error');
            return;
        }
        onUpdateCategories([...categories, newCategory.trim()]);
        setNewCategory('');
    };
    
    const handleDeleteCategory = (categoryToDelete: string) => {
        if(categories.length <= 1) {
            addNotification('Cannot delete the last category.', 'error');
            return;
        }
        onUpdateCategories(categories.filter(c => c !== categoryToDelete));
    };

    return (
        <div>
            <h3 className="text-lg font-semibold mb-4">Manage Ticket Categories</h3>
            <div className="space-y-2 mb-4 max-h-60 overflow-y-auto pr-2">
                {categories.map(category => (
                    <div key={category} className="flex justify-between items-center p-2 bg-slate-100 dark:bg-slate-700 rounded-md">
                        <span>{category}</span>
                        <button onClick={() => handleDeleteCategory(category)} className="text-red-500 hover:text-red-700">
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
            
            <div className="flex gap-2 border-t dark:border-slate-600 pt-4">
                <InputField
                    label=""
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="New category name"
                />
                <button onClick={handleAddCategory} className="self-end px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700">
                    <PlusIcon className="w-5 h-5"/>
                </button>
            </div>
        </div>
    );
};

const HelpdeskStaffPanel: React.FC<Pick<HelpdeskSettingsProps, 'users' | 'allUsers' | 'roles' | 'onUpdateUsers' | 'activeCompanyId' | 'addNotification'>> = ({ users, allUsers, roles, onUpdateUsers, activeCompanyId, addNotification }) => {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    
    const helpdeskRoleIds = useMemo(() => 
        roles.filter(r => r.permissions[Module.Helpdesk] && r.permissions[Module.Helpdesk]!.length > 0).map(r => r.id),
    [roles]);
    
    const helpdeskStaff = useMemo(() => 
        users.filter(user => helpdeskRoleIds.some(roleId => user.role.id.split(',').includes(roleId))), 
    [users, helpdeskRoleIds]);

    const handleAddStaff = (userIds: string[]) => {
        const techRole = roles.find(r => r.name.toLowerCase().includes('technician'));
        if (!techRole) {
            addNotification('No "Helpdesk Technician" role found for this company. Please create one in the Permissions tab.', 'error');
            return;
        }

        // Fix: Ensure companyRoles property is assigned a string array.
        onUpdateUsers(allUsers.map(u => {
            if (userIds.includes(u.id)) {
                const existingRoles = u.companyRoles[activeCompanyId] || [];
                const newRoles = Array.from(new Set([...existingRoles, techRole.id]));
                return { ...u, companyRoles: { ...u.companyRoles, [activeCompanyId]: newRoles }};
            }
            return u;
        }));
        addNotification(`${userIds.length} user(s) added as Helpdesk Staff.`, 'success');
        setIsAddModalOpen(false);
    };
    
    const handleRemoveStaff = (userId: string) => {
        onUpdateUsers(allUsers.map(u => {
             if (u.id === userId) {
                const newCompanyRoles = { ...u.companyRoles };
                const currentRoles = newCompanyRoles[activeCompanyId] || [];
                newCompanyRoles[activeCompanyId] = currentRoles.filter(roleId => !helpdeskRoleIds.includes(roleId));
                if (newCompanyRoles[activeCompanyId].length === 0) {
                    delete newCompanyRoles[activeCompanyId];
                }
                return { ...u, companyRoles: newCompanyRoles };
            }
            return u;
        }));
         addNotification('User removed from Helpdesk Staff.', 'success');
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Manage Helpdesk Staff</h3>
                <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-indigo-700">
                    <PlusIcon className="w-4 h-4"/> Add Staff
                </button>
            </div>
            <div className="space-y-2">
                {helpdeskStaff.map(user => (
                    <div key={user.id} className="flex justify-between items-center p-2 bg-slate-100 dark:bg-slate-700 rounded-md">
                        <div className="flex items-center gap-3">
                            <img src={user.photoUrl || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(user.name)}`} alt={user.name} className="w-8 h-8 rounded-full" />
                            <div>
                                <p className="font-semibold">{user.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{user.role.name}</p>
                            </div>
                        </div>
                        <button onClick={() => handleRemoveStaff(user.id)} className="text-red-500 hover:text-red-700">
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
            {isAddModalOpen && <AddStaffModal onSave={handleAddStaff} onClose={() => setIsAddModalOpen(false)} allUsers={allUsers} activeCompanyId={activeCompanyId} currentStaffIds={helpdeskStaff.map(u => u.id)} />}
        </div>
    );
};

const AddStaffModal: React.FC<{onClose: () => void, onSave: (userIds: string[]) => void, allUsers: User[], activeCompanyId: string, currentStaffIds: string[]}> = ({ onClose, onSave, allUsers, activeCompanyId, currentStaffIds }) => {
    const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
    
    const nonStaffUsers = useMemo(() => allUsers.filter(u => 
        u.accessibleCompanyIds.includes(activeCompanyId) && !currentStaffIds.includes(u.id)
    ), [allUsers, activeCompanyId, currentStaffIds]);

    const handleToggleUser = (userId: string) => {
        setSelectedUserIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(userId)) {
                newSet.delete(userId);
            } else {
                newSet.add(userId);
            }
            return newSet;
        });
    };

    const handleSave = () => {
        onSave(Array.from(selectedUserIds));
    }

    return (
        <Modal isOpen onClose={onClose} title="Add Helpdesk Staff">
            <div className="space-y-2 max-h-80 overflow-y-auto">
                {nonStaffUsers.map(user => (
                    <label key={user.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">
                        <input type="checkbox" checked={selectedUserIds.has(user.id)} onChange={() => handleToggleUser(user.id)} className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"/>
                        <img src={user.photoUrl || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(user.name)}`} alt={user.name} className="w-8 h-8 rounded-full" />
                        <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                        </div>
                    </label>
                ))}
            </div>
             <div className="flex justify-end gap-4 pt-6 mt-4 border-t dark:border-slate-600">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-lg">Cancel</button>
                <button type="button" onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Add Selected</button>
            </div>
        </Modal>
    )
};

// FIX: Update Pick to include all required props for the component.
const HelpdeskPermissionsPanel: React.FC<Pick<HelpdeskSettingsProps, 'roles' | 'allRoles' | 'onUpdateRoles' | 'activeCompanyId' | 'addNotification' | 'allUsers'>> = ({ roles, allRoles, onUpdateRoles, activeCompanyId, addNotification, allUsers }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);

    const helpdeskRoles = useMemo(() => roles.filter(r => r.permissions[Module.Helpdesk] || r.name.toLowerCase().includes('helpdesk')), [roles]);
    
    const handleSaveRole = (roleData: Omit<Role, 'id' | 'companyId'>) => {
        if (editingRole) {
            onUpdateRoles(allRoles.map(r => r.id === editingRole.id ? { ...editingRole, ...roleData } : r));
            addNotification("Role updated.", "success");
        } else {
            const newRole: Role = { ...roleData, id: `role-hd-${Date.now()}`, companyId: activeCompanyId };
            onUpdateRoles([...allRoles, newRole]);
            addNotification("Role created.", "success");
        }
        setIsModalOpen(false);
        setEditingRole(null);
    };
    
    const handleDeleteRole = (roleId: string) => {
         // Fix: Flatten the companyRoles values before checking for inclusion.
         if (allUsers.some(user => Object.values(user.companyRoles).flat().includes(roleId))) {
            addNotification("Cannot delete role, it is currently assigned to users.", "error");
            return;
        }
        onUpdateRoles(allRoles.filter(r => r.id !== roleId));
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Manage Helpdesk Roles & Permissions</h3>
                <button onClick={() => { setEditingRole(null); setIsModalOpen(true); }} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-indigo-700">
                    <PlusIcon className="w-4 h-4"/> Create Role
                </button>
            </div>
            <div className="space-y-2">
                {helpdeskRoles.map(role => (
                     <div key={role.id} className="flex justify-between items-center p-2 bg-slate-100 dark:bg-slate-700 rounded-md">
                        <div>
                            <p className="font-semibold">{role.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                                Permissions: {role.permissions[Module.Helpdesk]?.join(', ') || 'None'}
                            </p>
                        </div>
                        <div className="flex items-center gap-1">
                            <button onClick={() => { setEditingRole(role); setIsModalOpen(true); }} className="p-2 text-slate-500 hover:text-indigo-600"><PencilIcon className="w-4 h-4" /></button>
                            <button onClick={() => handleDeleteRole(role.id)} className="p-2 text-slate-500 hover:text-red-600"><TrashIcon className="w-4 h-4" /></button>
                        </div>
                    </div>
                ))}
            </div>
            {isModalOpen && <HelpdeskRoleModal role={editingRole} onSave={handleSaveRole} onClose={() => setIsModalOpen(false)} />}
        </div>
    );
};

const HelpdeskRoleModal: React.FC<{ role: Role | null, onSave: (roleData: Omit<Role, 'id' | 'companyId'>) => void, onClose: () => void }> = ({ role, onSave, onClose }) => {
    const [name, setName] = useState(role?.name || '');
    const [permissions, setPermissions] = useState<Permission[]>(role?.permissions[Module.Helpdesk] || []);

    const ALL_HELPDESK_PERMISSIONS: Permission[] = ['create', 'read', 'update', 'delete', 'approve'];

    const handlePermissionChange = (permission: Permission, checked: boolean) => {
        setPermissions(prev => {
            const newSet = new Set(prev);
            if (checked) newSet.add(permission);
            else newSet.delete(permission);
            return Array.from(newSet);
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ name, permissions: { [Module.Helpdesk]: permissions } });
    };

    return (
        <Modal isOpen onClose={onClose} title={role ? 'Edit Helpdesk Role' : 'Create Helpdesk Role'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <InputField label="Role Name" value={name} onChange={e => setName(e.target.value)} required />
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Permissions</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        {ALL_HELPDESK_PERMISSIONS.map(p => (
                            <label key={p} className="flex items-center gap-2">
                                <input type="checkbox" checked={permissions.includes(p)} onChange={e => handlePermissionChange(p, e.target.checked)} className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"/>
                                <span className="capitalize">{p}</span>
                            </label>
                        ))}
                    </div>
                </div>
                 <div className="flex justify-end gap-4 pt-6 mt-4 border-t dark:border-slate-600">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-lg">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Save Role</button>
                </div>
            </form>
        </Modal>
    );
};

const SlaPoliciesPanel: React.FC<{ addNotification: (message: string, type: 'success' | 'error') => void; }> = ({ addNotification }) => {
    const { slaPolicies, updateSlaPolicies } = useSlaPolicies();
    const [localPolicies, setLocalPolicies] = useState<SlaPolicy[]>(slaPolicies);

    // Sync local state if the hook's data changes from an external source
    useEffect(() => {
        setLocalPolicies(slaPolicies);
    }, [slaPolicies]);

    const handleTatChange = (priority: TicketPriority, tatHours: number) => {
        setLocalPolicies(prev => prev.map(p => p.priority === priority ? { ...p, tatHours: isNaN(tatHours) ? 0 : tatHours } : p));
    };

    const handleSave = () => {
        updateSlaPolicies(localPolicies);
        addNotification("SLA policies updated successfully.", "success");
    };
    
    return (
        <div>
             <h3 className="text-lg font-semibold mb-4">Manage SLA Policies</h3>
             <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Define the Turnaround Time (TAT) in hours for resolving tickets based on priority.</p>
             <div className="space-y-4">
                {Object.values(TicketPriority).map(priority => {
                    const policy = localPolicies.find(p => p.priority === priority);
                    return (
                        <div key={priority} className="flex items-center justify-between p-3 bg-slate-100 dark:bg-slate-700 rounded-md">
                            <label htmlFor={`sla-${priority}`} className="font-semibold capitalize">{priority} Priority</label>
                            <div className="flex items-center gap-2">
                                <InputField
                                    label=""
                                    type="number"
                                    id={`sla-${priority}`}
                                    value={policy?.tatHours || 0}
                                    onChange={(e) => handleTatChange(priority, parseInt(e.target.value))}
                                    className="w-24 text-right"
                                />
                                <span>hours</span>
                            </div>
                        </div>
                    );
                })}
             </div>
             <div className="flex justify-end mt-6 border-t dark:border-slate-600 pt-4">
                 <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700">
                    Save Policies
                </button>
             </div>
        </div>
    );
}

export default HelpdeskSettings;
