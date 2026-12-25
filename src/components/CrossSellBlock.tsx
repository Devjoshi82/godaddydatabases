'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from './Providers';
import type { ServiceWithPackages } from '@/lib/types';

export function CrossSellBlock({
  domainService,
  databaseService,
  domainPrice,
  dbEffectivePrice,
  dbOriginalPrice,
  dbDiscountPct,
}: {
  domainService: ServiceWithPackages | null;
  databaseService: ServiceWithPackages | null;
  domainPrice: number;
  dbEffectivePrice: number;
  dbOriginalPrice: number | null;
  dbDiscountPct: number | null;
}) {
  const { addToCart } = useApp();
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

  const handleAddService = async (
    svc: ServiceWithPackages | null,
    price: number,
    originalPrice: number | null
  ) => {
    if (!svc || !svc.packages[0]) return;
    const basic = svc.packages[0];
    await addToCart({
      id: Date.now(),
      item_type: 'service',
      service_id: svc.id,
      package_id: basic.id,
      monthly_plan_id: null,
      service_slug: svc.slug,
      name: svc.name,
      package_name: basic.tier_name,
      price_inr: price,
      original_price_inr: originalPrice,
      billing_frequency: basic.billing_frequency,
      quantity: 1,
      available_packages: svc.packages.map((p) => ({
        id: p.id,
        tier_name: p.tier_name,
        price_inr: p.id === basic.id ? price : p.price_inr,
        original_price_inr: p.id === basic.id ? originalPrice : p.original_price_inr,
        billing_frequency: p.billing_frequency,
      })),
    });
    setAddedSlug(svc.slug);
    setTimeout(() => setAddedSlug(null), 2500);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* DOMAIN */}
      <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-7 flex flex-col justify-between space-y-6">
        <div className="space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0f3460] bg-[#EEF1F6] px-2.5 py-1 rounded inline-block">
            DOMAIN
          </span>
          <h3 className="font-display text-[24px] font-semibold text-[#1a1a2e]">
            Domain Registration
          </h3>
          <p className="text-[14px] text-[#64748B] leading-relaxed">
            Reserve your domain name with authoritative DNS zones, registrar lock, and annual
            renewal tracking.
          </p>
          <div className="pt-2">
            <p className="text-[12px] uppercase tracking-[0.06em] text-[#64748B]">
              Starting at
            </p>
            <p className="font-display text-[28px] font-bold text-[#1a1a2e] tabular-nums">
              ₹{domainPrice.toLocaleString('en-IN')}
              <span className="text-[14px] font-normal text-[#64748B] ml-1">/year</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E2E6EE]">
          <button
            type="button"
            onClick={() => handleAddService(domainService, domainPrice, null)}
            className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#16213e] transition-colors"
          >
            {addedSlug === 'domain-registration' ? 'Added to Cart ✓' : 'Add Domain to Cart'}
          </button>
          <Link
            href="/domain-hosting"
            className="border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-4 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#EEF1F6] transition-colors"
          >
            Search Domains
          </Link>
        </div>
      </div>

      {/* DATABASE HOSTING */}
      <div className="border-2 border-[#0f3460] bg-[#FFFFFF] rounded-lg p-7 flex flex-col justify-between space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1a1a2e] bg-[#EEF1F6] px-2.5 py-1 rounded">
              DATABASE HOSTING
            </span>
            {dbDiscountPct && (
              <span className="bg-[#efc07b] text-[#1a1a2e] text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded">
                BLACK FRIDAY SALE · SAVE {dbDiscountPct}%
              </span>
            )}
          </div>
          <h3 className="font-display text-[24px] font-semibold text-[#1a1a2e]">
            Managed Database Hosting
          </h3>
          <p className="text-[14px] text-[#2D3748] leading-relaxed">
            Isolated PostgreSQL or MySQL instance with encrypted storage, TLS connections, and
            daily automated snapshots.
          </p>
          <div className="pt-2 space-y-0.5">
            {dbOriginalPrice && (
              <p className="text-[15px] text-[#64748B] line-through tabular-nums">
                ₹{dbOriginalPrice.toLocaleString('en-IN')}/year
              </p>
            )}
            <p className="font-display text-[30px] font-bold text-[#1a1a2e] tabular-nums">
              ₹{dbEffectivePrice.toLocaleString('en-IN')}
              <span className="text-[14px] font-normal text-[#64748B] ml-1">/year</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E2E6EE]">
          <button
            type="button"
            onClick={() => handleAddService(databaseService, dbEffectivePrice, dbOriginalPrice)}
            className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#16213e] transition-colors"
          >
            {addedSlug === 'database-hosting' ? 'Added to Cart ✓' : 'Add Database to Cart'}
          </button>
          <Link
            href="/services/database-hosting"
            className="border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-4 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#EEF1F6] transition-colors"
          >
            Get Database Hosting →
          </Link>
        </div>
      </div>
    </div>
  );
}
