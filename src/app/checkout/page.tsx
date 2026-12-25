'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CreditCard, QrCode, Wallet } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { calculateCoreBundleDiscount } from '@/lib/pricing-utils';

function formatInr(n: number) {
  return `₹${n.toLocaleString('en-IN')}`;
}

function billingText(freq: string) {
  if (freq === 'annual') return 'Annual';
  if (freq === 'monthly') return 'Monthly';
  return 'One-time';
}

const CRYPTO_NETWORKS: Record<'USDC' | 'ETH' | 'BTC', string[]> = {
  USDC: ['Polygon', 'Ethereum (ERC-20)', 'Arbitrum One'],
  ETH: ['Ethereum Mainnet', 'Arbitrum One', 'Base'],
  BTC: ['Bitcoin Mainnet', 'Lightning Network'],
};

const FICTIONAL_WALLETS: Record<'USDC' | 'ETH' | 'BTC', string> = {
  USDC: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  ETH: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
  BTC: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
};

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart, cartLoading, projectDetails } = useApp();

  const [taxRatePercent, setTaxRatePercent] = useState(18);
  const [paymentEnvironment, setPaymentEnvironment] = useState<'PREVIEW' | 'LIVE'>('PREVIEW');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discount_percent: number;
    description: string;
  } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<
    'Card payment' | 'UPI payment' | 'Cryptocurrency payment'
  >('Card payment');

  // Card Fields (fictional sample values)
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('000');

  // UPI Fields
  const [upiId, setUpiId] = useState('');

  // Cryptocurrency Fields
  const [cryptoCurrency, setCryptoCurrency] = useState<'USDC' | 'ETH' | 'BTC'>('USDC');
  const [cryptoNetwork, setCryptoNetwork] = useState<string>('Polygon');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/services', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.taxRatePercent === 'number') {
          setTaxRatePercent(d.taxRatePercent);
        }
        if (d.paymentEnvironment === 'LIVE' || d.paymentEnvironment === 'PREVIEW') {
          setPaymentEnvironment(d.paymentEnvironment);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.name && !cardName) {
      setCardName(user.name);
    }
  }, [user, cardName]);

  useEffect(() => {
    setCryptoNetwork(CRYPTO_NETWORKS[cryptoCurrency][0]);
  }, [cryptoCurrency]);

  const annualCharges = cart
    .filter((i) => i.billing_frequency === 'annual')
    .reduce((s, i) => s + i.price_inr, 0);
  const monthlyCharges = cart
    .filter((i) => i.billing_frequency === 'monthly')
    .reduce((s, i) => s + i.price_inr, 0);
  const oneTimeCharges = cart
    .filter((i) => i.billing_frequency === 'one-time')
    .reduce((s, i) => s + i.price_inr, 0);

  const subtotal = annualCharges + monthlyCharges + oneTimeCharges;
  const bundleDiscount = calculateCoreBundleDiscount(cart);
  const originalTotal = cart.reduce(
    (s, i) => s + (i.original_price_inr && i.original_price_inr > i.price_inr ? i.original_price_inr : i.price_inr),
    0
  );
  const promotionalSavings = Math.max(0, originalTotal - subtotal);
  const promoCodeDiscount = appliedPromo
    ? Math.round(((subtotal - bundleDiscount) * appliedPromo.discount_percent) / 100)
    : 0;
  const discountInr = bundleDiscount + promoCodeDiscount;
  const taxable = Math.max(0, subtotal - discountInr);
  const taxInr = Math.round((taxable * taxRatePercent) / 100);
  const grandTotal = taxable + taxInr;

  const cryptoAmountDisplay =
    cryptoCurrency === 'USDC'
      ? `${(grandTotal / 84).toFixed(2)} USDC`
      : cryptoCurrency === 'ETH'
      ? `${(grandTotal / 280000).toFixed(5)} ETH`
      : `${(grandTotal / 7500000).toFixed(6)} BTC`;

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    const res = await fetch('/api/promo/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: promoInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedPromo(null);
      setPromoError(data.error || 'Invalid promotional code.');
    } else {
      setAppliedPromo(data);
    }
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please log in or create an account to complete checkout.');
      return;
    }
    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (!projectDetails.project_name.trim()) {
      setError('Project / Website Name is required. Please add it in your Cart first.');
      return;
    }
    const rawUrl = projectDetails.website_url.trim();
    if (rawUrl && !/^https?:\/\/.+/i.test(rawUrl)) {
      setError('Website URL must start with http:// or https://.');
      return;
    }

    if (paymentMethod === 'Card payment') {
      const digits = cardNumber.replace(/\D/g, '');
      if (!cardName.trim() || digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setError('Please enter valid cardholder name, card number, expiry date, and CVV.');
        return;
      }
    } else if (paymentMethod === 'UPI payment') {
      if (!upiId.trim() || !upiId.includes('@')) {
        setError('Please enter a valid UPI ID (for example, name@upi).');
        return;
      }
    }

    setSubmitting(true);
    setError(null);
    try {
      const paymentMeta =
        paymentMethod === 'Card payment'
          ? { cardName, cardNumber, cardExpiry }
          : paymentMethod === 'UPI payment'
          ? { upiId: upiId || 'name@upi' }
          : { currency: cryptoCurrency, network: cryptoNetwork };

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((c) => ({
            item_type: c.item_type,
            service_id: c.service_id,
            package_id: c.package_id,
            monthly_plan_id: c.monthly_plan_id,
          })),
          promoCode: appliedPromo?.code || null,
          paymentMethod,
          paymentMeta,
          projectDetails,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Checkout failed.');
        setSubmitting(false);
        return;
      }
      router.push(`/checkout/processing/${data.txRef}`);
    } catch {
      setError('Network error initiating checkout.');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <div className="border-b border-[#E2E6EE] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0f3460]">
            Checkout
          </p>
          <h1 className="font-display text-[34px] font-bold text-[#1a1a2e] mt-1">
            Review order and complete payment
          </h1>
        </div>
        <Link
          href="/cart"
          className="text-[13px] font-semibold text-[#0f3460] hover:underline underline-offset-4"
        >
          ← Return to cart
        </Link>
      </div>

      {paymentEnvironment === 'LIVE' && (
        <div className="border border-[#E2E6EE] bg-[#EEF1F6] rounded-md p-4 text-[14px] text-[#1a1a2e]">
          Online payment processing is currently unavailable. Please contact support to complete
          your order.
        </div>
      )}

      {!user && (
        <div className="border border-[#0f3460] bg-[#EEF1F6] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[14px] text-[#1a1a2e]">
            Log in or create an account to bind this order, invoice, and services to your
            customer dashboard.
          </p>
          <div className="flex gap-3 shrink-0">
            <Link
              href="/login"
              className="bg-[#0f3460] text-[#FFFFFF] px-4 py-2 rounded-md text-[13px] font-semibold hover:bg-[#1a1a2e] transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/signup"
              className="border border-[#0f3460] bg-[#FFFFFF] text-[#0f3460] px-4 py-2 rounded-md text-[13px] font-semibold hover:bg-[#EEF1F6] transition-colors"
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}

      {cartLoading ? (
        <div className="p-8 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg text-[14px] text-[#64748B]">
          Loading checkout...
        </div>
      ) : cart.length === 0 ? (
        <div className="p-8 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg space-y-3">
          <p className="text-[15px] text-[#1a1a2e]">No services selected for checkout.</p>
          <Link
            href="/services"
            className="inline-block bg-[#0f3460] text-[#FFFFFF] px-5 py-2.5 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors"
          >
            Browse Services
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Itemized Order + Payment Form */}
          <div className="lg:col-span-7 space-y-8">
            {/* Project Summary */}
            <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E6EE] bg-[#EEF1F6] flex items-center justify-between">
                <h2 className="font-display text-[17px] font-semibold text-[#1a1a2e]">
                  Project Summary
                </h2>
                <Link href="/cart" className="text-[12px] font-semibold underline text-[#0f3460]">
                  Edit project details
                </Link>
              </div>
              <div className="p-6 space-y-2 text-[14px]">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#64748B]">Project Name</span>
                  <span className="font-medium text-[#1a1a2e]">
                    {projectDetails.project_name || 'Not specified'}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#64748B]">Website URL</span>
                  <span className="font-medium text-[#1a1a2e]">
                    {projectDetails.website_url || 'Not yet hosted'}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-[#64748B]">Type &amp; Status</span>
                  <span className="text-[#1a1a2e]">
                    {projectDetails.project_type} · {projectDetails.project_status}
                  </span>
                </div>
                {projectDetails.project_description && (
                  <p className="text-[13px] text-[#64748B] pt-2 border-t border-[#E2E6EE]">
                    {projectDetails.project_description}
                  </p>
                )}
              </div>
            </div>

            {/* Itemized Services */}
            <div className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E6EE] bg-[#EEF1F6] flex items-center justify-between">
                <h2 className="font-display text-[17px] font-semibold text-[#1a1a2e]">
                  Selected services ({cart.length})
                </h2>
                <span className="text-[12px] text-[#64748B]">INR (₹)</span>
              </div>
              <div className="divide-y divide-[#E2E6EE]">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="px-6 py-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-medium text-[15px] text-[#1a1a2e]">{item.name}</p>
                      <p className="text-[13px] text-[#64748B]">
                        {item.package_name} · {billingText(item.billing_frequency)}
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      {item.original_price_inr && item.original_price_inr > item.price_inr && (
                        <p className="text-[12px] text-[#64748B] line-through">
                          {formatInr(item.original_price_inr)}
                        </p>
                      )}
                      <p className="font-medium text-[15px] text-[#1a1a2e]">
                        {formatInr(item.price_inr)}
                      </p>
                      <p className="text-[12px] text-[#64748B]">
                        {billingText(item.billing_frequency)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Method Selection */}
            <form
              id="checkout-form"
              onSubmit={handlePayNow}
              className="border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 sm:p-8 space-y-6"
            >
              <div className="space-y-1 border-b border-[#E2E6EE] pb-4">
                <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e]">
                  Payment method
                </h2>
                <p className="text-[13px] text-[#64748B]">
                  Select a payment method to complete your order.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'Card payment' as const,
                    label: 'Card payment',
                    icon: CreditCard,
                  },
                  {
                    id: 'UPI payment' as const,
                    label: 'UPI payment',
                    icon: QrCode,
                  },
                  {
                    id: 'Cryptocurrency payment' as const,
                    label: 'Cryptocurrency',
                    icon: Wallet,
                  },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`py-3.5 px-4 rounded-md text-[13px] font-semibold border flex items-center gap-2.5 text-left transition-colors ${
                        active
                          ? 'bg-[#EEF1F6] text-[#1a1a2e] border-2 border-[#0f3460]'
                          : 'bg-[#F6F7FA] text-[#2D3748] border-[#E2E6EE] hover:border-[#0f3460]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#0f3460]" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'Card payment' && (
                <div className="space-y-4 pt-2">
                  <div>
                    <label htmlFor="card-name" className="block text-[13px] font-medium mb-1">
                      Cardholder name
                    </label>
                    <input
                      id="card-name"
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      required
                      placeholder="Full name on card"
                      className="w-full border border-[#DAD9D4] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="card-number" className="block text-[13px] font-medium mb-1">
                      Card number
                    </label>
                    <input
                      id="card-number"
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      required
                      placeholder="4242 4242 4242 4242"
                      className="w-full border border-[#DAD9D4] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px] tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="card-expiry"
                        className="block text-[13px] font-medium mb-1"
                      >
                        Expiry date
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        required
                        placeholder="MM/YY"
                        className="w-full border border-[#DAD9D4] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="card-cvv" className="block text-[13px] font-medium mb-1">
                        CVV
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        required
                        placeholder="000"
                        className="w-full border border-[#DAD9D4] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px] tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'UPI payment' && (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 pt-2 items-center">
                  <div className="sm:col-span-7 space-y-3">
                    <label htmlFor="upi-id" className="block text-[13px] font-medium">
                      UPI ID
                    </label>
                    <input
                      id="upi-id"
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@upi"
                      required
                      className="w-full border border-[#DAD9D4] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px]"
                    />
                    <p className="text-[12px] text-[#696969]">
                      Enter your UPI ID or scan the payment QR code to continue.
                    </p>
                  </div>
                  <div className="sm:col-span-5 border border-[#DAD9D4] bg-[#F8F7F4] p-4 text-center space-y-2">
                    <div className="w-24 h-24 mx-auto border border-[#1A1A1A] bg-[#FFFFFF] grid grid-cols-3 gap-1 p-2">
                      <div className="bg-[#1A1A1A]" />
                      <div className="bg-[#FFFFFF]" />
                      <div className="bg-[#1A1A1A]" />
                      <div className="bg-[#FFFFFF]" />
                      <div className="bg-[#1A1A1A]" />
                      <div className="bg-[#FFFFFF]" />
                      <div className="bg-[#1A1A1A]" />
                      <div className="bg-[#1A1A1A]" />
                      <div className="bg-[#FFFFFF]" />
                    </div>
                    <p className="text-[11px] text-[#696969] uppercase tracking-[0.06em]">
                      UPI QR Code
                    </p>
                  </div>
                </div>
              )}

              {paymentMethod === 'Cryptocurrency payment' && (
                <div className="space-y-5 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="crypto-currency"
                        className="block text-[13px] font-medium mb-1"
                      >
                        Currency
                      </label>
                      <select
                        id="crypto-currency"
                        value={cryptoCurrency}
                        onChange={(e) =>
                          setCryptoCurrency(e.target.value as 'USDC' | 'ETH' | 'BTC')
                        }
                        className="w-full border border-[#DAD9D4] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px]"
                      >
                        <option value="USDC">USDC (USD Coin)</option>
                        <option value="ETH">ETH (Ethereum)</option>
                        <option value="BTC">BTC (Bitcoin)</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="crypto-network"
                        className="block text-[13px] font-medium mb-1"
                      >
                        Network
                      </label>
                      <select
                        id="crypto-network"
                        value={cryptoNetwork}
                        onChange={(e) => setCryptoNetwork(e.target.value)}
                        className="w-full border border-[#DAD9D4] bg-[#F8F7F4] px-3.5 py-2.5 text-[14px]"
                      >
                        {CRYPTO_NETWORKS[cryptoCurrency].map((net) => (
                          <option key={net} value={net}>
                            {net}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Wallet Payment Interface */}
                  <div className="border border-[#DAD9D4] bg-[#F8F7F4] p-5 space-y-3">
                    <div className="flex items-center justify-between border-b border-[#DAD9D4] pb-3">
                      <span className="text-[12px] uppercase tracking-[0.06em] text-[#696969]">
                        Amount Due
                      </span>
                      <span className="font-display text-[18px] font-semibold text-[#1A1A1A] tabular-nums">
                        {cryptoAmountDisplay}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[12px] uppercase tracking-[0.06em] text-[#696969]">
                        Destination Wallet ({cryptoNetwork})
                      </p>
                      <p className="font-mono text-[12px] text-[#1A1A1A] bg-[#FFFFFF] border border-[#DAD9D4] px-3 py-2 break-all">
                        {FICTIONAL_WALLETS[cryptoCurrency]}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="border border-[#E2E6EE] bg-[#EEF1F6] rounded-md p-3.5 text-[13px] text-[#1a1a2e]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !user || paymentEnvironment === 'LIVE'}
                className="w-full bg-[#0f3460] text-[#FFFFFF] py-3.5 rounded-md text-[14px] font-semibold hover:bg-[#1a1a2e] transition-colors disabled:opacity-50"
              >
                {submitting ? 'Processing payment...' : `Pay Now — ${formatInr(grandTotal)}`}
              </button>
            </form>
          </div>

          {/* Right: Order Breakdown */}
          <div className="lg:col-span-5 border border-[#E2E6EE] bg-[#FFFFFF] rounded-lg p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
            <h2 className="font-display text-[20px] font-semibold text-[#1a1a2e] pb-3 border-b border-[#E2E6EE]">
              Order summary
            </h2>

            <div className="space-y-2.5 text-[14px] pb-4 border-b border-[#E2E6EE]">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Annual charges</span>
                <span className="tabular-nums text-[#1a1a2e]">{formatInr(annualCharges)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Monthly charges</span>
                <span className="tabular-nums text-[#1a1a2e]">{formatInr(monthlyCharges)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">One-time charges</span>
                <span className="tabular-nums text-[#1a1a2e]">{formatInr(oneTimeCharges)}</span>
              </div>
            </div>

            {/* Promotional Code */}
            <form onSubmit={handleApplyPromo} className="space-y-2">
              <label
                htmlFor="promo-code"
                className="block text-[12px] font-medium uppercase tracking-[0.06em] text-[#64748B]"
              >
                Promotional Code
              </label>
              <div className="flex gap-2">
                <input
                  id="promo-code"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 border border-[#E2E6EE] bg-[#F6F7FA] rounded-md px-3 py-2 text-[13px] uppercase text-[#1a1a2e]"
                />
                <button
                  type="submit"
                  className="border border-[#0f3460] text-[#0f3460] rounded-md px-4 py-2 text-[13px] font-semibold hover:bg-[#EEF1F6] transition-colors"
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="text-[12px] text-[#B91C1C]">{promoError}</p>}
              {appliedPromo && (
                <p className="text-[12px] text-[#1a1a2e] font-medium">
                  Applied {appliedPromo.code} ({appliedPromo.discount_percent}% off)
                </p>
              )}
            </form>

            <div className="space-y-2.5 text-[14px] pt-2 border-t border-[#E2E6EE]">
              {promotionalSavings > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Original total</span>
                    <span className="tabular-nums line-through text-[#64748B]">
                      {formatInr(originalTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#0f3460] font-semibold">
                    <span>Promotional savings</span>
                    <span className="tabular-nums">−{formatInr(promotionalSavings)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between">
                <span className="text-[#64748B]">Subtotal</span>
                <span className="tabular-nums text-[#1a1a2e]">{formatInr(subtotal)}</span>
              </div>
              {bundleDiscount > 0 && (
                <div className="flex justify-between text-[#0f3460] font-semibold">
                  <span>10-Service Core Bundle</span>
                  <span className="tabular-nums">−{formatInr(bundleDiscount)}</span>
                </div>
              )}
              {promoCodeDiscount > 0 && (
                <div className="flex justify-between text-[#1a1a2e]">
                  <span>Discount ({appliedPromo?.code})</span>
                  <span className="tabular-nums">−{formatInr(promoCodeDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#64748B]">Applicable tax ({taxRatePercent}%)</span>
                <span className="tabular-nums text-[#1a1a2e]">{formatInr(taxInr)}</span>
              </div>
              <div className="pt-3 border-t border-[#1a1a2e] flex justify-between text-[18px] font-bold text-[#1a1a2e]">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatInr(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
