import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSessionUser } from '@/lib/auth';
import {
  getActiveCampaign,
  getEffectivePackagePrice,
  getPaymentEnvironment,
  getTaxRatePercent,
} from '@/lib/catalog';
import { calculateCoreBundleDiscount } from '@/lib/pricing-utils';
import { queryOne, runSql } from '@/lib/db';
import type {
  MonthlyPlanRow,
  PromoCodeRow,
  ServicePackageRow,
  ServiceRow,
} from '@/lib/types';

interface CheckoutItemInput {
  item_type: 'service' | 'monthly_plan';
  service_id?: number | null;
  package_id?: number | null;
  monthly_plan_id?: number | null;
}

const VALID_METHODS = ['Card payment', 'UPI payment', 'Cryptocurrency payment'];

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Please log in or create an account before completing checkout.' },
        { status: 401 }
      );
    }

    const paymentEnvironment = await getPaymentEnvironment();
    if (paymentEnvironment === 'LIVE') {
      return NextResponse.json(
        {
          error:
            'Live payment gateway is not configured. Configure a verified gateway or switch to Preview Mode in Admin.',
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const itemsInput: CheckoutItemInput[] = Array.isArray(body.items) ? body.items : [];
    const promoCodeInput = String(body.promoCode || '').trim().toUpperCase();
    const paymentMethod = String(body.paymentMethod || '').trim();
    const paymentMeta = body.paymentMeta || {};
    const projectDetails = body.projectDetails || null;

    if (itemsInput.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }

    if (!projectDetails || !String(projectDetails.project_name || '').trim()) {
      return NextResponse.json(
        { error: 'Please enter a Project / Website Name before completing checkout.' },
        { status: 400 }
      );
    }

    const rawUrl = String(projectDetails.website_url || '').trim();
    if (rawUrl && !/^https?:\/\/.+/i.test(rawUrl)) {
      return NextResponse.json(
        { error: 'Website URL must start with http:// or https:// (or leave blank).' },
        { status: 400 }
      );
    }

    if (!VALID_METHODS.includes(paymentMethod)) {
      return NextResponse.json({ error: 'Select a valid payment method.' }, { status: 400 });
    }

    // Resolve authoritative prices from DB
    const resolvedItems: {
      item_type: 'service' | 'monthly_plan';
      item_name: string;
      package_name: string;
      service_slug: string | null;
      unit_price_inr: number;
      billing_frequency: string;
    }[] = [];

    const activeCampaign = Boolean(await getActiveCampaign());

    for (const entry of itemsInput) {
      if (entry.item_type === 'monthly_plan' && entry.monthly_plan_id) {
        const plan = await queryOne<MonthlyPlanRow>(
          'SELECT * FROM monthly_plans WHERE id = ? AND is_active = 1',
          [Number(entry.monthly_plan_id)]
        );
        if (!plan) continue;
        const pricing = getEffectivePackagePrice(plan, activeCampaign);
        resolvedItems.push({
          item_type: 'monthly_plan',
          item_name: `${plan.name} Monthly Plan`,
          package_name: 'Monthly Subscription',
          service_slug: plan.slug,
          unit_price_inr: pricing.effectivePrice,
          billing_frequency: 'monthly',
        });
      } else if (entry.service_id && entry.package_id) {
        const svc = await queryOne<ServiceRow>(
          'SELECT * FROM services WHERE id = ? AND is_active = 1',
          [Number(entry.service_id)]
        );
        const pkg = await queryOne<ServicePackageRow>(
          'SELECT * FROM service_packages WHERE id = ? AND service_id = ? AND is_active = 1',
          [Number(entry.package_id), Number(entry.service_id)]
        );
        if (!svc || !pkg) continue;
        const pricing = getEffectivePackagePrice(pkg, activeCampaign);
        resolvedItems.push({
          item_type: 'service',
          item_name: svc.name,
          package_name: pkg.tier_name,
          service_slug: svc.slug,
          unit_price_inr: pricing.effectivePrice,
          billing_frequency: pkg.billing_frequency,
        });
      }
    }

    if (resolvedItems.length === 0) {
      return NextResponse.json({ error: 'No valid services found in checkout.' }, { status: 400 });
    }

    const subtotalInr = resolvedItems.reduce((sum, item) => sum + item.unit_price_inr, 0);
    const bundleDiscountInr = calculateCoreBundleDiscount(
      resolvedItems.map((r) => ({
        service_slug: r.service_slug,
        package_name: r.package_name,
        price_inr: r.unit_price_inr,
      }))
    );

    let promoDiscountInr = 0;
    let appliedPromo: string | null = null;
    if (promoCodeInput) {
      const promo = await queryOne<PromoCodeRow>(
        'SELECT * FROM promo_codes WHERE UPPER(code) = ? AND is_active = 1',
        [promoCodeInput]
      );
      if (promo) {
        promoDiscountInr = Math.round(
          ((subtotalInr - bundleDiscountInr) * promo.discount_percent) / 100
        );
        appliedPromo = promo.code;
      }
    }

    const discountInr = bundleDiscountInr + promoDiscountInr;

    const taxRatePercent = await getTaxRatePercent();
    const taxableAmount = Math.max(0, subtotalInr - discountInr);
    const taxInr = Math.round((taxableAmount * taxRatePercent) / 100);
    const totalInr = taxableAmount + taxInr;

    const now = new Date().toISOString();
    const orderNumber = `GD-${Date.now().toString().slice(-6)}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;

    const orderRes = await runSql(
      `INSERT INTO orders (
        order_number, user_id, status, subtotal_inr, discount_inr,
        tax_inr, tax_rate_percent, total_inr, promo_code, payment_method, project_details_json, created_at
      ) VALUES (?, ?, 'PENDING_PAYMENT', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderNumber,
        user.id,
        subtotalInr,
        discountInr,
        taxInr,
        taxRatePercent,
        totalInr,
        appliedPromo,
        paymentMethod,
        JSON.stringify(projectDetails),
        now,
      ]
    );

    const orderId = orderRes.lastInsertRowid;

    for (const item of resolvedItems) {
      await runSql(
        `INSERT INTO order_items (
          order_id, item_type, item_name, package_name, service_slug,
          unit_price_inr, billing_frequency, quantity
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          orderId,
          item.item_type,
          item.item_name,
          item.package_name,
          item.service_slug,
          item.unit_price_inr,
          item.billing_frequency,
        ]
      );
    }

    // Store strictly non-sensitive masked metadata; never store CVV or private keys
    let maskedDetails = 'Internal Preview';
    if (paymentMethod === 'Card payment') {
      const last4 = String(paymentMeta.cardNumber || '4242').replace(/\D/g, '').slice(-4) || '4242';
      maskedDetails = `Card ending ${last4}`;
    } else if (paymentMethod === 'UPI payment') {
      maskedDetails = `UPI: ${String(paymentMeta.upiId || 'name@upi').slice(0, 40)}`;
    } else if (paymentMethod === 'Cryptocurrency payment') {
      maskedDetails = `${String(paymentMeta.currency || 'USDC')} (${String(
        paymentMeta.network || 'Polygon'
      )})`;
    }

    const txRef = `TX-${Date.now().toString().slice(-6)}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    await runSql(
      `INSERT INTO demo_transactions (
        tx_ref, order_id, user_id, payment_method, payment_details_masked,
        amount_inr, status, started_at, completed_at, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, 'PROCESSING', ?, NULL, 1)`,
      [txRef, orderId, user.id, paymentMethod, maskedDetails, totalInr, now]
    );

    return NextResponse.json({ txRef, orderNumber, totalInr });
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: 'Unable to initiate payment.' }, { status: 500 });
  }
}
