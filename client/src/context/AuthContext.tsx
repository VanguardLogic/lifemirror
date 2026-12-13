import React, { useState } from 'react';
import { isPreviewMode } from '../services/api';
import { AuthContext, type User } from './useAuth';

const USER_KEY = 'lifemirror_user';
const SIGNED_OUT_KEY = 'lifemirror_signed_out';

function getInitialUser(): User | null {
  const storedUser = localStorage.getItem(USER_KEY);
  if (storedUser) {
    try {
      return JSON.parse(storedUser) as User;
    } catch {
      localStorage.removeItem(USER_KEY);
    }
  }

  if (isPreviewMode && localStorage.getItem(SIGNED_OUT_KEY) !== '1') {
    const previewUser: User = {
      name: 'Preview Workspace',
      email: 'preview@lifemirror.local',
      isGuest: true,
      isPreview: true,
    };
    localStorage.setItem(USER_KEY, JSON.stringify(previewUser));
    return previewUser;
  }

  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(getInitialUser);

  const logout = () => {
    localStorage.removeItem(USER_KEY);
    localStorage.setItem(SIGNED_OUT_KEY, '1');
    setUser(null);
  };

  const loginWithEmail = (email: string, name?: string) => {
    const displayName = name || email.split('@')[0] || 'User';
    const userData: User = {
      name: displayName,
      email,
      isGuest: false,
      isPreview: isPreviewMode,
    };
    localStorage.removeItem(SIGNED_OUT_KEY);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const loginAsGuest = () => {
    const guestData: User = {
      name: isPreviewMode ? 'Preview Workspace' : 'Guest User',
      email: isPreviewMode ? 'preview@lifemirror.local' : 'guest@lifemirror.local',
      isGuest: true,
      isPreview: isPreviewMode,
    };
    localStorage.removeItem(SIGNED_OUT_KEY);
    localStorage.setItem(USER_KEY, JSON.stringify(guestData));
    setUser(guestData);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        logout,
        loginWithEmail,
        loginAsGuest,
        isAuthenticated: !!user,
        isLoading: false,
        isPreview: isPreviewMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
