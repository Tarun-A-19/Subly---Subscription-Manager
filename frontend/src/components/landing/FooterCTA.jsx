import { motion } from 'framer-motion'
import { TextRollButton } from './TextRollButton'

export function FooterCTA() {
 return (
 <section className="py-20 md:py-28 bg-gray-900">
 <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-10">
 <motion.div
 initial={{ opacity: 0, y: 24 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true }}
 transition={{ duration: 0.6 }}
 className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-16"
 >
 {/* Left */}
 <div>
 <div className="mb-4">
 <span
 className="
 inline-block px-4 py-1.5 rounded-full
 text-[11px] font-semibold tracking-widest uppercase
 text-gray-400 bg-surface/5 border border-white/10
 "
 >
 Subly — Subscription Intelligence
 </span>
 </div>
 <h2
 className="text-white font-extrabold max-w-lg"
 style={{
 fontFamily: "'Sora', -apple-system, sans-serif",
 fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
 lineHeight: 1.12,
 letterSpacing: '-0.03em',
 }}
 >
 Stop paying for subscriptions you don't use.
 </h2>
 </div>

 {/* Right */}
 <div className="flex flex-col items-start md:items-end gap-3">
 <TextRollButton
 text="Start tracking free"
 variant="orange"
 size="lg"
 onClick={() => window.location.href = '/signup'}
 />
 <span className="text-[12px] text-gray-500 font-medium">
 No credit card required · 2 min setup
 </span>
 </div>
 </motion.div>

 {/* Bottom bar */}
 <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
 <span className="text-[12px] text-gray-500">
 © 2025 Subly. All rights reserved.
 </span>
 <div className="flex items-center gap-6">
 {['Privacy', 'Terms', 'Contact'].map(item => (
 <a
 key={item}
 href="#"
 className="text-[12px] text-gray-500 hover:text-gray-300 transition-colors no-underline"
 >
 {item}
 </a>
 ))}
 </div>
 </div>
 </div>
 </section>
 )
}
