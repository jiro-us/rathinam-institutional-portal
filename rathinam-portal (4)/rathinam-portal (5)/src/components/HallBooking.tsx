import React, { useState, useEffect } from 'react';
import type { Hall, Booking, UserWithRole } from '../types';
import { BookingStatus } from '../types';
import { ArrowLeftIcon } from './icons';

interface HallBookingProps {
    halls: Hall[];
    allBookings: Booking[];
    bookingToEdit?: Booking | null;
    onSubmit: (booking: Booking) => void;
    onBack: () => void;
    activeCompanyId: string;
    currentUser: UserWithRole;
}

type FormData = Omit<Booking, 'id' | 'status' | 'companyId'>;

const HallBooking: React.FC<HallBookingProps> = ({ halls, allBookings, bookingToEdit, onSubmit, onBack, activeCompanyId, currentUser }) => {
    const isEditing = !!bookingToEdit;
    
    const [formData, setFormData] = useState<FormData>({
        hallId: '',
        purpose: '',
        startTime: new Date(),
        endTime: new Date(new Date().getTime() + 60 * 60 * 1000), // Default to 1 hour after start
        bookedBy: '',
        department: '',
        contactMobile: '',
        bookedByEmail: '',
        selectedAmenities: [],
    });
    const [selectedHall, setSelectedHall] = useState<Hall | null>(null);
    const [conflictError, setConflictError] = useState<string | null>(null);

    useEffect(() => {
        if (bookingToEdit) {
            setFormData({
                hallId: bookingToEdit.hallId,
                purpose: bookingToEdit.purpose,
                startTime: new Date(bookingToEdit.startTime),
                endTime: new Date(bookingToEdit.endTime),
                bookedBy: bookingToEdit.bookedBy,
                department: bookingToEdit.department,
                contactMobile: bookingToEdit.contactMobile,
                bookedByEmail: bookingToEdit.bookedByEmail,
                selectedAmenities: bookingToEdit.selectedAmenities,
            });
            setSelectedHall(halls.find(h => h.id === bookingToEdit.hallId) || null);
        } else if (currentUser) {
            setFormData(prev => ({
                ...prev,
                bookedBy: currentUser.name,
                department: currentUser.department,
                contactMobile: currentUser.mobileNumber,
                bookedByEmail: currentUser.email,
                hallId: '',
                purpose: '',
                startTime: new Date(),
                endTime: new Date(new Date().getTime() + 60 * 60 * 1000),
                selectedAmenities: [],
            }));
            setSelectedHall(null);
        }
    }, [bookingToEdit, currentUser, halls]);

    // Real-time conflict validation
    useEffect(() => {
        if (!formData.hallId || !formData.startTime || !formData.endTime) {
            setConflictError(null);
            return;
        }

        if (formData.endTime <= formData.startTime) {
            setConflictError('End time must be after start time.');
            return;
        }
        
        const overlap = allBookings.find(b => {
            if (isEditing && b.id === bookingToEdit!.id) return false;
            if (b.hallId !== formData.hallId) return false;
            if (b.status === BookingStatus.Cancelled) return false;
            
            const existingStart = new Date(b.startTime).getTime();
            const existingEnd = new Date(b.endTime).getTime();
            const newStart = formData.startTime.getTime();
            const newEnd = formData.endTime.getTime();
            
            return newStart < existingEnd && newEnd > existingStart;
        });

        if (overlap) {
            setConflictError(`Time slot conflicts with an existing booking by ${overlap.bookedBy} from ${new Date(overlap.startTime).toLocaleString()} to ${new Date(overlap.endTime).toLocaleString()}.`);
        } else {
            setConflictError(null);
        }
    }, [formData.hallId, formData.startTime, formData.endTime, allBookings, isEditing, bookingToEdit]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'hallId') {
            const hall = halls.find(h => h.id === value) || null;
            setSelectedHall(hall);
            setFormData(prev => ({ ...prev, hallId: value, selectedAmenities: [] }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleAmenityChange = (amenity: string, checked: boolean) => {
        setFormData(prev => {
            const newAmenities = new Set(prev.selectedAmenities);
            if (checked) {
                newAmenities.add(amenity);
            } else {
                newAmenities.delete(amenity);
            }
            return { ...prev, selectedAmenities: Array.from(newAmenities) };
        });
    };


    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'startTime' | 'endTime') => {
        const newDate = new Date(e.target.value);
        setFormData(prev => {
            const updatedData = { ...prev, [field]: newDate };
            // If start time is changed, and end time is now invalid, adjust end time.
            if (field === 'startTime' && updatedData.endTime <= newDate) {
                updatedData.endTime = new Date(newDate.getTime() + 60 * 60 * 1000); // Set to 1 hour after new start time
            }
            return updatedData;
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.hallId) {
            alert('Please select a hall.');
            return;
        }
        
        if (conflictError) {
            alert(conflictError);
            return;
        }

        onSubmit({
            ...formData,
            id: bookingToEdit?.id || `b-${Date.now()}`,
            status: bookingToEdit?.status || BookingStatus.Pending,
            companyId: activeCompanyId,
        });
    };

    const toDateTimeLocal = (date: Date) => {
        try {
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            return `${year}-${month}-${day}T${hours}:${minutes}`;
        } catch (e) {
            return '';
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
            <div className="relative text-center mb-8">
                <button onClick={onBack} className="absolute left-0 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ArrowLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                </button>
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{isEditing ? 'Edit Hall Booking' : 'Book a Hall'}</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="hallId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Hall</label>
                    <select id="hallId" name="hallId" value={formData.hallId} onChange={handleChange} required className="input-field">
                        <option value="">-- Select Hall --</option>
                        {halls.map(hall => (
                            <option key={hall.id} value={hall.id}>{hall.name} (Capacity: {hall.capacity})</option>
                        ))}
                    </select>
                </div>

                {selectedHall && selectedHall.amenities.length > 0 && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Amenities</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            {selectedHall.amenities.map(amenity => (
                                <div key={amenity} className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id={`amenity-${amenity}`}
                                        checked={formData.selectedAmenities.includes(amenity)}
                                        onChange={e => handleAmenityChange(amenity, e.target.checked)}
                                        className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                    />
                                    <label htmlFor={`amenity-${amenity}`} className="ml-2 block text-sm text-gray-900 dark:text-gray-300">{amenity}</label>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                <InputField label="Purpose of Booking" name="purpose" value={formData.purpose} onChange={handleChange} required />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Time</label>
                        <input type="datetime-local" id="startTime" value={toDateTimeLocal(formData.startTime)} onChange={e => handleDateChange(e, 'startTime')} required className="input-field" />
                    </div>
                     <div>
                        <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Time</label>
                        <input type="datetime-local" id="endTime" value={toDateTimeLocal(formData.endTime)} onChange={e => handleDateChange(e, 'endTime')} required className="input-field" />
                    </div>
                </div>
                
                {conflictError && (
                    <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg dark:bg-red-900/50 dark:text-red-300" role="alert">
                        <span className="font-medium">Heads up!</span> {conflictError}
                    </div>
                )}


                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Booked By (Name)" name="bookedBy" value={formData.bookedBy} onChange={handleChange} required />
                    <InputField label="Department" name="department" value={formData.department} onChange={handleChange} required />
                    <InputField label="Contact Mobile" name="contactMobile" value={formData.contactMobile} onChange={handleChange} required />
                    <InputField label="Email" name="bookedByEmail" type="email" value={formData.bookedByEmail} onChange={handleChange} required />
                </div>

                <div className="flex justify-end pt-4">
                    <button 
                        type="submit"
                        disabled={!!conflictError}
                        className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isEditing ? 'Update Booking' : 'Submit for Approval'}
                    </button>
                </div>
            </form>
             <style>{`.input-field { width: 100%; padding: 0.5rem 1rem; border-width: 1px; border-color: rgb(209 213 219); border-radius: 0.5rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); transition: all 0.2s; } .dark .input-field { border-color: rgb(75 85 99); background-color: rgb(55 65 81); }`}</style>
        </div>
    );
};

const InputField: React.FC<{label: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, required?: boolean}> = 
({label, name, value, onChange, type = 'text', required = false}) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}{required && ' *'}</label>
        <input id={name} name={name} type={type} value={value} onChange={onChange} required={required} className="input-field" />
    </div>
);


export default HallBooking;
