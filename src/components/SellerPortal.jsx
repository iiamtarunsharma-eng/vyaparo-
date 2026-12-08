import React, { useState } from 'react';
import {
  Store,
  ShieldCheck,
  TrendingUp,
  PackagePlus,
  CheckCircle2,
  ArrowLeft,
  Truck,
  Award,
  Sparkles,
  IndianRupee,
  ClipboardList,
} from 'lucide-react';
import { CATEGORIES } from '../data/mockData';

const CATEGORY_COLORS = {
  grains: { bg: '#FEF3C7', accent: '#D97706' },
  oils: { bg: '#FFEDD5', accent: '#EA580C' },
  dairy: { bg: '#E0F2FE', accent: '#0284C7' },
  raw: { bg: '#F3E8FF', accent: '#7C3AED' },
  packaging: { bg: '#FEF9C3', accent: '#B45309' },
  cleaning: { bg: '#CFFAFE', accent: '#0E7490' },
  beverages: { bg: '#FFE4E6', accent: '#BE123C' },
  hardware: { bg: '#E2E8F0', accent: '#334155' },
  pharma: { bg: '#CCFBF1', accent: '#0F766E' },
};

export default function SellerPortal({
  user,
  onOpenSellerAuth,
  products,
  onAddProduct,
  onBackToStore,
  incomingOrders,
  onUpdateIncomingStatus,
}) {
  const isVerifiedSeller = user?.role === 'seller';

  const [publishedToast, setPublishedToast] = useState(null);

  // Add Product Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('grains');
  const [packSize, setPackSize] = useState('25 kg Sack');
  const [mrp, setMrp] = useState('2400');
  const [price, setPrice] = useState('1950');
  const [tier5Price, setTier5Price] = useState('1820');
  const [tier20Price, setTier20Price] = useState('1690');
  const [qualityGrade, setQualityGrade] = useState('Lab Verified · Grade A+');
  const [origin, setOrigin] = useState('Indore, MP');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const sellerProducts = products.filter(
    (p) => p.isSellerAdded || p.supplierName === user?.businessName
  );

  const handlePublishProduct = (e) => {
    e.preventDefault();
    setFormError('');

    if (!isVerifiedSeller) {
      onOpenSellerAuth();
      return;
    }

    if (name.trim().length < 4) {
      setFormError('Please enter a descriptive product name (at least 4 characters).');
      return;
    }

    const numMrp = Number(mrp);
    const numPrice = Number(price);
    const numTier5 = Number(tier5Price);
    const numTier20 = Number(tier20Price);

    if (!numPrice || numPrice <= 0 || numMrp < numPrice) {
      setFormError('Please enter valid prices (MRP should be >= Base Wholesale Price).');
      return;
    }

    const palette = CATEGORY_COLORS[category] || { bg: '#ECFDF5', accent: '#059669' };
    const tag = packSize.split(' ').slice(0, 2).join(' ').toUpperCase();

    const newProduct = {
      id: `vyp-seller-${Date.now()}`,
      name: name.trim(),
      brand: user.businessName || user.name,
      category,
      packSize: packSize.trim() || '1 Unit Pack',
      moq: 1,
      mrp: numMrp,
      price: numPrice,
      bulkTiers: [
        { minQty: 1, label: '1 - 4 Units', price: numPrice },
        { minQty: 5, label: '5 - 19 Units', price: numTier5 > 0 ? numTier5 : Math.round(numPrice * 0.93) },
        { minQty: 20, label: '20+ Units (Agency)', price: numTier20 > 0 ? numTier20 : Math.round(numPrice * 0.86) },
      ],
      rating: 5.0,
      reviews: 1,
      stock: 250,
      qualityGrade: qualityGrade.trim() || 'Partner Quality Certified',
      qualityScore: '99.5%',
      origin: origin.trim() || 'India Direct',
      supplierName: user.businessName || user.name,
      deliveryEta: 'Same-Day Dispatch',
      badge: 'New Partner Lot',
      visual: { ...palette, tag },
      description:
        description.trim() ||
        'Direct wholesale lot listed by a CAPTCHA & OTP verified Vyaparo Partner Seller with strict quality assurance.',
      labChecks: ['Partner Batch Declaration', 'Weight & Seal Verified', 'Vyaparo Quality Protected'],
      isSellerAdded: true,
    };

    onAddProduct(newProduct);
    setPublishedToast(newProduct.name);
    setName('');
    setDescription('');
    setTimeout(() => setPublishedToast(null), 5000);
  };

  const cycleOrderStatus = (orderId) => {
    const target = incomingOrders.find((o) => o.id === orderId);
    if (!target) return;
    const nextStatus =
      target.status === 'Ready to Pack' || target.status === 'New Order · Pending Acceptance'
        ? 'Dispatched Fleet'
        : target.status === 'Dispatched Fleet' || target.status === 'Dispatched'
        ? 'Delivered · Quality Passed'
        : 'Ready to Pack';
    onUpdateIncomingStatus(orderId, nextStatus);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-6 space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Marketplace Storefront
        </button>

        {isVerifiedSeller && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Verified Family Seller: {user.businessName || user.name}
          </span>
        )}
      </div>

      {/* Onboarding Hero Banner (Shown prominently if not yet seller-verified) */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              Become Part of the Vyaparo Family
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">
              {isVerifiedSeller
                ? `Welcome, ${user.businessName || user.name}!`
                : 'Sell Your Bulk Goods & Raw Materials Directly to 50,000+ Buyers'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Manufacturers, millers, wholesale agencies, and farm co-ops can create a verified
              account in 60 seconds using CAPTCHA + OTP security, publish bulk tier pricing, and
              grow with zero quality compromises.
            </p>

            {!isVerifiedSeller && (
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenSellerAuth}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm shadow-lg transition-all cursor-pointer"
                >
                  <Store className="w-4 h-4" />
                  Create Seller Account (OTP + CAPTCHA)
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-center gap-3">
              <IndianRupee className="w-7 h-7 text-amber-300 shrink-0" />
              <div>
                <p className="text-xs font-extrabold">48-Hour Direct Bank Payouts</p>
                <p className="text-[11px] text-slate-300">0% onboarding fee · Transparent margins</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-center gap-3">
              <Truck className="w-7 h-7 text-emerald-300 shrink-0" />
              <div>
                <p className="text-xs font-extrabold">Vyaparo Hub Logistics</p>
                <p className="text-[11px] text-slate-300">We pick up bulk sacks & cartons from your gate</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 flex items-center gap-3">
              <Award className="w-7 h-7 text-sky-300 shrink-0" />
              <div>
                <p className="text-xs font-extrabold">Quality Verified Badge</p>
                <p className="text-[11px] text-slate-300">Stand out with lab-checked buyer trust</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Seller Dashboard KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">Your Live Listings</p>
          <p className="text-2xl font-black text-slate-900 mt-1">
            {isVerifiedSeller ? sellerProducts.length + 3 : 0}
          </p>
          <span className="text-[11px] font-bold text-emerald-700">Synced with Storefront</span>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">Incoming Bulk Orders</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{incomingOrders.length}</p>
          <span className="text-[11px] font-bold text-amber-700">1 Ready to Pack</span>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">30-Day Sample Volume</p>
          <p className="text-2xl font-black text-slate-900 mt-1">₹1,84,200</p>
          <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +18% vs last month
          </span>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">Quality Trust Score</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">99.5%</p>
          <span className="text-[11px] font-bold text-slate-500">Zero Compromise Tier</span>
        </div>
      </div>

      {publishedToast && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-emerald-900">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <p className="text-xs sm:text-sm font-bold">
              &ldquo;{publishedToast}&rdquo; is now LIVE in the Vyaparo marketplace catalog!
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToStore}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer"
          >
            View in Storefront
          </button>
        </div>
      )}

      {/* Main Two-Column Seller Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Publish Product Form */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <PackagePlus className="w-5 h-5 text-emerald-600" />
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  List a New Bulk / Daily Product
                </h2>
                <p className="text-xs text-slate-500">
                  Published items appear immediately in the live buyer catalog.
                </p>
              </div>
            </div>
            {!isVerifiedSeller && (
              <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                OTP Verification Required
              </span>
            )}
          </div>

          <form onSubmit={handlePublishProduct} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Organic Lokwan Wheat Grade A (Cleaned Bulk)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:border-emerald-500 outline-none"
                >
                  {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pack / Unit Size *
                </label>
                <input
                  type="text"
                  value={packSize}
                  onChange={(e) => setPackSize(e.target.value)}
                  placeholder="e.g., 25 kg Sack / Case of 24"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">MRP (₹) *</label>
                <input
                  type="number"
                  value={mrp}
                  onChange={(e) => setMrp(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Base Rate (1–4 Units) ₹ *
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Bulk Tier (5+ Units) ₹
                </label>
                <input
                  type="number"
                  value={tier5Price}
                  onChange={(e) => setTier5Price(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Agency Tier (20+ Units) ₹
                </label>
                <input
                  type="number"
                  value={tier20Price}
                  onChange={(e) => setTier20Price(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quality Certification / Grade
                </label>
                <input
                  type="text"
                  value={qualityGrade}
                  onChange={(e) => setQualityGrade(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Dispatch Origin City
                </label>
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quality & Product Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe purity standards, shelf life, packaging type, and ideal buyers..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
                />
              </div>
            </div>

            {formError && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              {isVerifiedSeller
                ? 'Publish Product to Live Marketplace'
                : 'Verify Seller Account via CAPTCHA + OTP to Publish'}
            </button>
          </form>
        </div>

        {/* Incoming Orders & Recently Added Seller Lots */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <ClipboardList className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-extrabold text-slate-900">
                Sample Incoming Bulk Orders
              </h3>
            </div>

            <div className="space-y-2.5">
              {incomingOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-slate-200 p-3 bg-slate-50/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">
                      {ord.id} · {ord.buyer}
                    </span>
                    <button
                      type="button"
                      onClick={() => cycleOrderStatus(ord.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer ${
                        ord.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.status === 'Dispatched'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ord.status}
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">
                    {ord.item} × <strong className="text-slate-900">{ord.qty}</strong> ({ord.city})
                  </p>
                  <p className="text-xs font-black text-emerald-700">
                    Payout: ₹{ord.amount.toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              Tip: Click an order status pill above to simulate dispatch workflow.
            </p>
          </div>

          {sellerProducts.length > 0 && (
            <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900">
                Your Newly Published Products ({sellerProducts.length})
              </h3>
              <div className="space-y-2">
                {sellerProducts.map((sp) => (
                  <div
                    key={sp.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-slate-900 truncate">{sp.name}</p>
                      <p className="text-[11px] text-slate-600">{sp.packSize}</p>
                    </div>
                    <span className="font-black text-emerald-800 shrink-0">
                      ₹{sp.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
