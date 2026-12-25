import React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import {
  formatINR,
  getActiveCampaign,
  getAllServices,
  getEffectivePackagePrice,
  getMonthlyPlans,
} from '@/lib/catalog';
import { PricingMonthlyAddButton } from '@/components/PricingMonthlyAddButton';

export const dynamic = 'force-dynamic';

export default async function PricingPage() {
  const [monthlyPlans, services, activeCampaign] = await Promise.all([
    getMonthlyPlans(false),
    getAllServices(false),
    getActiveCampaign(),
  ]);

  const hasCampaign = Boolean(activeCampaign);
  const oneTimeServices = services.filter((s) => s.billing_frequency === 'one-time');
  const annualServices = services.filter((s) => s.billing_frequency === 'annual');

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-20">
      {/* Header */}
      <div className="border-b border-[#E2E6EE] pb-10 space-y-4">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
          WEBGRID Pricing Architecture
        </p>
        <h1 className="font-display text-[38px] sm:text-[46px] font-bold tracking-[-0.02em] text-[#1a1a2e]">
          Clear pricing in INR.
        </h1>
        <p className="text-[16px] leading-relaxed text-[#64748B] max-w-[62ch]">
          Monthly managed plans and one-time configuration packages are structured separately.
          Promotional prices apply automatically during active campaigns.
        </p>
      </div>

      {/* SECTION A: MONTHLY PLANS */}
      <section id="monthly" className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-6 space-y-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
              Section A — Monthly Plans
            </span>
            <h2 className="font-display text-[30px] font-bold text-[#1a1a2e]">
              Monthly infrastructure subscriptions.
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-[14px] text-[#64748B] max-w-[55ch]">
              Recurring monthly plans for ongoing hosting, storage, and managed operations.
              Billed monthly from activation date.
            </p>
          </div>
        </div>

        {/* Wide Horizontal Panels with Standard/Professional Highlighted */}
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg divide-y divide-[#E2E6EE] overflow-hidden">
          {monthlyPlans.map((plan, idx) => {
            const p = getEffectivePackagePrice(plan, hasCampaign);
            const isHighlighted = idx === 1;
            return (
              <div
                key={plan.id}
                className={`p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center ${
                  isHighlighted ? 'bg-[#EEF1F6]' : 'bg-[#FFFFFF]'
                }`}
              >
                <div className="lg:col-span-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-[24px] font-semibold text-[#1a1a2e]">
                      {plan.name}
                    </h3>
                    {isHighlighted && (
                      <span className="bg-[#efc07b] text-[#1a1a2e] text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-0.5 rounded">
                        Best Value
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] text-[#64748B]">{plan.description}</p>
                </div>

                <div className="lg:col-span-4">
                  <ul className="space-y-2">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-[14px] text-[#2D3748]"
                      >
                        <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#0f3460]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-2 lg:text-right">
                  {p.originalPrice && (
                    <div className="flex lg:justify-end items-center gap-2 mb-0.5">
                      <span className="text-[13px] text-[#64748B] line-through tabular-nums">
                        {formatINR(p.originalPrice)}/mo
                      </span>
                      {p.discountPercent && (
                        <span className="bg-[#efc07b] text-[#1a1a2e] text-[10px] font-bold uppercase px-1.5 py-0.5 rounded tabular-nums">
                          SAVE {p.discountPercent}%
                        </span>
                      )}
                    </div>
                  )}
                  <span className="font-display text-[28px] font-bold text-[#1a1a2e] tabular-nums">
                    {formatINR(p.effectivePrice)}
                  </span>
                  <span className="text-[13px] text-[#64748B] ml-1">/month</span>
                </div>

                <div className="lg:col-span-2">
                  <PricingMonthlyAddButton plan={plan} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION B: ONE-TIME PURCHASE PLANS */}
      <section id="one-time" className="space-y-8 pt-8 border-t border-[#E2E6EE]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-6 space-y-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
              Section B — One-Time Purchase Plans
            </span>
            <h2 className="font-display text-[30px] font-bold text-[#1a1a2e]">
              One-time setup and configuration services.
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-[14px] text-[#64748B] max-w-[55ch]">
              Billed once with no recurring payment. Select Basic, Standard, or Premium packages
              on each service page.
            </p>
          </div>
        </div>

        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E6EE] bg-[#EEF1F6] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1a1a2e]">
                <th className="py-4 px-6">Service</th>
                <th className="py-4 px-4">Basic</th>
                <th className="py-4 px-4">Standard</th>
                <th className="py-4 px-4">Premium</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EE]">
              {oneTimeServices.map((svc) => (
                <tr key={svc.id} className="hover:bg-[#F6F7FA]">
                  <td className="py-5 px-6">
                    <Link
                      href={`/services/${svc.slug}`}
                      className="font-display text-[16px] font-semibold text-[#1a1a2e] hover:text-[#0f3460]"
                    >
                      {svc.name}
                    </Link>
                    <p className="text-[13px] text-[#64748B] mt-0.5">{svc.short_desc}</p>
                  </td>
                  {[0, 1, 2].map((idx) => {
                    const pkg = svc.packages[idx];
                    return (
                      <td key={idx} className="py-5 px-4 tabular-nums text-[14px] font-medium text-[#1a1a2e]">
                        {pkg ? `${formatINR(pkg.price_inr)}` : '—'}
                      </td>
                    );
                  })}
                  <td className="py-5 px-6 text-right">
                    <Link
                      href={`/services/${svc.slug}`}
                      className="inline-block border border-[#0f3460] bg-[#FFFFFF] px-4 py-2 rounded-md text-[13px] font-semibold text-[#0f3460] hover:bg-[#EEF1F6] transition-colors"
                    >
                      Select tier
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ANNUAL INFRASTRUCTURE SERVICES */}
      <section className="space-y-8 pt-8 border-t border-[#E2E6EE]">
        <div className="space-y-2">
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            Annual Infrastructure Services
          </span>
          <h2 className="font-display text-[28px] font-bold text-[#1a1a2e]">
            Annual domain, hosting, and database plans.
          </h2>
        </div>

        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E6EE] bg-[#EEF1F6] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1a1a2e]">
                <th className="py-4 px-6">Service</th>
                <th className="py-4 px-4">Basic /yr</th>
                <th className="py-4 px-4">Standard /yr</th>
                <th className="py-4 px-4">Premium /yr</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EE]">
              {annualServices.map((svc) => (
                <tr key={svc.id} className="hover:bg-[#F6F7FA]">
                  <td className="py-5 px-6">
                    <Link
                      href={`/services/${svc.slug}`}
                      className="font-display text-[16px] font-semibold text-[#1a1a2e] hover:text-[#0f3460]"
                    >
                      {svc.name}
                    </Link>
                    <p className="text-[13px] text-[#64748B] mt-0.5">{svc.short_desc}</p>
                  </td>
                  {[0, 1, 2].map((idx) => {
                    const pkg = svc.packages[idx];
                    if (!pkg) return <td key={idx} />;
                    const p = getEffectivePackagePrice(pkg, hasCampaign);
                    return (
                      <td key={idx} className="py-5 px-4 tabular-nums text-[14px] text-[#1a1a2e]">
                        {p.originalPrice && (
                          <span className="block text-[12px] text-[#64748B] line-through">
                            {formatINR(p.originalPrice)}/yr
                          </span>
                        )}
                        <span className="font-semibold">{formatINR(p.effectivePrice)}/yr</span>
                        {p.discountPercent && (
                          <span className="ml-1.5 bg-[#efc07b] text-[#1a1a2e] text-[9px] font-bold uppercase px-1.5 py-0.5 rounded">
                            -{p.discountPercent}%
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td className="py-5 px-6 text-right">
                    <Link
                      href={`/services/${svc.slug}`}
                      className="inline-block border border-[#0f3460] bg-[#FFFFFF] px-4 py-2 rounded-md text-[13px] font-semibold text-[#0f3460] hover:bg-[#EEF1F6] transition-colors"
                    >
                      Select tier
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
