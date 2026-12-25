'use client';

import React, { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';
import { useApp } from '@/components/Providers';

export default function AccountSettingsPage() {
  const { refreshUser } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [address, setAddress] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/customer?section=profile', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.profile) {
          setName(d.profile.name || '');
          setEmail(d.profile.email || '');
          setPhone(d.profile.phone || '');
          setCompany(d.profile.company || '');
          setAddress(d.profile.address || '');
        }
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await fetch('/api/customer', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, company, address }),
    });
    if (res.ok) {
      await refreshUser();
      setSaved(true);
    }
  };

  return (
    <DashboardShell title="Account Settings">
      <form
        onSubmit={handleSave}
        className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 sm:p-8 space-y-5 max-w-[640px]"
      >
        <div>
          <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
            Email (read-only)
          </label>
          <input
            type="email"
            value={email}
            disabled
            className="w-full border border-[#E2E6EE] bg-[#EEF1F6] rounded-md px-3.5 py-2.5 text-[14px] text-[#64748B]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">Company</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
            />
          </div>
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
            Billing Address
          </label>
          <textarea
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
          />
        </div>

        {saved && (
          <p className="text-[13px] border border-[#0f3460] bg-[#EEF1F6] rounded-md p-3 text-[#1a1a2e]">
            Profile settings updated.
          </p>
        )}

        <button
          type="submit"
          className="bg-[#0f3460] text-[#FFFFFF] px-6 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
        >
          Save Profile
        </button>
      </form>
    </DashboardShell>
  );
}
