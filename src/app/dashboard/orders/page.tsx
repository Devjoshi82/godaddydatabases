'use client';

import React, { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';
import type { OrderRow } from '@/lib/types';

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);

  useEffect(() => {
    fetch('/api/customer?section=orders', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setOrders(d?.orders || []));
  }, []);

  return (
    <DashboardShell title="My Orders">
      {!orders ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          No orders yet.
        </div>
      ) : (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-[#E2E6EE] bg-[#EEF1F6] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#1a1a2e]">
                <th className="py-3.5 px-4">Order Reference</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EE]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F6F7FA]">
                  <td className="py-4 px-4 font-semibold text-[#1a1a2e] tabular-nums">
                    {o.order_number}
                  </td>
                  <td className="py-4 px-4 text-[#64748B]">
                    {new Date(o.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-4 px-4 text-[#2D3748]">{o.payment_method}</td>
                  <td className="py-4 px-4 font-semibold text-[#1a1a2e] tabular-nums">
                    ₹{o.total_inr.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-block bg-[#EEF1F6] text-[#0f3460] text-[11px] font-semibold px-2.5 py-1 rounded">
                      {o.status === 'COMPLETED' ? 'Order Confirmed' : 'Pending Payment'}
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
