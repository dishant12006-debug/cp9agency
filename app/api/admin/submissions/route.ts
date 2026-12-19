import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { getAllContacts, getAllNewsletter } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [contacts, newsletter] = await Promise.all([
      getAllContacts(),
      getAllNewsletter(),
    ]);

    return NextResponse.json({
      success: true,
      contacts,
      newsletter,
    });
  } catch (error) {
    console.error('API Admin Submissions error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred while retrieving submissions.' },
      { status: 500 }
    );
  }
}
