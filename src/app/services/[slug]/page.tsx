import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Check, X } from 'lucide-react';
import {
  formatBillingLabel,
  formatINR,
  getActiveCampaign,
  getAllServices,
  getServiceBySlug,
} from '@/lib/catalog';
import { ServicePackageSelector } from '@/components/ServicePackageSelector';

export const dynamic = 'force-dynamic';

export default async function ServiceDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const [service, activeCampaign] = await Promise.all([
    getServiceBySlug(params.slug),
    getActiveCampaign(),
  ]);
  if (!service) {
    notFound();
  }

  const allServices = await getAllServices(false);
  const relatedServices = allServices.filter((s) =>
    service.related_slugs.includes(s.slug)
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">
      {/* Breadcrumb */}
      <div>
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#0f3460] hover:text-[#1a1a2e] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Services
        </Link>
      </div>

      {/* Header & Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E2E6EE]">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0f3460] bg-[#EEF1F6] px-2.5 py-1 rounded">
              {formatBillingLabel(service.billing_frequency)}
            </span>
            <span className="text-[13px] font-medium text-[#64748B] tabular-nums">
              Starting at {formatINR(service.packages[0]?.price_inr ?? 0)}
            </span>
          </div>
          <h1 className="font-display text-[36px] sm:text-[44px] font-bold tracking-[-0.02em] text-[#1a1a2e]">
            {service.name}
          </h1>
          <p className="text-[16px] leading-relaxed text-[#64748B] max-w-[62ch]">
            {service.overview}
          </p>
        </div>

        <div className="lg:col-span-5 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 space-y-3">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            What this service does
          </h2>
          <p className="text-[15px] leading-relaxed text-[#2D3748]">
            {service.what_it_does}
          </p>
        </div>
      </div>

      {/* Package Comparison & Add to Cart */}
      <ServicePackageSelector
        service={service}
        hasActiveCampaign={Boolean(activeCampaign)}
        campaignExpiry={activeCampaign?.expiry_date ?? null}
      />

      {/* Included vs Excluded */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e]">
            What&apos;s included
          </h2>
          <ul className="space-y-3">
            {service.included_items.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[14px] text-[#2D3748]">
                <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#0f3460]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-[#E2E6EE] bg-[#EEF1F6] rounded-lg p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e]">
            What&apos;s excluded
          </h2>
          <ul className="space-y-3">
            {service.excluded_items.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[14px] text-[#64748B]">
                <X className="w-4 h-4 shrink-0 mt-0.5 text-[#64748B]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Service FAQs */}
      {service.faqs.length > 0 && (
        <div className="border-t border-[#E2E6EE] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <h2 className="font-display text-[24px] font-bold text-[#1a1a2e]">
              Service FAQs
            </h2>
          </div>
          <div className="lg:col-span-8 divide-y divide-[#E2E6EE] border-t border-b border-[#E2E6EE]">
            {service.faqs.map((f) => (
              <div key={f.q} className="py-5 space-y-2">
                <h3 className="font-display text-[17px] font-semibold text-[#1a1a2e]">
                  {f.q}
                </h3>
                <p className="text-[14px] leading-relaxed text-[#64748B] max-w-[65ch]">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Services */}
      {relatedServices.length > 0 && (
        <div className="border-t border-[#E2E6EE] pt-12 space-y-6">
          <h2 className="font-display text-[24px] font-bold text-[#1a1a2e]">
            Related services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedServices.map((rel) => (
              <Link
                key={rel.id}
                href={`/services/${rel.slug}`}
                className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 hover:border-[#0f3460] transition-colors space-y-2"
              >
                <h3 className="font-display text-[17px] font-semibold text-[#1a1a2e]">
                  {rel.name}
                </h3>
                <p className="text-[14px] text-[#64748B]">{rel.short_desc}</p>
                <p className="text-[13px] font-semibold text-[#0f3460] pt-2 tabular-nums">
                  From {formatINR(rel.packages[0]?.price_inr ?? 0)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
