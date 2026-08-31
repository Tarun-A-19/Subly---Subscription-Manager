import React from 'react';
import { motion } from 'framer-motion';
import { cn } from './Button';

const variantStyles = {
  default: 'glass-card hover:-translate-y-1',
  zombie:  'zombie-card hover:-translate-y-1',
  elevated: 'glass-elevated hover:-translate-y-1',
  glow:    'glass-card border-brand/50 shadow-[0_10px_40px_-10px_rgba(20,184,166,0.15)] hover:-translate-y-1',
};

export default function Card({
 children,
 variant = 'default',
 className,
 delay = 0,
 ...props
}) {
 return (
 <motion.div
 initial={{ opacity: 0, y: 16 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
 className={cn(
 'transition-all duration-200',
 variantStyles[variant],
 className
 )}
 {...props}
 >
 {children}
 </motion.div>
 );
}
