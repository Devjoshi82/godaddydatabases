import { queryAll, queryOne } from './db';
import type {
  BillingFrequency,
  MonthlyPlan,
  MonthlyPlanRow,
  PromotionalCampaignRow,
  ServicePackageRow,
  ServiceRow,
  ServiceWithPackages,
} from './types';

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// Stable, naturally mixed display order for the 30 services (not grouped by original 10, not alphabetical)
const MIXED_SLUG_ORDER = [
  'custom-website-development',
  'cdn-configuration',
  'domain-registration',
  'database-migration',
  'website-firewall-configuration',
  'vps-server-setup-management',
  'ssl-security',
  'ecommerce-website-development',
  'email-server-configuration',
  'cloud-storage',
  'server-monitoring-maintenance',
  'landing-page-development',
  'web-hosting',
  'database-performance-optimisation',
  'payment-gateway-integration',
  'authentication',
  'cloud-server-migration',
  'website-redesign-ui-ux',
  'database-hosting',
  'malware-detection-cleanup',
  'third-party-software-integration',
  'backup-recovery',
  'progressive-web-app-development',
  'dns-management-configuration',
  'admin-dashboard',
  'database-backup-automation',
  'database-security-audit',
  'api-integration',
  'data-migration-synchronisation',
  'deployment',
];

export async function getAllServices(includeInactive = false): Promise<ServiceWithPackages[]> {
  const services = await queryAll<ServiceRow>(
    includeInactive
      ? 'SELECT * FROM services ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
  );

  const packages = await queryAll<ServicePackageRow>(
    includeInactive
      ? 'SELECT * FROM service_packages ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM service_packages WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
  );

  const mapped = services.map((s) => ({
    ...s,
    included_items: safeJsonParse<string[]>(s.included_items_json, []),
    excluded_items: safeJsonParse<string[]>(s.excluded_items_json, []),
    faqs: safeJsonParse<{ q: string; a: string }[]>(s.faqs_json, []),
    related_slugs: safeJsonParse<string[]>(s.related_slugs_json, []),
    packages: packages
      .filter((p) => p.service_id === s.id)
      .map((p) => ({
        ...p,
        features: safeJsonParse<string[]>(p.features_json, []),
      })),
  }));

  if (!includeInactive) {
    const orderMap = new Map(MIXED_SLUG_ORDER.map((slug, idx) => [slug, idx]));
    mapped.sort((a, b) => {
      const idxA = orderMap.has(a.slug) ? orderMap.get(a.slug)! : 1000 + a.sort_order;
      const idxB = orderMap.has(b.slug) ? orderMap.get(b.slug)! : 1000 + b.sort_order;
      return idxA - idxB;
    });
  }

  return mapped;
}

export async function getServiceBySlug(slug: string): Promise<ServiceWithPackages | null> {
  const service = await queryOne<ServiceRow>(
    'SELECT * FROM services WHERE slug = ? AND is_active = 1',
    [slug]
  );
  if (!service) return null;

  const packages = await queryAll<ServicePackageRow>(
    'SELECT * FROM service_packages WHERE service_id = ? AND is_active = 1 ORDER BY sort_order ASC, id ASC',
    [service.id]
  );

  return {
    ...service,
    included_items: safeJsonParse<string[]>(service.included_items_json, []),
    excluded_items: safeJsonParse<string[]>(service.excluded_items_json, []),
    faqs: safeJsonParse<{ q: string; a: string }[]>(service.faqs_json, []),
    related_slugs: safeJsonParse<string[]>(service.related_slugs_json, []),
    packages: packages.map((p) => ({
      ...p,
      features: safeJsonParse<string[]>(p.features_json, []),
    })),
  };
}

export async function getMonthlyPlans(includeInactive = false): Promise<MonthlyPlan[]> {
  const rows = await queryAll<MonthlyPlanRow>(
    includeInactive
      ? 'SELECT * FROM monthly_plans ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM monthly_plans WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
  );
  return rows.map((r) => ({
    ...r,
    features: safeJsonParse<string[]>(r.features_json, []),
  }));
}

export const CORE_10_SLUGS = [
  'domain-registration',
  'web-hosting',
  'database-hosting',
  'cloud-storage',
  'ssl-security',
  'admin-dashboard',
  'api-integration',
  'authentication',
  'backup-recovery',
  'deployment',
];

export function calculateCoreBundleDiscount(
  items: { service_slug?: string | null; package_name?: string; price_inr: number }[]
): number {
  const hasAllCoreBasic = CORE_10_SLUGS.every((slug) =>
    items.some((i) => i.service_slug === slug && i.package_name === 'Basic')
  );
  if (!hasAllCoreBasic) return 0;
  const coreSum = CORE_10_SLUGS.reduce((sum, slug) => {
    const match = items.find((i) => i.service_slug === slug && i.package_name === 'Basic');
    return sum + (match?.price_inr ?? 0);
  }, 0);
  return coreSum > 12500 ? coreSum - 12500 : 0;
}

export async function getTaxRatePercent(): Promise<number> {
  const row = await queryOne<{ value: string }>(
    "SELECT value FROM app_settings WHERE key = 'tax_rate_percent'"
  );
  const val = Number(row?.value ?? 18);
  return Number.isFinite(val) && val >= 0 ? val : 0;
}

export async function getActiveCampaign(): Promise<PromotionalCampaignRow | null> {
  const rows = await queryAll<PromotionalCampaignRow>(
    'SELECT * FROM promotional_campaigns WHERE is_active = 1 ORDER BY id DESC'
  );
  const now = Date.now();
  for (const c of rows) {
    const start = new Date(c.start_date).getTime();
    const end = new Date(c.expiry_date).getTime();
    if (now >= start && now <= end) {
      return c;
    }
  }
  return null;
}

export function getEffectivePackagePrice(
  pkg: {
    price_inr: number;
    original_price_inr?: number | null;
    sale_price_inr?: number | null;
  },
  hasActiveCampaign: boolean
): {
  effectivePrice: number;
  originalPrice: number | null;
  discountPercent: number | null;
} {
  if (
    hasActiveCampaign &&
    pkg.original_price_inr &&
    pkg.sale_price_inr &&
    pkg.original_price_inr > pkg.sale_price_inr
  ) {
    const discountPercent = Math.round(
      ((pkg.original_price_inr - pkg.sale_price_inr) / pkg.original_price_inr) * 100
    );
    return {
      effectivePrice: pkg.sale_price_inr,
      originalPrice: pkg.original_price_inr,
      discountPercent: discountPercent > 0 ? discountPercent : null,
    };
  }
  return {
    effectivePrice: pkg.price_inr,
    originalPrice: null,
    discountPercent: null,
  };
}

export interface DomainExtensionConfig {
  ext: string;
  first_year_inr: number;
  renewal_inr: number;
  desc: string;
}

export async function getDomainExtensions(): Promise<DomainExtensionConfig[]> {
  const row = await queryOne<{ value: string }>(
    "SELECT value FROM app_settings WHERE key = 'domain_extensions_json'"
  );
  if (row?.value) {
    try {
      return JSON.parse(row.value) as DomainExtensionConfig[];
    } catch {
      // fallback
    }
  }
  return [
    { ext: '.in', first_year_inr: 599, renewal_inr: 899, desc: 'India country-code domain' },
    { ext: '.com', first_year_inr: 1199, renewal_inr: 1499, desc: 'Commercial global extension' },
    { ext: '.co.in', first_year_inr: 499, renewal_inr: 799, desc: 'Indian commercial extension' },
  ];
}

export async function getPaymentEnvironment(): Promise<'PREVIEW' | 'LIVE'> {
  const row = await queryOne<{ value: string }>(
    "SELECT value FROM app_settings WHERE key = 'payment_environment'"
  );
  return row?.value === 'LIVE' ? 'LIVE' : 'PREVIEW';
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatBillingSuffix(freq: BillingFrequency): string {
  if (freq === 'annual') return '/year';
  if (freq === 'monthly') return '/month';
  return 'one-time';
}

export function formatBillingLabel(freq: BillingFrequency): string {
  if (freq === 'annual') return 'Annual';
  if (freq === 'monthly') return 'Monthly';
  return 'One-time';
}

export function calculateNextPaymentDate(
  activationIso: string,
  freq: BillingFrequency
): string | null {
  if (freq === 'one-time') return null;
  const date = new Date(activationIso);
  if (freq === 'annual') {
    date.setFullYear(date.getFullYear() + 1);
  } else if (freq === 'monthly') {
    date.setMonth(date.getMonth() + 1);
  }
  return date.toISOString();
}

export function formatDateShort(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function daysRemaining(iso: string | null): number | null {
  if (!iso) return null;
  const target = new Date(iso).getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((target - now) / (1000 * 60 * 60 * 24)));
}
