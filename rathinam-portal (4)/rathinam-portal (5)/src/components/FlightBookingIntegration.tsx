import React, { useState, useCallback, useMemo } from 'react';
import YourDashboardPage from './YourDashboardPage';
import YourBookingFormPage from './YourBookingFormPage';
import YourReportsPage from './YourReportsPage';
import YourProfilePage from './YourProfilePage';
import Header from '../yourComponents/common/Header';
import { AuthContext, User } from '../contexts/AuthContext';
import { BookingProvider } from '../contexts/BookingContext';
import { PassengerProvider } from '../contexts/PassengerContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import { Page, Booking } from '../yourTypes';

interface FlightBookingIntegrationProps {
  onNavigate?: (view: string) => void;
}

const FlightBookingIntegration: React.FC<FlightBookingIntegrationProps> = ({ onNavigate }) => {
  // Mock user for your system
  const [user] = useState<User>({
    id: '1',
    email: 'agent@rathinam.com',
    name: 'Booking Agent',
    role: 'agent'
  });

  const [currentPage, setCurrentPage] = useState<Page>(Page.Dashboard);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const login = useCallback((loggedInUser: User) => {
    // Already logged in through Rathinam portal
  }, []);

  const logout = useCallback(() => {
    // Handle through Rathinam portal
  }, []);

  const navigate = useCallback((page: Page, bookingToEdit?: Booking) => {
    if (page === Page.BookingForm && bookingToEdit) {
      setEditingBooking(bookingToEdit);
    } else {
      setEditingBooking(null);
    }
    setCurrentPage(page);
  }, []);

  const authContextValue = useMemo(() => ({ user, login, logout }), [user, login, logout]);

  const renderPage = () => {
    switch (currentPage) {
      case Page.Dashboard:
        return <YourDashboardPage navigate={navigate} />;
      case Page.BookingForm:
        return <YourBookingFormPage booking={editingBooking} onSave={() => navigate(Page.Dashboard)} />;
      case Page.Reports:
        return <YourReportsPage navigate={navigate} />;
      case Page.Profile:
        return <YourProfilePage navigate={navigate} />;
      default:
        return <YourDashboardPage navigate={navigate} />;
    }
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      <NotificationProvider>
        <BookingProvider>
          <PassengerProvider>
            <div className="min-h-screen bg-white">
              <style>{`
                .min-h-screen *,
                .min-h-screen *:hover,
                .min-h-screen button,
                .min-h-screen button:hover,
                .min-h-screen a,
                .min-h-screen a:hover,
                .min-h-screen input,
                .min-h-screen input:hover,
                .min-h-screen select,
                .min-h-screen select:hover,
                .min-h-screen textarea,
                .min-h-screen textarea:hover {
                  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath fill='%23334155' d='M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z'/%3E%3C/svg%3E") 12 12, auto !important;
                }
              `}</style>
              <Header navigate={navigate} onNavigate={onNavigate} />
              <main>
                {renderPage()}
              </main>
            </div>
          </PassengerProvider>
        </BookingProvider>
      </NotificationProvider>
    </AuthContext.Provider>
  );
};

export default FlightBookingIntegration;