import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiRequest, setAuthTokenGetter } from '../services/api';
import type { User } from '../types';

interface SignupInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

interface ManagerSetupInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  passcode?: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isManager: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (input: SignupInput) => Promise<User>;
  managerLogin: (payload: { email?: string; password?: string; passcode?: string }) => Promise<User>;
  setupFirstManager: (input: ManagerSetupInput) => Promise<User>;
  updateProfile: (fullName: string, phone: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(null);

  useEffect(() => {
    tokenRef.current = token;
    setAuthTokenGetter(() => tokenRef.current);
  }, [token]);

  const applySession = useCallback((nextToken: string, nextUser: User) => {
    tokenRef.current = nextToken;
    setAuthTokenGetter(() => tokenRef.current);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      const data = await apiRequest<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      applySession(data.token, data.user);
      return data.user;
    },
    [applySession],
  );

  const signup = useCallback(
    async (input: SignupInput): Promise<User> => {
      const data = await apiRequest<{ token: string; user: User }>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      applySession(data.token, data.user);
      return data.user;
    },
    [applySession],
  );

  const managerLogin = useCallback(
    async (payload: { email?: string; password?: string; passcode?: string }): Promise<User> => {
      const data = await apiRequest<{ token: string; user: User }>('/auth/manager/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      applySession(data.token, data.user);
      return data.user;
    },
    [applySession],
  );

  const setupFirstManager = useCallback(
    async (input: ManagerSetupInput): Promise<User> => {
      const data = await apiRequest<{ token: string; user: User }>('/auth/manager/setup', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      applySession(data.token, data.user);
      return data.user;
    },
    [applySession],
  );

  const updateProfile = useCallback(async (fullName: string, phone: string): Promise<User> => {
    const data = await apiRequest<{ user: User }>('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify({ fullName, phone }),
    });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    tokenRef.current = null;
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isManager: user?.role === 'manager',
        login,
        signup,
        managerLogin,
        setupFirstManager,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
