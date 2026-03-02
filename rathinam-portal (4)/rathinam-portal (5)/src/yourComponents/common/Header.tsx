import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { Page, NotificationType } from '../../yourTypes';
import PlaneIcon from '../icons/PlaneIcon';

interface HeaderProps {
  navigate: (page: Page) => void;
  onNavigate?: (view: string) => void;
}

const Header: React.FC<HeaderProps> = ({ navigate, onNavigate }) => {
  const { logout, user } = useAuth();

  const handleLogout = () => {
    console.log('Have a good day! 👋');
    if (onNavigate) {
      onNavigate('login'); // Navigate back to Rathinam portal login
    } else {
      logout();
    }
  };

  return (
    <header className="bg-white border-b-2 border-gray-200 shadow-sm">
      <div className="w-full px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-slate-800 rounded-xl">
                <PlaneIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">Flight Booking</h1>
                <p className="text-xs text-gray-600">Rathinam Portal</p>
              </div>
            </div>

            <nav className="flex items-center space-x-2">
              <button
                onClick={() => navigate(Page.Dashboard)}
                className="px-4 py-2 text-gray-700 hover:text-slate-800 hover:bg-gray-100 rounded-lg font-medium transition-all duration-200"
              >
                📊 Dashboard
              </button>
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            <NotificationButton />

            <button
              onClick={() => navigate(Page.Profile)}
              className="hidden md:flex items-center space-x-3 px-4 py-2 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all duration-200 border border-gray-200"
            >
              <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">{user?.name?.charAt(0)}</span>
              </div>
              <div>
                <p className="text-slate-800 font-medium text-sm">{user?.name}</p>
                <p className="text-gray-600 text-xs capitalize">{user?.role}</p>
              </div>
            </button>

            <button
              onClick={() => navigate(Page.BookingForm)}
              className="px-6 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
            >
              ✈️ New Booking
            </button>

            <button
              onClick={handleLogout}
              className="px-4 py-2.5 bg-white text-slate-800 border-2 border-slate-800 rounded-xl hover:bg-slate-800 hover:text-white font-medium transition-all duration-200"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

const NotificationButton: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.Booking: return '✈️';
      case NotificationType.Payment: return '💳';
      case NotificationType.Flight: return '🛫';
      case NotificationType.System: return '⚙️';
      default: return '📢';
    }
  };

  const categorizeNotifications = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const past = notifications.filter(n => new Date(n.timestamp) < today);
    const present = notifications.filter(n => {
      const nDate = new Date(n.timestamp);
      return nDate >= today && nDate < tomorrow;
    });
    const future = notifications.filter(n => new Date(n.timestamp) >= tomorrow);

    return { past, present, future };
  };

  const { past, present, future } = categorizeNotifications();

  const getTimeColor = (category: 'past' | 'present' | 'future', read: boolean) => {
    if (read) {
      return category === 'past' ? 'bg-gray-50 dark:bg-gray-900' :
        category === 'present' ? 'bg-gray-100 dark:bg-gray-800' :
          'bg-gray-100 dark:bg-gray-800';
    }
    return category === 'past' ? 'bg-gray-100 dark:bg-gray-800' :
      category === 'present' ? 'bg-gray-200 dark:bg-gray-700' :
        'bg-gray-200 dark:bg-gray-700';
  };

  const getBorderColor = (category: 'past' | 'present' | 'future') => {
    return category === 'past' ? 'border-l-gray-400 dark:border-l-gray-600' :
      category === 'present' ? 'border-l-black dark:border-l-white' :
        'border-l-gray-500 dark:border-l-gray-400';
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative p-2 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all duration-200 border border-gray-200"
      >
        <svg className="w-6 h-6 text-slate-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM10.97 4.97a.75.75 0 0 0-1.08 1.05l-3.99 4.99a2 2 0 0 0 .02 2.83L8.66 16.6a.75.75 0 1 0 1.06-1.06l-2.74-2.74a.5.5 0 0 1-.01-.71L10.97 8.1a.75.75 0 0 0 0-1.06z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-slate-800 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {showNotifications && (
        <div className="absolute right-0 top-12 w-96 bg-white rounded-xl shadow-2xl border-2 border-gray-200 z-50">
          <div className="p-4 border-b-2 border-gray-200 dark:border-gray-800 flex justify-between items-center">
            <h3 className="font-semibold text-black dark:text-white">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-sm text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white font-medium"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                <div className="text-4xl mb-2">🔔</div>
                <p>No notifications yet</p>
              </div>
            ) : (
              <div className="space-y-1">
                {/* Future Notifications */}
                {future.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                      <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">🔮 Future ({future.length})</h4>
                    </div>
                    {future.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => markAsRead(notification.id)}
                        className={`p-4 border-l-4 ${getBorderColor('future')} cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 ${getTimeColor('future', notification.read)}`}
                      >
                        <div className="flex items-start space-x-3">
                          <span className="text-lg">{getTypeIcon(notification.type)}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className={`font-medium truncate ${notification.read ? 'text-gray-600 dark:text-gray-400' : 'text-black dark:text-white'}`}>
                                {notification.title}
                              </p>
                              <span className="text-xs text-gray-600 dark:text-gray-400">
                                {formatTime(notification.timestamp)}
                              </span>
                            </div>
                            <p className={`text-sm mt-1 ${notification.read ? 'text-gray-500 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                              {notification.message}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-gray-600 dark:bg-gray-400 rounded-full mt-2"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Present Notifications */}
                {present.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-200 dark:bg-gray-700 border-b border-gray-300 dark:border-gray-600">
                      <h4 className="text-sm font-semibold text-black dark:text-white">⚡ Today ({present.length})</h4>
                    </div>
                    {present.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => markAsRead(notification.id)}
                        className={`p-4 border-l-4 ${getBorderColor('present')} cursor-pointer hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-200 ${getTimeColor('present', notification.read)}`}
                      >
                        <div className="flex items-start space-x-3">
                          <span className="text-lg">{getTypeIcon(notification.type)}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className={`font-medium truncate ${notification.read ? 'text-gray-600 dark:text-gray-400' : 'text-black dark:text-white'}`}>
                                {notification.title}
                              </p>
                              <span className="text-xs text-gray-700 dark:text-gray-300">
                                {formatTime(notification.timestamp)}
                              </span>
                            </div>
                            <p className={`text-sm mt-1 ${notification.read ? 'text-gray-500 dark:text-gray-500' : 'text-gray-800 dark:text-gray-200'}`}>
                              {notification.message}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-black dark:bg-white rounded-full mt-2"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Past Notifications */}
                {past.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
                      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">📅 Past ({past.length})</h4>
                    </div>
                    {past.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => markAsRead(notification.id)}
                        className={`p-4 border-l-4 ${getBorderColor('past')} cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 ${getTimeColor('past', notification.read)}`}
                      >
                        <div className="flex items-start space-x-3">
                          <span className="text-lg opacity-70">{getTypeIcon(notification.type)}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className={`font-medium truncate ${notification.read ? 'text-gray-500 dark:text-gray-500' : 'text-gray-800 dark:text-gray-200'}`}>
                                {notification.title}
                              </p>
                              <span className="text-xs text-gray-600 dark:text-gray-400">
                                {formatTime(notification.timestamp)}
                              </span>
                            </div>
                            <p className={`text-sm mt-1 ${notification.read ? 'text-gray-400 dark:text-gray-600' : 'text-gray-700 dark:text-gray-300'}`}>
                              {notification.message}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-gray-500 dark:bg-gray-400 rounded-full mt-2"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Header;