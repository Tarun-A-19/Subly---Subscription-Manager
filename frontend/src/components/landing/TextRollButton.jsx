import { ArrowUpRight } from 'lucide-react'

export function TextRollButton({
 text,
 onClick,
 variant = 'dark', // 'dark' | 'orange' | 'ghost'
 size = 'md',
 className = ''
}) {
 const bgMap = {
 dark: 'bg-gray-900 text-white hover:bg-gray-800',
 orange: 'bg-[#F26522] text-white hover:bg-[#e05a1a]',
 ghost: 'bg-surface text-gray-900 hover:bg-gray-50 border border-gray-200'
 }
 const arrowBg = {
 dark: 'bg-surface',
 orange: 'bg-surface',
 ghost: 'bg-gray-900'
 }
 const arrowIcon = {
 dark: 'text-gray-900',
 orange: 'text-[#F26522]',
 ghost: 'text-white'
 }
 const padMap = {
 sm: 'pl-4 pr-1.5 py-1.5',
 md: 'pl-5 pr-2 py-2',
 lg: 'pl-6 pr-2 py-2.5'
 }
 const circleSize = { sm: 'w-5 h-5', md: 'w-6 h-6', lg: 'w-7 h-7' }
 const fontSize = { sm: 'text-xs', md: 'text-[13px]', lg: 'text-[14px]' }

 return (
 <button
 onClick={onClick}
 className={`
 arrow-btn text-roll-group inline-flex items-center gap-2
 rounded-full cursor-pointer
 transition-colors duration-300
 ${bgMap[variant]}
 ${padMap[size]}
 ${className}
 `}
 >
 {/* Text with roll animation */}
 <span className={`${fontSize[size]} font-medium leading-5`}>
 <span
 className="text-roll-inner"
 onMouseEnter={(e) => {
 e.currentTarget.style.transform = 'translateY(-50%)'
 }}
 onMouseLeave={(e) => {
 e.currentTarget.style.transform = 'translateY(0)'
 }}
 >
 <span>{text}</span>
 <span>{text}</span>
 </span>
 </span>

 {/* Arrow circle */}
 <span
 className={`
 ${circleSize[size]} rounded-full flex items-center justify-center
 ${arrowBg[variant]}
 `}
 >
 <ArrowUpRight className={`w-3 h-3 ${arrowIcon[variant]}`} />
 </span>
 </button>
 )
}
