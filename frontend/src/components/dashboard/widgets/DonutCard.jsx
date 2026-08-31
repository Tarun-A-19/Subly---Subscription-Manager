import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function DonutCard({ categories = [] }) {
  // Normalize data shape: accept both {name, value} and {category, cost}
  const normalized = categories.map(c => ({
    name: c.category || c.name || 'Other',
    value: c.cost ?? c.value ?? 0,
  })).sort((a, b) => b.value - a.value);

  const total = normalized.reduce((acc, cat) => acc + cat.value, 0);

  // Colors based on the new visual language (Teal, Coral, Purple, Amber, Slate)
  const COLORS = ['#14B8A6', '#FF6B6B', '#A78BFA', '#F59E0B', '#64748B'];

  if (normalized.length === 0 || total === 0) {
    return (
      <div className="glass-card h-full flex flex-col items-center justify-center text-center">
        <h3 className="text-text-1 font-bold text-lg w-full text-left mb-4">Category Split</h3>
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="text-4xl mb-3 opacity-40">📊</div>
          <p className="text-text-2 text-sm font-semibold">No categorized subscriptions yet</p>
          <p className="text-text-3 text-xs mt-1">Add subscriptions to see your spending breakdown</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card h-full flex flex-col">
      <h3 className="text-text-1 font-bold text-lg mb-6">Category Split</h3>
      
      <div className="relative w-full h-[200px] mb-4 flex-shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={normalized}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={85}
              paddingAngle={5}
              dataKey="value"
              stroke="none"
              animationDuration={1500}
            >
              {normalized.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1E2532', 
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                color: '#fff',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
              }}
              itemStyle={{ color: '#fff', fontWeight: 'bold' }}
              formatter={(value) => `$${value.toFixed(2)}`}
            />
          </PieChart>
        </ResponsiveContainer>
        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs text-text-3 font-semibold uppercase tracking-wider mb-1">Total</span>
          <span className="text-2xl font-heading font-extrabold text-text-1">
            ${total.toFixed(0)}
          </span>
        </div>
      </div>
      
      {/* Ranked List */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-3">
        {normalized.map((cat, idx) => {
          const percentage = ((cat.value / total) * 100).toFixed(1);
          return (
            <div key={idx} className="flex flex-col gap-1.5 p-3 rounded-xl bg-bg-raised/30 border border-transparent hover:border-bg-border transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }} 
                  />
                  <span className="text-sm font-bold text-text-1">{cat.name}</span>
                </div>
                <span className="text-sm font-bold text-text-1">${cat.value.toFixed(2)}</span>
              </div>
              <div className="w-full h-1.5 bg-bg-raised rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full" 
                  style={{ 
                    width: `${percentage}%`,
                    backgroundColor: COLORS[idx % COLORS.length]
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
