import React, { useState, useMemo, useEffect } from 'react';
import type { Visitor, Employee, PassWithDetails, UnifiedEmployeePass, BookingWithDetails, FlightBooking, FoodToken, User, Permission } from '../types';
import { Module } from '../types';
import { UsersIcon, IdentificationIcon, TicketIcon, ClipboardDocumentListIcon, CalendarDaysIcon, AirplaneIcon, FoodTokenIcon, ArrowLeftIcon, DownloadIcon, PrinterIcon } from './icons';
import { Pagination } from './common/Pagination';
import YourReportsPage from './YourReportsPage';
import { BookingProvider } from '../contexts/BookingContext';
import { NotificationProvider } from '../contexts/NotificationContext';

interface ReportsProps {
    visitors: Visitor[];
    employees: Employee[];
    visitorPasses: PassWithDetails[];
    employeePasses: UnifiedEmployeePass[];
    hallBookings: BookingWithDetails[];
    flightBookings: FlightBooking[];
    foodTokens: FoodToken[];
    currentUser: User;
    hasPermission: (module: Module, permission: Permission) => boolean;
}

type ReportType = 'visitors' | 'employees' | 'visitorPasses' | 'employeePasses' | 'hallBookings' | 'flightBookings' | 'foodTokens';

const Reports: React.FC<ReportsProps> = ({ visitors, employees, visitorPasses, employeePasses, hallBookings, flightBookings, foodTokens, currentUser, hasPermission }) => {
    const [currentReport, setCurrentReport] = useState<ReportType | null>(null);
    
    const reportData = {
        visitors: { data: visitors, columns: visitorColumns, title: "Visitor Report", icon: UsersIcon, dateField: 'checkInTime', module: Module.Visitors },
        employees: { data: employees, columns: employeeColumns, title: "Employee Report", icon: IdentificationIcon, module: Module.Employees, dateField: undefined },
        visitorPasses: { data: visitorPasses, columns: visitorPassColumns, title: "Visitor Pass Report", icon: TicketIcon, dateField: 'pass.checkInTime', module: Module.Visitors },
        employeePasses: { data: employeePasses, columns: employeePassColumns, title: "Employee Pass Report", icon: ClipboardDocumentListIcon, dateField: 'startDate', module: Module.Employees },
        hallBookings: { data: hallBookings, columns: hallBookingColumns, title: "Hall Booking Report", icon: CalendarDaysIcon, dateField: 'booking.startTime', module: Module.HallBooking },
        flightBookings: { data: flightBookings, columns: flightBookingColumns, title: "Flight Booking Report", icon: AirplaneIcon, dateField: 'departureDate', module: Module.FlightBooking },
        foodTokens: { data: foodTokens, columns: foodTokenColumns, title: "Food Token Report", icon: FoodTokenIcon, dateField: 'issuedAt', module: Module.FoodToken },
    };
    
    const availableReports = useMemo(() => {
        return Object.entries(reportData).filter(([key, value]) => hasPermission(value.module, 'read'));
    }, [reportData, hasPermission]);


    if (currentReport) {
        if (currentReport === 'flightBookings') {
            return (
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center mb-6">
                        <button onClick={() => setCurrentReport(null)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 mr-4">
                            <ArrowLeftIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                        </button>
                    </div>
                    <NotificationProvider>
                        <BookingProvider>
                            <YourReportsPage navigate={() => {}} />
                        </BookingProvider>
                    </NotificationProvider>
                </div>
            );
        }
        const { data, columns, title, dateField } = reportData[currentReport];
        return <DetailedReportView 
            title={title}
            data={data}
            columns={columns}
            dateField={dateField}
            onBack={() => setCurrentReport(null)}
        />
    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Reports Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableReports.map(([key, value]) => (
                    <ReportCard 
                        key={key}
                        title={value.title}
                        count={value.data.length}
                        icon={value.icon}
                        onClick={() => setCurrentReport(key as ReportType)}
                    />
                ))}
            </div>
        </div>
    );
};

const ReportCard: React.FC<{ title: string; count: number; icon: React.FC<{className: string}>; onClick: () => void; }> = ({ title, count, icon: Icon, onClick }) => (
    <button onClick={onClick} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left w-full border-l-4 border-indigo-500">
        <div className="flex items-start justify-between">
            <div>
                <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{title}</p>
                <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mt-2">{count}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total Records</p>
            </div>
            <div className="p-3 bg-indigo-100 dark:bg-indigo-900/50 rounded-full">
                <Icon className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            </div>
        </div>
    </button>
);

const DetailedReportView: React.FC<{ title: string; data: any[]; columns: any[]; dateField?: string; onBack: () => void; }> = ({ title, data, columns, dateField, onBack }) => {
    return (
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <style>{`
          @media print {
            body * { visibility: hidden; }
            #printable-report, #printable-report * { visibility: visible; }
            #printable-report { position: absolute; left: 0; top: 0; width: 100%; padding: 1rem; color: black !important; }
            .no-print { display: none !important; }
            table { width: 100%; border-collapse: collapse; font-size: 10px; }
            th, td { border: 1px solid #ddd; padding: 4px; text-align: left; overflow-wrap: break-word; }
            th { background-color: #f2f2f2; }
            img { display: none; }
            h2, h3 { color: black !important; }
          }
        `}</style>
        <div id="printable-report">
            <div className="flex items-center mb-6 no-print">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 mr-4">
                  <ArrowLeftIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                </button>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{title}</h2>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6 hidden print:block">{title}</h2>
            <DataTable data={data} columns={columns} dateField={dateField} />
        </div>
      </div>
    );
};

const DataTable: React.FC<{ data: any[], columns: any[], dateField?: string }> = ({ data, columns, dateField }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ROWS_PER_PAGE = 20;

    const filteredData = useMemo(() => {
        return data.filter(item => {
            if (dateField) {
                const itemDate = new Date(getNestedValue(item, dateField, false));
                if (isNaN(itemDate.getTime())) return true; // Don't filter if date is invalid

                const start = startDate ? new Date(startDate) : null;
                const end = endDate ? new Date(endDate) : null;

                if (start) {
                    start.setHours(0, 0, 0, 0);
                    if (itemDate < start) return false;
                }
                if (end) {
                    end.setHours(23, 59, 59, 999);
                    if (itemDate > end) return false;
                }
            }
            const searchTermLower = searchTerm.toLowerCase();
            return columns.some(col => {
                const value = getNestedValue(item, col.accessor, false);
                return String(value).toLowerCase().includes(searchTermLower);
            });
        });
    }, [data, columns, searchTerm, startDate, endDate, dateField]);

    useEffect(() => { setCurrentPage(1); }, [searchTerm, startDate, endDate]);

    const paginatedData = useMemo(() => {
        const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
        return filteredData.slice(startIndex, startIndex + ROWS_PER_PAGE);
    }, [currentPage, filteredData]);

    const totalPages = Math.ceil(filteredData.length / ROWS_PER_PAGE);
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = Math.min(startIndex + ROWS_PER_PAGE, filteredData.length);

    const handleExportCSV = () => {
        const headers = columns.map(c => c.header);
        const rows = filteredData.map(item => 
            columns.map(col => `"${String(getNestedValue(item, col.accessor, false) || '').replace(/"/g, '""')}"`).join(',')
        );
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4 no-print">
                <input type="text" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700 lg:col-span-1"/>
                {dateField && <>
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700"/>
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700"/>
                </>}
            </div>
             <div className="flex justify-end gap-2 mb-4 no-print">
                <button onClick={handleExportCSV} className="flex items-center gap-2 text-sm px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition"><DownloadIcon className="w-4 h-4"/> Export CSV</button>
                <button onClick={() => window.print()} className="flex items-center gap-2 text-sm px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition"><PrinterIcon className="w-4 h-4"/> Print / PDF</button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700/50">
                        <tr>
                            {columns.map(col => <th key={col.accessor} scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{col.header}</th>)}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200 dark:bg-slate-800 dark:divide-slate-700">
                        {paginatedData.length > 0 ? paginatedData.map((item, index) => (
                            <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                {columns.map(col => (
                                    <td key={col.accessor} className="px-4 py-3 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">
                                        {col.cell ? col.cell(getNestedValue(item, col.accessor, false), item) : getNestedValue(item, col.accessor, true)}
                                    </td>
                                ))}
                            </tr>
                        )) : (
                            <tr><td colSpan={columns.length} className="text-center p-6 text-slate-500 dark:text-slate-400">No records found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 no-print">
                    <span className="text-sm text-slate-700 dark:text-slate-400">
                        Showing <span className="font-semibold text-slate-900 dark:text-white">{startIndex + 1}</span> to <span className="font-semibold text-slate-900 dark:text-white">{endIndex}</span> of <span className="font-semibold text-slate-900 dark:text-white">{filteredData.length}</span> Entries
                    </span>
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                </div>
            )}
        </div>
    );
};

// Helper to get nested values from objects, e.g., 'pass.passNumber'
const getNestedValue = (obj: any, path: string, formatAsLocaleString: boolean): any => {
    if (!path) return undefined;
    const value = path.split('.').reduce((acc, part) => acc && acc[part], obj);
    if (value instanceof Date && formatAsLocaleString) {
        return value.toLocaleString();
    }
    return value === undefined || value === null ? 'N/A' : value;
};

// Column Definitions
const visitorColumns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Company', accessor: 'company' },
    { header: 'Mobile', accessor: 'mobileNumber' },
    { header: 'To Meet', accessor: 'whomToMeet' },
    { header: 'Purpose', accessor: 'purpose' },
    { header: 'Check-in', accessor: 'checkInTime' },
    { header: 'Check-out', accessor: 'checkOutTime' },
];
const employeeColumns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Department', accessor: 'department' },
    { header: 'Mobile', accessor: 'mobileNumber' },
    { header: 'Licence No.', accessor: 'licenceNumber' },
    { header: 'Vehicle Plate', accessor: 'vehicleLicensePlate' },
];
const visitorPassColumns = [
    { header: 'Pass No.', accessor: 'pass.passNumber' },
    { header: 'Visitor', accessor: 'visitor.name' },
    { header: 'Company', accessor: 'visitor.company' },
    { header: 'Vehicle Plate', accessor: 'vehicle.licensePlate' },
    { header: 'Status', accessor: 'pass.status' },
    { header: 'Check-in', accessor: 'pass.checkInTime' },
    { header: 'Valid Until', accessor: 'pass.validUntil' },
];
const employeePassColumns = [
    { header: 'Pass No.', accessor: 'passNumber' },
    { header: 'Employee', accessor: 'employee.name' },
    { header: 'Department', accessor: 'employee.department' },
    { header: 'Vehicle Plate', accessor: 'vehicle.licensePlate' },
    { header: 'Pass Type', accessor: 'type' },
    { header: 'Status', accessor: 'status' },
    { header: 'Start Date', accessor: 'startDate' },
    { header: 'Expiry Date', accessor: 'expiryDate' },
];
const hallBookingColumns = [
    { header: 'Hall', accessor: 'hall.name' },
    { header: 'Purpose', accessor: 'booking.purpose' },
    { header: 'Booked By', accessor: 'booking.bookedBy' },
    { header: 'Contact', accessor: 'booking.contactMobile' },
    { header: 'Status', accessor: 'booking.status' },
    { header: 'Start Time', accessor: 'booking.startTime' },
    { header: 'End Time', accessor: 'booking.endTime' },
];
const flightBookingColumns = [
    { header: 'Booking ID', accessor: 'bookingId' },
    { header: 'Passenger', accessor: 'passengerName' },
    { header: 'From', accessor: 'fromCity' },
    { header: 'To', accessor: 'toCity' },
    { header: 'Departure', accessor: 'departureDate' },
    { header: 'Trip Type', accessor: 'tripType' },
    { header: 'Class', accessor: 'class' },
    { header: 'Status', accessor: 'status' },
];
const foodTokenColumns = [
    { header: 'Token ID', accessor: 'id' },
    { header: 'Meal Type', accessor: 'mealType' },
    { header: 'User Category', accessor: 'userCategory' },
    { header: 'Payment Type', accessor: 'paymentType' },
    { header: 'Price', accessor: 'price' },
    { header: 'Issued At', accessor: 'issuedAt' },
    { header: 'Issued By', accessor: 'issuedBy' },
    { header: 'Status', accessor: 'status' },
];

export default Reports;
