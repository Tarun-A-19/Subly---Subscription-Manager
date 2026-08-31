import React from 'react';
import { Calendar, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Header() {
 const navigate = useNavigate();
 const { user } = useAuth();

 const dateStr = new Date().toLocaleDateString('en-US', { 
 day: '2-digit', month: 'short', weekday: 'long', hour: '2-digit', minute: '2-digit' 
 }).replace(',', ' |');

 return (
 <header className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
 {/* Left: Greeting */}
 <div className="flex items-center gap-3">
 <h1 className="text-2xl font-bold text-primary tracking-tight">Dashboard</h1>
 </div>

 {/* Middle: Date Widget */}
 <div className="bg-[color-mix(in_srgb,var(--color-surface)_85%,transparent)] backdrop-blur-[12px] shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] rounded-full px-6 py-2.5 border border-subtle flex items-center gap-2">
 <Calendar size={16} className="text-muted" />
 <span className="text-sm font-semibold text-secondary">{dateStr}</span>
 </div>

 {/* Right: Profile */}
 <div className="flex items-center gap-3">
 <button 
 onClick={() => navigate('/settings')}
 className="bg-slate-900 rounded-full h-10 px-4 flex items-center gap-2 text-white hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
 >
 <User size={16} />
 <span className="text-sm font-medium">{user?.email?.split('@')[0] || 'Profile'}</span>
 </button>
 </div>
 </header>
 );
}
