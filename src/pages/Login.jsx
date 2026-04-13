import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Sparkles } from 'lucide-react';

// Google Icon SVG
function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}

export default function Login() {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast.success('Welcome to Slay Memories! ✨');
      navigate('/home');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Particle stars
  const stars = Array.from({ length: 60 }, (_, i) => i);

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900" />
        <div
          className="orb absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #be4bf0, transparent)', '--orb-duration': '10s' }}
        />
        <div
          className="orb absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #f43f5e, transparent)', '--orb-duration': '14s', '--orb-delay': '-4s' }}
        />
        <div
          className="orb absolute top-1/2 left-1/2 w-64 h-64 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #fbbf24, transparent)', '--orb-duration': '8s', '--orb-delay': '-2s' }}
        />
        {stars.map(i => (
          <div
            key={i}
            className="star"
            style={{
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              '--duration': `${Math.random() * 4 + 2}s`,
              '--delay': `${Math.random() * 4}s`,
              opacity: Math.random() * 0.7 + 0.1,
            }}
          />
        ))}
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-sm mx-4"
      >
        <div className="glass-strong rounded-3xl p-8 shadow-2xl text-center">
          {/* Icon */}
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
            className="inline-block text-6xl mb-5"
          >
            ✨
          </motion.div>

          {/* Title */}
          <h1 className="font-playfair text-3xl font-bold text-gradient mb-2">
            Slay Memories
          </h1>
          <p className="text-white/40 text-xs font-inter tracking-widest uppercase mb-2">
            A Private Digital Scrapbook
          </p>

          {/* Divider */}
          <div className="h-px w-16 mx-auto mb-8"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(190,75,240,0.6), transparent)' }} />

          <p className="text-white/60 text-sm font-inter mb-6">
            Sign in with your personal Google account to enter..
          </p>

          {/* Google Sign-In Button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-2xl font-medium text-sm transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'white',
              backdropFilter: 'blur(8px)',
            }}
          >
            {loading ? (
              <>
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <GoogleIcon />
                Continue with Google
              </>
            )}
          </motion.button>

          {/* Spacer */}
          <div className="mt-6 mb-2">
            <p className="text-white/20 text-xs font-inter">
              Only for our 13 ✨ — no one else gets in.
            </p>
          </div>

          {/* Floating name pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap justify-center gap-1.5 mt-5"
          >
            {['Srinivas','Bhuvana','Aneesh','Tushar','Sandeepika','Vishal','Sreyas','Vikas','Vignan','Sai Pranith','Jones','Shashank','Amar'].map((name, i) => (
              <motion.span
                key={name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9 + i * 0.05 }}
                className="text-xs px-2.5 py-1 rounded-full"
                style={{
                  background: `hsla(${i * 27}, 60%, 50%, 0.15)`,
                  border: `1px solid hsla(${i * 27}, 60%, 50%, 0.2)`,
                  color: `hsl(${i * 27}, 70%, 75%)`,
                }}
              >
                {name}
              </motion.span>
            ))}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
