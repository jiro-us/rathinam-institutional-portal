import React, { useState } from 'react';
import type { View, PassRequest, Employee, EmployeePassWithDetails, Permission, Company } from '../types';
import { Module, PassRequestStatus } from '../types';
import PassRequestList from './PassRequestList';
import EmployeeGatePass from './EmployeeGatePass';
import { Tabs } from './common/Tabs';

interface GatePassPageProps {
  passRequests: PassRequest[];
  onUpdateRequestStatus: (requestId: string, newStatus: PassRequestStatus) => void;
  employees: Employee[];
  onGeneratePass: (passDetails: EmployeePassWithDetails) => void;
  onGenerateVisitorPassFromRequest: (request: PassRequest) => void;
  onNavigate: (view: View) => void;
  hasPermission: (module: Module, permission: Permission) => boolean;
  addNotification: (message: string, type: 'success' | 'error') => void;
  activeCompanyId: string;
  companies: Company[];
}

type ActiveTab = 'requests' | 'generate';

const GatePassPage: React.FC<GatePassPageProps> = (props) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('requests');
  
  const canCreateEmployeePass = props.hasPermission(Module.Employees, 'create');
  
  // Decide initial tab based on permissions
  React.useEffect(() => {
    if (activeTab === 'generate' && !canCreateEmployeePass) {
      setActiveTab('requests');
    }
  }, [canCreateEmployeePass, activeTab]);

  const TABS = [
    { id: 'requests', label: 'Pass Requests', count: props.passRequests.filter(r => r.status === PassRequestStatus.Pending).length },
    { id: 'generate', label: 'Generate Employee Pass', disabled: !canCreateEmployeePass }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div >
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Gate Pass Management</h2>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Review visitor pass requests and generate temporary passes for employees.</p>
          </div>
      </div>
      
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
        <Tabs tabs={TABS} activeTab={activeTab} onTabClick={(id) => setActiveTab(id as ActiveTab)} />

        <div className="mt-6">
            {activeTab === 'requests' && (
              <PassRequestList
                passRequests={props.passRequests}
                onUpdateRequestStatus={props.onUpdateRequestStatus}
                onGenerateVisitorPass={props.onGenerateVisitorPassFromRequest}
                hasPermission={props.hasPermission}
                addNotification={props.addNotification}
                companies={props.companies}
              />
            )}
            {activeTab === 'generate' && canCreateEmployeePass && (
              <EmployeeGatePass
                employees={props.employees}
                onGenerate={props.onGeneratePass}
                onBack={() => props.onNavigate('dashboard')}
                activeCompanyId={props.activeCompanyId}
              />
            )}
        </div>
      </div>
    </div>
  );
};

export default GatePassPage;
