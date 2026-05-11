'use client';
import CountUp from 'react-countup';
import { motion } from 'framer-motion';

const STATS = [
  { num: 52847, label: 'Children Helped', icon: '👶', suffix: '', color: 'from-green-pale to-green-pale/50', textColor: 'text-green-dark' },
  { num: 1240, label: 'Schools Reached', icon: '🏫', suffix: '', color: 'from-blue-50 to-blue-50/50', textColor: 'text-blue-700' },
  { num: 4.2, label: 'Crore Raised', icon: '₹', suffix: 'Cr', decimals: 1, color: 'from-amber-pale to-amber-pale/50', textColor: 'text-amber-800' },
  { num: 201, label: 'K+ Donors', icon: '❤️', suffix: 'K', color: 'from-red-50 to-red-50/50', textColor: 'text-red-700' },
];

export default function ImpactStats() {
  return (
    <div className="grid grid-cols-2 gap-3 px-5">
      {STATS.map((s, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1, duration: 0.4 }}
          className={`bg-gradient-to-br ${s.color} rounded-xl2 p-4 shadow-card relative overflow-hidden border border-white`}
        >
          {/* Background decoration */}
          <div className="absolute -bottom-2 -right-2 text-[40px] opacity-10">{s.icon}</div>

          <div className="text-2xl mb-2">{s.icon}</div>
          <div className={`font-sora text-[26px] font-extrabold ${s.textColor}`}>
            <CountUp end={s.num} duration={2.5} decimals={s.decimals || 0} suffix={s.suffix} enableScrollSpy scrollSpyOnce />
          </div>
          <div className="text-[12px] text-gray-500 font-semibold mt-0.5">{s.label}</div>
        </motion.div>
      ))}
    </div>
  );
}
