'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useApp } from '@/components/Providers';
import type { DemoTransactionRow, OrderItemRow, OrderRow } from '@/lib/types';

interface PaymentPayload {
  transaction: DemoTransactionRow;
  order: OrderRow;
  items: OrderItemRow[];
  invoice: { id: number; invoice_number: string } | null;
}

export default function PaymentProcessingPage({
  params,
}: {
  params: { txRef: string };
}) {
  const { refreshCart } = useApp();
  const [data, setData] = useState<PaymentPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/payments/${params.txRef}`, { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Unable to load transaction.');
        return;
      }
      setData(json);
      if (json.transaction?.status === 'SUCCESS') {
        await refreshCart();
      }
    } catch {
      setError('Connection error.');
    }
  }, [params.txRef, refreshCart]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (!data || data.transaction.status === 'SUCCESS') return;

    const poller = setInterval(() => {
      fetchStatus();
    }, 4000);

    return () => clearInterval(poller);
  }, [data, fetchStatus]);

  if (error) {
    return (
      <div className="max-w-[680px] mx-auto px-4 py-16">
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 space-y-4">
          <h1 className="font-display text-[24px] font-semibold text-[#1a1a2e]">Payment Unavailable</h1>
          <p className="text-[14px] text-[#64748B]">{error}</p>
          <Link href="/checkout" className="text-[#0f3460] font-semibold underline text-[14px]">
            Return to Checkout
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-[680px] mx-auto px-4 py-16">
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          Loading payment status...
        </div>
      </div>
    );
  }

  const { transaction, order, items, invoice } = data;
  const isSuccess = transaction.status === 'SUCCESS';

  return (
    <div className="max-w-[760px] mx-auto px-4 py-14 lg:py-20">
      <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 sm:p-10 space-y-8">
        <div className="border-b border-[#E2E6EE] pb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            {isSuccess ? 'Order confirmation' : 'Processing payment'}
          </span>
          <span className="text-[13px] font-medium text-[#1a1a2e] tabular-nums">
            Transaction reference: {transaction.tx_ref}
          </span>
        </div>

        {!isSuccess ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Loader2 className="w-7 h-7 animate-spin text-[#0f3460] shrink-0" />
              <h1 className="font-display text-[26px] sm:text-[30px] font-bold text-[#1a1a2e]">
                Waiting while your payment is being processed...
              </h1>
            </div>

            <div className="flex items-center gap-2 text-[15px] text-[#64748B]">
              <span>Please keep this window open while we confirm your transaction</span>
              <span className="inline-flex text-[#0f3460] font-semibold" aria-hidden="true">
                <span className="dot-1">.</span>
                <span className="dot-2">.</span>
                <span className="dot-3">.</span>
              </span>
            </div>

            {/* Indefinite Looping Progress Bar */}
            <div className="border border-[#E2E6EE] bg-[#EEF1F6] rounded-md p-5">
              <div className="w-full h-2 bg-[#E2E6EE] rounded overflow-hidden">
                <div className="h-2 bg-[#0f3460] rounded indeterminate-bar" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-[14px]">
              <div className="border border-[#E2E6EE] rounded-md p-4">
                <p className="text-[11px] uppercase tracking-[0.06em] text-[#64748B]">
                  Payment method
                </p>
                <p className="font-medium text-[#1a1a2e] mt-1">{transaction.payment_method}</p>
              </div>
              <div className="border border-[#E2E6EE] rounded-md p-4">
                <p className="text-[11px] uppercase tracking-[0.06em] text-[#64748B]">
                  Order amount
                </p>
                <p className="font-medium text-[#1a1a2e] mt-1 tabular-nums">
                  ₹{transaction.amount_inr.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="border border-[#E2E6EE] rounded-md p-4">
                <p className="text-[11px] uppercase tracking-[0.06em] text-[#64748B]">
                  Order reference
                </p>
                <p className="font-medium text-[#1a1a2e] mt-1 tabular-nums">
                  {order.order_number}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="w-8 h-8 text-[#0f3460] shrink-0 mt-1" />
              <div className="space-y-1">
                <h1 className="font-display text-[28px] sm:text-[32px] font-semibold text-[#1a1a2e]">
                  Payment successful
                </h1>
                <p className="text-[15px] text-[#64748B]">
                  Order confirmation — your services have been recorded in your account.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-[#E2E6EE] bg-[#F6F7FA] rounded-lg p-5 text-[14px]">
              <div>
                <p className="text-[11px] uppercase tracking-[0.06em] text-[#64748B]">
                  Order reference
                </p>
                <p className="font-medium text-[#1a1a2e] mt-0.5 tabular-nums">
                  {order.order_number}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.06em] text-[#64748B]">
                  Transaction reference
                </p>
                <p className="font-medium text-[#1a1a2e] mt-0.5 tabular-nums">
                  {transaction.tx_ref}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.06em] text-[#64748B]">
                  Order date
                </p>
                <p className="font-medium text-[#1a1a2e] mt-0.5">
                  {new Date(transaction.completed_at || transaction.started_at).toLocaleDateString(
                    'en-IN',
                    { day: 'numeric', month: 'long', year: 'numeric' }
                  )}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.06em] text-[#64748B]">
                  Payment method
                </p>
                <p className="font-medium text-[#1a1a2e] mt-0.5">
                  {transaction.payment_method} ({transaction.payment_details_masked})
                </p>
              </div>
            </div>

            <div className="border border-[#E2E6EE] rounded-lg divide-y divide-[#E2E6EE] overflow-hidden">
              <div className="px-5 py-3 bg-[#EEF1F6] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1a1a2e]">
                Purchased services
              </div>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-3.5 flex items-center justify-between text-[14px]"
                >
                  <div>
                    <span className="font-medium text-[#1a1a2e]">{item.item_name}</span>
                    <span className="text-[#64748B] ml-2">({item.package_name})</span>
                  </div>
                  <span className="font-medium text-[#1a1a2e] tabular-nums">
                    ₹{item.unit_price_inr.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
              <div className="px-5 py-4 flex items-center justify-between bg-[#F6F7FA] font-semibold text-[#1a1a2e]">
                <span>Amount</span>
                <span className="tabular-nums">
                  ₹{transaction.amount_inr.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {invoice && (
                <Link
                  href="/dashboard/invoices"
                  className="bg-[#0f3460] text-[#FFFFFF] px-6 py-3 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
                >
                  View Invoice ({invoice.invoice_number})
                </Link>
              )}
              <Link
                href="/dashboard"
                className="border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-6 py-3 rounded-md text-[14px] font-semibold hover:bg-[#EEF1F6] transition-colors"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
