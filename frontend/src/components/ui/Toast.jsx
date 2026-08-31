import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const icons = {
 success: <CheckCircle2 className="w-5 h-5 text-emerald" />,
 error: <AlertCircle className="w-5 h-5 text-red" />,
 info: <Info className="w-5 h-5 text-brand" />,
};

const borderColors = {
 success: 'border-emerald/30',
 error: 'border-red/30',
 info: 'border-brand/30',
};

export default function Toast({
 message,
 type = 'info',
 isVisible,
 onClose,
 duration = 5000,
}) {
 useEffect(() => {
 if (isVisible && duration > 0) {
 const timer = setTimeout(onClose, duration);
 return () => clearTimeout(timer);
 }
 }, [isVisible, duration, onClose]);

 return (
 <AnimatePresence>
 {isVisible && (
 <motion.div
 initial={{ opacity: 0, x: 100 }}
 animate={{ opacity: 1, x: 0 }}
 exit={{ opacity: 0, x: 100, transition: { duration: 0.2 } }}
 className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 p-4 rounded-card bg-bg-surface border shadow-2xl backdrop-blur-md max-w-md w-full ${borderColors[type]}`}
 >
 <div className={`shrink-0 p-2 rounded-full bg-bg-raised border ${borderColors[type]}`}>
 {icons[type]}
 </div>
 <div className="flex-1 min-w-0">
 <p className="text-sm font-semibold text-text-1 truncate">{message}</p>
 </div>
 <button
 onClick={onClose}
 className="shrink-0 p-1 rounded-md text-text-3 hover:text-text-1 hover:bg-bg-raised transition-colors"
 >
 <X className="w-4 h-4" />
 </button>
 </motion.div>
 )}
 </AnimatePresence>
 );
}
