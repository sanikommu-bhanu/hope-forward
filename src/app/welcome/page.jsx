'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Heart, ArrowRight, Shield, Sparkles, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=900&q=85',
    badge: '❤️ 2 Lakh+ Donors',
    badgeColor: 'bg-red-500/80',
    title: 'Every Child\nDeserves Hope',
    subtitle: 'Join 200,000+ donors helping underprivileged children get quality education, nutrition, and healthcare across India.',
    icon: Heart,
    iconBg: 'bg-red-500/20',
    iconColor: 'text-red-300',
    accent: '#ef4444',
  },
  {
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&q=85',
    badge: '✅ FCRA Verified',
    badgeColor: 'bg-green-600/80',
    title: 'Real NGOs.\nVerified Impact.',
    subtitle: 'Every rupee goes to FCRA-registered, 80G-certified NGOs like Pratham, CRY, Akshaya Patra, and Teach For India.',
    icon: Shield,
    iconBg: 'bg-green-500/20',
    iconColor: 'text-green-300',
    accent: '#22c55e',
  },
  {
    image: 'https://images.unsplash.com/photo-1497486751825-1233686d5d80?w=900&q=85',
    badge: '📊 Real-time Tracking',
    badgeColor: 'bg-amber-500/80',
    title: 'Track Your\nImpact Live',
    subtitle: 'See exactly how your donations help — real-time updates, 80G tax receipts, and impact reports delivered to you.',
    icon: Sparkles,
    iconBg: 'bg-amber-500/20',
    iconColor: 'text-amber-300',
    accent: '#f59e0b',
  },
];

const variants = {
  enter: (dir) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
};

export default function WelcomePage() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  const go = (index) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const next = () => {
    if (current < SLIDES.length - 1) go(current + 1);
    else router.replace('/auth');
  };

  const slide = SLIDES[current];

  return (
    <div className="fixed inset-0 bg-black flex flex-col overflow-hidden">
      {/* Background image with crossfade */}
      <AnimatePresence>
        <motion.div
          key={current}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Image src={slide.image} alt={slide.title} fill className="object-cover" sizes="100vw" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/20" />
        </motion.div>
      </AnimatePresence>

      {/* Skip */}
      <button
        onClick={() => router.replace('/auth')}
        className="absolute top-14 right-5 z-20 text-white/60 text-[13px] font-semibold glass px-4 py-2 rounded-full"
      >
        Skip
      </button>

      {/* Back */}
      {current > 0 && (
        <button
          onClick={() => go(current - 1)}
          className="absolute top-14 left-5 z-20 w-10 h-10 glass rounded-full flex items-center justify-center"
        >
          <ChevronLeft size={18} className="text-white" />
        </button>
      )}

      {/* Content */}
      <div className="relative z-10 mt-auto px-6 pb-10 flex flex-col items-center">
        {/* Badge */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`badge-${current}`}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className={`${slide.badgeColor} backdrop-blur-sm px-4 py-1.5 rounded-full text-white text-[12px] font-bold mb-5 border border-white/20`}
          >
            {slide.badge}
          </motion.div>
        </AnimatePresence>

        {/* Icon + Title */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={`content-${current}`}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.38, ease: 'easeInOut' }}
            className="flex flex-col items-center w-full"
          >
            <div className={`w-14 h-14 rounded-2xl ${slide.iconBg} backdrop-blur-md flex items-center justify-center mb-5 border border-white/20`}>
              <slide.icon size={26} className={`${slide.iconColor} fill-current`} />
            </div>
            <h1 className="font-sora text-[30px] font-extrabold text-white text-center leading-tight mb-3 whitespace-pre-line">
              {slide.title}
            </h1>
            <p className="text-white/65 text-[15px] text-center leading-relaxed mb-8 max-w-[320px]">
              {slide.subtitle}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Dot indicators */}
        <div className="flex gap-2 mb-6">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => go(i)}>
              <motion.div
                animate={{ width: i === current ? 28 : 7, backgroundColor: i === current ? slide.accent : 'rgba(255,255,255,0.3)' }}
                transition={{ duration: 0.3 }}
                className="h-[7px] rounded-full"
                style={{ width: i === current ? 28 : 7 }}
              />
            </button>
          ))}
        </div>

        {/* CTA Buttons */}
        {current === SLIDES.length - 1 ? (
          <div className="w-full flex flex-col gap-3">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => router.replace('/auth')}
              className="w-full py-4 bg-gradient-to-r from-amber to-orange-500 text-white font-sora font-bold text-[16px] rounded-xl2 flex items-center justify-center gap-2 shadow-amber"
            >
              <Heart size={18} className="fill-white" /> Join Now — It's Free
            </motion.button>
            <button
              onClick={() => router.replace('/auth')}
              className="w-full py-3.5 glass border border-white/20 text-white font-semibold text-[14px] rounded-xl2 flex items-center justify-center gap-2"
            >
              I already have an account
            </button>
          </div>
        ) : (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={next}
            className="w-full py-4 glass border border-white/25 text-white font-sora font-bold text-[15px] rounded-xl2 flex items-center justify-center gap-2"
          >
            Continue <ArrowRight size={18} />
          </motion.button>
        )}

        {/* Trust badges */}
        <div className="flex items-center gap-4 mt-5">
          {[['🔒', 'Secure'], ['✅', '80G Certified'], ['❤️', '2L+ Donors']].map(([icon, label]) => (
            <span key={label} className="text-white/40 text-[11px] font-medium flex items-center gap-1">
              {icon} {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
