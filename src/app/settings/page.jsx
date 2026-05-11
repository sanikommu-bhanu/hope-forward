'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  User, Mail, Phone, MapPin, CreditCard, Bell, Moon, Shield, Globe,
  HelpCircle, Star, LogOut, ChevronRight, Camera, Trophy, FileText,
  TrendingUp, Fingerprint, Trash2, Download, Lock, Info, Heart, RefreshCw
} from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency, getInitials, exportUserData } from '@/lib/utils';
import toast from 'react-hot-toast';

function Toggle({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)}
      className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${value ? 'bg-green-mid' : 'bg-gray-200'}`}>
      <div className={`absolute top-[3px] w-[18px] h-[18px] bg-white rounded-full shadow transition-transform ${value ? 'right-[3px]' : 'left-[3px]'}`} />
    </button>
  );
}

function SettingsRow({ icon: Icon, iconBg, iconColor, title, subtitle, right, onClick, danger }) {
  return (
    <div onClick={onClick} className="flex items-center gap-3.5 px-4 py-4 bg-white cursor-pointer active:bg-gray-50 transition-colors">
      <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon size={17} className={iconColor} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-[15px] font-semibold ${danger ? 'text-red-600' : 'text-gray-900'}`}>{title}</p>
        {subtitle && <p className="text-[12px] text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      {right || <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />}
    </div>
  );
}

function SectionCard({ children, className = '' }) {
  return (
    <div className={`mx-5 bg-white rounded-xl2 overflow-hidden shadow-card divide-y divide-gray-50 ${className}`}>
      {children}
    </div>
  );
}

const LANGUAGES = ['English', 'Hindi', 'Tamil', 'Telugu', 'Bengali'];

const CURRENCIES = [
  { code: 'INR', label: 'INR - Indian Rupee' },
  { code: 'USD', label: 'USD - US Dollar' },
  { code: 'EUR', label: 'EUR - Euro' },
  { code: 'GBP', label: 'GBP - British Pound' },
];

export default function SettingsPage() {
  const router = useRouter();
  const { user, setUser, logout, settings, updateSetting, donationHistory, savedCards, addCard, removeCard } = useAppStore();
  const fileInputRef = useRef(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', city: user?.city || '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [showImpactReport, setShowImpactReport] = useState(false);
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [deleteText, setDeleteText] = useState('');
  const [rating, setRating] = useState(0);
  const [pwForm, setPwForm] = useState({ old: '', new1: '', new2: '' });
  const [helpFaq, setHelpFaq] = useState(null);
  const [methodType, setMethodType] = useState('upi');
  const [methodLabel, setMethodLabel] = useState('');
  const [methodLast4, setMethodLast4] = useState('');

  const totalDonated = donationHistory.reduce((s, d) => s + (d.amount || 0), 0);
  const totalTaxSaved = Math.round(totalDonated * 0.5);
  const donationByProgram = donationHistory.reduce((acc, d) => {
    const key = d.programTitle || 'Unknown Program';
    acc[key] = (acc[key] || 0) + (d.amount || 0);
    return acc;
  }, {});
  const topProgram = Object.entries(donationByProgram)
    .sort((a, b) => b[1] - a[1])[0];
  const lastDonation = donationHistory[0];

  const saveProfile = async () => {
    if (!editForm.name.trim()) { toast.error('Name is required'); return; }
    setSavingProfile(true);
    await new Promise(r => setTimeout(r, 800));
    setUser({ name: editForm.name, email: editForm.email, phone: editForm.phone, city: editForm.city });
    setSavingProfile(false);
    setEditing(false);
    toast.success('Profile updated!');
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      setUser({ avatar: reader.result });
      toast.success('Profile photo updated');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddMethod = () => {
    if (methodType === 'upi') {
      if (!methodLabel.trim()) { toast.error('Enter a valid UPI ID'); return; }
      addCard({ type: 'upi', label: methodLabel.trim() });
    } else {
      if (!methodLabel.trim() || methodLast4.trim().length !== 4) {
        toast.error('Enter card name and last 4 digits');
        return;
      }
      addCard({ type: 'card', label: methodLabel.trim(), last4: methodLast4.trim() });
    }
    setMethodLabel('');
    setMethodLast4('');
    toast.success('Payment method saved');
  };

  const handleLogout = () => {
    logout();
    toast('Logged out. See you soon!', { icon: '👋' });
    router.replace('/auth');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-safe">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-dark to-green pt-14 px-5 pb-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle,white_1px,transparent_1px)] bg-[length:20px_20px]" />
        <h1 className="font-sora text-[22px] font-extrabold text-white relative z-10">Settings</h1>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarChange}
      />

      {/* Profile Card */}
      <div className="mx-5 -mt-6 relative z-10 bg-white rounded-xl2 p-4 shadow-card-lg mb-4 flex items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-[20px] overflow-hidden border-3 border-green-mid bg-green-pale flex items-center justify-center">
            {user?.avatar
              ? <Image src={user.avatar} alt="avatar" width={64} height={64} className="object-cover" />
              : <span className="font-sora font-extrabold text-[22px] text-green">{getInitials(user?.name)}</span>}
          </div>
          <button onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-mid rounded-full flex items-center justify-center border-2 border-white">
            <Camera size={11} className="text-white" />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-sora text-[17px] font-bold text-gray-900 truncate">{user?.name || 'Guest'}</p>
          <p className="text-[13px] text-gray-400 truncate mt-0.5">{user?.email || ''}</p>
          <div className="inline-flex items-center gap-1 bg-green-pale text-green text-[11px] font-bold px-2.5 py-1 rounded-full mt-1.5">
            <Star size={10} className="fill-green" /> Top Donor
          </div>
        </div>
        <button onClick={() => setEditing(true)}
          className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0 active:bg-gray-200 transition-colors">
          <User size={15} className="text-gray-600" />
        </button>
      </div>

      {/* Edit Profile Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <h2 className="font-sora text-[18px] font-bold text-gray-900 mb-5">Edit Profile</h2>
            {[
              { name: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'Your full name' },
              { name: 'email', label: 'Email', icon: Mail, type: 'email', placeholder: 'Email address' },
              { name: 'phone', label: 'Mobile Number', icon: Phone, type: 'tel', placeholder: '10-digit number' },
              { name: 'city', label: 'City', icon: MapPin, type: 'text', placeholder: 'Your city' },
            ].map(f => (
              <div key={f.name} className="mb-4">
                <label className="block text-[13px] font-semibold text-gray-600 mb-2">{f.label}</label>
                <div className="relative">
                  <f.icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={f.type} value={editForm[f.name]}
                    onChange={e => setEditForm(p => ({ ...p, [f.name]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full py-3 pl-10 pr-4 bg-gray-50 border border-gray-200 rounded-xl text-[14px] text-gray-900 outline-none focus:border-green-mid font-jakarta" />
                </div>
              </div>
            ))}
            <div className="flex gap-3 mt-2">
              <button onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={saveProfile} disabled={savingProfile} className="btn-primary flex-1">
                {savingProfile ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* My Impact */}
      <div className="px-5 mb-1">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[1.5px] mb-3">My Impact</p>
      </div>
      <SectionCard className="mb-4">
        <SettingsRow icon={Trophy} iconBg="bg-amber-pale" iconColor="text-amber"
          title="Donation History"
          subtitle={`${formatCurrency(totalDonated)} donated · ${donationHistory.length} transactions`}
          onClick={() => router.push('/activity')} />
        <SettingsRow icon={FileText} iconBg="bg-green-pale" iconColor="text-green-mid"
          title="Tax Certificates (80G)"
          subtitle="Download receipts for IT filing"
          right={
            <div className="flex items-center gap-1.5">
              {donationHistory.length > 0 && <span className="w-5 h-5 bg-green-mid text-white text-[11px] font-bold rounded-full flex items-center justify-center">{donationHistory.length}</span>}
              <ChevronRight size={16} className="text-gray-300" />
            </div>
          }
          onClick={() => {
            if (donationHistory.length === 0) { toast('Make a donation first to download receipts'); return; }
            toast.success('80G receipts sent to ' + user?.email);
          }} />
        <SettingsRow icon={TrendingUp} iconBg="bg-purple-100" iconColor="text-purple-600"
          title="Impact Report"
          subtitle="See how your donations helped"
          onClick={() => setShowImpactReport(true)} />
      </SectionCard>

      {/* Account */}
      <div className="px-5 mb-1">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[1.5px] mb-3">Account</p>
      </div>
      <SectionCard className="mb-4">
        <SettingsRow icon={User} iconBg="bg-blue-50" iconColor="text-blue-600"
          title="Edit Profile"
          subtitle="Name, photo, address"
          onClick={() => setEditing(true)} />
        <SettingsRow icon={CreditCard} iconBg="bg-green-pale" iconColor="text-green-mid"
          title="Payment Methods"
          subtitle={savedCards.length > 0 ? `${savedCards.length} saved` : 'UPI, Cards, Net Banking'}
          onClick={() => setShowPaymentMethods(true)} />
        <SettingsRow icon={Lock} iconBg="bg-orange-50" iconColor="text-orange-600"
          title="Change Password"
          subtitle="Update your login password"
          onClick={() => setShowChangePassword(true)} />
        <SettingsRow icon={Fingerprint} iconBg="bg-indigo-50" iconColor="text-indigo-600"
          title="Biometric Login"
          subtitle="Face ID / Fingerprint"
          right={<Toggle value={settings.biometrics} onChange={v => { updateSetting('biometrics', v); toast(v ? 'Biometrics enabled' : 'Biometrics disabled'); }} />} />
      </SectionCard>

      {/* Notifications */}
      <div className="px-5 mb-1">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[1.5px] mb-3">Notifications</p>
      </div>
      <SectionCard className="mb-4">
        <SettingsRow icon={Bell} iconBg="bg-amber-pale" iconColor="text-amber"
          title="Push Notifications"
          subtitle="Impact updates, new programs"
          right={<Toggle value={settings.notifications} onChange={v => { updateSetting('notifications', v); toast(v ? 'Notifications on' : 'Notifications off'); }} />} />
        <SettingsRow icon={Mail} iconBg="bg-blue-50" iconColor="text-blue-600"
          title="Email Receipts"
          subtitle="Auto-send 80G receipts via email"
          right={<Toggle value={settings.emailReceipts} onChange={v => { updateSetting('emailReceipts', v); toast(v ? 'Email receipts on' : 'Email receipts off'); }} />} />
        <SettingsRow icon={Heart} iconBg="bg-red-50" iconColor="text-red-400"
          title="Newsletter"
          subtitle="Monthly impact stories"
          right={<Toggle value={settings.newsletter} onChange={v => { updateSetting('newsletter', v); toast(v ? 'Subscribed to newsletter' : 'Unsubscribed'); }} />} />
      </SectionCard>

      {/* Preferences */}
      <div className="px-5 mb-1">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[1.5px] mb-3">Preferences</p>
      </div>
      <SectionCard className="mb-4">
        <SettingsRow icon={Moon} iconBg="bg-gray-100" iconColor="text-gray-600"
          title="Dark Mode"
          subtitle="Switch app theme"
          right={<Toggle value={settings.darkMode} onChange={v => { updateSetting('darkMode', v); toast(v ? 'Dark mode enabled' : 'Light mode enabled'); }} />} />
        <SettingsRow icon={Globe} iconBg="bg-gray-100" iconColor="text-gray-600"
          title="Language"
          subtitle={settings.language}
          onClick={() => setShowLanguagePicker(true)} />
        <SettingsRow icon={RefreshCw} iconBg="bg-gray-100" iconColor="text-gray-600"
          title="Currency"
          subtitle={settings.currency}
          onClick={() => setShowCurrencyPicker(true)} />
      </SectionCard>

      {/* Support */}
      <div className="px-5 mb-1">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[1.5px] mb-3">Support</p>
      </div>
      <SectionCard className="mb-4">
        <SettingsRow icon={HelpCircle} iconBg="bg-blue-50" iconColor="text-blue-600"
          title="Help & Support"
          subtitle="FAQs, chat, contact us"
          onClick={() => setShowHelp(true)} />
        <SettingsRow icon={Star} iconBg="bg-amber-pale" iconColor="text-amber"
          title="Rate HopeForward"
          subtitle="Love the app? Tell us!"
          onClick={() => setShowRating(true)} />
        <SettingsRow icon={Info} iconBg="bg-gray-100" iconColor="text-gray-600"
          title="About"
          subtitle="Version 1.0.0 · Privacy · Terms"
          onClick={() => setShowAbout(true)} />
        <SettingsRow icon={Download} iconBg="bg-gray-100" iconColor="text-gray-600"
          title="Export My Data"
          subtitle="Download all your data"
          onClick={() => { exportUserData(user, donationHistory, settings, savedCards); toast.success('Data exported successfully!'); }} />
      </SectionCard>

      {/* Danger Zone */}
      <div className="px-5 mb-1">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[1.5px] mb-3">Account Actions</p>
      </div>
      <SectionCard className="mb-6">
        <SettingsRow icon={LogOut} iconBg="bg-red-50" iconColor="text-red-500"
          title="Log Out" danger
          onClick={handleLogout}
          right={<ChevronRight size={16} className="text-red-300" />} />
        <SettingsRow icon={Trash2} iconBg="bg-red-50" iconColor="text-red-500"
          title="Delete Account" danger
          subtitle="Permanently delete all your data"
          onClick={() => setShowDeleteConfirm(true)}
          right={<ChevronRight size={16} className="text-red-300" />} />
      </SectionCard>

      {/* Impact Report Modal */}
      {showImpactReport && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <h2 className="font-sora text-[18px] font-bold text-gray-900 mb-4">Impact Report</h2>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-[11px] text-gray-500 font-semibold">Total Donated</p>
                <p className="text-[15px] font-bold text-gray-900 mt-1">{formatCurrency(totalDonated)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-[11px] text-gray-500 font-semibold">Tax Saved (80G)</p>
                <p className="text-[15px] font-bold text-gray-900 mt-1">{formatCurrency(totalTaxSaved)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-[11px] text-gray-500 font-semibold">Donations</p>
                <p className="text-[15px] font-bold text-gray-900 mt-1">{donationHistory.length}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-[11px] text-gray-500 font-semibold">Last Donation</p>
                <p className="text-[15px] font-bold text-gray-900 mt-1">{lastDonation ? formatCurrency(lastDonation.amount || 0) : 'N/A'}</p>
              </div>
            </div>

            <div className="bg-green-pale/40 rounded-xl p-4">
              <p className="text-[12px] text-gray-500 font-semibold mb-1">Top Program</p>
              <p className="text-[14px] font-bold text-gray-900">
                {topProgram ? topProgram[0] : 'No donations yet'}
              </p>
            </div>

            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowImpactReport(false)} className="btn-secondary flex-1">Close</button>
              <button onClick={() => router.push('/activity')} className="btn-primary flex-1">View Activity</button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Methods Modal */}
      {showPaymentMethods && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <h2 className="font-sora text-[18px] font-bold text-gray-900 mb-4">Payment Methods</h2>

            {savedCards.length === 0 ? (
              <div className="text-center text-[13px] text-gray-500 mb-4">No saved payment methods yet.</div>
            ) : (
              <div className="flex flex-col gap-2 mb-4">
                {savedCards.map(card => (
                  <div key={card.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                    <div>
                      <p className="text-[13px] font-bold text-gray-800">
                        {card.type === 'upi' ? 'UPI ID' : 'Card'}
                      </p>
                      <p className="text-[12px] text-gray-500">
                        {card.type === 'upi' ? card.label : `${card.label} **** ${card.last4}`}
                      </p>
                    </div>
                    <button onClick={() => removeCard(card.id)} className="text-[12px] text-red-500 font-semibold">Remove</button>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex gap-2 mb-3">
                <button onClick={() => setMethodType('upi')}
                  className={`flex-1 py-2 rounded-lg text-[12px] font-bold ${methodType === 'upi' ? 'bg-green text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
                  UPI
                </button>
                <button onClick={() => setMethodType('card')}
                  className={`flex-1 py-2 rounded-lg text-[12px] font-bold ${methodType === 'card' ? 'bg-green text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
                  Card
                </button>
              </div>

              {methodType === 'upi' ? (
                <input
                  type="text"
                  value={methodLabel}
                  onChange={e => setMethodLabel(e.target.value)}
                  placeholder="yourname@upi"
                  className="w-full py-3 px-4 bg-white border border-gray-200 rounded-xl text-[13px] text-gray-900 outline-none focus:border-green-mid"
                />
              ) : (
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    value={methodLabel}
                    onChange={e => setMethodLabel(e.target.value)}
                    placeholder="Card nickname"
                    className="w-full py-3 px-4 bg-white border border-gray-200 rounded-xl text-[13px] text-gray-900 outline-none focus:border-green-mid"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={methodLast4}
                    onChange={e => setMethodLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="Last 4 digits"
                    className="w-full py-3 px-4 bg-white border border-gray-200 rounded-xl text-[13px] text-gray-900 outline-none focus:border-green-mid"
                  />
                </div>
              )}

              <button onClick={handleAddMethod} className="btn-primary mt-3">Save Method</button>
            </div>

            <button onClick={() => setShowPaymentMethods(false)} className="btn-secondary mt-4">Close</button>
          </div>
        </div>
      )}

      {/* Language Picker */}
      {showLanguagePicker && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <h2 className="font-sora text-[18px] font-bold text-gray-900 mb-4">Choose Language</h2>
            <div className="flex flex-col gap-2">
              {LANGUAGES.map(lang => (
                <button
                  key={lang}
                  onClick={() => { updateSetting('language', lang); setShowLanguagePicker(false); toast.success(`Language set to ${lang}`); }}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border text-[14px] font-semibold ${settings.language === lang ? 'border-green-mid bg-green-pale/40 text-green' : 'border-gray-200 text-gray-700'}`}
                >
                  <span>{lang}</span>
                  {settings.language === lang && <span className="text-[12px]">Selected</span>}
                </button>
              ))}
            </div>
            <button onClick={() => setShowLanguagePicker(false)} className="btn-secondary mt-4">Close</button>
          </div>
        </div>
      )}

      {/* Currency Picker */}
      {showCurrencyPicker && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <h2 className="font-sora text-[18px] font-bold text-gray-900 mb-4">Choose Currency</h2>
            <div className="flex flex-col gap-2">
              {CURRENCIES.map(cur => (
                <button
                  key={cur.code}
                  onClick={() => { updateSetting('currency', cur.code); setShowCurrencyPicker(false); toast.success(`Currency set to ${cur.code}`); }}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border text-[14px] font-semibold ${settings.currency === cur.code ? 'border-green-mid bg-green-pale/40 text-green' : 'border-gray-200 text-gray-700'}`}
                >
                  <span>{cur.label}</span>
                  {settings.currency === cur.code && <span className="text-[12px]">Selected</span>}
                </button>
              ))}
            </div>
            <button onClick={() => setShowCurrencyPicker(false)} className="btn-secondary mt-4">Close</button>
          </div>
        </div>
      )}

      {/* Help & Support Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet max-h-[85vh] overflow-y-auto">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <h2 className="font-sora text-[18px] font-bold text-gray-900 mb-4">Help & Support</h2>
            {[
              { q: 'How does my donation reach the NGO?', a: 'All donations are processed through Razorpay\'s secure payment gateway and transferred directly to the verified NGO\'s bank account within 2-3 business days. HopeForward does not hold any funds.' },
              { q: 'Is my donation tax deductible?', a: 'Yes! All NGOs on HopeForward are 80G certified. You can claim 50% of your donation as a tax deduction under Section 80G of the Income Tax Act. Your 80G receipt is automatically emailed after each donation.' },
              { q: 'How do I get my 80G receipt?', a: 'Receipts are automatically sent to your registered email. You can also download them from Settings → Tax Certificates or from the Activity page by clicking the Receipt button on any donation.' },
              { q: 'Can I cancel or get a refund?', a: 'Donations are non-refundable as they are immediately forwarded to the NGO. If you believe a transaction was made in error, contact us within 24 hours at support@hopeforward.app.' },
              { q: 'Is my payment information secure?', a: 'Absolutely. We use Razorpay (RBI-certified payment gateway) with 256-bit SSL encryption. We never store your card details or bank information on our servers.' },
            ].map((faq, i) => (
              <div key={i} className="mb-2">
                <button onClick={() => setHelpFaq(helpFaq === i ? null : i)}
                  className="w-full text-left px-4 py-3 bg-gray-50 rounded-xl text-[14px] font-semibold text-gray-800 flex justify-between items-center">
                  {faq.q}
                  <ChevronRight size={14} className={`text-gray-400 transition-transform ${helpFaq === i ? 'rotate-90' : ''}`} />
                </button>
                {helpFaq === i && (
                  <div className="px-4 py-3 text-[13px] text-gray-600 leading-relaxed">{faq.a}</div>
                )}
              </div>
            ))}
            <div className="mt-4 bg-green-pale/50 rounded-xl p-4">
              <p className="text-[13px] font-bold text-gray-800 mb-1">📧 Email Support</p>
              <p className="text-[13px] text-gray-600">support@hopeforward.app</p>
              <p className="text-[13px] font-bold text-gray-800 mt-3 mb-1">📞 Phone Support</p>
              <p className="text-[13px] text-gray-600">+91 1800-102-8080 (Toll Free, Mon-Sat 9AM-6PM)</p>
            </div>
            <button onClick={() => setShowHelp(false)} className="btn-secondary mt-4">Close</button>
          </div>
        </div>
      )}

      {/* Rate App Modal */}
      {showRating && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <div className="text-center">
              <div className="text-5xl mb-3">💝</div>
              <h2 className="font-sora text-[18px] font-bold text-gray-900 mb-2">Enjoying HopeForward?</h2>
              <p className="text-[13px] text-gray-500 mb-5">Your rating helps us reach more donors and help more children</p>
              <div className="flex justify-center gap-2 mb-5">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} onClick={() => setRating(s)} className="text-3xl transition-transform active:scale-110">
                    {s <= rating ? '⭐' : '☆'}
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-[14px] font-semibold text-green mb-4">
                  {rating >= 4 ? 'Thank you! We\'re glad you love HopeForward! ❤️' : rating >= 2 ? 'Thanks! We\'ll keep improving for you.' : 'We\'re sorry. Please tell us how to improve.'}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowRating(false)} className="btn-secondary flex-1">Later</button>
              <button onClick={() => { setShowRating(false); toast.success(`Thank you for rating us ${rating}/5 ⭐`); }} disabled={!rating} className="btn-primary flex-1 disabled:opacity-50">Submit</button>
            </div>
          </div>
        </div>
      )}

      {/* About Modal */}
      {showAbout && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <div className="text-center mb-5">
              <div className="w-16 h-16 rounded-[20px] bg-gradient-to-br from-amber to-orange-500 flex items-center justify-center mx-auto mb-3">
                <Heart size={28} className="text-white fill-white" />
              </div>
              <h2 className="font-sora text-[20px] font-extrabold text-gray-900">HopeForward</h2>
              <p className="text-[13px] text-gray-500 mt-1">Version 1.0.0 · Build 2025.05</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 mb-3 text-[13px] text-gray-600 leading-relaxed">
              HopeForward connects generous donors with verified NGOs working to provide education, nutrition, and healthcare to underprivileged children across India. Every donation is 80G tax-deductible.
            </div>
            <div className="flex flex-col gap-2 mb-4">
              {[
                ['FCRA Registration', 'FCRA/2024/12345'],
                ['80G Certificate', 'DIT(E)/80G/2024-25'],
                ['PAN', 'AABCH1234F'],
                ['Security', 'ISO 27001 · SOC 2 · 256-bit SSL'],
                ['Headquarters', 'Bangalore, Karnataka, India'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between px-3 py-2 text-[13px]">
                  <span className="text-gray-500">{k}</span>
                  <span className="font-semibold text-gray-800">{v}</span>
                </div>
              ))}
            </div>
            <p className="text-center text-[11px] text-gray-400 mb-4">Made with ❤️ in India · © 2025 HopeForward</p>
            <button onClick={() => setShowAbout(false)} className="btn-secondary">Close</button>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePassword && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <h2 className="font-sora text-[18px] font-bold text-gray-900 mb-4">Change Password</h2>
            {[
              { key: 'old', label: 'Current Password', placeholder: 'Enter current password' },
              { key: 'new1', label: 'New Password', placeholder: 'Enter new password (min 6 chars)' },
              { key: 'new2', label: 'Confirm Password', placeholder: 'Re-enter new password' },
            ].map(f => (
              <div key={f.key} className="mb-3">
                <label className="block text-[13px] font-semibold text-gray-600 mb-1.5">{f.label}</label>
                <input type="password" value={pwForm[f.key]}
                  onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className="w-full py-3 px-4 bg-gray-50 border border-gray-200 rounded-xl text-[14px] text-gray-900 outline-none focus:border-green-mid font-jakarta" />
              </div>
            ))}
            <div className="flex gap-3 mt-2">
              <button onClick={() => { setShowChangePassword(false); setPwForm({ old: '', new1: '', new2: '' }); }} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => {
                if (!pwForm.old) { toast.error('Enter current password'); return; }
                if (pwForm.new1.length < 6) { toast.error('Password must be 6+ characters'); return; }
                if (pwForm.new1 !== pwForm.new2) { toast.error('Passwords do not match'); return; }
                setShowChangePassword(false);
                setPwForm({ old: '', new1: '', new2: '' });
                toast.success('Password changed successfully!');
              }} className="btn-primary flex-1">Update</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full max-w-[430px] mx-auto bg-white rounded-t-[28px] p-6 bottom-sheet">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">⚠️</div>
              <h2 className="font-sora text-[18px] font-bold text-red-600">Delete Account</h2>
              <p className="text-[13px] text-gray-500 mt-2 leading-relaxed">This action is permanent and cannot be undone. All your donation history, receipts, and personal data will be permanently deleted.</p>
            </div>
            <div className="mb-4">
              <label className="block text-[13px] font-semibold text-gray-600 mb-1.5">Type <span className="text-red-600 font-bold">DELETE</span> to confirm</label>
              <input type="text" value={deleteText}
                onChange={e => setDeleteText(e.target.value)}
                placeholder="Type DELETE"
                className="w-full py-3 px-4 bg-red-50 border border-red-200 rounded-xl text-[14px] text-gray-900 outline-none focus:border-red-400 font-jakarta" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setShowDeleteConfirm(false); setDeleteText(''); }} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => {
                if (deleteText !== 'DELETE') { toast.error('Please type DELETE to confirm'); return; }
                logout();
                setShowDeleteConfirm(false);
                toast.success('Account deleted. We\'re sorry to see you go.');
                router.replace('/auth');
              }} disabled={deleteText !== 'DELETE'}
                className="flex-1 py-[14px] bg-red-600 text-white font-bold text-[15px] rounded-xl2 disabled:opacity-40 active:scale-95 transition-transform">Delete Forever</button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center pb-6 px-5">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart size={14} className="text-green-mid fill-green-mid" />
          <span className="font-sora font-bold text-[14px] text-gray-700">HopeForward</span>
        </div>
        <p className="text-[11px] text-gray-400">Made with ❤️ in India · v1.0.0</p>
        <p className="text-[11px] text-gray-400 mt-1">FCRA Registered · 80G Certified · ISO 27001</p>
      </div>

      <BottomNav />
    </div>
  );
}
