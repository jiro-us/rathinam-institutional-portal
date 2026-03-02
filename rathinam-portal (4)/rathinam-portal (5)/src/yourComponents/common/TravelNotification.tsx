import React, { useState, useEffect } from 'react';
import { Booking } from '../../types';

interface TravelNotificationProps {
  bookings: Booking[];
}

const TravelNotification: React.FC<TravelNotificationProps> = ({ bookings }) => {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const checkNotifications = () => {
      // Demo notification is already set in initial state
    };

    checkNotifications();
    const interval = setInterval(checkNotifications, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [bookings]);

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3">
      {notifications.map(notification => (
        <div
          key={notification.id}
          className={`max-w-sm bg-gray-900/95 backdrop-blur-xl border rounded-2xl shadow-2xl p-4 animate-slide-in ${
            notification.urgency === 'critical' ? 'border-red-500/80 bg-red-900/80' :
            notification.urgency === 'high' ? 'border-orange-500/80 bg-orange-900/80' :
            'border-blue-500/80 bg-blue-900/80'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                notification.urgency === 'critical' ? 'bg-red-500/40' :
                notification.urgency === 'high' ? 'bg-orange-500/40' :
                'bg-blue-500/40'
              }`}>
                <span className="text-xl">
                  {notification.type === 'departure' ? '🛫' :
                   notification.type === 'arrival' ? '🛬' : '🔔'}
                </span>
              </div>
              <div className="flex-1">
                <h4 className="text-white font-semibold text-sm">{notification.title}</h4>
                <p className="text-white/80 text-xs mt-1">{notification.message}</p>
                <div className="flex items-center gap-2 mt-2 text-xs text-white/60">
                  <span>{notification.booking.departureAirport} → {notification.booking.arrivalAirport}</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => removeNotification(notification.id)}
              className="w-6 h-6 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white/60 hover:text-white transition-all"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TravelNotification;