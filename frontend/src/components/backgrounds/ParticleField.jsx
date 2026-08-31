import React, { useRef, useEffect } from 'react';

/**
 * ParticleField — Canvas-based particle effect for hero sections.
 * 30 tiny particles drifting upward at varying speeds.
 * Uses requestAnimationFrame for smooth, layout-safe animation.
 */
export default function ParticleField({ className = '' }) {
 const canvasRef = useRef(null);
 const animRef = useRef(null);
 const particlesRef = useRef([]);

 useEffect(() => {
 const canvas = canvasRef.current;
 if (!canvas) return;

 const ctx = canvas.getContext('2d');
 const dpr = window.devicePixelRatio || 1;

 const resize = () => {
 const rect = canvas.getBoundingClientRect();
 canvas.width = rect.width * dpr;
 canvas.height = rect.height * dpr;
 ctx.scale(dpr, dpr);
 };

 resize();
 window.addEventListener('resize', resize);

 // Initialize particles
 const rect = canvas.getBoundingClientRect();
 particlesRef.current = Array.from({ length: 30 }, () => ({
 x: Math.random() * rect.width,
 y: Math.random() * rect.height,
 size: 1.5 + Math.random() * 2.5,
 speed: 0.15 + Math.random() * 0.4,
 opacity: 0.08 + Math.random() * 0.2,
 color: Math.random() > 0.6
 ? `rgba(124,58,237,${0.2 + Math.random() * 0.3})`
 : `rgba(255,255,255,${0.08 + Math.random() * 0.12})`,
 }));

 const animate = () => {
 const { width, height } = canvas.getBoundingClientRect();
 ctx.clearRect(0, 0, width, height);

 particlesRef.current.forEach((p) => {
 p.y -= p.speed;
 if (p.y < -10) {
 p.y = height + 10;
 p.x = Math.random() * width;
 }

 ctx.beginPath();
 ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
 ctx.fillStyle = p.color;
 ctx.fill();
 });

 animRef.current = requestAnimationFrame(animate);
 };

 animate();

 return () => {
 window.removeEventListener('resize', resize);
 if (animRef.current) cancelAnimationFrame(animRef.current);
 };
 }, []);

 return (
 <canvas
 ref={canvasRef}
 className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
 aria-hidden="true"
 />
 );
}
