'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { useApp } from './Providers';
import type { BillingFrequency, ServiceWithPackages } from '@/lib/types';

function formatInr(val: number) {
  return `₹${val.toLocaleString('en-IN')}`;
}

function billingLabel(freq: BillingFrequency) {
  if (freq === 'annual') return 'Billed annually';
  if (freq === 'monthly') return 'Billed monthly';
  return 'One-time purchase';
}

function billingSuffix(freq: BillingFrequency) {
  if (freq === 'annual') return '/year';
  if (freq === 'monthly') return '/month';
  return 'one-time';
}

export function ServicePackageSelector({
  service,
  hasActiveCampaign = false,
  campaignExpiry = null,
}: {
  service: ServiceWithPackages;
  hasActiveCampaign?: boolean;
  campaignExpiry?: string | null;
}) {
  const { addToCart } = useApp();
  const [selectedPkgId, setSelectedPkgId] = useState<number>(service.packages[0]?.id ?? 0);
  const [added, setAdded] = useState(false);

  const selectedPkg =
    service.packages.find((p) => p.id === selectedPkgId) ?? service.packages[0];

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

  const handleAdd = async () => {
    if (!selectedPkg) return;
    const p = getPkgPricing(selectedPkg);
    await addToCart({
      id: Date.now(),
      item_type: 'service',
      service_id: service.id,
      package_id: selectedPkg.id,
      monthly_plan_id: null,
      service_slug: service.slug,
      name: service.name,
      package_name: selectedPkg.tier_name,
      price_inr: p.effective,
      original_price_inr: p.original,
      billing_frequency: selectedPkg.billing_frequency,
      quantity: 1,
      available_packages: service.packages.map((item) => {
        const ep = getPkgPricing(item);
        return {
          id: item.id,
          tier_name: item.tier_name,
          price_inr: ep.effective,
          original_price_inr: ep.original,
          billing_frequency: item.billing_frequency,
        };
      }),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Package Comparison Table / Selector */}
      <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E6EE] bg-[#EEF1F6] flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-[18px] font-semibold text-[#1a1a2e]">
            Package comparison
          </h2>
          <span className="text-[13px] text-[#64748B]">
            Select a tier to add to your cart
          </span>
        </div>

        <div className="divide-y divide-[#E2E6EE]">
          {service.packages.map((pkg) => {
            const isSelected = pkg.id === selectedPkg?.id;
            return (
              <div
                key={pkg.id}
                className={`p-6 transition-colors ${
                  isSelected ? 'bg-[#EEF1F6]' : 'bg-[#FFFFFF]'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 space-y-1">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        id={`pkg-${pkg.id}`}
                        name="package-tier"
                        checked={isSelected}
                        onChange={() => setSelectedPkgId(pkg.id)}
                        className="w-4 h-4 accent-[#0f3460]"
                      />
                      <label
                        htmlFor={`pkg-${pkg.id}`}
                        className="font-display text-[20px] font-semibold text-[#1a1a2e] cursor-pointer"
                      >
                        {pkg.tier_name}
                      </label>
                    </div>
                    <p className="text-[13px] text-[#64748B] pl-7">
                      {billingLabel(pkg.billing_frequency)}
                    </p>
                  </div>

                  <div className="lg:col-span-5">
                    <ul className="space-y-2">
                      {pkg.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-[14px] text-[#2D3748]"
                        >
                          <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#0f3460]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-3 lg:text-right space-y-3">
                    {(() => {
                      const p = getPkgPricing(pkg);
                      return (
                        <div>
                          {p.original && (
                            <div className="flex lg:justify-end items-center gap-2 mb-0.5">
                              <span className="text-[14px] text-[#64748B] line-through tabular-nums">
                                {formatInr(p.original)}
                              </span>
                              {p.discountPct && (
                                <span className="bg-[#efc07b] text-[#1a1a2e] text-[10px] font-bold uppercase px-2 py-0.5 rounded tabular-nums">
                                  SAVE {p.discountPct}%
                                </span>
                              )}
                            </div>
                          )}
                          <span className="font-display text-[26px] font-bold text-[#1a1a2e] tabular-nums">
                            {formatInr(p.effective)}
                          </span>
                          <span className="text-[13px] text-[#64748B] ml-1.5">
                            {billingSuffix(pkg.billing_frequency)}
                          </span>
                          {p.original && campaignExpiry && (
                            <p className="text-[11px] text-[#64748B] mt-0.5">
                              Offer valid until{' '}
                              {new Date(campaignExpiry).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </p>
                          )}
                        </div>
                      );
                    })()}
                    <button
                      type="button"
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`w-full lg:w-auto px-4 py-2 rounded-md text-[13px] font-semibold border transition-colors ${
                        isSelected
                          ? 'bg-[#0f3460] text-[#FFFFFF] border-[#0f3460]'
                          : 'bg-[#FFFFFF] text-[#0f3460] border-[#0f3460] hover:bg-[#EEF1F6]'
                      }`}
                    >
                      {isSelected ? 'Selected' : `Choose ${pkg.tier_name}`}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Bar */}
      {selectedPkg && (
        <div className="border-2 border-[#0f3460] bg-[#FFFFFF] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
              Selected Configuration
            </p>
            <p className="font-display text-[18px] font-semibold text-[#1a1a2e] mt-0.5">
              {service.name} — {selectedPkg.tier_name} (
              {formatInr(getPkgPricing(selectedPkg).effective)}{' '}
              {billingSuffix(selectedPkg.billing_frequency)})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleAdd}
              className="bg-[#0f3460] text-[#FFFFFF] px-6 py-3 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
            >
              {added ? 'Added to Cart ✓' : 'Add to Cart'}
            </button>
            {added && (
              <Link
                href="/cart"
                className="border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-5 py-3 rounded-md text-[14px] font-semibold hover:bg-[#EEF1F6]"
              >
                View Cart →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
