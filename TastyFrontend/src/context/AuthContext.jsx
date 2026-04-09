import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [role, setRole] = useState(localStorage.getItem('role') || null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setCurrentUser({ id: payload.sub, role: payload.role || 'USER' });
      } catch (e) {
        setCurrentUser(null);
      }
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      setCurrentUser(null);
      setRole(null);
    }
  }, [token]);

  useEffect(() => {
    if (role) {
      localStorage.setItem('role', role);
    }
  }, [role]);

  const login = (newToken, userRole = 'USER') => {
    setToken(newToken);
    setRole(userRole);
  };

  const logout = () => {
    setToken(null);
    setRole(null);
    setCurrentUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  };

  const isAuthenticated = !!token;
  const isAdmin = role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ token, currentUser, login, logout, isAuthenticated, isAdmin, role }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
