import React from 'react';
import type { Workflow, Permission } from '../types';
import { Module, WorkflowTriggerType } from '../types';
import { PlusIcon, PencilIcon, TrashIcon, WorkflowIcon } from './icons';

interface WorkflowManagementProps {
    workflows: Workflow[];
    onUpdateWorkflows: (workflows: Workflow[]) => void;
    onEditWorkflow: (workflowId: string) => void;
    onCreateWorkflow: () => void;
    hasPermission: (module: Module, permission: Permission) => boolean;
    addNotification: (message: string, type: 'success' | 'error') => void;
}

const triggerLabels: Record<WorkflowTriggerType, string> = {
    [WorkflowTriggerType.NewHallBooking]: 'New Hall Booking',
    [WorkflowTriggerType.NewPassRequest]: 'New Pass Request',
};

const WorkflowManagement: React.FC<WorkflowManagementProps> = ({ workflows, onUpdateWorkflows, onEditWorkflow, onCreateWorkflow, hasPermission, addNotification }) => {
    const canCreate = hasPermission(Module.WorkflowManagement, 'create');
    const canUpdate = hasPermission(Module.WorkflowManagement, 'update');
    const canDelete = hasPermission(Module.WorkflowManagement, 'delete');

    const handleDelete = (workflowId: string) => {
        if (!canDelete) return addNotification("Access Denied: You cannot delete workflows.", "error");
        if (window.confirm("Are you sure you want to delete this workflow?")) {
            onUpdateWorkflows(workflows.filter(w => w.id !== workflowId));
            addNotification("Workflow deleted.", "success");
        }
    };
    
    const handleToggleEnabled = (workflow: Workflow) => {
        if (!canUpdate) return addNotification("Access Denied: You cannot update workflows.", "error");
        onUpdateWorkflows(workflows.map(w => w.id === workflow.id ? { ...w, isEnabled: !w.isEnabled } : w));
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Workflow Automation</h2>
                    <p className="mt-1 text-slate-500 dark:text-slate-400">Automate approvals and other actions based on triggers.</p>
                </div>
                {canCreate && (
                    <button onClick={onCreateWorkflow} className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition">
                        <PlusIcon className="w-5 h-5"/> Create Workflow
                    </button>
                )}
            </div>
            
            <div className="space-y-4">
                {workflows.length > 0 ? workflows.map(workflow => (
                    <WorkflowCard 
                        key={workflow.id} 
                        workflow={workflow} 
                        onEdit={() => onEditWorkflow(workflow.id)} 
                        onDelete={() => handleDelete(workflow.id)}
                        onToggleEnabled={() => handleToggleEnabled(workflow)}
                    />
                )) : (
                    <div className="text-center py-10 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
                        <WorkflowIcon className="w-12 h-12 mx-auto text-slate-400"/>
                        <h3 className="mt-2 text-lg font-medium text-slate-900 dark:text-slate-200">No workflows yet</h3>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Get started by creating a new automation workflow.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const WorkflowCard: React.FC<{ workflow: Workflow, onEdit: () => void, onDelete: () => void, onToggleEnabled: () => void }> = ({ workflow, onEdit, onDelete, onToggleEnabled }) => (
    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border dark:border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="flex-1">
            <p className="font-bold text-slate-800 dark:text-slate-100">{workflow.name}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
                <span className="font-semibold">Trigger:</span> {triggerLabels[workflow.trigger]}
            </p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-center">
            <ToggleSwitch checked={workflow.isEnabled} onChange={onToggleEnabled} />
            <button onClick={onEdit} className="p-2 text-slate-500 hover:text-indigo-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700" title="Edit Workflow"><PencilIcon className="w-4 h-4"/></button>
            <button onClick={onDelete} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700" title="Delete Workflow"><TrashIcon className="w-4 h-4"/></button>
        </div>
    </div>
);

const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void; }> = ({ checked, onChange }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800 ${checked ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-600'}`}
    >
        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
);

export default WorkflowManagement;
