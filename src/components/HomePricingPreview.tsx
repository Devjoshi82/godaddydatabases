'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { useApp } from './Providers';
import type { MonthlyPlan, ServiceWithPackages } from '@/lib/types';

function formatInr(n: number) {
  return `₹${n.toLocaleString('en-IN')}`;
}

export function HomePricingPreview({
  monthlyPlans,
  hostingService,
  hasActiveCampaign,
}: {
  monthlyPlans: MonthlyPlan[];
  hostingService: ServiceWithPackages | null;
  hasActiveCampaign: boolean;
}) {
  const { addToCart } = useApp();
  const [mode, setMode] = useState<'monthly' | 'annual'>('monthly');
  const [addedId, setAddedId] = useState<number | null>(null);

  const cards =
    mode === 'monthly'
      ? monthlyPlans.slice(0, 3).map((plan, idx) => {
          const hasPromo =
            hasActiveCampaign &&
            plan.original_price_inr &&
            plan.sale_price_inr &&
            plan.original_price_inr > plan.sale_price_inr;
          const effective = hasPromo ? plan.sale_price_inr! : plan.price_inr;
          const discountPct = hasPromo
            ? Math.round(
                ((plan.original_price_inr! - plan.sale_price_inr!) /
                  plan.original_price_inr!) *
                  100
              )
            : null;
          return {
            id: plan.id,
            name: plan.name,
            desc: plan.description,
            effectivePrice: effective,
            originalPrice: hasPromo ? plan.original_price_inr! : null,
            discountPct,
            suffix: '/month',
            features: plan.features,
            isFeatured: idx === 1,
            onSelect: async () => {
              await addToCart({
                id: Date.now(),
                item_type: 'monthly_plan',
                service_id: null,
                package_id: null,
                monthly_plan_id: plan.id,
                service_slug: plan.slug,
                name: `${plan.name} Monthly Plan`,
                package_name: 'Monthly Subscription',
                price_inr: effective,
                original_price_inr: hasPromo ? plan.original_price_inr! : null,
                billing_frequency: 'monthly',
                quantity: 1,
              });
              setAddedId(plan.id);
              setTimeout(() => setAddedId(null), 2500);
            },
          };
        })
      : (hostingService?.packages.slice(0, 3) || []).map((pkg, idx) => {
          const hasPromo =
            hasActiveCampaign &&
            pkg.original_price_inr &&
            pkg.sale_price_inr &&
            pkg.original_price_inr > pkg.sale_price_inr;
          const effective = hasPromo ? pkg.sale_price_inr! : pkg.price_inr;
          const discountPct = hasPromo
            ? Math.round(
                ((pkg.original_price_inr! - pkg.sale_price_inr!) /
                  pkg.original_price_inr!) *
                  100
              )
            : null;
          return {
            id: pkg.id,
            name: `${pkg.tier_name} Hosting`,
            desc: 'Annual isolated web hosting container with defined NVMe storage and bandwidth.',
            effectivePrice: effective,
            originalPrice: hasPromo ? pkg.original_price_inr! : null,
            discountPct,
            suffix: '/year',
            features: pkg.features,
            isFeatured: idx === 1,
            onSelect: async () => {
              if (!hostingService) return;
              await addToCart({
                id: Date.now(),
                item_type: 'service',
                service_id: hostingService.id,
                package_id: pkg.id,
                monthly_plan_id: null,
                service_slug: hostingService.slug,
                name: hostingService.name,
                package_name: pkg.tier_name,
                price_inr: effective,
                original_price_inr: hasPromo ? pkg.original_price_inr! : null,
                billing_frequency: pkg.billing_frequency,
                quantity: 1,
              });
              setAddedId(pkg.id);
              setTimeout(() => setAddedId(null), 2500);
            },
          };
        });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex border border-[#E2E6EE] bg-[#FFFFFF] p-1 rounded-md">
          <button
            type="button"
            onClick={() => setMode('monthly')}
            className={`px-4 py-2 rounded text-[13px] font-semibold transition-colors ${
              mode === 'monthly'
                ? 'bg-[#0f3460] text-[#FFFFFF]'
                : 'text-[#2D3748] hover:bg-[#EEF1F6]'
            }`}
          >
            Monthly Plans
          </button>
          <button
            type="button"
            onClick={() => setMode('annual')}
            className={`px-4 py-2 rounded text-[13px] font-semibold transition-colors ${
              mode === 'annual'
                ? 'bg-[#0f3460] text-[#FFFFFF]'
                : 'text-[#2D3748] hover:bg-[#EEF1F6]'
            }`}
          >
            Annual Hosting
          </button>
        </div>
        <Link
          href="/pricing"
          className="text-[14px] font-semibold text-[#0f3460] hover:underline underline-offset-4"
        >
          View full pricing &amp; one-time setups →
        </Link>
      </div>

      {/* Wide Horizontal Panels */}
      <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg divide-y divide-[#E2E6EE] overflow-hidden">
        {cards.map((c) => (
          <div
            key={c.id}
            className={`p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center ${
              c.isFeatured ? 'bg-[#EEF1F6]' : 'bg-[#FFFFFF]'
            }`}
          >
            <div className="lg:col-span-4 space-y-1.5">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-[22px] font-semibold text-[#1a1a2e]">
                  {c.name}
                </h3>
                {c.isFeatured && (
                  <span className="bg-[#efc07b] text-[#1a1a2e] text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 rounded">
                    Recommended
                  </span>
                )}
              </div>
              <p className="text-[14px] text-[#64748B]">{c.desc}</p>
            </div>

            <div className="lg:col-span-4">
              <ul className="space-y-1.5">
                {c.features.slice(0, 4).map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] text-[#2D3748]">
                    <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#0f3460]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2 lg:text-right">
              {c.originalPrice && (
                <div className="flex lg:justify-end items-center gap-2 mb-0.5">
                  <span className="text-[13px] text-[#64748B] line-through tabular-nums">
                    {formatInr(c.originalPrice)}
                  </span>
                  {c.discountPct && (
                    <span className="bg-[#efc07b] text-[#1a1a2e] text-[10px] font-bold uppercase px-1.5 py-0.5 rounded tabular-nums">
                      SAVE {c.discountPct}%
                    </span>
                  )}
                </div>
              )}
              <span className="font-display text-[26px] font-bold text-[#1a1a2e] tabular-nums">
                {formatInr(c.effectivePrice)}
              </span>
              <span className="text-[13px] text-[#64748B] ml-1">{c.suffix}</span>
            </div>

            <div className="lg:col-span-2 flex lg:justify-end">
              <button
                type="button"
                onClick={c.onSelect}
                className={`w-full lg:w-auto px-5 py-2.5 rounded-md text-[13px] font-semibold transition-colors ${
                  c.isFeatured
                    ? 'bg-[#0f3460] text-[#FFFFFF] hover:bg-[#16213e]'
                    : 'border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] hover:bg-[#EEF1F6]'
                }`}
              >
                {addedId === c.id ? 'Added ✓' : 'Select'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
