import React from 'react';
import Link from 'next/link';
import type { PromotionalCampaignRow } from '@/lib/types';

export function AnnouncementBanner({
  campaign,
}: {
  campaign: PromotionalCampaignRow | null;
}) {
  if (!campaign) return null;

  const expiryFormatted = new Date(campaign.expiry_date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="bg-[#16213e] text-[#FFFFFF] border-b border-[#1a1a2e] print:hidden">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="bg-[#efc07b] text-[#1a1a2e] text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-0.5 rounded">
            {campaign.badge_text}
          </span>
          <span className="font-display font-semibold tracking-[0.04em] uppercase text-[#FFFFFF]">
            {campaign.headline}
          </span>
          <span className="text-[#CBD5E1] hidden md:inline">{campaign.description}</span>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="text-[12px] text-[#CBD5E1]">Valid until {expiryFormatted}</span>
          <Link
            href={campaign.cta_href || '/services'}
            className="bg-[#FFFFFF] text-[#1a1a2e] px-3 py-1 rounded text-[12px] font-semibold hover:bg-[#efc07b] transition-colors"
          >
            {campaign.cta_text || 'Explore offers →'}
          </Link>
        </div>
      </div>
    </div>
  );
}
