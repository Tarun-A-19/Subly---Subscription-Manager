import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Sparkles, CheckCircle2, ShieldCheck, BarChart3, Smartphone } from 'lucide-react'
import { TextRollButton } from './TextRollButton'

export function HeroSection() {
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  })

  // Parallax effects
  const yBg = useTransform(scrollYProgress, [0, 1], [0, 200])
  const opacityWidgets = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const scaleWidgets = useTransform(scrollYProgress, [0, 0.5], [1, 0.9])

  return (
    <section 
      ref={containerRef}
      id="hero" 
      className="relative min-h-screen overflow-hidden bg-bgBase text-text1 flex flex-col justify-center pt-24"
    >
      {/* Abstract Animated Blur Background */}
      <motion.div 
        style={{ y: yBg }} 
        className="absolute inset-0 z-0 pointer-events-none opacity-50 overflow-hidden"
      >
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-brand/20 rounded-full blur-[120px] mix-blend-screen animate-pulse duration-[8000ms]" />
        <div className="absolute top-[20%] right-[10%] w-[400px] h-[400px] bg-purple/20 rounded-full blur-[100px] mix-blend-screen" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-coral/10 rounded-full blur-[120px] mix-blend-screen" />
        
        {/* Decorative Circular Arcs */}
        <div className="absolute top-[10%] right-[15%] w-[500px] h-[500px] border border-dashed border-white/10 rounded-full animate-[spin_60s_linear_infinite]" />
        <div className="absolute top-[15%] right-[20%] w-[400px] h-[400px] border border-dashed border-white/5 rounded-full animate-[spin_40s_linear_infinite_reverse]" />
      </motion.div>

      {/* Main Content Container */}
      <div className="max-w-8xl mx-auto px-6 w-full relative z-10 grid lg:grid-cols-[1fr_auto] gap-12 lg:gap-24 items-center">
        
        {/* LEFT COLUMN: Headline & Copy */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="max-w-[700px] pt-12 lg:pt-0"
        >
          {/* Label */}
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full glass-elevated !p-0 !py-1.5 !px-4 border-brand/30">
            <Sparkles className="w-4 h-4 text-brand" />
            <span className="text-[12px] font-bold tracking-widest uppercase text-brand">
              Subly — Subscription Intelligence
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-extrabold leading-[1.05] tracking-tighter mb-8 text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/60">
            Know what you pay for.<br/>
            Stop paying for<br/>
            what you don't use.
          </h1>

          {/* Subcopy */}
          <p className="text-lg md:text-xl text-text2 leading-relaxed mb-10 max-w-[540px]">
            Subly automatically tracks your subscriptions across devices, flags forgotten "zombie" plans, and lets you manage everything—from streaming services to UPI mobile recharges—in one place.
          </p>

          {/* CTA Row */}
          <div className="flex flex-wrap items-center gap-6">
            <button 
              className="btn-primary !px-8 !py-4 !text-lg"
              onClick={() => window.location.href = '/signup'}
            >
              Start tracking free <ArrowRight className="w-5 h-5 ml-1" />
            </button>
            <span className="text-sm font-medium text-text3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald" />
              Secure & Private
            </span>
          </div>

          {/* Feature Highlight Strip (Replacing Social Proof) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-4 pt-8 border-t border-white/10"
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                <span className="text-sm">📧</span>
              </div>
              <span className="text-sm font-semibold text-text2">Auto-detects via Gmail</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                <Smartphone className="w-4 h-4 text-purple" />
              </div>
              <span className="text-sm font-semibold text-text2">Real usage tracking</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                <span className="text-sm">⚡</span>
              </div>
              <span className="text-sm font-semibold text-text2">In-app UPI payments</span>
            </div>
          </motion.div>
        </motion.div>

        {/* RIGHT COLUMN: Floating Widgets */}
        <motion.div 
          style={{ opacity: opacityWidgets, scale: scaleWidgets }}
          className="relative hidden lg:block w-[500px] h-[600px]"
        >
          {/* Widget 1: Zombie Alert (Top Right) */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="absolute top-10 right-0 glass-elevated w-72 backdrop-blur-xl border-white/10 shadow-2xl"
          >
            {/* Side Label */}
            <div className="absolute top-1/2 -left-16 -translate-y-1/2 -rotate-90 text-[10px] font-bold tracking-[0.2em] text-text3 uppercase whitespace-nowrap">
              Tracking
            </div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-coral flex items-center gap-1.5 uppercase tracking-wider">
                <div className="w-2 h-2 rounded-full bg-coral animate-pulse" /> Zombie Alert
              </span>
              <span className="text-xs text-text3">This Month</span>
            </div>
            <div className="flex items-center gap-4">
              {/* Fake Progress Ring */}
              <div className="relative w-16 h-16 rounded-full border-4 border-bgRaised flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="none" className="text-coral" strokeDasharray="175" strokeDashoffset="130" strokeLinecap="round" />
                </svg>
                <span className="font-bold text-lg text-text1">2</span>
              </div>
              <div>
                <p className="text-sm text-text1 font-medium leading-tight mb-1">
                  2 of 8 subscriptions<br/>unused this month
                </p>
                <p className="text-[11px] text-text3 font-medium border border-white/10 rounded px-2 py-0.5 inline-block">Sample Data</p>
              </div>
            </div>
          </motion.div>

          {/* Widget 2: Spend Intel (Middle Left) */}
          <motion.div 
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="absolute top-[220px] left-12 glass-elevated w-[340px] backdrop-blur-xl border-white/10 shadow-2xl z-20"
          >
            {/* Side Label */}
            <div className="absolute top-1/2 -left-16 -translate-y-1/2 -rotate-90 text-[10px] font-bold tracking-[0.2em] text-text3 uppercase whitespace-nowrap">
              Detection
            </div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-brand flex items-center gap-1.5 uppercase tracking-wider">
                <BarChart3 className="w-3.5 h-3.5" /> Spend Intel
              </span>
              <span className="text-xs text-text3">Sample Data</span>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs text-text3 mb-1">Total Monthly</p>
                  <p className="text-3xl font-black text-text1 tracking-tight">₹1,498</p>
                </div>
                <div className="h-10 w-24 flex items-end gap-1.5 mr-2">
                  {[40, 60, 30, 80, 50, 100].map((h, i) => (
                    <div key={i} className="flex-1 bg-brand rounded-t-sm" style={{ height: `${h * 0.9}%`, opacity: i === 5 ? 1 : 0.3 }} />
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-white/5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text2 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-brand" /> Streaming</span>
                  <span className="text-text1 font-medium">₹848</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text2 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple" /> Productivity</span>
                  <span className="text-text1 font-medium">₹650</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Widget 3: AI Tip (Bottom Right) */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="absolute bottom-10 right-4 glass-card w-64 backdrop-blur-xl border-brand/30 bg-brand/5 shadow-2xl p-4"
          >
            {/* Side Label */}
            <div className="absolute top-1/2 -left-16 -translate-y-1/2 -rotate-90 text-[10px] font-bold tracking-[0.2em] text-text3 uppercase whitespace-nowrap">
              Insights
            </div>
            <div className="flex gap-3">
              <div className="mt-1 w-8 h-8 rounded-full bg-brand/20 flex flex-shrink-0 items-center justify-center">
                <Sparkles className="w-4 h-4 text-brand" />
              </div>
              <div>
                <span className="block text-xs font-bold text-brand uppercase tracking-wider mb-1">AI Tip</span>
                <p className="text-[13px] text-text2 leading-snug">
                  Bundle your Jio recharge with Prime and save <strong>₹100/mo</strong>.
                </p>
              </div>
            </div>
          </motion.div>

        </motion.div>
      </div>
    </section>
  )
}
