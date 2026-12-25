'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function HeroDomainSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [ext, setExt] = useState('.in');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    router.push(
      `/domain-hosting${clean ? `?domain=${encodeURIComponent(clean)}&ext=${encodeURIComponent(ext)}` : ''}`
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#E2E6EE] bg-[#FFFFFF] p-1.5 rounded-lg flex flex-col sm:flex-row gap-1.5 max-w-[620px]"
    >
      <div className="flex-1 flex items-center pl-3">
        <Search className="w-4 h-4 text-[#0f3460] shrink-0 mr-2" />
        <label htmlFor="hero-domain-search" className="sr-only">
          Enter your preferred domain name
        </label>
        <input
          id="hero-domain-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter your preferred domain name"
          className="w-full py-2.5 text-[14px] text-[#1a1a2e] bg-transparent focus:outline-none placeholder:text-[#64748B]"
        />
      </div>
      <div className="flex gap-1.5">
        <select
          aria-label="Domain extension"
          value={ext}
          onChange={(e) => setExt(e.target.value)}
          className="border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-2.5 rounded-md text-[13px] font-medium text-[#1a1a2e]"
        >
          <option value=".in">.in — ₹599/yr</option>
          <option value=".com">.com — ₹1,199/yr</option>
          <option value=".co.in">.co.in — ₹499/yr</option>
        </select>
        <button
          type="submit"
          className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#16213e] transition-colors whitespace-nowrap"
        >
          Search
        </button>
      </div>
    </form>
  );
}
