'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Code2,
  Database,
  Globe,
  Menu,
  Plug,
  Search,
  Shield,
  ShoppingBag,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from './Providers';

const SERVICE_CATEGORIES = [
  {
    name: 'Website Development',
    desc: 'Custom websites, e-commerce, landing pages & PWAs',
    icon: Code2,
  },
  {
    name: 'Domain & Hosting',
    desc: 'Domains, web hosting, VPS servers & CDN setup',
    icon: Globe,
  },
  {
    name: 'Database & Cloud',
    desc: 'Managed PostgreSQL/MySQL, migrations & cloud storage',
    icon: Database,
  },
  {
    name: 'Security',
    desc: 'SSL/TLS, authentication, WAF & malware cleanup',
    icon: Shield,
  },
  {
    name: 'Integrations',
    desc: 'APIs, payment gateways, email servers & software sync',
    icon: Plug,
  },
  {
    name: 'Maintenance',
    desc: 'Backups, server monitoring & production deployment',
    icon: Wrench,
  },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cart, removeFromCart } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.price_inr, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/services?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b border-[#E2E6EE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: WEBGRID wordmark */}
          <Link href="/" className="shrink-0" aria-label="WEBGRID Home">
            <BrandLogo />
          </Link>

          {/* Middle: Hosting-Company Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            <Link
              href="/services/web-hosting"
              className={`text-[14px] font-medium transition-colors ${
                pathname === '/services/web-hosting'
                  ? 'text-[#0f3460] font-semibold'
                  : 'text-[#2D3748] hover:text-[#0f3460]'
              }`}
            >
              Hosting
            </Link>
            <Link
              href="/domain-hosting"
              className={`text-[14px] font-medium transition-colors ${
                pathname === '/domain-hosting'
                  ? 'text-[#0f3460] font-semibold'
                  : 'text-[#2D3748] hover:text-[#0f3460]'
              }`}
            >
              Domains
            </Link>
            <Link
              href="/services/database-hosting"
              className={`text-[14px] font-medium transition-colors ${
                pathname === '/services/database-hosting'
                  ? 'text-[#0f3460] font-semibold'
                  : 'text-[#2D3748] hover:text-[#0f3460]'
              }`}
            >
              Databases
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServicesOpen((v) => !v)}
                className={`inline-flex items-center gap-1 text-[14px] font-medium py-2 transition-colors ${
                  pathname === '/services'
                    ? 'text-[#0f3460] font-semibold'
                    : 'text-[#2D3748] hover:text-[#0f3460]'
                }`}
                aria-expanded={servicesOpen}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    servicesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {servicesOpen && (
                <div className="absolute left-0 top-full w-[560px] bg-[#FFFFFF] border border-[#E2E6EE] rounded-lg p-4 grid grid-cols-2 gap-2 z-50">
                  {SERVICE_CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <Link
                        key={cat.name}
                        href={`/services?category=${encodeURIComponent(cat.name)}`}
                        onClick={() => setServicesOpen(false)}
                        className="flex items-start gap-3 p-3 rounded-md hover:bg-[#EEF1F6] transition-colors"
                      >
                        <div className="p-2 rounded bg-[#16213e] text-[#efc07b] shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold text-[#1a1a2e]">{cat.name}</p>
                          <p className="text-[12px] text-[#64748B] leading-snug mt-0.5">
                            {cat.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                  <div className="col-span-2 pt-2 mt-1 border-t border-[#E2E6EE] flex items-center justify-between px-2">
                    <span className="text-[12px] text-[#64748B]">
                      30 technology &amp; infrastructure services
                    </span>
                    <Link
                      href="/services"
                      onClick={() => setServicesOpen(false)}
                      className="text-[12px] font-semibold text-[#0f3460] hover:underline"
                    >
                      View full marketplace →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {[
              { href: '/pricing', label: 'Pricing' },
              { href: '/contact', label: 'Support' },
            ].map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(link.href + '/');
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-[14px] font-medium transition-colors ${
                    active ? 'text-[#0f3460] font-semibold' : 'text-[#2D3748] hover:text-[#0f3460]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Login, Cart, Get Started */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2D3748] hover:text-[#0f3460] border border-[#E2E6EE] bg-[#F6F7FA] px-3 py-1.5 rounded-md transition-colors"
              aria-label="Search services"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>

            {user ? (
              <>
                {user.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    className="text-[13px] font-medium text-[#1a1a2e] border border-[#E2E6EE] bg-[#EEF1F6] px-3 py-1.5 rounded-md hover:border-[#0f3460] transition-colors"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  className="text-[14px] font-medium text-[#1a1a2e] hover:text-[#0f3460] px-1 transition-colors"
                >
                  Dashboard
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                className="text-[14px] font-medium text-[#1a1a2e] hover:text-[#0f3460] px-1 transition-colors"
              >
                Login
              </Link>
            )}

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1a1a2e] border border-[#E2E6EE] bg-[#FFFFFF] px-3 py-1.5 rounded-md hover:border-[#0f3460] transition-colors"
              aria-label={`Open cart (${cart.length} items)`}
            >
              <ShoppingBag className="w-4 h-4 text-[#0f3460]" />
              <span className="tabular-nums">{cart.length}</span>
            </button>

            <Link
              href="/services"
              className="text-[13px] font-semibold bg-[#0f3460] text-[#FFFFFF] px-4 py-2 rounded-md hover:bg-[#16213e] transition-colors"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile right controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 border border-[#DFE6EF] bg-[#F5F7FB] text-[#102B50] rounded-md"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#102B50] border border-[#DFE6EF] bg-[#FFFFFF] px-2.5 py-1.5 rounded-md"
              aria-label={`Cart (${cart.length})`}
            >
              <ShoppingBag className="w-4 h-4 text-[#2457C5]" />
              <span className="tabular-nums">{cart.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="p-2 border border-[#DFE6EF] bg-[#FFFFFF] text-[#102B50] rounded-md"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Search Bar Drop */}
        {searchOpen && (
          <div className="border-t border-[#E2E6EE] bg-[#EEF1F6] py-3 px-4 sm:px-6 lg:px-8">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-[1280px] mx-auto flex gap-2"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search WEBGRID services (e.g. Database, SSL, Hosting)..."
                autoFocus
                className="flex-1 border border-[#E2E6EE] bg-[#FFFFFF] px-3.5 py-2 rounded-md text-[14px] text-[#1a1a2e]"
              />
              <button
                type="submit"
                className="bg-[#0f3460] text-[#FFFFFF] px-5 py-2 rounded-md text-[13px] font-semibold hover:bg-[#16213e]"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#DFE6EF] bg-[#FFFFFF] px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
              {[
                { href: '/services', label: 'All 30 Services' },
                { href: '/domain-hosting', label: 'Domains' },
                { href: '/services/web-hosting', label: 'Hosting' },
                { href: '/services/database-hosting', label: 'Database' },
                { href: '/pricing', label: 'Pricing' },
                { href: '/resources', label: 'Resources' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-2 text-[15px] font-medium text-[#102B50] border-b border-[#DFE6EF]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="pt-2 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-2.5 border border-[#2457C5] text-[#2457C5] rounded-md text-[14px] font-semibold"
                  >
                    Customer Dashboard
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="w-full text-center py-2.5 border border-[#DFE6EF] bg-[#EEF4FC] text-[#102B50] rounded-md text-[14px] font-medium"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 border border-[#2457C5] text-[#2457C5] rounded-md text-[14px] font-semibold"
                >
                  Login
                </Link>
              )}
              <Link
                href="/services"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 bg-[#2457C5] text-[#FFFFFF] rounded-md text-[14px] font-semibold"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Slide-Over Cart Drawer */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1a1a2e]/40">
          <div className="w-full max-w-md bg-[#F6F7FA] border-l border-[#E2E6EE] h-full flex flex-col">
            <div className="p-5 border-b border-[#E2E6EE] bg-[#FFFFFF] flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-[#1a1a2e]">
                Your Cart ({cart.length})
              </h2>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                className="p-1.5 border border-[#E2E6EE] rounded-md hover:border-[#0f3460] text-[#2D3748]"
                aria-label="Close cart drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 space-y-3">
                  <p className="text-[14px] text-[#64748B]">Your WEBGRID cart is empty.</p>
                  <Link
                    href="/services"
                    onClick={() => setCartDrawerOpen(false)}
                    className="inline-block bg-[#0f3460] text-[#FFFFFF] px-4 py-2 rounded-md text-[13px] font-semibold"
                  >
                    Browse 30 Services
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-[14px] text-[#1a1a2e]">{item.name}</p>
                      <p className="text-[12px] text-[#64748B]">
                        {item.package_name} · {item.billing_frequency}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="font-semibold text-[14px] text-[#1a1a2e] tabular-nums">
                        ₹{item.price_inr.toLocaleString('en-IN')}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#0f3460]"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-[#E2E6EE] bg-[#FFFFFF] space-y-3">
                <div className="flex justify-between text-[15px] font-semibold text-[#1a1a2e]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setCartDrawerOpen(false)}
                    className="text-center border border-[#0f3460] text-[#0f3460] py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#EEF1F6]"
                  >
                    Project &amp; Cart
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartDrawerOpen(false)}
                    className="text-center bg-[#0f3460] text-[#FFFFFF] py-2.5 rounded-md text-[13px] font-semibold hover:bg-[#16213e]"
                  >
                    Checkout →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
