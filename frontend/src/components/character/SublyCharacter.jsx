import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * SublyCharacter — Pixar-style 2.5D illustrated human character via SVG.
 * Supports 5 emotion states: idle, worried, shocked, happy, celebrate.
 * All transitions use spring physics for smooth organic motion.
 */

const emotionConfig = {
 idle: {
 leftBrowY: 95, rightBrowY: 95,
 leftBrowRotate: 0, rightBrowRotate: 0,
 eyeScaleY: 1, pupilScale: 1,
 mouthD: 'M 82 200 Q 100 210 118 200',
 mouthType: 'path',
 armLeftRotate: 10, armRightRotate: -10,
 bodyColor: '#1E2A4A',
 },
 worried: {
 leftBrowY: 90, rightBrowY: 90,
 leftBrowRotate: -12, rightBrowRotate: 12,
 eyeScaleY: 1.1, pupilScale: 0.9,
 mouthD: 'M 84 205 Q 100 198 116 205',
 mouthType: 'path',
 armLeftRotate: 20, armRightRotate: -20,
 bodyColor: '#1E2A4A',
 },
 shocked: {
 leftBrowY: 83, rightBrowY: 83,
 leftBrowRotate: -5, rightBrowRotate: 5,
 eyeScaleY: 1.3, pupilScale: 0.6,
 mouthType: 'circle',
 armLeftRotate: -40, armRightRotate: 40,
 bodyColor: '#1E2A4A',
 },
 happy: {
 leftBrowY: 93, rightBrowY: 93,
 leftBrowRotate: 4, rightBrowRotate: -4,
 eyeScaleY: 0.85, pupilScale: 1,
 mouthD: 'M 80 200 Q 100 215 120 200',
 mouthType: 'path',
 armLeftRotate: -5, armRightRotate: 5,
 bodyColor: '#1E2A4A',
 },
 celebrate: {
 leftBrowY: 85, rightBrowY: 85,
 leftBrowRotate: 6, rightBrowRotate: -6,
 eyeScaleY: 0.7, pupilScale: 1,
 mouthD: 'M 78 198 Q 100 218 122 198',
 mouthType: 'path',
 armLeftRotate: -60, armRightRotate: 60,
 bodyColor: '#1E2A4A',
 },
};

const springConfig = { type: 'spring', stiffness: 200, damping: 20 };

export default function SublyCharacter({ emotion = 'idle' }) {
 const config = emotionConfig[emotion] || emotionConfig.idle;
 
 const confettiParticles = useMemo(() => {
 if (emotion !== 'celebrate') return [];
 return Array.from({ length: 12 }, (_, i) => ({
 x: 60 + Math.random() * 80,
 y: 50 + Math.random() * 100,
 color: ['#7C3AED', '#10B981', '#F59E0B', '#EF4444', '#A78BFA'][i % 5],
 delay: i * 0.08,
 size: 3 + Math.random() * 4,
 }));
 }, [emotion]);

 return (
 <div className="relative w-full h-full flex items-center justify-center">
 <motion.svg
 viewBox="0 0 200 380"
 className="w-auto h-full max-h-[320px]"
 style={{ overflow: 'visible' }}
 animate={{ y: [0, -8, 0] }}
 transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
 >
 {/* ═══ LEGS ═══ */}
 <motion.rect x="78" y="300" width="16" height="50" rx="8" fill="#111827" />
 <motion.rect x="106" y="300" width="16" height="50" rx="8" fill="#111827" />

 {/* ═══ SHOES ═══ */}
 <ellipse cx="86" cy="352" rx="12" ry="6" fill="#1F2937" />
 <ellipse cx="114" cy="352" rx="12" ry="6" fill="#1F2937" />

 {/* ═══ BODY ═══ */}
 <motion.g
 animate={{ scaleY: [1, 1.02, 1] }}
 transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
 style={{ transformOrigin: '100px 270px' }}
 >
 {/* Torso */}
 <rect x="68" y="225" width="64" height="80" rx="18" fill={config.bodyColor} />
 {/* Shirt collar */}
 <path d="M 85 225 L 100 245 L 115 225" fill="none" stroke="#E5E7EB" strokeWidth="2" />
 {/* Shirt V */}
 <line x1="100" y1="245" x2="100" y2="275" stroke="#E5E7EB" strokeWidth="1.5" opacity="0.5" />
 </motion.g>

 {/* ═══ LEFT ARM ═══ */}
 <motion.g
 animate={{ rotate: config.armLeftRotate }}
 transition={springConfig}
 style={{ transformOrigin: '68px 235px' }}
 >
 <rect x="48" y="230" width="22" height="55" rx="11" fill={config.bodyColor} />
 <circle cx="59" cy="290" r="8" fill="#FDBCB4" />
 </motion.g>

 {/* ═══ RIGHT ARM ═══ */}
 <motion.g
 animate={{ rotate: config.armRightRotate }}
 transition={springConfig}
 style={{ transformOrigin: '132px 235px' }}
 >
 <rect x="130" y="230" width="22" height="55" rx="11" fill={config.bodyColor} />
 <circle cx="141" cy="290" r="8" fill="#FDBCB4" />
 </motion.g>

 {/* ═══ HEAD ═══ */}
 <g>
 {/* Head shape */}
 <ellipse cx="100" cy="170" rx="40" ry="45" fill="#FDBCB4" />

 {/* ═══ HAIR ═══ */}
 <path
 d="M 62 165 C 62 130 75 115 100 112 C 125 115 138 130 138 165 C 138 150 130 125 100 122 C 70 125 62 150 62 165 Z"
 fill="#2C1810"
 />
 {/* Hair top volume */}
 <ellipse cx="100" cy="122" rx="30" ry="15" fill="#2C1810" />

 {/* ═══ EYEBROWS ═══ */}
 <motion.rect
 x="78" width="16" height="3" rx="1.5" fill="#2C1810"
 animate={{ y: config.leftBrowY, rotate: config.leftBrowRotate }}
 transition={springConfig}
 style={{ transformOrigin: '86px center' }}
 />
 <motion.rect
 x="106" width="16" height="3" rx="1.5" fill="#2C1810"
 animate={{ y: config.rightBrowY, rotate: config.rightBrowRotate }}
 transition={springConfig}
 style={{ transformOrigin: '114px center' }}
 />

 {/* ═══ EYES ═══ */}
 {/* Left eye */}
 <motion.g
 animate={{ scaleY: config.eyeScaleY }}
 transition={springConfig}
 style={{ transformOrigin: '86px 160px' }}
 >
 <ellipse cx="86" cy="160" rx="10" ry="11" fill="white" />
 <motion.g
 animate={{ scale: config.pupilScale }}
 transition={springConfig}
 style={{ transformOrigin: '86px 161px' }}
 >
 <circle cx="86" cy="161" r="5" fill="#1a1a2e" />
 </motion.g>
 <circle cx="83" cy="157" r="2" fill="white" opacity="0.9" />
 </motion.g>

 {/* Right eye */}
 <motion.g
 animate={{ scaleY: config.eyeScaleY }}
 transition={springConfig}
 style={{ transformOrigin: '114px 160px' }}
 >
 <ellipse cx="114" cy="160" rx="10" ry="11" fill="white" />
 <motion.g
 animate={{ scale: config.pupilScale }}
 transition={springConfig}
 style={{ transformOrigin: '114px 161px' }}
 >
 <circle cx="114" cy="161" r="5" fill="#1a1a2e" />
 </motion.g>
 <circle cx="111" cy="157" r="2" fill="white" opacity="0.9" />
 </motion.g>

 {/* ═══ NOSE ═══ */}
 <ellipse cx="100" cy="178" rx="4" ry="3" fill="#E8A598" opacity="0.6" />

 {/* ═══ MOUTH ═══ */}
 {config.mouthType === 'path' ? (
 <motion.path
 d={config.mouthD}
 fill="none"
 stroke="#C0564A"
 strokeWidth="2.5"
 strokeLinecap="round"
 initial={false}
 animate={{ d: config.mouthD }}
 transition={springConfig}
 />
 ) : (
 <motion.ellipse
 cx="100" cy="203" rx="8" ry="10"
 fill="#C0564A"
 initial={{ scale: 0 }}
 animate={{ scale: 1 }}
 transition={springConfig}
 />
 )}

 {/* ═══ CHEEK BLUSH ═══ */}
 {(emotion === 'happy' || emotion === 'celebrate') && (
 <>
 <circle cx="72" cy="175" r="7" fill="#F9A8D4" opacity="0.3" />
 <circle cx="128" cy="175" r="7" fill="#F9A8D4" opacity="0.3" />
 </>
 )}

 {/* ═══ SWEAT DROP (worried) ═══ */}
 {emotion === 'worried' && (
 <motion.ellipse
 cx="140" cy="145"
 rx="3" ry="5"
 fill="#60A5FA"
 opacity="0.7"
 initial={{ y: -5, opacity: 0 }}
 animate={{ y: 0, opacity: 0.7 }}
 transition={{ duration: 0.3 }}
 />
 )}
 </g>

 {/* ═══ CONFETTI (celebrate) ═══ */}
 {confettiParticles.map((p, i) => (
 <motion.rect
 key={i}
 x={p.x}
 y={p.y}
 width={p.size}
 height={p.size}
 rx="1"
 fill={p.color}
 initial={{ opacity: 0, y: p.y + 20, rotate: 0 }}
 animate={{
 opacity: [0, 1, 1, 0],
 y: [p.y + 20, p.y - 40, p.y - 80, p.y - 120],
 rotate: [0, 180, 360, 540],
 x: [p.x, p.x + (Math.random() - 0.5) * 40],
 }}
 transition={{
 duration: 2,
 delay: p.delay,
 repeat: Infinity,
 repeatDelay: 0.5,
 }}
 />
 ))}
 </motion.svg>
 </div>
 );
}
