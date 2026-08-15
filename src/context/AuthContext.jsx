import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('ps_token');
  const role = localStorage.getItem('ps_role');

  useEffect(() => {
    const bootstrap = async () => {
      if (!token || !role) {
        setLoading(false);
        return;
      }
      try {
        if (role === 'user') {
          const { data } = await api.get('/users/me');
          setUser(data);
        } else {
          const { data } = await api.get('/providers/me');
          setProvider(data);
        }
      } catch (error) {
        localStorage.removeItem('ps_token');
        localStorage.removeItem('ps_role');
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const setSession = (role, sessionToken, profile) => {
    localStorage.setItem('ps_role', role);
    localStorage.setItem('ps_token', sessionToken);
    if (role === 'user') {
      setUser(profile);
      setProvider(null);
    } else {
      setProvider(profile);
      setUser(null);
    }
  };

  const logout = () => {
    localStorage.removeItem('ps_token');
    localStorage.removeItem('ps_role');
    setUser(null);
    setProvider(null);
  };

  const updateUser = (profile) => setUser(profile);
  const updateProvider = (profile) => setProvider(profile);

  return (
    <AuthContext.Provider
      value={{ user, provider, setSession, logout, updateUser, updateProvider, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);