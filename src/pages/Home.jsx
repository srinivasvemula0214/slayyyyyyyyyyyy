import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Image, Video, Star } from 'lucide-react';

const NAV_CARDS = [
  { to: '/photos', icon: Image, label: 'Photos', desc: 'Relive every moment captured',  gradient: 'from-purple-500 to-pink-500', delay: 0.1 },
  { to: '/videos', icon: Video, label: 'Videos', desc: 'Watch the memories come alive', gradient: 'from-pink-500 to-rose-500',   delay: 0.2 },
];

// Animated floating particle component
function Particle({ style }) {
  return <div className="absolute rounded-full pointer-events-none" style={style} />;
}

export default function Home() {
  const { member } = useAuth();
  const firstName = member?.name?.split(' ')[0] || 'Friend';

  // Generate particles
  const particles = Array.from({ length: 30 }).map((_, i) => ({
    width: `${Math.random() * 6 + 2}px`,
    height: `${Math.random() * 6 + 2}px`,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    background: ['#be4bf0', '#f43f5e', '#fbbf24', '#60a5fa'][Math.floor(Math.random() * 4)],
    opacity: Math.random() * 0.4 + 0.1,
    animation: `float ${Math.random() * 8 + 6}s ease-in-out infinite`,
    animationDelay: `${Math.random() * -8}s`,
    filter: 'blur(1px)',
  }));

  const stars = Array.from({ length: 60 }).map((_, i) => ({
    width: `${Math.random() * 2 + 1}px`,
    height: `${Math.random() * 2 + 1}px`,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    background: 'white',
    borderRadius: '50%',
    opacity: Math.random() * 0.6 + 0.1,
    animation: `twinkle ${Math.random() * 4 + 2}s ease-in-out infinite`,
    animationDelay: `${Math.random() * -4}s`,
  }));

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(190,75,240,0.15) 0%, transparent 70%)',
        }} />
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse 50% 40% at 80% 80%, rgba(244,63,94,0.1) 0%, transparent 60%)',
        }} />
        {stars.map((s, i) => <Particle key={i} style={s} />)}
        {particles.map((p, i) => <Particle key={`p-${i}`} style={p} />)}
      </div>

      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Hero Section */}
        <section className="text-center mb-16 pt-8">
          {/* Floating badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-xs text-white/60 mb-6"
          >
            <Star size={12} className="text-gold-400 fill-gold-400" />
            Batch 2022-26 · CSE-C · 13 Friends
            <Star size={12} className="text-gold-400 fill-gold-400" />
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-playfair text-6xl md:text-8xl font-bold leading-tight mb-4"
          >
            <span className="text-gradient">Slay</span>
            <br />
            <span className="text-white/90">Memories</span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-white/40 text-sm tracking-[0.3em] uppercase font-inter mb-8"
          >
            A Private Digital Scrapbook
          </motion.p>

          {/* Welcome */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="inline-block"
          >
            <div className="glass rounded-2xl px-8 py-4 inline-block">
              <p className="text-white/70 text-lg font-inter">
                Hey, <span className="text-gradient-soft font-playfair font-bold text-xl">{firstName}</span>! 
                Welcome back 
                <motion.span
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
                  className="inline-block ml-2"
                >
                  💫
                </motion.span>
              </p>
            </div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="text-white/25 text-xs mt-8 tracking-widest"
          >
            ↓ explore below ↓
          </motion.p>
        </section>

        {/* Navigation Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto mb-16">
          {NAV_CARDS.map(({ to, icon: Icon, label, desc, gradient, delay }) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="group"
            >
              <Link
                to={to}
                className="block glass rounded-2xl p-6 h-full transition-all duration-300 group-hover:border-white/20 relative overflow-hidden"
              >
                {/* Card background hover gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl`} />
                
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br ${gradient}`}>
                  <Icon size={22} className="text-white" />
                </div>

                {/* Text */}
                <h3 className="text-white font-playfair font-semibold text-xl mb-1">{label}</h3>
                <p className="text-white/40 text-sm font-inter">{desc}</p>

                {/* Arrow indicator */}
                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-white/50 text-lg">→</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </section>

        {/* Quote section */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="text-center py-12"
        >
          <div className="glass rounded-3xl px-8 md:px-16 py-10 relative overflow-hidden">
            <div className="absolute top-4 left-6 text-6xl text-white/5 font-playfair">"</div>
            <div className="absolute bottom-4 right-6 text-6xl text-white/5 font-playfair">"</div>
            <p className="font-playfair italic text-xl md:text-2xl text-white/70 leading-relaxed relative z-10">
              These aren't just photos and videos.
              <br />
              <span className="text-gradient-soft font-semibold">
                They're the four years that made us who we are.
              </span>
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              {Array.from({ length: 13 }).map((_, i) => (
                <div key={i} className="w-2 h-2 rounded-full"
                  style={{ background: `hsl(${(i * 27) % 360}, 80%, 70%)` }} />
              ))}
            </div>
            <p className="text-white/30 text-xs mt-3 tracking-widest">THE 13 ✨</p>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
