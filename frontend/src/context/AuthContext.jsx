import { useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { tokenStorage } from '../services/api';
import { REGISTERABLE_ROLES, ROLES } from '../constants/roles';
import { AuthContext } from './authContextObject';

function readUser(data) {
  if (!data?.user?.id || !Object.values(ROLES).includes(data.user.role)) {
    throw new Error('The server returned incomplete account details.');
  }
  return data.user;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const checkSession = useCallback(async (signal) => {
    const token = tokenStorage.get();
    setAuthError(null);
    setIsLoading(true);
    try {
      if (!token) {
        setUser(null);
        return null;
      }
      const { data } = await authService.getCurrentUser(signal);
      if (signal?.aborted || token !== tokenStorage.get()) return null;
      const currentUser = readUser(data);
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      if (signal?.aborted || token !== tokenStorage.get()) return null;
      if (error.status === 401) tokenStorage.clear();
      setUser(null);
      setAuthError(error.message);
      return null;
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    checkSession(controller.signal);
    const syncSession = () => checkSession(controller.signal);
    window.addEventListener('storage', syncSession);
    return () => {
      controller.abort();
      window.removeEventListener('storage', syncSession);
    };
  }, [checkSession]);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  function startSession({ data, message }) {
    const account = readUser(data);
    if (typeof data.token !== 'string' || !data.token.trim()) {
      throw new Error('The server did not return a session token.');
    }
    tokenStorage.set(data.token);
    setUser(account);
    setSuccessMessage(message);
    return { success: true, user: account, message };
  }

  async function login(credentials) {
    setAuthError(null);
    return startSession(await authService.login(credentials));
  }

  async function register(payload) {
    setAuthError(null);
    if (!REGISTERABLE_ROLES.includes(payload.role)) {
      throw new Error('Choose Job Seeker or Recruiter to register.');
    }
    return startSession(await authService.register(payload));
  }

  function logout() {
    tokenStorage.clear();
    setUser(null);
    setAuthError(null);
    setSuccessMessage('');
  }

  const value = {
    user,
    role: user?.role ?? null,
    isAuthenticated: Boolean(user),
    isLoading,
    authError,
    successMessage,
    login,
    register,
    logout,
    refreshUser: checkSession,
    clearAuthError: () => setAuthError(null),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
