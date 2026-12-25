'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DashboardShell } from '@/components/DashboardShell';
import { useApp } from '@/components/Providers';
import type { ApplicationRow } from '@/lib/types';

type AppWithOrder = ApplicationRow & { order_number?: string };

export default function MyAppsPage() {
  const router = useRouter();
  const { saveProjectDetails } = useApp();
  const [apps, setApps] = useState<AppWithOrder[] | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadApps = useCallback(() => {
    fetch('/api/customer?section=apps', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setApps(d?.apps || []));
  }, []);

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const handleAddServicesToProject = async (app: AppWithOrder) => {
    let reqs = {};
    try {
      reqs = JSON.parse(app.service_requirements_json || '{}');
    } catch {
      reqs = {};
    }
    await saveProjectDetails(
      {
        project_id: app.project_id ?? null,
        project_name: app.app_name,
        website_url: app.website_url || '',
        project_type: app.project_type || 'Business Website',
        project_status: app.project_status || 'Under Development',
        project_description: app.project_description || '',
        service_requirements: reqs,
      },
      true
    );
    router.push('/services');
  };

  return (
    <DashboardShell title="My Apps">
      {!apps ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 text-[14px] text-[#64748B]">
          Loading applications...
        </div>
      ) : apps.length === 0 ? (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 space-y-4">
          <p className="text-[15px] font-semibold text-[#1a1a2e]">No applications provisioned yet.</p>
          <p className="text-[14px] text-[#64748B]">
            Complete a checkout to generate your website infrastructure application record.
          </p>
          <Link
            href="/services"
            className="inline-block bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
          >
            Explore Services
          </Link>
        </div>
      ) : (
        <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg divide-y divide-[#E2E6EE]">
          {apps.map((app) => {
            let packages: string[] = [];
            try {
              packages = JSON.parse(app.selected_packages_json || '[]');
            } catch {
              packages = [];
            }

            return (
              <div key={app.id} className="p-5 sm:p-6 space-y-4 hover:bg-[#F6F7FA]/50 transition-colors">
                {/* Compact hPanel Top Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-[19px] font-bold text-[#1a1a2e]">
                        {app.app_name}
                      </h2>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0f3460] bg-[#EEF1F6] px-2 py-0.5 rounded">
                        {app.project_type || 'Business Website'}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#1a1a2e] border border-[#E2E6EE] bg-[#FFFFFF] px-2 py-0.5 rounded">
                        {app.project_status || app.app_status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#64748B]">
                      <span>
                        URL:{' '}
                        <strong className="text-[#2D3748] font-medium">
                          {app.website_url ? app.website_url : 'Awaiting Deployment'}
                        </strong>
                      </span>
                      {app.order_number && (
                        <span className="tabular-nums">Order: {app.order_number}</span>
                      )}
                      <span>
                        Purchased:{' '}
                        {new Date(app.purchase_date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      {app.next_payment_date && (
                        <span className="text-[#1a1a2e] font-medium">
                          Renewal:{' '}
                          {new Date(app.next_payment_date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick Management Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingId(editingId === app.id ? null : app.id)}
                      className="bg-[#0f3460] text-[#FFFFFF] px-3.5 py-2 rounded-md text-[12px] font-semibold hover:bg-[#1a1a2e] transition-colors"
                    >
                      {editingId === app.id ? 'Close Editor' : 'Manage / Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddServicesToProject(app)}
                      className="border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-3.5 py-2 rounded-md text-[12px] font-semibold hover:bg-[#EEF1F6] transition-colors"
                    >
                      + Add Services
                    </button>
                    {app.website_url ? (
                      <a
                        href={app.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="border border-[#E2E6EE] bg-[#FFFFFF] text-[#1a1a2e] px-3.5 py-2 rounded-md text-[12px] font-medium hover:border-[#0f3460]"
                      >
                        Visit Website ↗
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="border border-[#E2E6EE] bg-[#F6F7FA] text-[#64748B] px-3.5 py-2 rounded-md text-[12px] font-medium cursor-not-allowed"
                      >
                        Awaiting Deployment
                      </button>
                    )}
                  </div>
                </div>

                {app.project_description && (
                  <p className="text-[13px] text-[#2D3748] max-w-[65ch]">
                    {app.project_description}
                  </p>
                )}

                {/* Dense Infrastructure Status Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[12px]">
                  {[
                    { label: 'Domain', val: app.domain_status },
                    { label: 'Hosting', val: app.hosting_status },
                    { label: 'Database', val: app.database_status },
                    { label: 'SSL', val: app.ssl_status },
                  ].map((st) => (
                    <div
                      key={st.label}
                      className="border border-[#E2E6EE] bg-[#FFFFFF] rounded px-3 py-2 flex items-center justify-between"
                    >
                      <span className="text-[#64748B] font-medium">{st.label}</span>
                      <span className="font-semibold text-[#1a1a2e]">{st.val}</span>
                    </div>
                  ))}
                </div>

                {/* Purchased Packages */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] mr-1">
                    Packages:
                  </span>
                  {packages.map((p) => (
                    <span
                      key={p}
                      className="text-[11px] border border-[#E2E6EE] bg-[#EEF1F6] rounded px-2 py-0.5 text-[#1a1a2e] font-medium"
                    >
                      {p}
                    </span>
                  ))}
                </div>

                {/* Edit Project Details Form */}
                {editingId === app.id && (
                  <EditAppProjectForm
                    app={app}
                    onCancel={() => setEditingId(null)}
                    onSaved={() => {
                      setEditingId(null);
                      loadApps();
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}

function EditAppProjectForm({
  app,
  onCancel,
  onSaved,
}: {
  app: AppWithOrder;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [appName, setAppName] = useState(app.app_name);
  const [websiteUrl, setWebsiteUrl] = useState(app.website_url || '');
  const [projectType, setProjectType] = useState(app.project_type || 'Business Website');
  const [projectStatus, setProjectStatus] = useState(app.project_status || 'New Project');
  const [projectDesc, setProjectDesc] = useState(app.project_description || '');
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const res = await fetch('/api/customer', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_app_project',
        app_id: app.id,
        app_name: appName,
        website_url: websiteUrl,
        project_type: projectType,
        project_status: projectStatus,
        project_description: projectDesc,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setErr(d.error || 'Could not update project details.');
      return;
    }
    onSaved();
  };

  return (
    <form
      onSubmit={handleSave}
      className="border border-[#E2E6EE] bg-[#F6F7FA] rounded-lg p-5 space-y-4 text-[13px]"
    >
      <p className="font-display text-[16px] font-semibold text-[#1a1a2e]">Edit Project Details</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[12px] text-[#64748B] mb-1">Project Name</label>
          <input
            type="text"
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            required
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] rounded-md px-3 py-2 text-[#1a1a2e]"
          />
        </div>
        <div>
          <label className="block text-[12px] text-[#64748B] mb-1">Website URL</label>
          <input
            type="url"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://yourwebsite.com"
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] rounded-md px-3 py-2 text-[#1a1a2e]"
          />
        </div>
        <div>
          <label className="block text-[12px] text-[#64748B] mb-1">Project Type</label>
          <select
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] rounded-md px-3 py-2 text-[#1a1a2e]"
          >
            <option>Business Website</option>
            <option>E-commerce Website</option>
            <option>Web Application</option>
            <option>SaaS Platform</option>
            <option>Portfolio Website</option>
            <option>Blog / Content Website</option>
            <option>Database Project</option>
            <option>Other</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] text-[#64748B] mb-1">Current Status</label>
          <select
            value={projectStatus}
            onChange={(e) => setProjectStatus(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#FFFFFF] rounded-md px-3 py-2 text-[#1a1a2e]"
          >
            <option>Already Live</option>
            <option>Under Development</option>
            <option>New Project</option>
            <option>Migration Required</option>
            <option>Existing Website Needs Maintenance</option>
          </select>
        </div>
      </div>
      <div>
        <label className="block text-[12px] text-[#64748B] mb-1">Description</label>
        <textarea
          rows={2}
          value={projectDesc}
          onChange={(e) => setProjectDesc(e.target.value)}
          className="w-full border border-[#E2E6EE] bg-[#FFFFFF] rounded-md px-3 py-2 text-[#1a1a2e]"
        />
      </div>
      {err && <p className="text-[#B91C1C]">{err}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          className="bg-[#0f3460] text-[#FFFFFF] px-4 py-2 rounded-md font-semibold hover:bg-[#1a1a2e] transition-colors"
        >
          Save Changes
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="border border-[#E2E6EE] bg-[#FFFFFF] text-[#1a1a2e] px-4 py-2 rounded-md"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
