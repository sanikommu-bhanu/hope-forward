'use client';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Users, Bookmark, BookmarkCheck, Zap, Clock, CheckCircle } from 'lucide-react';
import { cn, formatCurrency, getProgressPercent } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import { motion } from 'framer-motion';

// Category color map
const CAT_COLORS = {
  education: { bg: 'bg-blue-100', text: 'text-blue-700', dot: '#3b82f6' },
  girls: { bg: 'bg-pink-100', text: 'text-pink-700', dot: '#ec4899' },
  healthcare: { bg: 'bg-red-100', text: 'text-red-700', dot: '#ef4444' },
  nutrition: { bg: 'bg-orange-100', text: 'text-orange-700', dot: '#f97316' },
  digital: { bg: 'bg-purple-100', text: 'text-purple-700', dot: '#8b5cf6' },
  sports: { bg: 'bg-green-100', text: 'text-green-700', dot: '#22c55e' },
  vocational: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: '#eab308' },
  default: { bg: 'bg-gray-100', text: 'text-gray-600', dot: '#6b7280' },
};

function getCatColor(category) {
  return CAT_COLORS[category] || CAT_COLORS.default;
}

function ImpactPill({ program }) {
  if (!program.impact) return null;
  const { unit, per100 } = program.impact;
  return (
    <div className="flex items-center gap-1 bg-green-pale text-green text-[11px] font-bold px-2.5 py-1 rounded-full">
      <span>₹100</span>
      <span className="text-green/60">=</span>
      <span>{per100} {unit}</span>
    </div>
  );
}

export function ProgramCardHorizontal({ program, className }) {
  const { savedPrograms, toggleSave } = useAppStore();
  const saved = savedPrograms.includes(program.id);
  const pct = getProgressPercent(program.raised, program.goal);
  const cat = getCatColor(program.category);
  const daysLeft = program.endDate
    ? Math.max(0, Math.round((new Date(program.endDate) - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <Link href={`/donate/${program.id}`}>
      <motion.div
        whileTap={{ scale: 0.96 }}
        className={cn('w-[250px] bg-white rounded-xl3 overflow-hidden shadow-card flex-shrink-0 cursor-pointer', className)}
      >
        {/* Image */}
        <div className="relative h-[148px]">
          <Image src={program.image} alt={program.title} fill className="object-cover" sizes="250px" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {program.urgent && (
              <div className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Zap size={9} className="fill-white" /> Urgent
              </div>
            )}
            {program.ngoVerified && (
              <div className="bg-white/90 text-green text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle size={9} className="fill-green text-white" /> Verified
              </div>
            )}
          </div>

          {/* Save */}
          <button
            onClick={(e) => { e.preventDefault(); toggleSave(program.id); }}
            className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center"
          >
            {saved
              ? <BookmarkCheck size={14} className="text-green-mid fill-green-mid" />
              : <Bookmark size={14} className="text-gray-500" />}
          </button>

          {/* Days left */}
          {daysLeft !== null && daysLeft <= 30 && (
            <div className="absolute bottom-3 right-3 glass px-2 py-1 rounded-full flex items-center gap-1 text-white text-[10px] font-bold">
              <Clock size={9} /> {daysLeft}d left
            </div>
          )}
        </div>

        <div className="p-3.5">
          {/* Category tag */}
          <div className={`inline-flex items-center gap-1.5 ${cat.bg} ${cat.text} text-[11px] font-bold px-2.5 py-1 rounded-full mb-2`}>
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cat.dot }} />
            {program.tags[0]}
          </div>

          <h3 className="font-sora text-[14px] font-bold text-gray-900 leading-tight mb-1.5 line-clamp-2">{program.title}</h3>

          <div className="flex items-center gap-1 text-[12px] text-gray-400 mb-3">
            <MapPin size={10} />{program.location}
          </div>

          {/* Progress */}
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
              className={`h-full rounded-full ${pct >= 75 ? 'bg-gradient-to-r from-green to-green-light' : pct >= 40 ? 'bg-gradient-to-r from-amber to-yellow-400' : 'bg-gradient-to-r from-red-400 to-orange-400'}`}
            />
          </div>

          <div className="flex justify-between items-center">
            <span className="text-[13px] font-bold text-green">{formatCurrency(program.raised)}</span>
            <span className="text-[11px] text-gray-400 font-semibold">{pct}% funded</span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export function ProgramCardVertical({ program }) {
  const { savedPrograms, toggleSave } = useAppStore();
  const saved = savedPrograms.includes(program.id);
  const pct = getProgressPercent(program.raised, program.goal);
  const cat = getCatColor(program.category);
  const daysLeft = program.endDate
    ? Math.max(0, Math.round((new Date(program.endDate) - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <Link href={`/donate/${program.id}`}>
      <motion.div
        whileTap={{ scale: 0.985 }}
        className="bg-white rounded-xl3 overflow-hidden shadow-card cursor-pointer"
      >
        {/* Image */}
        <div className="relative h-[188px]">
          <Image src={program.image} alt={program.title} fill className="object-cover" sizes="400px" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

          {program.urgent && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Zap size={10} className="fill-white" /> Urgent — Help Now
            </div>
          )}
          {!program.urgent && program.ngoVerified && (
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-green text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <CheckCircle size={10} className="fill-green text-white" /> Verified NGO
            </div>
          )}

          <button
            onClick={(e) => { e.preventDefault(); toggleSave(program.id); }}
            className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center"
          >
            {saved
              ? <BookmarkCheck size={16} className="text-green-mid fill-green-mid" />
              : <Bookmark size={16} className="text-gray-600" />}
          </button>

          {/* Bottom tags */}
          <div className="absolute bottom-3 left-3 right-12 flex gap-2 flex-wrap">
            {program.tags.slice(0, 2).map(tag => (
              <span key={tag} className="bg-white/85 backdrop-blur-sm text-gray-800 text-[11px] font-bold px-2 py-0.5 rounded-full">{tag}</span>
            ))}
          </div>
          {daysLeft !== null && daysLeft <= 30 && (
            <div className="absolute bottom-3 right-3 glass px-2 py-1 rounded-full flex items-center gap-1 text-white text-[10px] font-bold">
              <Clock size={9} /> {daysLeft}d
            </div>
          )}
        </div>

        <div className="p-4">
          {/* Category */}
          <div className="flex items-center justify-between mb-2">
            <div className={`inline-flex items-center gap-1.5 ${cat.bg} ${cat.text} text-[11px] font-bold px-2.5 py-1 rounded-full`}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cat.dot }} />
              {program.tags[0]}
            </div>
            {program.impact && (
              <div className="flex items-center gap-1 bg-green-pale text-green text-[11px] font-bold px-2.5 py-1 rounded-full">
                ₹100 = {program.impact.per100} {program.impact.unit}
              </div>
            )}
          </div>

          <h3 className="font-sora text-[15px] font-bold text-gray-900 leading-snug mb-1.5">{program.title}</h3>
          <p className="text-[13px] text-gray-500 leading-relaxed mb-3 line-clamp-2">{program.description}</p>

          <div className="flex items-center justify-between text-[12px] text-gray-400 mb-3">
            <div className="flex items-center gap-1"><MapPin size={10} />{program.location}</div>
            <div className="flex items-center gap-1"><Users size={10} />{program.donors.toLocaleString('en-IN')} donors</div>
          </div>

          {/* Progress */}
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1.2, delay: 0.2, ease: 'easeOut' }}
              className={`h-full rounded-full ${pct >= 75 ? 'bg-gradient-to-r from-green to-green-light' : pct >= 40 ? 'bg-gradient-to-r from-amber to-yellow-400' : 'bg-gradient-to-r from-red-400 to-orange-400'}`}
            />
          </div>

          <div className="flex justify-between items-center">
            <div>
              <span className="text-[14px] font-bold text-green">{formatCurrency(program.raised)} </span>
              <span className="text-[12px] text-gray-400">of {formatCurrency(program.goal)}</span>
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-gradient-to-r from-green to-green-mid text-white text-[13px] font-bold rounded-xl shadow-green"
            >
              Donate →
            </motion.button>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
