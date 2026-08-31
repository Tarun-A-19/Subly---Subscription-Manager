import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Trash2, Shield, Mail, Users, BarChart3, Activity } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function AdminPage() {
 const [search, setSearch] = useState('');
 const [page, setPage] = useState(1);
 const [deleteConfirm, setDeleteConfirm] = useState(null);
 const [deleteInput, setDeleteInput] = useState('');
 const qc = useQueryClient();

 const { data: stats } = useQuery({
 queryKey: ['admin-stats'],
 queryFn: () => api.get('/admin/stats').then(r => r.data),
 });

 const { data: users, isLoading } = useQuery({
 queryKey: ['admin-users', page, search],
 queryFn: () => api.get(`/admin/users?page=${page}&limit=20&search=${search}`).then(r => r.data),
 keepPreviousData: true,
 });

 const deleteMutation = useMutation({
 mutationFn: (userId) => api.delete(`/admin/users/${userId}`),
 onSuccess: () => {
 toast.success('User deleted permanently');
 qc.invalidateQueries(['admin-users']);
 qc.invalidateQueries(['admin-stats']);
 setDeleteConfirm(null);
 setDeleteInput('');
 },
 onError: (err) => toast.error(err.response?.data?.detail || 'Delete failed'),
 });

 const planMutation = useMutation({
 mutationFn: ({ userId, plan }) => api.patch(`/admin/users/${userId}/plan?plan=${plan}`),
 onSuccess: () => {
 toast.success('Plan updated');
 qc.invalidateQueries(['admin-users']);
 },
 });

 const planBadgeStyle = (plan, isSelected) => ({
 padding: '3px 8px',
 borderRadius: 6,
 fontSize: 11,
 fontWeight: 600,
 cursor: 'pointer',
 transition: 'all 0.15s',
 border: isSelected ? '1px solid' : '1px solid transparent',
 ...(plan === 'free' ? {
 background: isSelected ? 'rgba(107,114,128,0.2)' : 'transparent',
 color: isSelected ? '#9CA3AF' : '#4B5563',
 borderColor: isSelected ? 'rgba(107,114,128,0.4)' : 'transparent',
 } : plan === 'pro' ? {
 background: isSelected ? 'rgba(124,58,237,0.2)' : 'transparent',
 color: isSelected ? '#A78BFA' : '#4B5563',
 borderColor: isSelected ? 'rgba(124,58,237,0.4)' : 'transparent',
 } : {
 background: isSelected ? 'rgba(16,185,129,0.2)' : 'transparent',
 color: isSelected ? '#10B981' : '#4B5563',
 borderColor: isSelected ? 'rgba(16,185,129,0.4)' : 'transparent',
 }),
 });

 return (
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
 {/* Header */}
 <div className="mb-8">
 <div className="flex items-center gap-3 mb-2">
 <Shield className="w-7 h-7 text-emerald-500-light" />
 <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-primary tracking-tighter">
 Admin Panel
 </h1>
 </div>
 <p className="text-secondary font-semibold uppercase tracking-widest text-xs md:text-sm">
 Manage users and application data
 </p>
 </div>

 {/* Real stats from actual DB */}
 {stats && (
 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
 {[
 { label: 'Total Users', value: stats.total_users, icon: Users, color: '#FFFFFF' },
 { label: 'Active Subs', value: stats.active_subscriptions, icon: BarChart3, color: '#A78BFA' },
 { label: 'Gmail Connected', value: stats.users_with_gmail, icon: Mail, color: '#10B981' },
 { label: 'Tracking Sessions', value: stats.tracking_sessions, icon: Activity, color: '#F59E0B' },
 ].map((s, i) => (
 <motion.div
 key={i}
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: i * 0.08 }}
 style={{
 background: 'rgba(15,15,30,0.8)',
 border: '1px solid var(--color-border-subtle)',
 borderRadius: 14,
 padding: '20px 24px',
 }}
 >
 <div className="flex items-center gap-2 mb-2">
 <s.icon className="w-4 h-4" style={{ color: s.color, opacity: 0.6 }} />
 <span style={{ color: '#7B7B96', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
 {s.label}
 </span>
 </div>
 <span style={{ color: s.color, fontSize: 32, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace" }}>
 {s.value}
 </span>
 </motion.div>
 ))}
 </div>
 )}

 {/* Search bar */}
 <div className="relative mb-6">
 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary" />
 <input
 type="text"
 placeholder="Search users by email..."
 value={search}
 onChange={(e) => { setSearch(e.target.value); setPage(1); }}
 className="w-full bg-[rgba(15,15,30,0.8)] border border-white/8 rounded-[10px] text-white py-3 pl-10 pr-4 text-sm outline-none focus:border-brand/30 transition-colors"
 style={{ fontFamily: 'Inter, sans-serif' }}
 />
 </div>

 {/* User table */}
 <div
 style={{
 background: 'rgba(15,15,30,0.6)',
 border: '1px solid var(--color-border-subtle)',
 borderRadius: 16,
 overflow: 'hidden',
 }}
 >
 {/* Table header */}
 <div
 className="grid gap-4 px-6 py-3"
 style={{
 gridTemplateColumns: '2fr 1fr 80px 100px 100px',
 borderBottom: '1px solid var(--color-border-subtle)',
 }}
 >
 {['Email', 'Plan', 'Subs', 'Gmail', 'Actions'].map((h) => (
 <span key={h} style={{ color: '#7B7B96', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
 {h}
 </span>
 ))}
 </div>

 {/* Rows */}
 {isLoading ? (
 Array(5).fill(0).map((_, i) => (
 <div key={i} className="h-16 animate-pulse" style={{ background: i % 2 === 0 ? 'var(--color-border-subtle)' : 'transparent' }} />
 ))
 ) : (
 <AnimatePresence>
 {users?.users?.map((user, i) => (
 <motion.div
 key={user.id}
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 transition={{ delay: i * 0.03 }}
 className="grid gap-4 px-6 py-4 items-center hover:bg-surface/[0.02] transition-colors"
 style={{
 gridTemplateColumns: '2fr 1fr 80px 100px 100px',
 borderBottom: '1px solid var(--color-border-subtle)',
 }}
 >
 {/* Email */}
 <div className="flex items-center gap-3 min-w-0">
 <div
 className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
 style={{ background: 'linear-gradient(135deg, #7C3AED, #5B21B6)' }}
 >
 {user.email[0].toUpperCase()}
 </div>
 <div className="min-w-0">
 <div className="flex items-center gap-2">
 <span className="text-sm font-semibold text-primary truncate">{user.email}</span>
 {user.is_admin && (
 <Shield className="w-3 h-3 text-amber-400 shrink-0" />
 )}
 </div>
 <span className="text-[10px] text-secondary">
 Joined {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
 </span>
 </div>
 </div>

 {/* Plan selector */}
 <div className="flex gap-1">
 {['free', 'pro', 'team'].map((plan) => (
 <button
 key={plan}
 onClick={() => planMutation.mutate({ userId: user.id, plan })}
 style={planBadgeStyle(plan, user.plan === plan)}
 >
 {plan.charAt(0).toUpperCase() + plan.slice(1)}
 </button>
 ))}
 </div>

 {/* Sub count */}
 <span className="text-sm font-mono text-secondary text-center">
 {user.active_subscriptions}
 </span>

 {/* Gmail status */}
 <div className="flex items-center gap-1.5">
 <div
 className="w-2 h-2 rounded-full"
 style={{ background: user.gmail_connected ? '#10B981' : '#374151' }}
 />
 <span className="text-xs text-secondary">
 {user.gmail_connected ? 'Yes' : 'No'}
 </span>
 </div>

 {/* Actions */}
 <div>
 <button
 onClick={() => setDeleteConfirm(user)}
 disabled={user.is_admin}
 title={user.is_admin ? 'Cannot delete admin' : 'Delete user'}
 className="flex items-center gap-1 transition-colors"
 style={{
 background: user.is_admin ? 'rgba(107,114,128,0.1)' : 'rgba(239,68,68,0.1)',
 border: user.is_admin ? '1px solid rgba(107,114,128,0.2)' : '1px solid rgba(239,68,68,0.3)',
 color: user.is_admin ? '#4B5563' : '#EF4444',
 borderRadius: 6,
 padding: '5px 10px',
 cursor: user.is_admin ? 'not-allowed' : 'pointer',
 fontSize: 12,
 fontWeight: 600,
 }}
 >
 <Trash2 className="w-3 h-3" />
 Delete
 </button>
 </div>
 </motion.div>
 ))}
 </AnimatePresence>
 )}
 </div>

 {/* Pagination */}
 {users && users.pages > 1 && (
 <div className="flex justify-center gap-2 mt-6">
 {Array.from({ length: users.pages }, (_, i) => i + 1).map((p) => (
 <button
 key={p}
 onClick={() => setPage(p)}
 className="transition-colors"
 style={{
 background: p === page ? '#7C3AED' : 'rgba(15,15,30,0.8)',
 border: `1px solid ${p === page ? '#7C3AED' : 'var(--color-border-subtle)'}`,
 color: p === page ? 'white' : '#9CA3AF',
 borderRadius: 6,
 padding: '6px 12px',
 cursor: 'pointer',
 fontFamily: 'Inter, sans-serif',
 fontSize: 13,
 }}
 >
 {p}
 </button>
 ))}
 </div>
 )}

 {/* Delete Confirmation Modal */}
 <AnimatePresence>
 {deleteConfirm && (
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 className="fixed inset-0 z-50 flex items-center justify-center px-4"
 onClick={(e) => { if (e.target === e.currentTarget) setDeleteConfirm(null); }}
 style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
 >
 <motion.div
 initial={{ opacity: 0, scale: 0.95 }}
 animate={{ opacity: 1, scale: 1 }}
 exit={{ opacity: 0, scale: 0.95 }}
 style={{
 background: '#0F0F1E',
 border: '1px solid rgba(239,68,68,0.3)',
 borderRadius: 16,
 padding: 32,
 width: '100%',
 maxWidth: 420,
 }}
 >
 <h2 className="text-xl font-heading font-bold text-primary mb-3">
 Delete Account
 </h2>
 <p className="text-sm text-secondary mb-6">
 You are about to permanently delete{' '}
 <span className="text-white font-semibold">{deleteConfirm.email}</span>{' '}
 and all their data. This cannot be undone.
 </p>

 <div className="mb-6">
 <label className="block text-xs font-semibold text-red-400 uppercase tracking-wider mb-2">
 Type DELETE to confirm
 </label>
 <input
 type="text"
 value={deleteInput}
 onChange={(e) => setDeleteInput(e.target.value)}
 placeholder="DELETE"
 autoFocus
 className="w-full bg-[rgba(22,22,42,0.9)] border border-red-500/30 rounded-lg text-white py-2.5 px-3.5 text-sm outline-none focus:border-red-500/50"
 style={{ fontFamily: 'Inter, sans-serif' }}
 />
 </div>

 <div className="flex gap-3">
 <button
 onClick={() => { setDeleteConfirm(null); setDeleteInput(''); }}
 className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors"
 style={{
 background: 'transparent',
 border: '1px solid var(--color-border-subtle)',
 color: '#9CA3AF',
 cursor: 'pointer',
 }}
 >
 Cancel
 </button>
 <button
 onClick={() => deleteMutation.mutate(deleteConfirm.id)}
 disabled={deleteInput !== 'DELETE' || deleteMutation.isPending}
 className="flex-1 py-2.5 rounded-lg text-sm font-bold transition-colors"
 style={{
 background: deleteInput === 'DELETE' ? '#EF4444' : 'rgba(239,68,68,0.2)',
 border: 'none',
 color: 'white',
 cursor: deleteInput === 'DELETE' ? 'pointer' : 'not-allowed',
 }}
 >
 {deleteMutation.isPending ? 'Deleting...' : 'Delete Permanently'}
 </button>
 </div>
 </motion.div>
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 );
}
