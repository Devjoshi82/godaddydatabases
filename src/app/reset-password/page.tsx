'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function ResetPasswordForm() {
  const params = useSearchParams();
  const initialToken = params.get('token') || '';
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not reset password.');
      } else {
        setMessage(data.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 space-y-6">
      <div className="space-y-2 border-b border-[#E2E6EE] pb-5">
        <h1 className="font-display text-[26px] font-bold text-[#1a1a2e]">
          Set a new password
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="rp-token" className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
            Reset Token
          </label>
          <input
            id="rp-token"
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
            className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
          />
        </div>
        <div>
          <label htmlFor="rp-password" className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
            New Password (minimum 6 characters)
          </label>
          <input
            id="rp-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
          />
        </div>

        {error && <p className="text-[13px] text-[#B91C1C]">{error}</p>}
        {message && (
          <p className="text-[13px] border border-[#0f3460] bg-[#EEF1F6] rounded-md p-3 text-[#1a1a2e]">
            {message}{' '}
            <Link href="/login" className="underline font-semibold text-[#0f3460]">
              Go to Login
            </Link>
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0f3460] text-[#FFFFFF] py-3 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] disabled:opacity-50 transition-colors"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="max-w-[520px] mx-auto px-4 py-16 lg:py-24">
      <Suspense fallback={<div className="p-8 border border-[#DAD9D4]">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
