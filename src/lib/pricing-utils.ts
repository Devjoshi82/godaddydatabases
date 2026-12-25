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
