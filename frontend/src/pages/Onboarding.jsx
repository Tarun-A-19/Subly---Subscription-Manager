import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Button from '../components/ui/Button';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSeedUsage } from '../hooks/useTracking';

export default function Onboarding() {
 const [step, setStep] = useState(1);
 const [currency, setCurrency] = useState('INR');
 const navigate = useNavigate();
 const { user } = useAuth();
 const queryClient = useQueryClient();
 
 // For usage estimates
 const [estimates, setEstimates] = useState([
 { subscription_id: 1, service_name: 'Netflix', weekly_hours: 10 },
 { subscription_id: 2, service_name: 'Spotify', weekly_hours: 20 }
 ]);
 const { mutate: seedUsage, isLoading: isSeeding } = useSeedUsage();

 // For Gmail scan
 const { mutate: scanGmail, isLoading: isScanning } = useMutation({
 mutationFn: async () => { await api.post('/detection/gmail-scan'); },
 onSuccess: () => { queryClient.invalidateQueries(['detection', 'pending']); }
 });

 // For completing onboarding
 const { mutate: completeOnboarding } = useMutation({
 mutationFn: async () => { await api.post('/users/complete-onboarding', { currency }); },
 onSuccess: () => {
 // Force reload to update auth context state and clear cache
 window.location.href = '/dashboard';
 }
 });

 useEffect(() => {
 if (step === 4) {
 const timer = setTimeout(() => {
 completeOnboarding();
 }, 3000);
 return () => clearTimeout(timer);
 }
 }, [step, completeOnboarding]);

 const slideVariants = {
 hidden: { opacity: 0, x: 50 },
 visible: { opacity: 1, x: 0, transition: { type: 'spring', bounce: 0.3, duration: 0.6 } },
 exit: { opacity: 0, x: -50, transition: { duration: 0.3 } },
 };

 const currencies = [
 { code: 'INR', symbol: '₹', label: 'Indian Rupee' },
 { code: 'USD', symbol: '$', label: 'US Dollar' },
 { code: 'EUR', symbol: '€', label: 'Euro' },
 { code: 'GBP', symbol: '£', label: 'British Pound' }
 ];

 return (
 <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ backgroundColor: '#080812' }}>
 <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(rgba(124,58,237,0.3) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

 {step < 4 && (
 <div className="absolute top-10 md:top-16 left-1/2 -translate-x-1/2 flex gap-3 z-10">
 {[1, 2, 3].map((i) => (
 <div key={i} className={`h-2 rounded-full transition-all duration-300 ${step === i ? 'w-8 bg-brand' : step > i ? 'w-2.5 bg-brand-light' : 'w-2.5 bg-surface'}`} />
 ))}
 </div>
 )}

 <div className="w-full max-w-lg bg-surface-elevated border rounded-[2rem] shadow-2xl relative z-10 overflow-hidden min-h-[450px] flex flex-col" style={{ borderColor: 'var(--color-border-subtle)' }}>
 <AnimatePresence mode="wait">
 
 {/* STEP 1: Welcome & Currency */}
 {step === 1 && (
 <motion.div key="s1" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="p-6 md:p-10 flex flex-col h-full flex-1">
 <div className="flex-1 flex flex-col justify-center text-center items-center">
 <div className="w-16 h-16 bg-gradient-to-br from-brand to-[#5B21B6] text-white rounded-xl flex items-center justify-center font-heading font-extrabold text-4xl shadow-[0_4px_20px_rgba(124,58,237,0.4)] mb-6 -rotate-6">S</div>
 <h1 className="text-3xl md:text-4xl font-heading font-extrabold text-primary mb-2">Welcome to Subly.</h1>
 <p className="text-sm text-secondary font-medium max-w-xs mb-8">First, choose your preferred currency.</p>
 
 <div className="grid grid-cols-2 gap-3 w-full">
 {currencies.map(c => (
 <button
 key={c.code}
 onClick={() => setCurrency(c.code)}
 className={`p-3 rounded-full border transition-all text-left ${currency === c.code ? 'bg-brand-glow border-brand/50 text-emerald-500-light' : 'bg-surface border-transparent text-secondary hover:border-subtle hover:text-primary'}`}
 >
 <span className="text-2xl mb-1 block font-mono">{c.symbol}</span>
 <span className="text-xs font-bold uppercase tracking-widest block">{c.code}</span>
 </button>
 ))}
 </div>
 </div>
 <Button onClick={() => setStep(2)} className="w-full mt-8" size="lg">Continue →</Button>
 </motion.div>
 )}

 {/* STEP 2: Gmail Integration */}
 {step === 2 && (
 <motion.div key="s2" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="p-6 md:p-10 flex flex-col h-full flex-1">
 <div className="flex-1 flex flex-col justify-center">
 <div className="text-xs font-semibold text-emerald-500 uppercase tracking-widest mb-2">Step 1 of 2</div>
 <h2 className="text-2xl md:text-3xl font-heading font-extrabold text-primary mb-4">Find Hidden Subs</h2>
 <p className="text-sm text-secondary mb-8">Subly securely scans your inbox for software receipts to automatically build your portfolio.</p>
 
 <div className="bg-surface border rounded-full p-4 flex items-center gap-4" style={{ borderColor: 'var(--color-border-subtle)' }}>
 <div className="w-12 h-12 bg-surface rounded-lg flex items-center justify-center shrink-0">
 <svg viewBox="0 0 24 24" className="w-7 h-7"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
 </div>
 <div>
 <h3 className="font-bold text-primary text-sm">Google Workspace</h3>
 <p className="text-[10px] text-secondary font-semibold uppercase tracking-widest">Read-only metadata access</p>
 </div>
 </div>
 </div>
 <div className="flex flex-col gap-3 mt-6">
 <Button 
 onClick={() => {
 scanGmail();
 // Just wait 1 sec to simulate connecting then go to step 3
 setTimeout(() => setStep(3), 1000);
 }} 
 className="w-full"
 disabled={isScanning}
 >
 {isScanning ? 'Connecting...' : 'Connect Gmail'}
 </Button>
 <button onClick={() => setStep(3)} className="text-xs font-semibold text-secondary hover:text-primary transition-colors py-2 uppercase tracking-widest">Skip for now</button>
 </div>
 </motion.div>
 )}

 {/* STEP 3: Usage Estimation */}
 {step === 3 && (
 <motion.div key="s3" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="p-6 md:p-10 flex flex-col h-full flex-1">
 <div className="flex-1 flex flex-col justify-center">
 <div className="text-xs font-semibold text-emerald uppercase tracking-widest mb-2">Step 2 of 2</div>
 <h2 className="text-2xl md:text-3xl font-heading font-extrabold text-primary mb-4">Baseline Usage</h2>
 <p className="text-sm text-secondary mb-6">Estimate your weekly usage for core apps so we have a baseline before the tracker collects real data.</p>
 
 <div className="space-y-4">
 {estimates.map((est, i) => (
 <div key={i} className="bg-surface p-4 rounded-[2rem] border" style={{ borderColor: 'var(--color-border-subtle)' }}>
 <div className="flex justify-between items-center mb-2">
 <span className="font-bold text-primary text-sm">{est.service_name}</span>
 <span className="text-emerald font-mono font-bold text-sm">{est.weekly_hours} hrs/wk</span>
 </div>
 <input 
 type="range" 
 min="0" 
 max="40" 
 value={est.weekly_hours} 
 onChange={(e) => {
 const newEsts = [...estimates];
 newEsts[i].weekly_hours = Number(e.target.value);
 setEstimates(newEsts);
 }}
 className="w-full accent-emerald" 
 />
 </div>
 ))}
 </div>
 </div>
 <div className="flex flex-col gap-3 mt-6">
 <Button 
 onClick={() => {
 seedUsage(estimates);
 setStep(4);
 }} 
 className="w-full bg-emerald text-black hover:bg-emerald/90"
 disabled={isSeeding}
 >
 {isSeeding ? 'Generating...' : 'Generate Baseline'}
 </Button>
 <button onClick={() => setStep(4)} className="text-xs font-semibold text-secondary hover:text-primary transition-colors py-2 uppercase tracking-widest">Skip</button>
 </div>
 </motion.div>
 )}

 {/* STEP 4: Completion */}
 {step === 4 && (
 <motion.div key="s4" variants={slideVariants} initial="hidden" animate="visible" exit="exit" className="p-6 md:p-10 flex flex-col items-center justify-center h-full flex-1 text-center">
 <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }} className="w-16 h-16 border-4 border-bg-raised border-t-violet border-l-violet rounded-full mb-8" />
 <h2 className="text-2xl md:text-3xl font-heading font-extrabold text-primary mb-3">Initializing Workspace...</h2>
 <p className="text-xs text-secondary font-semibold uppercase tracking-widest mb-8">Setting up currency {currency} and building your dashboard.</p>
 <div className="w-full max-w-xs bg-surface rounded-full h-3 overflow-hidden border" style={{ borderColor: 'var(--color-border-subtle)' }}>
 <motion.div initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2.8, ease: 'easeInOut' }} className="h-full bg-brand rounded-full" />
 </div>
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 </div>
 );
}
