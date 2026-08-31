import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

export default function TrendChart({ data = [] }) {
 // If no data, use some fallback or empty state, but for now we render chart

 return (
 <div className="bg-surface dark:border rounded-[2rem] p-6 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] h-full flex flex-col">
 <div className="flex justify-between items-center mb-6">
 <h3 className="text-primary font-bold text-lg">Spending Trend</h3>
 <select className="bg-surface-elevated border border-subtle dark:border-slate-700 text-secondary text-sm rounded-full px-4 py-1.5 outline-none font-medium">
 <option>Today</option>
 <option>This Week</option>
 <option>This Month</option>
 </select>
 </div>
 
 <div className="flex-1 w-full h-[200px]">
 <ResponsiveContainer width="100%" height="100%">
 <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
 <defs>
 <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
 <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
 <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
 </linearGradient>
 </defs>
 <XAxis 
 dataKey="time" 
 axisLine={false} 
 tickLine={false} 
 tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
 dy={10}
 />
 <YAxis 
 axisLine={false} 
 tickLine={false} 
 tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }} 
 />
 <Tooltip 
 contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
 cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
 />
 <Area 
 type="monotone" 
 dataKey="value" 
 stroke="#10B981" 
 strokeWidth={3}
 fillOpacity={1} 
 fill="url(#colorValue)" 
 />
 </AreaChart>
 </ResponsiveContainer>
 </div>
 </div>
 );
}
