import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const BankIcon = () => <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18M3 10h18M5 10v11M9 10v11M13 10v11M17 10v11M12 3L2 10h20L12 3z"/></svg>;
const GoogleIcon = () => <svg viewBox="0 0 24 24" className="w-full h-full"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>;
const DesktopIcon = () => <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>;

const INTEGRATIONS_LIST = [
 { id: 1, name: 'HDFC Bank', category: 'Banking', icon: <BankIcon />, status: 'Connected', desc: 'Sync transaction history' },
 { id: 2, name: 'Google Mail', category: 'Email', icon: <GoogleIcon />, status: 'Disconnected', desc: 'Auto-scan email receipts' },
 { id: 3, name: 'ICICI Bank', category: 'Banking', icon: <BankIcon />, status: 'Disconnected', desc: 'Sync transaction history' },
 { id: 5, name: 'Outlook', category: 'Email', icon: <GoogleIcon />, status: 'Connected', desc: 'Auto-scan email receipts' },
 { id: 6, name: 'Desktop Agent', category: 'Tracking', icon: <DesktopIcon />, status: 'Disconnected', desc: 'Auto-track application usage natively' },
];

export default function Integrations() {
 const [search, setSearch] = useState('');

 const handleConnect = (item) => {
 if (item.name === 'Desktop Agent') {
 const token = localStorage.getItem('access_token');
 if (token) {
 window.location.href = `subly://auth?token=${token}`;
 } else {
 alert("No access token found. Please log in first.");
 }
 }
 };

 return (
 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="mb-8">
 <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-primary tracking-tighter mb-2">Integrations</h1>
 <p className="text-secondary font-semibold uppercase tracking-widest text-xs md:text-sm mb-6">Link your accounts to automate tracking</p>
 <div className="max-w-xl">
 <input type="text" placeholder="Search for a bank or service..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-base" />
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
 <AnimatePresence>
 {INTEGRATIONS_LIST.filter((item) => item.name.toLowerCase().includes(search.toLowerCase())).map((item) => (
 <motion.div key={item.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} layout>
 <Card className={`flex flex-col justify-between h-full ${item.status === 'Connected' ? 'border-emerald/30' : ''}`}>
 <div className="mb-6">
 <div className="flex justify-between items-start mb-4">
 <div className={`w-12 h-12 p-2.5 rounded-full border flex items-center justify-center ${item.status === 'Connected' ? 'bg-emerald/10 text-emerald border-emerald/30' : 'bg-surface text-secondary border-subtle'}`}>
 {item.icon}
 </div>
 <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-full border ${item.status === 'Connected' ? 'bg-emerald/10 text-emerald border-emerald/30' : 'bg-surface text-secondary border-subtle'}`}>
 {item.status}
 </span>
 </div>
 <h3 className="text-lg font-heading font-bold text-primary mb-1">{item.name}</h3>
 <p className="text-xs text-secondary font-medium">{item.desc}</p>
 </div>
 <Button 
 variant={item.status === 'Connected' ? 'ghost' : 'primary'} 
 className="w-full"
 onClick={() => handleConnect(item)}
 >
 {item.status === 'Connected' ? 'Disconnect' : 'Connect'}
 </Button>
 </Card>
 </motion.div>
 ))}
 </AnimatePresence>
 </div>
 </div>
 );
}
