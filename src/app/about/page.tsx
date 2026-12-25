import React from 'react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E2E6EE]">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            About WEBGRID
          </p>
          <h1 className="font-display text-[38px] sm:text-[46px] font-bold tracking-[-0.02em] text-[#1a1a2e]">
            Structured digital infrastructure without inflated claims.
          </h1>
        </div>
        <div className="lg:col-span-5 flex items-end">
          <p className="text-[15px] leading-relaxed text-[#64748B] max-w-[55ch]">
            WEBGRID is a digital infrastructure and technology services platform helping small
            businesses, startups, and developers provision domains, web hosting, databases, and
            custom engineering in one place.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 space-y-3">
          <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e]">
            Our operating principles
          </h2>
          <p className="text-[15px] leading-relaxed text-[#64748B] max-w-[58ch]">
            Every service states its exact billing frequency, resource allocation, inclusions, and
            exclusions upfront. Annual infrastructure, monthly subscriptions, and one-time
            configurations remain clearly separated across pricing, checkout, and invoicing.
          </p>
        </div>

        <div className="border border-[#E2E6EE] bg-[#EEF1F6] rounded-lg p-8 space-y-3">
          <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e]">
            Built for clarity
          </h2>
          <p className="text-[15px] leading-relaxed text-[#2D3748] max-w-[58ch]">
            WEBGRID combines transparent pricing, consolidated invoicing, and project-linked
            service provisioning in a unified customer dashboard.
          </p>
        </div>
      </div>

      <div className="pt-4">
        <Link
          href="/services"
          className="inline-block bg-[#0f3460] text-[#FFFFFF] px-6 py-3 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
        >
          Explore all 30 services
        </Link>
      </div>
    </div>
  );
}
