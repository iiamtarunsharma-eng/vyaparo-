import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  MapPin,
  ChevronDown,
  ShoppingCart,
  User,
  Store,
  ShieldCheck,
  PackageCheck,
  LogOut,
  X,
  Sparkles,
  Bell,
} from 'lucide-react';
import { CATEGORIES, DELIVERY_LOCATIONS } from '../data/mockData';
import { CategoryIcon } from './ProductArtwork';

export default function Header({
  activeView,
  onNavigate,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  products,
  onSelectProduct,
  location,
  onChangeLocation,
  user,
  onOpenAuth,
  onLogout,
  cartCount,
  cartTotal,
  onOpenCart,
  onOpenQuality,
  unreadAlerts = 0,
  onOpenNotifications,
}) {
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const searchRef = useRef(null);
  const locRef = useRef(null);
  const accRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
      if (locRef.current && !locRef.current.contains(e.target)) {
        setShowLocationMenu(false);
      }
      if (accRef.current && !accRef.current.contains(e.target)) {
        setShowAccountMenu(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchSuggestions =
    searchQuery.trim().length > 0
      ? products
          .filter(
            (p) =>
              p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.category.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 5)
      : [];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-2xs">
      {/* Top Trust Utility Strip (Desktop & Tablet) */}
      <div className="hidden sm:block bg-slate-900 text-slate-200 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenQuality}
              className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold hover:text-emerald-300 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Zero Compromise Quality Charter — 3-Stage Lab & Batch Verified
            </button>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-300">
              Bulk & Daily Supply Agency · GST Input Credit Ready
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Track Orders
            </button>
            <button
              type="button"
              onClick={() => onNavigate('seller')}
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-bold cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" />
              Become a Seller
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-2.5 lg:py-3">
        <div className="flex items-center justify-between gap-2.5 lg:gap-5">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => {
              onNavigate('store');
              onSelectCategory('all');
            }}
            className="flex items-center gap-2 shrink-0 group cursor-pointer text-left"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white font-black text-lg shadow-sm group-hover:scale-105 transition-transform">
              V
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                  vyaparo
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-extrabold uppercase">
                  Bulk
                </span>
              </div>
              <p className="text-[10px] font-semibold text-emerald-700 hidden sm:block">
                Quality First · Direct Agency
              </p>
            </div>
          </button>

          {/* Delivery Location Selector (Blinkit + Amazon inspired) */}
          <div ref={locRef} className="relative min-w-0 flex-1 sm:flex-initial">
            <button
              type="button"
              onClick={() => setShowLocationMenu((prev) => !prev)}
              className="w-full sm:w-auto flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition-colors text-left cursor-pointer max-w-[140px] sm:max-w-[220px]"
            >
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold text-slate-900 truncate flex items-center gap-0.5 sm:gap-1">
                  <span className="truncate">{location.eta.split('(')[0].trim()}</span>
                  <ChevronDown className="w-3 h-3 text-slate-500 shrink-0" />
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                  {location.city} · {location.pincode}
                </div>
              </div>
            </button>

            {showLocationMenu && (
              <div className="absolute left-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white border border-slate-200 shadow-xl p-3 z-50">
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-100">
                  <span className="text-xs font-extrabold text-slate-900">
                    Select Delivery Hub & Pincode
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLocationMenu(false)}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1.5 max-h-64 overflow-y-auto">
                  {DELIVERY_LOCATIONS.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        onChangeLocation(loc);
                        setShowLocationMenu(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                        loc.id === location.id
                          ? 'border-emerald-500 bg-emerald-50/70'
                          : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          {loc.city} — {loc.pincode}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                          Active Hub
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{loc.hub}</p>
                      <p className="text-[10px] font-semibold text-emerald-600 mt-0.5">
                        ⚡ {loc.eta}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Desktop & Tablet Smart Search Bar */}
          <div ref={searchRef} className="hidden md:block relative flex-1 max-w-2xl">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSearchDropdown(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setShowSearchDropdown(true);
                  if (activeView !== 'store') onNavigate('store');
                }}
                placeholder='Search "25kg Basmati", "15L Groundnut Oil", "Corrugated Boxes", "HDPE"...'
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-100 border border-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {showSearchDropdown && searchSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden z-50">
                <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Instant Wholesale Matches
                </div>
                {searchSuggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(item);
                      setShowSearchDropdown(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-emerald-50/60 transition-colors text-left border-b border-slate-100 last:border-0 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.brand} · {item.packSize}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-emerald-700 shrink-0 ml-3">
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Become a Seller Pill (Desktop) */}
            <button
              type="button"
              onClick={() => onNavigate('seller')}
              className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                activeView === 'seller'
                  ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <Store className="w-4 h-4" />
              {user?.role === 'seller' ? 'Seller Hub' : 'Sell Here'}
            </button>

            {/* Owner / Order Notifications Bell */}
            <button
              type="button"
              onClick={onOpenNotifications}
              className="relative p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer shrink-0"
              aria-label="Order notifications and actions"
              title="Order Alerts & Direct Actions"
            >
              <Bell className="w-4 h-4" />
              {unreadAlerts > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                  {unreadAlerts}
                </span>
              )}
            </button>

            {/* Login / Account Dropdown */}
            <div ref={accRef} className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setShowAccountMenu((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[11px] font-extrabold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline max-w-[90px] truncate">{user.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('buyer')}
                  className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 text-xs sm:text-sm font-bold text-slate-800 transition-all cursor-pointer shrink-0"
                >
                  <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-700" />
                  <span>Login</span>
                </button>
              )}

              {showAccountMenu && user && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-extrabold text-slate-900 truncate">{user.name}</p>
                    <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      OTP Verified · {user.role === 'seller' ? 'Partner Seller' : 'Buyer'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('orders');
                      setShowAccountMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <PackageCheck className="w-4 h-4 text-slate-500" />
                    My Bulk Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('seller');
                      setShowAccountMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Store className="w-4 h-4 text-amber-600" />
                    Seller & Family Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      setShowAccountMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 mt-1 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Cart Button (Blinkit-style vivid emerald CTA) */}
            <button
              type="button"
              onClick={onOpenCart}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 ? (
                <span className="flex items-center gap-1.5">
                  <span>{cartCount} items</span>
                  <span className="text-emerald-200">·</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </span>
              ) : (
                <span>My Cart</span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="mt-2.5 md:hidden relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (activeView !== 'store') onNavigate('store');
            }}
            placeholder="Search bulk rice, oil, packaging, raw materials..."
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-100 border border-slate-200 focus:bg-white focus:border-emerald-500 text-xs text-slate-900 placeholder:text-slate-400 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 text-slate-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Strip (Flipkart + Blinkit style visual icon tabs) */}
      {activeView === 'store' && (
        <div className="border-t border-slate-100 bg-white">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
            <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar py-2.5">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`flex flex-col items-center gap-1 min-w-[68px] sm:min-w-[82px] px-2 py-1.5 rounded-xl transition-all shrink-0 cursor-pointer border ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-50/70 shadow-2xs'
                        : 'border-transparent hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-transform ${
                        isActive
                          ? `bg-gradient-to-br ${cat.accent} text-white scale-105`
                          : `${cat.bg} text-slate-700`
                      }`}
                    >
                      {cat.id === 'all' ? (
                        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                      ) : (
                        <CategoryIcon icon={cat.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-bold text-center whitespace-nowrap ${
                        isActive ? 'text-emerald-800' : 'text-slate-700'
                      }`}
                    >
                      {cat.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
