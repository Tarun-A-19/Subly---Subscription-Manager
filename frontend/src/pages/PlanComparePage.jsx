import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Search, Zap, ArrowRight, Check, Wifi, Smartphone, Star, TrendingDown, ChevronDown, Sparkles, Signal, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import api from '../api/axios';

const CARRIER_LOGOS = {
  jio: { emoji: '🔵', gradient: 'from-blue-500 to-blue-700' },
  airtel: { emoji: '🔴', gradient: 'from-red-500 to-red-700' },
  vi: { emoji: '🟣', gradient: 'from-pink-500 to-rose-700' },
  bsnl: { emoji: '🟢', gradient: 'from-blue-600 to-blue-900' },
};

export default function PlanComparePage() {
  const navigate = useNavigate();
  const [selectedCarrier, setSelectedCarrier] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  // Fetch carriers
  const { data: carriersData } = useQuery({
    queryKey: ['mobile', 'carriers'],
    queryFn: () => api.get('/mobile/carriers').then(r => r.data),
  });

  // Fetch plans for selected carrier
  const { data: plansData } = useQuery({
    queryKey: ['mobile', 'plans', selectedCarrier],
    queryFn: () => api.get(`/mobile/plans/${selectedCarrier}`).then(r => r.data),
    enabled: !!selectedCarrier,
  });

  // Compare mutation
  const compareMutation = useMutation({
    mutationFn: async (data) => {
      setLoadingStep(0);
      const timers = [
        setTimeout(() => setLoadingStep(1), 1500),
        setTimeout(() => setLoadingStep(2), 3000),
      ];
      try {
        const response = await api.post('/mobile/compare', data);
        return response.data;
      } finally {
        timers.forEach(clearTimeout);
      }
    },
    onSuccess: () => setShowResults(true),
  });

  const handleCompare = () => {
    compareMutation.mutate({
      current_plan_id: selectedPlanId,
      current_carrier: selectedCarrier,
      budget_flexibility: 1.3
    });
  };

  const selectedPlan = plansData?.plans?.find(p => p.id === selectedPlanId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">
          Plan Compare
        </h1>
        <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">
          AI-powered plan recommendations
        </p>
      </div>

      {/* Step 1: Select Current Plan */}
      {!showResults && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card variant="elevated" className="mb-6">
            <h2 className="text-xl font-heading font-bold text-text-1 mb-1 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-brand" />
              Your Current Mobile Plan
            </h2>
            <p className="text-text-3 text-sm font-semibold mb-6">Select your carrier and current plan to find better options</p>

            {/* Carrier Selection */}
            <div className="mb-8">
              <label className="block text-sm font-bold uppercase tracking-widest text-text-3 mb-3">Select Carrier</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {carriersData?.carriers?.map(carrier => (
                  <button
                    key={carrier.key}
                    onClick={() => { setSelectedCarrier(carrier.key); setSelectedPlanId(''); }}
                    className={`p-4 rounded-[1.5rem] border-2 transition-all duration-200 text-left ${
                      selectedCarrier === carrier.key
                        ? 'border-brand/50 bg-brand-glow shadow-[0_0_20px_rgba(20,184,166,0.15)]'
                        : 'border-transparent glass-card hover:border-bg-border'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-2xl shadow-lg bg-gradient-to-br ${CARRIER_LOGOS[carrier.key]?.gradient || 'from-gray-500 to-gray-700'} flex items-center justify-center text-white font-bold text-lg`}>
                        {carrier.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-text-1">{carrier.name}</p>
                        <p className="text-xs text-text-3 font-semibold">{carrier.plan_count} plans</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Plan Selection */}
            <AnimatePresence>
              {selectedCarrier && plansData?.plans && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <label className="block text-sm font-bold uppercase tracking-widest text-text-3 mb-3">Select Your Plan</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                    {plansData.plans.filter(p => p.type === 'prepaid').map(plan => (
                      <button
                        key={plan.id}
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`p-5 rounded-[1.5rem] border-2 text-left transition-all duration-200 ${
                          selectedPlanId === plan.id
                            ? 'border-brand/50 bg-brand-glow shadow-[0_0_20px_rgba(20,184,166,0.1)]'
                            : 'border-transparent glass-card hover:border-bg-border'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-2xl font-heading font-extrabold text-text-1">₹{plan.price}</span>
                          <span className="text-xs px-2.5 py-1 rounded-md bg-bg-raised text-text-3 border border-bg-border font-bold">
                            {plan.validity_days}d
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-text-3 mb-1.5">
                          <Wifi className="w-4 h-4 text-brand" /> {plan.data}
                        </div>
                        {plan.ott_included?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {plan.ott_included.map(ott => (
                              <span key={ott} className="text-[10px] font-bold px-2 py-1 rounded bg-purple-glow text-purple border border-purple/20">
                                {ott}
                              </span>
                            ))}
                          </div>
                        )}
                        {plan["5g"] && (
                          <span className="inline-block mt-3 text-[10px] px-2.5 py-1 rounded-full bg-brand-glow text-brand border border-brand/20 font-bold">
                            5G
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Compare Button with Loading Overlay */}
            <AnimatePresence mode="wait">
              {compareMutation.isPending ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="w-full rounded-[1.5rem] border border-brand/30 bg-brand-glow overflow-hidden relative shadow-[0_0_30px_rgba(20,184,166,0.2)]"
                >
                  <motion.div 
                    className="absolute left-0 top-0 bottom-0 bg-brand/20"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 4.5, ease: "linear" }}
                  />
                  <div className="p-8 relative z-10 flex flex-col items-center justify-center text-center">
                    <Sparkles className="w-10 h-10 text-brand mb-4 animate-pulse" />
                    <motion.p
                      key={loadingStep}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="font-heading font-extrabold text-xl text-text-1"
                    >
                      {loadingStep === 0 && "Analyzing your current active subscriptions..."}
                      {loadingStep === 1 && "Cross-referencing OTT bundled plans..."}
                      {loadingStep === 2 && "Calculating maximum value savings..."}
                    </motion.p>
                    <p className="text-sm font-semibold text-text-3 mt-2">AI Comparison Engine is working</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Button
                    onClick={handleCompare}
                    disabled={!selectedPlanId}
                    size="lg"
                    className="w-full md:w-auto h-14 px-8"
                  >
                    <Sparkles className="w-5 h-5 mr-2" />
                    Find Better Plans
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>
      )}


      {/* Results */}
      <AnimatePresence>
        {showResults && compareMutation.data && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Back button */}
            <button
              onClick={() => { setShowResults(false); compareMutation.reset(); }}
              className="text-text-3 font-semibold hover:text-text-1 text-sm mb-6 flex items-center gap-1 transition-colors"
            >
              ← Change plan
            </button>

            {/* Summary Card */}
            <Card variant="glow" className="mb-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand/10 blur-[80px] rounded-full pointer-events-none" />
              <div className="flex flex-col md:flex-row justify-between gap-6 relative z-10">
                <div>
                  <p className="text-text-3 font-bold uppercase tracking-widest text-xs mb-2">You currently pay</p>
                  <p className="text-4xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tight">
                    ₹{compareMutation.data.analysis.total_you_pay}
                    <span className="text-sm font-semibold text-text-3 ml-2 font-sans">/month total</span>
                  </p>
                  <p className="text-sm font-semibold text-text-3 mt-3">
                    ₹{compareMutation.data.analysis.current_effective_cost} plan + ₹{compareMutation.data.analysis.streaming_cost_not_bundled} streaming
                  </p>
                </div>
                {compareMutation.data.analysis.potential_savings > 0 && (
                  <div className="bg-brand-glow border border-brand/20 rounded-[1.5rem] p-6 text-center shadow-[0_0_30px_rgba(20,184,166,0.15)] min-w-[200px]">
                    <TrendingDown className="w-8 h-8 text-brand mx-auto mb-2" />
                    <p className="text-3xl font-heading font-extrabold text-brand tracking-tight">
                      ₹{Math.round(compareMutation.data.analysis.potential_savings)}
                    </p>
                    <p className="text-xs font-bold uppercase tracking-widest text-brand/70 mt-1">savings/month</p>
                    <div className="w-12 h-0.5 bg-brand/20 mx-auto my-3" />
                    <p className="text-xs font-bold text-brand">
                      ₹{Math.round(compareMutation.data.analysis.potential_savings * 12)}/year
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* Better Plans */}
            <h2 className="text-2xl font-heading font-extrabold text-text-1 mb-6 flex items-center gap-2">
              <Star className="w-6 h-6 text-amber fill-amber" />
              Better Plans Found ({compareMutation.data.better_plans.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {compareMutation.data.better_plans.map((plan, i) => (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="h-full"
                >
                  <Card variant="elevated" className="relative overflow-hidden h-full flex flex-col hover:border-brand/50 transition-colors">
                    {i === 0 && (
                      <div className="absolute top-0 right-0 bg-gradient-to-l from-brand to-brand/80 text-bg-base text-[10px] font-bold tracking-widest px-4 py-1.5 rounded-bl-[1.2rem] shadow-lg">
                        BEST MATCH
                      </div>
                    )}

                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl shadow-lg bg-gradient-to-br ${CARRIER_LOGOS[plan.carrier_key]?.gradient || 'from-gray-500 to-gray-700'} flex items-center justify-center text-white font-bold`}>
                          {plan.carrier?.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-text-1 text-lg">{plan.carrier}</h3>
                          <p className="text-xs font-semibold text-text-3 mt-0.5">{plan.data} • {plan.validity_days} days</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-6">
                      <div className="flex items-baseline gap-2 mb-1">
                        <p className="text-4xl font-heading font-extrabold text-text-1 tracking-tight">₹{plan.price}</p>
                      </div>
                      {plan.ott_savings_per_month > 0 && (
                        <div className="inline-flex items-center gap-1.5 bg-brand-glow text-brand text-xs font-bold px-2.5 py-1 rounded-md border border-brand/20">
                          <Sparkles className="w-3 h-3" />
                          Effective cost: ₹{Math.round(plan.effective_price)}/mo
                        </div>
                      )}
                    </div>

                    {/* OTT bundled */}
                    {plan.ott_included?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-6">
                        {plan.ott_included.map(ott => (
                          <span key={ott} className="text-[10px] font-bold px-2.5 py-1 rounded bg-purple-glow text-purple border border-purple/20">
                            {ott}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Reasons */}
                    <div className="space-y-2 mb-6 flex-1 bg-bg-raised/40 p-4 rounded-2xl border border-bg-border">
                      {plan.reasons.map((reason, j) => (
                        <div key={j} className="flex items-start gap-2.5 text-sm">
                          <Check className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                          <span className="text-text-3 font-semibold leading-snug">{reason}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col gap-4 mt-auto">
                      <div className="flex items-center gap-2">
                        {plan["5g"] && (
                          <span className="text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-brand-glow text-brand border border-brand/20 font-bold">
                            5G
                          </span>
                        )}
                        {plan.is_same_carrier && (
                          <span className="text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold">
                            Same carrier
                          </span>
                        )}
                      </div>
                      
                      <Button className="w-full h-12" onClick={() => navigate(`/recharge?carrier=${plan.carrier_key}&plan=${plan.id}`)}>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Recharge Now
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            {compareMutation.data.better_plans.length === 0 && (
              <Card className="text-center py-16 border-dashed border-bg-border">
                <Check className="w-16 h-16 mx-auto mb-6 text-brand" />
                <h3 className="text-2xl font-heading font-bold text-text-1 mb-3">You're on the best plan!</h3>
                <p className="text-text-3 font-semibold">We couldn't find a better option for your usage pattern. Great choice! 👍</p>
              </Card>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
