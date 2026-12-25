import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { runSql } from '@/lib/db';

const INDICATIVE_DOMAIN_PRICES: Record<string, number> = {
  '.in': 599,
  '.com': 1199,
  '.co.in': 499,
  '.org': 1299,
  '.net': 1349,
};

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await req.json();
    const domainName = String(body.domain_name || '').trim().toLowerCase();
    const extension = String(body.extension || '.in').trim().toLowerCase();
    const customerName = String(body.customer_name || user?.name || '').trim();
    const customerEmail = String(body.customer_email || user?.email || '').trim().toLowerCase();
    const notes = String(body.notes || '').trim();

    if (!domainName || !customerName || !customerEmail) {
      return NextResponse.json(
        { error: 'Domain name, your name, and email are required.' },
        { status: 400 }
      );
    }

    const cleanDomain = domainName.replace(/\.(in|com|co\.in|org|net)$/i, '');
    const indicativePrice = INDICATIVE_DOMAIN_PRICES[extension] ?? 1199;
    const now = new Date().toISOString();

    const res = await runSql(
      `INSERT INTO domain_enquiries (
        user_id, domain_name, extension, indicative_price_inr,
        customer_name, customer_email, notes, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'NEW', ?)`,
      [
        user?.id ?? null,
        cleanDomain,
        extension,
        indicativePrice,
        customerName,
        customerEmail,
        notes,
        now,
      ]
    );

    return NextResponse.json({
      id: res.lastInsertRowid,
      fullDomain: `${cleanDomain}${extension}`,
      indicativePrice,
      message:
        'Domain enquiry submitted. Our team will verify registry availability and confirm renewal rates.',
    });
  } catch (err) {
    console.error('Domain enquiry error:', err);
    return NextResponse.json({ error: 'Unable to submit domain enquiry.' }, { status: 500 });
  }
}
