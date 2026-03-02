import React, { useState, useMemo } from 'react';
import type { UserWithRole, Role, Permission, User, Company } from '../types';
import { Module } from '../types';
import { PlusIcon, PencilIcon, TrashIcon, KeyIcon, UsersIcon, ShieldCheckIcon } from './icons';
import { Tabs } from './common/Tabs';
import { Modal } from './common/Modal';

interface UserManagementProps {
    users: UserWithRole[];
    allUsers: User[];
    roles: Role[];
    allRoles: Role[];
    companies: Company[];
    onUpdateUsers: (users: any[]) => void;
    onUpdateRoles: (roles: Role[]) => void;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
    activeCompanyId: string;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, allUsers, roles, allRoles, companies, onUpdateUsers, onUpdateRoles, hasPermission, addNotification, activeCompanyId }) => {
    const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    
    const canCreateUser = hasPermission(Module.Users, 'create');
    const canUpdateUser = hasPermission(Module.Users, 'update');
    const canDeleteUser = hasPermission(Module.Users, 'delete');
    
    const canCreateRole = hasPermission(Module.Users, 'create');
    const canUpdateRole = hasPermission(Module.Users, 'update');
    const canDeleteRole = hasPermission(Module.Users, 'delete');
    
    const handleDeleteUser = (userId: string) => {
        if (!canDeleteUser) {
            addNotification("Access Denied: You cannot delete users.", 'error');
            return;
        }
        if (window.confirm('Are you sure you want to delete this user?')) {
            onUpdateUsers(allUsers.filter(u => u.id !== userId));
            addNotification("User deleted.", "success");
        }
    }

    const handleSaveRole = (role: Role) => {
        if (editingRole) { // Update existing role
            if (!canUpdateRole) {
                addNotification("Access Denied: You cannot update roles.", 'error');
                return;
            }
            onUpdateRoles(allRoles.map(r => r.id === role.id ? role : r));
            addNotification("Role updated successfully.", 'success');
        } else { // Create new role
            if (!canCreateRole) {
                addNotification("Access Denied: You cannot create roles.", 'error');
                return;
            }
            const newRole = { ...role, id: `role-${activeCompanyId}-${Date.now()}`, companyId: activeCompanyId };
            onUpdateRoles([...allRoles, newRole]);
            addNotification("Role created successfully.", 'success');
        }
        setIsRoleModalOpen(false);
        setEditingRole(null);
    };

    const handleDeleteRole = (roleId: string) => {
        if (!canDeleteRole) {
            addNotification("Access Denied: You cannot delete roles.", 'error');
            return;
        }
        const isRoleAssigned = allUsers.some(user => Object.values(user.companyRoles).flat().includes(roleId));
        if (isRoleAssigned) {
            addNotification("Cannot delete role as it is currently assigned to one or more users.", 'error');
            return;
        }
        if (window.confirm('Are you sure you want to delete this role?')) {
            onUpdateRoles(allRoles.filter(r => r.id !== roleId));
            addNotification("Role deleted.", "success");
        }
    };

    const handleSaveUser = (userData: User) => {
        if (editingUser) { // Update
             if (!canUpdateUser) {
                addNotification("Access Denied: You cannot update users.", 'error');
                return;
            }
            onUpdateUsers(allUsers.map(u => u.id === userData.id ? userData : u));
            addNotification("User updated successfully!", "success");
        } else { // Create
            if (!canCreateUser) {
                addNotification("Access Denied: You cannot create users.", 'error');
                return;
            }
            onUpdateUsers([...allUsers, userData]);
            addNotification("User created successfully!", "success");
        }
        setIsUserModalOpen(false);
        setEditingUser(null);
    }
    
    const openRoleModalForNew = () => {
        setEditingRole(null);
        setIsRoleModalOpen(true);
    };

    const openRoleModalForEdit = (role: Role) => {
        setEditingRole(role);
        setIsRoleModalOpen(true);
    };
    
    const openUserModalForNew = () => {
        setEditingUser(null);
        setIsUserModalOpen(true);
    }

    const openUserModalForEdit = (user: User) => {
        setEditingUser(user);
        setIsUserModalOpen(true);
    }

    const TABS = [
        { id: 'users', label: 'Users', icon: UsersIcon, count: users.length },
        { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheckIcon },
    ];

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">User & Role Management</h2>
            
            <Tabs tabs={TABS} activeTab={activeTab} onTabClick={(id) => setActiveTab(id as 'users' | 'roles')} />
            
            <div className="mt-6">
                {activeTab === 'users' && (
                    <UsersPanel 
                        users={users}
                        allUsers={allUsers}
                        allRoles={allRoles}
                        activeCompanyId={activeCompanyId}
                        onEditUser={openUserModalForEdit}
                        onDeleteUser={handleDeleteUser}
                        onAddNewUser={openUserModalForNew}
                        canCreate={canCreateUser}
                        canUpdate={canUpdateUser}
                        canDelete={canDeleteUser}
                    />
                )}
                {activeTab === 'roles' && (
                    <RolesPanel
                        roles={roles}
                        onEditRole={openRoleModalForEdit}
                        onDeleteRole={handleDeleteRole}
                        onAddNewRole={openRoleModalForNew}
                        canCreate={canCreateRole}
                        canUpdate={canUpdateRole}
                        canDelete={canDeleteRole}
                    />
                )}
            </div>

            {isRoleModalOpen && (
                <RoleModal 
                    role={editingRole}
                    onSave={handleSaveRole}
                    onClose={() => setIsRoleModalOpen(false)}
                    readOnly={!!editingRole?.isSuperAdmin}
                />
            )}
             {isUserModalOpen && (
                <UserModal 
                    user={editingUser}
                    onSave={handleSaveUser}
                    onClose={() => { setIsUserModalOpen(false); setEditingUser(null); }}
                    companies={companies}
                    allRoles={allRoles}
                />
            )}
        </div>
    );
};

const UsersPanel: React.FC<{
    users: UserWithRole[], 
    allUsers: User[],
    allRoles: Role[],
    activeCompanyId: string,
    onEditUser: (user: User) => void,
    onDeleteUser: (uId: string) => void, 
    onAddNewUser: () => void, 
    canCreate: boolean, 
    canUpdate: boolean, 
    canDelete: boolean
}> = ({users, allUsers, allRoles, activeCompanyId, onEditUser, onDeleteUser, onAddNewUser, canCreate, canUpdate, canDelete}) => (
    <div>
        <div className="flex justify-end items-center mb-4">
            {canCreate && (
                <button onClick={onAddNewUser} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition">
                    <PlusIcon className="w-5 h-5"/> Add New User
                </button>
            )}
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                 <thead className="bg-slate-50 dark:bg-slate-700/50">
                    <tr>
                        <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">User</th>
                        <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Roles (Current Company)</th>
                        <th scope="col" className="relative px-4 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200 dark:bg-slate-800 dark:divide-slate-700">
                    {users.map(user => {
                        const fullUser = allUsers.find(u => u.id === user.id);
                        if (!fullUser) return null;

                        const isSuperAdminUser = Object.values(fullUser.companyRoles).flat().includes('role-superadmin');
                        const roleIdsInCurrentCompany = fullUser.companyRoles[activeCompanyId] || [];
                        const userRoles = allRoles.filter(r => roleIdsInCurrentCompany.includes(r.id));
                        
                        return (
                            <tr key={user.id}>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex items-center space-x-3">
                                        <img src={user.photoUrl || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(user.name)}`} alt={user.name} className="w-10 h-10 rounded-full object-cover"/>
                                        <div>
                                            <div className="font-medium text-slate-900 dark:text-slate-100">{user.name}</div>
                                            <div className="text-sm text-slate-500">{user.email}</div>
                                        </div>
                                         {isSuperAdminUser && <span title="Super Administrator"><ShieldCheckIcon className="w-5 h-5 text-indigo-500" /></span>}
                                    </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex flex-wrap gap-1">
                                        {userRoles.length > 0 ? userRoles.map(r => (
                                            <span key={r.id} className="px-2 py-0.5 text-xs font-medium bg-slate-200 dark:bg-slate-700 rounded-full">{r.name}</span>
                                        )) : <span className="text-xs text-slate-400">No role in this company</span>}
                                    </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                                    {canUpdate && <button onClick={() => onEditUser(fullUser)} className="p-2 text-slate-500 hover:text-indigo-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"><PencilIcon className="w-4 h-4"/></button>}
                                    {canDelete && !isSuperAdminUser && <button onClick={() => onDeleteUser(user.id)} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"><TrashIcon className="w-4 h-4"/></button>}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    </div>
);


const RolesPanel: React.FC<{roles: Role[], onEditRole: (r: Role) => void, onDeleteRole: (rId: string) => void, onAddNewRole: () => void, canCreate: boolean, canUpdate: boolean, canDelete: boolean}> =
({ roles, onEditRole, onDeleteRole, onAddNewRole, canCreate, canUpdate, canDelete }) => (
    <div>
         <div className="flex justify-end items-center mb-4">
            {canCreate && (
                <button onClick={onAddNewRole} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition">
                    <PlusIcon className="w-5 h-5"/> Add New Role
                </button>
            )}
        </div>
        <div className="space-y-3">
            {roles.map(role => {
                const isSuperAdminRole = !!role.isSuperAdmin;
                return (
                    <div key={role.id} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border dark:border-slate-700">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-full ${isSuperAdminRole ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'bg-slate-100 dark:bg-slate-700'}`}>
                                {isSuperAdminRole ? <ShieldCheckIcon className="w-5 h-5 text-indigo-500"/> : <KeyIcon className="w-5 h-5 text-slate-500"/>}
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 dark:text-slate-100">{role.name}</p>
                                {isSuperAdminRole ? (
                                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">Full platform access. Cannot be modified.</p>
                                ) : (
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{Object.values(role.permissions).flat().length} permissions assigned</p>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            {canUpdate && <button onClick={() => onEditRole(role)} className="p-2 text-slate-500 hover:text-indigo-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700" title={isSuperAdminRole ? "View Permissions" : "Edit Role"}><PencilIcon className="w-4 h-4"/></button>}
                            {canDelete && <button onClick={() => onDeleteRole(role.id)} disabled={isSuperAdminRole} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed" title="Delete Role"><TrashIcon className="w-4 h-4"/></button>}
                        </div>
                    </div>
                );
            })}
        </div>
    </div>
);

const RoleModal: React.FC<{role: Role | null, onSave: (role: Role) => void, onClose: () => void, readOnly?: boolean}> = ({ role, onSave, onClose, readOnly = false }) => {
    const [formData, setFormData] = useState<Omit<Role, 'id' | 'companyId'>>({
        name: role?.name || '',
        permissions: role?.permissions || {},
    });

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({...prev, name: e.target.value}));
    };
    
    const handlePermissionChange = (module: Module, permission: Permission, checked: boolean) => {
        setFormData(prev => {
            const newPermissions = {...prev.permissions};
            const modulePermissions = new Set(newPermissions[module] || []);
            if (checked) {
                modulePermissions.add(permission);
            } else {
                modulePermissions.delete(permission);
            }
            newPermissions[module] = Array.from(modulePermissions);
            return {...prev, permissions: newPermissions};
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, id: role?.id || '', companyId: role?.companyId || '' });
    };

    const allModules = Object.values(Module);
    const allPermissions: Permission[] = ['create', 'read', 'update', 'delete', 'approve'];

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold mb-4">{role ? (readOnly ? 'View Role' : 'Edit Role') : 'Add New Role'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Role Name</label>
                        <input 
                            type="text" 
                            value={formData.name} 
                            onChange={handleNameChange} 
                            required 
                            disabled={readOnly}
                            className="w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-700 dark:border-slate-600 disabled:bg-slate-200 dark:disabled:bg-slate-700/50 disabled:cursor-not-allowed"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <h4 className="font-semibold">Permissions</h4>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-100 dark:bg-slate-700">
                                    <tr>
                                        <th className="p-2 text-left font-medium">Module</th>
                                        {allPermissions.map(p => <th key={p} className="p-2 text-center font-medium capitalize">{p}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {allModules.map(m => (
                                        <tr key={m} className="border-b dark:border-slate-700">
                                            <td className="p-2 capitalize font-medium">{m.replace(/_/g, ' ')}</td>
                                            {allPermissions.map(p => (
                                                <td key={p} className="p-2 text-center">
                                                    <input 
                                                        type="checkbox"
                                                        className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 disabled:cursor-not-allowed"
                                                        checked={formData.permissions[m]?.includes(p) ?? false}
                                                        onChange={(e) => handlePermissionChange(m, p, e.target.checked)}
                                                        disabled={readOnly}
                                                    />
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-6">
                        {readOnly ? (
                           <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-lg">Close</button>
                        ) : (
                            <>
                                <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-lg">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Save Role</button>
                            </>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

const UserModal: React.FC<{ user: User | null, onSave: (user: User) => void, onClose: () => void, companies: Company[], allRoles: Role[] }> = ({ user, onSave, onClose, companies, allRoles }) => {
    const [formData, setFormData] = useState<Omit<User, 'id'>>(
        user || {
            name: '',
            email: '',
            photoUrl: '',
            accessibleCompanyIds: [],
            companyRoles: {},
            mobileNumber: '',
            department: '',
        }
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleCompanyAccessChange = (companyId: string, checked: boolean) => {
        setFormData(prev => {
            const newIds = new Set(prev.accessibleCompanyIds);
            const newCompanyRoles = { ...prev.companyRoles };
            if (checked) {
                newIds.add(companyId);
            } else {
                newIds.delete(companyId);
                delete newCompanyRoles[companyId]; // Also remove roles for this company
            }
            return { ...prev, accessibleCompanyIds: Array.from(newIds), companyRoles: newCompanyRoles };
        });
    };

    const handleCompanyRoleChange = (companyId: string, roleId: string, checked: boolean) => {
        setFormData(prev => {
            const currentRoles = new Set(prev.companyRoles[companyId] || []);
            if (checked) {
                currentRoles.add(roleId);
            } else {
                currentRoles.delete(roleId);
            }
            return {
                ...prev,
                companyRoles: { ...prev.companyRoles, [companyId]: Array.from(currentRoles) },
            };
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newUser: User = {
            ...formData,
            id: user?.id || `user-${Date.now()}`,
        };
        onSave(newUser);
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={user ? 'Edit User' : 'Add New User'} size="2xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField label="Full Name" name="name" value={formData.name} onChange={handleChange} required />
                        <InputField label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required />
                        <InputField label="Mobile Number" name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} required />
                        <InputField label="Department" name="department" value={formData.department} onChange={handleChange} required />
                        <div className="sm:col-span-2">
                           <InputField label="Photo URL" name="photoUrl" value={formData.photoUrl || ''} onChange={handleChange} />
                        </div>
                    </div>

                    <div>
                        <h4 className="text-md font-semibold text-slate-800 dark:text-slate-200 mb-2 border-b dark:border-slate-600 pb-2">Company Access & Roles</h4>
                        <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                            {companies.map(company => {
                                const isAccessible = formData.accessibleCompanyIds.includes(company.id);
                                const companyRoles = allRoles.filter(r => r.companyId === company.id);
                                return (
                                    <div key={company.id} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border dark:border-slate-600">
                                        <label className="flex items-center gap-2 font-medium cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={isAccessible}
                                                onChange={e => handleCompanyAccessChange(company.id, e.target.checked)}
                                                className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                            />
                                            {company.name}
                                        </label>
                                        {isAccessible && (
                                            <div className="pl-6 pt-3 mt-3 border-t dark:border-slate-600">
                                                {companyRoles.length > 0 ? (
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {companyRoles.map(role => (
                                                            <label key={role.id} className="flex items-center gap-2 text-sm cursor-pointer">
                                                                <input type="checkbox"
                                                                    checked={formData.companyRoles[company.id]?.includes(role.id)}
                                                                    onChange={e => handleCompanyRoleChange(company.id, role.id, e.target.checked)}
                                                                    className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                                                />
                                                                {role.name}
                                                            </label>
                                                        ))}
                                                    </div>
                                                ) : <p className="text-xs text-slate-400">No roles defined for this company.</p>}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </form>
                 <div className="flex justify-end gap-4 pt-6 mt-6 border-t dark:border-slate-700">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-lg">Cancel</button>
                    <button type="submit" form="user-form" onClick={handleSubmit} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Save User</button>
                </div>
        </Modal>
    );
};

const InputField: React.FC<any> = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium mb-1">{label}</label>
        <input {...props} className="w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-700 dark:border-slate-600"/>
    </div>
);


export default UserManagement;
