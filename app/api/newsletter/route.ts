import { NextRequest, NextResponse } from 'next/server';
import { addNewsletter } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    // Simple validation
    if (!email) {
      return NextResponse.json(
        { error: 'Email address is required.' },
        { status: 400 }
      );
    }

    if (!email.includes('@')) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const added = addNewsletter(email);
    if (!added) {
      return NextResponse.json(
        { error: 'This email is already subscribed to our newsletter!' },
        { status: 400 }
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
