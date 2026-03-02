
import React, { useState, useCallback, useMemo } from 'react';
import { Toaster } from 'react-hot-toast';
import './airplane-cursor.css';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BookingFormPage from './pages/BookingFormPage';
import ReportsPage from './pages/ReportsPage';
import ProfilePage from './pages/ProfilePage';
import Header from './components/common/Header';
import { AuthContext, User } from './contexts/AuthContext';
import { BookingProvider } from './contexts/BookingContext';
import { PassengerProvider } from './contexts/PassengerContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { Page, Booking } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('currentUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [currentPage, setCurrentPage] = useState<Page>(() => {
    const savedPage = localStorage.getItem('currentPage');
    return savedPage ? savedPage as Page : (user ? Page.Dashboard : Page.Login);
  });
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const login = useCallback((loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentPage(Page.Dashboard);
    localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
    localStorage.setItem('currentPage', Page.Dashboard);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setCurrentPage(Page.Login);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentPage');
  }, []);

  const navigate = useCallback((page: Page, bookingToEdit?: Booking) => {
    if (page === Page.BookingForm && bookingToEdit) {
      setEditingBooking(bookingToEdit);
    } else {
      setEditingBooking(null);
    }
    setCurrentPage(page);
    localStorage.setItem('currentPage', page);
  }, []);

  const authContextValue = useMemo(() => ({ user, login, logout }), [user, login, logout]);

  const renderPage = () => {
    switch (currentPage) {
      case Page.Dashboard:
        return <DashboardPage navigate={navigate} />;
      case Page.BookingForm:
        return <BookingFormPage booking={editingBooking} onSave={() => navigate(Page.Dashboard)} />;
      case Page.Reports:
        return <ReportsPage />;
      case Page.Profile:
        return <ProfilePage />;
      case Page.Login:
      default:
        return <LoginPage />;
    }
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      <Toaster position="top-right" reverseOrder={false} />
      {user ? (
        <NotificationProvider>
          <BookingProvider>
            <PassengerProvider>
              <div className="min-h-screen bg-white dark:bg-black">
                <Header navigate={navigate} />
                <main className="p-4 sm:p-6 lg:p-8">
                  {renderPage()}
                </main>
              </div>
            </PassengerProvider>
          </BookingProvider>
        </NotificationProvider>
      ) : (
        <LoginPage />
      )}
    </AuthContext.Provider>
  );
};

export default App;
