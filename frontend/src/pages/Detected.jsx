import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDetectedSubs, useConfirmDetection, useRejectDetection, useGmailScan, useDetectionStatus } from '../hooks/useTracking';
import ConfirmModal from '../components/ConfirmModal';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { getBrandInfo } from '../utils/brandIcons';

const SOURCE_BADGES = {
  gmail: { emoji: '📧', label: 'Gmail', color: '#EF4444' },
  desktop: { emoji: '🖥️', label: 'Desktop', color: '#A78BFA' },
  browser: { emoji: '🌐', label: 'Browser', color: '#3B82F6' },
  mobile: { emoji: '📱', label: 'Mobile', color: '#14B8A6' },
};

const getCurrencySymbol = (currencyCode) => {
  switch (currencyCode) {
    case 'USD': return '$';
    case 'EUR': return '€';
    case 'GBP': return '£';
    case 'INR': return '₹';
    default: return '₹';
  }
};

function AppSubscriptionCheck({ installedMatches, onYes, onNo }) {
  if (!installedMatches || installedMatches.length === 0) return null;

  return (
    <div className="mb-10 bg-brand-glow2 border border-brand/20 rounded-[2rem] p-6 shadow-[0_0_40px_rgba(20,184,166,0.1)]">
      <div className="flex items-center gap-3 mb-6">
        <div className="text-3xl">🖥️</div>
        <div>
          <h3 className="font-heading font-extrabold text-xl text-text-1 tracking-tight">We found these apps on your device</h3>
          <p className="text-text-3 text-sm font-semibold">Do you pay for any of these? Tap Yes to add them.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {installedMatches.map(app => (
          <AppCheckCard 
            key={app.id} 
            app={app} 
            onYes={(data) => onYes({ ...app, price: data.confirmed_price, currency: app.currency || 'USD', billing_cycle: 'monthly' })}
            onNo={() => onNo(app.id)}
          />
        ))}
      </div>
    </div>
  );
}

function AppCheckCard({ app, onYes, onNo }) {
  const [answered, setAnswered] = React.useState(false);
  const [price, setPrice] = React.useState(app.estimated_price || '');
  const [showPrice, setShowPrice] = React.useState(false);

  if (answered) return null;
  const brand = getBrandInfo(app.name);

  return (
    <div className="bg-bg-raised/50 border border-bg-border rounded-[1.5rem] p-4 flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div 
          className="w-12 h-12 rounded-[14px] flex items-center justify-center text-xl font-bold shadow-sm"
          style={{ backgroundColor: `${brand.color}20`, color: brand.color, border: `1px solid ${brand.color}40` }}
        >
          {brand.emoji}
        </div>
        <div>
          <h4 className="font-heading font-bold text-text-1">{app.name}</h4>
          <p className="text-xs text-text-3 font-semibold mt-0.5">
            {SOURCE_BADGES[app.source]?.emoji} Found on {app.source} ·{' '}
            {app.estimated_price ? `est. ${getCurrencySymbol(app.currency)}${app.estimated_price}/mo` : 'price unknown'}
          </p>
        </div>
      </div>

      {showPrice && (
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          step="0.01"
          className="w-[140px] bg-bg-raised border border-brand/50 rounded-lg text-text-1 px-3 py-2 text-sm focus:outline-none"
        />
      )}

      <div className="flex gap-3">
        {!showPrice ? (
          <Button onClick={() => setShowPrice(true)} size="sm">
            ✓ Yes, I subscribe
          </Button>
        ) : (
          <Button
            onClick={() => {
              onYes({ ...app, confirmed_price: parseFloat(price) || app.estimated_price });
              setAnswered(true);
            }}
            disabled={!price}
            size="sm"
          >
            Confirm {getCurrencySymbol(app.currency)}{price}/mo
          </Button>
        )}

        <Button variant="ghost" size="sm" onClick={() => { onNo(app.id); setAnswered(true); }}>
          No
        </Button>
      </div>
    </div>
  );
}

function GmailConnectBanner({ onConnect, isConnecting }) {
  return (
    <div className="mb-10 glass-card bg-gradient-to-r from-bg-surface to-red-glow/20 border-red/20 rounded-[2rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-red-glow border border-red/30 text-red flex items-center justify-center font-bold shadow-lg shadow-red/20">
            G
          </div>
          <h3 className="font-heading font-extrabold text-xl text-text-1">Connect Gmail to find more subscriptions</h3>
        </div>
        <p className="text-sm text-text-3 font-semibold mb-4 max-w-xl leading-relaxed">
          We'll scan 12 months of receipt emails to find every subscription charge.
          Read-only access — we never send emails or store your email content.
        </p>
        <div className="flex gap-6 text-xs text-text-2 font-bold uppercase tracking-wider">
          {['Read-only access', 'No emails stored', 'Disconnect anytime'].map(item => (
            <span key={item} className="flex items-center gap-1.5"><span className="text-brand">✓</span> {item}</span>
          ))}
        </div>
      </div>
      <Button 
        onClick={onConnect} 
        isLoading={isConnecting}
        className="bg-white text-bg-base hover:bg-text-2 border-none px-8 py-4 shrink-0 shadow-[0_4px_20px_rgba(255,255,255,0.15)]"
      >
        <span className="font-bold mr-2 text-red">G</span>
        {isConnecting ? 'Opening Google...' : 'Connect Gmail'}
      </Button>
    </div>
  );
}

export default function Detected() {
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [isConnectingGmail, setIsConnectingGmail] = useState(false);
  const { data: detections = [], isLoading } = useDetectedSubs();
  const { data: status } = useDetectionStatus();
  const confirmMutation = useConfirmDetection();
  const rejectMutation = useRejectDetection();
  const gmailScanMutation = useGmailScan();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('gmail') === 'connected' || params.get('scan') === 'true') {
      gmailScanMutation.mutate();
      window.history.replaceState({}, '', '/detected');
      toast.success('Gmail connected! Scanning receipts...');
    }
  }, []);

  const handleConfirm = async (formData) => {
    await confirmMutation.mutateAsync(formData);
    setConfirmTarget(null);
    toast.success('Subscription added!');
  };

  const handleReject = async (id) => {
    await rejectMutation.mutateAsync(id);
    toast('Detection dismissed');
  };

  const handleGmailConnect = async () => {
    setIsConnectingGmail(true);
    try {
      const { data } = await api.get('/gmail/authorize');
      window.location.href = data.auth_url; // redirect to Google
    } catch (err) {
      toast.error('Could not initiate Gmail connection. Did you set up .env?');
      setIsConnectingGmail(false);
    }
  };

  const gmailDetections = detections.filter(d => d.source === 'gmail');
  const deviceDetections = detections.filter(d => d.source !== 'gmail');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">Auto-Detected</h1>
          <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">Subscriptions found via real usage tracking & email receipts</p>
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => <Skeleton key={i} className="h-48 w-full rounded-[2rem] bg-bg-raised border border-bg-border" />)}
        </div>
      )}

      {/* Gmail Connect Banner if not connected */}
      {!isLoading && status && !status.gmail_configured && (
        <GmailConnectBanner onConnect={handleGmailConnect} isConnecting={isConnectingGmail} />
      )}

      {/* App Subscription Check for device detections (Smart Fallback) */}
      {!isLoading && deviceDetections.length > 0 && (
        <AppSubscriptionCheck 
          installedMatches={deviceDetections} 
          onYes={(data) => handleConfirm({ ...data, name: data.name })}
          onNo={handleReject}
        />
      )}

      {/* Empty state — nothing connected */}
      {!isLoading && detections.length === 0 && status && !status.gmail_configured && !status.desktop_agent_connected && (
        <Card className="text-center py-16 mb-8 border-dashed border-bg-border">
          <div className="text-5xl mb-5 opacity-60">🔌</div>
          <h3 className="text-2xl font-heading font-bold text-text-1 mb-3">Connect a source to start detecting</h3>
          <p className="text-text-3 font-semibold mb-8 max-w-lg mx-auto">
            Subly detects your subscriptions by scanning installed apps, browser history, and email receipts. No fake data — only real results.
          </p>
        </Card>
      )}

      {/* Empty state — connected but nothing found */}
      {!isLoading && detections.length === 0 && (status?.gmail_configured || status?.desktop_agent_connected) && (
        <div className="text-center py-20 rounded-[2rem] border-dashed border-2 border-bg-border">
          <div className="text-5xl mb-4 opacity-50">🔍</div>
          <h3 className="text-2xl font-heading font-bold text-text-1 mb-2">No pending detections</h3>
          <p className="text-text-3 font-semibold mb-6 max-w-md mx-auto">
            {status?.desktop_agent_connected && !status?.gmail_configured
              ? 'The desktop agent is scanning your apps and browser history. New detections will appear here.'
              : 'You have reviewed all detected subscriptions.'}
          </p>
          {status?.gmail_configured && (
            <Button onClick={() => gmailScanMutation.mutate()} isLoading={gmailScanMutation.isPending} variant="secondary">
              Scan Gmail Again
            </Button>
          )}
        </div>
      )}

      {/* Real detections grid for Gmail detections */}
      {!isLoading && gmailDetections.length > 0 && (
        <div>
          <h3 className="font-heading font-bold text-lg text-text-2 mb-4 uppercase tracking-widest">Found in Gmail Receipts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence>
              {gmailDetections.map((d) => {
                const badge = SOURCE_BADGES[d.source] || SOURCE_BADGES.gmail;
                const brand = getBrandInfo(d.name);
                return (
                  <motion.div key={d.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}>
                    <Card variant="elevated" className="h-full flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-4">
                            <div 
                              className="w-12 h-12 rounded-[14px] flex items-center justify-center text-xl font-bold shadow-sm"
                              style={{ backgroundColor: `${brand.color}20`, color: brand.color, border: `1px solid ${brand.color}40` }}
                            >
                              {brand.emoji}
                            </div>
                            <div>
                              <h3 className="text-lg font-heading font-bold text-text-1">{d.name}</h3>
                              <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-full border" style={{ backgroundColor: `${badge.color}15`, color: badge.color, borderColor: `${badge.color}30` }}>
                                <span>{badge.emoji}</span> <span>{badge.label}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="mb-6 p-4 rounded-xl bg-bg-raised/40 border border-bg-border">
                          <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-text-3 mb-2">
                            <span>Confidence</span>
                            <span className={d.confidence > 0.8 ? 'text-brand' : d.confidence > 0.6 ? 'text-amber' : 'text-red'}>
                              {Math.round(d.confidence * 100)}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-bg-raised rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${d.confidence * 100}%`, backgroundColor: d.confidence > 0.8 ? '#14B8A6' : d.confidence > 0.6 ? '#F59E0B' : '#FF6B6B' }} />
                          </div>
                        </div>
                        {d.estimated_price && <p className="text-xs font-semibold text-text-3 mb-6">Estimated price: <span className="text-text-1 font-heading font-bold text-base ml-1">{getCurrencySymbol(d.currency)}{d.estimated_price}/mo</span></p>}
                      </div>
                      <div className="flex gap-3">
                        <Button className="flex-1" onClick={() => setConfirmTarget(d)}>✓ Confirm</Button>
                        <Button variant="danger" className="flex-1" onClick={() => handleReject(d.id)} isLoading={rejectMutation.isPending}>✗ Reject</Button>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      <AnimatePresence>
        {confirmTarget && (
          <ConfirmModal detection={confirmTarget} onConfirm={(data) => handleConfirm({ ...data, name: confirmTarget.name })} onClose={() => setConfirmTarget(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
