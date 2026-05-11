'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const DEFAULT_USER = {
  name: '',
  email: '',
  phone: '',
  gender: '',
  city: '',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
  isLoggedIn: false,
  joinedAt: null,
};

const DEFAULT_SETTINGS = {
  notifications: true,
  emailReceipts: true,
  darkMode: false,
  language: 'English',
  biometrics: false,
  newsletter: true,
  autoReceipt: true,
  currency: 'INR',
};

export const useAppStore = create(
  persist(
    (set, get) => ({
      // ── Auth
      user: DEFAULT_USER,
      setUser: (data) => set({ user: { ...get().user, ...data } }),
      logout: () => set({ user: DEFAULT_USER }),

      // ── Donations history
      donationHistory: [],
      addDonation: (donation) => set(s => ({
        donationHistory: [{ ...donation, id: `txn_${Date.now()}`, date: new Date().toISOString() }, ...s.donationHistory],
      })),

      // ── Saved programs
      savedPrograms: [],
      toggleSave: (programId) => set(s => ({
        savedPrograms: s.savedPrograms.includes(programId)
          ? s.savedPrograms.filter(id => id !== programId)
          : [...s.savedPrograms, programId],
      })),

      // ── Settings
      settings: DEFAULT_SETTINGS,
      updateSetting: (key, value) => set(s => ({ settings: { ...s.settings, [key]: value } })),

      // ── Payment methods saved
      savedCards: [],
      addCard: (card) => set(s => ({ savedCards: [...s.savedCards, { ...card, id: `card_${Date.now()}` }] })),
      removeCard: (cardId) => set(s => ({ savedCards: s.savedCards.filter(c => c.id !== cardId) })),

      // ── Current donation in progress
      pendingDonation: null,
      setPendingDonation: (data) => set({ pendingDonation: data }),
      clearPendingDonation: () => set({ pendingDonation: null }),

      // ── Total donated (computed)
      totalDonated: () => get().donationHistory.reduce((sum, d) => sum + (d.amount || 0), 0),
      donationCount: () => get().donationHistory.length,
    }),
    {
      name: 'hopeforward-store',
      storage: createJSONStorage(() => (typeof window !== 'undefined' ? localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} })),
    }
  )
);
