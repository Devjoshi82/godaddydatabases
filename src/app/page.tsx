import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import {
  formatBillingSuffix,
  formatINR,
  getActiveCampaign,
  getAllServices,
  getDomainExtensions,
  getEffectivePackagePrice,
  getMonthlyPlans,
} from '@/lib/catalog';
import { HomeFaq } from '@/components/HomeFaq';
import { HeroDomainSearch } from '@/components/HeroDomainSearch';
import { HomePricingPreview } from '@/components/HomePricingPreview';
import { CrossSellBlock } from '@/components/CrossSellBlock';
import {
  DatabaseNodesSvg,
  HeroInfrastructureSvg,
  ServerRackSvg,
} from '@/components/BlueIllustrations';
import { HeroTitle } from '@/components/HeroTitle';
import { AnimatedContent } from '@/components/AnimatedContent';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [services, monthlyPlans, activeCampaign, domainExtensions] = await Promise.all([
    getAllServices(false),
    getMonthlyPlans(false),
    getActiveCampaign(),
    getDomainExtensions(),
  ]);

  const hasCampaign = Boolean(activeCampaign);
  const domainService = services.find((s) => s.slug === 'domain-registration') ?? null;
  const databaseService = services.find((s) => s.slug === 'database-hosting') ?? null;
  const hostingService = services.find((s) => s.slug === 'web-hosting') ?? null;

  const domainBasicPrice = domainService?.packages[0]?.price_inr ?? 650;
  const dbBasic = databaseService?.packages[0];
  const dbPricing = dbBasic
    ? getEffectivePackagePrice(dbBasic, hasCampaign)
    : { effectivePrice: 8000, originalPrice: null, discountPercent: null };

  const directoryServices = services.slice(0, 8);

  return (
    <div>
      {/* 1. HERO SECTION — Split Editorial Composition */}
      <section className="bg-[#FFFFFF] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0f3460]">
                  WEB INFRASTRUCTURE, SIMPLIFIED
                </span>
                {activeCampaign && (
                  <span className="bg-[#16213e] text-[#efc07b] text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-0.5 rounded">
                    {activeCampaign.headline}
                  </span>
                )}
              </div>

              <HeroTitle />

              <p className="text-[17px] leading-relaxed text-[#64748B] max-w-[52ch]">
                Domains, hosting, databases and cloud services built to keep your applications
                running.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 bg-[#0f3460] text-[#FFFFFF] px-6 py-3.5 rounded-md text-[14px] font-semibold hover:bg-[#16213e] transition-colors"
                >
                  Explore services
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-6 py-3.5 rounded-md text-[14px] font-semibold hover:bg-[#EEF1F6] transition-colors"
                >
                  View pricing
                </Link>
              </div>

              <div className="pt-6 border-t border-[#E2E6EE] flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-[#2D3748]">
                <span>Domain services</span>
                <span className="text-[#E2E6EE]">·</span>
                <span>Web hosting</span>
                <span className="text-[#E2E6EE]">·</span>
                <span>Database management</span>
                <span className="text-[#E2E6EE]">·</span>
                <span>Cloud infrastructure</span>
                <span className="text-[#E2E6EE]">·</span>
                <span>Security configuration</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <AnimatedContent>
                <HeroInfrastructureSvg />
              </AnimatedContent>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B — DATABASE HOSTING (Midnight Navy Feature Section) */}
      <section className="bg-[#1a1a2e] text-[#FFFFFF] border-b border-[#16213e]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                {dbPricing.discountPercent && (
                  <span className="bg-[#0f3460] text-[#FFFFFF] text-[11px] font-semibold uppercase tracking-[0.08em] px-3 py-1 rounded">
                    BLACK FRIDAY SALE
                  </span>
                )}
                {dbPricing.discountPercent && (
                  <span className="bg-[#efc07b] text-[#1a1a2e] text-[11px] font-bold uppercase tracking-[0.06em] px-2.5 py-1 rounded tabular-nums">
                    SAVE {dbPricing.discountPercent}%
                  </span>
                )}
              </div>

              <h2 className="font-display text-[36px] sm:text-[44px] font-bold leading-[1.1] tracking-[-0.02em]">
                Your data. Ready for growth.
              </h2>

              <p className="text-[16px] leading-relaxed text-[#CBD5E1] max-w-[52ch]">
                Power your applications with managed database hosting. Get our Basic database
                hosting package for {formatINR(dbPricing.effectivePrice)}/year during the Black
                Friday sale.
              </p>

              <div className="flex flex-wrap items-baseline gap-4 pt-2 tabular-nums">
                {dbPricing.originalPrice && (
                  <span className="text-[20px] text-[#94A3B8] line-through">
                    {formatINR(dbPricing.originalPrice)}/year
                  </span>
                )}
                <span className="font-display text-[40px] font-bold text-[#FFFFFF]">
                  {formatINR(dbPricing.effectivePrice)}
                  <span className="text-[16px] font-normal text-[#efc07b]">/year</span>
                </span>
              </div>

              <div className="pt-2">
                <Link
                  href="/services/database-hosting"
                  className="inline-flex items-center gap-2 bg-[#FFFFFF] text-[#1a1a2e] px-6 py-3.5 rounded-md text-[14px] font-semibold hover:bg-[#efc07b] transition-colors"
                >
                  Explore database hosting
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <DatabaseNodesSvg />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION C — DOMAIN SEARCH (Light Neutral Band) */}
      <section className="bg-[#EEF1F6] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
                Domain Registration
              </p>
              <h2 className="font-display text-[34px] sm:text-[40px] font-bold text-[#1a1a2e]">
                Start with a name.
              </h2>
              <p className="text-[15px] leading-relaxed text-[#2D3748] max-w-[50ch]">
                Find your domain and start building. Minimum domain registration package starts at{' '}
                <strong className="text-[#1a1a2e]">{formatINR(domainBasicPrice)}/year</strong>.
              </p>
              <HeroDomainSearch />
              <p className="text-[12px] text-[#64748B]">
                Indicative first-year rates shown. Renewal pricing is listed separately and may
                differ from year two onward.
              </p>
            </div>

            <div className="lg:col-span-6 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg divide-y divide-[#E2E6EE]">
              {domainExtensions.map((row) => (
                <div key={row.ext} className="px-6 py-5 flex items-center justify-between">
                  <div>
                    <span className="font-display text-[20px] font-bold text-[#1a1a2e]">
                      {row.ext}
                    </span>
                    <p className="text-[13px] text-[#64748B]">{row.desc}</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="font-display text-[19px] font-bold text-[#0f3460]">
                      {formatINR(row.first_year_inr)}/year
                    </span>
                    <p className="text-[11px] text-[#64748B]">
                      Renewal: {formatINR(row.renewal_inr)}/year
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DOMAIN + DATABASE CROSS-SELL */}
      <section className="bg-[#F6F7FA] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-8">
          <div className="space-y-2">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
              Essential Stack
            </p>
            <h2 className="font-display text-[32px] font-bold text-[#1a1a2e]">
              Everything your application needs.
            </h2>
          </div>

          <CrossSellBlock
            domainService={domainService}
            databaseService={databaseService}
            domainPrice={domainBasicPrice}
            dbEffectivePrice={dbPricing.effectivePrice}
            dbOriginalPrice={dbPricing.originalPrice}
            dbDiscountPct={dbPricing.discountPercent}
          />
        </div>
      </section>

      {/* SECTION A — EDITORIAL SERVICE DIRECTORY */}
      <section className="bg-[#FFFFFF] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
            <div className="lg:col-span-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
                Service Directory
              </p>
              <h2 className="font-display text-[32px] font-bold text-[#1a1a2e] mt-2">
                30 technology services in one catalog.
              </h2>
            </div>
            <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <p className="text-[15px] text-[#64748B] max-w-[46ch]">
                Select Basic, Standard, or Premium directly from the marketplace and attach your
                project details before checkout.
              </p>
              <Link
                href="/services"
                className="text-[14px] font-semibold text-[#0f3460] hover:underline shrink-0"
              >
                Explore all {services.length} services →
              </Link>
            </div>
          </div>

          <div className="border-t border-[#E2E6EE]">
            {directoryServices.map((svc, idx) => {
              const basic = svc.packages[0];
              const p = basic ? getEffectivePackagePrice(basic, hasCampaign) : null;
              return (
                <Link
                  key={svc.id}
                  href={`/services/${svc.slug}`}
                  className="group grid grid-cols-1 md:grid-cols-12 gap-4 py-5 border-b border-[#E2E6EE] items-center hover:bg-[#EEF1F6] px-3 transition-colors"
                >
                  <div className="md:col-span-1 text-[13px] font-semibold text-[#0f3460] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="md:col-span-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                      {svc.category}
                    </span>
                    <p className="font-display text-[17px] font-semibold text-[#1a1a2e] group-hover:text-[#0f3460]">
                      {svc.name}
                    </p>
                  </div>
                  <div className="md:col-span-6 text-[14px] text-[#64748B]">
                    {svc.short_desc}
                  </div>
                  <div className="md:col-span-2 md:text-right tabular-nums">
                    {basic && p && (
                      <div className="inline-flex flex-col md:items-end">
                        {p.originalPrice && (
                          <span className="text-[11px] text-[#64748B] line-through">
                            {formatINR(p.originalPrice)}
                          </span>
                        )}
                        <span className="text-[15px] font-bold text-[#1a1a2e]">
                          {formatINR(p.effectivePrice)}{' '}
                          <span className="text-[12px] font-normal text-[#64748B]">
                            {formatBillingSuffix(basic.billing_frequency)}
                          </span>
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION D — WEB HOSTING (Wide Visual Section) */}
      <section className="bg-[#F6F7FA] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <ServerRackSvg />
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
                Web Hosting
              </p>
              <h2 className="font-display text-[32px] font-bold text-[#1a1a2e]">
                Predictable compute and NVMe server containers.
              </h2>
              <p className="text-[15px] leading-relaxed text-[#64748B] max-w-[54ch]">
                Every hosting package specifies exact CPU, RAM, NVMe storage, and monthly
                bandwidth allocations—never vague unlimited claims.
              </p>
              <ul className="space-y-2.5 text-[14px] text-[#2D3748]">
                {[
                  'Basic: 10 GB NVMe, 100 GB bandwidth — ₹1,500/year',
                  'Standard: 35 GB NVMe, 350 GB bandwidth — ₹3,600/year',
                  'Premium: 100 GB NVMe, 1 TB bandwidth — ₹7,200/year',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#0f3460] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  href="/services/web-hosting"
                  className="inline-flex items-center gap-2 bg-[#16213e] text-[#FFFFFF] px-5 py-3 rounded-md text-[14px] font-semibold hover:bg-[#0f3460] transition-colors"
                >
                  Configure Web Hosting →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRICING */}
      <section className="bg-[#FFFFFF] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-8">
          <div className="space-y-2">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
              Featured Pricing
            </p>
            <h2 className="font-display text-[32px] font-bold text-[#1a1a2e]">
              Monthly subscriptions &amp; annual hosting.
            </h2>
          </div>

          <HomePricingPreview
            monthlyPlans={monthlyPlans}
            hostingService={hostingService}
            hasActiveCampaign={hasCampaign}
          />
        </div>
      </section>

      {/* SECTION E — HOW IT WORKS */}
      <section className="bg-[#EEF1F6] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
              How It Works
            </p>
            <h2 className="font-display text-[32px] font-bold text-[#1a1a2e] mt-1">
              Four steps from selection to active project.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                num: '01',
                title: 'Choose a service',
                body: 'Browse 30 infrastructure, development, database, and security services.',
              },
              {
                num: '02',
                title: 'Select a package',
                body: 'Pick Basic, Standard, or Premium and attach your project details.',
              },
              {
                num: '03',
                title: 'Complete checkout',
                body: 'Review itemized annual, monthly, and one-time totals cleanly.',
              },
              {
                num: '04',
                title: 'Manage your project',
                body: 'Track applications, renewals, and PDF invoices in your dashboard.',
              },
            ].map((step) => (
              <div key={step.num} className="border-t-2 border-[#0f3460] pt-4 space-y-2">
                <span className="font-display text-[24px] font-bold text-[#0f3460] tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-display text-[18px] font-semibold text-[#1a1a2e]">
                  {step.title}
                </h3>
                <p className="text-[14px] text-[#2D3748] leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION F — WHY WEBGRID */}
      <section className="bg-[#FFFFFF] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
                Why WEBGRID
              </p>
              <h2 className="font-display text-[32px] font-bold text-[#1a1a2e]">
                Built for clarity, control, and predictable billing.
              </h2>
              <p className="text-[15px] text-[#64748B] leading-relaxed max-w-[46ch]">
                WEBGRID separates monthly, annual, and one-time charges, links every order to
                your project metadata, and gives you full visibility in one control panel.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E2E6EE] border-t border-b border-[#E2E6EE]">
              {[
                {
                  title: 'Transparent promotional pricing',
                  desc: 'Original and promotional prices are only shown when an authorized campaign is active, reverting automatically at expiry.',
                },
                {
                  title: 'Project-linked service provisioning',
                  desc: 'Capture website URLs, database engines, and technical requirements directly in your cart.',
                },
                {
                  title: 'Automated renewal calculation',
                  desc: 'Exact next payment dates are computed from activation date and billing frequency with no surprise auto-charges.',
                },
              ].map((item) => (
                <div key={item.title} className="py-5 space-y-1">
                  <h3 className="font-display text-[18px] font-semibold text-[#1a1a2e]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] text-[#64748B] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#F6F7FA] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
                FAQ
              </p>
              <h2 className="font-display text-[32px] font-bold text-[#1a1a2e] mt-2">
                Common questions.
              </h2>
            </div>
            <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#E2E6EE] rounded-lg px-6">
              <HomeFaq />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION G — FINAL CTA (Midnight Navy Closing Section) */}
      <section className="bg-[#1a1a2e] text-[#FFFFFF]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2">
            <h2 className="font-display text-[34px] sm:text-[42px] font-bold tracking-[-0.02em]">
              Build what comes next.
            </h2>
            <p className="text-[16px] text-[#CBD5E1] max-w-[50ch]">
              Explore 30 infrastructure services, configure your project, and launch with
              WEBGRID.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/services"
              className="bg-[#0f3460] text-[#FFFFFF] px-7 py-3.5 rounded-md text-[14px] font-semibold hover:bg-[#efc07b] hover:text-[#1a1a2e] transition-colors"
            >
              Get started
            </Link>
            <Link
              href="/contact"
              className="border border-[#efc07b] text-[#efc07b] px-6 py-3.5 rounded-md text-[14px] font-semibold hover:bg-[#16213e] transition-colors"
            >
              Contact support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
