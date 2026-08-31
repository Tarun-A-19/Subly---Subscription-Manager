import React from 'react';
/**
 * PageTransition — Wraps each route in a fade+slide animation.
 * Uses a short, smooth transition to prevent white flashes.
 * Background color matches bg-base to eliminate flash.
 */
export default function PageTransition({ children }) {
 // Removing the Framer Motion animation and black background
 // to fix the black screen bug and stop the annoying animations.
 return (
 <div className="w-full min-h-screen pb-12">
 {children}
 </div>
 );
}
