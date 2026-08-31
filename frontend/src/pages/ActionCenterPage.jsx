import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
 CreditCard, PlusCircle, XCircle, Clock, ExternalLink, Search,
 Smartphone, AlertCircle, Check, ChevronRight, Zap, ArrowRight,
 Wifi, Phone, Globe, X, Shield
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import api from '../api/axios';
import { useRazorpay } from '../hooks/usePayment';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal';
import { getBrandInfo } from '../utils/brandIcons';

const TABS = [
 { key: 'pay', label: 'Pay Bills', icon: CreditCard },
 { key: 'start', label: 'Start New', icon: PlusCircle },
 { key: 'cancel', label: 'Cancel', icon: XCircle },
];

// ─── Cancel Modal ────────────────────────────────────────────────

function CancelModal({ subscription, onClose, onCancelled }) {
 const [step, setStep] = useState(1);
 const queryClient = useQueryClient();

 const { data: instructions } = useQuery({
 queryKey: ['cancel', 'instructions', subscription.name],
 queryFn: () => api.get(`/cancel/instructions/${encodeURIComponent(subscription.name)}`).then(r => r.data),
 enabled: step === 2,
 });

 const confirmMutation = useMutation({
 mutationFn: () => api.post(`/cancel/confirm/${subscription.id}`).then(r => r.data),
 onSuccess: () => {
 queryClient.invalidateQueries(['subscriptions']);
 toast.success(`${subscription.name} cancelled successfully`);
 onCancelled?.();
 onClose();
 }
 });

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
 <motion.div
 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
 className="absolute inset-0 bg-black/80 backdrop-blur-sm"
 onClick={onClose}
 />
 <motion.div
 initial={{ opacity: 0, scale: 0.95, y: 20 }}
 animate={{ opacity: 1, scale: 1, y: 0 }}
 exit={{ opacity: 0, scale: 0.95, y: 20 }}
 className="relative w-full max-w-lg bg-surface border border-subtle rounded-2xl shadow-2xl overflow-hidden"
 >
 <button
 onClick={onClose}
 className="absolute top-4 right-4 z-10 w-8 h-8 bg-black/50 hover:bg-red/80 text-white rounded-full flex items-center justify-center transition-colors"
 >
 <X className="w-5 h-5" />
 </button>

 <div className="p-6 md:p-8">
 <AnimatePresence mode="wait">
 {step === 1 && (
 <motion.div key="s1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
 <div className="text-center mb-6">
 <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red/10 border border-red/20 flex items-center justify-center">
 <AlertCircle className="w-8 h-8 text-red-400" />
 </div>
 <h2 className="text-xl font-heading font-bold text-primary mb-1">
 Cancel {subscription.name}?
 </h2>
 <p className="text-secondary text-sm">
 You're paying <span className="text-primary font-bold">₹{subscription.price}/{subscription.billing_cycle === 'yearly' ? 'year' : 'mo'}</span> for this subscription.
 </p>
 </div>
 <div className="flex gap-3">
 <Button variant="secondary" className="flex-1" onClick={onClose}>
 Keep it
 </Button>
 <Button variant="danger" className="flex-1" onClick={() => setStep(2)}>
 Yes, help me cancel
 </Button>
 </div>
 </motion.div>
 )}

 {step === 2 && (
 <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
 <h2 className="text-lg font-heading font-bold text-primary mb-4">
 How to cancel {subscription.name}
 </h2>

 {instructions ? (
 <>
 <div className="space-y-3 mb-6">
 {instructions.steps?.map((step, i) => (
 <div key={i} className="flex gap-3 items-start">
 <div className="w-6 h-6 rounded-full bg-brand/20 text-emerald-500 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
 {i + 1}
 </div>
 <p className="text-sm text-secondary">{step}</p>
 </div>
 ))}
 </div>

 {instructions.refund_policy && (
 <div className="p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/20 mb-4">
 <p className="text-xs text-yellow-300">
 <Shield className="w-3 h-3 inline mr-1" />
 {instructions.refund_policy}
 </p>
 </div>
 )}

 <div className="flex gap-3">
 {instructions.url && (
 <a
 href={instructions.url}
 target="_blank"
 rel="noopener noreferrer"
 className="flex-1"
 >
 <Button variant="secondary" className="w-full">
 <ExternalLink className="w-4 h-4 mr-2" />
 Open {subscription.name}
 </Button>
 </a>
 )}
 <Button
 onClick={() => confirmMutation.mutate()}
 isLoading={confirmMutation.isPending}
 className="flex-1"
 >
 <Check className="w-4 h-4 mr-2" />
 I've cancelled it
 </Button>
 </div>
 </>
 ) : (
 <div className="text-center py-8">
 <motion.div
 animate={{ rotate: 360 }}
 transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
 className="w-8 h-8 mx-auto mb-4 border-2 border-brand border-t-transparent rounded-full"
 />
 <p className="text-secondary text-sm">Loading cancellation instructions...</p>
 </div>
 )}
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 </motion.div>
 </div>
 );
}


// ─── Main Page ───────────────────────────────────────────────────

export default function ActionCenterPage() {
 const [activeTab, setActiveTab] = useState('pay');
 const [cancelTarget, setCancelTarget] = useState(null);
 const [searchQuery, setSearchQuery] = useState('');
 const navigate = useNavigate();
 const queryClient = useQueryClient();
 const { initiatePayment, isLoading: paymentLoading } = useRazorpay();
 const [payingSub, setPayingSub] = useState(null);

 // Pay UPI Subscription mutation
 const payUpiMutation = useMutation({
 mutationFn: (subId) => api.post(`/subscriptions/${subId}/pay`).then(r => r.data),
 onSuccess: () => {
 queryClient.invalidateQueries(['subscriptions']);
 queryClient.invalidateQueries(['subscription-events']);
 toast.success('Payment successful via UPI!');
 setPayingSub(null);
 },
 onError: () => {
 toast.error('Payment verification failed.');
 setPayingSub(null);
 }
 });

 // Fetch subscriptions
 const { data: subsData } = useQuery({
 queryKey: ['subscriptions'],
 queryFn: () => api.get('/subscriptions').then(r => r.data),
 });

 // Fetch mobile plans
 const { data: myMobile } = useQuery({
 queryKey: ['mobile', 'my-plans'],
 queryFn: () => api.get('/mobile/my-plans').then(r => r.data),
 });

 // Gmail scan mutation
 const scanMutation = useMutation({
 mutationFn: () => api.post('/detection/scan-gmail').then(r => r.data),
 onSuccess: (data) => {
 toast.success(`Found ${data.new_detections || 0} new subscriptions!`);
 },
 onError: () => {
 toast.error('Gmail scan failed — make sure Gmail is connected');
 }
 });

 const activeSubs = subsData?.filter(s => s.is_active) || [];
 const upiSubs = activeSubs.filter(s => s.payable_in_subly);
 const externalSubs = activeSubs.filter(s => !s.payable_in_subly);
 const mobilePlans = myMobile?.mobile_plans || [];

 // Known streaming services for "Start New"
 const KNOWN_SERVICES = [
 { name: 'Netflix', url: 'https://www.netflix.com', category: 'Streaming', price: 149 },
 { name: 'Spotify', url: 'https://www.spotify.com/premium/', category: 'Music', price: 119 },
 { name: 'Amazon Prime', url: 'https://www.amazon.in/prime', category: 'Streaming', price: 179 },
 { name: 'Disney+ Hotstar', url: 'https://www.hotstar.com/subscribe', category: 'Streaming', price: 149 },
 { name: 'YouTube Premium', url: 'https://www.youtube.com/premium', category: 'Streaming', price: 129 },
 { name: 'Apple TV+', url: 'https://tv.apple.com', category: 'Streaming', price: 99 },
 { name: 'GitHub Pro', url: 'https://github.com/settings/billing', category: 'Developer', price: 400 },
 { name: 'Notion Plus', url: 'https://www.notion.so/pricing', category: 'Productivity', price: 640 },
 { name: 'Adobe Creative Cloud', url: 'https://www.adobe.com/creativecloud.html', category: 'Design', price: 1675 },
 { name: 'Google One', url: 'https://one.google.com', category: 'Storage', price: 130 },
 { name: 'ChatGPT Plus', url: 'https://chat.openai.com', category: 'AI', price: 1650 },
 { name: 'Zee5', url: 'https://www.zee5.com', category: 'Streaming', price: 99 },
 { name: 'SonyLIV', url: 'https://www.sonyliv.com', category: 'Streaming', price: 399 },
 { name: 'JioCinema', url: 'https://www.jiocinema.com', category: 'Streaming', price: 29 },
 { name: 'Canva Pro', url: 'https://www.canva.com/pricing', category: 'Design', price: 500 },
 { name: 'Figma', url: 'https://www.figma.com/pricing', category: 'Design', price: 1100 },
 { name: 'Slack Pro', url: 'https://slack.com/pricing', category: 'Productivity', price: 600 },
 { name: 'LinkedIn Premium', url: 'https://www.linkedin.com/premium', category: 'Career', price: 1250 },
 ];

 const filteredServices = KNOWN_SERVICES.filter(s =>
 s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
 s.category.toLowerCase().includes(searchQuery.toLowerCase())
 );

 return (
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
 {/* Header */}
 <div className="mb-8">
 <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-primary tracking-tighter mb-2">
 Manage
 </h1>
 <p className="text-secondary font-semibold uppercase tracking-widest text-xs md:text-sm">
 Pay, start, or cancel subscriptions
 </p>
 </div>

 {/* Tabs */}
 <div className="flex gap-2 mb-8 bg-surface p-1.5 rounded-2xl w-fit border border-subtle">
 {TABS.map(({ key, label, icon: Icon }) => (
 <button
 key={key}
 onClick={() => setActiveTab(key)}
 className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
 activeTab === key
 ? 'bg-brand text-white shadow-lg'
 : 'text-secondary hover:text-primary hover:bg-surface-elevated'
 }`}
 >
 <Icon className="w-4 h-4" />
 {label}
 </button>
 ))}
 </div>

 <AnimatePresence mode="wait">
 {/* ─── TAB 1: PAY BILLS ──────────────────────────────── */}
 {activeTab === 'pay' && (
 <motion.div key="pay" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
 {/* Mobile Plans - payable via Subly */}
 {mobilePlans.length > 0 && (
 <div className="mb-8">
 <h2 className="text-lg font-heading font-bold text-primary mb-4 flex items-center gap-2">
 <Smartphone className="w-5 h-5 text-emerald-500" />
 Mobile Plans
 <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">Pay via Subly</span>
 </h2>
 <div className="space-y-3">
 {mobilePlans.map(plan => (
 <Card key={plan.id} variant="elevated" className="flex items-center justify-between gap-4 p-4">
 <div className="flex items-center gap-4">
 <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand to-brand-light flex items-center justify-center text-white">
 <Phone className="w-5 h-5" />
 </div>
 <div>
 <p className="font-bold text-primary capitalize">{plan.carrier} {plan.plan_type}</p>
 <p className="text-xs text-secondary">{plan.phone_number}</p>
 </div>
 </div>
 <div className="flex items-center gap-4">
 <div className="text-right">
 <p className="font-heading font-extrabold text-primary">₹{plan.price}</p>
 {plan.days_remaining !== null && (
 <p className={`text-xs font-semibold ${
 plan.days_remaining < 7 ? 'text-red-400' : plan.days_remaining < 14 ? 'text-yellow-400' : 'text-emerald-400'
 }`}>
 {plan.days_remaining === 0 ? 'Due today!' : `${plan.days_remaining} days left`}
 </p>
 )}
 </div>
 <Button
 size="sm"
 onClick={() => navigate('/recharge')}
 >
 <Zap className="w-4 h-4 mr-1" /> Recharge
 </Button>
 </div>
 </Card>
 ))}
 </div>
 </div>
 )}

 {/* UPI Merchant Subscriptions */}
 {upiSubs.length > 0 && (
 <div className="mb-8">
 <h2 className="text-lg font-heading font-bold text-primary mb-4 flex items-center gap-2">
 <Shield className="w-5 h-5 text-brand" />
 Local Merchants
 <span className="text-xs px-2 py-0.5 rounded-full bg-brand/10 text-brand font-bold">Pay via UPI</span>
 </h2>
 <div className="space-y-3">
  {upiSubs.map(sub => {
    const brand = getBrandInfo(sub.name);
    return (
      <Card key={sub.id} variant="elevated" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-[14px] flex items-center justify-center text-xl font-bold"
            style={{ backgroundColor: `${brand.color}20`, color: brand.color, border: `1px solid ${brand.color}40` }}
          >
            {brand.emoji}
          </div>
          <div>
            <p className="font-bold text-text-1">{sub.name}</p>
            <p className="text-xs text-text-3 font-mono">{sub.merchant_upi_vpa}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <div className="text-right">
            <p className="font-heading font-extrabold text-text-1">₹{sub.price}</p>
          </div>
  <Button
  size="sm"
  disabled={payUpiMutation.isPending && payingSub === sub.id}
  onClick={() => {
  setPayingSub(sub.id);
  payUpiMutation.mutate(sub.id);
  }}
  >
  {(payUpiMutation.isPending && payingSub === sub.id) ? 'Verifying...' : 'Pay Now'}
  </Button>
  </div>
  </Card>
  );
  })}
 </div>
 </div>
 )}

 {/* Streaming Subscriptions - external links */}
 <div>
 <h2 className="text-lg font-heading font-bold text-primary mb-4 flex items-center gap-2">
 <Globe className="w-5 h-5 text-blue-400" />
 Streaming & SaaS
 <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-bold">Pay on service website</span>
 </h2>
 {externalSubs.length > 0 ? (
 <div className="space-y-3">
  {externalSubs.map(sub => {
    const service = KNOWN_SERVICES.find(s => sub.name.toLowerCase().includes(s.name.toLowerCase()));
    const brand = getBrandInfo(sub.name);
    return (
      <Card key={sub.id} variant="default" className="flex items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-[14px] flex items-center justify-center text-xl font-bold shadow-sm"
            style={{ backgroundColor: `${brand.color}20`, color: brand.color, border: `1px solid ${brand.color}40` }}
          >
            {brand.emoji}
          </div>
          <div>
            <p className="font-bold text-text-1">{sub.name}</p>
            <p className="text-xs text-text-3">{sub.category || brand.category || 'Subscription'}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <p className="font-heading font-extrabold text-text-1">₹{sub.price}<span className="text-xs text-text-3 font-normal">/{sub.billing_cycle === 'yearly' ? 'yr' : 'mo'}</span></p>
 {service?.url ? (
 <a href={service.url} target="_blank" rel="noopener noreferrer">
 <Button variant="secondary" size="sm">
 <ExternalLink className="w-4 h-4 mr-1" /> Manage
 </Button>
 </a>
 ) : (
 <Button variant="ghost" size="sm" disabled>
 <ExternalLink className="w-4 h-4 mr-1" /> Manage
 </Button>
 )}
 </div>
 </Card>
 );
 })}
 </div>
 ) : (
 <Card className="text-center py-8">
 <p className="text-secondary">No active subscriptions found. Add some from the "Start New" tab!</p>
 </Card>
 )}
 </div>
 </motion.div>
 )}

 {/* ─── TAB 2: START NEW ──────────────────────────────── */}
 {activeTab === 'start' && (
 <motion.div key="start" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
 {/* Add Mobile Plan */}
 <Card variant="glow" className="mb-8">
 <div className="flex items-center justify-between mb-4">
 <h2 className="text-lg font-heading font-bold text-primary flex items-center gap-2">
 <Smartphone className="w-5 h-5 text-emerald-500" />
 Add Mobile Plan
 </h2>
 <Button size="sm" onClick={() => navigate('/recharge')}>
 <Zap className="w-4 h-4 mr-1" /> Add & Recharge
 </Button>
 </div>
 <p className="text-secondary text-sm">
 Track your mobile plan and get AI recommendations for better deals.
 We'll also remind you before your plan expires.
 </p>
 </Card>

 {/* Browse Streaming Services */}
 <div className="mb-6">
 <h2 className="text-lg font-heading font-bold text-primary mb-4">Add Streaming Subscription</h2>
 <div className="relative mb-4">
 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary" />
 <input
 type="text"
 value={searchQuery}
 onChange={e => setSearchQuery(e.target.value)}
 placeholder="Search services..."
 className="w-full bg-surface border border-subtle rounded-xl pl-11 pr-4 py-3 text-primary placeholder-text-3 focus:outline-none focus:border-brand transition-colors"
 />
 </div>
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
  {filteredServices.map(service => {
    const brand = getBrandInfo(service.name);
    return (
      <a
        key={service.name}
        href={service.url}
        target="_blank"
        rel="noopener noreferrer"
        className="p-4 glass-elevated border border-bg-border hover:border-brand/50 transition-all flex items-center justify-between group"
      >
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold group-hover:scale-110 transition-transform"
            style={{ backgroundColor: `${brand.color}20`, color: brand.color }}
          >
            {brand.emoji}
          </div>
          <div>
            <p className="font-bold text-text-1 group-hover:text-brand transition-colors">{service.name}</p>
            <p className="text-xs text-text-3">
              {service.category} • ₹{service.price}/mo
            </p>
          </div>
        </div>
 <ExternalLink className="w-4 h-4 text-text-3 group-hover:text-brand transition-colors" />
 </a>
 );
 })}
 </div>
 </div>

 {/* Scan for missing */}
 <Card variant="elevated" className="text-center relative overflow-hidden">
 <AnimatePresence mode="wait">
 {scanMutation.isPending ? (
 <motion.div
 key="scanning"
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 className="py-8"
 >
 <div className="relative w-24 h-24 mx-auto mb-6">
 <div className="absolute inset-0 border-2 border-brand rounded-full opacity-20" />
 <div className="absolute inset-0 border-2 border-brand rounded-full animate-pulse-radar" />
 <div className="absolute inset-0 border-2 border-brand rounded-full animate-pulse-radar" style={{ animationDelay: '1s' }} />
 <div className="absolute inset-0 flex items-center justify-center">
 <Search className="w-8 h-8 text-emerald-500" />
 </div>
 </div>
 <h3 className="text-xl font-heading font-bold text-primary mb-2">Scanning Inbox...</h3>
 <p className="text-secondary text-sm animate-pulse">Looking for subscription receipts</p>
 </motion.div>
 ) : (
 <motion.div
 key="idle"
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 >
 <h3 className="font-heading font-bold text-primary mb-2">Missing a subscription?</h3>
 <p className="text-secondary text-sm mb-4">Scan your Gmail for subscription receipts we may have missed.</p>
 <Button
 variant="secondary"
 onClick={() => scanMutation.mutate()}
 >
 <Search className="w-4 h-4 mr-2" />
 Scan Gmail
 </Button>
 </motion.div>
 )}
 </AnimatePresence>
 </Card>
 </motion.div>
 )}

 {/* ─── TAB 3: CANCEL ─────────────────────────────────── */}
 {activeTab === 'cancel' && (
 <motion.div key="cancel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
 <h2 className="text-lg font-heading font-bold text-primary mb-4">Active Subscriptions</h2>
 {activeSubs.length > 0 ? (
 <div className="space-y-3">
  {activeSubs.map(sub => {
    const brand = getBrandInfo(sub.name);
    return (
      <Card key={sub.id} variant="default" className="flex items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-[14px] flex items-center justify-center text-xl font-bold"
            style={{ backgroundColor: `${brand.color}20`, color: brand.color }}
          >
            {brand.emoji}
          </div>
          <div>
            <p className="font-bold text-text-1">{sub.name}</p>
            <p className="text-xs text-text-3">
              ₹{sub.price}/{sub.billing_cycle === 'yearly' ? 'year' : 'month'}
              {(sub.category || brand.category) && ` • ${sub.category || brand.category}`}
            </p>
          </div>
        </div>
 <Button variant="danger" size="sm" onClick={() => setCancelTarget(sub)}>
 <XCircle className="w-4 h-4 mr-1" /> Cancel
 </Button>
 </Card>
 );
 })}
 </div>
 ) : (
 <Card className="text-center py-12">
 <Check className="w-12 h-12 mx-auto mb-4 text-emerald-400" />
 <h3 className="text-xl font-heading font-bold text-primary mb-2">No active subscriptions</h3>
 <p className="text-secondary">You don't have any active subscriptions to cancel.</p>
 </Card>
 )}
 </motion.div>
 )}
 </AnimatePresence>

 {/* Cancel Modal */}
 <AnimatePresence>
 {cancelTarget && (
 <CancelModal
 subscription={cancelTarget}
 onClose={() => setCancelTarget(null)}
 onCancelled={() => queryClient.invalidateQueries(['subscriptions'])}
 />
 )}
 </AnimatePresence>
 </div>
 );
}
