'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { EMPTY_PROJECT_DETAILS, useApp } from '@/components/Providers';
import { calculateCoreBundleDiscount } from '@/lib/pricing-utils';

const PROJECT_TYPES = [
  'Business Website',
  'E-commerce Website',
  'Web Application',
  'SaaS Platform',
  'Portfolio Website',
  'Blog / Content Website',
  'Database Project',
  'Other',
];

const PROJECT_STATUSES = [
  'Already Live',
  'Under Development',
  'New Project',
  'Migration Required',
  'Existing Website Needs Maintenance',
];

function formatInr(n: number) {
  return `₹${n.toLocaleString('en-IN')}`;
}

function billingText(freq: string) {
  if (freq === 'annual') return 'Annual';
  if (freq === 'monthly') return 'Monthly';
  return 'One-time';
}

export default function CartPage() {
  const router = useRouter();
  const {
    user,
    cart,
    cartLoading,
    updatePackageInCart,
    removeFromCart,
    projectDetails,
    savedProjects,
    setProjectDetailsLocal,
    saveProjectDetails,
  } = useApp();

  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const annualTotal = cart
    .filter((i) => i.billing_frequency === 'annual')
    .reduce((s, i) => s + i.price_inr, 0);
  const monthlyTotal = cart
    .filter((i) => i.billing_frequency === 'monthly')
    .reduce((s, i) => s + i.price_inr, 0);
  const oneTimeTotal = cart
    .filter((i) => i.billing_frequency === 'one-time')
    .reduce((s, i) => s + i.price_inr, 0);
  const subtotal = annualTotal + monthlyTotal + oneTimeTotal;
  const bundleDiscount = calculateCoreBundleDiscount(cart);
  const grandTotal = Math.max(0, subtotal - bundleDiscount);

  // Detect which service-specific requirement groups are relevant to the cart
  const slugs = useMemo(() => cart.map((c) => c.service_slug || ''), [cart]);
  const hasDatabase = slugs.some((s) =>
    [
      'database-hosting',
      'database-migration',
      'database-backup-automation',
      'database-performance-optimisation',
      'data-migration-synchronisation',
      'database-security-audit',
    ].includes(s)
  );
  const hasHosting = slugs.some((s) =>
    ['web-hosting', 'vps-server-setup-management', 'cloud-server-migration'].includes(s)
  );
  const hasDomain = slugs.some((s) =>
    ['domain-registration', 'dns-management-configuration'].includes(s)
  );
  const hasSsl = slugs.some((s) =>
    ['ssl-security', 'malware-detection-cleanup', 'website-firewall-configuration'].includes(s)
  );
  const hasApi = slugs.some((s) =>
    [
      'api-integration',
      'payment-gateway-integration',
      'third-party-software-integration',
      'email-server-configuration',
    ].includes(s)
  );

  const updateField = (field: string, value: string) => {
    setProjectDetailsLocal({
      ...projectDetails,
      [field]: value,
    });
  };

  const updateReq = (key: string, value: string) => {
    setProjectDetailsLocal({
      ...projectDetails,
      service_requirements: {
        ...(projectDetails.service_requirements || {}),
        [key]: value,
      },
    });
  };

  const handleSelectSavedProject = (projectIdStr: string) => {
    if (!projectIdStr) {
      setProjectDetailsLocal(EMPTY_PROJECT_DETAILS);
      return;
    }
    const found = savedProjects.find((p) => p.id === Number(projectIdStr));
    if (!found) return;
    let reqs = {};
    try {
      reqs = JSON.parse(found.service_requirements_json || '{}');
    } catch {
      reqs = {};
    }
    setProjectDetailsLocal({
      project_id: found.id,
      project_name: found.project_name,
      website_url: found.website_url,
      project_type: found.project_type,
      project_status: found.project_status,
      project_description: found.project_description,
      service_requirements: reqs,
    });
  };

  const validateProject = (): boolean => {
    setValidationError(null);
    if (!projectDetails.project_name.trim()) {
      setValidationError('Please enter your Project / Website Name.');
      return false;
    }
    const url = projectDetails.website_url.trim();
    if (url && !/^https?:\/\/.+/i.test(url)) {
      setValidationError(
        'Website URL must start with http:// or https:// (or leave blank if not yet hosted).'
      );
      return false;
    }
    return true;
  };

  const handleSaveProject = async () => {
    if (!validateProject()) return;
    await saveProjectDetails(projectDetails, true);
    setSaveMessage(
      user
        ? 'Project details saved to your account.'
        : 'Project details saved for your checkout session.'
    );
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleProceedToCheckout = async () => {
    if (!validateProject()) return;
    await saveProjectDetails(projectDetails, Boolean(user));
    router.push('/checkout');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="border-b border-[#E2E6EE] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            Shopping Cart
          </p>
          <h1 className="font-display text-[34px] font-bold text-[#1a1a2e] mt-1">
            Project information &amp; selected services
          </h1>
        </div>
        <Link
          href="/services"
          className="text-[14px] font-semibold text-[#0f3460] hover:underline underline-offset-4"
        >
          Continue shopping →
        </Link>
      </div>

      {cartLoading ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-10 text-[14px] text-[#64748B]">
          Loading cart...
        </div>
      ) : cart.length === 0 ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-10 space-y-4">
          <p className="text-[16px] font-semibold text-[#1a1a2e]">Your shopping cart is empty.</p>
          <p className="text-[14px] text-[#64748B]">
            Browse our 30 infrastructure services or monthly plans to build your order.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/services"
              className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
            >
              Browse Services
            </Link>
            <Link
              href="/pricing"
              className="border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-5 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#EEF1F6] transition-colors"
            >
              View Pricing
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Project Information + Selected Services */}
          <div className="lg:col-span-8 space-y-8">
            {/* PROJECT INFORMATION */}
            <section className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E6EE] pb-4">
                <div>
                  <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e]">
                    Project Information
                  </h2>
                  <p className="text-[13px] text-[#64748B]">
                    Tell us about the website, application, or database these services are for.
                  </p>
                </div>
                {savedProjects.length > 0 && (
                  <div className="sm:w-56">
                    <label htmlFor="saved-project-select" className="sr-only">
                      Load saved project
                    </label>
                    <select
                      id="saved-project-select"
                      value={projectDetails.project_id ?? ''}
                      onChange={(e) => handleSelectSavedProject(e.target.value)}
                      className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3 py-2 text-[13px] text-[#1a1a2e]"
                    >
                      <option value="">+ New Project</option>
                      {savedProjects.map((p) => (
                        <option key={p.id} value={p.id}>
                          Load: {p.project_name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="project-name"
                    className="block text-[13px] font-medium text-[#1a1a2e] mb-1"
                  >
                    Project / Website Name *
                  </label>
                  <input
                    id="project-name"
                    type="text"
                    value={projectDetails.project_name}
                    onChange={(e) => updateField('project_name', e.target.value)}
                    placeholder="Enter your website or application name"
                    className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="website-url"
                    className="block text-[13px] font-medium text-[#1a1a2e] mb-1"
                  >
                    Website URL (leave blank if not yet hosted)
                  </label>
                  <input
                    id="website-url"
                    type="url"
                    value={projectDetails.website_url}
                    onChange={(e) => updateField('website_url', e.target.value)}
                    placeholder="https://yourwebsite.com"
                    className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="project-type"
                    className="block text-[13px] font-medium text-[#1a1a2e] mb-1"
                  >
                    Project Type
                  </label>
                  <select
                    id="project-type"
                    value={projectDetails.project_type}
                    onChange={(e) => updateField('project_type', e.target.value)}
                    className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
                  >
                    {PROJECT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="project-status"
                    className="block text-[13px] font-medium text-[#1a1a2e] mb-1"
                  >
                    Project Status
                  </label>
                  <select
                    id="project-status"
                    value={projectDetails.project_status}
                    onChange={(e) => updateField('project_status', e.target.value)}
                    className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
                  >
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="project-description"
                  className="block text-[13px] font-medium text-[#1a1a2e] mb-1"
                >
                  Project Description
                </label>
                <textarea
                  id="project-description"
                  rows={3}
                  value={projectDetails.project_description}
                  onChange={(e) => updateField('project_description', e.target.value)}
                  placeholder="Briefly describe what you need us to configure, develop or manage."
                  className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
                />
              </div>

              {/* SERVICE-SPECIFIC REQUIREMENTS */}
              {(hasDatabase || hasHosting || hasDomain || hasSsl || hasApi) && (
                <div className="pt-4 border-t border-[#DAD9D4] space-y-5">
                  <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#696969]">
                    Service-Specific Requirements
                  </p>

                  {hasDatabase && (
                    <div className="border border-[#DAD9D4] bg-[#F8F7F4] p-4 space-y-3">
                      <p className="text-[13px] font-semibold text-[#1A1A1A]">
                        Database Requirements
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Database type
                          </label>
                          <select
                            value={projectDetails.service_requirements?.db_type || 'PostgreSQL'}
                            onChange={(e) => updateReq('db_type', e.target.value)}
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          >
                            <option value="PostgreSQL">PostgreSQL</option>
                            <option value="MySQL">MySQL</option>
                            <option value="MongoDB">MongoDB</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Current database size (optional)
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.db_size || ''}
                            onChange={(e) => updateReq('db_size', e.target.value)}
                            placeholder="e.g. 2 GB"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Migration required?
                          </label>
                          <select
                            value={projectDetails.service_requirements?.db_migration || 'No'}
                            onChange={(e) => updateReq('db_migration', e.target.value)}
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {hasHosting && (
                    <div className="border border-[#DAD9D4] bg-[#F8F7F4] p-4 space-y-3">
                      <p className="text-[13px] font-semibold text-[#1A1A1A]">
                        Web Hosting Requirements
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Website platform
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.hosting_platform || ''}
                            onChange={(e) => updateReq('hosting_platform', e.target.value)}
                            placeholder="e.g. Next.js, WordPress, Node"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Expected storage
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.hosting_storage || ''}
                            onChange={(e) => updateReq('hosting_storage', e.target.value)}
                            placeholder="e.g. 20 GB"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Existing hosting provider
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.hosting_provider || ''}
                            onChange={(e) => updateReq('hosting_provider', e.target.value)}
                            placeholder="e.g. None / AWS / Shared"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {hasDomain && (
                    <div className="border border-[#DAD9D4] bg-[#F8F7F4] p-4 space-y-3">
                      <p className="text-[13px] font-semibold text-[#1A1A1A]">
                        Domain Requirements
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Preferred domain name
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.domain_preferred || ''}
                            onChange={(e) => updateReq('domain_preferred', e.target.value)}
                            placeholder="e.g. mycompany"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Domain extension
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.domain_ext || '.in'}
                            onChange={(e) => updateReq('domain_ext', e.target.value)}
                            placeholder=".in / .com / .co.in"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Registration or transfer
                          </label>
                          <select
                            value={
                              projectDetails.service_requirements?.domain_action ||
                              'New registration'
                            }
                            onChange={(e) => updateReq('domain_action', e.target.value)}
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          >
                            <option value="New registration">New registration</option>
                            <option value="Transfer">Transfer</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {hasSsl && (
                    <div className="border border-[#DAD9D4] bg-[#F8F7F4] p-4 space-y-3">
                      <p className="text-[13px] font-semibold text-[#1A1A1A]">
                        SSL &amp; Security Requirements
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Existing domain
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.ssl_domain || ''}
                            onChange={(e) => updateReq('ssl_domain', e.target.value)}
                            placeholder="e.g. example.com"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            SSL already configured?
                          </label>
                          <select
                            value={projectDetails.service_requirements?.ssl_configured || 'No'}
                            onChange={(e) => updateReq('ssl_configured', e.target.value)}
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {hasApi && (
                    <div className="border border-[#DAD9D4] bg-[#F8F7F4] p-4 space-y-3">
                      <p className="text-[13px] font-semibold text-[#1A1A1A]">
                        API &amp; Integration Requirements
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Integration type
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.api_type || ''}
                            onChange={(e) => updateReq('api_type', e.target.value)}
                            placeholder="REST / Webhook / SMTP"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Third-party platform
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.api_platform || ''}
                            onChange={(e) => updateReq('api_platform', e.target.value)}
                            placeholder="e.g. CRM, Payment, Mail"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] text-[#696969] mb-1">
                            Integration notes
                          </label>
                          <input
                            type="text"
                            value={projectDetails.service_requirements?.api_notes || ''}
                            onChange={(e) => updateReq('api_notes', e.target.value)}
                            placeholder="Key workflows needed"
                            className="w-full border border-[#DAD9D4] bg-[#FFFFFF] px-2.5 py-2"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {validationError && (
                <div className="border border-[#B91C1C] bg-[#FFFFFF] p-3 text-[13px] text-[#B91C1C]">
                  {validationError}
                </div>
              )}
              {saveMessage && (
                <div className="border border-[#0f3460] bg-[#EEF1F6] rounded-md p-3 text-[13px] text-[#1a1a2e]">
                  {saveMessage}
                </div>
              )}

              <div className="pt-1 flex items-center gap-4">
                <button
                  type="button"
                  onClick={handleSaveProject}
                  className="border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-5 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#EEF1F6] transition-colors"
                >
                  Save Project Details
                </button>
              </div>
            </section>

            {/* SELECTED SERVICES */}
            <section className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg divide-y divide-[#E2E6EE] overflow-hidden">
              <div className="px-6 py-4 bg-[#EEF1F6]">
                <h2 className="font-display text-[18px] font-semibold text-[#1a1a2e]">
                  Selected Services ({cart.length})
                </h2>
              </div>
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0f3460] bg-[#EEF1F6] px-2 py-0.5 rounded">
                      {billingText(item.billing_frequency)}
                    </span>
                    <h3 className="font-display text-[18px] font-semibold text-[#1a1a2e]">
                      {item.name}
                    </h3>

                    {item.available_packages && item.available_packages.length > 0 ? (
                      <div className="flex items-center gap-2 pt-1">
                        <label
                          htmlFor={`pkg-select-${item.id}`}
                          className="text-[12px] text-[#64748B]"
                        >
                          Edit package:
                        </label>
                        <select
                          id={`pkg-select-${item.id}`}
                          value={item.package_id ?? ''}
                          onChange={(e) =>
                            updatePackageInCart(item.id, Number(e.target.value))
                          }
                          className="border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-2.5 py-1 text-[13px] text-[#1a1a2e]"
                        >
                          {item.available_packages.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.tier_name} — {formatInr(p.price_inr)}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <p className="text-[13px] text-[#64748B]">{item.package_name}</p>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                    <div className="text-right">
                      {item.original_price_inr && item.original_price_inr > item.price_inr && (
                        <div className="flex items-center justify-end gap-2">
                          <span className="text-[12px] text-[#64748B] line-through tabular-nums">
                            {formatInr(item.original_price_inr)}
                          </span>
                          <span className="bg-[#efc07b] text-[#1a1a2e] text-[10px] font-bold uppercase px-1.5 py-0.5 rounded tabular-nums">
                            SAVE {formatInr(item.original_price_inr - item.price_inr)}
                          </span>
                        </div>
                      )}
                      <span className="font-display text-[20px] font-semibold text-[#1a1a2e] tabular-nums">
                        {formatInr(item.price_inr)}
                      </span>
                      <p className="text-[12px] text-[#64748B]">
                        {billingText(item.billing_frequency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="inline-flex items-center gap-1.5 text-[12px] text-[#64748B] hover:text-[#1a1a2e]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e] pb-3 border-b border-[#E2E6EE]">
              Cart Summary
            </h2>

            <div className="space-y-2.5 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Annual charges</span>
                <span className="font-medium text-[#1a1a2e] tabular-nums">{formatInr(annualTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Monthly charges</span>
                <span className="font-medium text-[#1a1a2e] tabular-nums">{formatInr(monthlyTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">One-time charges</span>
                <span className="font-medium text-[#1a1a2e] tabular-nums">{formatInr(oneTimeTotal)}</span>
              </div>
              <div className="pt-3 border-t border-[#E2E6EE] flex justify-between text-[15px]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatInr(subtotal)}</span>
              </div>
              {bundleDiscount > 0 && (
                <div className="flex justify-between text-[#0f3460] font-semibold">
                  <span>10-Service Core Bundle</span>
                  <span className="tabular-nums">−{formatInr(bundleDiscount)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-[#E2E6EE] flex justify-between text-[17px] font-bold text-[#1a1a2e]">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatInr(grandTotal)}</span>
              </div>
            </div>

            <p className="text-[12px] text-[#64748B]">
              Applicable taxes and promotional discounts are calculated at checkout.
            </p>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full bg-[#0f3460] text-[#FFFFFF] py-3 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
            >
              Proceed to Combined Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
