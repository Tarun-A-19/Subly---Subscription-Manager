import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PremiumCard() {
 const handleUpgrade = () => {
 toast('Pro plan coming soon! We\'ll notify you when it launches.', {
 icon: '✨',
 duration: 3000,
 });
 };

 return (
 <div className="relative rounded-[2rem] overflow-hidden shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] h-full min-h-[200px] group cursor-pointer">
 {/* Background Image */}
 <div 
 className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
 style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop)' }}
 />
 
 {/* Dark Overlay */}
 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
 
 {/* Content */}
 <div className="relative h-full flex flex-col justify-between p-6 z-10">
 <div className="flex justify-between items-start">
 <div className="backdrop-blur-md bg-surface/20 border border-white/20 px-3 py-1.5 rounded-full flex items-center gap-1.5">
 <Sparkles size={14} className="text-emerald-300" />
 <span className="text-white text-xs font-bold tracking-wide">PRO ONLY</span>
 </div>
 </div>
 
 <div className="mt-8">
 <h3 className="text-white font-bold text-xl mb-1 tracking-tight">AI Insights</h3>
 <p className="text-slate-300 text-sm font-medium mb-4 line-clamp-2">Unlock advanced spending forecasts and automated cancellation bots.</p>
 
 <button 
 onClick={handleUpgrade}
 className="flex items-center gap-2 text-white font-bold text-sm bg-surface/10 hover:bg-surface/20 backdrop-blur-md px-4 py-2 rounded-full transition-colors w-fit border border-white/10"
 >
 Upgrade Now <ArrowRight size={16} />
 </button>
 </div>
 </div>
 </div>
 );
}
