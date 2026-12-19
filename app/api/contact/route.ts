import { NextRequest, NextResponse } from 'next/server';
import { addContact } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.toLowerCase().trim() : '';
    const service = typeof body?.service === 'string' ? body.service.trim() : '';
    const budget = typeof body?.budget === 'string' ? body.budget.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!name || !email || !service || !budget || !message) {
      return NextResponse.json(
        { error: 'All fields (name, email, service, budget, message) are required.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const savedSubmission = await addContact({
      name,
      email,
      service,
      budget,
      message,
    });

    return NextResponse.json(
      { success: true, submission: savedSubmission },
      { status: 201 }
    );
  } catch (error) {
    console.error('API Contact submission error:', error);
    return NextResponse.json(
      { error: 'Internal server error occurred while saving submission.' },
      { status: 500 }
    );
  }
}
