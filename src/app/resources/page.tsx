import React from 'react';
import Link from 'next/link';

export default function ResourcesPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12">
      <div className="border-b border-[#E2E6EE] pb-8 space-y-3">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
          WEBGRID Resources
        </p>
        <h1 className="font-display text-[38px] font-bold text-[#1a1a2e]">
          Infrastructure guides and documentation.
        </h1>
        <p className="text-[16px] text-[#64748B] max-w-[60ch]">
          Reference specifications for domain registration, hosting allocations, database backups,
          and renewal calculations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            title: 'Domain & DNS Configuration Guide',
            desc: 'How A, CNAME, MX, SPF, DKIM, and DMARC records work together for reliable domain routing.',
            href: '/domain-hosting',
            cta: 'Open Domain & Hosting →',
          },
          {
            title: 'Service Catalog & Package Tiers',
            desc: 'Compare Basic, Standard, and Premium allocations across all 30 WEBGRID technology services.',
            href: '/services',
            cta: 'Browse 30 Services →',
          },
          {
            title: 'Monthly vs. One-Time Pricing Structure',
            desc: 'Understand how recurring infrastructure subscriptions and one-time engineering setups are billed.',
            href: '/pricing',
            cta: 'View Pricing →',
          },
          {
            title: 'Customer Dashboard & Renewal Tracking',
            desc: 'Manage applications, download consolidated invoices, and inspect upcoming renewal dates.',
            href: '/dashboard',
            cta: 'Open Dashboard →',
          },
        ].map((item) => (
          <div key={item.title} className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-7 space-y-3 hover:border-[#0f3460] transition-colors">
            <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e]">
              {item.title}
            </h2>
            <p className="text-[14px] text-[#64748B] leading-relaxed">{item.desc}</p>
            <Link
              href={item.href}
              className="inline-block text-[13px] font-semibold text-[#0f3460] hover:underline underline-offset-4 pt-1"
            >
              {item.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
