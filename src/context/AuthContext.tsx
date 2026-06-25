import React, { createContext, useContext, useState } from 'react';
import { OIMPerson } from '../types/user';

interface AuthContextValue {
  currentUser: OIMPerson | null;
  login: (user: OIMPerson) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [currentUser, setCurrentUser] = useState<OIMPerson | null>(null);

  const login = (user: OIMPerson) => setCurrentUser(user);
  const logout = () => setCurrentUser(null);

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
