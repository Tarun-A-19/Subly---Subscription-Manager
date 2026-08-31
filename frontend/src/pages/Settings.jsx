import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MonitorSmartphone, Smartphone, ShieldAlert, CheckCircle2, XCircle, Moon, Sun, Monitor, LogOut } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import CharacterScene from '../components/character/CharacterScene';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user, logout } = useAuth();
  const { theme, changeTheme } = useTheme();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');

  // Fetch detection status to know what's connected
  const { data: detectionStatus } = useQuery({
    queryKey: ['detection-status'],
    queryFn: async () => {
      const { data } = await api.get('/detection/status');
      return data;
    },
  });

  const handleConnectDesktop = () => {
    const token = localStorage.getItem('access_token');
    if (token) {
      window.location.href = `subly://auth?token=${token}`;
    } else {
      toast.error("No access token found. Please log in first.");
    }
  };

  const handleConnectGmail = () => {
    window.open(`http://${window.location.hostname}:8000/api/v1/gmail/authorize`, '_blank');
  };

  const handleConnectMobile = () => {
    toast('Open the Subly mobile app and log in with the same account to connect.', {
      icon: '📱',
      duration: 4000,
    });
  };

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete('/users/me');
    },
    onSuccess: () => {
      toast.success('Account scheduled for deletion.');
      setShowDeleteConfirm(false);
      logout();
    },
    onError: (err) => {
      toast.error(err.response?.data?.detail || 'Failed to delete account.');
    },
  });

  const integrations = [
    { 
      icon: Mail, 
      name: 'Gmail Receipts', 
      desc: 'Auto-scan email receipts', 
      color: 'text-red', 
      bg: 'bg-red-glow border-red/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]', 
      connected: user?.gmail_connected || false,
      onConnect: handleConnectGmail,
    },
    { 
      icon: MonitorSmartphone, 
      name: 'Desktop Agent', 
      desc: 'Track Mac/Windows usage', 
      color: 'text-brand', 
      bg: 'bg-brand-glow border-brand/30 shadow-[0_0_15px_rgba(20,184,166,0.2)]', 
      connected: detectionStatus?.desktop_agent_connected || false,
      onConnect: handleConnectDesktop,
    },
    { 
      icon: Smartphone, 
      name: 'Mobile App', 
      desc: 'Android app usage tracking', 
      color: 'text-blue-400', 
      bg: 'bg-blue-500/10 border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]', 
      connected: false,
      onConnect: handleConnectMobile,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">Settings</h1>
          <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">Manage your account and integrations</p>
        </div>
        <Button variant="ghost" onClick={logout} className="text-text-3 hover:text-red transition-colors">
          <LogOut className="w-4 h-4 mr-2" /> Log out
        </Button>
      </div>

      <div className="space-y-6">
        {/* Account Profile Card */}
        <Card variant="elevated" className="overflow-hidden">
          <h3 className="text-xl font-heading font-extrabold text-text-1 mb-6 tracking-tight">Profile Details</h3>
          
          <div className="space-y-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-bg-raised/40 border border-bg-border rounded-t-2xl">
              <div>
                <label className="block text-[10px] font-bold text-text-3 uppercase tracking-widest mb-1">Email</label>
                <div className="font-semibold text-text-1">{user?.email || 'email@example.com'}</div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-bg-raised/40 border border-bg-border rounded-b-2xl">
              <div>
                <label className="block text-[10px] font-bold text-text-3 uppercase tracking-widest mb-1">Current Plan</label>
                <div className="flex items-center gap-3">
                  <span className="font-heading font-extrabold text-brand text-lg capitalize">{user?.plan || 'free'}</span>
                  <Badge variant="success">Active</Badge>
                </div>
              </div>
              <Button size="sm" variant="secondary" className="mt-3 sm:mt-0">Upgrade Plan</Button>
            </div>
          </div>
        </Card>

        {/* Integrations (Row list style) */}
        <Card variant="default">
          <h3 className="text-xl font-heading font-extrabold text-text-1 mb-6 tracking-tight">Tracking Integrations</h3>
          <div className="space-y-2">
            {integrations.map((item, i) => (
              <div 
                key={i} 
                className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-[1.5rem] bg-bg-raised/40 border transition-all hover:bg-bg-raised/80 ${
                  item.connected ? 'border-brand/30' : 'border-bg-border hover:border-text-3/50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${item.bg} ${item.color}`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold font-heading text-text-1 text-lg leading-tight">{item.name}</h4>
                    <p className="text-xs font-semibold text-text-3 mt-1">{item.desc}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-end gap-3 shrink-0">
                  {item.connected ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-brand">Connected</span>
                      <CheckCircle2 size={18} className="text-brand" />
                    </div>
                  ) : (
                    <Button variant="secondary" size="sm" onClick={item.onConnect}>
                      Connect
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Appearance */}
        <Card variant="default">
          <h3 className="text-xl font-heading font-extrabold text-text-1 mb-6 tracking-tight">Appearance</h3>
          <div className="grid grid-cols-3 gap-3 max-w-lg">
            <button
              onClick={() => changeTheme('light')}
              className={`flex flex-col items-center gap-2 p-4 rounded-[1.5rem] border-2 transition-all ${
                theme === 'light' ? 'border-brand bg-brand-glow text-brand shadow-[0_0_20px_rgba(20,184,166,0.15)]' : 'border-bg-border bg-bg-raised/40 text-text-3 hover:border-text-3/50'
              }`}
            >
              <Sun size={24} />
              <span className="text-sm font-bold">Light</span>
            </button>
            <button
              onClick={() => changeTheme('dark')}
              className={`flex flex-col items-center gap-2 p-4 rounded-[1.5rem] border-2 transition-all ${
                theme === 'dark' ? 'border-brand bg-brand-glow text-brand shadow-[0_0_20px_rgba(20,184,166,0.15)]' : 'border-bg-border bg-bg-raised/40 text-text-3 hover:border-text-3/50'
              }`}
            >
              <Moon size={24} />
              <span className="text-sm font-bold">Dark</span>
            </button>
            <button
              onClick={() => changeTheme('system')}
              className={`flex flex-col items-center gap-2 p-4 rounded-[1.5rem] border-2 transition-all ${
                theme === 'system' ? 'border-brand bg-brand-glow text-brand shadow-[0_0_20px_rgba(20,184,166,0.15)]' : 'border-bg-border bg-bg-raised/40 text-text-3 hover:border-text-3/50'
              }`}
            >
              <Monitor size={24} />
              <span className="text-sm font-bold">System</span>
            </button>
          </div>
        </Card>

        {/* Danger Zone */}
        <Card className="zombie-card">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-glow border border-red/30 rounded-2xl text-red flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-heading font-extrabold text-red mb-1">Danger Zone</h3>
                <p className="text-xs font-semibold text-text-3 max-w-sm">Permanently delete your account, all subscriptions, and tracking data. This cannot be undone.</p>
              </div>
            </div>
            <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>Delete Account</Button>
          </div>
        </Card>
      </div>

      {/* Delete Modal - Layered Design */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setShowDeleteConfirm(false)} 
              className="absolute inset-0 bg-black/80 backdrop-blur-md" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }} 
              className="relative w-full max-w-md"
            >
              <div className="glass-card border-red/20 rounded-[2rem] overflow-hidden shadow-2xl relative">
                {/* Layered effect behind the modal */}
                <div className="absolute inset-0 bg-gradient-to-b from-red-glow/20 to-bg-base/90 pointer-events-none" />
                
                <div className="w-full h-32 relative z-10 pt-4 flex justify-center">
                  <CharacterScene emotion="worried" />
                </div>
                
                <div className="relative z-20 p-8 pt-0 text-center">
                  <h2 className="text-2xl font-heading font-extrabold text-text-1 mb-2">Are you absolutely sure?</h2>
                  <p className="text-text-3 text-sm font-semibold mb-6">This action cannot be undone. All your savings data will be lost forever.</p>
                  
                  <div className="mb-6 text-left p-4 bg-bg-raised/50 border border-bg-border rounded-[1.5rem]">
                    <label className="block text-[10px] font-bold text-red uppercase tracking-widest mb-2">Type "DELETE" to confirm</label>
                    <input 
                      type="text" 
                      value={deleteInput} 
                      onChange={(e) => setDeleteInput(e.target.value)} 
                      className="w-full bg-bg-raised border border-bg-border rounded-xl px-4 py-3 text-text-1 placeholder-text-3 focus:outline-none focus:border-red transition-colors font-bold tracking-widest" 
                      placeholder="DELETE" 
                    />
                  </div>
                  
                  <div className="flex gap-3">
                    <Button variant="secondary" className="flex-1" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
                    <Button 
                      variant="danger" 
                      className="flex-1 shadow-[0_0_20px_rgba(239,68,68,0.3)]" 
                      disabled={deleteInput !== 'DELETE'}
                      isLoading={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate()}
                    >
                      Delete Forever
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
