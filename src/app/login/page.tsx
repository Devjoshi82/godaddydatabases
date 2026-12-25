'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/components/Providers';

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, refreshCart } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed.');
      } else {
        await refreshUser();
        await refreshCart();
        router.push(data.user.role === 'ADMIN' ? '/admin' : '/dashboard');
      }
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[520px] mx-auto px-4 py-16 lg:py-24">
      <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 space-y-6">
        <div className="space-y-2 border-b border-[#E2E6EE] pb-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            Account Access
          </p>
          <h1 className="font-display text-[28px] font-bold text-[#1a1a2e]">
            Log in to WEBGRID
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="login-password" className="text-[13px] font-medium text-[#1a1a2e]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[12px] text-[#0f3460] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
            />
          </div>

          {error && <p className="text-[13px] text-[#B91C1C]">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0f3460] text-[#FFFFFF] py-3 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] disabled:opacity-50 transition-colors"
          >
            {loading ? 'Signing in...' : 'Log In'}
          </button>
        </form>

        <div className="border-t border-[#E2E6EE] pt-5 space-y-3">
          <p className="text-[13px] text-[#64748B]">
            New to WEBGRID?{' '}
            <Link href="/signup" className="text-[#0f3460] font-semibold hover:underline">
              Create an account
            </Link>
          </p>

          <div className="border border-[#E2E6EE] bg-[#EEF1F6] rounded-md p-3.5 text-[12px] text-[#1a1a2e] space-y-1">
            <p className="font-semibold uppercase tracking-[0.06em] text-[#0f3460]">
              Preview Accounts
            </p>
            <p>Customer: customer@godaddy-infra.demo / Customer@1234</p>
            <p>Admin: admin@godaddy-infra.demo / Admin@1234</p>
          </div>
        </div>
      </div>
    </div>
  );
}
