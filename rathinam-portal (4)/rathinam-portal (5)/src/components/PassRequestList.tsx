import React, { useState, useMemo } from 'react';
import type { PassRequest, Permission, Company } from '../types';
import { PassRequestStatus, VisitorPurpose, Module } from '../types';
import { WhatsAppIcon, QrCodeIcon } from './icons';
import { Tabs } from './common/Tabs';

interface PassRequestListProps {
  passRequests: PassRequest[];
  onUpdateRequestStatus: (requestId: string, newStatus: PassRequestStatus) => void;
  onGenerateVisitorPass: (request: PassRequest) => void;
  // FIX: The `hasPermission` function should return a boolean, not void.
  hasPermission: (module: Module, permission: Permission) => boolean;
  addNotification: (message: string, type: 'success' | 'error') => void;
  companies: Company[];
}

const PassRequestList: React.FC<PassRequestListProps> = ({ passRequests, onUpdateRequestStatus, onGenerateVisitorPass, hasPermission, addNotification, companies }) => {
  const [activeTab, setActiveTab] = useState<PassRequestStatus>(PassRequestStatus.Pending);
  
  const canUpdate = hasPermission(Module.Passes, 'update');

  const filteredRequests = useMemo(() =>
    passRequests.filter(req => req.status === activeTab).sort((a,b) => b.visitDate.getTime() - a.visitDate.getTime())
  , [passRequests, activeTab]);
  
  const handleStatusUpdate = (requestId: string, newStatus: PassRequestStatus) => {
    if (!canUpdate) {
        addNotification("Access Denied: You cannot update pass requests.", "error");
        return;
    }
    onUpdateRequestStatus(requestId, newStatus);
  };
  
  const TABS = [
      { id: PassRequestStatus.Pending, label: 'Pending', count: passRequests.filter(r => r.status === PassRequestStatus.Pending).length },
      { id: PassRequestStatus.Approved, label: 'Approved' },
      { id: PassRequestStatus.Rejected, label: 'Rejected' },
  ];
  
  const getCompany = (companyId: string) => companies.find(c => c.id === companyId);

  return (
    <div>
      <Tabs tabs={TABS} activeTab={activeTab} onTabClick={(id) => setActiveTab(id as PassRequestStatus)} />
      
      <div className="mt-6">
        {filteredRequests.length > 0 ? (
          <div className="space-y-4">
            {filteredRequests.map(request => (
              <RequestCard key={request.id} request={request} onUpdateRequestStatus={handleStatusUpdate} onGeneratePass={onGenerateVisitorPass} canUpdate={canUpdate} companyName={getCompany(request.companyId)?.name || 'N/A'} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
            <p className="text-slate-500 dark:text-slate-400">No {activeTab} requests.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const RequestCard: React.FC<{ request: PassRequest, onUpdateRequestStatus: (requestId: string, newStatus: PassRequestStatus) => void, onGeneratePass: (request: PassRequest) => void, canUpdate: boolean, companyName: string }> = ({ request, onUpdateRequestStatus, onGeneratePass, canUpdate, companyName }) => {
  
  const statusStyles = {
    [PassRequestStatus.Pending]: { border: 'border-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/10' },
    [PassRequestStatus.Approved]: { border: 'border-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/10' },
    [PassRequestStatus.Rejected]: { border: 'border-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/10' },
  };
  
  const handleShareWhatsApp = () => {
      const phoneNumber = request.visitorMobileNumber.replace(/\D/g, '');
      if (!phoneNumber) {
          alert('Visitor mobile number is not available to share.');
          return;
      }
      const message = encodeURIComponent(
          `Hello ${request.visitorName},\n\n` +
          `Your pass request to visit ${companyName} on ${request.visitDate.toLocaleDateString()} has been *APPROVED*.\n\n` +
          `Requested by: ${request.requesterName}\n\n` +
          `Please check in at the security desk upon arrival.`
      );
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
      window.open(whatsappUrl, 'noopener,noreferrer');
  };

  return (
    <div className={`p-4 rounded-lg border-l-4 ${statusStyles[request.status].border} ${statusStyles[request.status].bg}`}>
      <div className="flex flex-col md:flex-row md:justify-between">
        <div className="flex-1 mb-4 md:mb-0">
          <div className="flex items-center gap-3">
              <img src={request.visitorPhotoUrl || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(request.visitorName)}`} alt={request.visitorName} className="w-12 h-12 rounded-full object-cover" />
              <div>
                <p className="font-bold text-lg text-slate-800 dark:text-slate-100">{request.visitorName}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{request.visitorCompany}</p>
              </div>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Wants to visit for <span className="font-semibold">{request.purpose}</span> on <span className="font-semibold">{request.visitDate.toLocaleDateString()}</span>
          </p>
        </div>
        <div className="flex-1 text-sm md:pl-4">
          <InfoRow label="To Meet" value={request.requesterName} />
          <InfoRow label="Department" value={request.requesterContact} />
          <InfoRow label="Visitor Mobile" value={request.visitorMobileNumber} />
          <InfoRow label="Company" value={companyName} />
        </div>
        <div className="flex-shrink-0 flex items-center space-x-3 mt-4 md:mt-0 md:ml-6">
            {request.status === PassRequestStatus.Pending && canUpdate && (
              <>
                <button 
                    onClick={() => onUpdateRequestStatus(request.id, PassRequestStatus.Rejected)}
                    className="px-4 py-2 text-sm font-medium text-rose-700 bg-rose-100 dark:bg-rose-900/50 dark:text-rose-300 rounded-md hover:bg-rose-200 dark:hover:bg-rose-900 transition"
                >
                    Reject
                </button>
                 <button 
                    onClick={() => onUpdateRequestStatus(request.id, PassRequestStatus.Approved)}
                    className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-md hover:bg-emerald-700 transition"
                >
                    Approve
                </button>
              </>
            )}
            {request.status === PassRequestStatus.Approved && (
                <>
                    <button 
                        onClick={() => onGeneratePass(request)}
                        className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition flex items-center space-x-2"
                    >
                        <QrCodeIcon className="w-4 h-4" />
                        <span>Generate Pass</span>
                    </button>
                    <button 
                        onClick={handleShareWhatsApp}
                        className="px-4 py-2 text-sm font-medium text-white bg-green-500 rounded-md hover:bg-green-600 transition flex items-center space-x-2"
                    >
                        <WhatsAppIcon className="w-4 h-4" />
                        <span>Notify Visitor</span>
                    </button>
                </>
            )}
        </div>
      </div>
    </div>
  );
};

const InfoRow: React.FC<{label: string, value: string}> = ({label, value}) => (
    <div className="flex">
        <span className="w-24 font-semibold text-slate-600 dark:text-slate-400">{label}:</span>
        <span className="text-slate-800 dark:text-slate-200">{value}</span>
    </div>
)

export default PassRequestList;
