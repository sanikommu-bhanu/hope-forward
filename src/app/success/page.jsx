'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Download, Share2, Home, Heart, Copy, MessageCircle, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate, downloadReceiptFile } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import toast from 'react-hot-toast';

const SHAPES = ['●', '■', '▲', '◆', '★'];

function Confetti({ count = 60 }) {
  const pieces = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 2.5 + Math.random() * 2.5,
    color: ['#f59e0b', '#16a34a', '#22c55e', '#fbbf24', '#ef4444', '#3b82f6', '#ec4899'][Math.floor(Math.random() * 7)],
    size: 5 + Math.random() * 8,
    shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map(p => (
        <div
          key={p.id}
          className="absolute font-bold"
          style={{
            left: `${p.left}%`,
            top: '-20px',
            fontSize: p.size,
            color: p.color,
            animation: `confettiFall ${p.duration}s ${p.delay}s ease-in forwards`,
            opacity: 0,
          }}
        >
          {p.shape}
        </div>
      ))}
    </div>
  );
}

function SuccessContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, donationHistory } = useAppStore();
  const [show, setShow] = useState(false);

  const amount = params.get('amount') || '500';
  const amountValue = parseInt(amount, 10) || 0;
  const program = params.get('program') || 'Program';
  const receipt = params.get('receipt') || 'HF-DEMO';
  const taxSaved = Math.round(amountValue * 0.5);
  const lastDonation = donationHistory[0];

  useEffect(() => {
    setTimeout(() => setShow(true), 100);
  }, []);

  const handleShare = () => {
    const text = `I just donated ₹${amountValue.toLocaleString('en-IN')} to ${program} on HopeForward! 🙏\n\nEvery rupee changes a child's life. Join me 👇\nhttps://hopeforward.app`;
    if (navigator.share) {
      navigator.share({ title: 'I donated on HopeForward!', text, url: 'https://hopeforward.app' }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard! Share it with friends 🙌');
    }
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`I just donated ₹${amountValue.toLocaleString('en-IN')} to ${program} on HopeForward! 🙏 Every rupee changes a child's life. Join me: https://hopeforward.app`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleReceiptDownload = () => {
    downloadReceiptFile({
      amount: amountValue, program, receipt,
      donorName: user?.name || 'Anonymous', donorEmail: user?.email || '',
      date: new Date().toISOString(), ngo: lastDonation?.ngo || '', method: lastDonation?.method || '',
    });
    toast.success('Receipt downloaded! Keep it for your 80G tax claim. 📄');
  };

  // Impact statement based on amount
  const getImpact = (amt) => {
    if (amt >= 5000) return `${Math.floor(amt / 750)} children fed for a year`;
    if (amt >= 1000) return `${Math.floor(amt / 100) * 4} meals provided`;
    if (amt >= 500) return `${Math.floor(amt / 250)} children's school kit`;
    return `${Math.floor(amt / 100)} learning hours funded`;
  };

  return (
    <>
      <Confetti />
      <div className="min-h-screen bg-gradient-to-b from-green-dark via-green to-green-mid flex flex-col items-center justify-start pt-16 px-5 pb-10 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-[-60px] left-[-60px] w-48 h-48 bg-white/05 rounded-full" />
        <div className="absolute bottom-20 right-[-40px] w-36 h-36 bg-white/05 rounded-full" />

        <AnimatePresence>
          {show && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
              className="flex flex-col items-center w-full max-w-[380px]"
            >
              {/* Success icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 20 }}
                className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-5 shadow-[0_0_40px_rgba(255,255,255,0.3)]"
              >
                <CheckCircle size={52} className="text-green fill-green" strokeWidth={1.5} />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="font-sora text-[28px] font-extrabold text-white text-center mb-2"
              >
                Thank You! 🎉
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                className="text-white/70 text-[15px] text-center mb-6"
              >
                Your donation is making a real difference
              </motion.p>

              {/* Impact Certificate Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="w-full bg-white rounded-xl3 shadow-card-lg overflow-hidden mb-5 relative certificate-shine"
              >
                {/* Top gradient strip */}
                <div className="h-2 bg-gradient-to-r from-amber via-green-mid to-green" />

                <div className="p-5">
                  {/* Amount + impact */}
                  <div className="text-center mb-5 pb-5 border-b border-gray-100">
                    <p className="text-[13px] text-gray-500 font-semibold mb-1">You donated</p>
                    <p className="font-sora text-[42px] font-extrabold text-green leading-none mb-1">
                      ₹{amountValue.toLocaleString('en-IN')}
                    </p>
                    <div className="inline-flex items-center gap-2 bg-green-pale text-green text-[13px] font-bold px-4 py-2 rounded-full mt-2">
                      <span>🌱</span> {getImpact(amountValue)}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex flex-col gap-2.5 mb-4">
                    {[
                      ['🏫', 'Program', program],
                      ['📋', 'Receipt', receipt],
                      ['👤', 'Donor', user?.name || 'Anonymous'],
                      ['📅', 'Date', formatDate(new Date().toISOString())],
                      ['💜', 'Tax Saved (80G)', `₹${taxSaved.toLocaleString('en-IN')}`],
                    ].map(([icon, label, value]) => (
                      <div key={label} className="flex items-center justify-between">
                        <span className="text-[13px] text-gray-500 flex items-center gap-1.5">
                          <span>{icon}</span>{label}
                        </span>
                        <span className="text-[13px] font-bold text-gray-900 text-right max-w-[55%] truncate">{value}</span>
                      </div>
                    ))}
                  </div>

                  {/* 80G badge */}
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 flex items-center gap-2.5">
                    <Award size={18} className="text-purple-600 flex-shrink-0" />
                    <div>
                      <p className="text-[12px] font-bold text-purple-700">80G Tax Benefit Eligible</p>
                      <p className="text-[11px] text-purple-500">Save ₹{taxSaved.toLocaleString('en-IN')} on your income tax filing</p>
                    </div>
                  </div>
                </div>

                {/* Bottom border */}
                <div className="h-1 bg-gradient-to-r from-green via-amber to-orange-500" />
              </motion.div>

              {/* Action buttons */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65 }}
                className="w-full flex flex-col gap-3"
              >
                {/* Share row */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleWhatsApp}
                    className="flex items-center justify-center gap-2 py-3.5 bg-[#25D366] text-white font-bold text-[14px] rounded-xl2"
                  >
                    <MessageCircle size={16} /> WhatsApp
                  </button>
                  <button
                    onClick={handleShare}
                    className="flex items-center justify-center gap-2 py-3.5 glass border border-white/30 text-white font-bold text-[14px] rounded-xl2"
                  >
                    <Share2 size={16} /> Share
                  </button>
                </div>

                <button
                  onClick={handleReceiptDownload}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-white text-green font-bold text-[14px] rounded-xl2 shadow-card"
                >
                  <Download size={16} /> Download 80G Receipt
                </button>

                <Link href="/home" className="w-full flex items-center justify-center gap-2 py-3.5 glass border border-white/20 text-white font-semibold text-[14px] rounded-xl2">
                  <Home size={16} /> Back to Home
                </Link>

                <Link href="/explore" className="text-center text-white/60 text-[13px] font-medium py-2">
                  Donate again to another program →
                </Link>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-b from-green-dark to-green flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
