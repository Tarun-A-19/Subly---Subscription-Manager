import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/Button';

/**
 * ConfirmModal — Modal for confirming a detected subscription.
 * Pre-fills estimated price, lets user set billing cycle and currency.
 * Redesigned with Subly design system.
 */
export default function ConfirmModal({ detection, onConfirm, onClose }) {
 const [price, setPrice] = useState(detection?.estimated_price || '');
 const [billingCycle, setBillingCycle] = useState('monthly');
 const [currency, setCurrency] = useState(detection?.currency || 'USD');
 const [submitting, setSubmitting] = useState(false);

 const handleSubmit = async (e) => {
 e.preventDefault();
 if (!price || Number(price) <= 0) return;
 setSubmitting(true);
 await onConfirm({
 id: detection.id,
 price: Number(price),
 billing_cycle: billingCycle,
 currency,
 });
 setSubmitting(false);
 };

 return (
 <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 onClick={onClose}
 className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
 />
 <motion.div
 initial={{ scale: 0.9, opacity: 0, y: 20 }}
 animate={{ scale: 1, opacity: 1, y: 0 }}
 exit={{ scale: 0.9, opacity: 0, y: 20 }}
 className="relative bg-surface border border-subtle rounded-card p-6 md:p-8 shadow-2xl w-full max-w-md z-10 flex flex-col"
 >
 {/* Header */}
 <div className="flex justify-between items-center mb-6 border-b border-subtle pb-4">
 <div>
 <h2 className="text-xl md:text-2xl font-heading font-bold text-text-1">
 Confirm Subscription
 </h2>
 <p className="text-xs font-semibold text-text-3 uppercase tracking-widest mt-1">
 {detection?.name}
 </p>
 </div>
 <button
 onClick={onClose}
 className="w-8 h-8 bg-surface-elevated border border-subtle rounded-lg flex items-center justify-center hover:bg-red/20 hover:text-red transition-colors"
 >
 <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
 <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
 </svg>
 </button>
 </div>

 {/* Source badge */}
 <div className="flex items-center gap-2 mb-5">
 <span className="text-[10px] font-semibold uppercase tracking-widest text-text-3">
 Detected via:
 </span>
 <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest bg-brand-glow text-brand border border-brand/30 rounded-full">
 {detection?.source === 'gmail' && '📧 Gmail'}
 {detection?.source === 'desktop' && '🖥️ Desktop'}
 {detection?.source === 'mobile' && '📱 Mobile'}
 </span>
 {detection?.confidence && (
 <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest bg-emerald-glow text-emerald border border-emerald/30 rounded-full">
 {Math.round(detection.confidence * 100)}% confidence
 </span>
 )}
 </div>

 {/* Form */}
 <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
 <div>
 <label className="block text-xs font-semibold uppercase tracking-widest text-text-3 mb-1.5">
 Monthly Price
 </label>
 <input
 type="number"
 step="0.01"
 min="0.01"
 required
 placeholder="0.00"
 value={price}
 onChange={(e) => setPrice(e.target.value)}
 className="input-base font-mono"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase tracking-widest text-text-3 mb-1.5">
 Billing Cycle
 </label>
 <select
 value={billingCycle}
 onChange={(e) => setBillingCycle(e.target.value)}
 className="input-base"
 >
 <option value="monthly">Monthly</option>
 <option value="annual">Annual</option>
 <option value="weekly">Weekly</option>
 </select>
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase tracking-widest text-text-3 mb-1.5">
 Currency
 </label>
 <select
 value={currency}
 onChange={(e) => setCurrency(e.target.value)}
 className="input-base"
 >
 <option value="USD">USD ($)</option>
 <option value="EUR">EUR (€)</option>
 <option value="GBP">GBP (£)</option>
 <option value="INR">INR (₹)</option>
 </select>
 </div>

 <div className="pt-4">
 <Button
 type="submit"
 disabled={submitting}
 className="w-full"
 size="lg"
 isLoading={submitting}
 >
 {submitting ? 'Adding...' : '✓ Add to Subly'}
 </Button>
 </div>
 </form>
 </motion.div>
 </div>
 );
}
