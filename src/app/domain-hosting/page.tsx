import React from 'react';
import Link from 'next/link';
import { formatINR, getDomainExtensions, getServiceBySlug } from '@/lib/catalog';
import { DomainEnquiryClient } from '@/components/DomainEnquiryClient';

export const dynamic = 'force-dynamic';

export default async function DomainHostingPage() {
  const [hostingService, domainService, domainExtensions] = await Promise.all([
    getServiceBySlug('web-hosting'),
    getServiceBySlug('domain-registration'),
    getDomainExtensions(),
  ]);
  const domainStartingPrice = domainService?.packages[0]?.price_inr ?? 649;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-16">
      {/* Header */}
      <div className="border-b border-[#E2E6EE] pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            Domain &amp; Hosting
          </p>
          <h1 className="font-display text-[38px] sm:text-[46px] font-bold tracking-[-0.02em] text-[#1a1a2e]">
            Find your domain. Start building.
          </h1>
          <p className="text-[16px] leading-relaxed text-[#64748B] max-w-[62ch]">
            Domain registration packages start at {formatINR(domainStartingPrice)}/year (annual
            billing). Submit domain enquiries and pair them with isolated NVMe web hosting.
          </p>
        </div>
        <div className="lg:col-span-4 border border-[#E2E6EE] bg-[#EEF1F6] rounded-lg p-5 space-y-2">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            Pricing Notice
          </p>
          <p className="text-[13px] leading-relaxed text-[#2D3748]">
            All listed domain prices are indicative first-year registration prices. Renewal
            charges may differ from year two onward.
          </p>
        </div>
      </div>

      {/* Domain Search & Enquiry */}
      <DomainEnquiryClient />

      {/* Domain Price Examples */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[26px] font-bold text-[#1a1a2e]">
              Domain extensions &amp; renewal rates
            </h2>
            <p className="text-[14px] text-[#64748B] mt-1">
              Basic domain registration package starts at {formatINR(domainStartingPrice)}/year.
              Renewal pricing is listed separately below.
            </p>
          </div>
          <Link
            href="/services/domain-registration"
            className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
          >
            Add Domain Package ({formatINR(domainStartingPrice)}/yr) →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg divide-y md:divide-y-0 md:divide-x divide-[#E2E6EE]">
          {domainExtensions.map((d) => (
            <div key={d.ext} className="p-6 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-[24px] font-bold text-[#1a1a2e]">
                  {d.ext}
                </span>
                <span className="font-display text-[20px] font-bold text-[#0f3460] tabular-nums">
                  {formatINR(d.first_year_inr)}/year
                </span>
              </div>
              <p className="text-[14px] text-[#64748B]">{d.desc}</p>
              <p className="text-[12px] text-[#2D3748] pt-1 tabular-nums">
                Renewal rate: {formatINR(d.renewal_inr)}/year (from year 2)
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Hosting Packages & Specifications */}
      {hostingService && (
        <section className="space-y-6 pt-8 border-t border-[#E2E6EE]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[26px] font-bold text-[#1a1a2e]">
                Web hosting packages
              </h2>
              <p className="text-[14px] text-[#64748B] mt-1">
                Defined NVMe storage, RAM, and monthly bandwidth quotas. No exaggerated unlimited
                claims.
              </p>
            </div>
            <Link
              href="/services/web-hosting"
              className="bg-[#1a1a2e] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#0f3460] transition-colors"
            >
              Configure Web Hosting →
            </Link>
          </div>

          <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg divide-y divide-[#E2E6EE]">
            {hostingService.packages.map((pkg) => (
              <div
                key={pkg.id}
                className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
              >
                <div className="md:col-span-3">
                  <h3 className="font-display text-[20px] font-semibold text-[#1a1a2e]">
                    {pkg.tier_name}
                  </h3>
                  <p className="text-[13px] text-[#64748B]">Annual subscription</p>
                </div>
                <div className="md:col-span-6 text-[14px] text-[#2D3748]">
                  {pkg.features.join(' · ')}
                </div>
                <div className="md:col-span-3 md:text-right">
                  <span className="font-display text-[22px] font-bold text-[#1a1a2e] tabular-nums">
                    {formatINR(pkg.price_inr)}/year
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Renewal Information & FAQ */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 border-t border-[#E2E6EE]">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-[24px] font-bold text-[#1a1a2e]">
            Renewal &amp; FAQ
          </h2>
          <p className="text-[14px] leading-relaxed text-[#64748B]">
            Annual domains and hosting plans track their exact activation date. We do not
            auto-charge cards without confirmation.
          </p>
        </div>
        <div className="lg:col-span-7 divide-y divide-[#E2E6EE] border-t border-b border-[#E2E6EE]">
          {[
            {
              q: 'Why does the search not show live registrar availability?',
              a: 'Without a connected ICANN/registry API key, showing fake availability would be misleading. Submitting an enquiry lets our team verify availability and confirm exact renewal rates.',
            },
            {
              q: 'Can I attach an existing domain to WEBGRID web hosting?',
              a: 'Yes. You can purchase Web Hosting independently and point your existing domain A/CNAME records to your provisioned container.',
            },
          ].map((item) => (
            <div key={item.q} className="py-5 space-y-2">
              <h3 className="font-display text-[16px] font-semibold text-[#1a1a2e]">
                {item.q}
              </h3>
              <p className="text-[14px] leading-relaxed text-[#64748B]">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
