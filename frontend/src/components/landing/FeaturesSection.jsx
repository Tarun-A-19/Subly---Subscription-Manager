import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

function FeatureCard({ title, description, label, imageSrc, videoBg, index }) {
 const isWide = index % 2 === 0

 return (
 <motion.div
 initial={{ opacity: 0, y: 24 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true }}
 transition={{ duration: 0.6, delay: index * 0.1 }}
 className={`group ${isWide ? 'col-span-1' : 'col-span-1'}`}
 >
 {/* Media container */}
 <div
 className="relative rounded-2xl overflow-hidden mb-4 cursor-pointer"
 style={{
 aspectRatio: isWide ? '16/10' : '4/3',
 background: videoBg || '#1a1d2e',
 }}
 >
 {/* Background image */}
 <img
 src={imageSrc}
 alt={title}
 className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
 />

 {/* Gradient overlay */}
 <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />

 {/* Hover pill — expands on hover (Axion pattern) */}
 <div
 className="
 pill-expand
 absolute bottom-4 right-4
 bg-surface rounded-full
 flex items-center gap-2
 px-2.5 py-2
 "
 style={{ width: '36px' }}
 onMouseEnter={(e) => {
 e.currentTarget.style.width = isWide ? '148px' : '148px'
 }}
 onMouseLeave={(e) => {
 e.currentTarget.style.width = '36px'
 }}
 >
 <ArrowUpRight
 className="w-4 h-4 text-gray-900 flex-shrink-0 -rotate-45 transition-transform duration-300"
 style={{ minWidth: '16px' }}
 />
 <span className="text-[12px] font-medium text-gray-900 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
 Learn more
 </span>
 </div>
 </div>

 {/* Card text */}
 <p className="text-[13px] text-gray-400 leading-relaxed mb-2 line-clamp-2">
 {description}
 </p>

 <h3
 className="text-gray-900 font-bold text-lg mb-2"
 style={{ fontFamily: "'Sora', -apple-system, sans-serif" }}
 >
 {title}
 </h3>

 {label && (
 <span className="inline-block text-[11px] text-gray-400 font-medium tracking-wide uppercase">
 {label}
 </span>
 )}
 </motion.div>
 )
}

export function FeaturesSection() {
 const features = [
 {
 title: 'Auto-Detection',
 description: 'Connects to Gmail and scans 12 months of receipts. Every subscription found automatically — no manual entry.',
 imageSrc: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&q=80',
 videoBg: '#1a1d2e',
 label: 'Gmail + App scanning'
 },
 {
 title: 'Zombie Detection',
 description: 'Our AI tracks how many hours you spend on each app. Services you pay for but never use are flagged instantly.',
 imageSrc: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&q=80',
 videoBg: '#2a1d3e',
 label: 'Isolation Forest ML'
 },
 {
 title: 'Plan Comparison',
 description: 'Compare Jio, Airtel, Vi and BSNL plans. Find bundles that include your streaming services at lower total cost.',
 imageSrc: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80',
 videoBg: '#1d2a1a',
 label: 'Indian carrier plans'
 },
 {
 title: 'Bill Management',
 description: 'Pay mobile recharges, track due dates, and cancel unused subscriptions — all without leaving Subly.',
 imageSrc: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&q=80',
 videoBg: '#1a2a2d',
 label: 'Razorpay powered'
 },
 ]

 return (
 <section id="features" className="py-20 md:py-28" style={{ background: '#F5F5F5' }}>
 <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-10">
 {/* Badge row */}
 <motion.div
 initial={{ opacity: 0, y: 16 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true }}
 transition={{ duration: 0.6 }}
 className="flex items-center gap-3 mb-8"
 >
 <span className="w-7 h-7 rounded-full bg-gray-900 text-white text-[12px] font-bold flex items-center justify-center">
 2
 </span>
 <span className="text-[13px] font-medium text-gray-500 tracking-wide uppercase">
 Platform features
 </span>
 </motion.div>

 {/* Section heading */}
 <motion.h2
 initial={{ opacity: 0, y: 20 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true }}
 transition={{ duration: 0.6, delay: 0.1 }}
 className="text-gray-900 font-extrabold mb-12 md:mb-16"
 style={{
 fontFamily: "'Sora', -apple-system, sans-serif",
 fontSize: 'clamp(1.5rem, 4vw, 3rem)',
 lineHeight: 1.12,
 letterSpacing: '-0.03em',
 }}
 >
 What Subly does
 </motion.h2>

 {/* 2-column feature grid */}
 <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-6">
 {features.map((feature, i) => (
 <FeatureCard key={i} {...feature} index={i} />
 ))}
 </div>
 </div>
 </section>
 )
}
