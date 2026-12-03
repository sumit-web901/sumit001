import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const adminEmail = (process.env.ADMIN_LOGIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_LOGIN_PASSWORD || '';

    if (!adminEmail || !adminPassword) {
      return NextResponse.json(
        { error: 'Set ADMIN_LOGIN_EMAIL and ADMIN_LOGIN_PASSWORD in Vercel Environment Variables.' },
        { status: 500 }
      );
    }

    if (String(email || '').trim().toLowerCase() === adminEmail && String(password || '') === adminPassword) {
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Invalid admin email or password.' }, { status: 401 });
  } catch {
    return NextResponse.json({ error: 'Login failed.' }, { status: 400 });
  }
}
