import React, { useState } from 'react';
import { 
  LayoutDashboard, Layers, Target, 
  BarChart3, Activity, Compass, 
  Radar, Bell, Smartphone, 
  Settings, HelpCircle, LogOut,
  Menu, X
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';

const NAV_GROUPS = [
  {
    title: 'MAIN',
    items: [
      { icon: LayoutDashboard, path: '/dashboard', label: 'Dashboard' },
      { icon: Layers, path: '/manage', label: 'Subscriptions' },
      { icon: Target, path: '/compare', label: 'Plan Optimizer' },
    ]
  },
  {
    title: 'INSIGHTS',
    items: [
      { icon: BarChart3, path: '/analytics', label: 'Analytics' },
      { icon: Activity, path: '/usage', label: 'Usage Stats' },
      { icon: Compass, path: '/discover', label: 'Discover' },
    ]
  },
  {
    title: 'ALERTS & ACTIONS',
    items: [
      { icon: Radar, path: '/detected', label: 'Detected Apps' },
      { icon: Bell, path: '/notifications', label: 'Notifications' },
      { icon: Smartphone, path: '/recharge', label: 'Mobile Plans' },
    ]
  },
  {
    title: 'SYSTEM',
    items: [
      { icon: Settings, path: '/settings', label: 'Settings' },
      { icon: HelpCircle, path: '/support', label: 'Help & Support' },
    ]
  }
];

export default function DashboardLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (e) {
      console.warn('Logout failed', e);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full overflow-y-auto overflow-x-hidden p-6 custom-scrollbar">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10 pl-2">
        <div className="w-9 h-9 bg-gradient-to-br from-[#14B8A6] to-[#A78BFA] rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-brand/20 font-heading text-lg">
          S
        </div>
        <span className="font-heading font-extrabold text-2xl tracking-tight text-text-1">
          subly
        </span>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-8">
        {NAV_GROUPS.map((group, gIdx) => (
          <div key={gIdx}>
            <h4 className="text-[11px] font-bold text-text-3 uppercase tracking-wider mb-3 pl-2">
              {group.title}
            </h4>
            <div className="space-y-1">
              {group.items.map((item, idx) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={idx}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                      isActive
                        ? 'bg-brand-glow text-brand shadow-[inset_4px_0_0_0_#14B8A6]'
                        : 'text-text-3 hover:bg-bg-raised hover:text-text-1'
                    }`}
                  >
                    <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                    <span className={`font-semibold text-sm ${isActive ? 'text-text-1' : ''}`}>
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Profile / Logout */}
      <div className="mt-8 pt-6 border-t border-bg-border space-y-2">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-text-3 hover:bg-red-glow hover:text-red transition-all"
        >
          <LogOut size={18} />
          <span className="font-semibold text-sm">Log Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-bg-base text-text-2">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[280px] h-screen sticky top-0 border-r border-bg-border bg-bg-surface/50 backdrop-blur-xl z-40">
        <SidebarContent />
      </aside>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="fixed top-0 left-0 bottom-0 w-[280px] bg-bg-surface border-r border-bg-border shadow-2xl z-50 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 border-b border-bg-border bg-bg-surface/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#14B8A6] to-[#A78BFA] rounded-lg flex items-center justify-center font-bold text-white font-heading text-sm">
              S
            </div>
            <span className="font-heading font-bold text-xl text-text-1">subly</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-text-2 hover:bg-bg-raised rounded-lg"
          >
            <Menu size={24} />
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
