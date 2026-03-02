import React, { useState } from 'react';
import type { Hall, Permission } from '../types';
import { Module } from '../types';
import { BuildingLibraryIcon, PencilIcon, TrashIcon, PlusIcon } from './icons';

interface HallManagementProps {
    halls: Hall[];
    onUpdateHalls: (halls: Hall[]) => void;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
    activeCompanyId: string;
}

const HallManagement: React.FC<HallManagementProps> = ({ halls, onUpdateHalls, hasPermission, addNotification, activeCompanyId }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingHall, setEditingHall] = useState<Hall | null>(null);

    const canCreate = hasPermission(Module.HallBooking, 'create');
    const canUpdate = hasPermission(Module.HallBooking, 'update');
    const canDelete = hasPermission(Module.HallBooking, 'delete');

    const openModalForNew = () => {
        if (!canCreate) {
            addNotification('Access Denied: You cannot create halls.', 'error');
            return;
        }
        setEditingHall(null);
        setIsModalOpen(true);
    };

    const openModalForEdit = (hall: Hall) => {
        if (!canUpdate) {
            addNotification('Access Denied: You cannot edit halls.', 'error');
            return;
        }
        setEditingHall(hall);
        setIsModalOpen(true);
    };

    const handleDelete = (hallId: string) => {
        if (!canDelete) {
            addNotification('Access Denied: You cannot delete halls.', 'error');
            return;
        }
        if (window.confirm('Are you sure you want to delete this hall?')) {
            onUpdateHalls(halls.filter(h => h.id !== hallId));
            addNotification('Hall deleted successfully.', 'success');
        }
    };
    
    const handleSave = (hallData: Hall) => {
        if (editingHall) {
            onUpdateHalls(halls.map(h => h.id === hallData.id ? hallData : h));
            addNotification('Hall updated successfully.', 'success');
        } else {
            onUpdateHalls([...halls, { ...hallData, id: `h-${Date.now()}`, companyId: activeCompanyId }]);
            addNotification('Hall added successfully.', 'success');
        }
        setIsModalOpen(false);
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Hall Management</h2>
                {canCreate && (
                    <button onClick={openModalForNew} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700">
                        <PlusIcon className="w-5 h-5"/> Add New Hall
                    </button>
                )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {halls.map(hall => (
                    <HallCard key={hall.id} hall={hall} onEdit={openModalForEdit} onDelete={handleDelete} canUpdate={canUpdate} canDelete={canDelete} />
                ))}
            </div>
            {isModalOpen && <HallModal hall={editingHall} onSave={handleSave} onClose={() => setIsModalOpen(false)} />}
        </div>
    );
};

const HallCard: React.FC<{hall: Hall, onEdit: (hall: Hall) => void, onDelete: (id: string) => void, canUpdate: boolean, canDelete: boolean}> = ({ hall, onEdit, onDelete, canUpdate, canDelete }) => (
    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg overflow-hidden border dark:border-gray-600">
        <img src={hall.photoUrl || `https://via.placeholder.com/300/818cf8/ffffff?text=${encodeURIComponent(hall.name)}`} alt={hall.name} className="w-full h-40 object-cover" />
        <div className="p-4">
            <h3 className="font-bold text-lg">{hall.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Capacity: {hall.capacity}</p>
            <p className="text-sm mt-2">Amenities: {hall.amenities.join(', ')}</p>
            <div className="flex justify-end gap-2 mt-4">
                {canUpdate && <button onClick={() => onEdit(hall)} className="p-2 text-gray-500 hover:text-indigo-600"><PencilIcon className="w-5 h-5"/></button>}
                {canDelete && <button onClick={() => onDelete(hall.id)} className="p-2 text-gray-500 hover:text-red-600"><TrashIcon className="w-5 h-5"/></button>}
            </div>
        </div>
    </div>
);

const HallModal: React.FC<{hall: Hall | null, onSave: (hall: Hall) => void, onClose: () => void}> = ({ hall, onSave, onClose }) => {
    const [formData, setFormData] = useState<Omit<Hall, 'id' | 'companyId'>>({
        name: hall?.name || '',
        capacity: hall?.capacity || 0,
        amenities: hall?.amenities || [],
        photoUrl: hall?.photoUrl || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseInt(value) : value }));
    };
    
    const handleAmenitiesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, amenities: e.target.value.split(',').map(a => a.trim()) }));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, id: hall?.id || '', companyId: hall?.companyId || '' });
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-md">
                <h3 className="text-xl font-bold mb-4">{hall ? 'Edit Hall' : 'Add New Hall'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField label="Hall Name" name="name" value={formData.name} onChange={handleChange} required />
                    <InputField label="Capacity" name="capacity" type="number" value={String(formData.capacity)} onChange={handleChange} required />
                    <div>
                        <label className="block text-sm font-medium mb-1">Amenities</label>
                        <textarea
                            name="amenities"
                            value={formData.amenities.join(', ')}
                            onChange={handleAmenitiesChange}
                            placeholder="e.g., Projector, Sound System, AC"
                            className="w-full px-3 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 h-24"
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Enter amenities separated by a comma.</p>
                    </div>
                    <InputField label="Photo URL" name="photoUrl" value={formData.photoUrl || ''} onChange={handleChange} />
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
        <label className="block text-sm font-medium mb-1">{label}</label>
        <input {...props} className="w-full px-3 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600" />
    </div>
);


export default HallManagement;
