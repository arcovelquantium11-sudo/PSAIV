import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthState } from './types';

const AUTH_KEY = "psav_auth";

interface AuthContextType {
  auth: AuthState | null;
  saveAuth: (state: AuthState) => void;
  clearAuth: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) {
      try {
        setAuth(JSON.parse(raw));
      } catch {
        localStorage.removeItem(AUTH_KEY);
      }
    }
  }, []);

  const saveAuth = (state: AuthState) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(state));
    localStorage.setItem("psav_token", state.token);
    setAuth(state);
  };

  const clearAuth = () => {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem("psav_token");
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ auth, saveAuth, clearAuth, isAuthenticated: !!auth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};