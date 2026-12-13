import { createContext, useContext } from 'react';

export interface User {
  name: string;
  email: string;
  isGuest?: boolean;
  isPreview?: boolean;
}

export interface AuthContextType {
  user: User | null;
  logout: () => void;
  loginWithEmail: (email: string, name?: string) => void;
  loginAsGuest: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  isPreview: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
