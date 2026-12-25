import { NextRequest, NextResponse } from 'next/server';
import { queryOne } from '@/lib/db';
import type { PromoCodeRow } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || '').trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ error: 'Enter a promo code.' }, { status: 400 });
    }

    const promo = await queryOne<PromoCodeRow>(
      'SELECT * FROM promo_codes WHERE UPPER(code) = ? AND is_active = 1',
      [code]
    );
    if (!promo) {
      return NextResponse.json({ error: 'Promo code is invalid or inactive.' }, { status: 404 });
    }

    return NextResponse.json({
      code: promo.code,
      discount_percent: promo.discount_percent,
      description: promo.description,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to validate promo code.' }, { status: 500 });
  }
}
