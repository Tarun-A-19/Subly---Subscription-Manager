import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, RefreshCw } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

export default function CancelledPage() {
 const queryClient = useQueryClient();

 const { data: subscriptions = [], isLoading } = useQuery({
 queryKey: ['subscriptions'],
 queryFn: async () => { const { data } = await api.get('/subscriptions'); return data; },
 });

 const restoreMutation = useMutation({
 mutationFn: async (id) => { await api.post(`/subscriptions/${id}/restore`); },
 onSuccess: () => {
 queryClient.invalidateQueries(['subscriptions']);
 toast.success('Subscription restored successfully!');
 },
 });

 const cancelledSubs = subscriptions.filter(s => !s.is_active);

 const totalSavedAllTime = cancelledSubs.reduce((total, sub) => {
 if (!sub.killed_at) return total;
 const killedDate = new Date(sub.killed_at);
 const now = new Date();
 const monthsAgo = Math.max(1,
 (now.getFullYear() - killedDate.getFullYear()) * 12 +
 (now.getMonth() - killedDate.getMonth())
 );
 return total + (sub.price * monthsAgo);
 }, 0);

 return (
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[80vh] flex flex-col pb-12">
 <div className="text-center mb-12 md:mb-16 pt-4 md:pt-8 relative">
 <h1 className="text-4xl md:text-5xl font-heading font-extrabold text-primary tracking-tighter mb-4">
 Cancelled Subscriptions
 </h1>
 <p className="text-secondary font-semibold uppercase tracking-widest text-sm md:text-base mb-8">
 Subscriptions you've cancelled. Your savings are tracked here.
 </p>
 
 {totalSavedAllTime > 0 && (
 <div className="inline-block glass-elevated px-8 py-4 rounded-[2rem]" style={{ boxShadow: '0 0 30px rgba(16,185,129,0.12)', borderColor: 'rgba(16,185,129,0.2)' }}>
 <p className="text-xs font-semibold text-emerald uppercase tracking-widest mb-1">Total Saved To Date</p>
 <div className="text-4xl md:text-5xl font-mono font-bold text-emerald">
 {cancelledSubs[0]?.currency || '$'}{totalSavedAllTime.toFixed(2)}
 </div>
 </div>
 )}
 </div>

 {!isLoading && cancelledSubs.length === 0 ? (
 <div className="flex-1 flex flex-col items-center justify-center text-center max-w-md mx-auto">
 <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mb-6 border" style={{ borderColor: 'var(--color-border-subtle)' }}>
 <CreditCard className="w-8 h-8 text-secondary" />
 </div>
 <h3 className="text-2xl font-heading font-bold text-primary mb-3">No cancelled subscriptions yet.</h3>
 <p className="text-secondary">When you cancel a subscription from your dashboard, it appears here along with your tracked savings.</p>
 </div>
 ) : (
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
 <AnimatePresence>
 {cancelledSubs.map((sub, i) => {
 const killedDate = sub.killed_at ? new Date(sub.killed_at) : new Date();
 const now = new Date();
 const monthsAgo = Math.max(1,
 (now.getFullYear() - killedDate.getFullYear()) * 12 +
 (now.getMonth() - killedDate.getMonth())
 );
 const saved = sub.price * monthsAgo;

 return (
 <motion.div key={sub.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
 <Card className="relative overflow-hidden hover:border-emerald/30 transition-colors flex flex-col h-full">
 <h3 className="text-xl font-heading font-bold text-secondary line-through decoration-red/50 decoration-2 mb-4 truncate" title={sub.name}>{sub.name}</h3>
 <div className="space-y-3 mb-6 flex-1">
 <div className="flex justify-between text-sm">
 <span className="text-secondary font-semibold">Cancelled on:</span>
 <span className="text-primary font-mono">{killedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
 </div>
 <div className="flex justify-between text-sm">
 <span className="text-secondary font-semibold">Monthly Cost:</span>
 <span className="text-primary font-mono">{sub.currency || '$'}{sub.price.toFixed(2)}</span>
 </div>
 <div className="flex justify-between text-sm pt-3 border-t" style={{ borderColor: 'var(--color-border-subtle)' }}>
 <span className="text-emerald font-bold">Saved Since Cancelling:</span>
 <span className="text-emerald font-mono font-bold">{sub.currency || '$'}{saved.toFixed(2)}</span>
 </div>
 </div>
 <Button 
 variant="ghost" 
 className="w-full text-secondary hover:text-emerald hover:bg-emerald-glow flex items-center justify-center gap-2"
 onClick={() => restoreMutation.mutate(sub.id)}
 disabled={restoreMutation.isLoading}
 >
 <RefreshCw className="w-4 h-4" /> Restore Subscription
 </Button>
 </Card>
 </motion.div>
 );
 })}
 </AnimatePresence>
 </div>
 )}
 </div>
 );
}
