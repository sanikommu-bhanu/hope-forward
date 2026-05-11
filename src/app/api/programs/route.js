import { NextResponse } from 'next/server';
import { searchPrograms } from '@/data/programs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'all';
  const urgent = searchParams.get('urgent');
  const featured = searchParams.get('featured');

  let results = searchPrograms(query, category);
  if (urgent === 'true') results = results.filter(p => p.urgent);
  if (featured === 'true') results = results.filter(p => p.featured);

  return NextResponse.json({ success: true, programs: results, total: results.length });
}
