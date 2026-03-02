import React, { useState, useMemo } from 'react';
import type { Workflow, WorkflowStep, ActionStep, ConditionStep, WorkflowCondition } from '../types';
import { WorkflowTriggerType, WorkflowStepType, WorkflowActionType, WorkflowConditionOperator } from '../types';
import { ArrowLeftIcon, PlusIcon, PencilIcon, TrashIcon, BranchIcon } from './icons';
import { Modal } from './common/Modal';
import { InputField } from './common/InputField';

interface WorkflowBuilderProps {
    workflow?: Workflow;
    onSave: (workflow: Workflow) => void;
    onBack: () => void;
    activeCompanyId: string;
    addNotification: (message: string, type: 'success' | 'error') => void;
}

const triggerOptions = {
    [WorkflowTriggerType.NewHallBooking]: {
        label: 'New Hall Booking',
        fields: ['purpose', 'department', 'bookedBy'],
    },
    [WorkflowTriggerType.NewPassRequest]: {
        label: 'New Pass Request',
        fields: ['purpose', 'visitorCompany', 'requesterName'],
    }
};

const actionOptions = {
    [WorkflowActionType.AutoApprove]: 'Auto-Approve',
    [WorkflowActionType.AutoReject]: 'Auto-Reject',
};

const NEW_WORKFLOW_TEMPLATE: Omit<Workflow, 'id' | 'companyId'> = {
    name: 'New Workflow',
    trigger: WorkflowTriggerType.NewHallBooking,
    steps: [],
    isEnabled: true,
};

const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({ workflow, onSave, onBack, activeCompanyId, addNotification }) => {
    const [localWorkflow, setLocalWorkflow] = useState<Omit<Workflow, 'id' | 'companyId'>>(() => 
        workflow ? { ...workflow } : NEW_WORKFLOW_TEMPLATE
    );

    const handleSave = () => {
        if (!localWorkflow.name.trim()) {
            addNotification("Workflow name cannot be empty.", "error");
            return;
        }
        onSave({ ...localWorkflow, id: workflow?.id || '', companyId: workflow?.companyId || activeCompanyId });
    };

    const updateStep = (path: string, newStep: WorkflowStep | null) => {
        const pathParts = path.split('.').filter(p => p !== 'root');
        
        setLocalWorkflow(prev => {
            const newWorkflow = JSON.parse(JSON.stringify(prev));
            let currentLevel = newWorkflow.steps;
            
            for (let i = 0; i < pathParts.length - 1; i++) {
                const [key, indexStr] = pathParts[i].split('-');
                const index = parseInt(indexStr);
                if (key === 'steps') {
                    currentLevel = currentLevel[index];
                } else if (key === 'yesSteps' || key === 'noSteps') {
                    currentLevel = currentLevel[key];
                }
            }

            const [lastKey, lastIndexStr] = pathParts[pathParts.length - 1].split('-');
            const lastIndex = parseInt(lastIndexStr);

            if (newStep) { // Add or update
                 currentLevel.splice(lastIndex, 0, newStep);
            } else { // Delete
                 currentLevel.splice(lastIndex, 1);
            }
            
            return newWorkflow;
        });
    };
    
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ArrowLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                </button>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Workflow Builder</h2>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg space-y-4">
                <InputField label="Workflow Name" value={localWorkflow.name} onChange={e => setLocalWorkflow(w => ({ ...w, name: e.target.value }))} />
                <InputField label="Trigger" as="select" value={localWorkflow.trigger} onChange={e => setLocalWorkflow(w => ({ ...w, trigger: e.target.value as WorkflowTriggerType, steps: [] }))}>
                    {Object.entries(triggerOptions).map(([key, value]) => (
                        <option key={key} value={key}>{value.label}</option>
                    ))}
                </InputField>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                 <h3 className="font-bold text-lg mb-4">Workflow Steps</h3>
                 <div className="space-y-2">
                     <StepRenderer path="root" steps={localWorkflow.steps} onUpdate={updateStep} trigger={localWorkflow.trigger} />
                 </div>
            </div>

            <div className="flex justify-end">
                <button onClick={handleSave} className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700">
                    Save Workflow
                </button>
            </div>
        </div>
    );
};


interface StepRendererProps {
    steps: WorkflowStep[];
    path: string;
    onUpdate: (path: string, newStep: WorkflowStep | null) => void;
    trigger: WorkflowTriggerType;
}

const StepRenderer: React.FC<StepRendererProps> = ({ steps, path, onUpdate, trigger }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalIndex, setModalIndex] = useState(0);

    const openModal = (index: number) => {
        setModalIndex(index);
        setIsModalOpen(true);
    };

    const handleAddStep = (step: WorkflowStep) => {
        onUpdate(`${path}.steps-${modalIndex}`, step);
        setIsModalOpen(false);
    };
    
    return (
        <div className="relative">
             {steps.map((step, index) => (
                <div key={step.id}>
                    <AddStepButton onClick={() => openModal(index)} />
                    {step.type === WorkflowStepType.Action ? (
                        <ActionNode step={step as ActionStep} onDelete={() => onUpdate(`${path}.steps-${index}`, null)} />
                    ) : (
                        <ConditionNode step={step as ConditionStep} path={`${path}.steps-${index}`} onUpdate={onUpdate} trigger={trigger} />
                    )}
                </div>
            ))}
            <AddStepButton onClick={() => openModal(steps.length)} />

            {isModalOpen && (
                <AddStepModal 
                    onClose={() => setIsModalOpen(false)} 
                    onAddStep={handleAddStep}
                    trigger={trigger}
                />
            )}
        </div>
    );
};

const AddStepButton: React.FC<{onClick: () => void}> = ({ onClick }) => (
    <div className="h-8 flex items-center justify-center">
        <div className="w-px h-full bg-gray-300 dark:bg-gray-600"></div>
        <button onClick={onClick} className="absolute z-10 p-1 bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 rounded-full border-2 border-indigo-200 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-900 transition">
            <PlusIcon className="w-5 h-5" />
        </button>
    </div>
);


const ActionNode: React.FC<{ step: ActionStep, onDelete: () => void }> = ({ step, onDelete }) => (
    <div className="flex items-center justify-center">
        <div className="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 p-3 rounded-lg border border-indigo-200 dark:border-indigo-700 flex items-center gap-4">
            <span className="font-semibold">{actionOptions[step.actionType]}</span>
            <button onClick={onDelete} className="p-1 text-gray-500 hover:text-red-500 rounded-full"><TrashIcon className="w-4 h-4"/></button>
        </div>
    </div>
);

const ConditionNode: React.FC<{step: ConditionStep, path: string, onUpdate: StepRendererProps['onUpdate'], trigger: WorkflowTriggerType}> = ({ step, path, onUpdate, trigger }) => (
    <div className="bg-gray-100 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
                <BranchIcon className="w-5 h-5 text-amber-600 dark:text-amber-400"/>
                <span className="font-bold">IF Condition</span>
            </div>
            <button onClick={() => onUpdate(path, null)} className="p-1 text-gray-500 hover:text-red-500 rounded-full"><TrashIcon className="w-4 h-4"/></button>
        </div>
        <div className="text-sm pl-4 mb-4">
            {step.conditions.map((c, i) => <p key={i}><span className="font-mono bg-gray-200 dark:bg-gray-800 px-1 rounded">{c.field}</span> {c.operator} <span className="font-mono bg-gray-200 dark:bg-gray-800 px-1 rounded">{c.value}</span></p>)}
        </div>
        <div className="flex gap-4">
            <div className="flex-1 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-2 rounded">
                <p className="text-sm font-bold text-green-700 dark:text-green-300 mb-2">YES</p>
                <StepRenderer path={`${path}.yesSteps`} steps={step.yesSteps} onUpdate={onUpdate} trigger={trigger} />
            </div>
            <div className="flex-1 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-2 rounded">
                <p className="text-sm font-bold text-red-700 dark:text-red-300 mb-2">NO</p>
                <StepRenderer path={`${path}.noSteps`} steps={step.noSteps} onUpdate={onUpdate} trigger={trigger} />
            </div>
        </div>
    </div>
);

const AddStepModal: React.FC<{onClose: () => void, onAddStep: (step: WorkflowStep) => void, trigger: WorkflowTriggerType}> = ({ onClose, onAddStep, trigger }) => {
    const [stepType, setStepType] = useState<WorkflowStepType | null>(null);
    const [actionType, setActionType] = useState<WorkflowActionType>(WorkflowActionType.AutoApprove);
    const [condition, setCondition] = useState<WorkflowCondition>({
        field: triggerOptions[trigger].fields[0],
        operator: WorkflowConditionOperator.Equals,
        value: ''
    });

    const handleAdd = () => {
        if (stepType === WorkflowStepType.Action) {
            onAddStep({ id: `action-${Date.now()}`, type: WorkflowStepType.Action, actionType });
        } else if (stepType === WorkflowStepType.Condition) {
            onAddStep({ id: `cond-${Date.now()}`, type: WorkflowStepType.Condition, conditions: [condition], yesSteps: [], noSteps: [] });
        }
    };
    
    return (
        <Modal isOpen={true} onClose={onClose} title="Add a Workflow Step">
            {!stepType ? (
                <div className="flex justify-around p-4">
                    <button onClick={() => setStepType(WorkflowStepType.Condition)} className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                        <BranchIcon className="w-10 h-10 mb-2 text-amber-500"/>
                        <span className="font-semibold">Condition (IF)</span>
                    </button>
                    <button onClick={() => setStepType(WorkflowStepType.Action)} className="flex flex-col items-center p-4 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                        <PencilIcon className="w-10 h-10 mb-2 text-indigo-500"/>
                        <span className="font-semibold">Action (THEN)</span>
                    </button>
                </div>
            ) : stepType === WorkflowStepType.Action ? (
                 <div className="space-y-4">
                    <InputField label="Select Action" as="select" value={actionType} onChange={e => setActionType(e.target.value as WorkflowActionType)}>
                        {Object.entries(actionOptions).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
                    </InputField>
                 </div>
            ) : (
                <div className="space-y-4">
                    <p>Define the condition for this step:</p>
                    <div className="grid grid-cols-3 gap-2">
                        <InputField label="Field" as="select" value={condition.field} onChange={e => setCondition(c => ({...c, field: e.target.value}))}>
                             {triggerOptions[trigger].fields.map(f => <option key={f} value={f}>{f}</option>)}
                        </InputField>
                        <InputField label="Operator" as="select" value={condition.operator} onChange={e => setCondition(c => ({...c, operator: e.target.value as WorkflowConditionOperator}))}>
                             {Object.values(WorkflowConditionOperator).map(o => <option key={o} value={o}>{o}</option>)}
                        </InputField>
                        <InputField label="Value" value={condition.value} onChange={e => setCondition(c => ({...c, value: e.target.value}))} required />
                    </div>
                </div>
            )}
             <div className="flex justify-end gap-4 pt-6">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg">Cancel</button>
                {stepType && <button type="button" onClick={handleAdd} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">Add Step</button>}
            </div>
        </Modal>
    );
};

export default WorkflowBuilder;
