import React, { useState, useMemo, useEffect } from 'react';
import type { HelpdeskTicket, UserWithRole, Permission, TicketComment, User, TicketQuotation, QuotationMaterial, Company, SlaPolicy } from '../types';
import { Module, TicketStatus, TicketPriority, QuotationStatus } from '../types';
import { PlusIcon, LifebuoyIcon, PencilIcon, TrashIcon, ArrowLeftIcon } from './icons';
import { InputField } from './common/InputField';
import { Pagination } from './common/Pagination';

interface HelpdeskProps {
    tickets: HelpdeskTicket[];
    users: UserWithRole[];
    currentUser: UserWithRole;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
    onCreateTicket: () => void;
    onViewTicket: (ticketId: string) => void;
    onDeleteTicket: (ticketId: string) => void;
}

const Helpdesk: React.FC<HelpdeskProps> = ({ tickets, users, currentUser, hasPermission, addNotification, onCreateTicket, onViewTicket, onDeleteTicket }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ROWS_PER_PAGE = 15;

    const canCreate = hasPermission(Module.Helpdesk, 'create');
    const canUpdate = hasPermission(Module.Helpdesk, 'update');
    const canDelete = hasPermission(Module.Helpdesk, 'delete');

    const filteredTickets = useMemo(() => {
        return tickets
            .filter(ticket => {
                if (statusFilter !== 'all' && ticket.status !== statusFilter) {
                    return false;
                }
                if (priorityFilter !== 'all' && ticket.priority !== priorityFilter) {
                    return false;
                }

                const ticketDate = new Date(ticket.createdAt);
                const start = startDate ? new Date(startDate) : null;
                const end = endDate ? new Date(endDate) : null;

                if (start) {
                    start.setHours(0, 0, 0, 0);
                    if (ticketDate < start) return false;
                }
                if (end) {
                    end.setHours(23, 59, 59, 999);
                    if (ticketDate > end) return false;
                }

                const searchTermLower = searchTerm.toLowerCase();
                if (searchTermLower) {
                    const assigneeName = users.find(u => u.id === ticket.assigneeId)?.name || '';
                    return (
                        ticket.ticketNumber.toLowerCase().includes(searchTermLower) ||
                        ticket.title.toLowerCase().includes(searchTermLower) ||
                        ticket.submitterName.toLowerCase().includes(searchTermLower) ||
                        assigneeName.toLowerCase().includes(searchTermLower) ||
                        ticket.category.toLowerCase().includes(searchTermLower)
                    );
                }
                return true;
            })
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    }, [tickets, searchTerm, statusFilter, priorityFilter, users, startDate, endDate]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, priorityFilter, startDate, endDate]);

    const paginatedTickets = useMemo(() => {
        const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
        return filteredTickets.slice(startIndex, startIndex + ROWS_PER_PAGE);
    }, [currentPage, filteredTickets]);

    const totalPages = Math.ceil(filteredTickets.length / ROWS_PER_PAGE);
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = Math.min(startIndex + ROWS_PER_PAGE, filteredTickets.length);

    const handleDelete = (e: React.MouseEvent, ticketId: string) => {
        e.stopPropagation();
        onDeleteTicket(ticketId);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Helpdesk Management</h2>
                {canCreate && (
                    <button onClick={onCreateTicket} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700">
                        <PlusIcon className="w-5 h-5"/> New Ticket
                    </button>
                )}
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                    <input
                        type="text"
                        placeholder="Search by ID, subject, user..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700"
                    />
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700 capitalize"
                    >
                        <option value="all">All Statuses</option>
                        {Object.values(TicketStatus).map(s => <option key={s} value={s} className="capitalize">{s.replace(/_/g, ' ')}</option>)}
                    </select>
                    <select
                        value={priorityFilter}
                        onChange={e => setPriorityFilter(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700 capitalize"
                    >
                        <option value="all">All Priorities</option>
                        {Object.values(TicketPriority).map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                    </select>
                    <input
                        type="date"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700"
                        title="From Date"
                    />
                    <input
                        type="date"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-slate-700"
                        title="End Date"
                    />
                </div>
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                             <tr className="border-b dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Ticket ID</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Subject</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Submitter</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Status</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">SLA Status</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Assignee</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Last Updated</th>
                                <th className="p-3 font-semibold text-slate-600 dark:text-slate-300 text-right">Actions</th>
                            </tr>
                        </thead>
                         <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {paginatedTickets.map(ticket => (
                                <tr key={ticket.id} onClick={() => onViewTicket(ticket.id)} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                                    <td className="p-3 font-mono text-indigo-600 dark:text-indigo-400">{ticket.ticketNumber}</td>
                                    <td className="p-3 font-semibold">{ticket.title}</td>
                                    <td className="p-3">{ticket.submitterName}</td>
                                    <td className="p-3"><StatusBadge status={ticket.status} /></td>
                                    <td className="p-3"><SlaStatus dueDate={ticket.slaDueAt} status={ticket.status} /></td>
                                    <td className="p-3">{users.find(u => u.id === ticket.assigneeId)?.name || <span className="text-slate-400">Unassigned</span>}</td>
                                    <td className="p-3 text-sm text-slate-500 dark:text-slate-400">{new Date(ticket.updatedAt).toLocaleString()}</td>
                                    <td className="p-3 space-x-2 text-right">
                                        {canUpdate && <button onClick={(e) => { e.stopPropagation(); onViewTicket(ticket.id);}} className="p-2 text-slate-500 hover:text-indigo-600 inline-block"><PencilIcon className="w-5 h-5"/></button>}
                                        {canDelete && <button onClick={(e) => handleDelete(e, ticket.id)} className="p-2 text-slate-500 hover:text-red-600 inline-block"><TrashIcon className="w-5 h-5"/></button>}
                                    </td>
                                </tr>
                            ))}
                             {filteredTickets.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="text-center p-8 text-slate-500 dark:text-slate-400">
                                        <LifebuoyIcon className="w-12 h-12 mx-auto mb-2" />
                                        No tickets found for the selected filters.
                                    </td>
                                </tr>
                             )}
                        </tbody>
                    </table>
                </div>
                 {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4">
                        <span className="text-sm text-slate-700 dark:text-slate-400">
                            Showing <span className="font-semibold text-slate-900 dark:text-white">{startIndex + 1}</span> to <span className="font-semibold text-slate-900 dark:text-white">{endIndex}</span> of <span className="font-semibold text-slate-900 dark:text-white">{filteredTickets.length}</span> Entries
                        </span>
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

const StatusBadge: React.FC<{ status: TicketStatus }> = ({ status }) => {
    const styles = {
        [TicketStatus.Open]: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300',
        [TicketStatus.InProcess]: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
        [TicketStatus.WaitingForApproval]: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-300',
        [TicketStatus.WaitingForClientApproval]: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/50 dark:text-fuchsia-300',
        [TicketStatus.Hold]: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
        [TicketStatus.Solved]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
        [TicketStatus.Closed]: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
    };
    return <span className={`px-2 py-1 text-xs font-bold rounded-full capitalize ${styles[status]}`}>{status.replace(/_/g, ' ')}</span>;
};

const PriorityBadge: React.FC<{ priority: TicketPriority }> = ({ priority }) => {
    const styles = {
        [TicketPriority.Low]: 'text-slate-500',
        [TicketPriority.Medium]: 'text-amber-600',
        [TicketPriority.High]: 'text-rose-600',
    };
    return <span className={`font-semibold capitalize ${styles[priority]}`}>{priority}</span>;
};

const QuotationStatusBadge: React.FC<{ status: QuotationStatus }> = ({ status }) => {
    const styles: Record<QuotationStatus, string> = {
        [QuotationStatus.Draft]: 'bg-slate-100 text-slate-800',
        [QuotationStatus.PendingManagerApproval]: 'bg-violet-100 text-violet-800',
        [QuotationStatus.PendingRequesterApproval]: 'bg-orange-100 text-orange-800',
        [QuotationStatus.Approved]: 'bg-emerald-100 text-emerald-800',
        [QuotationStatus.Rejected]: 'bg-rose-100 text-rose-800',
    };
    return <span className={`px-2 py-1 text-xs font-medium rounded-full capitalize ${styles[status]}`}>{status.replace(/_/g, ' ')}</span>;
};

const useTimeRemaining = (dueDate: Date | undefined) => {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        if (!dueDate) return;
        const interval = setInterval(() => setNow(new Date()), 60000); // Update every minute
        return () => clearInterval(interval);
    }, [dueDate]);

    if (!dueDate) return { text: 'N/A', urgency: 'none' };
    
    const diff = dueDate.getTime() - now.getTime();
    const isOverdue = diff < 0;
    const absDiff = Math.abs(diff);

    const days = Math.floor(absDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((absDiff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((absDiff / 1000 / 60) % 60);

    let text = '';
    if (days > 0) text = `${days}d ${hours}h`;
    else if (hours > 0) text = `${hours}h ${minutes}m`;
    else text = `${minutes}m`;

    const oneDay = 1000 * 60 * 60 * 24;
    const urgency = isOverdue
        ? 'overdue'
        : diff < oneDay / 3 // Less than 8 hours
        ? 'urgent'
        : 'normal';

    return {
        text: isOverdue ? `Overdue by ${text}` : `Due in ${text}`,
        urgency,
    };
}

const SlaStatus: React.FC<{ dueDate: Date | undefined, status: TicketStatus }> = ({ dueDate, status }) => {
    const { text, urgency } = useTimeRemaining(dueDate);

    if (status === TicketStatus.Solved || status === TicketStatus.Closed) {
        return <span className="text-xs font-medium text-slate-400">Completed</span>
    }
    
    if (!dueDate) {
         return <span className="text-xs font-medium text-slate-400">N/A</span>
    }

    const styles = {
        overdue: 'text-red-600 dark:text-red-400',
        urgent: 'text-amber-600 dark:text-amber-400',
        normal: 'text-green-600 dark:text-green-400',
        none: 'text-slate-400'
    };

    return (
        <span className={`text-xs font-semibold ${styles[urgency]}`}>
            {text}
        </span>
    );
}


type TicketModalFormData = Omit<HelpdeskTicket, 'id' | 'ticketNumber' | 'createdAt' | 'updatedAt' | 'companyId' | 'submitterId' | 'submitterName'>;

interface HelpdeskTicketFormProps {
    ticket: HelpdeskTicket | null; 
    onSave: (t: HelpdeskTicket) => void; 
    onBack: () => void; 
    currentUser: UserWithRole; 
    agents: User[]; 
    canUpdate: boolean; 
    isManager: boolean; 
    users: UserWithRole[];
    activeCompanyId: string;
    categories: string[];
    companies: Company[];
    slaPolicies: SlaPolicy[];
}

export const HelpdeskTicketForm: React.FC<HelpdeskTicketFormProps> = 
({ ticket, onSave, onBack, currentUser, agents, canUpdate, isManager, users, activeCompanyId, categories, companies, slaPolicies }) => {
    const isNew = !ticket;
    const [formData, setFormData] = useState<TicketModalFormData>(() => ({
        title: ticket?.title || '',
        description: ticket?.description || '',
        status: ticket?.status || TicketStatus.Open,
        priority: ticket?.priority || TicketPriority.Medium,
        category: ticket?.category || categories[0] || 'General',
        assigneeId: ticket?.assigneeId,
        comments: ticket?.comments || [],
        rootCauseAnalysis: ticket?.rootCauseAnalysis,
        quotation: ticket?.quotation,
        submitterEmail: ticket?.submitterEmail || currentUser.email,
        submitterMobile: ticket?.submitterMobile || currentUser.mobileNumber,
        submitterCompany: ticket?.submitterCompany || (companies.find(c => c.id === activeCompanyId)?.name || ''),
        slaDueAt: ticket?.slaDueAt
    }));
    const [newComment, setNewComment] = useState('');

    const isTechnician = currentUser.id === ticket?.assigneeId;
    const isRequester = currentUser.id === ticket?.submitterId;
    const isLocked = ticket?.status === TicketStatus.Closed;

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleQuotationChange = (updatedQuotation: TicketQuotation) => {
        setFormData(prev => ({ ...prev, quotation: updatedQuotation }));
    };

    const handleUpdateAndSave = (updates: Partial<TicketModalFormData>) => {
        const now = new Date();
        const finalTicket: HelpdeskTicket = {
            id: ticket!.id,
            ticketNumber: ticket!.ticketNumber,
            ...formData,
            ...updates,
            updatedAt: now,
            createdAt: ticket!.createdAt,
            submitterId: ticket!.submitterId,
            submitterName: ticket!.submitterName,
            companyId: ticket!.companyId,
        };
        onSave(finalTicket);
    }
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const now = new Date();
        let slaDueAt = ticket?.slaDueAt;
        if (isNew) {
            const slaPolicy = slaPolicies.find(p => p.priority === formData.priority);
            if (slaPolicy) {
                slaDueAt = new Date(now.getTime() + slaPolicy.tatHours * 60 * 60 * 1000);
            }
        }

        const finalTicket: HelpdeskTicket = {
            id: ticket?.id || `t-${Date.now()}`,
            ticketNumber: ticket?.ticketNumber || `T${Date.now().toString().slice(-4)}`,
            ...formData,
            createdAt: ticket?.createdAt || now,
            updatedAt: now,
            submitterId: ticket?.submitterId || currentUser.id,
            submitterName: ticket?.submitterName || currentUser.name,
            companyId: ticket?.companyId || activeCompanyId,
            slaDueAt,
        };
        onSave(finalTicket);
    };

    const handleAddComment = () => {
        if (!newComment.trim() || !ticket || isLocked) return;
        const comment: TicketComment = {
            id: `comment-${Date.now()}`,
            authorId: currentUser.id,
            authorName: currentUser.name,
            timestamp: new Date(),
            text: newComment,
        };
        handleUpdateAndSave({ comments: [...formData.comments, comment], status: TicketStatus.InProcess });
        setNewComment('');
    };

    const handleCloseTicket = () => {
        if (!ticket || isLocked) return;
        handleUpdateAndSave({ status: TicketStatus.Closed });
    }
    
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
                    <ArrowLeftIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                </button>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                        {isNew ? 'Create New Ticket' : `Ticket #${ticket.ticketNumber}`}
                    </h2>
                    {!isNew && <p className="text-sm text-slate-500">{ticket.title}</p>}
                </div>
            </div>
            
             <form id="ticket-form" onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-6">
                {/* Main Content */}
                <div className="flex-grow space-y-6">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <InputField label="Subject" name="title" value={formData.title} onChange={handleFormChange} required disabled={!isNew || isLocked} />
                    </div>
                     <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <h3 className="font-semibold mb-2">Description</h3>
                        <InputField label="" name="description" as="textarea" value={formData.description} onChange={handleFormChange} required disabled={!isNew || isLocked} />
                    </div>

                    {!isNew && ticket && (
                        <>
                        {/* RCA Section */}
                        {ticket.assigneeId && (
                            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                                 <h3 className="font-semibold mb-2">Root Cause Analysis</h3>
                                 <InputField as="textarea" label="" name="rootCauseAnalysis" value={formData.rootCauseAnalysis || ''} onChange={handleFormChange} disabled={!isTechnician || isLocked} placeholder={isTechnician ? "Enter RCA here..." : "Awaiting technician's analysis."} />
                                 {isTechnician && !isLocked && <button type="button" onClick={() => handleUpdateAndSave({ rootCauseAnalysis: formData.rootCauseAnalysis })} className="mt-2 px-3 py-1 text-sm bg-slate-600 text-white rounded-md">Save RCA</button>}
                            </div>
                        )}
                        
                        {/* Quotation Section */}
                        {formData.rootCauseAnalysis && (canUpdate || formData.quotation) &&
                            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                                <QuotationSection 
                                    quotation={formData.quotation} 
                                    onQuotationChange={handleQuotationChange} 
                                    isHelpdeskUser={canUpdate}
                                    isManager={isManager}
                                    isRequester={isRequester}
                                    onUpdateAndSave={handleUpdateAndSave}
                                    ticket={ticket}
                                    isLocked={isLocked}
                                />
                            </div>
                        }
                        
                         {/* Comments Section */}
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                            <h3 className="font-semibold mb-4">Conversation History</h3>
                            <div className="space-y-4">
                                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                   {formData.comments.map(comment => (
                                       <div key={comment.id} className={`flex gap-3 ${comment.authorId === currentUser.id ? 'flex-row-reverse' : ''}`}>
                                           <img src={users.find(u=>u.id === comment.authorId)?.photoUrl || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(comment.authorName)}`} alt={comment.authorName} className="w-8 h-8 rounded-full flex-shrink-0" />
                                           <div className={`p-3 rounded-lg max-w-sm ${comment.authorId === currentUser.id ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'bg-slate-100 dark:bg-slate-700'}`}>
                                               <p className="text-sm">{comment.text}</p>
                                               <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 text-right">{comment.authorName} at {new Date(comment.timestamp).toLocaleTimeString()}</p>
                                           </div>
                                       </div>
                                   ))}
                                </div>
                                <div className="flex gap-2">
                                     <InputField label="" placeholder={isLocked ? "This ticket is closed." : "Type your comment..."} value={newComment} onChange={e => setNewComment(e.target.value)} disabled={isLocked} />
                                     <button type="button" onClick={handleAddComment} className="self-end px-4 py-2 bg-slate-600 text-white rounded-lg disabled:opacity-50" disabled={isLocked}>Send</button>
                                </div>
                            </div>
                        </div>
                        </>
                    )}
                </div>

                {/* Right Sidebar */}
                <div className="w-full md:w-80 flex-shrink-0 space-y-6">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <div className="space-y-4">
                            <InputField label="Status" name="status" as="select" value={formData.status} onChange={handleFormChange} disabled={!canUpdate || (isRequester && !isNew) || isLocked}>
                                {Object.values(TicketStatus).map(s => <option key={s} value={s} className="capitalize">{s.replace(/_/g, ' ')}</option>)}
                            </InputField>
                            <InputField label="Priority" name="priority" as="select" value={formData.priority} onChange={handleFormChange} disabled={!canUpdate || isLocked}>
                                {Object.values(TicketPriority).map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                            </InputField>
                            <InputField label="Category" name="category" as="select" value={formData.category} onChange={handleFormChange} disabled={!isNew || isLocked}>
                                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </InputField>
                            <InputField label="Assignee" name="assigneeId" as="select" value={formData.assigneeId || ''} onChange={handleFormChange} disabled={!canUpdate || isLocked}>
                                <option value="">Unassigned</option>
                                {agents.map(agent => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                            </InputField>

                             {!isNew && (
                                <div className="border-t dark:border-slate-700 pt-4">
                                    <h4 className="text-sm font-semibold mb-2">Details</h4>
                                    <div className="text-xs space-y-2 text-slate-600 dark:text-slate-400">
                                        <div className="flex justify-between"><span>Created:</span> <span className="font-medium text-slate-800 dark:text-slate-200">{new Date(ticket.createdAt).toLocaleString()}</span></div>
                                        <div className="flex justify-between"><span>Updated:</span> <span className="font-medium text-slate-800 dark:text-slate-200">{new Date(ticket.updatedAt).toLocaleString()}</span></div>
                                        <div className="flex justify-between items-center"><span>SLA:</span> <SlaStatus dueDate={ticket.slaDueAt} status={ticket.status} /></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                         <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2 text-sm">Submitter Information</h4>
                        <div className="grid grid-cols-1 gap-4">
                            <InputField label="Name" value={isNew ? currentUser.name : ticket!.submitterName} disabled onChange={() => {}} />
                            <InputField label="Company" value={formData.submitterCompany || ''} disabled onChange={() => {}} />
                            <InputField label="Email" value={formData.submitterEmail || ''} disabled onChange={() => {}} />
                            <InputField label="Mobile" value={formData.submitterMobile || ''} disabled onChange={() => {}} />
                        </div>
                    </div>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onBack} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-lg">Cancel</button>
                        {!isLocked && <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Save Ticket</button>}
                    </div>
                </div>
            </form>
        </div>
    );
};

const QuotationSection: React.FC<{
    quotation?: TicketQuotation,
    onQuotationChange: (q: TicketQuotation) => void,
    isHelpdeskUser: boolean,
    isManager: boolean,
    isRequester: boolean,
    onUpdateAndSave: (updates: Partial<TicketModalFormData>) => void,
    ticket: HelpdeskTicket,
    isLocked: boolean
}> = ({ quotation, onQuotationChange, isHelpdeskUser, isManager, isRequester, onUpdateAndSave, ticket, isLocked }) => {

    const [materials, setMaterials] = useState<QuotationMaterial[]>(quotation?.materials || []);
    const [scopeOfWork, setScopeOfWork] = useState(quotation?.scopeOfWork || '');
    const [laborCost, setLaborCost] = useState(quotation?.laborCost || 0);

    const isEditable = isHelpdeskUser && (!quotation || quotation.status === QuotationStatus.Draft) && !isLocked;

    const totalMaterialCost = useMemo(() => materials.reduce((acc, item) => acc + (item.quantity * item.cost), 0), [materials]);
    const totalEstimate = useMemo(() => totalMaterialCost + laborCost, [totalMaterialCost, laborCost]);

    const handleMaterialChange = (id: string, field: keyof Omit<QuotationMaterial, 'id'>, value: string | number) => {
        setMaterials(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m));
    };

    const addMaterial = () => setMaterials(prev => [...prev, { id: `mat-${Date.now()}`, item: '', quantity: 1, cost: 0 }]);
    const removeMaterial = (id: string) => setMaterials(prev => prev.filter(m => m.id !== id));

    const buildQuotation = (status: QuotationStatus): TicketQuotation => ({
        ...quotation,
        scopeOfWork,
        materials,
        laborCost,
        status,
    });
    
    const handleSubmitForManagerApproval = () => {
        onUpdateAndSave({ quotation: buildQuotation(QuotationStatus.PendingManagerApproval), status: TicketStatus.InProcess });
    };

    const handleManagerApproval = (approved: boolean) => {
        const newStatus = approved ? QuotationStatus.PendingRequesterApproval : QuotationStatus.Rejected;
        onUpdateAndSave({ quotation: buildQuotation(newStatus), status: TicketStatus.InProcess });
    };
    
    const handleRequesterApproval = (approved: boolean) => {
        const newStatus = approved ? QuotationStatus.Approved : QuotationStatus.Rejected;
        onUpdateAndSave({ quotation: buildQuotation(newStatus), status: approved ? TicketStatus.InProcess : TicketStatus.Solved });
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-start">
                <h3 className="font-semibold">Quotation / Scope of Work</h3>
                {quotation && <QuotationStatusBadge status={quotation.status} />}
            </div>

            <InputField as="textarea" label="Scope of Work" value={scopeOfWork} onChange={e => setScopeOfWork(e.target.value)} disabled={!isEditable} />
            
            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Materials</label>
                <div className="space-y-2">
                    {materials.map(mat => (
                        <div key={mat.id} className="grid grid-cols-12 gap-2 items-center">
                            <input value={mat.item} onChange={e => handleMaterialChange(mat.id, 'item', e.target.value)} placeholder="Item Name" disabled={!isEditable} className="col-span-6 w-full text-sm px-2 py-1 border rounded dark:bg-slate-800 dark:border-slate-600"/>
                            <input value={mat.quantity} onChange={e => handleMaterialChange(mat.id, 'quantity', parseInt(e.target.value) || 0)} type="number" placeholder="Qty" disabled={!isEditable} className="col-span-2 w-full text-sm px-2 py-1 border rounded dark:bg-slate-800 dark:border-slate-600"/>
                            <input value={mat.cost} onChange={e => handleMaterialChange(mat.id, 'cost', parseFloat(e.target.value) || 0)} type="number" placeholder="Cost" disabled={!isEditable} className="col-span-3 w-full text-sm px-2 py-1 border rounded dark:bg-slate-800 dark:border-slate-600"/>
                            {isEditable && <button type="button" onClick={() => removeMaterial(mat.id)} className="col-span-1 text-red-500 hover:text-red-700"><TrashIcon className="w-4 h-4"/></button>}
                        </div>
                    ))}
                </div>
                {isEditable && <button type="button" onClick={addMaterial} className="mt-2 text-sm text-indigo-600 dark:text-indigo-400 font-semibold">+ Add Material</button>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                 <InputField label="Labor Cost" type="number" value={laborCost} onChange={e => setLaborCost(parseFloat(e.target.value) || 0)} disabled={!isEditable} />
                 <div className="text-right">
                     <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Estimate</p>
                     <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">₹{totalEstimate.toFixed(2)}</p>
                 </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="pt-2 border-t dark:border-slate-600 flex justify-end gap-2">
                 {isEditable && !isLocked && <button type="button" onClick={handleSubmitForManagerApproval} className="px-4 py-2 bg-violet-600 text-white rounded-lg">Submit for Manager Approval</button>}
                 
                 {isManager && quotation?.status === QuotationStatus.PendingManagerApproval && !isLocked && (
                     <>
                        <button type="button" onClick={() => handleManagerApproval(false)} className="px-4 py-2 bg-rose-600 text-white rounded-lg">Reject</button>
                        <button type="button" onClick={() => handleManagerApproval(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-lg">Approve</button>
                     </>
                 )}

                 {isRequester && quotation?.status === QuotationStatus.PendingRequesterApproval && !isLocked && (
                      <>
                        <button type="button" onClick={() => handleRequesterApproval(false)} className="px-4 py-2 bg-rose-600 text-white rounded-lg">Reject Quotation</button>
                        <button type="button" onClick={() => handleRequesterApproval(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-lg">Approve Quotation</button>
                     </>
                 )}
            </div>
        </div>
    );
};


export default Helpdesk;
