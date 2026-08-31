import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import api from '../api/axios';

const COLORS = ['#14B8A6', '#0D9488', '#0F766E', '#F59E0B', '#3B82F6', '#EF4444', '#EC4899'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-elevated p-3 rounded-2xl shadow-xl border border-bg-border">
        <p className="text-text-3 text-xs font-bold uppercase tracking-widest mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm font-heading font-extrabold" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const { data: spendingData, isLoading: isLoadingSpending } = useQuery({
    queryKey: ['analytics', 'spending'],
    queryFn: async () => { const { data } = await api.get('/analytics/spending'); return data; },
  });

  const { data: forecastData, isLoading: isLoadingForecast } = useQuery({
    queryKey: ['analytics', 'forecast'],
    queryFn: async () => { const { data } = await api.get('/analytics/forecast'); return data; },
  });

  const isLoading = isLoadingSpending || isLoadingForecast;

  if (!isLoading && (!spendingData?.trend || spendingData.trend.length === 0 || spendingData.trend.every(t => t.spend === 0))) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="mb-8">
          <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">Analytics</h1>
          <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">Deep dive into your spending</p>
        </div>
        <div className="text-center py-20 rounded-[2rem] border-dashed border-2 border-bg-border glass-card">
          <div className="text-5xl mb-5 opacity-50">📊</div>
          <h3 className="text-2xl font-heading font-bold text-text-1 mb-2">No spending history yet</h3>
          <p className="text-text-3 font-semibold mb-6">Add your first subscription to see your analytics and forecasts.</p>
        </div>
      </div>
    );
  }

  const currentSpend = spendingData?.trend?.[spendingData.trend.length - 1]?.spend || 0;
  const predictedSpend = forecastData?.forecast || currentSpend;
  const isIncrease = predictedSpend > currentSpend;
  const diff = Math.abs(predictedSpend - currentSpend);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      <div className="mb-8">
        <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">Analytics</h1>
        <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">Deep dive into your spending</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2 flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-text-1 font-heading font-extrabold text-xl mb-6 tracking-tight">Spending Trend</h3>
            <Badge variant="info">Last 6 Months</Badge>
          </div>
          <div className="flex-1 w-full">
            {isLoading ? <Skeleton className="w-full h-full rounded-[2rem]" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spendingData?.trend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#7B7B96" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#7B7B96" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="spend" stroke="#14B8A6" strokeWidth={3} fillOpacity={1} fill="url(#colorSpend)" activeDot={{ r: 6, fill: '#14B8A6' }} />
                  <Area type="monotone" dataKey="forecast" stroke="#8B5CF6" strokeWidth={2} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorForecast)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="flex flex-col min-h-[400px]">
          <h3 className="text-text-1 font-heading font-extrabold text-xl mb-6 tracking-tight">Category Breakdown</h3>
          <div className="flex-1 w-full flex justify-center items-center">
            {isLoading ? <Skeleton className="w-48 h-48 rounded-full" /> : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={spendingData?.categories || []} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                    {(spendingData?.categories || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          {!isLoading && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {spendingData?.categories?.map((entry, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-xs font-semibold text-text-3 truncate" title={entry.name}>{entry.name}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-brand/20 blur-[50px] rounded-full pointer-events-none" />
          <h3 className="font-heading font-extrabold tracking-tight text-xl text-text-1 mb-2">ARIMA Forecast</h3>
          <p className="text-sm font-semibold text-text-3 mb-6">Based on your historical spending habits.</p>
          {isLoadingForecast ? <Skeleton className="h-24 w-full rounded-2xl" /> : (
            <div className="bg-bg-raised/50 p-6 rounded-[1.5rem] border border-bg-border">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs uppercase tracking-widest text-brand font-bold">Predicted Next Month</span>
                {forecastData && <Badge variant="info">High Confidence</Badge>}
              </div>
              {forecastData ? (
                <>
                  <div className="text-4xl font-heading font-extrabold tracking-tighter text-text-1">₹{predictedSpend.toFixed(2)}</div>
                  {diff > 0 && (
                    <div className={`mt-3 text-xs font-bold uppercase tracking-wider ${isIncrease ? 'text-red' : 'text-brand'}`}>
                      {isIncrease ? '↑' : '↓'} {diff.toFixed(2)} {isIncrease ? 'increase' : 'decrease'} from current month
                    </div>
                  )}
                </>
              ) : (
                <div className="text-sm text-text-3 font-semibold">Not enough data to forecast. Add more subscriptions.</div>
              )}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="font-heading font-extrabold tracking-tight text-xl text-text-1 mb-6">Zombie Detection History</h3>
          {isLoadingSpending ? <Skeleton className="h-48 w-full rounded-[1.5rem]" /> : (
            <div className="space-y-4">
              {spendingData?.zombie_history?.length > 0 ? (
                spendingData.zombie_history.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 relative">
                    {i !== spendingData.zombie_history.length - 1 && <div className="absolute top-8 left-[11px] w-0.5 h-6 bg-bg-raised" />}
                    <div className="w-8 h-8 rounded-full bg-red-glow border border-red/30 flex items-center justify-center shrink-0 text-xs shadow-[0_0_10px_rgba(239,68,68,0.2)]">💀</div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-text-1">{item.name} killed</p>
                      <p className="text-xs font-semibold text-text-3">{item.time}</p>
                    </div>
                    <div className="text-sm font-heading font-extrabold text-brand shrink-0">Saved {item.currency} {item.saved.toFixed(2)}</div>
                  </div>
                ))
              ) : (
                <div className="text-center text-sm font-semibold text-text-3 py-6 bg-bg-raised/30 rounded-2xl border border-dashed border-bg-border">
                  No zombies killed yet. Check your dashboard to find unused subscriptions!
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
