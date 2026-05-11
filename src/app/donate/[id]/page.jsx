'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, Shield, MapPin, Users, CheckCircle, Zap, ChevronDown, ChevronUp, Heart, ExternalLink, TrendingUp, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { getProgramById, DONATION_AMOUNTS, PAYMENT_METHODS, formatCurrency } from '@/data/programs';
import { initiateRazorpayPayment } from '@/lib/razorpay';
import { getProgressPercent, formatDate, generateReceiptId, calculateTaxBenefit } from '@/lib/utils';
import BottomNav from '@/components/BottomNav';
import toast from 'react-hot-toast';

const PAYMENT_STEPS = [
  { id: 'create', label: 'Creating order' },
  { id: 'gateway', label: 'Opening payment gateway' },
  { id: 'processing', label: 'Processing payment' },
  { id: 'done', label: 'Confirming donation' },
];

// What each rupee amount achieves
function getImpactStatement(amount, program) {
  if (!program?.impact) return null;
  const { unit, per100 } = program.impact;
  const units = Math.floor((amount / 100) * per100);
  if (units < 1) return null;
  const emoji = unit === 'meals' ? '🍱' : unit === 'children' ? '👦' : unit === 'girls' ? '👧' : '📚';
  return `${emoji} Your ₹${amount.toLocaleString('en-IN')} = ${units} ${unit}`;
}

// Simulated recent donor count
function useSocialProof(programId) {
  const [count, setCount] = useState(null);
  useEffect(() => {
    const base = Math.floor(Math.random() * 40) + 15;
    setCount(base);
    const t = setInterval(() => {
      setCount(c => c + (Math.random() > 0.7 ? 1 : 0));
    }, 8000);
    return () => clearInterval(t);
  }, [programId]);
  return count;
}

export default function DonatePage() {
  const params = useParams();
  const router = useRouter();
  const { user, addDonation } = useAppStore();
  const program = getProgramById(params.id);

  const [amount, setAmount] = useState(500);
  const [customAmt, setCustomAmt] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [loading, setLoading] = useState(false);
  const [paymentStage, setPaymentStage] = useState(null);
  const [paymentError, setPaymentError] = useState('');
  const [showUpdates, setShowUpdates] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [recurring, setRecurring] = useState(false);

  const recentDonors = useSocialProof(params.id);

  if (!program) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="text-5xl mb-4">😢</div>
        <p className="font-sora text-lg font-bold text-gray-700">Program not found</p>
        <button onClick={() => router.back()} className="mt-4 text-green-mid font-semibold">← Go back</button>
      </div>
    );
  }

  const finalAmount = customAmt ? parseInt(customAmt) || 0 : amount;
  const taxBenefit = calculateTaxBenefit(finalAmount);
  const pct = getProgressPercent(program.raised, program.goal);
  const methodName = PAYMENT_METHODS.find(m => m.id === selectedMethod)?.label || '';
  const impactStatement = getImpactStatement(finalAmount, program);

  const handleDonate = async () => {
    if (!user?.isLoggedIn) { toast.error('Please sign in to donate'); router.push('/auth'); return; }
    if (finalAmount < 100) { toast.error('Minimum donation is ₹100'); return; }

    setLoading(true);
    setPaymentError('');
    setPaymentStage('create');
    toast('Opening payment gateway…', { icon: '🔐' });

    try {
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: finalAmount,
          programId: program.id,
          programTitle: program.title,
          ngoName: program.ngo,
          donorName: anonymous ? 'Anonymous' : user.name,
          donorEmail: user.email,
        }),
      });
      const order = await res.json();

      if (!order.success) { toast.error(order.error || 'Could not create order'); setLoading(false); return; }
      setPaymentStage('gateway');

      if (order.isDemo) {
        setPaymentStage('processing');
        await new Promise(r => setTimeout(r, 1500));
        const receipt = generateReceiptId();
        addDonation({ amount: finalAmount, programId: program.id, programTitle: program.title, ngo: program.ngo, receipt, method: methodName, isDemo: true });
        setPaymentStage('done');
        toast.success(`Demo: ₹${finalAmount} donated!`);
        router.push(`/success?amount=${finalAmount}&program=${encodeURIComponent(program.title)}&receipt=${receipt}`);
        setTimeout(() => setPaymentStage(null), 600);
        setLoading(false);
        return;
      }

      setPaymentStage('processing');
      await initiateRazorpayPayment({
        amount: order.amount,
        orderId: order.orderId,
        programTitle: program.title,
        ngoName: program.ngo,
        userName: anonymous ? 'Anonymous' : user.name,
        userEmail: user.email,
        userPhone: user.phone || '',
        method: selectedMethod,
        onSuccess: (response) => {
          const receipt = generateReceiptId();
          addDonation({ amount: finalAmount, programId: program.id, programTitle: program.title, ngo: program.ngo, receipt, method: methodName, razorpayPaymentId: response.razorpay_payment_id, razorpayOrderId: response.razorpay_order_id });
          setLoading(false);
          setPaymentStage('done');
          router.push(`/success?amount=${finalAmount}&program=${encodeURIComponent(program.title)}&receipt=${receipt}`);
          setTimeout(() => setPaymentStage(null), 600);
        },
        onFailure: (msg) => {
          setLoading(false);
          setPaymentError(msg || 'Payment failed');
          setPaymentStage('failed');
          if (msg !== 'Payment cancelled') toast.error(msg || 'Payment failed');
        },
      });
    } catch (err) {
      setLoading(false);
      setPaymentError('Something went wrong. Please try again.');
      setPaymentStage('failed');
      toast.error('Something went wrong. Please try again.');
    }
  };

  const stageIndex = PAYMENT_STEPS.findIndex(s => s.id === paymentStage);

  return (
    <div className="min-h-screen bg-gray-50 pb-safe">
      {/* Payment progress overlay */}
      {paymentStage && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-end justify-center px-0">
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            className="w-full max-w-[430px] bg-white rounded-t-[32px] p-6 shadow-card-lg"
          >
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <h3 className="font-sora text-[17px] font-bold text-gray-900 mb-1">Processing Donation</h3>
            <p className="text-[13px] text-gray-500 mb-5">Keep this window open while we complete your payment.</p>

            <div className="flex flex-col gap-3 mb-4">
              {PAYMENT_STEPS.map((step, idx) => {
                const isDone = paymentStage === 'done' || (stageIndex >= 0 && idx < stageIndex);
                const isActive = idx === stageIndex;
                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold transition-colors ${isDone ? 'bg-green-mid text-white' : isActive ? 'bg-amber text-white' : 'bg-gray-100 text-gray-400'}`}>
                      {isDone ? '✓' : isActive ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : idx + 1}
                    </div>
                    <span className={`text-[14px] ${isActive ? 'text-gray-900 font-bold' : isDone ? 'text-green font-semibold' : 'text-gray-400'}`}>
                      {step.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {paymentStage === 'failed' && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-[13px] text-red-600 font-semibold mb-3">{paymentError || 'Payment failed. Please try again.'}</p>
                <button onClick={() => setPaymentStage(null)} className="btn-secondary">Close</button>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Header */}
      <div className="relative bg-gradient-to-br from-[#92400e] to-amber overflow-hidden">
        <div className="pt-14 px-5 pb-6 relative z-10">
          <button onClick={() => router.back()} className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4">
            <ArrowLeft size={18} className="text-white" />
          </button>
          <h1 className="font-sora text-[22px] font-extrabold text-white mb-1">Make a Donation</h1>
          <p className="text-white/70 text-[13px]">{program.ngo}</p>
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative mx-5 -mt-5 z-10">
        <div className="relative h-[200px] rounded-xl3 overflow-hidden shadow-card-lg">
          <Image src={program.image} alt={program.title} fill className="object-cover" sizes="400px" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="font-sora text-[16px] font-bold text-white leading-tight">{program.title}</h2>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 text-white/80 text-[12px]"><MapPin size={11} />{program.location}</div>
              <div className="flex items-center gap-1 text-white/80 text-[12px]"><Users size={11} />{program.donors.toLocaleString('en-IN')} donors</div>
            </div>
          </div>
          {program.ngoVerified && (
            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-green text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
              <CheckCircle size={11} className="fill-green text-white" /> Verified NGO
            </div>
          )}
        </div>

        {/* Social proof */}
        {recentDonors && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute -bottom-4 left-4 bg-white shadow-card rounded-full px-3 py-1.5 flex items-center gap-2"
          >
            <div className="flex -space-x-1">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="w-5 h-5 rounded-full bg-gradient-to-br from-green to-green-mid border-2 border-white" />
              ))}
            </div>
            <span className="text-[11px] font-bold text-gray-700">{recentDonors} donated today</span>
          </motion.div>
        )}
      </div>

      {/* Progress */}
      <div className="mx-5 mt-8 bg-white rounded-xl2 p-4 shadow-card">
        <div className="flex justify-between items-end mb-2">
          <div>
            <span className="font-sora text-[20px] font-extrabold text-green">{formatCurrency(program.raised)}</span>
            <span className="text-[13px] text-gray-400 ml-1">raised of {formatCurrency(program.goal)}</span>
          </div>
          <span className="font-sora text-[20px] font-bold text-gray-700">{pct}%</span>
        </div>
        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className={`h-full rounded-full ${pct >= 75 ? 'bg-gradient-to-r from-green to-green-light' : pct >= 40 ? 'bg-gradient-to-r from-amber to-yellow-400' : 'bg-gradient-to-r from-red-400 to-orange-400'}`}
          />
        </div>
        {program.urgent && (
          <div className="flex items-center gap-2 bg-red-50 rounded-xl px-3 py-2 mt-2">
            <Zap size={14} className="text-red-500 fill-red-500" />
            <p className="text-[12px] font-semibold text-red-600">Urgent: Needs immediate support</p>
          </div>
        )}
      </div>

      {/* About */}
      <div className="mx-5 mt-4 bg-white rounded-xl2 p-4 shadow-card">
        <h3 className="font-sora text-[15px] font-bold text-gray-900 mb-2">About this Program</h3>
        <p className="text-[13px] text-gray-600 leading-relaxed">{program.fullDescription}</p>
        {program.updates?.length > 0 && (
          <button onClick={() => setShowUpdates(v => !v)} className="flex items-center gap-1 text-[13px] text-green-mid font-semibold mt-3">
            {showUpdates ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {program.updates.length} Recent Update{program.updates.length > 1 ? 's' : ''}
          </button>
        )}
        {showUpdates && (
          <div className="mt-3 flex flex-col gap-2">
            {program.updates.map((u, i) => (
              <div key={i} className="bg-green-pale/40 rounded-xl p-3 border border-green-pale">
                <p className="text-[11px] font-bold text-green mb-1">{formatDate(u.date)}</p>
                <p className="text-[13px] text-gray-700">{u.text}</p>
              </div>
            ))}
          </div>
        )}
        {program.website && (
          <a href={program.website} target="_blank" rel="noopener noreferrer"
            className="mt-3 flex items-center gap-2 text-[13px] text-green-mid font-semibold bg-green-pale/50 rounded-xl px-3 py-2.5">
            <ExternalLink size={14} /> Visit {program.ngo} →
          </a>
        )}
      </div>

      {/* Amount Selector */}
      <div className="mx-5 mt-4 bg-white rounded-xl2 p-4 shadow-card">
        <h3 className="font-sora text-[15px] font-bold text-gray-900 mb-3">Choose Amount</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {DONATION_AMOUNTS.map(a => {
            const impact = getImpactStatement(a, program);
            return (
              <button
                key={a}
                onClick={() => { setAmount(a); setCustomAmt(''); }}
                className={`px-4 py-2.5 rounded-xl border-2 font-sora text-[15px] font-bold transition-all relative ${!customAmt && amount === a ? 'bg-green border-green text-white shadow-green' : 'bg-white border-gray-200 text-gray-700'}`}
              >
                ₹{a.toLocaleString('en-IN')}
              </button>
            );
          })}
        </div>

        {/* Custom amount */}
        <div className="relative mb-3">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-[16px]">₹</span>
          <input
            type="number"
            value={customAmt}
            onChange={e => setCustomAmt(e.target.value)}
            placeholder="Enter custom amount (min ₹100)"
            className="w-full py-[13px] pl-8 pr-4 bg-gray-50 border-2 border-gray-200 rounded-xl font-sora text-[15px] font-bold text-gray-900 outline-none focus:border-green-mid transition-colors"
          />
        </div>

        {/* Impact preview */}
        <AnimatePresence>
          {finalAmount >= 100 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              {impactStatement && (
                <div className="bg-amber-pale border border-amber/30 rounded-xl px-3 py-2.5 mb-2 flex items-center gap-2">
                  <TrendingUp size={14} className="text-amber flex-shrink-0" />
                  <p className="text-[13px] font-bold text-amber-800">{impactStatement}</p>
                </div>
              )}
              <div className="flex items-center gap-2 bg-green-pale/60 rounded-xl px-3 py-2.5">
                <CheckCircle size={14} className="text-green-mid fill-green-mid flex-shrink-0" />
                <p className="text-[12px] text-green font-medium">
                  80G benefit: saves ₹{taxBenefit.toLocaleString('en-IN')} in taxes
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Recurring toggle */}
      <div className="mx-5 mt-3 bg-white rounded-xl2 p-4 shadow-card flex items-center justify-between">
        <div>
          <p className="text-[14px] font-bold text-gray-900">Make it monthly 🔁</p>
          <p className="text-[12px] text-gray-500 mt-0.5">Auto-debit every month. Cancel anytime.</p>
        </div>
        <button onClick={() => setRecurring(v => !v)}
          className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${recurring ? 'bg-green-mid' : 'bg-gray-200'}`}>
          <motion.div
            animate={{ x: recurring ? 24 : 2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="absolute top-[3px] w-[18px] h-[18px] bg-white rounded-full shadow"
          />
        </button>
      </div>

      {/* Payment Method */}
      <div className="mx-5 mt-4 bg-white rounded-xl2 p-4 shadow-card">
        <h3 className="font-sora text-[15px] font-bold text-gray-900 mb-3">Payment Method</h3>
        <div className="flex flex-col gap-2.5">
          {PAYMENT_METHODS.map(m => (
            <button key={m.id} onClick={() => setSelectedMethod(m.id)}
              className={`flex items-center gap-3.5 p-3.5 rounded-xl border-2 transition-all ${selectedMethod === m.id ? 'border-green-mid bg-green-pale/40' : 'border-gray-100 bg-gray-50'}`}>
              <div className={`w-11 h-8 ${m.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                {m.id === 'upi' && <span className="text-[11px] font-extrabold text-green-mid">UPI</span>}
                {m.id === 'rupay' && <span className="text-[10px] font-extrabold text-orange-600">RuPay</span>}
                {m.id === 'card' && <span className="text-[10px] font-extrabold text-blue-600">CARD</span>}
                {m.id === 'netbanking' && <span className="text-[10px] font-extrabold text-amber">NET</span>}
                {m.id === 'wallet' && <span className="text-[10px] font-extrabold text-purple-600">WALLET</span>}
              </div>
              <span className="flex-1 text-[14px] font-semibold text-gray-800 text-left">{m.label}</span>
              <motion.div
                animate={{ scale: selectedMethod === m.id ? 1 : 1 }}
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedMethod === m.id ? 'border-green-mid' : 'border-gray-300'}`}
              >
                {selectedMethod === m.id && <div className="w-2.5 h-2.5 bg-green-mid rounded-full" />}
              </motion.div>
            </button>
          ))}
        </div>
      </div>

      {/* Anonymous */}
      <div className="mx-5 mt-3 bg-white rounded-xl2 p-4 shadow-card flex items-center justify-between">
        <div>
          <p className="text-[14px] font-bold text-gray-900">Donate anonymously</p>
          <p className="text-[12px] text-gray-500 mt-0.5">Your name won't appear publicly</p>
        </div>
        <button onClick={() => setAnonymous(v => !v)}
          className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${anonymous ? 'bg-green-mid' : 'bg-gray-200'}`}>
          <motion.div
            animate={{ x: anonymous ? 24 : 2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="absolute top-[3px] w-[18px] h-[18px] bg-white rounded-full shadow"
          />
        </button>
      </div>

      {/* Summary & CTA */}
      <div className="mx-5 mt-4 mb-6">
        {/* Summary */}
        <div className="bg-gray-50 rounded-xl2 p-4 mb-4 border border-gray-100">
          {[
            ['Donation', `₹${finalAmount.toLocaleString('en-IN')}`, false],
            ['Tax Saving (80G)', `₹${taxBenefit.toLocaleString('en-IN')}`, true],
            ['Method', methodName, false],
            ['Type', recurring ? 'Monthly' : 'One-time', false],
          ].map(([label, val, isGreen], i) => (
            <div key={i} className={`flex justify-between items-center ${i < 3 ? 'mb-2.5' : ''}`}>
              <span className="text-[13px] text-gray-500">{label}</span>
              <span className={`text-[13px] font-bold ${isGreen ? 'text-green-mid' : 'text-gray-800'}`}>{val}</span>
            </div>
          ))}
          <div className="h-px bg-gray-200 my-3" />
          <div className="flex justify-between items-center">
            <span className="text-[14px] font-bold text-gray-900">Total Payable</span>
            <span className="font-sora text-[20px] font-extrabold text-gray-900">₹{finalAmount.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* CTA */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleDonate}
          disabled={loading || finalAmount < 100}
          className="btn-primary mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading
            ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <><Heart size={18} className="fill-white" /> Donate ₹{finalAmount.toLocaleString('en-IN')} Now</>
          }
        </motion.button>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-4">
          {[['🔒', 'SSL Secure'], ['📄', '80G Receipt'], ['✅', 'Verified NGO']].map(([icon, label]) => (
            <div key={label} className="flex items-center gap-1 text-[11px] text-gray-400 font-medium">
              <span>{icon}</span>{label}
            </div>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
