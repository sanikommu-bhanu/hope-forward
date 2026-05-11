'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Eye, EyeOff, User, Mail, Lock, Phone, ArrowLeft, Heart, Shield, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import toast from 'react-hot-toast';

const BG_IMAGE = 'https://images.unsplash.com/photo-1497486751825-1233686d5d80?w=800&q=80';
const ACCOUNTS_KEY = 'hopeforward-accounts';
const MALE_AVATAR = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80';
const FEMALE_AVATAR = 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80';
const NEUTRAL_AVATAR = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80';

const normalizeEmail = (email) => (email || '').trim().toLowerCase();

const getDefaultAvatar = (gender) => {
  if (gender === 'male') return MALE_AVATAR;
  if (gender === 'female') return FEMALE_AVATAR;
  return NEUTRAL_AVATAR;
};

const loadAccounts = () => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const saveAccounts = (accounts) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
};

const Field = ({
  name,
  label,
  type = 'text',
  inputMode = 'text',
  icon: Icon,
  placeholder,
  autoComplete,
  right,
  value,
  error,
  onChange,
  autoCapitalize,
  autoCorrect,
}) => {
  const cap = autoCapitalize ?? (type === 'email' ? 'none' : 'sentences');
  const correct = autoCorrect ?? (type === 'email' || type === 'password' ? 'off' : 'on');

  return (
    <div className="mb-4">
      <label className="block text-[13px] font-semibold text-gray-600 mb-2">{label}</label>
      <div className="relative">
        <Icon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          id={name} name={name} type={type} inputMode={inputMode}
          value={value ?? ''} autoComplete={autoComplete} placeholder={placeholder}
          autoCapitalize={cap} autoCorrect={correct}
          onChange={e => onChange?.(e.currentTarget.value)}
          className={`w-full py-[14px] pl-11 pr-11 bg-gray-50 border ${error ? 'border-red-400 bg-red-50' : 'border-gray-200'} rounded-xl font-jakarta text-[15px] text-gray-900 outline-none focus:border-green-mid focus:bg-white transition-colors placeholder:text-gray-400`}
        />
        {right && <div className="absolute right-4 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
      {error && <p className="text-red-500 text-[12px] mt-1.5 font-medium">{error}</p>}
    </div>
  );
};

const SelectField = ({ name, label, icon: Icon, value, error, onChange, options }) => (
  <div className="mb-4">
    <label className="block text-[13px] font-semibold text-gray-600 mb-2">{label}</label>
    <div className="relative">
      <Icon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
      <select
        id={name} name={name} value={value ?? ''}
        onChange={e => onChange?.(e.currentTarget.value)}
        className={`w-full py-[14px] pl-11 pr-11 bg-gray-50 border ${error ? 'border-red-400 bg-red-50' : 'border-gray-200'} rounded-xl font-jakarta text-[15px] text-gray-900 outline-none focus:border-green-mid focus:bg-white transition-colors`}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>{opt.label}</option>
        ))}
      </select>
    </div>
    {error && <p className="text-red-500 text-[12px] mt-1.5 font-medium">{error}</p>}
  </div>
);

export default function AuthPage() {
  const router = useRouter();
  const { setUser } = useAppStore();
  const [tab, setTab] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', gender: '' });
  const [errors, setErrors] = useState({});

  const handleFieldChange = (name, value) => {
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (tab === 'signup' && !form.name.trim()) e.name = 'Name is required';
    if (tab === 'signup' && !form.gender) e.gender = 'Select a gender';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    if (tab === 'signup' && form.password.length < 6) e.password = 'Password must be 6+ characters';
    if (tab === 'signup' && form.phone && !form.phone.match(/^[6-9]\d{9}$/)) e.phone = 'Enter valid 10-digit mobile';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const toUser = (account) => ({
    name: account.name,
    email: account.email,
    phone: account.phone || '',
    gender: account.gender || '',
    avatar: account.avatar || getDefaultAvatar(account.gender),
    joinedAt: account.joinedAt || new Date().toISOString(),
    isLoggedIn: true,
  });

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));

    const email = normalizeEmail(form.email);
    const accounts = loadAccounts();

    if (tab === 'signup') {
      if (accounts.some(a => normalizeEmail(a.email) === email)) {
        setLoading(false);
        toast.error('Account already exists. Please sign in.');
        return;
      }

      const account = {
        name: form.name.trim(),
        email,
        phone: form.phone.trim(),
        gender: form.gender,
        avatar: getDefaultAvatar(form.gender),
        password: form.password,
        joinedAt: new Date().toISOString(),
      };

      saveAccounts([...accounts, account]);
      setUser(toUser(account));
      toast.success('Welcome to HopeForward! 🎉');
      setLoading(false);
      router.replace('/home');
      return;
    }

    const account = accounts.find(a => normalizeEmail(a.email) === email);
    if (!account || account.password !== form.password) {
      setLoading(false);
      toast.error('Invalid email or password');
      return;
    }

    setUser(toUser(account));
    toast.success('Welcome back! 🎉');
    setLoading(false);
    router.replace('/home');
  };

  const handleSocial = () => {
    toast.error('Social sign-in is disabled. Please use email and password.');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Image header */}
      <div className="relative pt-14 px-6 pb-8 overflow-hidden">
        <div className="absolute inset-0">
          <Image src={BG_IMAGE} alt="auth bg" fill className="object-cover" sizes="430px" />
          <div className="absolute inset-0 bg-gradient-to-b from-green-dark/90 via-green/85 to-green-dark/95" />
        </div>
        <div className="relative z-10">
          <button onClick={() => router.back()} className="w-10 h-10 glass rounded-xl flex items-center justify-center mb-5">
            <ArrowLeft size={18} className="text-white" />
          </button>

          {/* Logo */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-amber to-orange-500 rounded-[12px] flex items-center justify-center">
              <Heart size={20} className="text-white fill-white" />
            </div>
            <span className="font-sora text-[20px] font-bold text-white">HopeForward</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="font-sora text-[26px] font-extrabold text-white mb-1.5">
                {tab === 'login' ? 'Welcome back 👋' : 'Create account ✨'}
              </h1>
              <p className="text-white/60 text-[13px]">
                {tab === 'login' ? 'Continue your impact journey' : 'Join 200,000+ changemakers today'}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex mx-5 mt-6 bg-gray-100 rounded-[14px] p-1">
        {['login', 'signup'].map(t => (
          <motion.button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-[11px] text-[14px] font-bold rounded-[11px] transition-all relative ${tab === t ? 'bg-white text-green shadow-card' : 'text-gray-400'}`}
          >
            {t === 'login' ? 'Login' : 'Sign Up'}
          </motion.button>
        ))}
      </div>

      <div className="px-5 pt-6 flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, x: tab === 'signup' ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {tab === 'signup' && (
              <Field
                name="name" label="Full Name" icon={User} placeholder="Your full name" autoComplete="name"
                value={form.name} error={errors.name}
                onChange={value => handleFieldChange('name', value)}
              />
            )}
            {tab === 'signup' && (
              <SelectField
                name="gender" label="Gender" icon={Shield}
                value={form.gender} error={errors.gender}
                onChange={value => handleFieldChange('gender', value)}
                options={[
                  { value: '', label: 'Select gender', disabled: true },
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                ]}
              />
            )}
            <Field
              name="email" label="Email Address" type="email" inputMode="email" icon={Mail} placeholder="you@email.com" autoComplete="email"
              value={form.email} error={errors.email}
              onChange={value => handleFieldChange('email', value)}
            />
            {tab === 'signup' && (
              <Field
                name="phone" label="Mobile Number (optional)" inputMode="tel" icon={Phone} placeholder="10-digit mobile" autoComplete="tel"
                value={form.phone} error={errors.phone}
                onChange={value => handleFieldChange('phone', value)}
              />
            )}
            <Field
              name="password" label="Password" type={showPass ? 'text' : 'password'} icon={Lock}
              placeholder="Enter your password" autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              value={form.password} error={errors.password}
              onChange={value => handleFieldChange('password', value)}
              right={
                <button type="button" onClick={() => setShowPass(p => !p)}>
                  {showPass ? <EyeOff size={16} className="text-gray-400" /> : <Eye size={16} className="text-gray-400" />}
                </button>
              }
            />
          </motion.div>
        </AnimatePresence>

        {tab === 'login' && (
          <div className="text-right text-[13px] text-green-mid font-semibold -mt-1 mb-5 cursor-pointer"
            onClick={() => toast('Password reset link will be sent to your email')}>
            Forgot password?
          </div>
        )}

        {tab === 'signup' && (
          <div className="flex items-start gap-2.5 mb-5 p-3.5 bg-green-pale/50 rounded-xl border border-green-pale">
            <CheckCircle size={16} className="text-green-mid flex-shrink-0 mt-0.5" />
            <p className="text-[12px] text-gray-600 leading-relaxed">
              By signing up, you agree to our <span className="text-green-mid font-semibold">Terms</span> and <span className="text-green-mid font-semibold">Privacy Policy</span>. 80G receipts emailed automatically.
            </p>
          </div>
        )}

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={loading}
          className="btn-primary mb-4 disabled:opacity-60"
        >
          {loading
            ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : tab === 'login' ? '→ Sign In' : '→ Create Account'
          }
        </motion.button>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-[12px] text-gray-400 font-medium">or continue with</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Social */}
        <div className="flex gap-3 mb-6">
          <motion.button whileTap={{ scale: 0.96 }} onClick={() => handleSocial('google')} disabled={loading}
            className="flex-1 py-[13px] bg-white border border-gray-200 rounded-xl flex items-center justify-center gap-2 text-[13px] font-semibold text-gray-700 active:bg-gray-50 shadow-sm">
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" className="w-5 h-5" />
            Google
          </motion.button>
          <motion.button whileTap={{ scale: 0.96 }} onClick={() => handleSocial('facebook')} disabled={loading}
            className="flex-1 py-[13px] bg-white border border-gray-200 rounded-xl flex items-center justify-center gap-2 text-[13px] font-semibold text-gray-700 active:bg-gray-50 shadow-sm">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Facebook_Logo_%282019%29.png/600px-Facebook_Logo_%282019%29.png" alt="FB" className="w-5 h-5" />
            Facebook
          </motion.button>
        </div>

        {/* Trust */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[['🔒', 'SSL Secure'], ['📄', '80G Valid'], ['❤️', '2L+ Donors']].map(([icon, label]) => (
            <div key={label} className="flex items-center gap-1 text-[11px] text-gray-400">{icon} {label}</div>
          ))}
        </div>

        <p className="text-center text-[13px] text-gray-400 pb-8">
          {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => setTab(tab === 'login' ? 'signup' : 'login')} className="text-green-mid font-bold">
            {tab === 'login' ? 'Sign up free' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
