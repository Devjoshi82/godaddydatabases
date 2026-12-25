'use client';

import React, { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { BrandLogo } from '@/components/BrandLogo';
import { downloadInvoicePdf, type EnrichedInvoice } from '@/lib/pdf-invoice';
import type { OrderItemRow } from '@/lib/types';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<EnrichedInvoice[] | null>(null);

  useEffect(() => {
    fetch('/api/customer?section=invoices', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setInvoices(d?.invoices || []));
  }, []);

  return (
    <DashboardShell title="Invoices">
      {!invoices ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          Loading invoices...
        </div>
      ) : invoices.length === 0 ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          No invoices generated yet.
        </div>
      ) : (
        <div className="space-y-8">
          {invoices.map((inv) => {
            let items: OrderItemRow[] = [];
            try {
              items = JSON.parse(inv.items_json || '[]');
            } catch {
              items = [];
            }

            let project: { project_name?: string; website_url?: string } = {};
            if (inv.project_details_json) {
              try {
                project = JSON.parse(inv.project_details_json);
              } catch {
                project = {};
              }
            }

            return (
              <div
                key={inv.id}
                className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-hidden"
              >
                {/* Midnight Navy Header */}
                <div className="bg-[#1a1a2e] text-[#FFFFFF] px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <BrandLogo dark />
                    <p className="text-[12px] text-[#E2E8F0]">
                      Digital Infrastructure &amp; Technology Services
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[11px] uppercase tracking-[0.08em] text-[#efc07b] font-semibold">
                      Invoice
                    </p>
                    <p className="font-display text-[22px] font-bold tabular-nums">
                      {inv.invoice_number}
                    </p>
                  </div>
                </div>

                {/* Status Strip */}
                <div className="bg-[#EEF1F6] border-b border-[#E2E6EE] px-6 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <span className="font-semibold text-[#1a1a2e]">
                    Payment status: Internal Preview Record (No funds collected)
                  </span>
                  <span className="text-[#0f3460] font-medium tabular-nums">
                    Transaction reference: {inv.tx_ref}
                  </span>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  {/* Customer & Project Metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-[#E2E6EE] text-[13px]">
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                        Billed To
                      </p>
                      <p className="font-semibold text-[15px] text-[#1a1a2e]">
                        {inv.customer_name}
                      </p>
                      <p className="text-[#2D3748]">{inv.customer_email}</p>
                      {inv.customer_company && (
                        <p className="text-[#64748B]">{inv.customer_company}</p>
                      )}
                      {inv.customer_address && (
                        <p className="text-[#64748B]">{inv.customer_address}</p>
                      )}
                    </div>

                    <div className="space-y-1 md:text-right">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                        Invoice &amp; Project Details
                      </p>
                      <p className="text-[#2D3748]">
                        <span className="text-[#64748B]">Issue date:</span>{' '}
                        {new Date(inv.purchase_date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="text-[#2D3748]">
                        <span className="text-[#64748B]">Payment method:</span>{' '}
                        {inv.payment_method || 'Card payment'}
                      </p>
                      {project.project_name && (
                        <p className="text-[#1a1a2e] font-medium">
                          <span className="text-[#64748B] font-normal">Project:</span>{' '}
                          {project.project_name}
                        </p>
                      )}
                      {project.website_url && (
                        <p className="text-[#0f3460]">{project.website_url}</p>
                      )}
                    </div>
                  </div>

                  {/* Line Items Table */}
                  <div className="overflow-x-auto border border-[#E2E6EE] rounded-md">
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="bg-[#EEF1F6] border-b border-[#E2E6EE] text-[11px] uppercase tracking-[0.06em] text-[#1a1a2e]">
                          <th className="py-3 px-4 font-semibold">Service</th>
                          <th className="py-3 px-4 font-semibold">Package</th>
                          <th className="py-3 px-4 font-semibold">Billing Frequency</th>
                          <th className="py-3 px-4 font-semibold text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E6EE]">
                        {items.map((item, idx) => (
                          <tr key={idx}>
                            <td className="py-3.5 px-4 font-medium text-[#1a1a2e]">
                              {item.item_name}
                            </td>
                            <td className="py-3.5 px-4 text-[#64748B]">{item.package_name}</td>
                            <td className="py-3.5 px-4 capitalize text-[#64748B]">
                              {item.billing_frequency}
                            </td>
                            <td className="py-3.5 px-4 text-right font-semibold text-[#1a1a2e] tabular-nums">
                              ₹{Number(item.unit_price_inr).toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals & PDF Action */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-2">
                    <div className="space-y-1.5 text-[14px] min-w-[240px]">
                      <div className="flex justify-between text-[#64748B]">
                        <span>Subtotal</span>
                        <span className="tabular-nums">
                          ₹{inv.subtotal_inr.toLocaleString('en-IN')}
                        </span>
                      </div>
                      {inv.discount_inr > 0 && (
                        <div className="flex justify-between text-[#0f3460] font-medium">
                          <span>Discounts</span>
                          <span className="tabular-nums">
                            −₹{inv.discount_inr.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#64748B]">
                        <span>Taxes</span>
                        <span className="tabular-nums">
                          ₹{inv.tax_inr.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-[17px] font-bold text-[#1a1a2e] pt-2 border-t border-[#E2E6EE]">
                        <span>Grand Total</span>
                        <span className="tabular-nums">
                          ₹{inv.total_inr.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5 print:hidden">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-4 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#EEF1F6] transition-colors"
                      >
                        <Printer className="w-4 h-4" />
                        Print
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadInvoicePdf(inv)}
                        className="inline-flex items-center gap-2 bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#1a1a2e] transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Download PDF Invoice
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
