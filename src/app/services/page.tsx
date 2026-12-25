import React from 'react';
import Link from 'next/link';
import { getActiveCampaign, getAllServices } from '@/lib/catalog';
import { ServicesCatalogueClient } from '@/components/ServicesCatalogueClient';

export const dynamic = 'force-dynamic';

export default async function ServicesIndexPage({
  searchParams,
}: {
  searchParams?: { category?: string; q?: string };
}) {
  const [services, activeCampaign] = await Promise.all([
    getAllServices(false),
    getActiveCampaign(),
  ]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12">
      <div className="border-b border-[#E2E6EE] pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            WEBGRID Marketplace
          </p>
          <h1 className="font-display text-[38px] sm:text-[46px] font-bold tracking-[-0.02em] text-[#1a1a2e]">
            Technology &amp; infrastructure services.
          </h1>
          <p className="text-[16px] leading-relaxed text-[#64748B] max-w-[60ch]">
            Select Basic, Standard, or Premium directly on any row to add it to your cart, or
            open a service for full specifications and FAQs.
          </p>
        </div>
        <div className="lg:col-span-5 flex lg:justify-end items-end gap-3">
          <Link
            href="/cart"
            className="bg-[#0f3460] text-[#FFFFFF] px-5 py-3 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
          >
            View Cart &amp; Checkout
          </Link>
          <Link
            href="/pricing"
            className="border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-5 py-3 rounded-md text-[14px] font-semibold hover:bg-[#EEF1F6] transition-colors"
          >
            Compare Plans
          </Link>
        </div>
      </div>

      <ServicesCatalogueClient
        services={services}
        hasActiveCampaign={Boolean(activeCampaign)}
        initialCategory={searchParams?.category || 'All Services'}
        initialQuery={searchParams?.q || ''}
      />
    </div>
  );
}
