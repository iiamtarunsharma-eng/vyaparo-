import React from 'react';
import { Home, Grid, Store, PackageCheck, ShoppingCart, ArrowRight } from 'lucide-react';

export function MobileBottomNav({
  activeView,
  onNavigate,
  cartCount,
  cartTotal,
  onOpenCart,
  onResetCategory,
}) {
  return (
    <>
      {/* Blinkit-style Floating Cart Bar on Mobile */}
      {cartCount > 0 && (
        <div className="sm:hidden fixed bottom-16 left-3 right-3 z-30">
          <button
            type="button"
            onClick={onOpenCart}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-emerald-600 text-white shadow-xl shadow-emerald-900/25 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <ShoppingCart className="w-4 h-4" />
              </span>
              <div className="text-left">
                <p className="text-xs font-extrabold">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'} in bulk cart
                </p>
                <p className="text-[11px] text-emerald-100 font-semibold">
                  ₹{cartTotal.toLocaleString('en-IN')} · Auto-tier applied
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold">
              View Cart <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {/* Mobile Sticky Bottom Navigation */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-2 py-1.5 grid grid-cols-5 gap-1">
        <button
          type="button"
          onClick={() => {
            onNavigate('store');
            onResetCategory();
          }}
          className={`flex flex-col items-center gap-0.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer ${
            activeView === 'store' ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <Home className="w-5 h-5" />
          Home
        </button>

        <button
          type="button"
          onClick={() => {
            onNavigate('store');
            const el = document.getElementById('catalog-section');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="flex flex-col items-center gap-0.5 py-1 rounded-xl text-[10px] font-bold text-slate-500 cursor-pointer"
        >
          <Grid className="w-5 h-5" />
          Catalog
        </button>

        <button
          type="button"
          onClick={() => onNavigate('seller')}
          className={`flex flex-col items-center gap-0.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer ${
            activeView === 'seller' ? 'text-amber-600' : 'text-slate-500'
          }`}
        >
          <Store className="w-5 h-5" />
          Sell Here
        </button>

        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className={`flex flex-col items-center gap-0.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer ${
            activeView === 'orders' ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <PackageCheck className="w-5 h-5" />
          Orders
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center gap-0.5 py-1 rounded-xl text-[10px] font-bold text-slate-500 cursor-pointer"
        >
          <ShoppingCart className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute top-0.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 text-white text-[9px] font-black flex items-center justify-center">
              {cartCount}
            </span>
          )}
          Cart
        </button>
      </nav>
    </>
  );
}

export function Footer({ onNavigate, onOpenQuality }) {
  return (
    <footer className="bg-slate-950 text-slate-300 mt-12 pb-20 sm:pb-10">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-black flex items-center justify-center text-lg">
              V
            </div>
            <div>
              <span className="text-lg font-extrabold text-white">vyaparo</span>
              <p className="text-[11px] text-emerald-400 font-semibold">
                Bulk Raw Materials & Daily Supply
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            India&apos;s trusted wholesale & daily-essentials agency connecting verified mills,
            manufacturers, and families with lab-tested goods at fair bulk prices.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">
            Marketplace
          </h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="hover:text-emerald-400 cursor-pointer"
              >
                Bulk Grains & Pulses
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="hover:text-emerald-400 cursor-pointer"
              >
                Industrial Raw Materials
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="hover:text-emerald-400 cursor-pointer"
              >
                Packaging & Disposables
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="hover:text-emerald-400 cursor-pointer"
              >
                Track Bulk Fleet Orders
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">
            Partner & Quality
          </h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('seller')}
                className="hover:text-amber-300 cursor-pointer"
              >
                Become a Seller (Join Our Family)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenQuality}
                className="hover:text-emerald-400 cursor-pointer"
              >
                3-Stage Quality Lab Charter
              </button>
            </li>
            <li>GST Input Tax Credit Support</li>
            <li>OTP & CAPTCHA Protected Accounts</li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
            Agency Support Desk
          </h4>
          <p className="text-xs text-slate-400">
            Central Hub: APMC & Koteshwar Mandi Yard, Indore 452003
          </p>
          <p className="text-xs text-emerald-400 font-bold">Toll-Free Wholesale: 1800-890-4420</p>
          <p className="text-[11px] text-slate-500">Mon–Sun · 6:00 AM to 11:00 PM IST</p>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-4 text-center text-[11px] text-slate-500 px-4">
        © {new Date().getFullYear()} Vyaparo Bulk & Daily Supply Agency. Sample interactive demo
        marketplace.
      </div>
    </footer>
  );
}
