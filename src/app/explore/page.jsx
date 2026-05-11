'use client';
import { useState, useMemo } from 'react';
import Image from 'next/image';
import { Search, SlidersHorizontal, X, LayoutGrid, List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BottomNav from '@/components/BottomNav';
import { ProgramCardVertical, ProgramCardHorizontal } from '@/components/ProgramCard';
import { PROGRAMS, CATEGORIES, searchPrograms } from '@/data/programs';

const SORT_OPTIONS = [
  { id: 'featured', label: '⭐ Featured' },
  { id: 'urgent', label: '🔴 Urgent First' },
  { id: 'progress', label: '📈 Almost Funded' },
  { id: 'donors', label: '👥 Most Donors' },
  { id: 'newest', label: '🆕 Newest' },
];

export default function ExplorePage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid'

  const results = useMemo(() => {
    let list = searchPrograms(query, category);
    switch (sort) {
      case 'urgent': list = [...list].sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0)); break;
      case 'progress': list = [...list].sort((a, b) => (b.raised / b.goal) - (a.raised / a.goal)); break;
      case 'donors': list = [...list].sort((a, b) => b.donors - a.donors); break;
      case 'newest': list = [...list].sort((a, b) => new Date(b.startDate) - new Date(a.startDate)); break;
      default: list = [...list].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
    return list;
  }, [query, category, sort]);

  const trending = PROGRAMS.sort((a, b) => b.donors - a.donors).slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50 pb-safe">
      {/* Sticky header */}
      <div className="bg-white pt-14 px-5 pb-4 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h1 className="font-sora text-[24px] font-extrabold text-gray-900">Explore</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode(v => v === 'list' ? 'grid' : 'list')}
              className="w-9 h-9 bg-gray-100 rounded-[10px] flex items-center justify-center text-gray-500"
            >
              {viewMode === 'list' ? <LayoutGrid size={16} /> : <List size={16} />}
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl2 px-4 py-3 mb-3">
          <Search size={17} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search NGOs, programs, causes…"
            className="flex-1 bg-transparent border-none outline-none text-[15px] text-gray-900 font-jakarta placeholder:text-gray-400"
          />
          {query && <button onClick={() => setQuery('')}><X size={16} className="text-gray-400" /></button>}
          <button
            onClick={() => setShowFilters(v => !v)}
            className={`w-9 h-9 rounded-[10px] flex items-center justify-center transition-colors ${showFilters ? 'bg-green text-white' : 'bg-green-pale text-green'}`}
          >
            <SlidersHorizontal size={16} />
          </button>
        </div>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map(c => (
            <button key={c.id} onClick={() => setCategory(c.id)}
              className={`chip flex-shrink-0 text-[12px] py-2 ${category === c.id ? 'chip-active' : 'chip-inactive'}`}>
              {c.icon} {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sort filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden bg-white border-b border-gray-100"
          >
            <div className="px-5 py-3">
              <p className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-2">Sort by</p>
              <div className="flex gap-2 flex-wrap">
                {SORT_OPTIONS.map(opt => (
                  <button key={opt.id} onClick={() => setSort(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all ${sort === opt.id ? 'bg-green text-white border-green' : 'bg-white text-gray-500 border-gray-200'}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trending row (only when no query active) */}
      {!query && category === 'all' && (
        <div className="px-5 pt-4 pb-2">
          <p className="text-[12px] font-bold text-gray-500 uppercase tracking-wider mb-3">🔥 Trending Now</p>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {trending.map((p, i) => (
              <div key={p.id} className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-card flex-shrink-0 border border-gray-100">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-extrabold ${i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-gray-100 text-gray-600' : 'bg-orange-100 text-orange-600'}`}>
                  {i + 1}
                </span>
                <span className="text-[12px] font-semibold text-gray-800 max-w-[130px] truncate">{p.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results count */}
      <div className="px-5 pt-3 pb-2 flex items-center justify-between">
        <p className="text-[13px] text-gray-500 font-medium">
          {results.length} program{results.length !== 1 ? 's' : ''} found
        </p>
        {(query || category !== 'all') && (
          <button onClick={() => { setQuery(''); setCategory('all'); }} className="text-[13px] text-green-mid font-bold flex items-center gap-1">
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {/* Results */}
      <AnimatePresence mode="wait">
        {results.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 px-5"
          >
            <div className="text-5xl mb-4">🔍</div>
            <p className="font-sora text-[17px] font-bold text-gray-700 mb-2">No programs found</p>
            <p className="text-[14px] text-gray-400 mb-6">Try different keywords or categories</p>
            <button onClick={() => { setQuery(''); setCategory('all'); }} className="btn-primary max-w-[200px] mx-auto">
              Show All Programs
            </button>
          </motion.div>
        ) : viewMode === 'grid' ? (
          <div className="px-5 grid grid-cols-2 gap-3 pb-6">
            {results.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <ProgramCardHorizontal program={p} className="w-full" />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="px-5 flex flex-col gap-4 pb-6">
            {results.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <ProgramCardVertical program={p} />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
