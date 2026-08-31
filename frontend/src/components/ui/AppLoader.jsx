import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ParticleTextEffect } from './ParticleTextEffect';

const INTRO_WORDS = [
 "SUBSCRIPTIONS",
 "MADE EASY",
 "SUBLY",
];

export default function AppLoader({ onComplete }) {
 const [isDone, setIsDone] = useState(false);

 const handleParticleComplete = () => {
 setIsDone(true);
 setTimeout(() => {
 if (onComplete) onComplete();
 }, 400);
 };

 return (
 <AnimatePresence>
 {!isDone && (
 <motion.div
 key="app-loader"
 initial={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 transition={{ duration: 0.4, ease: 'easeInOut' }}
 className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
 style={{ backgroundColor: '#050505' }}
 >
 <ParticleTextEffect
 words={INTRO_WORDS}
 onComplete={handleParticleComplete}
 />
 </motion.div>
 )}
 </AnimatePresence>
 );
}
