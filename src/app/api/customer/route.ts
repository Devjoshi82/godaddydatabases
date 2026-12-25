import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { queryAll, queryOne, runSql } from '@/lib/db';
import type {
  ApplicationRow,
  DemoTransactionRow,
  InvoiceRow,
  OrderRow,
  PurchasedServiceRow,
  RenewalRecordRow,
  SupportTicketRow,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const section = new URL(req.url).searchParams.get('section') || 'overview';

  if (section === 'overview') {
    const [apps, services, orders, renewals, transactions] = await Promise.all([
      queryAll<ApplicationRow>('SELECT * FROM applications WHERE user_id = ? ORDER BY id DESC', [
        user.id,
      ]),
      queryAll<PurchasedServiceRow>(
        'SELECT * FROM purchased_services WHERE user_id = ? ORDER BY id DESC',
        [user.id]
      ),
      queryAll<OrderRow>('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', [user.id]),
      queryAll<RenewalRecordRow>(
        "SELECT * FROM renewal_records WHERE user_id = ? AND next_payment_date IS NOT NULL ORDER BY next_payment_date ASC",
        [user.id]
      ),
      queryAll<DemoTransactionRow>(
        'SELECT * FROM demo_transactions WHERE user_id = ? ORDER BY id DESC LIMIT 10',
        [user.id]
      ),
    ]);

    return NextResponse.json({
      stats: {
        totalApplications: apps.length,
        activeServices: services.filter((s) => s.status === 'Active').length,
        totalOrders: orders.length,
        pendingOrders: orders.filter((o) => o.status === 'PENDING_PAYMENT').length,
      },
      upcomingRenewals: renewals.slice(0, 5),
      recentTransactions: transactions,
    });
  }

  if (section === 'apps') {
    const apps = await queryAll<ApplicationRow & { order_number?: string }>(
      `SELECT a.*, o.order_number
       FROM applications a LEFT JOIN orders o ON a.order_id = o.id
       WHERE a.user_id = ? ORDER BY a.id DESC`,
      [user.id]
    );
    return NextResponse.json({ apps });
  }

  if (section === 'services') {
    const services = await queryAll<PurchasedServiceRow>(
      'SELECT * FROM purchased_services WHERE user_id = ? ORDER BY id DESC',
      [user.id]
    );
    return NextResponse.json({ services });
  }

  if (section === 'orders') {
    const orders = await queryAll<OrderRow>(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC',
      [user.id]
    );
    const transactions = await queryAll<DemoTransactionRow>(
      'SELECT * FROM demo_transactions WHERE user_id = ? ORDER BY id DESC',
      [user.id]
    );
    return NextResponse.json({ orders, transactions });
  }

  if (section === 'invoices') {
    const invoices = await queryAll<
      InvoiceRow & { payment_method?: string; project_details_json?: string | null }
    >(
      `SELECT i.*, o.payment_method, o.project_details_json
       FROM invoices i LEFT JOIN orders o ON i.order_id = o.id
       WHERE i.user_id = ? ORDER BY i.id DESC`,
      [user.id]
    );
    return NextResponse.json({ invoices });
  }

  if (section === 'renewals') {
    const renewals = await queryAll<RenewalRecordRow>(
      'SELECT * FROM renewal_records WHERE user_id = ? ORDER BY id DESC',
      [user.id]
    );
    return NextResponse.json({ renewals });
  }

  if (section === 'support') {
    const tickets = await queryAll<SupportTicketRow>(
      'SELECT * FROM support_tickets WHERE user_id = ? ORDER BY id DESC',
      [user.id]
    );
    return NextResponse.json({ tickets });
  }

  if (section === 'profile') {
    const profile = await queryOne(
      'SELECT id, name, email, role, phone, company, address, created_at FROM users WHERE id = ?',
      [user.id]
    );
    return NextResponse.json({ profile });
  }

  return NextResponse.json({ error: 'Unknown section' }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const body = await req.json();
  if (body.action === 'create_ticket') {
    const subject = String(body.subject || '').trim();
    const category = String(body.category || 'Technical').trim();
    const message = String(body.message || '').trim();
    if (!subject || !message) {
      return NextResponse.json({ error: 'Subject and message are required.' }, { status: 400 });
    }
    const now = new Date().toISOString();
    const res = await runSql(
      `INSERT INTO support_tickets (user_id, subject, category, message, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'OPEN', ?, ?)`,
      [user.id, subject, category, message, now, now]
    );
    return NextResponse.json({ id: res.lastInsertRowid });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const body = await req.json();

  if (body.action === 'update_app_project') {
    const appId = Number(body.app_id);
    const appName = String(body.app_name || '').trim();
    const websiteUrl = String(body.website_url || '').trim();
    const projectType = String(body.project_type || 'Business Website');
    const projectStatus = String(body.project_status || 'New Project');
    const projectDescription = String(body.project_description || '');

    if (!appId || !appName) {
      return NextResponse.json({ error: 'Project name is required.' }, { status: 400 });
    }
    if (websiteUrl && !/^https?:\/\/.+/i.test(websiteUrl)) {
      return NextResponse.json(
        { error: 'Website URL must start with http:// or https://.' },
        { status: 400 }
      );
    }

    await runSql(
      `UPDATE applications
       SET app_name = ?, website_url = ?, project_type = ?, project_status = ?, project_description = ?
       WHERE id = ? AND user_id = ?`,
      [
        appName,
        websiteUrl || null,
        projectType,
        projectStatus,
        projectDescription,
        appId,
        user.id,
      ]
    );

    return NextResponse.json({ ok: true });
  }

  const name = String(body.name || user.name).trim();
  const phone = String(body.phone ?? user.phone).trim();
  const company = String(body.company ?? user.company).trim();
  const address = String(body.address ?? user.address).trim();

  if (!name) {
    return NextResponse.json({ error: 'Name cannot be empty.' }, { status: 400 });
  }

  await runSql(
    'UPDATE users SET name = ?, phone = ?, company = ?, address = ? WHERE id = ?',
    [name, phone, company, address, user.id]
  );

  return NextResponse.json({ ok: true });
}
