
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Booking, NotificationType } from '../types';
import { fetchBookings as apiFetchBookings, createBooking as apiCreateBooking, updateBooking as apiUpdateBooking, deleteBooking as apiDeleteBooking, upsertPassenger } from '../services/api';
import { useNotifications } from './NotificationContext';
import toast from 'react-hot-toast';

interface BookingContextType {
  bookings: Booking[];
  loading: boolean;
  error: Error | null;
  fetchBookings: () => void;
  addBooking: (booking: Omit<Booking, 'id' | 'bookingDate' | 'createdAt' | 'updatedAt' | 'pnr'>) => Promise<Booking | null>;
  updateBooking: (booking: Booking) => Promise<Booking | null>;
  deleteBooking: (booking: Booking) => Promise<void>;
  setBookings: (bookings: Booking[]) => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const { addNotification } = useNotifications();

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // Always fetch from Supabase
      const data = await apiFetchBookings();
      setBookings(data);
      console.log('Fetched bookings from Supabase:', data.length);
    } catch (err) {
      setError(err as Error);
      toast.error("Failed to fetch bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addBooking = async (bookingData: Omit<Booking, 'id' | 'bookingDate' | 'createdAt' | 'updatedAt' | 'pnr'>): Promise<Booking | null> => {
    try {
      // Auto-save passenger details
      if (bookingData.passengerEmail && bookingData.passengerFirstName) {
        const passengerData = {
          passengerFirstName: bookingData.passengerFirstName,
          passengerLastName: bookingData.passengerLastName,
          passengerEmail: bookingData.passengerEmail,
          passengerPhone: bookingData.passengerPhone,
          dob: bookingData.dob,
          gender: bookingData.gender,
          passportNumber: bookingData.passportNumber,
          nationality: bookingData.nationality
        };
        
        try {
          await upsertPassenger(passengerData);
          console.log('Passenger auto-saved:', passengerData.passengerEmail);
        } catch (passengerError) {
          console.warn('Failed to auto-save passenger:', passengerError);
        }
      }
      
      const newBooking = await apiCreateBooking(bookingData);
      setBookings(prev => [newBooking, ...prev]);
      addNotification(
        NotificationType.Booking,
        'New Booking Created',
        `Booking ${newBooking.pnr} for ${newBooking.passengerFirstName} ${newBooking.passengerLastName} has been created successfully.`
      );
      toast.success("Booking created successfully!");
      return newBooking;
    } catch (err) {
      toast.error("Failed to create booking.");
      return null;
    }
  };

  const updateBooking = async (bookingData: Booking): Promise<Booking | null> => {
    try {
      console.log('Updating booking with data:', bookingData);
      
      // Auto-save passenger details when updating booking
      if (bookingData.passengerEmail && bookingData.passengerFirstName) {
        const passengerData = {
          passengerFirstName: bookingData.passengerFirstName,
          passengerLastName: bookingData.passengerLastName,
          passengerEmail: bookingData.passengerEmail,
          passengerPhone: bookingData.passengerPhone,
          dob: bookingData.dob,
          gender: bookingData.gender,
          passportNumber: bookingData.passportNumber,
          nationality: bookingData.nationality
        };
        
        try {
          await upsertPassenger(passengerData);
          console.log('Passenger auto-updated:', passengerData.passengerEmail);
        } catch (passengerError) {
          console.warn('Failed to auto-update passenger:', passengerError);
        }
      }
      
      // Use Supabase API
      const updatedBooking = await apiUpdateBooking(bookingData);
      if (updatedBooking) {
        setBookings(prev => prev.map(b => b.id === bookingData.id ? updatedBooking : b));
        addNotification(
          NotificationType.Booking,
          'Booking Updated',
          `Booking ${bookingData.pnr} has been updated successfully.`
        );
        toast.success("Booking updated successfully!");
        return updatedBooking;
      }
      return null;
    } catch (err) {
      console.error('Failed to update booking:', err);
      toast.error("Failed to update booking.");
      return null;
    }
  };

  const deleteBooking = async (booking: Booking): Promise<void> => {
    try {
      await apiDeleteBooking(booking.id);
      setBookings(prev => prev.filter(b => b.id !== booking.id));
      addNotification(
        NotificationType.Booking,
        'Booking Cancelled',
        `Booking ${booking.pnr} for ${booking.passengerFirstName} ${booking.passengerLastName} has been cancelled.`
      );
      toast.success("Booking deleted successfully!");
    } catch (err) {
      toast.error("Failed to delete booking.");
    }
  };

  return (
    <BookingContext.Provider value={{ bookings, loading, error, fetchBookings, addBooking, updateBooking, deleteBooking, setBookings }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = () => {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return context;
};
