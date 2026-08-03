import { NextRequest, NextResponse } from 'next/server';
import { addContact } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, service, budget, message } = body;

    // Simple validation
    if (!name || !email || !service || !budget || !message) {
      return NextResponse.json(
        { error: 'All fields (name, email, service, budget, message) are required.' },
        { status: 400 }
      );
    }

    if (!email.includes('@')) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const savedSubmission = addContact({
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
