import { useRef, useEffect } from 'react'

const LOADER_PHRASES = [
 'Every subscription.',
 'One place.',
 'Track. Analyse. Save.',
 'Meet Subly.'
]

export function GooeyText({
 texts = LOADER_PHRASES,
 morphTime = 1.2,
 cooldownTime = 1.0
}) {
 const text1Ref = useRef(null)
 const text2Ref = useRef(null)

 useEffect(() => {
 let textIndex = texts.length - 1
 let time = new Date()
 let morph = 0
 let cooldown = cooldownTime
 let rafId

 const setMorph = (fraction) => {
 if (!text1Ref.current || !text2Ref.current) return

 /* text2 fades in */
 text2Ref.current.style.filter =
 `blur(${Math.min(8 / fraction - 8, 100)}px)`
 text2Ref.current.style.opacity =
 `${Math.pow(fraction, 0.4) * 100}%`

 /* text1 fades out */
 const inv = 1 - fraction
 text1Ref.current.style.filter =
 `blur(${Math.min(8 / inv - 8, 100)}px)`
 text1Ref.current.style.opacity =
 `${Math.pow(inv, 0.4) * 100}%`
 }

 const doCooldown = () => {
 morph = 0
 if (!text1Ref.current || !text2Ref.current) return
 text2Ref.current.style.filter = ''
 text2Ref.current.style.opacity = '100%'
 text1Ref.current.style.filter = ''
 text1Ref.current.style.opacity = '0%'
 }

 const doMorph = () => {
 morph -= cooldown
 cooldown = 0
 let fraction = morph / morphTime
 if (fraction > 1) {
 cooldown = cooldownTime
 fraction = 1
 }
 setMorph(fraction)
 }

 const animate = () => {
 rafId = requestAnimationFrame(animate)
 const newTime = new Date()
 const wasInCooldown = cooldown > 0
 const dt = (newTime - time) / 1000
 time = newTime
 cooldown -= dt

 if (cooldown <= 0) {
 if (wasInCooldown) {
 textIndex = (textIndex + 1) % texts.length
 if (text1Ref.current)
 text1Ref.current.textContent = texts[textIndex % texts.length]
 if (text2Ref.current)
 text2Ref.current.textContent = texts[(textIndex + 1) % texts.length]
 }
 doMorph()
 } else {
 doCooldown()
 }
 }

 animate()
 return () => cancelAnimationFrame(rafId)
 }, [texts, morphTime, cooldownTime])

 return (
 <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
 {/* SVG gooey filter definition */}
 <svg style={{ position: 'absolute', width: 0, height: 0 }}>
 <defs>
 <filter id="gooey-threshold">
 <feGaussianBlur in="SourceGraphic" stdDeviation="1" result="blur" />
 <feColorMatrix
 in="blur"
 mode="matrix"
 values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -7"
 result="gooey"
 />
 <feComposite in="SourceGraphic" in2="gooey" operator="atop" />
 </filter>
 </defs>
 </svg>

 {/* Morphing text — gooey filter applied to container */}
 <div className="gooey-filter" style={{ position: 'relative', width: '100%', textAlign: 'center' }}>
 <span
 ref={text1Ref}
 style={{
 position: 'absolute',
 width: '100%',
 left: 0,
 top: 0,
 display: 'inline-block',
 fontFamily: "'Sora', 'Inter', -apple-system, sans-serif",
 fontWeight: 700,
 fontSize: 'clamp(1.5rem, 5vw, 3.2rem)',
 letterSpacing: '-0.03em',
 color: '#ffffff',
 userSelect: 'none',
 }}
 >
 {texts[texts.length - 1]}
 </span>
 <span
 ref={text2Ref}
 style={{
 position: 'relative',
 display: 'inline-block',
 fontFamily: "'Sora', 'Inter', -apple-system, sans-serif",
 fontWeight: 700,
 fontSize: 'clamp(1.5rem, 5vw, 3.2rem)',
 letterSpacing: '-0.03em',
 color: '#ffffff',
 userSelect: 'none',
 }}
 >
 {texts[0]}
 </span>
 </div>
 </div>
 )
}
