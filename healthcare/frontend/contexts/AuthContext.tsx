'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserPermissions } from '@/lib/rbac';

interface AuthContextType {
  user: any | null;
  userPermissions: UserPermissions | null;
  accessToken: string | null;
  loading: boolean;
  login: (userData: any, token: string, permissions: UserPermissions) => void;
  logout: () => void;
  updatePermissions: (permissions: UserPermissions) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [userPermissions, setUserPermissions] = useState<UserPermissions | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Load user data from localStorage on mount
    const loadUserData = () => {
      try {
        const storedToken = localStorage.getItem('accessToken');
        const storedUser = localStorage.getItem('user');
        const storedPermissions = localStorage.getItem('userPermissions');

        if (storedToken && storedUser) {
          setAccessToken(storedToken);
          setUser(JSON.parse(storedUser));
          
          if (storedPermissions) {
            setUserPermissions(JSON.parse(storedPermissions));
          }
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, []);

  const login = (userData: any, token: string, permissions: UserPermissions) => {
    setUser(userData);
    setAccessToken(token);
    setUserPermissions(permissions);

    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('accessToken', token);
    localStorage.setItem('userPermissions', JSON.stringify(permissions));
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setUserPermissions(null);

    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userPermissions');
    localStorage.removeItem('patient');

    router.push('/login');
  };

  const updatePermissions = (permissions: UserPermissions) => {
    setUserPermissions(permissions);
    localStorage.setItem('userPermissions', JSON.stringify(permissions));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userPermissions,
        accessToken,
        loading,
        login,
        logout,
        updatePermissions,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
