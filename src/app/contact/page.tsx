'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/Providers';

export default function ContactPage() {
  const { user } = useApp();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Infrastructure Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please log in to submit a tracked support ticket in your dashboard.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_ticket',
          subject,
          category,
          message,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || 'Could not submit ticket.');
      } else {
        setDone(true);
        setSubject('');
        setMessage('');
      }
    } catch {
      setError('Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            Contact &amp; Support
          </p>
          <h1 className="font-display text-[38px] font-bold tracking-[-0.02em] text-[#1a1a2e]">
            Technical support and enquiries.
          </h1>
          <p className="text-[15px] leading-relaxed text-[#64748B] max-w-[50ch]">
            Submit a support request directly to your customer account, or reach our operations
            desk at support@webgrid.in.
          </p>
          <div className="border-t border-[#E2E6EE] pt-5 space-y-2 text-[14px]">
            <p className="font-semibold text-[#1a1a2e]">Operations Hours</p>
            <p className="text-[#64748B]">Monday – Saturday, 09:00 – 19:00 IST</p>
          </div>
        </div>

        <div className="lg:col-span-7 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 sm:p-8">
          <h2 className="font-display text-[22px] font-semibold text-[#1a1a2e] mb-6">
            Send a support request
          </h2>
          {!user && (
            <div className="mb-6 border border-[#E2E6EE] bg-[#EEF1F6] rounded-md p-4 text-[14px] text-[#1a1a2e]">
              <Link href="/login" className="underline font-semibold text-[#0f3460]">
                Log in
              </Link>{' '}
              to attach this request to your customer dashboard and track replies.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
              >
                <option>Infrastructure Enquiry</option>
                <option>Domain &amp; DNS</option>
                <option>Database &amp; Backups</option>
                <option>Billing &amp; Invoices</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                placeholder="Brief summary of your request"
                className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
                Message
              </label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                placeholder="Describe your domain, hosting, or database requirements..."
                className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
              />
            </div>

            {error && <p className="text-[13px] text-[#B91C1C]">{error}</p>}
            {done && (
              <p className="text-[13px] border border-[#0f3460] bg-[#EEF1F6] rounded-md p-3 text-[#1a1a2e]">
                Support ticket created. View status in{' '}
                <Link href="/dashboard/support" className="underline font-semibold text-[#0f3460]">
                  Dashboard → Support
                </Link>
                .
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#0f3460] text-[#FFFFFF] px-6 py-3 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Sending...' : 'Submit Ticket'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
