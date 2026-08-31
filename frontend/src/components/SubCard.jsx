import React from 'react';
import { motion } from 'framer-motion';
import Card from './ui/Card';
import Badge from './ui/Badge';
import Button from './ui/Button';

export default function SubCard({ subscription, onKill }) {
 const {
 id,
 name,
 price,
 billing_cycle,
 category,
 is_zombie,
 currency = 'USD',
 usage_hours,
 } = subscription;

 // Only show cost per hour if we have REAL tracking data
 const hasUsageData = typeof usage_hours === 'number' && usage_hours > 0;
 const costPerHour = hasUsageData ? (price / usage_hours).toFixed(2) : null;

 const getCurrencySymbol = (currencyCode) => {
 switch (currencyCode) {
 case 'USD': return '$';
 case 'EUR': return '€';
 case 'GBP': return '£';
 case 'INR': return '₹';
 default: return '₹';
 }
 };
 const symbol = getCurrencySymbol(currency);

 return (
 <motion.div
 layout
 initial={{ opacity: 0, scale: 0.95 }}
 animate={{ opacity: 1, scale: 1 }}
 exit={{
 x: -200, opacity: 0, height: 0, marginBottom: 0,
 transition: { duration: 0.4, ease: 'easeOut' },
 }}
 >
 <Card variant={is_zombie ? 'zombie' : 'glow'} className="h-full flex flex-col justify-between">

 {/* ROW 1: Header & Price */}
 <div className="flex justify-between items-start mb-6">
 <div className="flex items-center gap-3">
 <div
 className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-xl shadow-lg ${
 is_zombie ? 'bg-red' : 'bg-gradient-to-br from-brand to-brand-light'
 }`}
 >
 {name.charAt(0).toUpperCase()}
 </div>
 <div>
 <div className="flex items-center gap-2">
 <h3 className="text-lg font-bold text-text-1 font-heading">{name}</h3>
 {category && (
 <Badge variant="info" className="hidden sm:inline-flex">
 {category}
 </Badge>
 )}
 </div>
 <p className="text-xs text-text-3 uppercase tracking-widest font-semibold">
 {billing_cycle}
 </p>
 </div>
 </div>
 <div className="text-right">
 <div className={`font-mono text-xl font-bold ${is_zombie ? 'text-red' : 'text-text-1'}`}>
 {symbol}{price.toFixed(2)}
 </div>
 {is_zombie && <Badge variant="zombie" className="mt-1">🧟 ZOMBIE</Badge>}
 </div>
 </div>

 {/* ROW 2: Usage info — only show if real tracking data exists */}
 <div className="mb-6">
 {hasUsageData ? (
 <>
 <div className="flex justify-between text-xs font-semibold mb-2">
 <span className={is_zombie ? 'text-red' : 'text-text-2'}>{usage_hours} hrs used this month</span>
 </div>
 <div className="w-full h-2 rounded-full bg-bg-raised overflow-hidden">
 <motion.div
 className={`h-full rounded-full ${is_zombie ? 'bg-red' : 'bg-emerald'}`}
 initial={{ width: 0 }}
 animate={{ width: `${Math.min(usage_hours * 5, 100)}%` }}
 transition={{ duration: 1, delay: 0.2 }}
 />
 </div>
 </>
 ) : (
 <div className="text-xs text-text-3 font-medium py-1">
 No usage data · Install desktop agent to track
 </div>
 )}
 </div>

 {/* ROW 3: Footer actions */}
 <div className="flex items-center justify-between pt-4 border-t mt-auto" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
 <div className="flex flex-col">
 {hasUsageData ? (
 <>
 <span className="text-[10px] text-text-3 font-bold uppercase tracking-widest">Cost Per Hour</span>
 <span className={`font-mono text-sm ${is_zombie ? 'text-red' : 'text-text-2'}`}>
 {symbol}{costPerHour}/hr
 </span>
 </>
 ) : (
 <span className="text-[10px] text-text-3 font-bold uppercase tracking-widest">
 {billing_cycle}
 </span>
 )}
 </div>

 {is_zombie ? (
 <Button
 variant="danger"
 size="sm"
 onClick={() => onKill(id)}
 className="shadow-[0_0_15px_rgba(239,68,68,0.3)]"
 >
 Kill Zombie
 </Button>
 ) : (
 <Button variant="ghost" size="sm" onClick={() => onKill(id)}>
 Cancel Sub
 </Button>
 )}
 </div>
 </Card>
 </motion.div>
 );
}
