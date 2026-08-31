import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function HeroSpendCard({ totalSpend, trendData = [] }) {
  // Calculate percentage change if we have at least 2 data points
  let pctChange = 0;
  if (trendData.length >= 2) {
    const current = trendData[trendData.length - 1].value;
    const previous = trendData[trendData.length - 2].value;
    if (previous > 0) {
      pctChange = ((current - previous) / previous) * 100;
    }
  }

  const isUp = pctChange > 0;

  return (
    <div className="glass-card h-full flex flex-col relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand/10 blur-[80px] rounded-full pointer-events-none" />

      <div className="flex justify-between items-start mb-6 z-10">
        <div>
          <h3 className="text-text-3 font-semibold text-sm tracking-wider uppercase mb-2">Total Monthly Spend</h3>
          <div className="flex items-end gap-4">
            <span className="font-heading font-extrabold text-5xl text-text-1 tracking-tight">
              ${totalSpend.toFixed(2)}
            </span>
            <div className={`flex items-center gap-1 text-sm font-bold px-2.5 py-1 rounded-full mb-1 ${
              isUp ? 'bg-red-glow text-red' : 'bg-brand-glow text-brand'
            }`}>
              {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {Math.abs(pctChange).toFixed(1)}%
            </div>
          </div>
        </div>
        <select className="bg-bg-raised border border-bg-border text-text-2 text-sm rounded-btn px-4 py-2 outline-none font-semibold hover:border-brand/50 transition-colors">
          <option>This Month</option>
          <option>Last 3 Months</option>
          <option>This Year</option>
        </select>
      </div>

      <div className="flex-1 w-full h-[180px] z-10 -ml-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trendData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="time" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#7B7B96', fontSize: 12, fontWeight: 600 }}
              dy={10}
            />
            <YAxis hide domain={['auto', 'auto']} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1E2532', 
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                color: '#fff',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
              }}
              itemStyle={{ color: '#5EEAD4', fontWeight: 'bold' }}
              cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '4 4' }}
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="#14B8A6" 
              strokeWidth={4}
              fillOpacity={1} 
              fill="url(#colorSpend)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
