

import React, { useState, useEffect } from 'react';
import type { Employee, EmployeePassWithDetails } from '../types';
import { ArrowLeftIcon } from './icons';

interface EmployeeGatePassProps {
  employees: Employee[];
  onGenerate: (passDetails: EmployeePassWithDetails) => void;
  onBack: () => void;
  activeCompanyId: string;
}

const EmployeeGatePass: React.FC<EmployeeGatePassProps> = ({ employees, onGenerate, onBack, activeCompanyId }) => {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [vehicleData, setVehicleData] = useState({
    licensePlate: '',
    type: '',
  });
  const [validity, setValidity] = useState<number>(1); // Validity in days

  const selectedEmployee = employees.find(e => e.id === selectedEmployeeId);

  useEffect(() => {
    if (selectedEmployee) {
        setVehicleData({
            licensePlate: selectedEmployee.vehicleLicensePlate || '',
            type: selectedEmployee.vehicleType || '',
        });
    } else {
        setVehicleData({ licensePlate: '', type: '' });
    }
  }, [selectedEmployee]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const employee = employees.find(emp => emp.id === selectedEmployeeId);
    if (!employee) {
      alert('Please select an employee.');
      return;
    }

    const now = new Date();
    const validUntil = new Date(now);
    validUntil.setDate(validUntil.getDate() + validity);
    
    const passDetails: EmployeePassWithDetails = {
      employee,
      pass: {
        id: `ep-temp-${Date.now()}`,
        employeeId: employee.id,
        passNumber: `T${String(Math.floor(Math.random() * 9000) + 1000)}`,
        type: 'temporary',
        validUntil,
        status: 'active',
        checkInTime: now,
      },
      vehicle: {
        id: `veh-temp-${Date.now()}`,
        licensePlate: vehicleData.licensePlate,
        type: vehicleData.type,
        employeeId: employee.id,
      },
      companyId: activeCompanyId,
    };

    onGenerate(passDetails);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
      <div className="relative text-center mb-8">
        <button onClick={onBack} className="absolute left-0 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
          <ArrowLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>
        <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Employee Gate Pass</h2>
        <p className="mt-2 text-gray-500 dark:text-gray-400">Generate a temporary vehicle pass for an employee.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="employee" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Employee</label>
          <select
            id="employee"
            value={selectedEmployeeId}
            onChange={e => setSelectedEmployeeId(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-gray-700"
          >
            <option value="">-- Select an Employee --</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>{emp.name} - {emp.department}</option>
            ))}
          </select>
        </div>

        {selectedEmployee && (
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="font-semibold text-gray-800 dark:text-gray-100">{selectedEmployee.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{selectedEmployee.department}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Default Vehicle: {selectedEmployee.vehicleLicensePlate} ({selectedEmployee.vehicleType})</p>
          </div>
        )}

        <div>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b dark:border-gray-600 pb-2 mb-4">Temporary Vehicle Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="License Plate" name="licensePlate" value={vehicleData.licensePlate} onChange={e => setVehicleData({...vehicleData, licensePlate: e.target.value})} required />
            <InputField label="Vehicle Type" name="type" value={vehicleData.type} onChange={e => setVehicleData({...vehicleData, type: e.target.value})} required placeholder="e.g., Car, Bike" />
          </div>
        </div>
        
        <div>
           <label htmlFor="validity" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pass Validity (in days)</label>
           <input type="number" id="validity" value={validity} onChange={e => setValidity(parseInt(e.target.value, 10))} min="1" max="30" required className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-gray-700"/>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition">
            Generate Pass
          </button>
        </div>
      </form>
    </div>
  );
};

const InputField: React.FC<{label: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, required?: boolean, placeholder?: string}> = 
({label, name, value, onChange, required = false, placeholder = ''}) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}{required && ' *'}</label>
        <input
            id={name}
            name={name}
            type="text"
            value={value}
            onChange={onChange}
            required={required}
            placeholder={placeholder}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition bg-white dark:bg-gray-700"
        />
    </div>
);

export default EmployeeGatePass;
