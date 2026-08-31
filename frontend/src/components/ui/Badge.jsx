import React from 'react';
import { cn } from './Button';

const variantStyles = {
 success: 'bg-emerald-glow text-emerald border border-emerald/30',
 danger: 'bg-red-glow text-red border border-red/30',
 warning: 'bg-amber/10 text-amber border border-amber/30',
 info: 'bg-brand-glow text-brand border border-brand/30',
 zombie: 'bg-red-glow text-red border border-red/50 animate-glow-pulse shadow-[0_0_10px_rgba(239,68,68,0.3)]',
};

export default function Badge({
 children,
 variant = 'info',
 className,
 ...props
}) {
 return (
 <span
 className={cn(
 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider font-sans',
 variantStyles[variant],
 className
 )}
 {...props}
 >
 {children}
 </span>
 );
}
