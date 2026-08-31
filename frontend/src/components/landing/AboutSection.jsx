import { motion } from 'framer-motion'
import { TextRollButton } from './TextRollButton'

export function AboutSection() {
 const smallImage = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80'
 const largeImage = 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1280&q=80'

 return (
 <section id="how-it-works" className="py-20 md:py-28 bg-surface">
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
 1
 </span>
 <span className="text-[13px] font-medium text-gray-500 tracking-wide uppercase">
 What Subly does
 </span>
 </motion.div>

 {/* Section heading */}
 <motion.h2
 initial={{ opacity: 0, y: 20 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true }}
 transition={{ duration: 0.6, delay: 0.1 }}
 className="text-gray-900 font-extrabold max-w-[700px] mb-12 md:mb-16"
 style={{
 fontFamily: "'Sora', -apple-system, sans-serif",
 fontSize: 'clamp(1.5rem, 4vw, 3rem)',
 lineHeight: 1.12,
 letterSpacing: '-0.03em',
 }}
 >
 One platform to track, analyse, and kill every wasted subscription.
 </motion.h2>

 {/* MOBILE/TABLET layout — stacked */}
 <div className="lg:hidden">
 <motion.p
 initial={{ opacity: 0 }}
 whileInView={{ opacity: 1 }}
 viewport={{ once: true }}
 transition={{ duration: 0.5, delay: 0.2 }}
 className="text-[15px] text-gray-500 leading-relaxed mb-8 max-w-md"
 >
 Subly connects to your email, tracks your installed apps,
 and uses AI to find subscriptions you're paying for but
 never using. Cancel waste in one click.
 </motion.p>

 <TextRollButton
 text="Learn how it works"
 variant="dark"
 size="md"
 onClick={() => {
 document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
 }}
 />

 <div className="grid grid-cols-2 gap-3 mt-10">
 <div className="rounded-2xl overflow-hidden aspect-square">
 <img src={smallImage} alt="Subscription analytics dashboard" className="w-full h-full object-cover" />
 </div>
 <div className="rounded-2xl overflow-hidden aspect-square">
 <img src={largeImage} alt="Financial data visualization" className="w-full h-full object-cover" />
 </div>
 </div>
 </div>

 {/* DESKTOP layout — exact Axion 3-column grid */}
 <div className="hidden lg:grid grid-cols-[26%_1fr_48%] gap-5 items-start">
 {/* Left col — small image */}
 <motion.div
 initial={{ opacity: 0, y: 24 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true }}
 transition={{ duration: 0.6, delay: 0.1 }}
 className="rounded-2xl overflow-hidden aspect-[3/4]"
 >
 <img src={smallImage} alt="Subscription analytics" className="w-full h-full object-cover" />
 </motion.div>

 {/* Center col — text + button */}
 <motion.div
 initial={{ opacity: 0, y: 24 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true }}
 transition={{ duration: 0.6, delay: 0.2 }}
 className="flex flex-col justify-end h-full pb-4"
 >
 <p
 className="text-[15px] text-gray-500 leading-relaxed mb-8"
 style={{ maxWidth: '280px' }}
 >
 Subly connects to your email
 <br />
 and tracks app usage to find
 <br />
 every subscription you pay for.
 </p>

 <TextRollButton
 text="Learn how it works"
 variant="dark"
 size="md"
 onClick={() => {
 document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
 }}
 />
 </motion.div>

 {/* Right col — large image */}
 <motion.div
 initial={{ opacity: 0, y: 24 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true }}
 transition={{ duration: 0.6, delay: 0.3 }}
 className="rounded-2xl overflow-hidden aspect-[4/3]"
 >
 <img src={largeImage} alt="Financial tracking visualization" className="w-full h-full object-cover" />
 </motion.div>
 </div>
 </div>
 </section>
 )
}
