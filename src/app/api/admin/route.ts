import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  getAllServices,
  getDomainExtensions,
  getMonthlyPlans,
  getPaymentEnvironment,
  getTaxRatePercent,
} from '@/lib/catalog';
import { queryAll, runSql } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function checkAdmin() {
  const user = await getSessionUser();
  if (!user) return { error: 'UNAUTHORIZED', status: 401 as const };
  if (user.role !== 'ADMIN') return { error: 'FORBIDDEN', status: 403 as const };
  return { user };
}

export async function GET() {
  const auth = await checkAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [
    customers,
    orders,
    orderItems,
    applications,
    transactions,
    services,
    monthlyPlans,
    promos,
    renewals,
    supportTickets,
    domainEnquiries,
    taxRatePercent,
    paymentEnvironment,
    campaigns,
    domainExtensions,
  ] = await Promise.all([
    queryAll(
      'SELECT id, name, email, role, phone, company, address, is_preview_authorized, created_at FROM users ORDER BY id DESC'
    ),
    queryAll(
      `SELECT o.*, u.name as customer_name, u.email as customer_email
       FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.id DESC`
    ),
    queryAll('SELECT * FROM order_items ORDER BY id ASC'),
    queryAll(
      `SELECT a.*, u.name as customer_name, u.email as customer_email
       FROM applications a JOIN users u ON a.user_id = u.id ORDER BY a.id DESC`
    ),
    queryAll(
      `SELECT t.*, u.email as customer_email
       FROM demo_transactions t JOIN users u ON t.user_id = u.id ORDER BY t.id DESC`
    ),
    getAllServices(true),
    getMonthlyPlans(true),
    queryAll('SELECT * FROM promo_codes ORDER BY id DESC'),
    queryAll(
      `SELECT r.*, u.email as customer_email
       FROM renewal_records r JOIN users u ON r.user_id = u.id ORDER BY r.id DESC`
    ),
    queryAll(
      `SELECT s.*, u.name as customer_name, u.email as customer_email
       FROM support_tickets s JOIN users u ON s.user_id = u.id ORDER BY s.id DESC`
    ),
    queryAll('SELECT * FROM domain_enquiries ORDER BY id DESC'),
    getTaxRatePercent(),
    getPaymentEnvironment(),
    queryAll('SELECT * FROM promotional_campaigns ORDER BY id DESC'),
    getDomainExtensions(),
  ]);

  const completedOrders = orders.filter((o: Record<string, unknown>) => o.status === 'COMPLETED');
  const totalDemoRevenue = completedOrders.reduce(
    (sum: number, o: Record<string, unknown>) => sum + Number(o.total_inr || 0),
    0
  );

  return NextResponse.json({
    stats: {
      totalCustomers: customers.filter((c: Record<string, unknown>) => c.role === 'CUSTOMER').length,
      totalOrders: orders.length,
      completedOrders: completedOrders.length,
      totalApplications: applications.length,
      totalDemoRevenue,
      openTickets: supportTickets.filter((t: Record<string, unknown>) => t.status !== 'RESOLVED').length,
    },
    customers,
    orders,
    orderItems,
    applications,
    transactions,
    services,
    monthlyPlans,
    promos,
    renewals,
    supportTickets,
    domainEnquiries,
    taxRatePercent,
    paymentEnvironment,
    campaigns,
    domainExtensions,
  });
}

export async function POST(req: NextRequest) {
  const auth = await checkAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();
  const now = new Date().toISOString();

  if (body.action === 'create_service') {
    const slug = String(body.slug || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-');
    const name = String(body.name || '').trim();
    const category = String(body.category || 'Website Development').trim();
    const shortDesc = String(body.short_desc || '').trim();
    const overview = String(body.overview || shortDesc).trim();
    const whatItDoes = String(body.what_it_does || shortDesc).trim();
    const billingFrequency = String(body.billing_frequency || 'one-time');
    const basicPrice = Number(body.basic_price_inr || 1000);
    const sortOrder = Number(body.sort_order || 99);

    if (!slug || !name) {
      return NextResponse.json({ error: 'Slug and name are required.' }, { status: 400 });
    }

    const svcRes = await runSql(
      `INSERT INTO services (
        slug, name, category, short_desc, overview, what_it_does, billing_frequency,
        included_items_json, excluded_items_json, faqs_json, related_slugs_json,
        is_active, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [
        slug,
        name,
        category,
        shortDesc,
        overview,
        whatItDoes,
        billingFrequency,
        JSON.stringify(body.included_items || ['Standard service configuration']),
        JSON.stringify(body.excluded_items || ['Third-party licensing fees']),
        JSON.stringify([]),
        JSON.stringify([]),
        sortOrder,
        now,
      ]
    );

    const tiers = [
      { tier_name: 'Basic', price_inr: basicPrice, sort_order: 1 },
      { tier_name: 'Standard', price_inr: Math.round(basicPrice * 2), sort_order: 2 },
      { tier_name: 'Premium', price_inr: Math.round(basicPrice * 4), sort_order: 3 },
    ];

    for (const t of tiers) {
      await runSql(
        `INSERT INTO service_packages (service_id, tier_name, price_inr, billing_frequency, features_json, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, 1, ?)`,
        [
          svcRes.lastInsertRowid,
          t.tier_name,
          t.price_inr,
          billingFrequency,
          JSON.stringify([`${t.tier_name} ${name} allocation`]),
          t.sort_order,
        ]
      );
    }

    return NextResponse.json({ id: svcRes.lastInsertRowid });
  }

  if (body.action === 'create_package') {
    const serviceId = Number(body.service_id);
    const tierName = String(body.tier_name || '').trim();
    const priceInr = Number(body.price_inr || 0);
    const billingFrequency = String(body.billing_frequency || 'one-time');
    const features = Array.isArray(body.features)
      ? body.features
      : String(body.features || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);

    if (!serviceId || !tierName || priceInr <= 0) {
      return NextResponse.json({ error: 'Invalid package details.' }, { status: 400 });
    }

    const res = await runSql(
      `INSERT INTO service_packages (service_id, tier_name, price_inr, billing_frequency, features_json, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, 1, 10)`,
      [serviceId, tierName, priceInr, billingFrequency, JSON.stringify(features)]
    );
    return NextResponse.json({ id: res.lastInsertRowid });
  }

  if (body.action === 'create_promo') {
    const code = String(body.code || '').trim().toUpperCase();
    const discountPercent = Number(body.discount_percent || 0);
    const description = String(body.description || '').trim();
    if (!code || discountPercent <= 0 || discountPercent > 90) {
      return NextResponse.json({ error: 'Valid code and discount (1–90%) required.' }, { status: 400 });
    }
    const res = await runSql(
      'INSERT INTO promo_codes (code, discount_percent, description, is_active, created_at) VALUES (?, ?, ?, 1, ?)',
      [code, discountPercent, description, now]
    );
    return NextResponse.json({ id: res.lastInsertRowid });
  }

  if (body.action === 'create_campaign') {
    const res = await runSql(
      `INSERT INTO promotional_campaigns (
        name, headline, description, cta_text, cta_href, badge_text,
        start_date, expiry_date, discount_percent, eligible_scope, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ALL', 1, ?)`,
      [
        String(body.name || 'Promotional Campaign'),
        String(body.headline || 'SPECIAL OFFER'),
        String(body.description || ''),
        String(body.cta_text || 'Explore offers →'),
        String(body.cta_href || '/services'),
        String(body.badge_text || 'LIMITED OFFER'),
        String(body.start_date || now),
        String(body.expiry_date || now),
        Number(body.discount_percent || 0),
        now,
      ]
    );
    return NextResponse.json({ id: res.lastInsertRowid });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const auth = await checkAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json();

  if (body.action === 'update_service') {
    await runSql(
      `UPDATE services SET name = ?, category = ?, short_desc = ?, billing_frequency = ?, sort_order = ?, is_active = ? WHERE id = ?`,
      [
        String(body.name),
        String(body.category || 'Domain & Hosting'),
        String(body.short_desc),
        String(body.billing_frequency),
        Number(body.sort_order ?? 0),
        body.is_active ? 1 : 0,
        Number(body.id),
      ]
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_package') {
    const features = Array.isArray(body.features)
      ? body.features
      : String(body.features || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
    const orig = body.original_price_inr ? Number(body.original_price_inr) : null;
    const sale = body.sale_price_inr ? Number(body.sale_price_inr) : null;
    await runSql(
      `UPDATE service_packages SET tier_name = ?, price_inr = ?, original_price_inr = ?, sale_price_inr = ?, billing_frequency = ?, features_json = ?, is_active = ? WHERE id = ?`,
      [
        String(body.tier_name),
        Number(body.price_inr),
        orig,
        sale,
        String(body.billing_frequency),
        JSON.stringify(features),
        body.is_active ? 1 : 0,
        Number(body.id),
      ]
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_monthly_plan') {
    const features = Array.isArray(body.features)
      ? body.features
      : String(body.features || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
    const orig = body.original_price_inr ? Number(body.original_price_inr) : null;
    const sale = body.sale_price_inr ? Number(body.sale_price_inr) : null;
    await runSql(
      `UPDATE monthly_plans SET name = ?, price_inr = ?, original_price_inr = ?, sale_price_inr = ?, description = ?, features_json = ?, is_active = ? WHERE id = ?`,
      [
        String(body.name),
        Number(body.price_inr),
        orig,
        sale,
        String(body.description),
        JSON.stringify(features),
        body.is_active ? 1 : 0,
        Number(body.id),
      ]
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_campaign') {
    await runSql(
      `UPDATE promotional_campaigns
       SET name = ?, headline = ?, description = ?, badge_text = ?,
           start_date = ?, expiry_date = ?, is_active = ?
       WHERE id = ?`,
      [
        String(body.name),
        String(body.headline),
        String(body.description),
        String(body.badge_text || 'LIMITED OFFER'),
        String(body.start_date),
        String(body.expiry_date),
        body.is_active ? 1 : 0,
        Number(body.id),
      ]
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_promo') {
    await runSql('UPDATE promo_codes SET is_active = ? WHERE id = ?', [
      body.is_active ? 1 : 0,
      Number(body.id),
    ]);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_application') {
    await runSql(
      `UPDATE applications SET app_status = ?, website_url = ?, domain_status = ?, hosting_status = ?, database_status = ?, ssl_status = ? WHERE id = ?`,
      [
        String(body.app_status),
        body.website_url ? String(body.website_url).trim() : null,
        String(body.domain_status),
        String(body.hosting_status),
        String(body.database_status),
        String(body.ssl_status),
        Number(body.id),
      ]
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_renewal') {
    await runSql('UPDATE renewal_records SET status = ?, renewal_amount_inr = ? WHERE id = ?', [
      String(body.status),
      Number(body.renewal_amount_inr),
      Number(body.id),
    ]);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_support') {
    await runSql(
      'UPDATE support_tickets SET status = ?, admin_reply = ?, updated_at = ? WHERE id = ?',
      [
        String(body.status),
        String(body.admin_reply || ''),
        new Date().toISOString(),
        Number(body.id),
      ]
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_tax') {
    const rate = Math.max(0, Math.min(50, Number(body.tax_rate_percent || 0)));
    await runSql(
      "INSERT INTO app_settings (key, value) VALUES ('tax_rate_percent', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      [String(rate)]
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_payment_environment') {
    const env = body.payment_environment === 'LIVE' ? 'LIVE' : 'PREVIEW';
    await runSql(
      "INSERT INTO app_settings (key, value) VALUES ('payment_environment', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      [env]
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'toggle_preview_access') {
    await runSql('UPDATE users SET is_preview_authorized = ? WHERE id = ?', [
      body.is_preview_authorized ? 1 : 0,
      Number(body.id),
    ]);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'update_domain_extensions') {
    const extensions = Array.isArray(body.domain_extensions) ? body.domain_extensions : [];
    await runSql(
      "INSERT INTO app_settings (key, value) VALUES ('domain_extensions_json', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      [JSON.stringify(extensions)]
    );
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const auth = await checkAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');
  const id = Number(searchParams.get('id'));

  if (!id) {
    return NextResponse.json({ error: 'ID required' }, { status: 400 });
  }

  if (type === 'service') {
    await runSql('DELETE FROM services WHERE id = ?', [id]);
  } else if (type === 'package') {
    await runSql('DELETE FROM service_packages WHERE id = ?', [id]);
  } else if (type === 'promo') {
    await runSql('DELETE FROM promo_codes WHERE id = ?', [id]);
  }

  return NextResponse.json({ ok: true });
}
