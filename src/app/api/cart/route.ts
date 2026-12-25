import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getActiveCampaign, getEffectivePackagePrice } from '@/lib/catalog';
import { queryAll, queryOne, runSql } from '@/lib/db';
import type {
  CartItemExpanded,
  MonthlyPlanRow,
  ServicePackageRow,
  ServiceRow,
} from '@/lib/types';

async function getOrCreateCartId(userId: number): Promise<number> {
  const existing = await queryOne<{ id: number }>('SELECT id FROM carts WHERE user_id = ?', [
    userId,
  ]);
  if (existing) return existing.id;
  const now = new Date().toISOString();
  const res = await runSql('INSERT INTO carts (user_id, updated_at) VALUES (?, ?)', [userId, now]);
  return res.lastInsertRowid;
}

async function expandCartItems(cartId: number): Promise<CartItemExpanded[]> {
  const activeCampaign = Boolean(await getActiveCampaign());
  const rows = await queryAll<{
    id: number;
    item_type: 'service' | 'monthly_plan';
    service_id: number | null;
    package_id: number | null;
    monthly_plan_id: number | null;
    quantity: number;
  }>('SELECT * FROM cart_items WHERE cart_id = ? ORDER BY id ASC', [cartId]);

  const result: CartItemExpanded[] = [];

  for (const row of rows) {
    if (row.item_type === 'service' && row.service_id && row.package_id) {
      const svc = await queryOne<ServiceRow>('SELECT * FROM services WHERE id = ?', [
        row.service_id,
      ]);
      const pkg = await queryOne<ServicePackageRow>(
        'SELECT * FROM service_packages WHERE id = ?',
        [row.package_id]
      );
      if (!svc || !pkg) continue;

      const allPkgs = await queryAll<ServicePackageRow>(
        'SELECT id, tier_name, price_inr, original_price_inr, sale_price_inr, billing_frequency FROM service_packages WHERE service_id = ? AND is_active = 1 ORDER BY sort_order ASC',
        [svc.id]
      );

      const pricing = getEffectivePackagePrice(pkg, activeCampaign);

      result.push({
        id: row.id,
        item_type: 'service',
        service_id: svc.id,
        package_id: pkg.id,
        monthly_plan_id: null,
        service_slug: svc.slug,
        name: svc.name,
        package_name: pkg.tier_name,
        price_inr: pricing.effectivePrice,
        original_price_inr: pricing.originalPrice,
        billing_frequency: pkg.billing_frequency,
        quantity: row.quantity,
        available_packages: allPkgs.map((p) => {
          const ep = getEffectivePackagePrice(p, activeCampaign);
          return {
            id: p.id,
            tier_name: p.tier_name,
            price_inr: ep.effectivePrice,
            original_price_inr: ep.originalPrice,
            billing_frequency: p.billing_frequency,
          };
        }),
      });
    } else if (row.item_type === 'monthly_plan' && row.monthly_plan_id) {
      const plan = await queryOne<MonthlyPlanRow>('SELECT * FROM monthly_plans WHERE id = ?', [
        row.monthly_plan_id,
      ]);
      if (!plan) continue;
      const pricing = getEffectivePackagePrice(plan, activeCampaign);
      result.push({
        id: row.id,
        item_type: 'monthly_plan',
        service_id: null,
        package_id: null,
        monthly_plan_id: plan.id,
        service_slug: plan.slug,
        name: `${plan.name} Monthly Plan`,
        package_name: 'Monthly Subscription',
        price_inr: pricing.effectivePrice,
        original_price_inr: pricing.originalPrice,
        billing_frequency: 'monthly',
        quantity: row.quantity,
      });
    }
  }

  return result;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({
      items: [],
      projectDetails: null,
      savedProjects: [],
      authenticated: false,
    });
  }
  const cartId = await getOrCreateCartId(user.id);
  const items = await expandCartItems(cartId);
  const cartRow = await queryOne<{ project_details_json: string | null }>(
    'SELECT project_details_json FROM carts WHERE id = ?',
    [cartId]
  );
  let projectDetails = null;
  if (cartRow?.project_details_json) {
    try {
      projectDetails = JSON.parse(cartRow.project_details_json);
    } catch {
      projectDetails = null;
    }
  }
  const savedProjects = await queryAll(
    'SELECT * FROM customer_projects WHERE user_id = ? ORDER BY updated_at DESC',
    [user.id]
  );
  return NextResponse.json({ items, projectDetails, savedProjects, authenticated: true });
}

export async function PUT(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }
  const body = await req.json();
  const projectDetails = body.projectDetails;
  const saveToAccount = Boolean(body.saveToAccount);
  const cartId = await getOrCreateCartId(user.id);
  const now = new Date().toISOString();

  let savedProjectId = projectDetails?.project_id || null;

  if (saveToAccount && projectDetails?.project_name?.trim()) {
    if (savedProjectId) {
      await runSql(
        `UPDATE customer_projects
         SET project_name = ?, website_url = ?, project_type = ?, project_status = ?,
             project_description = ?, service_requirements_json = ?, updated_at = ?
         WHERE id = ? AND user_id = ?`,
        [
          String(projectDetails.project_name).trim(),
          String(projectDetails.website_url || '').trim(),
          String(projectDetails.project_type || 'Business Website'),
          String(projectDetails.project_status || 'New Project'),
          String(projectDetails.project_description || ''),
          JSON.stringify(projectDetails.service_requirements || {}),
          now,
          Number(savedProjectId),
          user.id,
        ]
      );
    } else {
      const res = await runSql(
        `INSERT INTO customer_projects (
          user_id, project_name, website_url, project_type, project_status,
          project_description, service_requirements_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.id,
          String(projectDetails.project_name).trim(),
          String(projectDetails.website_url || '').trim(),
          String(projectDetails.project_type || 'Business Website'),
          String(projectDetails.project_status || 'New Project'),
          String(projectDetails.project_description || ''),
          JSON.stringify(projectDetails.service_requirements || {}),
          now,
          now,
        ]
      );
      savedProjectId = res.lastInsertRowid;
    }
  }

  const updatedDetails = { ...projectDetails, project_id: savedProjectId };
  await runSql('UPDATE carts SET project_details_json = ?, updated_at = ? WHERE id = ?', [
    JSON.stringify(updatedDetails),
    now,
    cartId,
  ]);

  const savedProjects = await queryAll(
    'SELECT * FROM customer_projects WHERE user_id = ? ORDER BY updated_at DESC',
    [user.id]
  );

  return NextResponse.json({ projectDetails: updatedDetails, savedProjects });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const body = await req.json();
  const cartId = await getOrCreateCartId(user.id);

  // Support batch sync from guest localStorage
  const entries = Array.isArray(body.items) ? body.items : [body];

  for (const entry of entries) {
    if (entry.item_type === 'monthly_plan' && entry.monthly_plan_id) {
      const existing = await queryOne<{ id: number }>(
        "SELECT id FROM cart_items WHERE cart_id = ? AND item_type = 'monthly_plan' AND monthly_plan_id = ?",
        [cartId, Number(entry.monthly_plan_id)]
      );
      if (!existing) {
        await runSql(
          "INSERT INTO cart_items (cart_id, item_type, monthly_plan_id, quantity) VALUES (?, 'monthly_plan', ?, 1)",
          [cartId, Number(entry.monthly_plan_id)]
        );
      }
    } else if (entry.service_id && entry.package_id) {
      const existing = await queryOne<{ id: number }>(
        "SELECT id FROM cart_items WHERE cart_id = ? AND item_type = 'service' AND service_id = ?",
        [cartId, Number(entry.service_id)]
      );
      if (existing) {
        await runSql('UPDATE cart_items SET package_id = ? WHERE id = ?', [
          Number(entry.package_id),
          existing.id,
        ]);
      } else {
        await runSql(
          "INSERT INTO cart_items (cart_id, item_type, service_id, package_id, quantity) VALUES (?, 'service', ?, ?, 1)",
          [cartId, Number(entry.service_id), Number(entry.package_id)]
        );
      }
    }
  }

  await runSql('UPDATE carts SET updated_at = ? WHERE id = ?', [
    new Date().toISOString(),
    cartId,
  ]);
  const items = await expandCartItems(cartId);
  return NextResponse.json({ items });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const body = await req.json();
  const itemId = Number(body.id);
  const packageId = body.package_id ? Number(body.package_id) : null;
  const cartId = await getOrCreateCartId(user.id);

  if (packageId) {
    await runSql('UPDATE cart_items SET package_id = ? WHERE id = ? AND cart_id = ?', [
      packageId,
      itemId,
      cartId,
    ]);
  }

  const items = await expandCartItems(cartId);
  return NextResponse.json({ items });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get('id');
  const cartId = await getOrCreateCartId(user.id);

  if (itemId === 'all') {
    await runSql('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
  } else if (itemId) {
    await runSql('DELETE FROM cart_items WHERE id = ? AND cart_id = ?', [Number(itemId), cartId]);
  }

  const items = await expandCartItems(cartId);
  return NextResponse.json({ items });
}
