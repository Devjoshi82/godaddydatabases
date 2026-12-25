import React from 'react';
import Link from 'next/link';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="bg-[#1a1a2e] text-[#FFFFFF] border-t border-[#16213e] print:hidden">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#16213e]">
          <div className="md:col-span-4 space-y-4">
            <BrandLogo dark />
            <p className="text-[14px] leading-relaxed text-[#CBD5E1] max-w-[40ch]">
              Digital infrastructure and technology services platform. Domains, hosting,
              databases, security, and custom web engineering managed from one place.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#efc07b]">
              Services
            </h3>
            <ul className="space-y-2 text-[14px] text-[#E2E8F0]">
              <li>
                <Link href="/services/domain-registration" className="hover:text-[#efc07b] transition-colors">
                  Domain Registration
                </Link>
              </li>
              <li>
                <Link href="/services/web-hosting" className="hover:text-[#efc07b] transition-colors">
                  Web Hosting
                </Link>
              </li>
              <li>
                <Link href="/services/database-hosting" className="hover:text-[#efc07b] transition-colors">
                  Database Hosting
                </Link>
              </li>
              <li>
                <Link href="/services/cloud-storage" className="hover:text-[#efc07b] transition-colors">
                  Cloud Storage
                </Link>
              </li>
              <li>
                <Link href="/services/ssl-security" className="hover:text-[#efc07b] transition-colors">
                  Security
                </Link>
              </li>
              <li>
                <Link href="/services/api-integration" className="hover:text-[#efc07b] transition-colors">
                  Integrations
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#efc07b]">
              Company
            </h3>
            <ul className="space-y-2 text-[14px] text-[#E2E8F0]">
              <li>
                <Link href="/about" className="hover:text-[#efc07b] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#efc07b] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-[#efc07b] transition-colors">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/dashboard/support" className="hover:text-[#efc07b] transition-colors">
                  Support
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#efc07b]">
              Account
            </h3>
            <ul className="space-y-2 text-[14px] text-[#E2E8F0]">
              <li>
                <Link href="/dashboard" className="hover:text-[#efc07b] transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard/apps" className="hover:text-[#efc07b] transition-colors">
                  My Apps
                </Link>
              </li>
              <li>
                <Link href="/dashboard/services" className="hover:text-[#efc07b] transition-colors">
                  My Services
                </Link>
              </li>
              <li>
                <Link href="/dashboard/orders" className="hover:text-[#efc07b] transition-colors">
                  Orders
                </Link>
              </li>
              <li>
                <Link href="/dashboard/invoices" className="hover:text-[#efc07b] transition-colors">
                  Invoices
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#efc07b]">
              Legal
            </h3>
            <ul className="space-y-2 text-[14px] text-[#E2E8F0]">
              <li>
                <Link href="/terms" className="hover:text-[#efc07b] transition-colors">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#efc07b] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-[#efc07b] transition-colors">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/service-agreement" className="hover:text-[#efc07b] transition-colors">
                  Service Agreement
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12px] text-[#94A3B8]">
          <p>© {new Date().getFullYear()} WEBGRID Digital Infrastructure. All prices in INR (₹).</p>
          <p>Domains · Hosting · Databases · Cloud Infrastructure</p>
        </div>
      </div>
    </footer>
  );
}
