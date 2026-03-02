import React, { useState, useMemo, useEffect } from 'react';
import type { BookingWithDetails, Permission, Booking, Company } from '../types';
import { BookingStatus, Module } from '../types';
import { ArrowLeftIcon, ArrowRightIcon, CalendarDaysIcon, ViewListIcon, PencilIcon, TrashIcon } from './icons';
import { Pagination } from './common/Pagination';

interface HallBookingListProps {
    bookings: BookingWithDetails[];
    onUpdateBookingStatus: (bookingId: string, newStatus: BookingStatus) => void;
    onEditBooking: (booking: Booking) => void;
    onDeleteBooking: (bookingId: string) => void;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
    companies: Company[];
}

const HallBookingList: React.FC<HallBookingListProps> = ({ bookings, onUpdateBookingStatus, onEditBooking, onDeleteBooking, hasPermission, addNotification, companies }) => {
    const canUpdate = hasPermission(Module.HallBooking, 'update');
    const canDelete = hasPermission(Module.HallBooking, 'delete');
    
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ROWS_PER_PAGE = 10;
    
    const handleStatusUpdate = (bookingId: string, newStatus: BookingStatus) => {
        if (!canUpdate) {
            addNotification("Access Denied: You cannot update booking status.", "error");
            return;
        }
        onUpdateBookingStatus(bookingId, newStatus);
    };
    
    const bookingsWithCompanyName = useMemo(() => {
        return bookings.map(item => ({
            ...item,
            companyName: companies.find(c => c.id === item.booking.companyId)?.name || 'N/A'
        }));
    }, [bookings, companies]);

    const filteredBookings = useMemo(() => {
        return bookingsWithCompanyName.filter(({ booking, hall, companyName }) => {
            const bookingDate = new Date(booking.startTime);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;

            if (start) {
                start.setHours(0, 0, 0, 0);
                if (bookingDate < start) return false;
            }
            if (end) {
                end.setHours(23, 59, 59, 999);
                if (bookingDate > end) return false;
            }

            const searchTermLower = searchTerm.toLowerCase();
            return (
                hall.name.toLowerCase().includes(searchTermLower) ||
                booking.purpose.toLowerCase().includes(searchTermLower) ||
                booking.bookedBy.toLowerCase().includes(searchTermLower) ||
                booking.department.toLowerCase().includes(searchTermLower) ||
                companyName.toLowerCase().includes(searchTermLower)
            );
        }).sort((a, b) => new Date(b.booking.startTime).getTime() - new Date(a.booking.startTime).getTime());
    }, [bookingsWithCompanyName, searchTerm, startDate, endDate]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, startDate, endDate]);

    const paginatedBookings = useMemo(() => {
        const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
        return filteredBookings.slice(startIndex, startIndex + ROWS_PER_PAGE);
    }, [currentPage, filteredBookings]);

    const totalPages = Math.ceil(filteredBookings.length / ROWS_PER_PAGE);
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = Math.min(startIndex + ROWS_PER_PAGE, filteredBookings.length);


    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-6">
                 <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Hall Bookings</h2>
                 <div className="flex items-center space-x-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    <ToggleButton active={viewMode === 'list'} onClick={() => setViewMode('list')} icon={ViewListIcon} label="List" />
                    <ToggleButton active={viewMode === 'calendar'} onClick={() => setViewMode('calendar')} icon={CalendarDaysIcon} label="Calendar" />
                 </div>
            </div>

            {viewMode === 'list' ? (
                <div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <input type="text" placeholder="Search by hall, purpose, user..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-gray-700 md:col-span-2"/>
                        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-gray-700"/>
                        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-gray-700"/>
                    </div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                                    <th className="p-3 font-semibold text-gray-600 dark:text-gray-300">Hall</th>
                                    <th className="p-3 font-semibold text-gray-600 dark:text-gray-300">Company</th>
                                    <th className="p-3 font-semibold text-gray-600 dark:text-gray-300">Purpose</th>
                                    <th className="p-3 font-semibold text-gray-600 dark:text-gray-300">Booked By</th>
                                    <th className="p-3 font-semibold text-gray-600 dark:text-gray-300">Timings</th>
                                    <th className="p-3 font-semibold text-gray-600 dark:text-gray-300">Status</th>
                                    <th className="p-3 font-semibold text-gray-600 dark:text-gray-300 text-right pr-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedBookings.length > 0 ? paginatedBookings.map(({ booking, hall, companyName }) => (
                                    <tr key={booking.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="p-3 font-semibold">{hall.name}</td>
                                        <td className="p-3 text-sm text-gray-600 dark:text-gray-400">{companyName}</td>
                                        <td className="p-3">{booking.purpose}</td>
                                        <td className="p-3">
                                            <div className="font-medium">{booking.bookedBy}</div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">{booking.department}</div>
                                        </td>
                                        <td className="p-3 text-sm text-gray-600 dark:text-gray-400">
                                            {new Date(booking.startTime).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} - 
                                            {new Date(booking.endTime).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="p-3"><StatusBadge status={booking.status} /></td>
                                        <td className="p-3 whitespace-nowrap pr-4">
                                            <div className="flex items-center justify-end gap-1 md:gap-2">
                                                {booking.status === BookingStatus.Pending && canUpdate && (
                                                    <>
                                                        <button onClick={() => handleStatusUpdate(booking.id, BookingStatus.Cancelled)} className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200 dark:bg-red-900/50 dark:text-red-300 dark:hover:bg-red-900">Cancel</button>
                                                        <button onClick={() => handleStatusUpdate(booking.id, BookingStatus.Confirmed)} className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 dark:bg-green-900/50 dark:text-green-300 dark:hover:bg-green-900">Confirm</button>
                                                    </>
                                                )}
                                                {canUpdate && <button onClick={() => onEditBooking(booking)} className="p-1.5 text-gray-500 hover:text-indigo-600 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="Edit Booking"><PencilIcon className="w-4 h-4" /></button>}
                                                {canDelete && <button onClick={() => onDeleteBooking(booking.id)} className="p-1.5 text-gray-500 hover:text-red-600 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="Delete Booking"><TrashIcon className="w-4 h-4" /></button>}
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan={7} className="text-center p-6 text-gray-500 dark:text-gray-400">No bookings found for the selected filters.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between mt-4">
                            <span className="text-sm text-gray-700 dark:text-gray-400">
                                Showing <span className="font-semibold text-gray-900 dark:text-white">{startIndex + 1}</span> to <span className="font-semibold text-gray-900 dark:text-white">{endIndex}</span> of <span className="font-semibold text-gray-900 dark:text-white">{filteredBookings.length}</span> Entries
                            </span>
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setCurrentPage}
                            />
                        </div>
                    )}
                </div>
            ) : (
                <CalendarView bookings={filteredBookings} currentMonth={currentMonth} setCurrentMonth={setCurrentMonth} />
            )}
        </div>
    );
};

const ToggleButton: React.FC<{active: boolean, onClick: () => void, icon: React.FC<{className?: string}>, label: string}> = ({ active, onClick, icon: Icon, label }) => (
    <button
        onClick={onClick}
        className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
            active 
                ? 'bg-white dark:bg-gray-800 shadow text-indigo-600 dark:text-indigo-400'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
        }`}
    >
        <Icon className="w-5 h-5" />
        <span>{label}</span>
    </button>
);

const StatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
     const statusColor = {
        [BookingStatus.Pending]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        [BookingStatus.Confirmed]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        [BookingStatus.Cancelled]: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
        [BookingStatus.Finished]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    };
    return (
        <span className={`px-3 py-1 text-xs font-bold rounded-full capitalize ${statusColor[status]}`}>{status}</span>
    );
};

const CalendarView: React.FC<{ bookings: BookingWithDetails[], currentMonth: Date, setCurrentMonth: (date: Date) => void }> = ({ bookings, currentMonth, setCurrentMonth }) => {
    
    const [selectedBooking, setSelectedBooking] = useState<BookingWithDetails | null>(null);

    const statusColor = {
        [BookingStatus.Pending]: 'bg-yellow-500 hover:bg-yellow-600 border-yellow-600',
        [BookingStatus.Confirmed]: 'bg-green-500 hover:bg-green-600 border-green-600',
        [BookingStatus.Cancelled]: 'bg-red-500 hover:bg-red-600 border-red-600',
        [BookingStatus.Finished]: 'bg-blue-500 hover:bg-blue-600 border-blue-600',
    };

    const handlePrevMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    };

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const blanks = Array(firstDay).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const getBookingsForDay = (day: number) => {
        return bookings.filter(b => {
            const bookingDate = new Date(b.booking.startTime);
            return bookingDate.getFullYear() === year && bookingDate.getMonth() === month && bookingDate.getDate() === day;
        }).sort((a,b) => a.booking.startTime.getTime() - b.booking.startTime.getTime());
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><ArrowLeftIcon className="w-5 h-5"/></button>
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                    {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h3>
                <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><ArrowRightIcon className="w-5 h-5"/></button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 border-b dark:border-gray-700 pb-2 mb-1">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} className="py-1">{day}</div>)}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {blanks.map((_, i) => <div key={`blank-${i}`} className="border-r border-b dark:border-gray-700 h-28"></div>)}
                {days.map(day => {
                    const isToday = new Date().getFullYear() === year && new Date().getMonth() === month && new Date().getDate() === day;
                    return (
                         <div key={day} className="relative border-r border-b dark:border-gray-700 h-32 p-1 overflow-y-auto text-sm">
                            <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs ${isToday ? 'bg-indigo-600 text-white font-bold' : ''}`}>{day}</span>
                            <div className="mt-1 space-y-1">
                                {getBookingsForDay(day).map(item => (
                                    <div 
                                      key={item.booking.id} 
                                      onClick={() => setSelectedBooking(item)}
                                      title={`${item.booking.purpose} - ${item.hall.name} (${new Date(item.booking.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})})`} 
                                      className={`p-1 rounded text-white text-xs truncate border-l-2 cursor-pointer ${statusColor[item.booking.status]}`}>
                                        {item.booking.purpose}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
            {selectedBooking && <BookingDetailModal bookingDetails={selectedBooking} onClose={() => setSelectedBooking(null)} />}
        </div>
    );
}

const BookingDetailModal: React.FC<{ bookingDetails: BookingWithDetails, onClose: () => void }> = ({ bookingDetails, onClose }) => {
    const { booking, hall } = bookingDetails;
    const statusColor = {
        [BookingStatus.Pending]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        [BookingStatus.Confirmed]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        [BookingStatus.Cancelled]: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
        [BookingStatus.Finished]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{booking.purpose}</h3>
                        <p className="text-gray-600 dark:text-gray-400">{hall.name}</p>
                    </div>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full capitalize ${statusColor[booking.status]}`}>{booking.status}</span>
                </div>
                <div className="mt-4 border-t dark:border-gray-700 pt-4 space-y-3 text-sm">
                    <InfoRow label="Time" value={`${new Date(booking.startTime).toLocaleString()} to ${new Date(booking.endTime).toLocaleString()}`} />
                    <InfoRow label="Booked By" value={`${booking.bookedBy} (${booking.department})`} />
                    <InfoRow label="Contact" value={booking.contactMobile} />
                    {booking.selectedAmenities.length > 0 && (
                        <InfoRow label="Requested Amenities" value={booking.selectedAmenities.join(', ')} />
                    )}
                </div>
                <div className="flex justify-end mt-6">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg">Close</button>
                </div>
            </div>
        </div>
    );
};

const InfoRow: React.FC<{ label: string; value: string; }> = ({ label, value }) => (
    <div className="flex">
        <p className="font-semibold text-gray-600 dark:text-gray-400 w-1/3">{label}:</p>
        <p className="text-gray-800 dark:text-gray-200 w-2/3">{value}</p>
    </div>
);


export default HallBookingList;
