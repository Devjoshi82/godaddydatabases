import React from 'react';
import Link from 'next/link';

export default function ServiceAgreementPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-8">
      <div className="border-b border-[#E2E6EE] pb-6 space-y-2">
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#64748B]">
          WEBGRID Legal
        </p>
        <h1 className="font-display text-[34px] font-semibold text-[#1a1a2e]">
          Service Agreement
        </h1>
      </div>
      <div className="space-y-4 text-[15px] leading-relaxed text-[#64748B] max-w-[65ch]">
        <p>
          Each WEBGRID service specifies its exact inclusions, exclusions, resource allocations,
          and billing frequency prior to purchase.
        </p>
      </div>
      <Link href="/services" className="inline-block underline text-[14px] text-[#1a1a2e]">
        View All Services →
      </Link>
    </div>
  );
}
