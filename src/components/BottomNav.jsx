'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, Heart, Clock, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: null, label: 'Donate', icon: Heart, fab: true },
  { href: '/activity', label: 'Activity', icon: Clock },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] h-[76px] bg-white/95 backdrop-blur-lg border-t border-gray-100 flex items-start pt-2.5 z-50 shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
      {NAV_ITEMS.map((item) => {
        if (item.fab) return (
          <Link key="fab" href="/donate/featured" className="flex-1 flex flex-col items-center gap-1">
            <motion.div
              whileTap={{ scale: 0.9 }}
              className="w-[54px] h-[54px] rounded-full bg-gradient-to-br from-amber to-orange-500 flex items-center justify-center -mt-5 pulse-ring"
            >
              <item.icon size={22} className="text-white fill-white" />
            </motion.div>
            <span className="text-[10px] font-bold text-amber">Donate</span>
          </Link>
        );
        const active = pathname === item.href;
        return (
          <Link key={item.href} href={item.href} className="flex-1 flex flex-col items-center gap-1 relative">
            <motion.div
              whileTap={{ scale: 0.85 }}
              className={cn(
                'w-[42px] h-[42px] rounded-[13px] flex items-center justify-center transition-colors relative overflow-hidden',
                active ? 'bg-green-pale' : ''
              )}
            >
              {active && (
                <motion.div
                  layoutId="navActive"
                  className="absolute inset-0 bg-green-pale rounded-[13px]"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <item.icon
                size={19}
                className={cn('relative z-10 transition-colors', active ? 'text-green-mid' : 'text-gray-400')}
              />
            </motion.div>
            <span className={cn('text-[10px] font-semibold transition-colors', active ? 'text-green-mid' : 'text-gray-400')}>
              {item.label}
            </span>
            {active && (
              <motion.div
                layoutId="navDot"
                className="absolute bottom-0 w-1 h-1 bg-green-mid rounded-full"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
