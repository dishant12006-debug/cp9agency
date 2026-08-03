import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = readDb();
    // Return sorted submissions (newest first)
    const contactsSorted = [...db.contacts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const newsletterSorted = [...db.newsletter].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({
      success: true,
      contacts: contactsSorted,
      newsletter: newsletterSorted,
    });
  } catch (error) {
    console.error('API Admin Submissions error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred while retrieving submissions.' },
      { status: 500 }
    );
  }
}
