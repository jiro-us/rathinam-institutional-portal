import React, { useState, useMemo, useEffect } from 'react';
import type { Employee, Permission, Company, Organization, UserWithRole } from '../types';
import { Module } from '../types';
import { PlusIcon, PencilIcon, TrashIcon } from './icons';
import { Pagination } from './common/Pagination';

interface EmployeeListProps {
    employees: Employee[];
    onUpdateEmployee: (employee: Employee) => void;
    onDeleteEmployee: (employeeId: string) => void;
    onAddEmployee: (employee: Employee) => void;
    onShowPass: (employeeId: string) => void;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
    activeCompanyId: string;
    companies: Company[];
    organizations: Organization[];
    currentUser: UserWithRole;
}

const EmployeeList: React.FC<EmployeeListProps> = ({ employees, onUpdateEmployee, onDeleteEmployee, onAddEmployee, onShowPass, hasPermission, addNotification, activeCompanyId, companies, organizations, currentUser }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ROWS_PER_PAGE = 15;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    const canCreate = hasPermission(Module.Employees, 'create');
    const canUpdate = hasPermission(Module.Employees, 'update');
    const canDelete = hasPermission(Module.Employees, 'delete');

    const filteredEmployees = useMemo(() => {
        return employees.filter(employee => {
            const searchTermLower = searchTerm.toLowerCase();
            return (
                employee.name.toLowerCase().includes(searchTermLower) ||
                employee.department.toLowerCase().includes(searchTermLower) ||
                employee.mobileNumber.includes(searchTerm) ||
                (employee.licenseNumber || '').toLowerCase().includes(searchTermLower) ||
                (employee.vehicleLicensePlate || '').toLowerCase().includes(searchTermLower)
            );
        }).sort((a, b) => a.name.localeCompare(b.name));
    }, [employees, searchTerm]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const paginatedEmployees = useMemo(() => {
        const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
        return filteredEmployees.slice(startIndex, startIndex + ROWS_PER_PAGE);
    }, [currentPage, filteredEmployees]);

    const totalPages = Math.ceil(filteredEmployees.length / ROWS_PER_PAGE);
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = Math.min(startIndex + ROWS_PER_PAGE, filteredEmployees.length);

    const openModalForNew = () => {
        if (!canCreate) {
            addNotification("Access Denied: You cannot create employees.", 'error');
            return;
        }
        setEditingEmployee(null);
        setIsModalOpen(true);
    };

    const openModalForEdit = (employee: Employee) => {
        if (!canUpdate) {
            addNotification("Access Denied: You cannot edit employees.", 'error');
            return;
        }
        setEditingEmployee(employee);
        setIsModalOpen(true);
    };

    const handleDeleteClick = (employeeId: string) => {
        if (!canDelete) {
            addNotification("Access Denied: You cannot delete employees.", 'error');
            return;
        }
        if (window.confirm('Are you sure you want to delete this employee record?')) {
            onDeleteEmployee(employeeId);
        }
    };

    const handleSave = (employeeData: Employee) => {
        if (editingEmployee) {
            onUpdateEmployee(employeeData);
        } else {
            const newEmployee = {
                ...employeeData,
                id: `e-${Date.now()}`,
            };
            onAddEmployee(newEmployee);
        }
        setIsModalOpen(false);
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Employee Records</h2>
                {canCreate && (
                    <button onClick={openModalForNew} className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition">
                        <PlusIcon className="w-5 h-5" /> Add New Employee
                    </button>
                )}
            </div>
            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Search by name, department, vehicle..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full max-w-lg px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700"
                />
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700/50">
                        <tr>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Name</th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Department</th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Company</th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Mobile</th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Vehicle Plate</th>
                            <th scope="col" className="relative px-4 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200 dark:bg-slate-800 dark:divide-slate-700">
                        {paginatedEmployees.map(employee => {
                            const company = companies.find(c => c.id === employee.companyId);
                            return (
                                <EmployeeRow
                                    key={employee.id}
                                    employee={employee}
                                    companyName={company?.name || 'N/A'}
                                    onEdit={() => openModalForEdit(employee)}
                                    onDelete={() => handleDeleteClick(employee.id)}
                                    onShowPass={() => onShowPass(employee.id)}
                                    canUpdate={canUpdate}
                                    canDelete={canDelete}
                                />
                            );
                        })}
                         {filteredEmployees.length === 0 && (
                            <tr><td colSpan={6} className="text-center p-6 text-slate-500 dark:text-slate-400">No employees found.</td></tr>
                         )}
                    </tbody>
                </table>
            </div>
            {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                    <span className="text-sm text-slate-700 dark:text-slate-400">
                        Showing <span className="font-semibold text-slate-900 dark:text-white">{startIndex + 1}</span> to <span className="font-semibold text-slate-900 dark:text-white">{endIndex}</span> of <span className="font-semibold text-slate-900 dark:text-white">{filteredEmployees.length}</span> Entries
                    </span>
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                </div>
            )}
            {isModalOpen && (
                <EmployeeModal
                    employee={editingEmployee}
                    onSave={handleSave}
                    onClose={() => setIsModalOpen(false)}
                    companies={companies}
                    organizations={organizations}
                    currentUser={currentUser}
                    activeCompanyId={activeCompanyId}
                />
            )}
        </div>
    );
};

const EmployeeRow: React.FC<{ employee: Employee, onEdit: () => void, onDelete: () => void, onShowPass: () => void, canUpdate: boolean, canDelete: boolean, companyName: string }> = ({ employee, onEdit, onDelete, onShowPass, canUpdate, canDelete, companyName }) => (
    <tr className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
        <td className="px-4 py-3 whitespace-nowrap">
            <div className="flex items-center space-x-3">
                <img src={employee.photoUrl || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(employee.name)}`} alt={employee.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0"/>
                <div className="font-medium text-slate-900 dark:text-slate-100">{employee.name}</div>
            </div>
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{employee.department}</td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{companyName}</td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{employee.mobileNumber}</td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 font-mono">{employee.vehicleLicensePlate || 'N/A'}</td>
        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
             <div className="flex items-center justify-end gap-1">
                <button onClick={onShowPass} className="px-3 py-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">View Pass</button>
                {canUpdate && <button onClick={onEdit} className="p-2 text-slate-500 hover:text-indigo-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"><PencilIcon className="w-4 h-4"/></button>}
                {canDelete && <button onClick={onDelete} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"><TrashIcon className="w-4 h-4"/></button>}
            </div>
        </td>
    </tr>
);

interface EmployeeModalProps {
    employee: Employee | null;
    onSave: (employee: Employee) => void;
    onClose: () => void;
    companies: Company[];
    organizations: Organization[];
    currentUser: UserWithRole;
    activeCompanyId: string;
}

const EmployeeModal: React.FC<EmployeeModalProps> = ({ employee, onSave, onClose, companies, organizations, currentUser, activeCompanyId }) => {
    const [formData, setFormData] = useState<Employee>(
        employee || {
            id: '', // Temp ID for new employee
            name: '',
            department: '',
            mobileNumber: '',
            photoUrl: '',
            licenseNumber: '',
            vehicleLicensePlate: '',
            vehicleType: '',
            companyId: activeCompanyId,
        }
    );

    const isSuperAdmin = currentUser.role.isSuperAdmin;

    const [selectedOrgId, setSelectedOrgId] = useState<string>(() => {
        return companies.find(c => c.id === formData.companyId)?.organizationId || organizations[0]?.id || '';
    });
    
    useEffect(() => {
        const company = companies.find(c => c.id === formData.companyId);
        if (company && company.organizationId !== selectedOrgId) {
            const firstCompanyInOrg = companies.find(c => c.organizationId === selectedOrgId);
            setFormData(prev => ({ ...prev, companyId: firstCompanyInOrg?.id || '' }));
        }
    }, [selectedOrgId, formData.companyId, companies]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleOrgChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const orgId = e.target.value;
        setSelectedOrgId(orgId);
        const firstCompanyInOrg = companies.find(c => c.organizationId === orgId);
        setFormData(prev => ({...prev, companyId: firstCompanyInOrg?.id || ''}));
    }

    const handleCompanyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFormData(prev => ({...prev, companyId: e.target.value}));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold mb-4">{employee ? 'Edit Employee' : 'Add New Employee'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField label="Full Name" name="name" value={formData.name} onChange={handleChange} required />
                        <InputField label="Department" name="department" value={formData.department} onChange={handleChange} required />
                        <InputField label="Mobile Number" name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} required />
                        <InputField label="Photo URL" name="photoUrl" value={formData.photoUrl || ''} onChange={handleChange} />
                    </div>
                    
                    <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                        <h4 className="text-md font-semibold mb-2">Company & Organization</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Organization</label>
                                <select value={selectedOrgId} onChange={handleOrgChange} disabled={!isSuperAdmin} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700 disabled:opacity-70 disabled:cursor-not-allowed">
                                    {organizations.map(org => <option key={org.id} value={org.id}>{org.name}</option>)}
                                </select>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Company</label>
                                <select name="companyId" value={formData.companyId} onChange={handleCompanyChange} disabled={!isSuperAdmin} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700 disabled:opacity-70 disabled:cursor-not-allowed">
                                    {companies.filter(c => c.organizationId === selectedOrgId).map(comp => <option key={comp.id} value={comp.id}>{comp.name}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                         <h4 className="text-md font-semibold mb-2">Vehicle Information</h4>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField label="Driver's Licence" name="licenseNumber" value={formData.licenseNumber || ''} onChange={handleChange} />
                            <InputField label="Vehicle Plate" name="vehicleLicensePlate" value={formData.vehicleLicensePlate || ''} onChange={handleChange} />
                            <InputField label="Vehicle Type" name="vehicleType" value={formData.vehicleType || ''} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const InputField: React.FC<any> = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
        <input {...props} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700" />
    </div>
);

export default EmployeeList;
