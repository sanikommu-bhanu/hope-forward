'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { Heart, Sparkles, Users, School } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  size: 4 + Math.random() * 8,
  duration: 3 + Math.random() * 4,
  delay: Math.random() * 5,
  color: i % 3 === 0 ? '#f59e0b' : i % 3 === 1 ? '#22c55e' : '#ffffff',
}));

const STATS = [
  { icon: Users, label: 'Donors', value: '2,10,000+' },
  { icon: School, label: 'Schools', value: '22,000+' },
  { icon: Heart, label: 'Children', value: '50 Lakh+' },
];

export default function SplashPage() {
  const router = useRouter();
  const { user } = useAppStore();
  const [progress, setProgress] = useState(0);
  const [statIndex, setStatIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setProgress(p => Math.min(p + 2, 100)), 55);
    const statCycle = setInterval(() => setStatIndex(i => (i + 1) % STATS.length), 1000);
    const redirect = setTimeout(() => {
      clearInterval(timer);
      clearInterval(statCycle);
      router.replace(user?.isLoggedIn ? '/home' : '/welcome');
    }, 3200);
    return () => { clearInterval(timer); clearInterval(statCycle); clearTimeout(redirect); };
  }, []);

  const stat = STATS[statIndex];

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#0d4a2e] via-[#0a3520] to-[#071d13] flex flex-col items-center justify-center overflow-hidden">

      {/* Floating particles */}
      {PARTICLES.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${p.left}%`,
            bottom: '-10px',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: 0.5,
            animation: `floatParticle ${p.duration}s ${p.delay}s ease-out infinite`,
          }}
        />
      ))}

      {/* Glow orbs */}
      <div className="absolute w-80 h-80 rounded-full bg-green-mid/10 blur-3xl top-[-80px] right-[-80px]" />
      <div className="absolute w-60 h-60 rounded-full bg-amber/10 blur-3xl bottom-40 left-[-60px]" />

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
        className="flex flex-col items-center"
      >
        {/* Logo */}
        <div className="relative mb-6">
          <div className="w-[110px] h-[110px] rounded-[32px] bg-gradient-to-br from-amber to-orange-500 flex items-center justify-center shadow-amber pulse-ring">
            <Heart size={48} className="text-white fill-white" />
          </div>
          {/* Sparkle dots */}
          {[[-18, -10], [18, -10], [0, 20]].map(([x, y], i) => (
            <motion.div
              key={i}
              className="absolute w-2.5 h-2.5 bg-amber rounded-full"
              style={{ right: x < 0 ? 'auto' : x, left: x < 0 ? Math.abs(x) : 'auto', top: y < 0 ? 'auto' : y, bottom: y < 0 ? Math.abs(y) : 'auto' }}
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, delay: i * 0.5, repeat: Infinity }}
            />
          ))}
        </div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="font-sora text-[38px] font-extrabold text-white tracking-tight"
        >
          Hope<span className="text-amber">Forward</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-white/45 text-[12px] font-normal mt-2 uppercase tracking-[3px]"
        >
          Change starts with you
        </motion.p>
      </motion.div>

      {/* Rotating stat */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-10 flex items-center gap-2 glass rounded-full px-5 py-2.5"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={statIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2"
          >
            <stat.icon size={14} className="text-amber" />
            <span className="text-white font-bold text-[14px]">{stat.value}</span>
            <span className="text-white/50 text-[13px]">{stat.label}</span>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Progress loader */}
      <div className="absolute bottom-20 flex flex-col items-center gap-3">
        <div className="w-48 h-[3px] bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber to-amber-light rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-white/30 text-[11px] font-medium tracking-wide">Loading your impact…</span>
      </div>
      <div className="absolute bottom-9 text-white/20 text-[11px] font-medium">v2.0 · HopeForward</div>
    </div>
  );
}
