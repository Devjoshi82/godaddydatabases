'use client';

import React, { useState } from 'react';
import { useApp } from './Providers';

const EXTENSIONS = [
  { ext: '.in', price: 599, note: 'Indicative 1st-year rate' },
  { ext: '.com', price: 1199, note: 'Indicative 1st-year rate' },
  { ext: '.co.in', price: 499, note: 'Indicative 1st-year rate' },
  { ext: '.org', price: 1299, note: 'Indicative 1st-year rate' },
  { ext: '.net', price: 1349, note: 'Indicative 1st-year rate' },
];

export function DomainEnquiryClient() {
  const { user } = useApp();
  const [domainInput, setDomainInput] = useState('');
  const [extension, setExtension] = useState('.in');
  const [searchedDomain, setSearchedDomain] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedExt = EXTENSIONS.find((e) => e.ext === extension) ?? EXTENSIONS[0];

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = domainInput.trim().toLowerCase().replace(/\.(in|com|co\.in|org|net)$/i, '');
    if (!clean) return;
    setSearchedDomain(`${clean}${extension}`);
    setResultMsg(null);
    setErrorMsg(null);
  };

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setResultMsg(null);

    try {
      const res = await fetch('/api/domain-enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain_name: searchedDomain || domainInput,
          extension,
          customer_name: customerName || user?.name,
          customer_email: customerEmail || user?.email,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not submit enquiry.');
      } else {
        setResultMsg(data.message);
        setNotes('');
      }
    } catch {
      setErrorMsg('Network error submitting enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Domain Search Interface */}
      <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-[22px] font-semibold text-[#1a1a2e]">
            Domain search &amp; enquiry
          </h2>
          <p className="text-[14px] text-[#64748B]">
            Live registrar integration is not connected. Use this tool to preview indicative
            first-year pricing and submit a domain enquiry.
          </p>
        </div>

        <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label htmlFor="domain-name-input" className="sr-only">
              Domain name
            </label>
            <input
              id="domain-name-input"
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="Enter desired domain name (e.g. mycompany)"
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-4 py-3 text-[15px] text-[#1a1a2e]"
              required
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="domain-ext-select" className="sr-only">
              Extension
            </label>
            <select
              id="domain-ext-select"
              value={extension}
              onChange={(e) => setExtension(e.target.value)}
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-4 py-3 text-[15px] text-[#1a1a2e]"
            >
              {EXTENSIONS.map((e) => (
                <option key={e.ext} value={e.ext}>
                  {e.ext} — ₹{e.price}/yr
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full bg-[#0f3460] text-[#FFFFFF] py-3 px-4 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
            >
              Check Indicative Rate
            </button>
          </div>
        </form>

        {searchedDomain && (
          <div className="border border-[#E2E6EE] bg-[#EEF1F6] rounded-lg p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E6EE]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
                  Enquiry Target (Availability Verified Manually)
                </p>
                <p className="font-display text-[22px] font-bold text-[#1a1a2e] mt-0.5">
                  {searchedDomain}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="font-display text-[20px] font-bold text-[#1a1a2e] tabular-nums">
                  ₹{selectedExt.price.toLocaleString('en-IN')}/year
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Indicative first-year price · Renewal rates may differ
                </p>
              </div>
            </div>

            <form onSubmit={handleEnquiry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={customerName || user?.name || ''}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className="w-full border border-[#E2E6EE] bg-[#FFFFFF] rounded-md px-3.5 py-2.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={customerEmail || user?.email || ''}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                    className="w-full border border-[#E2E6EE] bg-[#FFFFFF] rounded-md px-3.5 py-2.5 text-[14px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Need DNS setup and web hosting attached"
                  className="w-full border border-[#E2E6EE] bg-[#FFFFFF] rounded-md px-3.5 py-2.5 text-[14px]"
                />
              </div>

              {errorMsg && <p className="text-[13px] text-[#B91C1C]">{errorMsg}</p>}
              {resultMsg && (
                <p className="text-[13px] text-[#1a1a2e] border border-[#0f3460] bg-[#FFFFFF] rounded-md p-3">
                  {resultMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="bg-[#0f3460] text-[#FFFFFF] px-6 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Submitting...' : 'Submit Domain Enquiry'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
