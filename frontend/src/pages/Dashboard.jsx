import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

import Header from '../components/dashboard/Header';
import HeroSpendCard from '../components/dashboard/widgets/HeroSpendCard';
import ActivityList from '../components/dashboard/widgets/ActivityList';
import DonutCard from '../components/dashboard/widgets/DonutCard';
import OptimizerTeaserCard from '../components/dashboard/widgets/OptimizerTeaserCard';

export default function Dashboard() {
 const { data: subscriptions = [], isLoading: loadingSubs } = useQuery({
 queryKey: ['subscriptions'],
 queryFn: async () => {
 const { data } = await api.get('/subscriptions');
 return data;
 },
 });

 const { data: analytics = null, isLoading: loadingAnalytics } = useQuery({
 queryKey: ['analytics-spending'],
 queryFn: () => api.get('/analytics/spending').then((r) => r.data),
 });

 const { data: recentEvents = [], isLoading: loadingEvents } = useQuery({
 queryKey: ['subscription-events'],
 queryFn: () => api.get('/subscriptions/events').then((r) => r.data),
 });

 const activeSubs = useMemo(() => subscriptions.filter((s) => s.is_active), [subscriptions]);
 const totalSpend = useMemo(() => activeSubs.reduce((acc, s) => acc + s.price, 0), [activeSubs]);
 const utilizedSpend = useMemo(() => activeSubs.filter(s => !s.is_zombie).reduce((acc, s) => acc + s.price, 0), [activeSubs]);

 // Format trend data for Recharts
 const trendData = useMemo(() => {
 if (!analytics?.trend) return [];
 return analytics.trend.map(t => ({
 time: t.month,
 value: t.spend
 }));
 }, [analytics]);

 const isLoading = loadingSubs || loadingAnalytics || loadingEvents;

 return (
 <div>
 <Header />
 
 {isLoading ? (
 <div className="flex items-center justify-center h-64">
 <div className="w-8 h-8 border-4 border-subtle border-t-emerald-500 rounded-full animate-spin"></div>
 </div>
 ) : (
 <div className="grid grid-cols-12 gap-6 md:gap-8">
        {/* Row 1: Hero Spend Card (spanning 8 columns) and Optimizer Teaser (spanning 4 columns) */}
        <div className="col-span-12 lg:col-span-8 h-[360px]">
          <HeroSpendCard totalSpend={totalSpend} trendData={trendData} />
        </div>
        
        <div className="col-span-12 lg:col-span-4 h-[360px]">
          <OptimizerTeaserCard />
        </div>

        {/* Row 2: Category Breakdown and Recent Activity */}
        <div className="col-span-12 lg:col-span-5 h-[480px]">
          <DonutCard categories={analytics?.categories || []} />
        </div>

        <div className="col-span-12 lg:col-span-7 h-[480px]">
          <ActivityList activities={recentEvents} />
        </div>
 </div>
 )}
 </div>
 );
}
