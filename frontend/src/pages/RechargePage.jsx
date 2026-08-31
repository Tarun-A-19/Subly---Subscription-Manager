import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Smartphone, Wifi, Check, Phone, Zap, ArrowLeft, ChevronRight, Signal, CreditCard, PartyPopper } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import api from '../api/axios';
import { useRazorpay } from '../hooks/usePayment';

const CARRIER_COLORS = {
  jio: 'from-blue-500 to-blue-700',
  airtel: 'from-red-500 to-red-700',
  vi: 'from-pink-500 to-rose-700',
  bsnl: 'from-blue-600 to-blue-900',
};

export default function RechargePage() {
  const [step, setStep] = useState(1); // 1: Select, 2: Plan, 3: Confirm, 4: Success
  const [selectedMobileSub, setSelectedMobileSub] = useState(null);
  const [newNumber, setNewNumber] = useState('');
  const [selectedCarrier, setSelectedCarrier] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isNewNumber, setIsNewNumber] = useState(false);

  const queryClient = useQueryClient();
  const { initiatePayment, isLoading: paymentLoading } = useRazorpay();

  // Fetch user's existing mobile plans
  const { data: myPlans } = useQuery({
    queryKey: ['mobile', 'my-plans'],
    queryFn: () => api.get('/mobile/my-plans').then(r => r.data),
  });

  // Fetch carriers
  const { data: carriersData } = useQuery({
    queryKey: ['mobile', 'carriers'],
    queryFn: () => api.get('/mobile/carriers').then(r => r.data),
  });

  // Fetch plans for carrier
  const { data: plansData } = useQuery({
    queryKey: ['mobile', 'plans', selectedCarrier],
    queryFn: () => api.get(`/mobile/plans/${selectedCarrier}?plan_type=prepaid`).then(r => r.data),
    enabled: !!selectedCarrier,
  });

  // Add mobile plan mutation
  const addMobileMutation = useMutation({
    mutationFn: (data) => api.post('/mobile/add-mobile', data).then(r => r.data),
    onSuccess: () => queryClient.invalidateQueries(['mobile', 'my-plans']),
  });

  const handleSelectExisting = (plan) => {
    setSelectedMobileSub(plan);
    setSelectedCarrier(plan.carrier.toLowerCase().split(' ')[0]);
    setIsNewNumber(false);
    setStep(2);
  };

  const handleNewNumber = () => {
    setIsNewNumber(true);
    setSelectedMobileSub(null);
    setStep(2);
  };

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setStep(3);
  };

  const handlePay = async () => {
    let mobileSubId = selectedMobileSub?.id;
    
    // If it's a new number, add it to mobile subscriptions FIRST
    if (isNewNumber && newNumber) {
      try {
        const newSub = await addMobileMutation.mutateAsync({
          carrier: selectedCarrier,
          plan_id: selectedPlan.id,
          phone_number: newNumber,
          plan_type: 'prepaid',
        });
        mobileSubId = newSub.mobile_subscription_id;
      } catch (err) {
        toast.error('Could not create mobile profile');
        return;
      }
    }

    await initiatePayment({
      mobile_subscription_id: mobileSubId,
      description: `${selectedPlan.carrier} ₹${selectedPlan.price} recharge`,
      onSuccess: async () => {
        queryClient.invalidateQueries(['mobile', 'my-plans']);
        setStep(4);
      },
    });
  };

  const phoneNumber = selectedMobileSub?.phone_number || newNumber;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">
          Recharge
        </h1>
        <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">
          Quick mobile recharge
        </p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3, 4].map(s => (
          <React.Fragment key={s}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
              step >= s ? 'bg-brand text-bg-base' : 'glass-card text-text-3 border border-bg-border'
            }`}>
              {step > s ? <Check className="w-4 h-4" /> : s}
            </div>
            {s < 4 && <div className={`flex-1 h-0.5 transition-all ${step > s ? 'bg-brand' : 'bg-bg-raised'}`} />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Select Mobile */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            {/* Existing Plans */}
            {myPlans?.mobile_plans?.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-heading font-bold text-text-1 mb-4">Your Mobile Plans</h2>
                <div className="space-y-3">
                  {myPlans.mobile_plans.map(plan => (
                    <button
                      key={plan.id}
                      onClick={() => handleSelectExisting(plan)}
                      className="w-full p-4 rounded-[1.5rem] glass-elevated border border-bg-border hover:border-brand/50 transition-all text-left flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${CARRIER_COLORS[plan.carrier] || 'from-gray-500 to-gray-700'} flex items-center justify-center text-white font-bold shadow-lg`}>
                          {plan.carrier.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-text-1 capitalize">{plan.carrier}</p>
                          <p className="text-sm text-text-3 flex items-center gap-2 font-semibold mt-0.5">
                            <Phone className="w-3.5 h-3.5" /> {plan.phone_number}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-heading font-extrabold text-text-1">₹{plan.price}</p>
                        {plan.days_remaining !== null && (
                          <p className={`text-xs font-semibold mt-0.5 ${plan.days_remaining < 7 ? 'text-red' : plan.days_remaining < 14 ? 'text-amber' : 'text-brand'}`}>
                            {plan.days_remaining} days left
                          </p>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-text-3 group-hover:text-brand transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* New Number */}
            <Card variant="default">
              <h2 className="text-lg font-heading font-bold text-text-1 mb-4">Recharge New Number</h2>
              <div className="flex gap-3">
                <input
                  type="tel"
                  value={newNumber}
                  onChange={e => setNewNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="Enter 10-digit mobile number"
                  className="flex-1 bg-bg-raised border border-bg-border rounded-xl px-4 py-3 text-text-1 placeholder-text-3 focus:outline-none focus:border-brand transition-colors font-semibold"
                />
                <Button onClick={handleNewNumber} disabled={newNumber.length !== 10}>
                  Next <ArrowLeft className="w-4 h-4 ml-1 rotate-180" />
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Step 2: Select Plan */}
        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <button onClick={() => setStep(1)} className="text-text-3 hover:text-text-1 font-semibold text-sm mb-6 flex items-center gap-1 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            {/* Carrier picker (for new number) */}
            {isNewNumber && (
              <div className="mb-8">
                <h2 className="text-lg font-heading font-bold text-text-1 mb-3">Select Carrier</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {carriersData?.carriers?.map(c => (
                    <button
                      key={c.key}
                      onClick={() => setSelectedCarrier(c.key)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        selectedCarrier === c.key ? 'border-brand bg-brand-glow' : 'border-transparent glass-card hover:border-bg-border-h'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${CARRIER_COLORS[c.key] || 'from-gray-500 to-gray-700'} flex items-center justify-center text-white font-bold mb-2`}>
                        {c.name.charAt(0)}
                      </div>
                      <p className="font-bold text-text-1 text-sm">{c.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Plans grid */}
            {selectedCarrier && plansData?.plans && (
              <div>
                <h2 className="text-lg font-heading font-bold text-text-1 mb-4">
                  Select Plan {phoneNumber && <span className="text-text-3 font-semibold text-sm ml-2">for {phoneNumber}</span>}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plansData.plans.map(plan => {
                    const isCurrent = selectedMobileSub?.plan_id === plan.id;
                    return (
                      <button
                        key={plan.id}
                        onClick={() => handleSelectPlan(plan)}
                        className={`p-5 rounded-2xl border-2 text-left transition-all relative ${
                          isCurrent
                            ? 'border-brand/30 bg-brand-glow'
                            : 'border-transparent glass-elevated hover:border-brand/30'
                        }`}
                      >
                        {isCurrent && (
                          <span className="absolute top-3 right-3 text-[10px] px-2 py-0.5 rounded-full bg-brand-glow text-brand font-bold border border-brand/20 shadow-[0_0_10px_rgba(20,184,166,0.2)]">
                            CURRENT
                          </span>
                        )}
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-2xl font-heading font-extrabold text-text-1">₹{plan.price}</span>
                          <span className="text-xs font-semibold text-text-3 bg-bg-raised px-2 py-1 rounded-md">{plan.validity_days} days</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-text-2 mb-1.5">
                          <Wifi className="w-4 h-4 text-brand" /> {plan.data}
                        </div>
                        <div className="text-xs font-semibold text-text-3">{plan.calls} calls • {plan.sms} SMS</div>
                        {plan.ott_included?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {plan.ott_included.map(ott => (
                              <span key={ott} className="text-[10px] font-bold px-2 py-1 rounded bg-purple-glow text-purple">
                                {ott}
                              </span>
                            ))}
                          </div>
                        )}
                        {plan["5g"] && (
                          <span className="inline-block mt-3 text-[10px] px-2.5 py-1 rounded-full bg-brand-glow text-brand font-bold border border-brand/20">
                            5G
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Step 3: Confirm & Pay */}
        {step === 3 && selectedPlan && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <button onClick={() => setStep(2)} className="text-text-3 hover:text-text-1 font-semibold text-sm mb-6 flex items-center gap-1 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Change plan
            </button>

            <Card variant="elevated" className="mb-6">
              <h2 className="text-xl font-heading font-bold text-text-1 mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand" />
                Confirm Recharge
              </h2>

              <div className="space-y-1 mb-6 bg-bg-raised/40 p-2 rounded-2xl border border-bg-border">
                <div className="flex justify-between py-3 px-4 border-b border-bg-border">
                  <span className="text-text-3 font-semibold text-sm">Mobile Number</span>
                  <span className="font-bold text-text-1 flex items-center gap-2 text-sm">
                    <Phone className="w-3.5 h-3.5 text-brand" /> {phoneNumber}
                  </span>
                </div>
                <div className="flex justify-between py-3 px-4 border-b border-bg-border">
                  <span className="text-text-3 font-semibold text-sm">Carrier</span>
                  <span className="font-bold text-text-1 capitalize text-sm">{selectedPlan.carrier}</span>
                </div>
                <div className="flex justify-between py-3 px-4 border-b border-bg-border">
                  <span className="text-text-3 font-semibold text-sm">Plan</span>
                  <span className="font-bold text-text-1 text-sm">{selectedPlan.data} • {selectedPlan.validity_days} days</span>
                </div>
                {selectedPlan.ott_included?.length > 0 && (
                  <div className="flex justify-between py-3 px-4 border-b border-bg-border">
                    <span className="text-text-3 font-semibold text-sm">OTT Included</span>
                    <div className="flex flex-wrap gap-1 justify-end">
                      {selectedPlan.ott_included.map(ott => (
                        <span key={ott} className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-glow text-purple">
                          {ott}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex justify-between py-4 px-4 bg-brand/5 rounded-xl mt-1">
                  <span className="text-lg font-bold text-text-1">Amount</span>
                  <span className="text-2xl font-heading font-extrabold text-brand">₹{selectedPlan.price}</span>
                </div>
              </div>

              <Button onClick={handlePay} isLoading={paymentLoading} size="lg" className="w-full h-14">
                <Zap className="w-5 h-5 mr-2" />
                Pay ₹{selectedPlan.price}
              </Button>

              <p className="text-xs font-semibold text-text-3 text-center mt-4 tracking-wide uppercase">
                Powered by Razorpay • UPI, Cards, Net Banking accepted
              </p>
            </Card>
          </motion.div>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <motion.div key="step4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card variant="glow" className="text-center py-16">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
                className="w-24 h-24 mx-auto mb-8 rounded-full bg-brand-glow border border-brand/30 flex items-center justify-center shadow-[0_0_40px_rgba(20,184,166,0.3)]"
              >
                <Check className="w-12 h-12 text-brand" />
              </motion.div>
              <h2 className="text-3xl font-heading font-extrabold text-text-1 mb-3">Payment Received</h2>
              <p className="text-text-3 font-semibold mb-8 max-w-sm mx-auto">
                Your payment of <strong className="text-text-1 font-bold">₹{selectedPlan?.price}</strong> for <strong className="text-text-1 font-bold">{phoneNumber}</strong> was successful. Your recharge is currently processing and will reflect soon.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="secondary" onClick={() => { setStep(1); setSelectedPlan(null); }}>
                  Recharge Another
                </Button>
                <Button onClick={() => window.location.href = '/dashboard'}>
                  Go to Dashboard
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
