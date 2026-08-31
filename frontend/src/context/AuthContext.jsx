import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
 const [user, setUser] = useState(null);
 const [isLoading, setIsLoading] = useState(true);

 useEffect(() => {
 const checkAuth = async () => {
 const token = localStorage.getItem('access_token') || window.__token;
 
 // PATCH: Abort early if no token in memory (prevents 401 loop on load)
 if (!token) {
 setIsLoading(false);
 return;
 }

 try {
 const response = await api.get('/users/me');
 setUser({ id: response.data.email, email: response.data.email, ...response.data });
 } catch (error) {
 // Silently clear stale tokens — don't leak errors to the UI
 localStorage.removeItem('access_token');
 window.__token = null;
 setUser(null);
 } finally {
 setIsLoading(false);
 }
 };

 checkAuth();
 }, []);

 const login = async (email, password) => {
 const params = new URLSearchParams();
 params.append('username', email);
 params.append('password', password);

 const response = await api.post('/auth/login', params, {
 headers: {
 'Content-Type': 'application/x-www-form-urlencoded'
 }
 });
 
 const { access_token } = response.data;
 localStorage.setItem('access_token', access_token);
 window.__token = access_token;
 
 // Fetch user info after login
 const userRes = await api.get('/users/me');
 setUser({ id: userRes.data.email, email: userRes.data.email, ...userRes.data });
 return response.data;
 };

 const register = async (email, password) => {
 // First signup
 const res = await api.post('/auth/signup', { email, password });
 // Then login automatically
 await login(email, password);
 
 // Check if onboarding is required
 if (res.data.onboarding_required) {
 window.location.href = '/onboarding';
 }
 };

 const logout = async () => {
 try {
 await api.post('/auth/logout');
 } catch (error) {
 console.error('Logout error', error);
 }
 localStorage.removeItem('access_token');
 window.__token = null;
 setUser(null);
 window.location.href = '/login';
 };

 return (
 <AuthContext.Provider value={{ user, setUser, isLoading, login, register, logout }}>
 {!isLoading && children}
 </AuthContext.Provider>
 );
};
