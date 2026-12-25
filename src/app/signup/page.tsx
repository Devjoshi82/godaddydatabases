'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/components/Providers';

export default function SignupPage() {
  const router = useRouter();
  const { refreshUser, refreshCart } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, company, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create account.');
      } else {
        await refreshUser();
        await refreshCart();
        router.push('/dashboard');
      }
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[540px] mx-auto px-4 py-16 lg:py-20">
      <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-8 space-y-6">
        <div className="space-y-2 border-b border-[#E2E6EE] pb-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            Registration
          </p>
          <h1 className="font-display text-[28px] font-bold text-[#1a1a2e]">
            Create a customer account
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="su-name" className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
              Full Name
            </label>
            <input
              id="su-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
            />
          </div>

          <div>
            <label htmlFor="su-email" className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
              Email Address
            </label>
            <input
              id="su-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="su-company" className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
                Company (optional)
              </label>
              <input
                id="su-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
              />
            </div>
            <div>
              <label htmlFor="su-phone" className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
                Phone (optional)
              </label>
              <input
                id="su-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3.5 py-2.5 text-[14px] text-[#1a1a2e]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="su-password" className="block text-[13px] font-medium text-[#1a1a2e] mb-1">
              Password (minimum 6 characters)
            </label>
            <input
              id="su-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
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
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-[13px] text-[#64748B] border-t border-[#E2E6EE] pt-4">
          Already have an account?{' '}
          <Link href="/login" className="text-[#0f3460] font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
