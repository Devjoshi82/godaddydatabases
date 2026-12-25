import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { queryOne, runSql } from '@/lib/db';
import { setSessionCookie } from '@/lib/auth';
import type { UserRow } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const company = String(body.company || '').trim();
    const phone = String(body.phone || '').trim();

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: 'Name, valid email, and a password of at least 6 characters are required.' },
        { status: 400 }
      );
    }

    const existing = await queryOne<UserRow>('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const hash = await bcrypt.hash(password, 10);
    const now = new Date().toISOString();
    const res = await runSql(
      `INSERT INTO users (name, email, password_hash, role, phone, company, address, created_at)
       VALUES (?, ?, ?, 'CUSTOMER', ?, ?, '', ?)`,
      [name, email, hash, phone, company, now]
    );

    await setSessionCookie({
      userId: res.lastInsertRowid,
      email,
      role: 'CUSTOMER',
      name,
    });

    return NextResponse.json({
      user: { id: res.lastInsertRowid, name, email, role: 'CUSTOMER', company, phone },
    });
  } catch (err) {
    console.error('Signup error:', err);
    return NextResponse.json({ error: 'Unable to create account.' }, { status: 500 });
  }
}
