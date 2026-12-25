'use client';

import React, { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';
import type { DemoTransactionRow } from '@/lib/types';

export default function PaymentsPage() {
  const [transactions, setTransactions] = useState<DemoTransactionRow[] | null>(null);

  useEffect(() => {
    fetch('/api/customer?section=orders', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setTransactions(d?.transactions || []));
  }, []);

  return (
    <DashboardShell title="Billing History">
      {!transactions ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          Loading billing history...
        </div>
      ) : transactions.length === 0 ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          No payment records found.
        </div>
      ) : (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-[#E2E6EE] bg-[#EEF1F6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#1a1a2e]">
                <th className="py-3.5 px-4">Transaction Reference</th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4">Details</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EE]">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-[#F6F7FA]">
                  <td className="py-4 px-4 font-semibold text-[#1a1a2e] tabular-nums">
                    {t.tx_ref}
                  </td>
                  <td className="py-4 px-4 text-[#2D3748]">{t.payment_method}</td>
                  <td className="py-4 px-4 text-[#64748B]">{t.payment_details_masked}</td>
                  <td className="py-4 px-4 font-semibold text-[#1a1a2e] tabular-nums">
                    ₹{t.amount_inr.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-block bg-[#EEF1F6] text-[#0f3460] text-[11px] font-semibold px-2.5 py-1 rounded">
                      {t.is_demo
                        ? 'Preview Record (No Funds Collected)'
                        : t.status === 'SUCCESS'
                        ? 'Paid'
                        : 'Processing'}
                    </span>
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
