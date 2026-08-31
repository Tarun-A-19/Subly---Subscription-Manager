import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, X, RefreshCw, AlertTriangle, ShieldCheck, CreditCard, ChevronRight, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'payment', 'subscription_event'
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);

  const navigate = useNavigate();

  const fetchHistory = async (pageNum, filterType, append = false) => {
    setIsLoading(true);
    try {
      const { data } = await api.get(`/api/v1/history?page=${pageNum}&limit=20&type=${filterType}`);
      if (append) {
        setItems(prev => [...prev, ...data.items]);
      } else {
        setItems(data.items);
      }
      setTotal(data.total);
      setHasMore(pageNum < data.pages);
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchHistory(1, filter, false);
  }, [filter]);

  const loadMore = () => {
    if (!isLoading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchHistory(nextPage, filter, true);
    }
  };

  const getEventStyle = (item) => {
    if (item.type === 'payment') {
      return { icon: CreditCard, color: 'text-brand', bg: 'bg-brand-glow', badge: item.status === 'paid' ? 'bg-brand-glow text-brand' : item.status === 'recharge_pending' ? 'bg-amber-glow text-amber' : 'bg-red-glow text-red' };
    }
    
    switch (item.subtype) {
      case 'Added':
      case 'Restored':
        return { icon: item.subtype === 'Added' ? Plus : RefreshCw, color: 'text-brand', bg: 'bg-brand-glow', badge: 'bg-brand-glow text-brand' };
      case 'Cancelled':
        return { icon: X, color: 'text-red', bg: 'bg-red-glow', badge: 'bg-red-glow text-red' };
      case 'Detected':
        return { icon: AlertTriangle, color: 'text-amber', bg: 'bg-amber-glow', badge: 'bg-amber-glow text-amber' };
      default:
        return { icon: ShieldCheck, color: 'text-text-3', bg: 'bg-bg-raised', badge: 'bg-bg-raised text-text-2' };
    }
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return '';
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoStr;
    }
  };

  const handleRowClick = (item) => {
    if (item.type === 'payment') {
      // Modal or something could go here, for now just show a toast or stay on page
      toast(`Payment ID: ${item.id}\nStatus: ${item.status}`, { icon: '🧾' });
    } else {
      navigate('/manage');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-1">Activity History</h1>
          <p className="text-text-3 text-sm mt-1">Payments and subscription changes</p>
        </div>

        {/* Filter */}
        <div className="flex bg-bg-raised p-1 rounded-full border border-bg-border">
          {['all', 'payment', 'subscription_event'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${filter === f ? 'bg-surface text-text-1 shadow-sm' : 'text-text-3 hover:text-text-2'}`}
            >
              {f === 'all' ? 'All' : f === 'payment' ? 'Payments' : 'Changes'}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card p-2 sm:p-6">
        {items.length === 0 && !isLoading ? (
          <div className="text-center py-20">
            <div className="text-5xl opacity-30 mb-4">📭</div>
            <h3 className="text-lg font-bold text-text-2 mb-2">No history yet</h3>
            <p className="text-text-3 text-sm max-w-sm mx-auto">Your payments and subscription changes will appear here.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((item) => {
              const style = getEventStyle(item);
              const Icon = style.icon;
              
              return (
                <div 
                  key={item.id} 
                  onClick={() => handleRowClick(item)}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl bg-bg-raised/40 border border-transparent hover:border-brand/40 hover:bg-bg-raised/80 transition-all cursor-pointer group gap-4"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-xl ${style.bg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                      <Icon className={style.color} size={22} strokeWidth={2.5} />
                    </div>
                    <div>
                      <h4 className="text-text-1 font-bold text-base leading-snug">{item.title}</h4>
                      <p className="text-text-3 text-sm font-medium mt-1">{formatDate(item.timestamp)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pl-16 sm:pl-0">
                    {item.amount !== null && (
                      <span className="text-text-1 font-bold text-lg">
                        ₹{item.amount}
                      </span>
                    )}
                    <div className="flex items-center gap-3">
                      <div className={`px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wider uppercase ${style.badge}`}>
                        {item.type === 'payment' ? item.status : item.subtype}
                      </div>
                      <ChevronRight className="w-5 h-5 text-text-3 opacity-0 group-hover:opacity-100 transition-opacity -ml-1 hidden sm:block" />
                    </div>
                  </div>
                </div>
              );
            })}
            
            {hasMore && (
              <button 
                onClick={loadMore}
                disabled={isLoading}
                className="mt-4 w-full py-3 rounded-xl border border-bg-border text-text-2 font-semibold hover:bg-bg-raised transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
