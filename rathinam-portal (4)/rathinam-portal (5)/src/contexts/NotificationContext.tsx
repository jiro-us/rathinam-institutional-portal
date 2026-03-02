import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Notification, NotificationType } from '../yourTypes';

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (type: NotificationType, title: string, message: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  unreadCount: number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    // Sample notifications for demonstration
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    return [
      {
        id: '1',
        type: NotificationType.Flight,
        title: 'Flight Departure Reminder',
        message: 'Flight AI-101 to Mumbai departs in 2 hours. Please arrive at gate 15.',
        timestamp: tomorrow.toISOString(),
        read: false,
      },
      {
        id: '2',
        type: NotificationType.Booking,
        title: 'New Booking Confirmed',
        message: 'Booking PNR-ABC123 for John Doe has been successfully confirmed.',
        timestamp: now.toISOString(),
        read: false,
      },
      {
        id: '3',
        type: NotificationType.Payment,
        title: 'Payment Received',
        message: 'Payment of ₹15,000 received for booking PNR-XYZ789.',
        timestamp: now.toISOString(),
        read: true,
      },
      {
        id: '4',
        type: NotificationType.System,
        title: 'System Maintenance',
        message: 'Scheduled maintenance completed successfully. All systems operational.',
        timestamp: yesterday.toISOString(),
        read: false,
      },
      {
        id: '5',
        type: NotificationType.Flight,
        title: 'Flight Delay Alert',
        message: 'Flight SG-456 to Delhi delayed by 30 minutes due to weather conditions.',
        timestamp: yesterday.toISOString(),
        read: true,
      },
    ];
  });

  const addNotification = (type: NotificationType, title: string, message: string, customTimestamp?: string) => {
    const newNotification: Notification = {
      id: Date.now().toString(),
      type,
      title,
      message,
      timestamp: customTimestamp || new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      addNotification,
      markAsRead,
      markAllAsRead,
      unreadCount,
    }}>
      {children}
    </NotificationContext.Provider>
  );
};