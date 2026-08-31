import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
 Menu, X, LayoutDashboard, BarChart3, Archive, Settings as SettingsIcon,
 Radar, MonitorSmartphone, Activity, Shield, Compass, Layers
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
 { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
 { path: '/analytics', label: 'Analytics', icon: BarChart3 },
 { path: '/detected', label: 'Detected', icon: Radar },
 { path: '/discover', label: 'Discover', icon: Compass },
 { path: '/manage', label: 'Manage', icon: Layers },
 { path: '/usage', label: 'Usage', icon: Activity },
 { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Navbar() {
 const [isOpen, setIsOpen] = useState(false);
 const location = useLocation();
 const { user } = useAuth();

 // Don't show navbar on public pages
 const publicPaths = ['/', '/login', '/signup', '/onboarding'];
 if (!user || publicPaths.includes(location.pathname)) return null;

 // Dynamically add Admin link for admin users
 const navLinks = user?.is_admin
 ? [...NAV_LINKS, { path: '/admin', label: 'Admin', icon: Shield }]
 : NAV_LINKS;

 return (
 <>
 <nav
 className="fixed top-0 left-0 right-0 z-40 border-b transition-colors duration-300"
 style={{
 background: 'rgba(8,8,18,0.85)',
 backdropFilter: 'blur(20px)',
 WebkitBackdropFilter: 'blur(20px)',
 borderColor: 'rgba(255,255,255,0.07)',
 }}
 >
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="flex items-center justify-between h-16">

 {/* Logo */}
 <div className="flex-shrink-0 flex items-center gap-3">
 <div className="w-8 h-8 bg-gradient-to-br from-brand to-[#5B21B6] rounded-lg flex items-center justify-center font-bold text-white shadow-[0_2px_10px_rgba(124,58,237,0.4)] font-heading">
 S
 </div>
 <Link to="/dashboard" className="font-heading font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-text-3">
 Subly
 </Link>
 </div>

 {/* Desktop Nav */}
 <div className="hidden md:flex items-center space-x-1">
 {navLinks.map(({ path, label, icon: Icon }) => {
 const isActive = location.pathname.startsWith(path);
 return (
 <Link
 key={path}
 to={path}
 className={`relative px-4 py-2 rounded-btn text-sm font-semibold transition-all duration-200 ${
 isActive ? 'text-brand-light' : 'text-text-3 hover:text-text-1 hover:bg-bg-raised'
 }`}
 >
 <div className="flex items-center gap-2">
 <Icon className="w-4 h-4" />
 {label}
 </div>
 {isActive && (
 <motion.div
 layoutId="nav-pill"
 className="absolute inset-0 border border-brand/30 bg-brand-glow rounded-btn -z-10"
 transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
 />
 )}
 </Link>
 );
 })}
 </div>

 {/* User Avatar (Desktop) */}
 <div className="hidden md:flex items-center">
 <Link
 to="/settings"
 className="flex items-center gap-3 group px-3 py-1.5 rounded-full hover:bg-bg-raised transition-colors border border-transparent hover:border-bg-border"
 >
 <div className="flex flex-col text-right">
 <span className="text-sm font-bold text-text-1">
 {user?.email?.split('@')[0] || 'User'}
 </span>
 <span className="text-[10px] uppercase tracking-widest text-text-3 font-semibold">
 {user?.plan || 'free'} Plan
 </span>
 </div>
 <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand to-brand-light flex items-center justify-center text-white font-bold border-2 border-bg-base">
 {user?.email?.charAt(0).toUpperCase() || 'U'}
 </div>
 </Link>
 </div>

 {/* Mobile Menu Button */}
 <div className="md:hidden flex items-center">
 <button
 onClick={() => setIsOpen(!isOpen)}
 className="p-2 rounded-lg text-text-3 hover:text-text-1 hover:bg-bg-raised transition-colors"
 >
 {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
 </button>
 </div>
 </div>
 </div>
 </nav>

 {/* Mobile Drawer */}
 <AnimatePresence>
 {isOpen && (
 <>
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 onClick={() => setIsOpen(false)}
 className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
 />
 <motion.div
 initial={{ y: -20, opacity: 0 }}
 animate={{ y: 0, opacity: 1 }}
 exit={{ y: -20, opacity: 0 }}
 transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
 className="fixed top-16 left-0 right-0 bg-bg-surface border-b shadow-2xl z-40 md:hidden overflow-hidden"
 style={{ borderColor: 'rgba(255,255,255,0.07)' }}
 >
 <div className="px-4 pt-2 pb-6 space-y-1">
 {navLinks.map(({ path, label, icon: Icon }) => {
 const isActive = location.pathname.startsWith(path);
 return (
 <Link
 key={path}
 to={path}
 onClick={() => setIsOpen(false)}
 className={`flex items-center gap-3 px-4 py-4 rounded-card text-base font-bold transition-all ${
 isActive
 ? 'bg-brand-glow text-brand-light border border-brand/30'
 : 'text-text-3 hover:bg-bg-raised hover:text-text-1'
 }`}
 >
 <Icon className="w-5 h-5" />
 {label}
 </Link>
 );
 })}
 </div>
 <div
 className="p-4 border-t bg-bg-raised/50"
 style={{ borderColor: 'rgba(255,255,255,0.07)' }}
 >
 <div className="flex items-center gap-4">
 <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand to-brand-light flex items-center justify-center text-white font-bold text-lg">
 {user?.email?.charAt(0).toUpperCase() || 'U'}
 </div>
 <div className="flex flex-col">
 <span className="font-bold text-text-1">
 {user?.email?.split('@')[0] || 'User'}
 </span>
 <span className="text-xs text-text-3">{user?.email}</span>
 </div>
 </div>
 </div>
 </motion.div>
 </>
 )}
 </AnimatePresence>
 </>
 );
}
