'use client';

import React, { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';
import type { RenewalRecordRow } from '@/lib/types';

function getDaysRemaining(iso: string | null) {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export default function RenewalsPage() {
  const [renewals, setRenewals] = useState<RenewalRecordRow[] | null>(null);

  useEffect(() => {
    fetch('/api/customer?section=renewals', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setRenewals(d?.renewals || []));
  }, []);

  return (
    <DashboardShell title="Renewal Management">
      <div className="border border-[#E2E6EE] bg-[#EEF1F6] rounded-lg p-4 text-[13px] text-[#1a1a2e]">
        Recurring renewal dates are calculated from your activation date and billing frequency.
        Customers are never automatically charged.
      </div>

      {!renewals ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          Loading renewal records...
        </div>
      ) : renewals.length === 0 ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          No services found.
        </div>
      ) : (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-[#E2E6EE] bg-[#EEF1F6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#1a1a2e]">
                <th className="py-3.5 px-4">Service</th>
                <th className="py-3.5 px-4">Frequency</th>
                <th className="py-3.5 px-4">Next Payment Date</th>
                <th className="py-3.5 px-4">Renewal Amount</th>
                <th className="py-3.5 px-4">Days Remaining</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EE]">
              {renewals.map((r) => {
                const days = getDaysRemaining(r.next_payment_date);
                const isOneTime = r.billing_frequency === 'one-time';
                return (
                  <tr key={r.id} className="hover:bg-[#F6F7FA]">
                    <td className="py-4 px-4">
                      <p className="font-semibold text-[#1a1a2e]">{r.service_name}</p>
                      <p className="text-[12px] text-[#64748B]">{r.package_name}</p>
                    </td>
                    <td className="py-4 px-4 capitalize text-[#64748B]">
                      {r.billing_frequency}
                    </td>
                    <td className="py-4 px-4 text-[#2D3748]">
                      {isOneTime
                        ? 'No recurring payment.'
                        : r.next_payment_date
                        ? new Date(r.next_payment_date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="py-4 px-4 tabular-nums font-medium text-[#1a1a2e]">
                      {isOneTime
                        ? 'No recurring payment.'
                        : `₹${r.renewal_amount_inr.toLocaleString('en-IN')}`}
                    </td>
                    <td className="py-4 px-4 tabular-nums text-[#64748B]">
                      {days !== null ? `${days} days` : '—'}
                    </td>
                    <td className="py-4 px-4">
                      <span className="bg-[#EEF1F6] text-[#0f3460] text-[11px] font-semibold px-2.5 py-1 rounded">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
