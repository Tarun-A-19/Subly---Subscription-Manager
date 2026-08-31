import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      await register(email, password);
      navigate('/dashboard');
    } catch (err) {
      if (Array.isArray(err.response?.data?.detail)) {
        setError(err.response.data.detail[0].msg.replace('Value error, ', ''));
      } else {
        setError(err.response?.data?.detail || 'Failed to create account');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Simple password strength calculation
  const getPasswordStrength = () => {
    if (!password) return 0;
    let score = 0;
    if (password.length > 7) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  };

  const strength = getPasswordStrength();
  const strengthColors = ['bg-text-3', 'bg-red', 'bg-amber', 'bg-brand-light', 'bg-brand'];

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background gradients */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(167,139,250,0.12),transparent_70%)]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[440px] glass-card p-10 md:p-12 relative z-10 shadow-2xl"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#14B8A6] to-[#A78BFA] flex items-center justify-center text-white font-bold text-lg font-heading shadow-lg shadow-brand/20">
              S
            </div>
            <span className="font-heading font-extrabold text-2xl text-text-1">subly</span>
          </Link>
          
          <h1 className="text-2xl font-heading font-bold text-text-1 mb-2">
            Create your account
          </h1>
          <p className="text-sm text-text-3">
            Start finding subscriptions you forgot about
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-text-2 mb-2">Email address</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-2 mb-2">Password</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-3 hover:text-text-1 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            
            {/* Strength meter */}
            {password.length > 0 && (
              <div className="mt-3 flex gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <div 
                    key={level} 
                    className={`h-1.5 flex-1 rounded-full transition-colors ${strength >= level ? strengthColors[strength] : 'bg-bg-border-h'}`} 
                  />
                ))}
              </div>
            )}
            <p className="text-xs text-text-3 mt-2">
              Must be at least 8 characters with 1 uppercase and 1 number.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-2 mb-2">Confirm password</label>
            <Input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className="text-red text-sm font-semibold"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <Button 
            type="submit" 
            isLoading={isLoading} 
            className="w-full h-[50px] mt-4"
          >
            {isLoading ? 'Creating account...' : 'Create account →'}
          </Button>
        </form>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex-1 h-px bg-bg-border" />
          <span className="text-xs text-text-3 font-semibold uppercase tracking-wider">or</span>
          <div className="flex-1 h-px bg-bg-border" />
        </div>

        <div className="mt-8 text-center">
          <Link to="/login" className="text-sm text-brand hover:text-brand-light font-semibold transition-colors">
            Already have an account? Sign in →
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
