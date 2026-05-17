import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('dj_token') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('dj_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      localStorage.setItem('dj_token', token);
    } else {
      delete api.defaults.headers.common.Authorization;
      localStorage.removeItem('dj_token');
    }
  }, [token]);

  const register = async (username, email, password) => {
    const response = await api.post('/auth/register', { username, email, password });
    const { token: authToken, user: authUser } = response.data;
    setToken(authToken);
    setUser(authUser);
    localStorage.setItem('dj_user', JSON.stringify(authUser));
    return response;
  };

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { token: authToken, user: authUser } = response.data;
    setToken(authToken);
    setUser(authUser);
    localStorage.setItem('dj_user', JSON.stringify(authUser));
    return response;
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('dj_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};
