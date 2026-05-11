'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bell, Heart, Star, Zap, CheckCircle, Gift, Check, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { timeAgo } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

const STATIC_NOTIFICATIONS = [
  { id: 's1', type: 'update', icon: Zap, color: 'bg-amber-50 text-amber', title: 'Program Update', body: 'Girls Scholarship Fund: 2,100 scholarships disbursed this year! 98% retention rate.', time: new Date(Date.now() - 60 * 60000).toISOString() },
  { id: 's2', type: 'badge', icon: Star, color: 'bg-yellow-50 text-yellow-600', title: 'New Badge Earned 🎖️', body: "You've earned the 'First Donation' badge. Keep up the amazing work!", time: new Date(Date.now() - 3 * 3600000).toISOString() },
  { id: 's3', type: 'urgent', icon: Bell, color: 'bg-red-50 text-red-500', title: '🔴 Urgent: Help Needed', body: 'Healthy Minds, Bright Futures is only 37% funded. Deadline in 5 days. Every rupee counts.', time: new Date(Date.now() - 6 * 3600000).toISOString() },
  { id: 's4', type: 'tax', icon: Gift, color: 'bg-purple-50 text-purple-600', title: '80G Receipt Ready', body: 'Your tax receipt for FY 2024-25 is ready. Download it to claim tax deductions.', time: new Date(Date.now() - 24 * 3600000).toISOString() },
  { id: 's5', type: 'impact', icon: CheckCircle, color: 'bg-green-pale text-green-mid', title: 'Impact Report 📊', body: 'Your donations helped feed 133 children and fund 12 school libraries this quarter. Thank you!', time: new Date(Date.now() - 3 * 24 * 3600000).toISOString() },
  { id: 's6', type: 'info', icon: Info, color: 'bg-blue-50 text-blue-600', title: 'New Program Added', body: 'Akshaya Patra has launched a new kitchen in Odisha. 12,000 more children will receive daily meals.', time: new Date(Date.now() - 5 * 24 * 3600000).toISOString() },
];

const TYPE_LABELS = {
  update: 'Update',
  badge: 'Achievement',
  urgent: 'Urgent',
  tax: 'Tax',
  impact: 'Impact',
  info: 'Info',
  success: 'Donation',
};

export default function NotificationsPage() {
  const router = useRouter();
  const { donationHistory } = useAppStore();
  const [readIds, setReadIds] = useState([]);
  const [filter, setFilter] = useState('all');

  const donationNotifs = donationHistory.slice(0, 5).map((d, i) => ({
    id: `d_${d.id}`,
    type: 'success',
    icon: Heart,
    color: 'bg-green-pale text-green-mid',
    title: '✅ Donation Confirmed',
    body: `₹${(d.amount || 0).toLocaleString('en-IN')} to ${d.programTitle}. Receipt: ${d.receipt}`,
    time: d.date,
    unread: i === 0,
  }));

  const allNotifs = [
    ...donationNotifs,
    ...STATIC_NOTIFICATIONS.map((n, i) => ({ ...n, unread: i < 2 && donationNotifs.length === 0 })),
  ].sort((a, b) => new Date(b.time) - new Date(a.time));

  const filterTypes = ['all', 'success', 'urgent', 'impact', 'badge', 'tax', 'update'];

  const displayed = filter === 'all' ? allNotifs : allNotifs.filter(n => n.type === filter);
  const unreadCount = allNotifs.filter(n => n.unread && !readIds.includes(n.id)).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-dark to-green pt-14 px-5 pb-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()} className="w-9 h-9 glass rounded-xl flex items-center justify-center">
              <ArrowLeft size={16} className="text-white" />
            </button>
            <div>
              <h1 className="font-sora text-[20px] font-bold text-white">Notifications</h1>
              {unreadCount > 0 && (
                <p className="text-white/55 text-[12px]">{unreadCount} unread</p>
              )}
            </div>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={() => setReadIds(allNotifs.map(n => n.id))}
              className="flex items-center gap-1.5 text-[12px] font-semibold text-white/80 glass px-3 py-1.5 rounded-full"
            >
              <Check size={12} /> Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="bg-white border-b border-gray-100 px-5 py-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {filterTypes.map(t => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold capitalize transition-all ${filter === t ? 'bg-green text-white' : 'bg-gray-100 text-gray-500'}`}
            >
              {t === 'all' ? `All (${allNotifs.length})` : TYPE_LABELS[t] || t}
            </button>
          ))}
        </div>
      </div>

      {/* Notification list */}
      <div className="px-5 pt-4 flex flex-col gap-3 pb-10">
        <AnimatePresence>
          {displayed.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
              <div className="text-5xl mb-4">🔔</div>
              <p className="font-sora text-[17px] font-bold text-gray-700 mb-2">Nothing here yet</p>
              <p className="text-[14px] text-gray-400">Start donating to see updates here</p>
            </motion.div>
          ) : (
            displayed.map((n, i) => {
              const isUnread = n.unread && !readIds.includes(n.id);
              return (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => !readIds.includes(n.id) && setReadIds(p => [...p, n.id])}
                  className={`bg-white rounded-xl2 shadow-card flex items-start gap-3 cursor-pointer overflow-hidden relative`}
                >
                  {isUnread && <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-mid rounded-l-xl2" />}
                  <div className="flex-1 p-4 pl-5">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl ${n.color} flex items-center justify-center flex-shrink-0`}>
                        <n.icon size={17} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-0.5">
                          <p className="text-[14px] font-bold text-gray-900 leading-tight">{n.title}</p>
                          {isUnread && <div className="w-2 h-2 bg-green-mid rounded-full flex-shrink-0 mt-1.5" />}
                        </div>
                        <p className="text-[13px] text-gray-500 leading-relaxed">{n.body}</p>
                        <p className="text-[11px] text-gray-400 mt-1.5 font-medium">{timeAgo(n.time)}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
