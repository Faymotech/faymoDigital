import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getStoredUser, getStoredToken } from '../storage/secureStorage';
import { login as apiLogin, logout as apiLogout } from '../api/auth';
import { setGlobalOnLogout, setGlobalMarkActivity } from '../api/client';

const SESSION_TIMEOUT_MS = 15 * 60 * 1000; // 15 min inactivity (BoG)
const CHECK_INTERVAL_MS = 60 * 1000; // check every minute

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const lastActivityRef = useRef(Date.now());

  const loadStoredAuth = useCallback(async () => {
    try {
      const [token, storedUser] = await Promise.all([
        getStoredToken(),
        getStoredUser(),
      ]);
      if (token && storedUser?.id) {
        setUser(storedUser);
      } else {
        setUser(null);
      }
    } catch (_) {
      setUser(null);
    } finally {
      setLoading(false);
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    loadStoredAuth();
  }, [loadStoredAuth]);

  const markActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  const login = useCallback(async (username, password) => {
    setLoading(true);
    try {
      const result = await apiLogin(username, password);
      if (result.ok) {
        lastActivityRef.current = Date.now();
        setUser(result.user);
        return { ok: true };
      }
      return { ok: false, error: result.error, message: result.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await apiLogout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setGlobalOnLogout(logout);
    return () => setGlobalOnLogout(null);
  }, [logout]);

  useEffect(() => {
    setGlobalMarkActivity(markActivity);
    return () => setGlobalMarkActivity(null);
  }, [markActivity]);

  useEffect(() => {
    if (!user) return;
    const id = setInterval(() => {
      if (Date.now() - lastActivityRef.current > SESSION_TIMEOUT_MS) {
        logout();
      }
    }, CHECK_INTERVAL_MS);
    return () => clearInterval(id);
  }, [user, logout]);

  const refreshAuth = useCallback(async () => {
    await loadStoredAuth();
  }, [loadStoredAuth]);

  const value = {
    user,
    loading,
    authChecked,
    isAuthenticated: Boolean(user),
    login,
    logout,
    refreshAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
