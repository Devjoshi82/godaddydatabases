import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { queryOne, runSql } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body.token || '').trim();
    const password = String(body.password || '');

    if (!token || password.length < 6) {
      return NextResponse.json(
        { error: 'Valid reset token and password (minimum 6 characters) are required.' },
        { status: 400 }
      );
    }

    const record = await queryOne<{
      id: number;
      user_id: number;
      expires_at: string;
      used: number;
    }>('SELECT * FROM password_resets WHERE token = ?', [token]);

    if (!record || record.used === 1 || new Date(record.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { error: 'Reset token is invalid or has expired.' },
        { status: 400 }
      );
    }

    const hash = await bcrypt.hash(password, 10);
    await runSql('UPDATE users SET password_hash = ? WHERE id = ?', [hash, record.user_id]);
    await runSql('UPDATE password_resets SET used = 1 WHERE id = ?', [record.id]);

    return NextResponse.json({ message: 'Password updated. You may now log in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return NextResponse.json({ error: 'Unable to reset password.' }, { status: 500 });
  }
}
