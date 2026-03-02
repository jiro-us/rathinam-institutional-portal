import React, { useState } from 'react';
import type { Organization, Company, UserWithRole } from '../types';
import { BuildingOfficeIcon, PlusIcon, PencilIcon, TrashIcon, ArrowLeftIcon } from './icons';
import AccessDenied from './AccessDenied';

interface OrganizationManagementProps {
    organizations: Organization[];
    companies: Company[];
    onUpdateOrganizations: (orgs: Organization[]) => void;
    onUpdateCompanies: (comps: Company[]) => void;
    currentUser: UserWithRole;
    onBack: () => void;
    addNotification: (message: string, type: 'success' | 'error') => void;
}

const OrganizationManagement: React.FC<OrganizationManagementProps> = ({ organizations, companies, onUpdateOrganizations, onUpdateCompanies, currentUser, onBack, addNotification }) => {
    
    const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
    const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
    const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState<Company | null>(null);
    const [currentOrgIdForCompany, setCurrentOrgIdForCompany] = useState<string | null>(null);


    if (!currentUser.role.isSuperAdmin) {
        return <AccessDenied onNavigateDashboard={onBack} />;
    }
    
    // Organization Handlers
    const handleSaveOrganization = (orgData: Organization) => {
        if (editingOrg) { // Update
            onUpdateOrganizations(organizations.map(o => o.id === orgData.id ? orgData : o));
            addNotification("Organization updated successfully.", "success");
        } else { // Create
            const newOrg = { ...orgData, id: `org-${Date.now()}` };
            onUpdateOrganizations([...organizations, newOrg]);
            addNotification("Organization created successfully.", "success");
        }
        setIsOrgModalOpen(false);
    };
    
    const handleDeleteOrganization = (orgId: string) => {
        if (companies.some(c => c.organizationId === orgId)) {
            addNotification("Cannot delete organization. Please delete all associated companies first.", "error");
            return;
        }
        if (window.confirm("Are you sure you want to delete this organization? This action cannot be undone.")) {
            onUpdateOrganizations(organizations.filter(o => o.id !== orgId));
            addNotification("Organization deleted.", "success");
        }
    };
    
    // Company Handlers
    const handleSaveCompany = (companyData: Company) => {
        if (editingCompany) { // Update
            onUpdateCompanies(companies.map(c => c.id === companyData.id ? companyData : c));
            addNotification("Company updated successfully.", "success");
        } else { // Create
            const newCompany = { ...companyData, id: `c-${Date.now()}`, organizationId: currentOrgIdForCompany! };
            onUpdateCompanies([...companies, newCompany]);
            addNotification("Company created successfully.", "success");
        }
        setIsCompanyModalOpen(false);
    };

    const handleDeleteCompany = (companyId: string) => {
        // Here you might want to add checks if users or other resources are tied to this company
        if (window.confirm("Are you sure you want to delete this company?")) {
            onUpdateCompanies(companies.filter(c => c.id !== companyId));
            addNotification("Company deleted.", "success");
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
            <div className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 mr-4">
                  <ArrowLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                </button>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Organization Management</h2>
            </div>

            <div className="flex justify-end mb-4">
                <button onClick={() => { setEditingOrg(null); setIsOrgModalOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700">
                    <PlusIcon className="w-5 h-5" /> Add Organization
                </button>
            </div>

            <div className="space-y-6">
                {organizations.map(org => (
                    <div key={org.id} className="p-4 border dark:border-gray-700 rounded-lg">
                        <div className="flex justify-between items-start">
                           <div>
                                <h3 className="text-xl font-bold">{org.name}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">GST: {org.gstNumber}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{org.address}</p>
                           </div>
                           <div className="flex items-center gap-2">
                               <button onClick={() => { setEditingOrg(org); setIsOrgModalOpen(true); }} className="p-2 text-gray-500 hover:text-indigo-600"><PencilIcon className="w-5 h-5"/></button>
                               <button onClick={() => handleDeleteOrganization(org.id)} className="p-2 text-gray-500 hover:text-red-600"><TrashIcon className="w-5 h-5"/></button>
                           </div>
                        </div>

                        <div className="mt-4 pl-4 border-l-2 dark:border-l-gray-600 space-y-3">
                            {companies.filter(c => c.organizationId === org.id).map(comp => (
                                <div key={comp.id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-700/50 p-3 rounded-md">
                                    <div>
                                        <p className="font-semibold">{comp.name}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">GST: {comp.gstNumber}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                       <button onClick={() => { setEditingCompany(comp); setIsCompanyModalOpen(true); }} className="p-1 text-gray-500 hover:text-indigo-600"><PencilIcon className="w-4 h-4"/></button>
                                       <button onClick={() => handleDeleteCompany(comp.id)} className="p-1 text-gray-500 hover:text-red-600"><TrashIcon className="w-4 h-4"/></button>
                                   </div>
                                </div>
                            ))}
                             <button onClick={() => { setEditingCompany(null); setCurrentOrgIdForCompany(org.id); setIsCompanyModalOpen(true); }} className="flex items-center gap-2 text-sm px-3 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">
                                <PlusIcon className="w-4 h-4" /> Add Company
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            {isOrgModalOpen && <OrganizationModal organization={editingOrg} onSave={handleSaveOrganization} onClose={() => setIsOrgModalOpen(false)} />}
            {isCompanyModalOpen && <CompanyModal company={editingCompany} onSave={handleSaveCompany} onClose={() => setIsCompanyModalOpen(false)} />}

        </div>
    );
};

// Modal for Organization
const OrganizationModal: React.FC<{ organization: Organization | null, onSave: (org: Organization) => void, onClose: () => void }> = ({ organization, onSave, onClose }) => {
    const [formData, setFormData] = useState({
        name: organization?.name || '',
        gstNumber: organization?.gstNumber || '',
        address: organization?.address || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // FIX: Remove organizationId as it's not a property of the Organization type.
        onSave({ ...formData, id: organization?.id || '' });
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                <h3 className="text-xl font-bold mb-4">{organization ? 'Edit Organization' : 'Add New Organization'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField label="Organization Name" name="name" value={formData.name} onChange={handleChange} required />
                    <InputField label="GST Number" name="gstNumber" value={formData.gstNumber} onChange={handleChange} required />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                        <textarea name="address" value={formData.address} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 h-24" />
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Modal for Company
const CompanyModal: React.FC<{ company: Company | null, onSave: (comp: Company) => void, onClose: () => void }> = ({ company, onSave, onClose }) => {
    const [formData, setFormData] = useState({
        name: company?.name || '',
        gstNumber: company?.gstNumber || '',
        address: company?.address || '',
    });

     const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, id: company?.id || '', organizationId: company?.organizationId || '' });
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                <h3 className="text-xl font-bold mb-4">{company ? 'Edit Company' : 'Add New Company'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField label="Company Name" name="name" value={formData.name} onChange={handleChange} required />
                    <InputField label="GST Number" name="gstNumber" value={formData.gstNumber} onChange={handleChange} required />
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                        <textarea name="address" value={formData.address} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 h-24" />
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const InputField: React.FC<any> = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <input {...props} className="w-full px-3 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600" />
    </div>
);


export default OrganizationManagement;
