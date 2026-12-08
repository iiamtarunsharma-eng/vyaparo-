import React from 'react';
import {
  ShieldCheck,
  Truck,
  TrendingDown,
  Store,
  ArrowRight,
  Sparkles,
  BadgePercent,
  CheckCircle2,
} from 'lucide-react';
import { TRUSTED_PARTNERS, PAYMENT_OFFERS } from '../data/mockData';

export default function HeroAndBanners({
  onSelectCategory,
  onOpenSeller,
  onOpenQuality,
  onQuickFilter,
}) {
  return (
    <section className="space-y-5">
      {/* Main Blinkit + Flipkart Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 text-white p-5 sm:p-8 lg:p-10 shadow-lg">
        {/* Decorative subtle grid */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.6) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/20 text-xs font-bold text-emerald-50">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              Zero Compromise Quality · Agency & Daily Essentials
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight tracking-tight">
              Stock Up Raw Materials & Daily Essentials at{' '}
              <span className="text-amber-300">True Wholesale Prices</span>
            </h1>

            <p className="text-sm sm:text-base text-emerald-50/90 max-w-2xl leading-relaxed">
              From 50 kg mill-fresh flour & cold-pressed oils to corrugated packaging and daily
              household staples. Every batch is lab-checked for purity before dispatch.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onQuickFilter('all')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 font-extrabold text-sm shadow-md transition-all cursor-pointer"
              >
                Shop Bulk Deals
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenSeller}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm shadow-md transition-all cursor-pointer"
              >
                <Store className="w-4 h-4" />
                Join Family & Sell Here
              </button>
              <button
                type="button"
                onClick={onOpenQuality}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
                Our Quality Promise
              </button>
            </div>
          </div>

          {/* Right Highlights Panel */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15 p-4 space-y-1">
              <TrendingDown className="w-6 h-6 text-amber-300" />
              <p className="text-xl sm:text-2xl font-black">Up to 26%</p>
              <p className="text-xs text-emerald-50/90 font-medium">
                Automatic bulk tier savings as quantity grows
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15 p-4 space-y-1">
              <ShieldCheck className="w-6 h-6 text-emerald-200" />
              <p className="text-xl sm:text-2xl font-black">99.4% Purity</p>
              <p className="text-xs text-emerald-50/90 font-medium">
                Lab & Sortex certified raw materials, zero adulteration
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15 p-4 space-y-1">
              <Truck className="w-6 h-6 text-sky-200" />
              <p className="text-xl sm:text-2xl font-black">45m – 24h</p>
              <p className="text-xs text-emerald-50/90 font-medium">
                Express city drops & heavy pallet fleet dispatch
              </p>
            </div>
            <div className="rounded-2xl bg-white/12 backdrop-blur-xs border border-white/15 p-4 space-y-1">
              <Store className="w-6 h-6 text-amber-200" />
              <p className="text-xl sm:text-2xl font-black">3,400+</p>
              <p className="text-xs text-emerald-50/90 font-medium">
                Verified manufacturers & partner sellers in our family
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Blinkit-style 3-Card Category Promo Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div
          onClick={() => onSelectCategory('grains')}
          className="group cursor-pointer rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 p-5 text-white shadow-sm hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="space-y-1.5 max-w-[68%]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
              Farm & Mill Direct
            </span>
            <h3 className="text-lg font-extrabold leading-snug">
              Grains, Atta & Pulses in 25–50 kg Sacks
            </h3>
            <p className="text-xs text-teal-50">Sortex clean · Zero stone or oil polish</p>
            <span className="inline-flex items-center gap-1 mt-1 px-3 py-1 rounded-lg bg-slate-950/85 text-white text-xs font-bold group-hover:bg-slate-950">
              Order Now <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-5xl select-none group-hover:scale-110 transition-transform">🌾</div>
        </div>

        <div
          onClick={() => onSelectCategory('raw')}
          className="group cursor-pointer rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 p-5 text-slate-950 shadow-sm hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="space-y-1.5 max-w-[68%]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-slate-950/10 px-2 py-0.5 rounded-full">
              Factory & Kitchen Supply
            </span>
            <h3 className="text-lg font-extrabold leading-snug">
              Raw Materials & Packaging Boxes
            </h3>
            <p className="text-xs text-slate-900/85">Sugar, resins, 5-ply cartons & bagasse trays</p>
            <span className="inline-flex items-center gap-1 mt-1 px-3 py-1 rounded-lg bg-slate-950 text-white text-xs font-bold">
              Explore Raw <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-5xl select-none group-hover:scale-110 transition-transform">📦</div>
        </div>

        <div
          onClick={() => onSelectCategory('dairy')}
          className="group cursor-pointer rounded-2xl bg-gradient-to-r from-sky-100 via-blue-100 to-indigo-100 border border-sky-200 p-5 text-slate-900 shadow-sm hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="space-y-1.5 max-w-[68%]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-sky-600 text-white px-2 py-0.5 rounded-full">
              Daily Replenishment
            </span>
            <h3 className="text-lg font-extrabold leading-snug">
              Dairy, Hygiene & Pharma Care Kits
            </h3>
            <p className="text-xs text-slate-600">Same-day 45-min hub drops for offices & homes</p>
            <span className="inline-flex items-center gap-1 mt-1 px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold">
              Shop Daily <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-5xl select-none group-hover:scale-110 transition-transform">🥛</div>
        </div>
      </div>

      {/* Amazon & Flipkart Inspired "Price Buckets & Spotlight" Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onQuickFilter('under1500')}
          className="text-left rounded-2xl bg-gradient-to-br from-rose-600 to-pink-600 text-white p-4 shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-100">
            Daily Value Deals
          </p>
          <p className="text-xl sm:text-2xl font-black mt-0.5">Under ₹1,500</p>
          <p className="text-xs text-rose-100 mt-1">Milk crates, dishwash & mega biscuit cartons</p>
        </button>

        <button
          type="button"
          onClick={() => onQuickFilter('bulkSaver')}
          className="text-left rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 text-white p-4 shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-orange-100">
            Agency Tier Rates
          </p>
          <p className="text-xl sm:text-2xl font-black mt-0.5">20%+ Bulk Off</p>
          <p className="text-xs text-orange-100 mt-1">Auto-applied discounts on 5+ & 20+ units</p>
        </button>

        <button
          type="button"
          onClick={() => onQuickFilter('zeroCompromise')}
          className="text-left rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-4 shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
            Lab Verified Lots
          </p>
          <p className="text-xl sm:text-2xl font-black mt-0.5">99.5%+ Purity</p>
          <p className="text-xs text-emerald-100 mt-1">Zero adulteration & full COA guarantee</p>
        </button>

        <button
          type="button"
          onClick={onOpenSeller}
          className="text-left rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 text-white p-4 shadow-xs hover:shadow-md transition-all cursor-pointer border border-slate-700"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Partner Program
          </p>
          <p className="text-xl sm:text-2xl font-black mt-0.5">Sell on Vyaparo</p>
          <p className="text-xs text-slate-300 mt-1">Zero onboarding fee · OTP verified payouts</p>
        </button>
      </div>

      {/* Myntra-inspired Co-Powered Partners & Bank Offer Strip */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Co-Powered By Verified Mills & Agency Partners
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {TRUSTED_PARTNERS.map((partner) => (
              <span
                key={partner.name}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${partner.color}`}
              >
                {partner.name}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
          {PAYMENT_OFFERS.map((offer) => (
            <div
              key={offer.bank}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80"
            >
              <BadgePercent className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 truncate">
                  {offer.bank}: <span className="text-emerald-700">{offer.offer}</span>
                </p>
                <p className="text-[11px] text-slate-500 truncate">{offer.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
