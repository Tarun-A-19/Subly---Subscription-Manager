import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../../ui/Button';

export default function OptimizerTeaserCard() {
  const navigate = useNavigate();

  return (
    <div className="relative glass-card h-full flex flex-col justify-between group overflow-hidden border border-brand/20 bg-gradient-to-br from-bg-surface to-brand/5">
      {/* 3D Floating Element (Abstract shapes) */}
      <div className="absolute top-4 right-4 w-32 h-32 pointer-events-none">
        <div className="absolute inset-0 bg-brand/30 blur-[40px] rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-gradient-to-tr from-brand to-purple rounded-[2rem] rotate-12 group-hover:rotate-[24deg] group-hover:scale-110 transition-all duration-700 shadow-2xl flex items-center justify-center text-4xl shadow-brand/40">
          💸
        </div>
      </div>

      <div className="relative z-10">
        <div className="bg-brand-glow text-brand px-3 py-1.5 rounded-full flex items-center gap-1.5 w-fit mb-6">
          <Sparkles size={14} />
          <span className="text-xs font-bold tracking-wide uppercase">AI Optimizer</span>
        </div>
        
        <h3 className="text-text-1 font-heading font-extrabold text-2xl mb-2 tracking-tight">Stop<br/>Overpaying</h3>
        <p className="text-text-3 text-sm font-semibold max-w-[200px]">
          Bundling could save you up to $45/mo on streaming.
        </p>
      </div>

      <div className="relative z-10 mt-6">
        <Button 
          onClick={() => navigate('/compare')}
          className="w-full justify-between px-6 bg-white text-bg-base hover:bg-text-2 shadow-[0_4px_15px_rgba(255,255,255,0.2)]"
        >
          Find Savings <ArrowRight size={18} />
        </Button>
      </div>
    </div>
  );
}
