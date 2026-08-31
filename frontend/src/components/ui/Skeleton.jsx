import React from 'react';
import { cn } from './Button';

export default function Skeleton({ className, ...props }) {
 return (
 <div
 className={cn(
 'animate-pulse rounded-card bg-bg-raised',
 className
 )}
 {...props}
 />
 );
}
