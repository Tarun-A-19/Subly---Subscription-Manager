import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShaderBackground } from './ShaderBackground'
import { GooeyText } from './GooeyText'

export default function AppLoader({ onComplete }) {
 const [visible, setVisible] = useState(true)
 const [exiting, setExiting] = useState(false)

 useEffect(() => {
 /* Loader plays for 3.8s then fades out */
 const exitTimer = setTimeout(() => setExiting(true), 3800)
 const doneTimer = setTimeout(() => {
 setVisible(false)
 onComplete?.()
 }, 4600)

 return () => {
 clearTimeout(exitTimer)
 clearTimeout(doneTimer)
 }
 }, [onComplete])

 if (!visible) return null

 return (
 <AnimatePresence>
 {!exiting ? (
 <motion.div
 key="app-loader"
 initial={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
 style={{
 position: 'fixed',
 inset: 0,
 zIndex: 9999,
 display: 'flex',
 alignItems: 'center',
 justifyContent: 'center',
 background: '#050510',
 overflow: 'hidden',
 }}
 >
 {/* Shader background — full screen */}
 <ShaderBackground />

 {/* Content layer — sits above shader */}
 <div
 style={{
 position: 'relative',
 zIndex: 10,
 display: 'flex',
 flexDirection: 'column',
 alignItems: 'center',
 gap: '32px',
 padding: '0 24px',
 width: '100%',
 maxWidth: '640px',
 }}
 >
 {/* Subly logo mark */}
 <motion.div
 initial={{ scale: 0.5, opacity: 0 }}
 animate={{ scale: 1, opacity: 1 }}
 transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
 style={{
 width: '56px',
 height: '56px',
 borderRadius: '16px',
 background: '#F26522',
 display: 'flex',
 alignItems: 'center',
 justifyContent: 'center',
 fontFamily: "'Sora', sans-serif",
 fontWeight: 800,
 fontSize: '24px',
 color: 'white',
 boxShadow: '0 0 40px rgba(242,101,34,0.3)',
 }}
 >
 S
 </motion.div>

 {/* Gooey morphing headline */}
 <motion.div
 initial={{ opacity: 0, y: 16 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.3, duration: 0.6 }}
 style={{ width: '100%' }}
 >
 <GooeyText />
 </motion.div>

 {/* Loading progress bar */}
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 transition={{ delay: 0.5, duration: 0.4 }}
 style={{
 width: '200px',
 height: '2px',
 background: 'rgba(255,255,255,0.08)',
 borderRadius: '1px',
 overflow: 'hidden',
 marginTop: '16px',
 }}
 >
 <div
 className="loading-bar-animate"
 style={{
 height: '100%',
 background: 'linear-gradient(90deg, #F26522, #FF8F5E)',
 borderRadius: '1px',
 }}
 />
 </motion.div>
 </div>
 </motion.div>
 ) : null}
 </AnimatePresence>
 )
}
