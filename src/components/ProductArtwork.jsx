import React from 'react';
import {
  Sparkles,
  Wheat,
  Droplets,
  Milk,
  Layers,
  Package,
  SprayCan,
  Coffee,
  Wrench,
  HeartPulse,
} from 'lucide-react';

export function CategoryIcon({ icon, className = 'w-6 h-6' }) {
  switch (icon) {
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'wheat':
      return <Wheat className={className} />;
    case 'droplet':
      return <Droplets className={className} />;
    case 'milk':
      return <Milk className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'package':
      return <Package className={className} />;
    case 'spray':
      return <SprayCan className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'heart':
      return <HeartPulse className={className} />;
    default:
      return <Package className={className} />;
  }
}

export function ProductArtwork({ product, size = 'md' }) {
  const bg = product.visual?.bg || '#ECFDF5';
  const accent = product.visual?.accent || '#059669';
  const tag = product.visual?.tag || 'BULK';

  if (product.customImage) {
    return (
      <div
        className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl"
        style={{ backgroundColor: bg }}
      >
        <img
          src={product.customImage}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        <span
          className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white shadow-sm"
          style={{ backgroundColor: accent }}
        >
          {tag}
        </span>
      </div>
    );
  }

  const iconSize = size === 'lg' ? 'w-16 h-16' : 'w-11 h-11';
  const cat = product.category;

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl select-none"
      style={{ backgroundColor: bg }}
    >
      {/* Subtle geometric bulk backdrop */}
      <svg
        viewBox="0 0 160 120"
        className="absolute inset-0 w-full h-full opacity-35"
        aria-hidden="true"
      >
        <circle cx="132" cy="24" r="34" fill={accent} fillOpacity="0.16" />
        <circle cx="24" cy="105" r="28" fill={accent} fillOpacity="0.12" />
        <rect
          x="18"
          y="16"
          width="24"
          height="24"
          rx="6"
          transform="rotate(-12 18 16)"
          fill={accent}
          fillOpacity="0.1"
        />
      </svg>

      {/* Crisp center stylized pack illustration */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div
          className="rounded-2xl p-3.5 shadow-sm border border-white/70 bg-white/85 backdrop-blur-xs transition-transform duration-300 group-hover:scale-105"
          style={{ color: accent }}
        >
          {cat === 'grains' && <Wheat className={iconSize} strokeWidth={1.75} />}
          {cat === 'oils' && <Droplets className={iconSize} strokeWidth={1.75} />}
          {cat === 'dairy' && <Milk className={iconSize} strokeWidth={1.75} />}
          {cat === 'raw' && <Layers className={iconSize} strokeWidth={1.75} />}
          {cat === 'packaging' && <Package className={iconSize} strokeWidth={1.75} />}
          {cat === 'cleaning' && <SprayCan className={iconSize} strokeWidth={1.75} />}
          {cat === 'beverages' && <Coffee className={iconSize} strokeWidth={1.75} />}
          {cat === 'hardware' && <Wrench className={iconSize} strokeWidth={1.75} />}
          {cat === 'pharma' && <HeartPulse className={iconSize} strokeWidth={1.75} />}
          {!['grains', 'oils', 'dairy', 'raw', 'packaging', 'cleaning', 'beverages', 'hardware', 'pharma'].includes(cat) && (
            <Package className={iconSize} strokeWidth={1.75} />
          )}
        </div>
      </div>

      {/* Pack / Unit Pill */}
      <span
        className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide text-white shadow-xs"
        style={{ backgroundColor: accent }}
      >
        {tag}
      </span>
    </div>
  );
}
