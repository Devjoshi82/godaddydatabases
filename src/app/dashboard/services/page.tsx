'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/DashboardShell';
import type { PurchasedServiceRow } from '@/lib/types';

export default function MyServicesPage() {
  const [services, setServices] = useState<PurchasedServiceRow[] | null>(null);

  useEffect(() => {
    fetch('/api/customer?section=services', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setServices(d?.services || []));
  }, []);

  return (
    <DashboardShell title="My Services">
      <div className="flex flex-wrap justify-between items-center gap-3 border border-[#E2E6EE] bg-[#EEF1F6] rounded-lg p-4">
        <p className="text-[14px] text-[#1a1a2e] font-medium">
          Need additional infrastructure modules?
        </p>
        <Link
          href="/services"
          className="bg-[#0f3460] text-[#FFFFFF] px-4 py-2 rounded-md text-[13px] font-semibold hover:bg-[#1a1a2e] transition-colors"
        >
          Purchase Additional Services
        </Link>
      </div>

      {!services ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          Loading services...
        </div>
      ) : services.length === 0 ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          No purchased services found.
        </div>
      ) : (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-[#E2E6EE] bg-[#EEF1F6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#1a1a2e]">
                <th className="py-3.5 px-4">Service</th>
                <th className="py-3.5 px-4">Package</th>
                <th className="py-3.5 px-4">Purchase Date</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Billing</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Renewal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EE]">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-[#F6F7FA]">
                  <td className="py-4 px-4 font-semibold text-[#1a1a2e]">{s.service_name}</td>
                  <td className="py-4 px-4 text-[#64748B]">{s.package_name}</td>
                  <td className="py-4 px-4 text-[#64748B]">
                    {new Date(s.purchase_date).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-4 px-4 font-medium text-[#1a1a2e] tabular-nums">
                    ₹{s.amount_inr.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-4 capitalize text-[#64748B]">{s.billing_frequency}</td>
                  <td className="py-4 px-4">
                    <span className="bg-[#EEF1F6] text-[#0f3460] text-[11px] font-semibold px-2.5 py-1 rounded">
                      {s.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-[#64748B]">
                    {s.next_payment_date
                      ? `${new Date(s.next_payment_date).toLocaleDateString('en-IN')} (₹${s.renewal_amount_inr.toLocaleString('en-IN')})`
                      : 'No recurring payment.'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
