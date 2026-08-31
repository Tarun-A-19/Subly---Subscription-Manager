import React from 'react';

/**
 * AuroraBackground — Global background with drifting color orbs and subtle grid.
 * Renders behind all content via fixed positioning and z-index: -1.
 * Never plain — always beautiful.
 */
export default function AuroraBackground() {
 return (
 <div
 className="fixed inset-0 pointer-events-none overflow-hidden"
 style={{ zIndex: -1, background: '#080812' }}
 aria-hidden="true"
 >
 {/* Orb 1: Purple */}
 <div
 className="absolute animate-drift1"
 style={{
 top: '-200px',
 left: '-100px',
 width: '600px',
 height: '600px',
 borderRadius: '50%',
 background: 'rgba(124,58,237,0.15)',
 filter: 'blur(80px)',
 }}
 />

 {/* Orb 2: Emerald */}
 <div
 className="absolute animate-drift2"
 style={{
 bottom: '-100px',
 right: '-50px',
 width: '500px',
 height: '500px',
 borderRadius: '50%',
 background: 'rgba(16,185,129,0.10)',
 filter: 'blur(80px)',
 }}
 />

 {/* Orb 3: Indigo */}
 <div
 className="absolute animate-drift3"
 style={{
 top: '40%',
 left: '60%',
 width: '400px',
 height: '400px',
 borderRadius: '50%',
 background: 'rgba(99,102,241,0.12)',
 filter: 'blur(80px)',
 }}
 />

 {/* Grid overlay */}
 <div
 className="absolute inset-0"
 style={{
 backgroundImage:
 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
 backgroundSize: '60px 60px',
 }}
 />
 </div>
 );
}
