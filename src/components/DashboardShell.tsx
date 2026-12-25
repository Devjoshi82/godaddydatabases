'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CalendarClock,
  CreditCard,
  FileText,
  Globe,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  Package,
  Receipt,
  Settings,
} from 'lucide-react';
import { useApp } from './Providers';

const SIDEBAR_LINKS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { href: '/dashboard/apps', label: 'My Apps', icon: Globe },
  { href: '/dashboard/services', label: 'My Services', icon: Package },
  { href: '/dashboard/orders', label: 'Orders', icon: Receipt },
  { href: '/dashboard/payments', label: 'Payments', icon: CreditCard },
  { href: '/dashboard/invoices', label: 'Invoices', icon: FileText },
  { href: '/dashboard/renewals', label: 'Renewals', icon: CalendarClock },
  { href: '/dashboard/support', label: 'Support', icon: LifeBuoy },
  { href: '/dashboard/settings', label: 'Account Settings', icon: Settings },
];

export function DashboardShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authLoading, logout } = useApp();

  if (authLoading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-16 text-[14px] text-[#718096]">
        Loading control panel...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-16">
        <div className="border border-[#DFE6EF] bg-[#FFFFFF] rounded-lg p-8 space-y-4">
          <h1 className="font-display text-[24px] font-bold text-[#102B50]">
            Authentication required
          </h1>
          <p className="text-[14px] text-[#718096]">
            Please log in to view your WEBGRID control panel, applications, and invoices.
          </p>
          <Link
            href="/login"
            className="inline-block bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* hPanel-inspired Navy Sidebar */}
        <aside className="lg:col-span-3 border border-[#1a1a2e] bg-[#16213e] text-[#FFFFFF] rounded-lg overflow-hidden print:hidden">
          <div className="p-5 border-b border-[#0f3460]/40 bg-[#1a1a2e]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#efc07b]">
              WEBGRID Control Panel
            </p>
            <p className="font-display text-[17px] font-bold text-[#FFFFFF] mt-1 truncate">
              {user.name}
            </p>
            <p className="text-[12px] text-[#E2E8F0] truncate">{user.email}</p>
          </div>

          <nav className="p-2 space-y-0.5" aria-label="Dashboard navigation">
            {SIDEBAR_LINKS.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[#0f3460] text-[#FFFFFF] border-l-2 border-[#efc07b]'
                      : 'text-[#E2E8F0] hover:bg-[#1a1a2e] hover:text-[#FFFFFF]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#efc07b]' : ''}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <div className="pt-2 mt-2 border-t border-[#0f3460]/40">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-[13px] font-medium text-[#94A3B8] hover:text-[#FFFFFF] hover:bg-[#1a1a2e] transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          <div className="border-b border-[#E2E6EE] pb-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
            <h1 className="font-display text-[26px] sm:text-[30px] font-bold text-[#1a1a2e]">
              {title}
            </h1>
            <div className="flex items-center gap-2.5">
              <Link
                href="/cart"
                className="border border-[#E2E6EE] bg-[#FFFFFF] text-[#1a1a2e] px-3.5 py-2 rounded-md text-[13px] font-medium hover:border-[#0f3460] transition-colors"
              >
                Cart
              </Link>
              <Link
                href="/services"
                className="bg-[#0f3460] text-[#FFFFFF] px-4 py-2 rounded-md text-[13px] font-semibold hover:bg-[#1a1a2e] transition-colors"
              >
                + Add Services
              </Link>
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
