import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Store,
  Truck,
  Plus,
  Minus,
  Star,
  Award,
} from 'lucide-react';
import { ProductArtwork } from './ProductArtwork';
import { getEffectiveUnitPrice, getActiveTierIndex } from '../data/mockData';

export default function ProductModal({ product, currentCartQty, onClose, onSetCartQty }) {
  const [qty, setQty] = useState(Math.max(currentCartQty || 0, product?.moq || 1));

  useEffect(() => {
    if (product) {
      setQty(Math.max(currentCartQty || 0, product.moq || 1));
    }
  }, [product, currentCartQty]);

  if (!product) return null;

  const unitPrice = getEffectiveUnitPrice(product, qty);
  const activeTierIdx = getActiveTierIndex(product, qty);
  const totalAmount = unitPrice * qty;
  const totalMrp = product.mrp * qty;
  const totalSavings = totalMrp - totalAmount;

  const handleConfirm = () => {
    onSetCartQty(product, qty);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer"
          aria-label="Close product details"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Visual & Quality Column */}
          <div className="md:col-span-5 bg-slate-50 p-5 flex flex-col justify-between gap-4 border-b md:border-b-0 md:border-r border-slate-200">
            <div className="h-56 sm:h-64">
              <ProductArtwork product={product} size="lg" />
            </div>

            {/* Lab Quality Checks */}
            <div className="rounded-2xl bg-white border border-emerald-200 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Zero Compromise Lab Checks
                </span>
                <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  {product.qualityScore}
                </span>
              </div>
              <p className="text-[11px] font-bold text-slate-700">{product.qualityGrade}</p>
              <ul className="space-y-1">
                {product.labChecks?.map((check) => (
                  <li key={check} className="flex items-center gap-1.5 text-[11px] text-slate-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    {check}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Pricing & Bulk Tiers Column */}
          <div className="md:col-span-7 p-5 sm:p-6 space-y-4">
            <div className="space-y-1.5 pr-8">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {product.brand}
                </span>
                <span className="inline-flex items-center gap-1 text-amber-700 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  {product.rating} ({product.reviews} verified buyers)
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                {product.name}
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                Unit Pack: <span className="text-slate-800">{product.packSize}</span> · MOQ:{' '}
                {product.moq || 1}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {product.description}
            </p>

            {/* Interactive Bulk Tier Selector */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                Click a Wholesale Tier to Auto-Apply Rate
              </p>
              <div className="grid grid-cols-3 gap-2">
                {product.bulkTiers?.map((tier, idx) => {
                  const isActive = idx === activeTierIdx;
                  return (
                    <button
                      key={tier.label}
                      type="button"
                      onClick={() => setQty(tier.minQty)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isActive
                          ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <p className="text-[10px] font-bold text-slate-500 leading-tight">{tier.label}</p>
                      <p className="text-sm font-black text-slate-900 mt-0.5">
                        ₹{tier.price.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] font-semibold text-emerald-700">per unit</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Origin & Supplier Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] bg-slate-50 rounded-xl p-3 border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-slate-700">
                <Store className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="truncate font-semibold">{product.supplierName}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate font-semibold">{product.origin}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <Truck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span className="font-semibold leading-tight">{product.deliveryEta}</span>
              </div>
            </div>

            {/* Quantity & Add to Cart Footer */}
            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.max(product.moq || 1, prev - 1))}
                    className="p-2.5 text-slate-700 hover:bg-slate-100 rounded-l-xl cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min={product.moq || 1}
                    value={qty}
                    onChange={(e) =>
                      setQty(Math.max(product.moq || 1, parseInt(e.target.value || '1', 10)))
                    }
                    className="w-14 text-center font-extrabold text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((prev) => prev + 1)}
                    className="p-2.5 text-slate-700 hover:bg-slate-100 rounded-r-xl cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <p className="text-lg font-black text-slate-950">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] font-bold text-emerald-700">
                    You save ₹{totalSavings.toLocaleString('en-IN')} on this lot
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                {currentCartQty > 0 ? 'Update Bulk Cart' : 'Add Lot to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
