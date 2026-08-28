import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { api } from '../api/client';

interface AuthContextType {
  user: User | null;
  role: Role;
  token: string | null;
  login: (email: string, pass: string) => Promise<void>;
  switchRoleDemo: (newRole: Role) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const defaultDemoUsers: Record<Role, User> = {
  ADMIN: {
    id: 1,
    email: 'admin@welfarelens.demo',
    full_name: 'Chief Welfare Auditor (Admin)',
    role: 'ADMIN',
  },
  ANALYST: {
    id: 2,
    email: 'analyst@welfarelens.demo',
    full_name: 'Senior Civic Data Analyst',
    role: 'ANALYST',
  },
  CITIZEN: {
    id: 3,
    email: 'citizen@welfarelens.demo',
    full_name: 'Meenakshi Sundaram (Citizen)',
    role: 'CITIZEN',
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('wl_user');
    return saved ? JSON.parse(saved) : defaultDemoUsers.ADMIN;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('wl_token') || 'demo-jwt-token');

  const role = user?.role || 'ADMIN';

  const login = async (email: string, pass: string) => {
    try {
      const resp = await api.login(email, pass);
      setToken(resp.access_token);
      setUser(resp.user);
      localStorage.setItem('wl_token', resp.access_token);
      localStorage.setItem('wl_user', JSON.stringify(resp.user));
    } catch (err) {
      // Fallback demo simulation if offline
      const matchedRole: Role = email.includes('citizen') ? 'CITIZEN' : email.includes('analyst') ? 'ANALYST' : 'ADMIN';
      const demoUser = defaultDemoUsers[matchedRole];
      setUser(demoUser);
      setToken('demo-token');
      localStorage.setItem('wl_token', 'demo-token');
      localStorage.setItem('wl_user', JSON.stringify(demoUser));
    }
  };

  const switchRoleDemo = (newRole: Role) => {
    const newUser = defaultDemoUsers[newRole];
    setUser(newUser);
    localStorage.setItem('wl_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('wl_token');
    localStorage.removeItem('wl_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        token,
        login,
        switchRoleDemo,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
