import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
 const { user } = useAuth();
 const queryClient = useQueryClient();
 
 // Local state for immediate UI feedback, defaults to what's in local storage or 'system'
 const [theme, setTheme] = useState(() => {
 return localStorage.getItem('subly_theme') || 'system';
 });

 // Fetch the real theme from the backend when user is logged in
 const { data: userData } = useQuery({
 queryKey: ['users', 'me'],
 queryFn: () => api.get('/users/me').then(r => r.data),
 enabled: !!user,
 });

 useEffect(() => {
 if (userData?.theme && userData.theme !== theme) {
 setTheme(userData.theme);
 localStorage.setItem('subly_theme', userData.theme);
 }
 }, [userData]);

 const updateThemeMutation = useMutation({
 mutationFn: (newTheme) => api.post('/users/theme', { theme: newTheme }),
 onSuccess: (data) => {
 queryClient.setQueryData(['users', 'me'], (old) => ({
 ...old,
 theme: data.theme
 }));
 }
 });

 const changeTheme = (newTheme) => {
 setTheme(newTheme);
 localStorage.setItem('subly_theme', newTheme);
 if (user) {
 updateThemeMutation.mutate(newTheme);
 }
 };

 useEffect(() => {
 const root = window.document.documentElement;
 root.classList.remove('light', 'dark');

 if (theme === 'system') {
 const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
 root.classList.add(systemTheme);
 } else {
 root.classList.add(theme);
 }
 }, [theme]);

 return (
 <ThemeContext.Provider value={{ theme, changeTheme }}>
 {children}
 </ThemeContext.Provider>
 );
}

export const useTheme = () => useContext(ThemeContext);
