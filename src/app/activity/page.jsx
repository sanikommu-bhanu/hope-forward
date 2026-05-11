'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Heart, Download, Search, TrendingUp, Calendar, Trophy, Leaf, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import BottomNav from '@/components/BottomNav'
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency, formatDate, timeAgo, downloadReceiptFile } from '@/lib/utils';
import { getProgramById } from '@/data/programs';
import toast from 'react-hot-toast';

const FILTER_OPTIONS = ['All', 'This Month', 'Last 3 Months', 'This Year'];

function MilestoneBadge({ count, total }) {
  const milestones = [
    { at: 1, icon: '🌱', label: 'First Donor', color: 'bg-green-100 text-green-700' },
    { at: 3, icon: '⭐', label: 'Regular Donor', color: 'bg-yellow-100 text-yellow-700' },
    { at: 5, icon: '🏆', label: 'Champion', color: 'bg-amber-100 text-amber-700' },
    { at: 10, icon: '💎', label: 'Diamond Donor', color: 'bg-purple-100 text-purple-700' },
  ];
  const earned = milestones.filter(m => count >= m.at);
  if (earned.length === 0) return null;
  const latest = earned[earned.length - 1];
  return (
    <div className={`inline-flex items-center gap-1.5 ${latest.color} text-[12px] font-bold px-3 py-1.5 rounded-full badge-bounce`}>
      <span>{latest.icon}</span> {latest.label}
    </div>
  );
}

export default function ActivityPage() {
  const { donationHistory, user } = useAppStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const totalDonated = donationHistory.reduce((s, d) => s + (d.amount || 0), 0);
  const totalTaxSaved = Math.round(totalDonated * 0.5);
  const avgDonation = donationHistory.length > 0 ? Math.round(totalDonated / donationHistory.length) : 0;

  const filtered = donationHistory.filter(d => {
    const matchSearch = d.programTitle?.toLowerCase().includes(search.toLowerCase()) ||
      d.ngo?.toLowerCase().includes(search.toLowerCase()) ||
      d.receipt?.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    const now = new Date();
    const donDate = new Date(d.date);
    if (filter === 'This Month') return donDate.getMonth() === now.getMonth() && donDate.getFullYear() === now.getFullYear();
    if (filter === 'Last 3 Months') return (now - donDate) < 90 * 24 * 60 * 60 * 1000;
    if (filter === 'This Year') return donDate.getFullYear() === now.getFullYear();
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-safe">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-dark to-green pt-14 px-5 pb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="font-sora text-[22px] font-extrabold text-white">My Activity</h1>
          {donationHistory.length > 0 && (
            <MilestoneBadge count={donationHistory.length} total={totalDonated} />
          )}
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: Heart, label: 'Donated', value: formatCurrency(totalDonated), color: 'text-amber' },
            { icon: TrendingUp, label: 'Tax Saved', value: formatCurrency(totalTaxSaved), color: 'text-green-light' },
            { icon: Calendar, label: 'Donations', value: donationHistory.length, color: 'text-white' },
          ].map(({ icon: Icon, label, value, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl2 p-3 text-center border border-white/15"
            >
              <Icon size={16} className={`${color} mx-auto mb-1.5`} />
              <div className={`font-sora text-[18px] font-extrabold ${color}`}>{value}</div>
              <div className="text-white/55 text-[10px] font-medium mt-0.5">{label}</div>
            </motion.div>
          ))}
        </div>

        {/* Average donation */}
        {avgDonation > 0 && (
          <div className="mt-3 flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
            <Target size={14} className="text-amber" />
            <span className="text-white/80 text-[12px]">Avg. donation: <span className="text-white font-bold">{formatCurrency(avgDonation)}</span></span>
            {donationHistory.length >= 3 && (
              <span className="ml-auto text-[11px] text-green-light font-semibold">🌿 {donationHistory.length} trees worth</span>
            )}
          </div>
        )}
      </div>

      {/* Search */}
      <div className="px-5 pt-4 pb-2">
        <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl2 px-4 py-3 shadow-sm mb-3">
          <Search size={16} className="text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search donations…"
            className="flex-1 bg-transparent outline-none text-[14px] text-gray-800 font-jakarta placeholder:text-gray-400" />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {FILTER_OPTIONS.map(opt => (
            <button key={opt} onClick={() => setFilter(opt)}
              className={`chip flex-shrink-0 text-[12px] py-2 ${filter === opt ? 'chip-active' : 'chip-inactive'}`}>
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="px-5 mt-2 flex flex-col gap-3 pb-6">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">💝</div>
            <p className="font-sora text-[17px] font-bold text-gray-700 mb-2">
              {donationHistory.length === 0 ? 'No donations yet' : 'No results found'}
            </p>
            <p className="text-[14px] text-gray-400 mb-6">
              {donationHistory.length === 0
                ? 'Make your first donation to start building your impact story.'
                : 'Try different search terms.'}
            </p>
            {donationHistory.length === 0 && (
              <Link href="/explore" className="btn-primary max-w-[200px] mx-auto">
                Explore Programs →
              </Link>
            )}
          </div>
        ) : (
          filtered.map((d, idx) => {
            const taxSaved = Math.round((d.amount || 0) * 0.5);
            return (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-xl2 shadow-card overflow-hidden"
              >
                {/* Top accent bar */}
                <div className="h-1 bg-gradient-to-r from-green to-green-light" />
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-green-pale flex items-center justify-center flex-shrink-0">
                      <Heart size={18} className="text-green-mid fill-green-mid" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-0.5">
                        <p className="text-[14px] font-bold text-gray-900 leading-tight line-clamp-1">{d.programTitle}</p>
                        <span className="font-sora text-[16px] font-extrabold text-green flex-shrink-0">
                          ₹{(d.amount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-[12px] text-gray-500 mb-2 truncate">{d.ngo}</p>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold text-green bg-green-pale px-2 py-0.5 rounded-full">✓ Confirmed</span>
                        {d.method && <span className="text-[11px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{d.method}</span>}
                        {taxSaved > 0 && (
                          <span className="text-[11px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                            💜 Saved ₹{taxSaved.toLocaleString('en-IN')} tax
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-gray-50">
                        <div>
                          <span className="text-[11px] text-gray-400 font-mono block">{d.receipt}</span>
                          <span className="text-[10px] text-gray-400">{timeAgo(d.date)}</span>
                        </div>
                        <button
                          onClick={() => {
                            downloadReceiptFile({
                              amount: d.amount, program: d.programTitle, receipt: d.receipt,
                              donorName: user?.name || 'Anonymous', donorEmail: user?.email || '',
                              date: d.date, ngo: d.ngo, method: d.method,
                            });
                            toast.success('Receipt downloaded');
                          }}
                          className="flex items-center gap-1.5 text-[12px] font-bold text-green-mid bg-green-pale px-3 py-1.5 rounded-full"
                        >
                          <Download size={11} /> Receipt
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <BottomNav />
    </div>
  );
}
