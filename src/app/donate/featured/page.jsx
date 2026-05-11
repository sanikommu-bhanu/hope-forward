'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DonateFeaturedPage() {
  const router = useRouter();
  useEffect(() => { router.replace('/donate/p001'); }, []);
  return null;
}
