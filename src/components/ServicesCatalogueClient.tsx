'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Code2,
  Database,
  Globe,
  Plug,
  Search,
  Shield,
  Wrench,
} from 'lucide-react';
import { useApp } from './Providers';
import type { BillingFrequency, ServiceWithPackages } from '@/lib/types';

function getCategoryIcon(category: string) {
  switch (category) {
    case 'Website Development':
      return Code2;
    case 'Domain & Hosting':
      return Globe;
    case 'Database & Cloud':
      return Database;
    case 'Security':
      return Shield;
    case 'Integrations':
      return Plug;
    default:
      return Wrench;
  }
}

const CATEGORIES = [
  'All Services',
  'Website Development',
  'Domain & Hosting',
  'Database & Cloud',
  'Security',
  'Integrations',
  'Maintenance',
];

function formatInr(amount: number) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function billingSuffix(freq: BillingFrequency) {
  if (freq === 'annual') return '/year';
  if (freq === 'monthly') return '/month';
  return 'one-time';
}

export function ServicesCatalogueClient({
  services,
  hasActiveCampaign = false,
  initialCategory = 'All Services',
  initialQuery = '',
}: {
  services: ServiceWithPackages[];
  hasActiveCampaign?: boolean;
  initialCategory?: string;
  initialQuery?: string;
}) {
  const { cart, addToCart } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>(
    CATEGORIES.includes(initialCategory) ? initialCategory : 'All Services'
  );
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [selectedPackages, setSelectedPackages] = useState<Record<number, number>>({});
  const [rowStatus, setRowStatus] = useState<
    Record<number, { type: 'added' | 'error'; text: string }>
  >({});

  // Sync highlighted packages with items already in the global cart
  useEffect(() => {
    const fromCart: Record<number, number> = {};
    for (const item of cart) {
      if (item.item_type === 'service' && item.service_id && item.package_id) {
        fromCart[item.service_id] = item.package_id;
      }
    }
    if (Object.keys(fromCart).length > 0) {
      setSelectedPackages((prev) => ({ ...fromCart, ...prev }));
    }
  }, [cart]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((svc) => {
      const catMatch =
        selectedCategory === 'All Services' || svc.category === selectedCategory;
      const textMatch =
        !q ||
        svc.name.toLowerCase().includes(q) ||
        svc.short_desc.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [services, selectedCategory, searchQuery]);

  const getPkgPricing = (pkg: ServiceWithPackages['packages'][number]) => {
    const hasPromo =
      hasActiveCampaign &&
      pkg.original_price_inr &&
      pkg.sale_price_inr &&
      pkg.original_price_inr > pkg.sale_price_inr;
    const effective = hasPromo ? pkg.sale_price_inr! : pkg.price_inr;
    const discountPct = hasPromo
      ? Math.round(
          ((pkg.original_price_inr! - pkg.sale_price_inr!) / pkg.original_price_inr!) * 100
        )
      : null;
    return {
      effective,
      original: hasPromo ? pkg.original_price_inr! : null,
      discountPct,
    };
  };

  const buildCartPayload = (
    svc: ServiceWithPackages,
    pkg: ServiceWithPackages['packages'][number]
  ) => {
    const p = getPkgPricing(pkg);
    return {
      id: Date.now(),
      item_type: 'service' as const,
      service_id: svc.id,
      package_id: pkg.id,
      monthly_plan_id: null,
      service_slug: svc.slug,
      name: svc.name,
      package_name: pkg.tier_name,
      price_inr: p.effective,
      original_price_inr: p.original,
      billing_frequency: pkg.billing_frequency,
      quantity: 1,
      available_packages: svc.packages.map((item) => {
        const ep = getPkgPricing(item);
        return {
          id: item.id,
          tier_name: item.tier_name,
          price_inr: ep.effective,
          original_price_inr: ep.original,
          billing_frequency: item.billing_frequency,
        };
      }),
    };
  };

  const showTempStatus = (
    serviceId: number,
    type: 'added' | 'error',
    text: string
  ) => {
    setRowStatus((prev) => ({ ...prev, [serviceId]: { type, text } }));
    setTimeout(() => {
      setRowStatus((prev) => {
        const next = { ...prev };
        delete next[serviceId];
        return next;
      });
    }, 2500);
  };

  const handleSelectPackage = async (
    svc: ServiceWithPackages,
    pkg: ServiceWithPackages['packages'][number]
  ) => {
    setSelectedPackages((prev) => ({ ...prev, [svc.id]: pkg.id }));
    await addToCart(buildCartPayload(svc, pkg));
    showTempStatus(svc.id, 'added', 'Added to cart');
  };

  const handleQuickAddClick = async (svc: ServiceWithPackages) => {
    const selectedPkgId = selectedPackages[svc.id];
    if (!selectedPkgId) {
      showTempStatus(svc.id, 'error', 'Select a package first.');
      return;
    }
    const pkg = svc.packages.find((p) => p.id === selectedPkgId);
    if (!pkg) {
      showTempStatus(svc.id, 'error', 'Select a package first.');
      return;
    }
    await addToCart(buildCartPayload(svc, pkg));
    showTempStatus(svc.id, 'added', 'Added to cart');
  };

  return (
    <div className="space-y-8">
      {/* Category Filters & Instant Search */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Service categories">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-md text-[13px] font-medium border transition-colors ${
                    active
                      ? 'bg-[#0f3460] text-[#FFFFFF] border-[#0f3460]'
                      : 'bg-[#FFFFFF] text-[#2D3748] border-[#E2E6EE] hover:border-[#0f3460] hover:text-[#0f3460]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <label htmlFor="service-search" className="sr-only">
              Search services
            </label>
            <Search className="w-4 h-4 text-[#0f3460] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="service-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              className="w-full border border-[#E2E6EE] bg-[#FFFFFF] rounded-md pl-10 pr-3.5 py-2 text-[14px] text-[#1a1a2e] placeholder:text-[#64748B]"
            />
          </div>
        </div>

        <p className="text-[13px] text-[#64748B] tabular-nums">
          Showing {filteredServices.length} of {services.length} services
        </p>
      </div>

      {/* Editorial Service Rows */}
      {filteredServices.length === 0 ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-10 text-[15px] text-[#64748B]">
          No services match your current filter. Try clearing the search or selecting All
          Services.
        </div>
      ) : (
        <div className="border-t border-[#E2E6EE]">
          {filteredServices.map((svc, idx) => {
            const selectedPkgId = selectedPackages[svc.id];
            const status = rowStatus[svc.id];
            const inCartItem = cart.find(
              (c) => c.item_type === 'service' && c.service_id === svc.id
            );

            return (
              <div
                key={svc.id}
                className="py-7 border-b border-[#E2E6EE] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start hover:bg-[#FFFFFF] px-2 transition-colors"
              >
                {/* Left: Serial number */}
                <div className="lg:col-span-1 text-[13px] font-semibold text-[#0f3460] tabular-nums pt-1">
                  {String(idx + 1).padStart(2, '0')}
                </div>

                {/* Main: Service name and short description */}
                <div className="lg:col-span-4 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0f3460] bg-[#EEF1F6] px-2 py-0.5 rounded">
                      {React.createElement(getCategoryIcon(svc.category), {
                        className: 'w-3 h-3 text-[#0f3460]',
                      })}
                      {svc.category}
                    </span>
                    {inCartItem && (
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#1a1a2e] bg-[#efc07b]/25 px-2 py-0.5 rounded">
                        In cart: {inCartItem.package_name}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e]">
                    <Link
                      href={`/services/${svc.slug}`}
                      className="hover:text-[#0f3460] transition-colors"
                    >
                      {svc.name}
                    </Link>
                  </h2>
                  <p className="text-[14px] leading-relaxed text-[#64748B] max-w-[48ch]">
                    {svc.short_desc}
                  </p>
                </div>

                {/* Right: Basic, Standard, Premium selectable boxes */}
                <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {svc.packages.slice(0, 3).map((pkg) => {
                    const isSelected = selectedPkgId === pkg.id;
                    const p = getPkgPricing(pkg);
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => handleSelectPackage(svc, pkg)}
                        aria-pressed={isSelected}
                        className={`text-left p-3 rounded-md border transition-colors ${
                          isSelected
                            ? 'bg-[#EEF1F6] text-[#1a1a2e] border-2 border-[#0f3460]'
                            : 'bg-[#FFFFFF] text-[#2D3748] border-[#E2E6EE] hover:border-[#0f3460]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[11px] uppercase tracking-[0.06em] font-semibold ${
                              isSelected ? 'text-[#0f3460]' : 'text-[#64748B]'
                            }`}
                          >
                            {pkg.tier_name}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#0f3460] shrink-0" />}
                        </div>
                        {p.original && (
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[11px] line-through tabular-nums text-[#64748B]">
                              {formatInr(p.original)}
                            </span>
                            {p.discountPct && (
                              <span className="bg-[#efc07b] text-[#1a1a2e] text-[9px] font-bold uppercase px-1.5 py-0.5 rounded tabular-nums">
                                -{p.discountPct}%
                              </span>
                            )}
                          </div>
                        )}
                        <p className="font-bold text-[15px] text-[#1a1a2e] mt-1 tabular-nums">
                          {formatInr(p.effective)}
                        </p>
                        <p className="text-[11px] mt-0.5 text-[#64748B]">
                          {billingSuffix(pkg.billing_frequency)}
                        </p>
                        {isSelected && (
                          <p className="text-[10px] uppercase tracking-[0.06em] mt-1.5 font-semibold text-[#0f3460]">
                            Selected
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Far right: Add to Cart button */}
                <div className="lg:col-span-2 flex flex-col lg:items-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickAddClick(svc)}
                    className="w-full lg:w-auto bg-[#0f3460] text-[#FFFFFF] px-4 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#1a1a2e] transition-colors whitespace-nowrap"
                  >
                    Add to Cart →
                  </button>
                  {status && (
                    <span
                      className={`text-[12px] font-semibold ${
                        status.type === 'error' ? 'text-[#B91C1C]' : 'text-[#0f3460]'
                      }`}
                    >
                      {status.text}
                    </span>
                  )}
                  <Link
                    href={`/services/${svc.slug}`}
                    className="text-[12px] text-[#64748B] hover:text-[#0f3460] underline underline-offset-4"
                  >
                    Details &amp; specs
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
