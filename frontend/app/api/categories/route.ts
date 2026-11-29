import { connection, NextResponse } from 'next/server';
import { API_URL } from '../../lib/apiUrl';

export async function GET() {
  // Proxy to the backend on every request instead of prerendering at build time.
  await connection();
  try {
    const response = await fetch(`${API_URL}/categories`);
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}
