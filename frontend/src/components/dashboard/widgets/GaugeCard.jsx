import React from 'react';
import { ArrowUpRight, HelpCircle } from 'lucide-react';

export default function GaugeCard({ totalSpend = 0, utilizedSpend = 0 }) {
 // SVG arc calculation for 180 degree gauge
 const radius = 60;
 const strokeWidth = 12;
 const circumference = Math.PI * radius;
 
 // Percentage of spend that is NOT on zombies
 const percentage = totalSpend > 0 ? (utilizedSpend / totalSpend) * 100 : 100;
 const dashoffset = circumference - ((percentage / 100) * circumference);

 // Status Logic
 let status = 'Healthy';
 let statusColor = 'bg-emerald-500/20 text-emerald-500';
 
 if (percentage < 50) {
 status = 'Zombie-Heavy';
 statusColor = 'bg-red-500/20 text-red-500';
 } else if (percentage < 80) {
 status = 'At Risk';
 statusColor = 'bg-orange-500/20 text-orange-500';
 }

 return (
 <div className="glass-elevated relative overflow-hidden flex flex-col h-full">
 {/* Top Header */}
 <div className="flex justify-between items-start z-10">
 <div>
 <div className="flex items-center gap-2">
 <h3 className="text-muted font-medium text-sm">Monthly Spend</h3>
 <div className="group relative">
 <HelpCircle size={14} className="text-secondary cursor-help" />
 <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-48 p-2 bg-slate-800 text-slate-200 text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl z-50">
 Score based on % of spend on actively used subscriptions vs zombie subscriptions.
 </div>
 </div>
 </div>
 <p className="text-white text-3xl font-bold mt-1 tracking-tight">₹{(totalSpend || 0).toFixed(2)}</p>
 </div>
 <div className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide flex items-center gap-1 ${statusColor}`}>
 {status} <ArrowUpRight size={14} />
 </div>
 </div>

 {/* SVG Gauge */}
 <div className="flex-1 flex items-center justify-center mt-8 z-10 relative">
 <svg width="160" height="90" viewBox="0 0 160 90" className="overflow-visible">
 {/* Background Arc */}
 <path
 d="M 10 80 A 70 70 0 0 1 150 80"
 fill="none"
 stroke="#2A2D3A"
 strokeWidth={strokeWidth}
 strokeLinecap="round"
 />
 {/* Foreground Arc (Gradient) */}
 <defs>
 <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
 <stop offset="0%" stopColor="#EF4444" />
 <stop offset="50%" stopColor="#F59E0B" />
 <stop offset="100%" stopColor="#10B981" />
 </linearGradient>
 </defs>
 <path
 d="M 10 80 A 70 70 0 0 1 150 80"
 fill="none"
 stroke="url(#gaugeGradient)"
 strokeWidth={strokeWidth}
 strokeLinecap="round"
 strokeDasharray={circumference}
 strokeDashoffset={dashoffset}
 className="transition-all duration-1000 ease-out"
 />
 </svg>
 <div className="absolute bottom-2 text-center">
 <p className="text-white font-bold text-lg">{Math.round(percentage)}%</p>
 <p className="text-secondary text-[10px] uppercase font-bold tracking-widest">Actively Used</p>
 </div>
 </div>

 {/* Bottom Wave/Line Accents */}
 <div className="absolute bottom-0 left-0 right-0 h-16 opacity-30 z-0">
 <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="w-full h-full">
 <path d="M0 20 C 20 0, 50 20, 100 5 L 100 20 Z" fill="none" stroke="#F97316" strokeWidth="1" />
 <path d="M0 20 C 30 10, 60 25, 100 10 L 100 20 Z" fill="none" stroke="#10B981" strokeWidth="0.5" />
 </svg>
 </div>
 </div>
 );
}
