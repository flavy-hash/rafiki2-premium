import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const Ctx = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,  setUser]  = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const role  = localStorage.getItem('rafiki_role');
    const stored = localStorage.getItem('rafiki_user');
    if (stored) {
      if (role === 'admin') setAdmin(JSON.parse(stored));
      else setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const loginUser = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('rafiki_token', res.data.token);
    localStorage.setItem('rafiki_user', JSON.stringify(res.data.user));
    localStorage.setItem('rafiki_role', 'user');
    setUser(res.data.user); setAdmin(null);
    return res.data;
  };

  const loginAdmin = async (email, password) => {
    const res = await api.post('/auth/admin/login', { email, password });
    localStorage.setItem('rafiki_token', res.data.token);
    localStorage.setItem('rafiki_user', JSON.stringify(res.data.admin));
    localStorage.setItem('rafiki_role', 'admin');
    setAdmin(res.data.admin); setUser(null);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('rafiki_token');
    localStorage.removeItem('rafiki_user');
    localStorage.removeItem('rafiki_role');
    setUser(null); setAdmin(null);
  };

  return (
    <Ctx.Provider value={{ user, admin, loading, loginUser, loginAdmin, logout, isUser:!!user, isAdmin:!!admin }}>
      {children}
    </Ctx.Provider>
  );
};

export const useAuth = () => useContext(Ctx);