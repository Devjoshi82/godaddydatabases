'use client';

import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

const FAQS = [
  {
    q: 'Are domain prices fixed for renewals?',
    a: 'No. Listed domain prices (.in at ₹599/year, .com at ₹1,199/year, .co.in at ₹499/year) are indicative first-year registration rates. Standard registry renewal fees apply from the second year.',
  },
  {
    q: 'Can I combine annual, monthly, and one-time services in one order?',
    a: 'Yes. The shopping cart and consolidated checkout support mixing annual infrastructure services, monthly plans, and one-time setup packages. Annual, monthly, and one-time charges are itemized separately.',
  },
  {
    q: 'How does the Black Friday Database Hosting offer work?',
    a: 'During the active Black Friday Extended campaign, the Basic Database Hosting annual package is available at ₹6,000/year instead of the regular ₹8,000/year (25% off). When the campaign expires, regular pricing restores automatically.',
  },
  {
    q: 'How are renewal dates calculated?',
    a: 'Recurring services calculate the next payment date directly from your activation date. For example, an annual service activated on 6 December 2026 renews on 6 December 2027. One-time services have no recurring payment.',
  },
  {
    q: 'What happens after checkout completes?',
    a: 'Your WEBGRID customer dashboard immediately records the purchased services, project details, renewal schedule, and consolidated PDF invoice.',
  },
];

export function HomeFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="border-t border-[#E2E6EE]">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q} className="border-b border-[#E2E6EE]">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full py-5 flex items-center justify-between gap-6 text-left group"
              aria-expanded={isOpen}
            >
              <span className="font-display text-[17px] font-semibold text-[#1a1a2e] group-hover:text-[#0f3460] transition-colors">
                {item.q}
              </span>
              <span className="shrink-0 text-[#0f3460]">
                {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>
            {isOpen && (
              <div className="pb-5 pr-8">
                <p className="text-[15px] leading-relaxed text-[#64748B] max-w-[65ch]">
                  {item.a}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
