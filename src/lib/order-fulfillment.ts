import { calculateNextPaymentDate } from './catalog';
import { queryAll, queryOne, runSql } from './db';
import type {
  DemoTransactionRow,
  OrderItemRow,
  OrderRow,
  UserRow,
} from './types';

export async function finalizeDemoTransaction(txRef: string): Promise<DemoTransactionRow | null> {
  const tx = await queryOne<DemoTransactionRow>(
    'SELECT * FROM demo_transactions WHERE tx_ref = ?',
    [txRef]
  );
  if (!tx) return null;

  if (tx.status === 'SUCCESS') {
    return tx;
  }

  const now = new Date().toISOString();

  await runSql(
    "UPDATE demo_transactions SET status = 'SUCCESS', completed_at = ? WHERE id = ?",
    [now, tx.id]
  );

  await runSql("UPDATE orders SET status = 'COMPLETED' WHERE id = ?", [tx.order_id]);

  const order = await queryOne<OrderRow>('SELECT * FROM orders WHERE id = ?', [tx.order_id]);
  const user = await queryOne<UserRow>('SELECT * FROM users WHERE id = ?', [tx.user_id]);
  const items = await queryAll<OrderItemRow>('SELECT * FROM order_items WHERE order_id = ?', [
    tx.order_id,
  ]);

  if (!order || !user) return null;

  // 1. Purchased Services, Subscriptions, and Renewal Records
  let earliestRecurringDate: string | null = null;
  const selectedPackagesSummary: string[] = [];

  for (const item of items) {
    const nextDate = calculateNextPaymentDate(now, item.billing_frequency);
    if (nextDate && (!earliestRecurringDate || nextDate < earliestRecurringDate)) {
      earliestRecurringDate = nextDate;
    }

    selectedPackagesSummary.push(`${item.item_name} (${item.package_name})`);

    const psRes = await runSql(
      `INSERT INTO purchased_services (
        user_id, order_id, service_name, package_name, purchase_date,
        amount_inr, billing_frequency, status, renewal_amount_inr, next_payment_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Active', ?, ?)`,
      [
        user.id,
        order.id,
        item.item_name,
        item.package_name,
        now,
        item.unit_price_inr * item.quantity,
        item.billing_frequency,
        item.billing_frequency === 'one-time' ? 0 : item.unit_price_inr * item.quantity,
        nextDate,
      ]
    );

    if (item.billing_frequency !== 'one-time' && nextDate) {
      await runSql(
        `INSERT INTO subscriptions (
          user_id, order_id, plan_or_service_name, package_name,
          amount_inr, billing_frequency, status, started_at, next_billing_date
        ) VALUES (?, ?, ?, ?, ?, ?, 'Active', ?, ?)`,
        [
          user.id,
          order.id,
          item.item_name,
          item.package_name,
          item.unit_price_inr * item.quantity,
          item.billing_frequency,
          now,
          nextDate,
        ]
      );
    }

    await runSql(
      `INSERT INTO renewal_records (
        user_id, purchased_service_id, service_name, package_name,
        billing_frequency, renewal_amount_inr, activation_date, next_payment_date, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        psRes.lastInsertRowid,
        item.item_name,
        item.package_name,
        item.billing_frequency,
        item.billing_frequency === 'one-time' ? 0 : item.unit_price_inr * item.quantity,
        now,
        nextDate,
        item.billing_frequency === 'one-time' ? 'No recurring payment' : 'Scheduled',
      ]
    );
  }

  // 2. Create Application record summarizing website-related infrastructure
  const hasDomain = items.some(
    (i) => i.service_slug === 'domain-registration' || i.item_type === 'monthly_plan'
  );
  const hasHosting = items.some(
    (i) => i.service_slug === 'web-hosting' || i.item_type === 'monthly_plan'
  );
  const hasDb = items.some(
    (i) =>
      i.service_slug === 'database-hosting' ||
      (i.item_type === 'monthly_plan' && i.item_name !== 'Starter')
  );
  const hasSsl = items.some(
    (i) => i.service_slug === 'ssl-security' || i.item_type === 'monthly_plan'
  );

  let projectDetails: {
    project_id?: number | null;
    project_name?: string;
    website_url?: string;
    project_type?: string;
    project_status?: string;
    project_description?: string;
    service_requirements?: Record<string, string>;
  } = {};
  if (order.project_details_json) {
    try {
      projectDetails = JSON.parse(order.project_details_json);
    } catch {
      projectDetails = {};
    }
  }

  let projectId = projectDetails.project_id ?? null;
  const appName =
    projectDetails.project_name?.trim() ||
    `${user.company || user.name.split(' ')[0]} Infrastructure (${order.order_number})`;
  const websiteUrl = projectDetails.website_url?.trim() || null;
  const projectType = projectDetails.project_type || 'Business Website';
  const projectStatus = projectDetails.project_status || 'New Project';
  const projectDescription = projectDetails.project_description || '';
  const serviceReqsJson = JSON.stringify(projectDetails.service_requirements || {});

  if (!projectId) {
    const pRes = await runSql(
      `INSERT INTO customer_projects (
        user_id, project_name, website_url, project_type, project_status,
        project_description, service_requirements_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        appName,
        websiteUrl || '',
        projectType,
        projectStatus,
        projectDescription,
        serviceReqsJson,
        now,
        now,
      ]
    );
    projectId = pRes.lastInsertRowid;
  }

  await runSql(
    `INSERT INTO applications (
      user_id, order_id, project_id, app_name, website_url, project_type,
      project_status, project_description, service_requirements_json, purchase_date,
      selected_packages_json, domain_status, hosting_status, database_status,
      ssl_status, app_status, next_payment_date, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Awaiting Deployment', ?, ?)`,
    [
      user.id,
      order.id,
      projectId,
      appName,
      websiteUrl,
      projectType,
      projectStatus,
      projectDescription,
      serviceReqsJson,
      now,
      JSON.stringify(selectedPackagesSummary),
      hasDomain ? 'Provisioning' : 'Not Purchased',
      hasHosting ? 'Provisioning' : 'Not Purchased',
      hasDb ? 'Provisioning' : 'Not Purchased',
      hasSsl ? 'Pending Certificate' : 'Not Purchased',
      earliestRecurringDate,
      now,
    ]
  );

  // 3. Create consolidated Invoice
  const invoiceNumber = `INV-DEMO-${order.id.toString().padStart(5, '0')}`;
  await runSql(
    `INSERT INTO invoices (
      invoice_number, order_id, user_id, customer_name, customer_email,
      customer_company, customer_address, purchase_date, items_json,
      subtotal_inr, discount_inr, tax_inr, total_inr, tx_ref, watermark_text, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DEMO — NOT A REAL PAYMENT.', ?)`,
    [
      invoiceNumber,
      order.id,
      user.id,
      user.name,
      user.email,
      user.company,
      user.address,
      now,
      JSON.stringify(items),
      order.subtotal_inr,
      order.discount_inr,
      order.tax_inr,
      order.total_inr,
      tx.tx_ref,
      now,
    ]
  );

  // 4. Clear user's cart
  const cart = await queryOne<{ id: number }>('SELECT id FROM carts WHERE user_id = ?', [
    user.id,
  ]);
  if (cart) {
    await runSql('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
    await runSql('UPDATE carts SET project_details_json = NULL WHERE id = ?', [cart.id]);
  }

  return queryOne<DemoTransactionRow>('SELECT * FROM demo_transactions WHERE id = ?', [tx.id]);
}
