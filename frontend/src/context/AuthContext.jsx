import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('estatehub_token'));
  const [loading, setLoading] = useState(true);
  const [favouriteIds, setFavouriteIds] = useState([]);
  const [loggingOut, setLoggingOut] = useState(false);

  const fetchFavourites = useCallback(async () => {
    try {
      const { data } = await api.get('/favourites');
      setFavouriteIds(data.propertyIds || []);
    } catch {
      setFavouriteIds([]);
    }
  }, []);

  const loadUser = useCallback(async () => {
    const storedToken = localStorage.getItem('estatehub_token');
    if (!storedToken) {
      setUser(null);
      setFavouriteIds([]);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setToken(storedToken);
      await fetchFavourites();
    } catch {
      localStorage.removeItem('estatehub_token');
      setToken(null);
      setUser(null);
      setFavouriteIds([]);
    } finally {
      setLoading(false);
    }
  }, [fetchFavourites]);

  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      const storedToken = localStorage.getItem('estatehub_token');
      if (!storedToken) {
        if (active) {
          setUser(null);
          setFavouriteIds([]);
          setLoading(false);
        }
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        if (!active) return;
        setUser(data.user);
        setToken(storedToken);
        try {
          const favRes = await api.get('/favourites');
          if (active) setFavouriteIds(favRes.data.propertyIds || []);
        } catch {
          if (active) setFavouriteIds([]);
        }
      } catch {
        localStorage.removeItem('estatehub_token');
        if (!active) return;
        setToken(null);
        setUser(null);
        setFavouriteIds([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    initAuth();
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('estatehub_token', data.token);
    setLoggingOut(false);
    setToken(data.token);
    setUser(data.user);
    await fetchFavourites();
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('estatehub_token', data.token);
    setLoggingOut(false);
    setToken(data.token);
    setUser(data.user);
    setFavouriteIds([]);
    return data.user;
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/me', payload);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('estatehub_token');
    setLoggingOut(true);
    setToken(null);
    setUser(null);
    setFavouriteIds([]);
  };

  const toggleFavourite = async (propertyId) => {
    const exists = favouriteIds.includes(propertyId);
    if (exists) {
      await api.delete(`/favourites/${propertyId}`);
      setFavouriteIds((prev) => prev.filter((id) => id !== propertyId));
      return false;
    }
    await api.post(`/favourites/${propertyId}`);
    setFavouriteIds((prev) => [...prev, propertyId]);
    return true;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        loggingOut,
        favouriteIds,
        login,
        register,
        logout,
        updateProfile,
        refreshUser: loadUser,
        refreshFavourites: fetchFavourites,
        toggleFavourite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
