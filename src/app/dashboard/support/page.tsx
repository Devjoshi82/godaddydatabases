'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';
import type { SupportTicketRow } from '@/lib/types';

export default function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicketRow[] | null>(null);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Technical');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = useCallback(() => {
    fetch('/api/customer?section=support', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setTickets(d?.tickets || []));
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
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
      if (res.ok) {
        setSubject('');
        setMessage('');
        loadTickets();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell title="Support">
      <form
        onSubmit={handleCreate}
        className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 space-y-4"
      >
        <h2 className="font-display text-[18px] font-semibold text-[#1a1a2e]">
          Open a support ticket
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2 text-[14px] text-[#1a1a2e]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2 text-[14px] text-[#1a1a2e]"
            >
              <option>Technical</option>
              <option>Domains &amp; DNS</option>
              <option>Billing</option>
              <option>Deployment</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#1a1a2e] mb-1">Message</label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2 text-[14px] text-[#1a1a2e]"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#1a1a2e] transition-colors"
        >
          {submitting ? 'Submitting...' : 'Create Ticket'}
        </button>
      </form>

      <div className="space-y-4">
        {!tickets ? (
          <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 text-[14px] text-[#64748B]">
            Loading tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 text-[14px] text-[#64748B]">
            No support tickets yet.
          </div>
        ) : (
          tickets.map((t) => (
            <div key={t.id} className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-5 space-y-2">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-[17px] font-semibold text-[#1a1a2e]">
                  {t.subject}
                </h3>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] bg-[#EEF1F6] text-[#0f3460] px-2.5 py-1 rounded">
                  {t.status}
                </span>
              </div>
              <p className="text-[12px] text-[#64748B]">
                {t.category} · {new Date(t.created_at).toLocaleDateString('en-IN')}
              </p>
              <p className="text-[14px] text-[#2D3748] pt-1">{t.message}</p>
              {t.admin_reply && (
                <div className="mt-3 border-t border-[#E2E6EE] pt-3 bg-[#EEF1F6] rounded-md p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0f3460]">
                    Operations Reply
                  </p>
                  <p className="text-[14px] text-[#1a1a2e] mt-1">{t.admin_reply}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
