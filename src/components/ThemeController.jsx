'use client';
import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function ThemeController() {
  const darkMode = useAppStore(s => s.settings.darkMode);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', !!darkMode);
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
  }, [darkMode]);

  return null;
}
