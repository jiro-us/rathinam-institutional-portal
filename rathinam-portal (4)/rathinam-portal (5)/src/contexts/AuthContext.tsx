
import { createContext, useContext } from 'react';

export enum UserRole {
  SUPERADMIN = 'superadmin',
  HEAD = 'head',
  USER = 'user'
}

export interface User {
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
