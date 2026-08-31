import { useState, useEffect } from 'react'
import { Clock, Menu, X } from 'lucide-react'
import { TextRollButton } from './TextRollButton'
import { Link } from 'react-router-dom'

function getLondonTime() {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Europe/London',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

export function Navbar() {
  const [time, setTime] = useState(getLondonTime())
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setTime(getLondonTime()), 1000)
    return () => clearInterval(timer)
  }, [])

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Login', href: '/login' },
  ]

  return (
    <nav className="relative z-50 pt-6 px-6 max-w-7xl mx-auto">
      <div className="glass-card !p-2 !rounded-full flex items-center justify-between">
        
        {/* LEFT: Logo */}
        <Link to="/" className="flex items-center gap-2 pl-3 pr-4 no-underline">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-coral via-purple to-brand flex items-center justify-center shadow-lg">
            <span className="text-white font-extrabold text-sm font-heading tracking-tighter">S</span>
          </div>
          <span className="text-text1 font-bold text-lg tracking-tight font-heading">
            subly
          </span>
        </Link>

        {/* CENTER: Nav Links */}
        <div className="hidden md:flex items-center gap-1 bg-white/5 rounded-full px-2 py-1 border border-white/5">
          {navLinks.map(link => (
            <a
              key={link.label}
              href={link.href}
              className="px-4 py-1.5 text-[14px] font-medium text-text2 hover:text-text1 hover:bg-white/10 rounded-full transition-all duration-200 no-underline"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* RIGHT: CTA */}
        <div className="hidden md:flex items-center gap-4 pr-2">
          <div className="flex items-center gap-1.5 text-[12px] text-text3 font-medium">
            <Clock className="w-3.5 h-3.5 text-brand" />
            <span className="font-mono">{time} UTC</span>
          </div>
          
          <button 
            className="btn-primary !px-5 !py-2"
            onClick={() => window.location.href = '/signup'}
          >
            Start tracking free
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-white/10 text-white border border-white/10"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-[999] md:hidden">
          <div className="absolute inset-0 bg-bgBase/80 backdrop-blur-md" onClick={() => setMenuOpen(false)} />
          <div className="absolute top-24 left-6 right-6 glass-card p-6 flex flex-col gap-4 animate-fade-up">
            {navLinks.map(link => (
              <a
                key={link.label}
                href={link.href}
                className="text-text1 text-lg font-medium py-2 px-4 rounded-xl hover:bg-white/10 transition-colors no-underline"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="h-px bg-white/10 my-2" />
            <button 
              className="btn-primary w-full"
              onClick={() => window.location.href = '/signup'}
            >
              Start tracking free
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
