'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import type {
  MonthlyPlan,
  PromoCodeRow,
  PromotionalCampaignRow,
  ServiceWithPackages,
} from '@/lib/types';

type AdminTab =
  | 'overview'
  | 'services'
  | 'monthly'
  | 'orders'
  | 'applications'
  | 'customers'
  | 'promos'
  | 'renewals'
  | 'support';

interface AdminPayload {
  stats: {
    totalCustomers: number;
    totalOrders: number;
    completedOrders: number;
    totalApplications: number;
    totalDemoRevenue: number;
    openTickets: number;
  };
  customers: Record<string, unknown>[];
  orders: Record<string, unknown>[];
  orderItems: Record<string, unknown>[];
  applications: Record<string, unknown>[];
  transactions: Record<string, unknown>[];
  services: ServiceWithPackages[];
  monthlyPlans: MonthlyPlan[];
  promos: PromoCodeRow[];
  renewals: Record<string, unknown>[];
  supportTickets: Record<string, unknown>[];
  domainEnquiries: Record<string, unknown>[];
  taxRatePercent: number;
  paymentEnvironment: 'PREVIEW' | 'LIVE';
  campaigns: PromotionalCampaignRow[];
  domainExtensions: { ext: string; first_year_inr: number; renewal_inr: number; desc: string }[];
}

export default function AdminDashboardPage() {
  const { user, authLoading } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminPayload | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // New Service form
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcSlug, setNewSvcSlug] = useState('');
  const [newSvcCategory, setNewSvcCategory] = useState('Website Development');
  const [newSvcDesc, setNewSvcDesc] = useState('');
  const [newSvcFreq, setNewSvcFreq] = useState('one-time');
  const [newSvcPrice, setNewSvcPrice] = useState('1000');

  // New Promo form
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState('10');
  const [promoDesc, setPromoDesc] = useState('');

  // Tax rate
  const [taxRate, setTaxRate] = useState('18');

  const loadData = useCallback(async () => {
    const res = await fetch('/api/admin', { cache: 'no-store' });
    if (res.ok) {
      const json = (await res.json()) as AdminPayload;
      setData(json);
      setTaxRate(String(json.taxRatePercent));
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadData();
    }
  }, [user, loadData]);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  if (authLoading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-16 text-[14px] text-[#64748B]">
        Checking admin permissions...
      </div>
    );
  }

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-16">
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 space-y-4">
          <h1 className="font-display text-[24px] font-semibold text-[#1a1a2e]">Admin access required</h1>
          <p className="text-[14px] text-[#64748B]">
            You must be logged in with an administrator account to access this console.
          </p>
          <Link
            href="/login"
            className="inline-block bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_service',
        name: newSvcName,
        slug: newSvcSlug,
        category: newSvcCategory,
        short_desc: newSvcDesc,
        billing_frequency: newSvcFreq,
        basic_price_inr: Number(newSvcPrice),
        sort_order: (data?.services.length ?? 30) + 1,
      }),
    });
    if (res.ok) {
      setNewSvcName('');
      setNewSvcSlug('');
      setNewSvcDesc('');
      notify('Service created with Basic, Standard, and Premium tiers.');
      loadData();
    }
  };

  const handleUpdatePackage = async (
    pkgId: number,
    tierName: string,
    priceInr: number,
    originalPriceInr: number | null,
    salePriceInr: number | null,
    billingFrequency: string,
    featuresText: string,
    isActive: boolean
  ) => {
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_package',
        id: pkgId,
        tier_name: tierName,
        price_inr: priceInr,
        original_price_inr: originalPriceInr,
        sale_price_inr: salePriceInr,
        billing_frequency: billingFrequency,
        features: featuresText,
        is_active: isActive,
      }),
    });
    if (res.ok) {
      notify(`Updated ${tierName} package.`);
      loadData();
    }
  };

  const handleAddTier = async (serviceId: number) => {
    const tierName = prompt('New tier name (e.g. Enterprise):');
    const price = prompt('Price in INR:');
    if (!tierName || !price) return;
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_package',
        service_id: serviceId,
        tier_name: tierName,
        price_inr: Number(price),
        billing_frequency: 'one-time',
        features: [`${tierName} custom allocation`],
      }),
    });
    if (res.ok) {
      notify(`Added ${tierName} tier.`);
      loadData();
    }
  };

  const handleToggleService = async (svc: ServiceWithPackages) => {
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_service',
        id: svc.id,
        name: svc.name,
        category: svc.category,
        short_desc: svc.short_desc,
        billing_frequency: svc.billing_frequency,
        sort_order: svc.sort_order,
        is_active: !svc.is_active,
      }),
    });
    notify(`Service ${svc.is_active ? 'deactivated' : 'activated'}.`);
    loadData();
  };

  const handleUpdateServiceMeta = async (
    svc: ServiceWithPackages,
    category: string,
    shortDesc: string,
    sortOrder: number
  ) => {
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_service',
        id: svc.id,
        name: svc.name,
        category,
        short_desc: shortDesc,
        billing_frequency: svc.billing_frequency,
        sort_order: sortOrder,
        is_active: Boolean(svc.is_active),
      }),
    });
    notify(`Updated ${svc.name} details.`);
    loadData();
  };

  const handleDeleteService = async (id: number) => {
    if (!confirm('Delete this service permanently?')) return;
    await fetch(`/api/admin?type=service&id=${id}`, { method: 'DELETE' });
    notify('Service deleted.');
    loadData();
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_promo',
        code: promoCode,
        discount_percent: Number(promoDiscount),
        description: promoDesc,
      }),
    });
    if (res.ok) {
      setPromoCode('');
      setPromoDesc('');
      notify('Promo code created.');
      loadData();
    }
  };

  const handleSaveTax = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_tax', tax_rate_percent: Number(taxRate) }),
    });
    notify('Tax rate updated.');
    loadData();
  };

  const TABS: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'services', label: 'Services & Packages' },
    { id: 'monthly', label: 'Monthly Plans' },
    { id: 'orders', label: 'Orders & Transactions' },
    { id: 'applications', label: 'Applications' },
    { id: 'customers', label: 'Customers' },
    { id: 'promos', label: 'Payment Env, Promos & Tax' },
    { id: 'renewals', label: 'Renewals' },
    { id: 'support', label: 'Support & Enquiries' },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      <div className="bg-[#16213e] text-[#FFFFFF] p-6 rounded-lg flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#efc07b]">
            WEBGRID Operations Console
          </p>
          <h1 className="font-display text-[30px] font-bold text-[#FFFFFF] mt-1">
            Admin Dashboard
          </h1>
        </div>
        {statusMsg && (
          <div className="bg-[#0f3460] text-[#FFFFFF] border border-[#efc07b]/50 px-4 py-2 rounded-md text-[13px] font-medium">
            {statusMsg}
          </div>
        )}
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E6EE] pb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-md text-[13px] font-semibold border transition-colors ${
              tab === t.id
                ? 'bg-[#0f3460] text-[#FFFFFF] border-[#0f3460]'
                : 'bg-[#FFFFFF] text-[#1a1a2e] border-[#E2E6EE] hover:border-[#0f3460]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {!data ? (
        <div className="p-8 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg text-[14px] text-[#64748B]">
          Loading admin data...
        </div>
      ) : (
        <>
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-3 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-[#E2E6EE] overflow-hidden">
                {[
                  { label: 'Customers', value: data.stats.totalCustomers },
                  {
                    label: 'Preview Revenue',
                    value: `₹${data.stats.totalDemoRevenue.toLocaleString('en-IN')}`,
                  },
                  {
                    label: 'Orders (Completed / Total)',
                    value: `${data.stats.completedOrders} / ${data.stats.totalOrders}`,
                  },
                ].map((s) => (
                  <div key={s.label} className="p-6 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                      {s.label}
                    </p>
                    <p className="font-display text-[28px] font-bold text-[#1a1a2e] tabular-nums">
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 border border-[#E2E6EE] bg-[#EEF1F6] rounded-lg divide-x divide-[#E2E6EE] overflow-hidden">
                <div className="p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0f3460]">
                    Provisioned Applications
                  </p>
                  <p className="font-display text-[24px] font-bold text-[#1a1a2e] tabular-nums mt-1">
                    {data.stats.totalApplications}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0f3460]">
                    Open Support Tickets
                  </p>
                  <p className="font-display text-[24px] font-bold text-[#1a1a2e] tabular-nums mt-1">
                    {data.stats.openTickets}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SERVICES & PACKAGES */}
          {tab === 'services' && (
            <div className="space-y-8">
              {/* Add New Service */}
              <form
                onSubmit={handleCreateService}
                className="border border-[#E2E6EE] bg-[#FFFFFF] p-6 space-y-4"
              >
                <h2 className="font-display text-[18px] font-semibold">Add New Service</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                  <input
                    type="text"
                    placeholder="Service Name"
                    value={newSvcName}
                    onChange={(e) => setNewSvcName(e.target.value)}
                    required
                    className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[13px]"
                  />
                  <input
                    type="text"
                    placeholder="slug (e.g. cdn-setup)"
                    value={newSvcSlug}
                    onChange={(e) => setNewSvcSlug(e.target.value)}
                    required
                    className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[13px]"
                  />
                  <select
                    value={newSvcCategory}
                    onChange={(e) => setNewSvcCategory(e.target.value)}
                    className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[13px]"
                  >
                    <option value="Website Development">Website Development</option>
                    <option value="Domain & Hosting">Domain &amp; Hosting</option>
                    <option value="Database & Cloud">Database &amp; Cloud</option>
                    <option value="Security">Security</option>
                    <option value="Integrations">Integrations</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Short description"
                    value={newSvcDesc}
                    onChange={(e) => setNewSvcDesc(e.target.value)}
                    required
                    className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[13px]"
                  />
                  <select
                    value={newSvcFreq}
                    onChange={(e) => setNewSvcFreq(e.target.value)}
                    className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[13px]"
                  >
                    <option value="one-time">One-time</option>
                    <option value="annual">Annual</option>
                    <option value="monthly">Monthly</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Basic Price (INR)"
                    value={newSvcPrice}
                    onChange={(e) => setNewSvcPrice(e.target.value)}
                    required
                    className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[13px]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2 text-[13px] font-medium"
                >
                  Create Service
                </button>
              </form>

              {/* Existing Services & Editable Packages */}
              <div className="space-y-6">
                {data.services.map((svc) => (
                  <div
                    key={svc.id}
                    className="border border-[#E2E6EE] bg-[#FFFFFF] p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6EE] pb-3">
                      <div>
                        <h3 className="font-display text-[19px] font-semibold">
                          {svc.name}{' '}
                          {!svc.is_active && (
                            <span className="text-[12px] text-[#B91C1C]">(Inactive)</span>
                          )}
                        </h3>
                        <p className="text-[12px] text-[#64748B]">
                          /{svc.slug} · {svc.billing_frequency}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddTier(svc.id)}
                          className="border border-[#0f3460] px-3 py-1.5 text-[12px] font-medium"
                        >
                          + Add Tier
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleService(svc)}
                          className="border border-[#E2E6EE] px-3 py-1.5 text-[12px]"
                        >
                          {svc.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteService(svc.id)}
                          className="border border-[#E2E6EE] px-3 py-1.5 text-[12px] text-[#B91C1C]"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <ServiceMetaEditor svc={svc} onSave={handleUpdateServiceMeta} />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {svc.packages.map((pkg) => (
                        <PackageEditorCard
                          key={pkg.id}
                          pkg={pkg}
                          onSave={handleUpdatePackage}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MONTHLY PLANS */}
          {tab === 'monthly' && (
            <div className="space-y-4">
              {data.monthlyPlans.map((plan) => (
                <MonthlyPlanEditor
                  key={plan.id}
                  plan={plan}
                  onSaved={() => {
                    notify(`Updated ${plan.name} monthly plan.`);
                    loadData();
                  }}
                />
              ))}
            </div>
          )}

          {/* ORDERS & TRANSACTIONS */}
          {tab === 'orders' && (
            <div className="space-y-8">
              <div className="border border-[#E2E6EE] bg-[#FFFFFF] overflow-x-auto">
                <div className="px-5 py-3 bg-[#EEF1F6] border-b border-[#E2E6EE] font-medium text-[14px]">
                  Orders
                </div>
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E2E6EE] text-[#64748B]">
                      <th className="py-3 px-4">Order #</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Project &amp; URL</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EE]">
                    {data.orders.map((o) => {
                      let proj: Record<string, unknown> = {};
                      try {
                        proj = o.project_details_json
                          ? JSON.parse(String(o.project_details_json))
                          : {};
                      } catch {
                        proj = {};
                      }
                      const isExpanded = selectedOrderId === Number(o.id);
                      return (
                        <React.Fragment key={String(o.id)}>
                          <tr>
                            <td className="py-3 px-4 font-medium tabular-nums">
                              {String(o.order_number)}
                            </td>
                            <td className="py-3 px-4">{String(o.customer_email)}</td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#1a1a2e]">
                                {String(proj.project_name || '—')}
                              </p>
                              {Boolean(proj.website_url) && (
                                <p className="text-[11px] text-[#64748B]">
                                  {String(proj.website_url)}
                                </p>
                              )}
                            </td>
                            <td className="py-3 px-4">{String(o.payment_method)}</td>
                            <td className="py-3 px-4 tabular-nums">
                              ₹{Number(o.total_inr).toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4">{String(o.status)}</td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedOrderId(isExpanded ? null : Number(o.id))
                                }
                                className="border border-[#0f3460] px-2.5 py-1 text-[12px] font-medium"
                              >
                                {isExpanded ? 'Hide' : 'Project Details'}
                              </button>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="bg-[#F6F7FA]">
                              <td colSpan={7} className="p-5 border-t border-[#E2E6EE]">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px]">
                                  <div className="space-y-2">
                                    <p className="font-display text-[15px] font-semibold">
                                      Customer Project Information
                                    </p>
                                    <p>
                                      <span className="text-[#64748B]">Project Name:</span>{' '}
                                      {String(proj.project_name || '—')}
                                    </p>
                                    <p>
                                      <span className="text-[#64748B]">Website URL:</span>{' '}
                                      {String(proj.website_url || 'Not provided')}
                                    </p>
                                    <p>
                                      <span className="text-[#64748B]">Type:</span>{' '}
                                      {String(proj.project_type || '—')}
                                    </p>
                                    <p>
                                      <span className="text-[#64748B]">Status:</span>{' '}
                                      {String(proj.project_status || '—')}
                                    </p>
                                    <p>
                                      <span className="text-[#64748B]">Description:</span>{' '}
                                      {String(proj.project_description || '—')}
                                    </p>
                                    {Boolean(proj.service_requirements) &&
                                      Object.keys(
                                        proj.service_requirements as Record<string, string>
                                      ).length > 0 && (
                                        <div className="pt-2 border-t border-[#E2E6EE]">
                                          <p className="text-[11px] uppercase tracking-[0.06em] text-[#64748B] mb-1">
                                            Service Requirements
                                          </p>
                                          {Object.entries(
                                            proj.service_requirements as Record<string, string>
                                          ).map(([k, v]) => (
                                            <p key={k}>
                                              <span className="text-[#64748B]">{k}:</span> {v}
                                            </p>
                                          ))}
                                        </div>
                                      )}
                                  </div>
                                  <div className="space-y-2">
                                    <p className="font-display text-[15px] font-semibold">
                                      Selected Services
                                    </p>
                                    <div className="border border-[#E2E6EE] bg-[#FFFFFF] divide-y divide-[#E2E6EE]">
                                      {data.orderItems
                                        .filter((oi) => Number(oi.order_id) === Number(o.id))
                                        .map((oi) => (
                                          <div
                                            key={String(oi.id)}
                                            className="px-3 py-2 flex justify-between"
                                          >
                                            <span>
                                              {String(oi.item_name)} ({String(oi.package_name)})
                                            </span>
                                            <span className="tabular-nums font-medium">
                                              ₹{Number(oi.unit_price_inr).toLocaleString('en-IN')}
                                            </span>
                                          </div>
                                        ))}
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-x-auto">
                <div className="px-5 py-3 bg-[#EEF1F6] border-b border-[#E2E6EE] font-semibold text-[14px] text-[#1a1a2e]">
                  Payment Records
                </div>
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E2E6EE] text-[#64748B]">
                      <th className="py-3 px-4">Transaction Reference</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Payment Method</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Record Type</th>
                      <th className="py-3 px-4">Payment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EE]">
                    {data.transactions.map((t) => (
                      <tr key={String(t.id)}>
                        <td className="py-3 px-4 font-medium tabular-nums text-[#1a1a2e]">
                          {String(t.tx_ref)}
                        </td>
                        <td className="py-3 px-4">{String(t.customer_email)}</td>
                        <td className="py-3 px-4">
                          {String(t.payment_method)} ({String(t.payment_details_masked)})
                        </td>
                        <td className="py-3 px-4 tabular-nums font-medium">
                          ₹{Number(t.amount_inr).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <span className="bg-[#EEF1F6] text-[#0f3460] text-[11px] font-semibold px-2 py-0.5 rounded">
                            {t.is_demo ? 'Internal Preview' : 'Live'}
                          </span>
                        </td>
                        <td className="py-3 px-4">{String(t.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* APPLICATIONS */}
          {tab === 'applications' && (
            <div className="space-y-4">
              {data.applications.map((app) => (
                <ApplicationEditor
                  key={String(app.id)}
                  app={app}
                  onSaved={() => {
                    notify('Application status updated.');
                    loadData();
                  }}
                />
              ))}
              {data.applications.length === 0 && (
                <div className="border border-[#E2E6EE] bg-[#FFFFFF] p-6 text-[14px] text-[#64748B]">
                  No applications created yet.
                </div>
              )}
            </div>
          )}

          {/* CUSTOMERS */}
          {tab === 'customers' && (
            <div className="border border-[#E2E6EE] bg-[#FFFFFF] overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E2E6EE] bg-[#EEF1F6] text-[#64748B]">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Company</th>
                    <th className="py-3 px-4">Preview Access</th>
                    <th className="py-3 px-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EE]">
                  {data.customers.map((c) => (
                    <tr key={String(c.id)}>
                      <td className="py-3 px-4 font-medium">{String(c.name)}</td>
                      <td className="py-3 px-4">{String(c.email)}</td>
                      <td className="py-3 px-4">{String(c.role)}</td>
                      <td className="py-3 px-4">{String(c.company || '—')}</td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch('/api/admin', {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                action: 'toggle_preview_access',
                                id: c.id,
                                is_preview_authorized: !c.is_preview_authorized,
                              }),
                            });
                            notify('Updated preview account authorization.');
                            loadData();
                          }}
                          className="border border-[#E2E6EE] px-2.5 py-1 text-[12px]"
                        >
                          {c.is_preview_authorized ? 'Authorised' : 'Restricted'}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        {new Date(String(c.created_at)).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PROMOS & TAX */}
          {tab === 'promos' && (
            <div className="space-y-8">
              {/* Promotional Campaigns */}
              <div className="border border-[#E2E6EE] bg-[#FFFFFF] p-6 space-y-4">
                <h2 className="font-display text-[19px] font-semibold">
                  Promotional Campaigns &amp; Announcement Banner
                </h2>
                <p className="text-[13px] text-[#64748B]">
                  Active non-expired campaigns display above the main navigation and enable
                  original/sale price comparisons.
                </p>
                <div className="space-y-4">
                  {data.campaigns.map((camp) => (
                    <CampaignEditor
                      key={camp.id}
                      campaign={camp}
                      onSaved={() => {
                        notify(`Updated campaign "${camp.name}".`);
                        loadData();
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Domain Extension & Renewal Pricing */}
              <DomainExtensionsEditor
                initialExtensions={data.domainExtensions}
                onSaved={() => {
                  notify('Domain extension pricing & renewal rates updated.');
                  loadData();
                }}
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <form
                  onSubmit={handleCreatePromo}
                  className="border border-[#E2E6EE] bg-[#FFFFFF] p-6 space-y-4"
                >
                  <h2 className="font-display text-[18px] font-semibold">
                    Create Promotional Offer
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="CODE (e.g. SAVE20)"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      required
                      className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[13px] uppercase"
                    />
                    <input
                      type="number"
                      placeholder="Discount %"
                      value={promoDiscount}
                      onChange={(e) => setPromoDiscount(e.target.value)}
                      required
                      className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[13px]"
                    />
                    <input
                      type="text"
                      placeholder="Description"
                      value={promoDesc}
                      onChange={(e) => setPromoDesc(e.target.value)}
                      className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[13px]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2 text-[13px] font-medium"
                  >
                    Add Promo Code
                  </button>
                </form>

                <div className="border border-[#E2E6EE] bg-[#FFFFFF] divide-y divide-[#E2E6EE]">
                  {data.promos.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 flex items-center justify-between text-[14px]"
                    >
                      <div>
                        <span className="font-semibold">{p.code}</span>
                        <span className="ml-2 text-[#64748B]">({p.discount_percent}% off)</span>
                        <p className="text-[12px] text-[#64748B]">{p.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch('/api/admin', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              action: 'update_promo',
                              id: p.id,
                              is_active: !p.is_active,
                            }),
                          });
                          loadData();
                        }}
                        className="border border-[#E2E6EE] px-3 py-1 text-[12px]"
                      >
                        {p.is_active ? 'Active (Disable)' : 'Disabled (Enable)'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="border border-[#0f3460] bg-[#FFFFFF] p-6 space-y-4">
                  <h2 className="font-display text-[18px] font-semibold">
                    Payment Environment
                  </h2>
                  <p className="text-[13px] text-[#64748B]">
                    Preview Mode uses simulated internal test transactions restricted to
                    authorised preview accounts. Live Payment Mode requires a configured payment
                    gateway.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {(['PREVIEW', 'LIVE'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={async () => {
                          await fetch('/api/admin', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              action: 'update_payment_environment',
                              payment_environment: mode,
                            }),
                          });
                          notify(
                            `Switched to ${
                              mode === 'PREVIEW' ? 'Preview Mode' : 'Live Payment Mode'
                            }.`
                          );
                          loadData();
                        }}
                        className={`py-2.5 px-3 text-[13px] font-medium border ${
                          data.paymentEnvironment === mode
                            ? 'bg-[#0f3460] text-[#FFFFFF] border-[#0f3460]'
                            : 'bg-[#F6F7FA] text-[#1a1a2e] border-[#E2E6EE]'
                        }`}
                      >
                        {mode === 'PREVIEW' ? 'Preview Mode' : 'Live Payment Mode'}
                      </button>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleSaveTax}
                  className="border border-[#E2E6EE] bg-[#FFFFFF] p-6 space-y-4"
                >
                  <h2 className="font-display text-[18px] font-semibold">
                    Checkout Tax Configuration
                  </h2>
                  <div>
                    <label className="block text-[13px] font-medium mb-1">
                      Applicable Tax Rate (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={taxRate}
                      onChange={(e) => setTaxRate(e.target.value)}
                      className="w-full border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 text-[14px]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2 text-[13px] font-medium"
                  >
                    Save Tax Rate
                  </button>
                </form>
              </div>
            </div>
            </div>
          )}

          {/* RENEWALS */}
          {tab === 'renewals' && (
            <div className="border border-[#E2E6EE] bg-[#FFFFFF] overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E2E6EE] bg-[#EEF1F6] text-[#64748B]">
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Frequency</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Next Date</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EE]">
                  {data.renewals.map((r) => (
                    <tr key={String(r.id)}>
                      <td className="py-3 px-4">{String(r.customer_email)}</td>
                      <td className="py-3 px-4">
                        {String(r.service_name)} ({String(r.package_name)})
                      </td>
                      <td className="py-3 px-4">{String(r.billing_frequency)}</td>
                      <td className="py-3 px-4 tabular-nums">
                        ₹{Number(r.renewal_amount_inr).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4">
                        {r.next_payment_date
                          ? new Date(String(r.next_payment_date)).toLocaleDateString('en-IN')
                          : 'No recurring payment.'}
                      </td>
                      <td className="py-3 px-4">{String(r.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* SUPPORT & DOMAIN ENQUIRIES */}
          {tab === 'support' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="font-display text-[20px] font-semibold">Support Tickets</h2>
                {data.supportTickets.map((t) => (
                  <SupportTicketEditor
                    key={String(t.id)}
                    ticket={t}
                    onSaved={() => {
                      notify('Support ticket updated.');
                      loadData();
                    }}
                  />
                ))}
              </div>

              <div className="border border-[#E2E6EE] bg-[#FFFFFF] overflow-x-auto">
                <div className="px-5 py-3 bg-[#EEF1F6] border-b border-[#E2E6EE] font-medium text-[14px]">
                  Domain Enquiries
                </div>
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#E2E6EE] text-[#64748B]">
                      <th className="py-3 px-4">Domain</th>
                      <th className="py-3 px-4">Indicative Rate</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EE]">
                    {data.domainEnquiries.map((d) => (
                      <tr key={String(d.id)}>
                        <td className="py-3 px-4 font-medium">
                          {String(d.domain_name)}
                          {String(d.extension)}
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          ₹{Number(d.indicative_price_inr).toLocaleString('en-IN')}/yr
                        </td>
                        <td className="py-3 px-4">
                          {String(d.customer_name)} ({String(d.customer_email)})
                        </td>
                        <td className="py-3 px-4">{String(d.notes || '—')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ServiceMetaEditor({
  svc,
  onSave,
}: {
  svc: ServiceWithPackages;
  onSave: (
    svc: ServiceWithPackages,
    category: string,
    shortDesc: string,
    sortOrder: number
  ) => Promise<void>;
}) {
  const [category, setCategory] = useState(svc.category || 'Domain & Hosting');
  const [shortDesc, setShortDesc] = useState(svc.short_desc);
  const [sortOrder, setSortOrder] = useState(String(svc.sort_order));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-[12px] items-center bg-[#F6F7FA] p-3 border border-[#E2E6EE]">
      <div className="sm:col-span-3">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5"
        >
          <option value="Website Development">Website Development</option>
          <option value="Domain & Hosting">Domain &amp; Hosting</option>
          <option value="Database & Cloud">Database &amp; Cloud</option>
          <option value="Security">Security</option>
          <option value="Integrations">Integrations</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </div>
      <div className="sm:col-span-6">
        <input
          type="text"
          value={shortDesc}
          onChange={(e) => setShortDesc(e.target.value)}
          className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5"
        />
      </div>
      <div className="sm:col-span-1">
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          title="Sort Order"
          className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2 py-1.5 tabular-nums"
        />
      </div>
      <div className="sm:col-span-2">
        <button
          type="button"
          onClick={() => onSave(svc, category, shortDesc, Number(sortOrder))}
          className="w-full border border-[#0f3460] bg-[#FFFFFF] py-1.5 font-medium hover:bg-[#EEF1F6]"
        >
          Save Meta
        </button>
      </div>
    </div>
  );
}

function PackageEditorCard({
  pkg,
  onSave,
}: {
  pkg: ServiceWithPackages['packages'][number];
  onSave: (
    id: number,
    tierName: string,
    price: number,
    originalPrice: number | null,
    salePrice: number | null,
    freq: string,
    features: string,
    active: boolean
  ) => Promise<void>;
}) {
  const [tierName, setTierName] = useState(pkg.tier_name);
  const [price, setPrice] = useState(String(pkg.price_inr));
  const [origPrice, setOrigPrice] = useState(
    pkg.original_price_inr ? String(pkg.original_price_inr) : ''
  );
  const [salePrice, setSalePrice] = useState(
    pkg.sale_price_inr ? String(pkg.sale_price_inr) : ''
  );
  const [freq, setFreq] = useState<string>(pkg.billing_frequency);
  const [features, setFeatures] = useState(pkg.features.join('\n'));

  return (
    <div className="border border-[#E2E6EE] bg-[#F6F7FA] p-4 space-y-2.5 text-[13px]">
      <input
        type="text"
        value={tierName}
        onChange={(e) => setTierName(e.target.value)}
        className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5 font-medium"
      />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] uppercase text-[#64748B]">Regular Price</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5 tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase text-[#64748B]">Billing</label>
          <select
            value={freq}
            onChange={(e) => setFreq(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2 py-1.5"
          >
            <option value="annual">Annual</option>
            <option value="monthly">Monthly</option>
            <option value="one-time">One-time</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] uppercase text-[#64748B]">Original (Strike)</label>
          <input
            type="number"
            placeholder="Optional"
            value={origPrice}
            onChange={(e) => setOrigPrice(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5 tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase text-[#64748B]">Sale Price</label>
          <input
            type="number"
            placeholder="Optional"
            value={salePrice}
            onChange={(e) => setSalePrice(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5 tabular-nums"
          />
        </div>
      </div>
      <textarea
        rows={3}
        value={features}
        onChange={(e) => setFeatures(e.target.value)}
        className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5 text-[12px]"
      />
      <button
        type="button"
        onClick={() =>
          onSave(
            pkg.id,
            tierName,
            Number(price),
            origPrice ? Number(origPrice) : null,
            salePrice ? Number(salePrice) : null,
            freq,
            features,
            Boolean(pkg.is_active)
          )
        }
        className="w-full bg-[#0f3460] text-[#FFFFFF] py-1.5 text-[12px] font-medium"
      >
        Save Tier
      </button>
    </div>
  );
}

function DomainExtensionsEditor({
  initialExtensions,
  onSaved,
}: {
  initialExtensions: { ext: string; first_year_inr: number; renewal_inr: number; desc: string }[];
  onSaved: () => void;
}) {
  const [rows, setRows] = useState(initialExtensions);

  const updateRow = (idx: number, field: string, value: string | number) => {
    setRows((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r))
    );
  };

  const handleSave = async () => {
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_domain_extensions',
        domain_extensions: rows,
      }),
    });
    onSaved();
  };

  return (
    <div className="border border-[#E2E6EE] bg-[#FFFFFF] p-6 space-y-4 text-[13px]">
      <h2 className="font-display text-[19px] font-semibold">
        Domain Extension &amp; Renewal Pricing
      </h2>
      <div className="space-y-3">
        {rows.map((r, idx) => (
          <div
            key={r.ext}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-[#F6F7FA] p-3 border border-[#E2E6EE]"
          >
            <div className="sm:col-span-2 font-semibold">{r.ext}</div>
            <div className="sm:col-span-4">
              <input
                type="text"
                value={r.desc}
                onChange={(e) => updateRow(idx, 'desc', e.target.value)}
                className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[10px] uppercase text-[#64748B]">1st Year (INR)</label>
              <input
                type="number"
                value={r.first_year_inr}
                onChange={(e) => updateRow(idx, 'first_year_inr', Number(e.target.value))}
                className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5 tabular-nums"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[10px] uppercase text-[#64748B]">Renewal (INR)</label>
              <input
                type="number"
                value={r.renewal_inr}
                onChange={(e) => updateRow(idx, 'renewal_inr', Number(e.target.value))}
                className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5 tabular-nums"
              />
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={handleSave}
        className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2 text-[13px] font-medium"
      >
        Save Domain Extensions
      </button>
    </div>
  );
}

function CampaignEditor({
  campaign,
  onSaved,
}: {
  campaign: PromotionalCampaignRow;
  onSaved: () => void;
}) {
  const [name, setName] = useState(campaign.name);
  const [headline, setHeadline] = useState(campaign.headline);
  const [description, setDescription] = useState(campaign.description);
  const [badgeText, setBadgeText] = useState(campaign.badge_text);
  const [startDate, setStartDate] = useState(campaign.start_date.slice(0, 10));
  const [expiryDate, setExpiryDate] = useState(campaign.expiry_date.slice(0, 10));
  const [isActive, setIsActive] = useState(Boolean(campaign.is_active));

  const handleSave = async () => {
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_campaign',
        id: campaign.id,
        name,
        headline,
        description,
        badge_text: badgeText,
        start_date: `${startDate}T00:00:00Z`,
        expiry_date: `${expiryDate}T23:59:59Z`,
        is_active: isActive,
      }),
    });
    onSaved();
  };

  return (
    <div className="border border-[#E2E6EE] bg-[#F6F7FA] p-4 space-y-3 text-[13px]">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] uppercase text-[#64748B] mb-1">
            Campaign Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase text-[#64748B] mb-1">
            Banner Headline
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5 font-medium"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase text-[#64748B] mb-1">
            Badge Text
          </label>
          <input
            type="text"
            value={badgeText}
            onChange={(e) => setBadgeText(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5"
          />
        </div>
      </div>
      <div>
        <label className="block text-[11px] uppercase text-[#64748B] mb-1">Description</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-[11px] uppercase text-[#64748B] mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase text-[#64748B] mb-1">Expiry Date</label>
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] px-2.5 py-1.5"
          />
        </div>
        <label className="flex items-center gap-2 py-1.5">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-[#0f3460]"
          />
          <span>Active Campaign</span>
        </label>
        <button
          type="button"
          onClick={handleSave}
          className="bg-[#0f3460] text-[#FFFFFF] py-2 font-medium"
        >
          Save Campaign
        </button>
      </div>
    </div>
  );
}

function MonthlyPlanEditor({
  plan,
  onSaved,
}: {
  plan: MonthlyPlan;
  onSaved: () => void;
}) {
  const [name, setName] = useState(plan.name);
  const [price, setPrice] = useState(String(plan.price_inr));
  const [desc, setDesc] = useState(plan.description);
  const [features, setFeatures] = useState(plan.features.join('\n'));

  const handleSave = async () => {
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_monthly_plan',
        id: plan.id,
        name,
        price_inr: Number(price),
        description: desc,
        features,
        is_active: true,
      }),
    });
    onSaved();
  };

  return (
    <div className="border border-[#E2E6EE] bg-[#FFFFFF] p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start text-[13px]">
      <div className="md:col-span-3 space-y-2">
        <label className="block text-[11px] uppercase text-[#64748B]">Plan Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 font-medium"
        />
        <label className="block text-[11px] uppercase text-[#64748B]">Monthly Price (INR)</label>
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2 tabular-nums"
        />
      </div>
      <div className="md:col-span-4 space-y-2">
        <label className="block text-[11px] uppercase text-[#64748B]">Description</label>
        <textarea
          rows={4}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="w-full border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2"
        />
      </div>
      <div className="md:col-span-3 space-y-2">
        <label className="block text-[11px] uppercase text-[#64748B]">Features (1 per line)</label>
        <textarea
          rows={4}
          value={features}
          onChange={(e) => setFeatures(e.target.value)}
          className="w-full border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2"
        />
      </div>
      <div className="md:col-span-2 flex items-end h-full">
        <button
          type="button"
          onClick={handleSave}
          className="w-full bg-[#0f3460] text-[#FFFFFF] py-2.5 font-medium"
        >
          Save Plan
        </button>
      </div>
    </div>
  );
}

function ApplicationEditor({
  app,
  onSaved,
}: {
  app: Record<string, unknown>;
  onSaved: () => void;
}) {
  const [appStatus, setAppStatus] = useState(String(app.app_status || 'Awaiting Deployment'));
  const [websiteUrl, setWebsiteUrl] = useState(String(app.website_url || ''));
  const [domainStatus, setDomainStatus] = useState(String(app.domain_status || 'Not Purchased'));
  const [hostingStatus, setHostingStatus] = useState(
    String(app.hosting_status || 'Not Purchased')
  );
  const [dbStatus, setDbStatus] = useState(String(app.database_status || 'Not Purchased'));
  const [sslStatus, setSslStatus] = useState(String(app.ssl_status || 'Not Purchased'));

  const handleSave = async () => {
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_application',
        id: app.id,
        app_status: appStatus,
        website_url: websiteUrl || null,
        domain_status: domainStatus,
        hosting_status: hostingStatus,
        database_status: dbStatus,
        ssl_status: sslStatus,
      }),
    });
    onSaved();
  };

  return (
    <div className="border border-[#E2E6EE] bg-[#FFFFFF] p-5 space-y-3 text-[13px]">
      <div className="flex flex-wrap justify-between gap-2">
        <p className="font-display text-[17px] font-semibold">{String(app.app_name)}</p>
        <p className="text-[#64748B]">{String(app.customer_email)}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
        <input
          type="text"
          value={appStatus}
          onChange={(e) => setAppStatus(e.target.value)}
          placeholder="App Status"
          className="border border-[#E2E6EE] bg-[#F6F7FA] px-2.5 py-1.5"
        />
        <input
          type="text"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
          placeholder="Website URL (if deployed)"
          className="border border-[#E2E6EE] bg-[#F6F7FA] px-2.5 py-1.5"
        />
        <input
          type="text"
          value={domainStatus}
          onChange={(e) => setDomainStatus(e.target.value)}
          placeholder="Domain"
          className="border border-[#E2E6EE] bg-[#F6F7FA] px-2.5 py-1.5"
        />
        <input
          type="text"
          value={hostingStatus}
          onChange={(e) => setHostingStatus(e.target.value)}
          placeholder="Hosting"
          className="border border-[#E2E6EE] bg-[#F6F7FA] px-2.5 py-1.5"
        />
        <input
          type="text"
          value={dbStatus}
          onChange={(e) => setDbStatus(e.target.value)}
          placeholder="Database"
          className="border border-[#E2E6EE] bg-[#F6F7FA] px-2.5 py-1.5"
        />
        <input
          type="text"
          value={sslStatus}
          onChange={(e) => setSslStatus(e.target.value)}
          placeholder="SSL"
          className="border border-[#E2E6EE] bg-[#F6F7FA] px-2.5 py-1.5"
        />
      </div>
      <button
        type="button"
        onClick={handleSave}
        className="bg-[#0f3460] text-[#FFFFFF] px-4 py-1.5 text-[12px] font-medium"
      >
        Update Application
      </button>
    </div>
  );
}

function SupportTicketEditor({
  ticket,
  onSaved,
}: {
  ticket: Record<string, unknown>;
  onSaved: () => void;
}) {
  const [status, setStatus] = useState(String(ticket.status || 'OPEN'));
  const [reply, setReply] = useState(String(ticket.admin_reply || ''));

  const handleSave = async () => {
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_support',
        id: ticket.id,
        status,
        admin_reply: reply,
      }),
    });
    onSaved();
  };

  return (
    <div className="border border-[#E2E6EE] bg-[#FFFFFF] p-5 space-y-3 text-[13px]">
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <p className="font-display text-[16px] font-semibold">{String(ticket.subject)}</p>
          <p className="text-[#64748B]">
            {String(ticket.customer_name)} ({String(ticket.customer_email)})
          </p>
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-[#E2E6EE] bg-[#F6F7FA] px-2.5 py-1"
        >
          <option value="OPEN">OPEN</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="RESOLVED">RESOLVED</option>
        </select>
      </div>
      <p className="text-[#1a1a2e]">{String(ticket.message)}</p>
      <div className="flex gap-2">
        <input
          type="text"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write admin reply..."
          className="flex-1 border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-1.5"
        />
        <button
          type="button"
          onClick={handleSave}
          className="bg-[#0f3460] text-[#FFFFFF] px-4 py-1.5 font-medium"
        >
          Save
        </button>
      </div>
    </div>
  );
}
