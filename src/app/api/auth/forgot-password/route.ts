import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { queryOne, runSql } from '@/lib/db';
import type { UserRow } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }

    const user = await queryOne<UserRow>('SELECT id FROM users WHERE email = ?', [email]);
    let demoResetToken: string | null = null;

    if (user) {
      const token = crypto.randomBytes(24).toString('hex');
      const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString();
      await runSql(
        'INSERT INTO password_resets (user_id, token, expires_at, used) VALUES (?, ?, ?, 0)',
        [user.id, token, expiresAt]
      );
      // In a local demo environment without an external SMTP relay, return the demo reset link.
      demoResetToken = token;
    }

    return NextResponse.json({
      message:
        'If an account exists for that email, a password reset link has been generated.',
      demoResetToken,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Unable to process request.' }, { status: 500 });
  }
}
