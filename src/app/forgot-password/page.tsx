'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [demoToken, setDemoToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setDemoToken(null);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(data.message);
      if (data.demoResetToken) {
        setDemoToken(data.demoResetToken);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[520px] mx-auto px-4 py-16 lg:py-24">
      <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 space-y-6">
        <div className="space-y-2 border-b border-[#E2E6EE] pb-5">
          <h1 className="font-display text-[26px] font-bold text-[#1a1a2e]">
            Reset your password
          </h1>
          <p className="text-[14px] text-[#64748B]">
            Enter your account email address to generate a password reset token.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fp-email" className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
              Email Address
            </label>
            <input
              id="fp-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0f3460] text-[#FFFFFF] py-3 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] disabled:opacity-50 transition-colors"
          >
            {loading ? 'Generating...' : 'Send Reset Link'}
          </button>
        </form>

        {message && (
          <div className="border border-[#E2E6EE] bg-[#EEF1F6] rounded-md p-4 text-[13px] space-y-2 text-[#1a1a2e]">
            <p>{message}</p>
            {demoToken && (
              <p>
                Reset link:{' '}
                <Link
                  href={`/reset-password?token=${demoToken}`}
                  className="underline font-semibold text-[#0f3460]"
                >
                  Open Reset Password →
                </Link>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
