import { NextRequest, NextResponse } from 'next/server';
import { addNewsletter } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.toLowerCase().trim() : '';

    if (!email) {
      return NextResponse.json(
        { error: 'Email address is required.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const added = await addNewsletter(email);
    if (!added) {
      return NextResponse.json(
        { error: 'This email is already subscribed to our newsletter!' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Successfully subscribed to the newsletter.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('API Newsletter error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred while subscribing.' },
      { status: 500 }
    );
  }
}
