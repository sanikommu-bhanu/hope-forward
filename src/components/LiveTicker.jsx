'use client';
import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';

const BASE_DONATIONS = [
  { name: 'Priya S.', city: 'Mumbai', amount: 500, program: 'Mid-Day Meals' },
  { name: 'Rahul K.', city: 'Delhi', amount: 1000, program: 'Girls Scholarship' },
  { name: 'Ananya R.', city: 'Bangalore', amount: 2500, program: 'Digital Classrooms' },
  { name: 'Vikram M.', city: 'Chennai', amount: 750, program: 'Child Healthcare' },
  { name: 'Sneha P.', city: 'Pune', amount: 300, program: 'Sports for Kids' },
  { name: 'Arjun T.', city: 'Hyderabad', amount: 1500, program: 'Vocational Training' },
  { name: 'Meera N.', city: 'Kolkata', amount: 500, program: 'Pratham Literacy' },
  { name: 'Ravi S.', city: 'Ahmedabad', amount: 5000, program: 'Akshaya Patra' },
  { name: 'Divya L.', city: 'Jaipur', amount: 200, program: 'TFI Fellowship' },
  { name: 'Karan B.', city: 'Surat', amount: 1000, program: 'Rural Education' },
];

export default function LiveTicker() {
  // Duplicate items for seamless loop
  const items = [...BASE_DONATIONS, ...BASE_DONATIONS];

  return (
    <div className="bg-green-dark/95 overflow-hidden py-2.5 mb-0">
      <div className="flex items-center gap-2">
        {/* Live badge */}
        <div className="flex-shrink-0 pl-4 flex items-center gap-1.5">
          <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse flex-shrink-0" />
          <span className="text-white/70 text-[10px] font-bold uppercase tracking-widest flex-shrink-0">Live</span>
        </div>
        {/* Divider */}
        <div className="w-px h-4 bg-white/20 flex-shrink-0" />
        {/* Scrolling track */}
        <div className="overflow-hidden flex-1">
          <div className="ticker-track flex gap-6">
            {items.map((d, i) => (
              <span key={i} className="flex items-center gap-1.5 text-[12px] flex-shrink-0">
                <Heart size={10} className="text-red-400 fill-red-400 flex-shrink-0" />
                <span className="text-white/90 font-semibold">{d.name}</span>
                <span className="text-white/50">from {d.city} donated</span>
                <span className="text-amber font-bold">₹{d.amount.toLocaleString('en-IN')}</span>
                <span className="text-white/50">to {d.program}</span>
                <span className="text-white/20 mx-1">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
