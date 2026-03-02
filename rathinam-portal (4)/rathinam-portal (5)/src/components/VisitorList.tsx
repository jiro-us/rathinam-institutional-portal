import React, { useState, useMemo, useEffect } from 'react';
import type { Visitor, Permission, Company } from '../types';
import { VisitorPurpose, Module } from '../types';
import { PencilIcon, TrashIcon, DownloadIcon, PrinterIcon } from './icons';
import { Pagination } from './common/Pagination';

interface VisitorListProps {
    visitors: Visitor[];
    onUpdateVisitor: (visitor: Visitor) => void;
    onDeleteVisitor: (visitorId: string) => void;
    onShowPass: (visitorId: string) => void;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
    companies: Company[];
}

const VisitorList: React.FC<VisitorListProps> = ({ visitors, onUpdateVisitor, onDeleteVisitor, onShowPass, hasPermission, addNotification, companies }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ROWS_PER_PAGE = 15;

    const [editingVisitorId, setEditingVisitorId] = useState<string | null>(null);
    const [editFormData, setEditFormData] = useState<Visitor | null>(null);
    
    const canUpdate = hasPermission(Module.Visitors, 'update');
    const canDelete = hasPermission(Module.Visitors, 'delete');

    const visitorsWithCompanyName = useMemo(() => {
        return visitors.map(visitor => ({
            ...visitor,
            hostCompanyName: companies.find(c => c.id === visitor.companyId)?.name || 'N/A'
        }));
    }, [visitors, companies]);

    const filteredVisitors = useMemo(() => {
        return visitorsWithCompanyName.filter(visitor => {
            const checkInDate = visitor.checkInTime;
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;
            if (start) {
                start.setHours(0, 0, 0, 0);
                if (checkInDate < start) return false;
            }
            if (end) {
                end.setHours(23, 59, 59, 999);
                if (checkInDate > end) return false;
            }
            const searchTermLower = searchTerm.toLowerCase();
            return (
                visitor.name.toLowerCase().includes(searchTermLower) ||
                visitor.company.toLowerCase().includes(searchTermLower) ||
                visitor.hostCompanyName.toLowerCase().includes(searchTermLower) ||
                visitor.contact.includes(searchTerm) ||
                visitor.mobileNumber.includes(searchTerm) ||
                visitor.whomToMeet.toLowerCase().includes(searchTermLower) ||
                visitor.department.toLowerCase().includes(searchTermLower)
            );
        }).sort((a, b) => b.checkInTime.getTime() - a.checkInTime.getTime());
    }, [visitorsWithCompanyName, searchTerm, startDate, endDate]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, startDate, endDate]);

    // Pagination calculations
    const paginatedVisitors = useMemo(() => {
        const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
        return filteredVisitors.slice(startIndex, startIndex + ROWS_PER_PAGE);
    }, [currentPage, filteredVisitors]);

    const totalPages = Math.ceil(filteredVisitors.length / ROWS_PER_PAGE);
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = Math.min(startIndex + ROWS_PER_PAGE, filteredVisitors.length);

    
    const handleEditClick = (visitor: Visitor) => {
        if (!canUpdate) {
            addNotification("Access Denied: You cannot edit visitors.", 'error');
            return;
        }
        setEditingVisitorId(visitor.id);
        setEditFormData({ ...visitor });
    };

    const handleCancelClick = () => {
        setEditingVisitorId(null);
        setEditFormData(null);
    };

    const handleSaveClick = () => {
        if (!canUpdate) {
            addNotification("Access Denied: You cannot save visitor data.", 'error');
            return;
        }
        if (editFormData) {
            onUpdateVisitor(editFormData);
        }
        setEditingVisitorId(null);
        setEditFormData(null);
    };

    const handleDeleteClick = (visitorId: string) => {
        if (!canDelete) {
            addNotification("Access Denied: You cannot delete visitors.", 'error');
            return;
        }
        if (window.confirm('Are you sure you want to delete this visitor record? This will also remove their passes.')) {
            onDeleteVisitor(visitorId);
        }
    };


    const handleEditFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        if (editFormData) {
            setEditFormData({
                ...editFormData,
                [e.target.name]: e.target.value
            });
        }
    };
    
    const handleExportCSV = () => {
        const headers = ['Name', 'Contact', 'Mobile', 'Visitor Company', 'Host Company', 'Purpose', 'Whom to Meet', 'Department', 'CheckInTime', 'CheckOutTime'];
        const rows = filteredVisitors.map(v => 
            [v.name, v.contact, v.mobileNumber, v.company, v.hostCompanyName, v.purpose, v.whomToMeet, v.department, v.checkInTime.toISOString(), v.checkOutTime?.toISOString() || ''].map(field => `"${String(field).replace(/"/g, '""')}"`).join(',')
        );
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `visitor_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePrintPDF = () => {
        window.print();
    };

    const handleGenerateQRCode = async (visitor: Visitor) => {
        try {
            const passId = `PASS-${visitor.id.slice(-8).toUpperCase()}`;
            const params = new URLSearchParams({
                passId,
                name: visitor.name,
                vehicle: '',
                purpose: visitor.purpose
            });
            
            const qrUrl = `/api/visitor/qr/generate?${params}`;
            
            // Direct download
            const a = document.createElement('a');
            a.href = qrUrl;
            a.download = `VisitorPass-${passId}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            addNotification('QR Code generated and downloaded!', 'success');
        } catch (error) {
            addNotification('Error generating QR Code', 'error');
        }
    };

    return (
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <style>{`
          @media print {
            body * { visibility: hidden; }
            #printable-area, #printable-area * { visibility: visible; }
            #printable-area { position: absolute; left: 0; top: 0; width: 100%; padding: 1rem; color: black !important; }
            .no-print { display: none !important; }
            table { width: 100%; border-collapse: collapse; font-size: 10px; }
            th, td { border: 1px solid #ddd; padding: 4px; text-align: left; }
            th { background-color: #f2f2f2; }
            h2 { color: black !important; }
          }
        `}</style>
        <div id="printable-area">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Visitor Records</h2>
            <div className="flex items-center gap-2 no-print">
                <button onClick={handleExportCSV} className="flex items-center gap-2 text-sm px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition">
                    <DownloadIcon className="w-4 h-4"/> Export CSV
                </button>
                <button onClick={handlePrintPDF} className="flex items-center gap-2 text-sm px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition">
                    <PrinterIcon className="w-4 h-4"/> Print
                </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4 no-print">
             <input type="text" placeholder="Search by name, company..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700 lg:col-span-1"/>
             <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700"/>
             <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700"/>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Visitor Company</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Host Company</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Purpose</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">To Meet</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Check-in</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider no-print">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200 dark:bg-slate-800 dark:divide-slate-700">
                {paginatedVisitors.length > 0 ? paginatedVisitors.map(visitor => (
                    <React.Fragment key={visitor.id}>
                        {editingVisitorId === visitor.id && editFormData ? (
                            <EditableVisitorRow 
                                editFormData={editFormData}
                                onFormChange={handleEditFormChange}
                                onSave={handleSaveClick}
                                onCancel={handleCancelClick}
                            />
                        ) : (
                            <VisitorRow
                                visitor={visitor}
                                onEdit={() => handleEditClick(visitor)}
                                onDelete={() => handleDeleteClick(visitor.id)}
                                onShowPass={() => onShowPass(visitor.id)}
                                generateQRCode={handleGenerateQRCode}
                                canUpdate={canUpdate}
                                canDelete={canDelete}
                            />
                        )}
                    </React.Fragment>
                )) : (
                    <tr><td colSpan={7} className="text-center p-6 text-slate-500 dark:text-slate-400">No visitors found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 no-print">
                <span className="text-sm text-slate-700 dark:text-slate-400">
                    Showing <span className="font-semibold text-slate-900 dark:text-white">{startIndex + 1}</span> to <span className="font-semibold text-slate-900 dark:text-white">{endIndex}</span> of <span className="font-semibold text-slate-900 dark:text-white">{filteredVisitors.length}</span> Entries
                </span>
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                />
            </div>
        )}
      </div>
    );
};

const VisitorRow = ({ visitor, onEdit, onDelete, onShowPass, generateQRCode, canUpdate, canDelete }: { visitor: Visitor & { hostCompanyName: string }, onEdit: () => void, onDelete: () => void, onShowPass: () => void, generateQRCode: (visitor: Visitor) => void, canUpdate: boolean, canDelete: boolean }) => (
    <tr className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
        <td className="px-4 py-3 whitespace-nowrap"><div className="font-medium text-slate-900 dark:text-slate-100">{visitor.name}</div><div className="text-sm text-slate-500">{visitor.mobileNumber}</div></td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{visitor.company}</td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{visitor.hostCompanyName}</td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{visitor.purpose}</td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{visitor.whomToMeet}</td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{visitor.checkInTime.toLocaleString()}</td>
        <td className="px-4 py-3 space-x-1 no-print whitespace-nowrap text-right">
            <button onClick={onShowPass} className="px-3 py-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">View Pass</button>
            <button onClick={() => generateQRCode(visitor)} className="px-3 py-1 text-sm font-semibold text-green-600 dark:text-green-400 hover:underline">Download QR</button>
            {canUpdate && <button onClick={onEdit} className="p-2 text-slate-500 hover:text-indigo-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"><PencilIcon className="w-4 h-4"/></button>}
            {canDelete && <button onClick={onDelete} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"><TrashIcon className="w-4 h-4"/></button>}
        </td>
    </tr>
);

const EditableVisitorRow = ({ editFormData, onFormChange, onSave, onCancel }: { editFormData: Visitor, onFormChange: (e: any) => void, onSave: () => void, onCancel: () => void }) => (
    <tr className="bg-indigo-50 dark:bg-indigo-900/20">
        <td className="p-2" colSpan={7}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-2">
            <input type="text" name="name" value={editFormData.name} onChange={onFormChange} className="w-full bg-white dark:bg-slate-700 p-2 rounded border border-indigo-300"/>
            <input type="text" name="company" value={editFormData.company} onChange={onFormChange} className="w-full bg-white dark:bg-slate-700 p-2 rounded border border-indigo-300"/>
            <input type="text" name="mobileNumber" value={editFormData.mobileNumber} onChange={onFormChange} className="w-full bg-white dark:bg-slate-700 p-2 rounded border border-indigo-300"/>
            <select name="purpose" value={editFormData.purpose} onChange={onFormChange} className="w-full bg-white dark:bg-slate-700 p-2 rounded border border-indigo-300">
                {Object.values(VisitorPurpose).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <input type="text" name="whomToMeet" value={editFormData.whomToMeet} onChange={onFormChange} className="w-full bg-white dark:bg-slate-700 p-2 rounded border border-indigo-300"/>
            <input type="text" name="department" value={editFormData.department} onChange={onFormChange} className="w-full bg-white dark:bg-slate-700 p-2 rounded border border-indigo-300"/>
            <div className="col-span-full md:col-span-2 flex justify-end gap-2 items-center">
                <button onClick={onSave} className="px-3 py-1 text-sm bg-emerald-600 text-white rounded hover:bg-emerald-700">Save</button>
                <button onClick={onCancel} className="px-3 py-1 text-sm bg-slate-200 dark:bg-slate-600 rounded hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
            </div>
          </div>
        </td>
    </tr>
);


export default VisitorList;
