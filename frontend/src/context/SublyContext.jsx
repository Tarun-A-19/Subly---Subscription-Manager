import React, { createContext, useState, useContext, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthContext';
import api from '../api/axios';

const SublyContext = createContext();
export const useSubly = () => useContext(SublyContext);

const GenericIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-full h-full"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>;

export const SublyProvider = ({ children }) => {
 const { user } = useAuth();
 const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

 // --- DARK MODE STATE ---
 const [isDarkMode, setIsDarkMode] = useState(() => {
 const saved = localStorage.getItem('subly_dark_mode');
 return saved === 'true' ? true : false;
 });

 useEffect(() => {
 const root = window.document.documentElement;
 if (isDarkMode) {
 root.classList.add('dark');
 localStorage.setItem('subly_dark_mode', 'true');
 } else {
 root.classList.remove('dark');
 localStorage.setItem('subly_dark_mode', 'false');
 }
 }, [isDarkMode]);

 const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

 const queryClient = useQueryClient();

 const showToast = (message, type = 'success') => {
 setToast({ visible: true, message, type });
 setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 5000);
 };

 // --- API QUERIES ---
 const { data: subsData = [], isLoading: isLoadingSubs } = useQuery({
 queryKey: ['subscriptions'],
 queryFn: async () => {
 const res = await api.get('/subscriptions');
 return res.data;
 },
 enabled: !!user, // Only fetch if user is logged in
 retry: 1,
 staleTime: 30000,
 });

 const activeSubs = subsData.filter(s => s.is_active).map(s => ({
 ...s,
 logo: <GenericIcon />,
 status: s.is_zombie ? 'waste' : 'active'
 }));
 
 const deadSubs = subsData.filter(s => !s.is_active).map(s => ({
 ...s, 
 logo: <GenericIcon />,
 killDate: new Date(s.killed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric'})
 }));

 const { mutate: addSubscription } = useMutation({
 mutationFn: async (newSub) => {
 const res = await api.post('/subscriptions', newSub);
 return res.data;
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
 showToast('Subscription Added!', 'success');
 }
 });

 const { mutate: killSubscription } = useMutation({
 mutationFn: async (subToKill) => {
 const res = await api.post(`/subscriptions/${subToKill.id}/kill`);
 return res.data;
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
 showToast('Subscription Cancelled! 🚫', 'error');
 }
 });

 return (
 <SublyContext.Provider value={{ 
 activeSubs, 
 deadSubs, 
 addSubscription, 
 killSubscription, 
 showToast, 
 isDarkMode, 
 toggleDarkMode,
 isLoadingSubs
 }}>
 {children}

 <AnimatePresence>
 {toast.visible && (
 <motion.div
 initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }} transition={{ type: "spring", bounce: 0.4 }}
 className={`fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[200] px-6 py-4 rounded-xl border-2 md:border-4 border-black dark:border-white font-black uppercase tracking-widest text-xs md:text-sm shadow-[4px_4px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_rgba(255,255,255,1)] flex items-center gap-3 ${
 toast.type === 'success' ? 'bg-[#1DB954] text-black' : 'bg-[#ff4a4a] text-white'
 }`}
 >
 <span className="text-lg md:text-xl">{toast.type === 'success' ? '✅' : '💀'}</span>
 {toast.message}
 </motion.div>
 )}
 </AnimatePresence>
 </SublyContext.Provider>
 );
};
