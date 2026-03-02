import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Gender } from '../types';
import { fetchPassengers, upsertPassenger, deletePassenger } from '../services/api';
// Removed react-hot-toast dependency

interface PassengerDetails {
  id?: string;
  passengerFirstName: string;
  passengerLastName: string;
  passengerEmail: string;
  passengerPhone: string;
  dob: string;
  gender?: Gender;
  passportNumber: string;
  nationality: string;
  createdAt?: string;
  updatedAt?: string;
}

interface PassengerContextType {
  savedPassengers: PassengerDetails[];
  loading: boolean;
  savePassengerDetails: (details: Omit<PassengerDetails, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deletePassengerDetails: (email: string) => Promise<void>;
  getLastPassengerDetails: () => PassengerDetails | null;
  fetchPassengerData: () => void;
}

const PassengerContext = createContext<PassengerContextType | undefined>(undefined);

export const PassengerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [savedPassengers, setSavedPassengers] = useState<PassengerDetails[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPassengerData = useCallback(async () => {
    try {
      setLoading(true);
      const passengers = await fetchPassengers();
      setSavedPassengers(passengers);
    } catch (error) {
      console.error('Failed to fetch passengers:', error);
      setSavedPassengers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPassengerData();
  }, [fetchPassengerData]);

  const savePassengerDetails = async (details: Omit<PassengerDetails, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const savedPassenger = await upsertPassenger(details);
      setSavedPassengers(prev => {
        const existingIndex = prev.findIndex(p => p.passengerEmail === details.passengerEmail);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = savedPassenger;
          return updated;
        } else {
          return [savedPassenger, ...prev];
        }
      });
      console.log('Passenger details saved!');
    } catch (error) {
      console.error('Failed to save passenger:', error);
      console.error('Failed to save passenger details');
    }
  };

  const deletePassengerDetails = async (email: string) => {
    try {
      await deletePassenger(email);
      setSavedPassengers(prev => prev.filter(p => p.passengerEmail !== email));
      console.log('Passenger deleted successfully!');
    } catch (error) {
      console.error('Failed to delete passenger:', error);
      console.error('Failed to delete passenger');
    }
  };

  const getLastPassengerDetails = () => {
    return savedPassengers.length > 0 ? savedPassengers[0] : null;
  };

  return (
    <PassengerContext.Provider value={{ savedPassengers, loading, savePassengerDetails, deletePassengerDetails, getLastPassengerDetails, fetchPassengerData }}>
      {children}
    </PassengerContext.Provider>
  );
};

export const usePassenger = () => {
  const context = useContext(PassengerContext);
  if (context === undefined) {
    throw new Error('usePassenger must be used within a PassengerProvider');
  }
  return context;
};