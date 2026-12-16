import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler, token } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(token.get()));
  const [error, setError] = useState('');

  const logout = useCallback(() => {
    token.clear();
    setUser(null);
    setError('');
  }, []);

  // Restore the session on page load. Only a 401 logs out; a sleeping server does not.
  const restore = useCallback(() => {
    if (!token.get()) return;
    setLoading(true);
    setError('');
    api
      .me()
      .then((data) => setUser(data.user))
      .catch((err) => err.status !== 401 && setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    restore();
  }, [logout, restore]);

  const authenticate = async (request) => {
    const data = await request;
    token.set(data.token);
    setUser(data.user);
  };

  const value = {
    user,
    setUser,
    loading,
    error,
    retry: restore,
    logout,
    login: (form) => authenticate(api.login(form)),
    register: (form) => authenticate(api.register(form)),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
