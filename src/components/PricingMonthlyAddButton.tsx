'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from './Providers';
import type { MonthlyPlan } from '@/lib/types';

export function PricingMonthlyAddButton({ plan }: { plan: MonthlyPlan }) {
  const { addToCart } = useApp();
  const [added, setAdded] = useState(false);

  const handleAdd = async () => {
    await addToCart({
      id: Date.now(),
      item_type: 'monthly_plan',
      service_id: null,
      package_id: null,
      monthly_plan_id: plan.id,
      service_slug: plan.slug,
      name: `${plan.name} Monthly Plan`,
      package_name: 'Monthly Subscription',
      price_inr: plan.price_inr,
      billing_frequency: 'monthly',
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleAdd}
        className="w-full bg-[#0f3460] text-[#FFFFFF] py-2.5 px-4 rounded-md text-[13px] font-semibold hover:bg-[#1a1a2e] transition-colors"
      >
        {added ? 'Added to Cart ✓' : `Select ${plan.name}`}
      </button>
      {added && (
        <Link
          href="/cart"
          className="block w-full text-center border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] py-2 rounded-md text-[13px] font-semibold hover:bg-[#EEF1F6]"
        >
          View Cart →
        </Link>
      )}
    </div>
  );
}
