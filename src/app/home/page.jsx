'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Bell, Zap, TrendingUp, Users, Heart, Award, Flame, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BottomNav from '@/components/BottomNav';
import { ProgramCardHorizontal } from '@/components/ProgramCard';
import ImpactStats from '@/components/ImpactStats';
import LiveTicker from '@/components/LiveTicker';
import { useAppStore } from '@/store/useAppStore';
import { PROGRAMS, TOP_DONORS, CATEGORIES, formatCurrency } from '@/data/programs';
import { getProgressPercent, getInitials } from '@/lib/utils';

const HOME_HERO_IMAGE = 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1400&q=85';

const STORY_CARDS = [
  {
    id: 'story-1',
    title: 'Brighter Classrooms',
    detail: 'New learning kits reached 180 students in rural Rajasthan.',
    image: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=800&q=85',
    stat: '180 students',
  },
  {
    id: 'story-2',
    title: 'Meals That Matter',
    detail: 'Daily nutrition improved attendance in 12 schools by 40%.',
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=85',
    stat: '40% attendance ↑',
  },
];

function StreakBadge({ count }) {
  return (
    <motion.div
      initial={{ scale: 0, rotate: -10 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.6 }}
      className="flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-amber text-white text-[12px] font-bold px-3 py-1.5 rounded-full shadow-amber"
    >
      <span className="fire-pulse">🔥</span>
      {count} day streak
    </motion.div>
  );
}

export default function HomePage() {
  const { user, donationHistory, savedPrograms } = useAppStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [greeting, setGreeting] = useState('Good morning');
  const [currentDonorIndex, setCurrentDonorIndex] = useState(0);

  const featured = PROGRAMS.filter(p => p.featured).slice(0, 5);
  const urgent = PROGRAMS.filter(p => p.urgent).slice(0, 3);
  const totalDonated = donationHistory.reduce((s, d) => s + (d.amount || 0), 0);
  const monthGoal = 18000;
  const pct = Math.min(100, Math.round((totalDonated / monthGoal) * 100));
  const streak = Math.min(donationHistory.length * 3 + 1, 21);

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setGreeting('Good morning');
    else if (h < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  // Cycle through top donors for community feed
  useEffect(() => {
    const t = setInterval(() => setCurrentDonorIndex(i => (i + 1) % TOP_DONORS.length), 3000);
    return () => clearInterval(t);
  }, []);

  const filtered = activeCategory === 'all'
    ? PROGRAMS.slice(0, 8)
    : PROGRAMS.filter(p => p.category === activeCategory).slice(0, 8);

  return (
    <div className="min-h-screen bg-gray-50 pb-safe">

      {/* Live Ticker */}
      <LiveTicker />

      {/* Hero Header */}
      <div className="pt-5 pb-0 relative overflow-hidden">
        <div className="absolute inset-0">
          <Image src={HOME_HERO_IMAGE} alt="Children learning" fill className="object-cover" sizes="430px" priority />
          <div className="absolute inset-0 bg-gradient-to-br from-green-dark/92 via-green/90 to-green-mid/88" />
        </div>
        {/* Decorative circles */}
        <div className="absolute top-[-40px] right-[-40px] w-48 h-48 bg-white/5 rounded-full" />
        <div className="absolute bottom-20 left-[-20px] w-32 h-32 bg-amber/10 rounded-full" />

        {/* Top bar */}
        <div className="px-5 flex items-center justify-between relative z-10 mb-4">
          <div>
            <p className="text-white/60 text-[13px]">{greeting},</p>
            <h2 className="font-sora text-[20px] font-bold text-white mt-0.5">
              {user?.name || 'Friend'} 👋
            </h2>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/notifications" className="w-10 h-10 glass rounded-xl flex items-center justify-center relative">
              <Bell size={18} className="text-white" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-amber rounded-full badge-bounce" />
            </Link>
            <div className="w-11 h-11 rounded-[14px] overflow-hidden border-2 border-white/30 bg-green-mid flex items-center justify-center">
              {user?.avatar
                ? <Image src={user.avatar} alt="avatar" width={44} height={44} className="object-cover" />
                : <span className="font-sora font-bold text-white text-[16px]">{getInitials(user?.name)}</span>
              }
            </div>
          </div>
        </div>

        {/* Streak badge row */}
        <div className="px-5 flex items-center gap-2 relative z-10 mb-4">
          {donationHistory.length > 0 && <StreakBadge count={streak} />}
          {savedPrograms.length > 0 && (
            <div className="flex items-center gap-1.5 glass text-white text-[12px] font-semibold px-3 py-1.5 rounded-full">
              <Star size={12} className="fill-amber text-amber" />
              {savedPrograms.length} saved
            </div>
          )}
        </div>

        {/* Impact card */}
        <div className="mx-5 mb-0 bg-gradient-to-br from-amber via-amber to-orange-500 rounded-[28px] p-5 relative overflow-hidden shadow-amber">
          <div className="absolute top-[-30px] right-[-30px] w-40 h-40 bg-white/10 rounded-full" />
          <div className="absolute bottom-[-40px] right-10 w-24 h-24 bg-white/07 rounded-full" />
          <p className="text-white/75 text-[11px] font-bold uppercase tracking-[1px] mb-2">Your Total Impact</p>
          <p className="font-sora text-[38px] font-extrabold text-white leading-none mb-1">
            <span className="text-[22px]">₹</span>
            {totalDonated > 0 ? totalDonated.toLocaleString('en-IN') : '0'}
          </p>
          <p className="text-white/80 text-[13px] mb-4">
            {donationHistory.length > 0
              ? `${donationHistory.length} donation${donationHistory.length > 1 ? 's' : ''} made 🎉`
              : 'Start your impact journey today'}
          </p>
          <div>
            <div className="flex justify-between text-[11px] text-white/70 mb-1.5">
              <span>Monthly Goal</span>
              <span>{formatCurrency(totalDonated)} / ₹18,000</span>
            </div>
            <div className="h-2 bg-white/25 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1.5, delay: 0.3, ease: 'easeOut' }}
                className="h-full bg-white rounded-full"
              />
            </div>
            {pct > 0 && (
              <p className="text-white/60 text-[11px] mt-1.5">{pct}% of monthly goal reached</p>
            )}
          </div>
        </div>
      </div>

      {/* Spacer */}
      <div className="h-5" />

      {/* Urgent Banner */}
      {urgent.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-5 mb-5 bg-red-50 border border-red-200 rounded-xl2 px-4 py-3 flex items-center gap-3"
        >
          <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Zap size={14} className="text-white fill-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-bold text-red-600 mb-0.5">🔴 Urgent Need</p>
            <p className="text-[12px] text-gray-600 truncate">
              {urgent[0].title} — only {getProgressPercent(urgent[0].raised, urgent[0].goal)}% funded
            </p>
          </div>
          <Link href={`/donate/${urgent[0].id}`} className="flex-shrink-0 text-[12px] font-bold text-red-600 bg-red-100 px-3 py-1.5 rounded-lg">
            Help →
          </Link>
        </motion.div>
      )}

      {/* Categories */}
      <div className="px-5 mb-3">
        <h3 className="section-title mb-3">Browse By Cause</h3>
      </div>
      <div className="flex gap-2.5 px-5 overflow-x-auto no-scrollbar pb-1 mb-2">
        {CATEGORIES.map(c => (
          <motion.button
            key={c.id}
            whileTap={{ scale: 0.94 }}
            onClick={() => setActiveCategory(c.id)}
            className={`chip ${activeCategory === c.id ? 'chip-active' : 'chip-inactive'}`}
          >
            <span className="mr-1">{c.icon}</span>{c.label}
          </motion.button>
        ))}
      </div>

      {/* Featured Programs */}
      <div className="px-5 mt-5 mb-3 flex justify-between items-center">
        <h3 className="section-title">Featured Programs</h3>
        <Link href="/explore" className="text-[13px] text-green-mid font-bold">See all →</Link>
      </div>
      <div className="flex gap-4 px-5 overflow-x-auto no-scrollbar pb-2">
        {featured.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07, duration: 0.4 }}
          >
            <ProgramCardHorizontal program={p} />
          </motion.div>
        ))}
      </div>

      {/* Impact Stats */}
      <div className="mt-6 mb-3 px-5">
        <h3 className="section-title mb-4">Our Collective Impact</h3>
      </div>
      <ImpactStats />

      {/* Community Feed — live donor activity */}
      <div className="mt-6 px-5 mb-3 flex justify-between items-center">
        <h3 className="section-title">Community</h3>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-green-light rounded-full animate-pulse" />
          <span className="text-[12px] text-green-mid font-bold">Live</span>
        </div>
      </div>
      <div className="px-5 mb-5">
        <div className="bg-white rounded-xl2 shadow-card p-4">
          <p className="text-[12px] text-gray-400 font-semibold uppercase tracking-wider mb-3">Recent Donors</p>
          <div className="flex flex-col gap-3">
            {TOP_DONORS.slice(0, 3).map((d, i) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                    <Image src={d.avatar} alt={d.name} width={40} height={40} className="object-cover" />
                  </div>
                  {i === 0 && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber rounded-full flex items-center justify-center text-[9px]">👑</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-gray-900 truncate">{d.name}</p>
                  <p className="text-[11px] text-gray-400">{d.city} · {d.badge === 'gold' ? '🥇' : d.badge === 'silver' ? '🥈' : '🥉'} {d.badge}</p>
                </div>
                <span className="font-sora text-[14px] font-extrabold text-green">{formatCurrency(d.totalDonated)}</span>
              </motion.div>
            ))}
          </div>
          <Link href="/explore" className="mt-4 flex items-center justify-center text-[13px] text-green-mid font-bold pt-3 border-t border-gray-50">
            View Leaderboard →
          </Link>
        </div>
      </div>

      {/* Impact Stories */}
      <div className="mt-2 px-5 mb-3 flex justify-between items-center">
        <h3 className="section-title">Impact Stories</h3>
        <Link href="/explore" className="text-[13px] text-green-mid font-bold">See more</Link>
      </div>
      <div className="grid grid-cols-2 gap-3 px-5 mb-5">
        {STORY_CARDS.map((story, i) => (
          <motion.div
            key={story.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative h-[155px] rounded-xl2 overflow-hidden shadow-card"
          >
            <Image src={story.image} alt={story.title} fill className="object-cover" sizes="200px" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute top-3 left-3 bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
              <span className="text-white text-[10px] font-bold">{story.stat}</span>
            </div>
            <div className="absolute bottom-3 left-3 right-3">
              <p className="text-white text-[12px] font-bold leading-tight">{story.title}</p>
              <p className="text-white/75 text-[11px] leading-snug mt-0.5 line-clamp-2">{story.detail}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Programs in selected category */}
      {filtered.length > 0 && (
        <>
          <div className="px-5 mt-2 mb-3">
            <h3 className="section-title">
              {activeCategory === 'all' ? 'All Programs' : CATEGORIES.find(c => c.id === activeCategory)?.label}
            </h3>
          </div>
          <div className="flex gap-4 px-5 overflow-x-auto no-scrollbar pb-2 mb-4">
            {filtered.map(p => <ProgramCardHorizontal key={p.id} program={p} />)}
          </div>
        </>
      )}

      {/* Quick Donate Banner */}
      <div className="mx-5 mb-6 bg-gradient-to-br from-green-dark to-green rounded-xl3 p-5 flex items-center gap-4 relative overflow-hidden shadow-green">
        <div className="absolute top-[-40px] right-[-40px] w-44 h-44 bg-white/07 rounded-full" />
        <div className="absolute bottom-[-30px] left-10 w-28 h-28 bg-white/05 rounded-full" />
        <div className="w-12 h-12 bg-white/15 rounded-[16px] flex items-center justify-center flex-shrink-0">
          <Zap size={22} className="text-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-sora text-[16px] font-bold text-white mb-0.5">Quick Donate</h4>
          <p className="text-white/55 text-[12px]">1 tap to change a life today</p>
        </div>
        <motion.div whileTap={{ scale: 0.94 }}>
          <Link href="/donate/p001" className="flex-shrink-0 bg-amber text-white font-sora font-bold text-[13px] px-4 py-2.5 rounded-[12px] shadow-amber">
            Donate Now
          </Link>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
}
