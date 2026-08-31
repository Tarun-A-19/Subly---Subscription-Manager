import React from 'react';
import { Plus, X, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ActivityList({ activities = [] }) {
  const navigate = useNavigate();

  const getEventStyle = (eventType) => {
    switch (eventType) {
      case 'Added':
        return { icon: Plus, color: 'text-brand', bg: 'bg-brand-glow', badge: 'bg-brand-glow text-brand' };
      case 'Cancelled':
        return { icon: X, color: 'text-red', bg: 'bg-red-glow', badge: 'bg-red-glow text-red' };
      case 'Restored':
        return { icon: RefreshCw, color: 'text-purple', bg: 'bg-purple-glow', badge: 'bg-purple-glow text-purple' };
      case 'Detected':
        return { icon: AlertTriangle, color: 'text-amber', bg: 'bg-amber-glow', badge: 'bg-amber-glow text-amber' };
      default:
        return { icon: ShieldCheck, color: 'text-text-3', bg: 'bg-bg-raised', badge: 'bg-bg-raised text-text-2' };
    }
  };

  const formatDate = (isoStr) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="glass-card h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-text-1 font-bold text-lg">Recent Actions</h3>
        <button 
          onClick={() => navigate('/history')}
          className="text-sm font-semibold text-text-3 hover:text-brand transition-colors"
        >
          See all
        </button>
      </div>
      
      <div className="flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center h-full">
            <div className="text-4xl mb-3 opacity-40">📋</div>
            <p className="text-text-2 text-sm font-semibold">No recent activity</p>
            <p className="text-text-3 text-xs mt-1">Your subscription actions will appear here</p>
          </div>
        ) : (
          activities.map((item) => {
            const style = getEventStyle(item.event_type);
            const Icon = style.icon;
            
            return (
              <div key={item.id} className="flex items-center justify-between p-4 rounded-[14px] bg-bg-raised/50 border border-bg-border hover:border-brand/50 hover:bg-bg-raised transition-all cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-xl ${style.bg} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                    <Icon className={style.color} size={20} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="text-text-1 font-bold text-[15px]">{item.title}</h4>
                    <p className="text-text-3 text-xs font-semibold mt-0.5">{formatDate(item.time)}</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide ${style.badge}`}>
                  {item.event_type}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
