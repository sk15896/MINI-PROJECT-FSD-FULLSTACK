import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContextValue';
import API from '../services/api';

const LOGGED_IN_USER_KEY = 'loggedInUser';
const AUTH_TOKEN_KEY = 'authToken';

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = () => {
      const storedUser = localStorage.getItem(LOGGED_IN_USER_KEY);

      if (storedUser) {
        try {
          setCurrentUser(JSON.parse(storedUser));
        } catch (error) {
          console.warn('Failed to restore logged-in user.', error);
          localStorage.removeItem(LOGGED_IN_USER_KEY);
          localStorage.removeItem(AUTH_TOKEN_KEY);
        }
      }

      setLoading(false);
    };

    checkAuthStatus();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await API.post('/auth/login', { email, password });
      const { user, token } = response.data;

      localStorage.setItem(LOGGED_IN_USER_KEY, JSON.stringify(user));
      localStorage.setItem(AUTH_TOKEN_KEY, token);
      setCurrentUser(user);

      return true;
    } catch (error) {
      if (error.response?.status === 401) {
        return false;
      }

      throw error;
    }
  };

  const signup = async (name, email, password) => {
    try {
      await API.post('/auth/signup', { name, email, password });
      return true;
    } catch (error) {
      if (error.response?.status === 409) {
        return false;
      }

      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem(LOGGED_IN_USER_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setCurrentUser(null);
  };

  const updateCurrentUser = (user) => {
    localStorage.setItem(LOGGED_IN_USER_KEY, JSON.stringify(user));
    setCurrentUser(user);
  };

  const value = {
    currentUser,
    login,
    signup,
    logout,
    updateCurrentUser,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
