import React from 'react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export function cn(...inputs) {
 return twMerge(clsx(inputs));
}

const variantStyles = {
 primary:
 'bg-gradient-to-r from-coral to-amber text-white shadow-[0_4px_15px_rgba(255,107,107,0.3)] hover:opacity-90',
 secondary:
 'bg-bg-raised text-text-1 border border-bg-border hover:border-brand hover:bg-bg-surface',
 danger:
 'bg-red-glow text-red border border-red/30 shadow-[0_0_15px_rgba(239,68,68,0.1)] hover:bg-red/20',
 ghost:
 'bg-transparent text-text-2 hover:text-text-1 hover:bg-bg-raised',
};

const sizeStyles = {
 sm: 'px-4 py-2 text-sm',
 md: 'px-7 py-3 text-[15px]',
 lg: 'px-10 py-4 text-lg font-bold',
};

export default function Button({
 children,
 variant = 'primary',
 size = 'md',
 className,
 isLoading = false,
 disabled = false,
 ...props
}) {
 return (
 <motion.button
 whileHover={{ y: -1, scale: 1.015 }}
 whileTap={{ scale: 0.98, y: 0 }}
 className={cn(
 'relative inline-flex items-center justify-center font-sans font-semibold rounded-full transition-all duration-200 outline-none cursor-pointer',
 'focus-visible:ring-2 focus-visible:ring-emerald-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
 'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
 variantStyles[variant],
 sizeStyles[size],
 className
 )}
 disabled={disabled || isLoading}
 {...props}
 >
 {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
 {children}
 </motion.button>
 );
}
