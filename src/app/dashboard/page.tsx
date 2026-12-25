'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/DashboardShell';
import type { DemoTransactionRow, RenewalRecordRow } from '@/lib/types';

interface OverviewData {
  stats: {
    totalApplications: number;
    activeServices: number;
    totalOrders: number;
    pendingOrders: number;
  };
  upcomingRenewals: RenewalRecordRow[];
  recentTransactions: DemoTransactionRow[];
}

export default function DashboardOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    fetch('/api/customer?section=overview', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d));
  }, []);

  return (
    <DashboardShell title="Overview">
      {!data ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          Loading overview...
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg divide-y md:divide-y-0 md:divide-x divide-[#E2E6EE] overflow-hidden">
            {[
              { label: 'Total Applications', value: data.stats.totalApplications },
              { label: 'Active Services', value: data.stats.activeServices },
              { label: 'Total Orders', value: data.stats.totalOrders },
              { label: 'Pending Orders', value: data.stats.pendingOrders },
            ].map((s) => (
              <div key={s.label} className="p-5 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  {s.label}
                </p>
                <p className="font-display text-[28px] font-bold text-[#1a1a2e] tabular-nums">
                  {s.value}
                </p>
              </div>
            ))}
          </div>

          {/* Upcoming Renewals */}
          <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E6EE] bg-[#EEF1F6] flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold text-[#1a1a2e]">
                Upcoming Renewals
              </h2>
              <Link
                href="/dashboard/renewals"
                className="text-[13px] font-semibold text-[#0f3460] hover:underline"
              >
                View all
              </Link>
            </div>
            {data.upcomingRenewals.length === 0 ? (
              <div className="p-6 text-[14px] text-[#64748B]">
                No upcoming recurring renewals scheduled.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E6EE]">
                {data.upcomingRenewals.map((r) => (
                  <div
                    key={r.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[14px]"
                  >
                    <div>
                      <p className="font-semibold text-[#1a1a2e]">{r.service_name}</p>
                      <p className="text-[12px] text-[#64748B]">{r.package_name}</p>
                    </div>
                    <div className="sm:text-right">
                      <p className="font-semibold text-[#1a1a2e] tabular-nums">
                        ₹{r.renewal_amount_inr.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[12px] text-[#64748B]">
                        Due{' '}
                        {r.next_payment_date
                          ? new Date(r.next_payment_date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })
                          : '—'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Billing Activity */}
          <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E6EE] bg-[#EEF1F6] flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold text-[#1a1a2e]">
                Recent Billing Activity
              </h2>
              <Link
                href="/dashboard/payments"
                className="text-[13px] font-semibold text-[#0f3460] hover:underline"
              >
                View all
              </Link>
            </div>
            {data.recentTransactions.length === 0 ? (
              <div className="p-6 text-[14px] text-[#64748B]">
                No payment records yet.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E6EE]">
                {data.recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[14px]"
                  >
                    <div>
                      <p className="font-semibold text-[#1a1a2e] tabular-nums">{tx.tx_ref}</p>
                      <p className="text-[12px] text-[#64748B]">{tx.payment_method}</p>
                    </div>
                    <div className="sm:text-right">
                      <p className="font-semibold text-[#1a1a2e] tabular-nums">
                        ₹{tx.amount_inr.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[12px] text-[#0f3460] font-medium">
                        {tx.is_demo ? 'Preview Record' : tx.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
