import React from 'react';
import { Plus, Minus, ShieldCheck, Star, Zap, TrendingDown } from 'lucide-react';
import { ProductArtwork } from './ProductArtwork';
import { getEffectiveUnitPrice } from '../data/mockData';

export default function ProductCard({
  product,
  cartQty,
  onAdd,
  onDecrement,
  onOpenDetail,
}) {
  const effectivePrice = getEffectiveUnitPrice(product, Math.max(cartQty, product.moq || 1));
  const discountPct = Math.round(((product.mrp - effectivePrice) / product.mrp) * 100);
  const topTier = product.bulkTiers?.[product.bulkTiers.length - 1];

  return (
    <div className="group flex flex-col min-w-0 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-lg transition-all duration-200 overflow-hidden">
      {/* Image / Artwork Header */}
      <div
        onClick={() => onOpenDetail(product)}
        className="relative h-32 sm:h-40 p-2 sm:p-2.5 cursor-pointer"
      >
        <ProductArtwork product={product} />

        {/* Top Badges Row — flex layout prevents overlap on narrow mobile cards */}
        <div className="absolute top-3 sm:top-4 inset-x-3 sm:inset-x-4 flex items-center justify-between gap-1 pointer-events-none">
          {product.badge ? (
            <span
              className={`px-1.5 sm:px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] font-extrabold shadow-xs truncate max-w-[62%] ${
                product.badge === 'Zero Compromise'
                  ? 'bg-emerald-700 text-white'
                  : product.badge === 'Bulk Saver'
                  ? 'bg-amber-400 text-slate-950'
                  : product.badge === 'Industrial'
                  ? 'bg-slate-900 text-white'
                  : 'bg-rose-600 text-white'
              }`}
            >
              {product.badge}
            </span>
          ) : (
            <span />
          )}

          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white/95 text-emerald-800 border border-emerald-200 text-[9px] sm:text-[10px] font-extrabold shadow-xs shrink-0">
            <ShieldCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-600" />
            {product.qualityScore}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between p-2.5 sm:p-3 pt-1 space-y-1.5 sm:space-y-2 min-w-0">
        <div onClick={() => onOpenDetail(product)} className="cursor-pointer space-y-1">
          {/* ETA & Rating Row */}
          <div className="flex items-center justify-between gap-1 text-[10px]">
            <span className="inline-flex items-center gap-0.5 font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
              <Zap className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
              {product.deliveryEta}
            </span>
            <span className="inline-flex items-center gap-0.5 font-bold text-slate-700">
              <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
              {product.rating}
            </span>
          </div>

          <p className="text-[11px] font-semibold text-emerald-700 truncate">{product.brand}</p>

          <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 leading-snug min-h-[2.4em]">
            {product.name}
          </h3>

          <p className="text-[11px] font-medium text-slate-500">{product.packSize}</p>
        </div>

        {/* Bulk Tier Callout */}
        {topTier && (
          <div
            onClick={() => onOpenDetail(product)}
            className="cursor-pointer flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 border border-amber-200/80 text-[10px] font-bold text-amber-900"
          >
            <TrendingDown className="w-3 h-3 text-amber-600 shrink-0" />
            <span className="truncate">
              {topTier.label}: ₹{topTier.price.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        {/* Price & Blinkit-style Stepper Row */}
        <div className="pt-1 flex items-center justify-between gap-1.5 min-w-0">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="text-xs sm:text-base font-extrabold text-slate-950">
                ₹{effectivePrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] sm:text-[11px] text-slate-400 line-through">
                ₹{product.mrp.toLocaleString('en-IN')}
              </span>
            </div>
            <span className="block text-[9px] sm:text-[10px] font-extrabold text-emerald-700 truncate">
              {discountPct}% OFF{cartQty >= (product.bulkTiers?.[1]?.minQty || 999) ? ' · Tier' : ''}
            </span>
          </div>

          {cartQty > 0 ? (
            <div className="inline-flex items-center rounded-xl bg-emerald-600 text-white shadow-sm overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => onDecrement(product)}
                className="px-1.5 sm:px-2 py-1.5 hover:bg-emerald-700 transition-colors cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
              <span className="px-1 sm:px-2 text-[11px] sm:text-xs font-extrabold min-w-[18px] sm:min-w-[24px] text-center">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={() => onAdd(product)}
                className="px-1.5 sm:px-2 py-1.5 hover:bg-emerald-700 transition-colors cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(product)}
              className="px-2.5 sm:px-3.5 py-1.5 rounded-xl border border-emerald-600 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white font-extrabold text-[11px] sm:text-xs transition-all cursor-pointer shrink-0"
            >
              ADD +
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
