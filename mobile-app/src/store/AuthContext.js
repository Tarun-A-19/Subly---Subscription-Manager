import React, { createContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { DeviceEventEmitter } from 'react-native';

export const AuthContext = createContext({
  isAuthenticated: false,
  isReady: false,
  login: async (token) => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // 1. Initial check
    const checkToken = async () => {
      try {
        const token = await SecureStore.getItemAsync('subly_token');
        setIsAuthenticated(!!token);
      } catch (err) {
        console.error('Failed to read token from SecureStore', err);
      } finally {
        setIsReady(true);
      }
    };
    checkToken();

    // 2. Listen for 401 Unauthorized globally from Axios interceptor
    const subscription = DeviceEventEmitter.addListener('auth.unauthorized', async () => {
      setIsAuthenticated(false);
      // The interceptor already deleted the token, but we update React state here
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const login = async (token) => {
    await SecureStore.setItemAsync('subly_token', token);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('subly_token');
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isReady, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
