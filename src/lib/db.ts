import fs from 'fs';
import path from 'path';
import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import { seedDatabase } from './seed';
import { seedExtraServicesIfMissing } from './extra-services-seed';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'godaddy.sqlite');
const TMP_DB_PATH = path.join('/tmp', 'godaddy.sqlite');

let sqlPromise: Promise<SqlJsStatic> | null = null;
let dbInstance: Database | null = null;
let initPromise: Promise<Database> | null = null;

async function getSql(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: (file: string) =>
        path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', file),
    });
  }
  return sqlPromise;
}

function createSchema(db: Database) {
  db.run(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'CUSTOMER',
      phone TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      is_preview_authorized INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Domain & Hosting',
      short_desc TEXT NOT NULL,
      overview TEXT NOT NULL,
      what_it_does TEXT NOT NULL,
      billing_frequency TEXT NOT NULL,
      included_items_json TEXT NOT NULL,
      excluded_items_json TEXT NOT NULL,
      faqs_json TEXT NOT NULL,
      related_slugs_json TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS service_packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      service_id INTEGER NOT NULL,
      tier_name TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      original_price_inr INTEGER,
      sale_price_inr INTEGER,
      billing_frequency TEXT NOT NULL,
      features_json TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS monthly_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      original_price_inr INTEGER,
      sale_price_inr INTEGER,
      description TEXT NOT NULL,
      features_json TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS promotional_campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      headline TEXT NOT NULL,
      description TEXT NOT NULL,
      cta_text TEXT NOT NULL DEFAULT 'Explore offers →',
      cta_href TEXT NOT NULL DEFAULT '/services',
      badge_text TEXT NOT NULL DEFAULT 'LIMITED OFFER',
      start_date TEXT NOT NULL,
      expiry_date TEXT NOT NULL,
      discount_percent INTEGER NOT NULL DEFAULT 0,
      eligible_scope TEXT NOT NULL DEFAULT 'ALL',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS promo_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      discount_percent INTEGER NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS carts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      project_details_json TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS customer_projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      project_name TEXT NOT NULL,
      website_url TEXT NOT NULL DEFAULT '',
      project_type TEXT NOT NULL DEFAULT 'Business Website',
      project_status TEXT NOT NULL DEFAULT 'New Project',
      project_description TEXT NOT NULL DEFAULT '',
      service_requirements_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cart_id INTEGER NOT NULL,
      item_type TEXT NOT NULL,
      service_id INTEGER,
      package_id INTEGER,
      monthly_plan_id INTEGER,
      quantity INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING_PAYMENT',
      subtotal_inr INTEGER NOT NULL,
      discount_inr INTEGER NOT NULL DEFAULT 0,
      tax_inr INTEGER NOT NULL DEFAULT 0,
      tax_rate_percent INTEGER NOT NULL DEFAULT 0,
      total_inr INTEGER NOT NULL,
      promo_code TEXT,
      payment_method TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      item_type TEXT NOT NULL,
      item_name TEXT NOT NULL,
      package_name TEXT NOT NULL,
      service_slug TEXT,
      unit_price_inr INTEGER NOT NULL,
      billing_frequency TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS demo_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tx_ref TEXT NOT NULL UNIQUE,
      order_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      payment_details_masked TEXT NOT NULL,
      amount_inr INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'PROCESSING',
      started_at TEXT NOT NULL,
      completed_at TEXT,
      is_demo INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      order_id INTEGER NOT NULL,
      app_name TEXT NOT NULL,
      website_url TEXT,
      purchase_date TEXT NOT NULL,
      selected_packages_json TEXT NOT NULL,
      domain_status TEXT NOT NULL DEFAULT 'Not Purchased',
      hosting_status TEXT NOT NULL DEFAULT 'Not Purchased',
      database_status TEXT NOT NULL DEFAULT 'Not Purchased',
      ssl_status TEXT NOT NULL DEFAULT 'Not Purchased',
      app_status TEXT NOT NULL DEFAULT 'Awaiting Deployment',
      next_payment_date TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );

    CREATE TABLE IF NOT EXISTS purchased_services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      order_id INTEGER NOT NULL,
      service_name TEXT NOT NULL,
      package_name TEXT NOT NULL,
      purchase_date TEXT NOT NULL,
      amount_inr INTEGER NOT NULL,
      billing_frequency TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active',
      renewal_amount_inr INTEGER NOT NULL DEFAULT 0,
      next_payment_date TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      order_id INTEGER NOT NULL,
      plan_or_service_name TEXT NOT NULL,
      package_name TEXT NOT NULL,
      amount_inr INTEGER NOT NULL,
      billing_frequency TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active',
      started_at TEXT NOT NULL,
      next_billing_date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_number TEXT NOT NULL UNIQUE,
      order_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_company TEXT NOT NULL DEFAULT '',
      customer_address TEXT NOT NULL DEFAULT '',
      purchase_date TEXT NOT NULL,
      items_json TEXT NOT NULL,
      subtotal_inr INTEGER NOT NULL,
      discount_inr INTEGER NOT NULL DEFAULT 0,
      tax_inr INTEGER NOT NULL DEFAULT 0,
      total_inr INTEGER NOT NULL,
      tx_ref TEXT NOT NULL,
      watermark_text TEXT NOT NULL DEFAULT 'DEMO — NOT A REAL PAYMENT.',
      created_at TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS renewal_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      purchased_service_id INTEGER NOT NULL,
      service_name TEXT NOT NULL,
      package_name TEXT NOT NULL,
      billing_frequency TEXT NOT NULL,
      renewal_amount_inr INTEGER NOT NULL,
      activation_date TEXT NOT NULL,
      next_payment_date TEXT,
      status TEXT NOT NULL DEFAULT 'Scheduled',
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (purchased_service_id) REFERENCES purchased_services(id)
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      subject TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN',
      admin_reply TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS domain_enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      domain_name TEXT NOT NULL,
      extension TEXT NOT NULL,
      indicative_price_inr INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'NEW',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

export function saveDb() {
  if (!dbInstance) return;
  const data = dbInstance.export();
  const buffer = Buffer.from(data);

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempPath = `${DB_PATH}.tmp`;
    fs.writeFileSync(tempPath, buffer);
    fs.renameSync(tempPath, DB_PATH);
    return;
  } catch {
    // Vercel serverless filesystem is read-only; fall back to /tmp
  }

  try {
    const tempPath = `${TMP_DB_PATH}.tmp`;
    fs.writeFileSync(tempPath, buffer);
    fs.renameSync(tempPath, TMP_DB_PATH);
  } catch {
    // Keep database in memory if even /tmp is unavailable
  }
}

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const SQL = await getSql();

    let db: Database;
    if (fs.existsSync(TMP_DB_PATH)) {
      const fileBuffer = fs.readFileSync(TMP_DB_PATH);
      db = new SQL.Database(fileBuffer);
    } else if (fs.existsSync(DB_PATH)) {
      const fileBuffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(fileBuffer);
    } else {
      db = new SQL.Database();
    }

    createSchema(db);
    // Safe migrations for existing databases
    try {
      db.run('ALTER TABLE users ADD COLUMN is_preview_authorized INTEGER NOT NULL DEFAULT 0');
    } catch {
      // Column already exists
    }
    try {
      db.run("ALTER TABLE services ADD COLUMN category TEXT NOT NULL DEFAULT 'Domain & Hosting'");
    } catch {
      // Column already exists
    }
    try {
      db.run('ALTER TABLE carts ADD COLUMN project_details_json TEXT');
    } catch {
      // Column already exists
    }
    try {
      db.run('ALTER TABLE orders ADD COLUMN project_details_json TEXT');
    } catch {
      // Column already exists
    }
    try {
      db.run('ALTER TABLE applications ADD COLUMN project_id INTEGER');
      db.run("ALTER TABLE applications ADD COLUMN project_type TEXT NOT NULL DEFAULT 'Business Website'");
      db.run("ALTER TABLE applications ADD COLUMN project_status TEXT NOT NULL DEFAULT 'New Project'");
      db.run("ALTER TABLE applications ADD COLUMN project_description TEXT NOT NULL DEFAULT ''");
      db.run("ALTER TABLE applications ADD COLUMN service_requirements_json TEXT NOT NULL DEFAULT '{}'");
    } catch {
      // Columns already exist
    }
    try {
      db.run('ALTER TABLE service_packages ADD COLUMN original_price_inr INTEGER');
      db.run('ALTER TABLE service_packages ADD COLUMN sale_price_inr INTEGER');
    } catch {
      // Columns already exists
    }
    try {
      db.run('ALTER TABLE monthly_plans ADD COLUMN original_price_inr INTEGER');
      db.run('ALTER TABLE monthly_plans ADD COLUMN sale_price_inr INTEGER');
    } catch {
      // Columns already exist
    }
    db.run(
      "INSERT OR IGNORE INTO app_settings (key, value) VALUES ('payment_environment', 'PREVIEW')"
    );
    db.run(
      "INSERT OR IGNORE INTO app_settings (key, value) VALUES ('domain_extensions_json', ?)",
      [
        JSON.stringify([
          { ext: '.in', first_year_inr: 599, renewal_inr: 899, desc: 'India country-code domain' },
          { ext: '.com', first_year_inr: 1199, renewal_inr: 1499, desc: 'Commercial global extension' },
          { ext: '.co.in', first_year_inr: 499, renewal_inr: 799, desc: 'Indian commercial extension' },
        ]),
      ]
    );
    db.run(
      "INSERT OR IGNORE INTO app_settings (key, value) VALUES ('black_friday_offer_applied', '1')"
    );
    // Preserve exact 10-service table prices (Domain Basic 650, Database Basic 6000 sale / 8000 reg, 0% default tax)
    const tableSynced = db.exec(
      "SELECT value FROM app_settings WHERE key = 'core_bundle_12500_v1'"
    );
    if (!tableSynced[0]?.values?.length) {
      db.run(
        `UPDATE service_packages
         SET price_inr = 8000, original_price_inr = 8000, sale_price_inr = 6000
         WHERE tier_name = 'Basic'
           AND service_id = (SELECT id FROM services WHERE slug = 'database-hosting')`
      );
      db.run(
        `UPDATE service_packages
         SET price_inr = 650
         WHERE tier_name = 'Basic'
           AND service_id = (SELECT id FROM services WHERE slug = 'domain-registration')`
      );
      db.run(
        "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('tax_rate_percent', '0')"
      );
      db.run(
        "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('core_bundle_12500_v1', '1')"
      );
    }
    db.run(
      `INSERT OR IGNORE INTO promo_codes (code, discount_percent, description, is_active, created_at)
       VALUES (?, ?, ?, 1, ?)`,
      [
        'BLACKFRIDAY',
        61,
        'Black Friday Core Bundle Balance Offer (61% off)',
        new Date().toISOString(),
      ]
    );
    db.run(
      `INSERT OR IGNORE INTO promo_codes (code, discount_percent, description, is_active, created_at)
       VALUES (?, ?, ?, 1, ?)`,
      [
        'BLACK FRIDAY',
        61,
        'Black Friday Core Bundle Balance Offer (61% off)',
        new Date().toISOString(),
      ]
    );
    // Seed default Black Friday Extended campaign if none exists
    const campRes = db.exec('SELECT COUNT(*) as cnt FROM promotional_campaigns');
    const campCnt = (campRes[0]?.values[0]?.[0] as number | undefined) ?? 0;
    if (campCnt === 0) {
      db.run(
        `INSERT INTO promotional_campaigns (
          name, headline, description, cta_text, cta_href, badge_text,
          start_date, expiry_date, discount_percent, eligible_scope, is_active, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        [
          'Black Friday Extended',
          'BLACK FRIDAY EXTENDED',
          'Build more. Pay less. Get special prices on WEBGRID services.',
          'Explore offers →',
          '/services',
          'EXTENDED OFFER',
          '2026-11-27T00:00:00Z',
          '2026-12-20T23:59:59Z',
          0,
          'ALL',
          new Date().toISOString(),
        ]
      );
    }
    dbInstance = db;

    const countRes = db.exec('SELECT COUNT(*) as cnt FROM services');
    const count = countRes[0]?.values[0]?.[0] as number | undefined;
    if (!count || count === 0) {
      seedDatabase(db);
      saveDb();
    } else {
      seedExtraServicesIfMissing(db);
      saveDb();
    }

    return db;
  })();

  return initPromise;
}

export async function queryAll<T = Record<string, unknown>>(
  sql: string,
  params: (string | number | null)[] = []
): Promise<T[]> {
  const db = await getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: (string | number | null)[] = []
): Promise<T | null> {
  const rows = await queryAll<T>(sql, params);
  return rows[0] ?? null;
}

export async function runSql(
  sql: string,
  params: (string | number | null)[] = []
): Promise<{ lastInsertRowid: number }> {
  const db = await getDb();
  const stmt = db.prepare(sql);
  stmt.run(params);
  stmt.free();
  const res = db.exec('SELECT last_insert_rowid() as id');
  const lastInsertRowid = (res[0]?.values[0]?.[0] as number) ?? 0;
  saveDb();
  return { lastInsertRowid };
}
