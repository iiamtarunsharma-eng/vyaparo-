import React from 'react';
import { X, ShieldCheck, Microscope, PackageCheck, Award, CheckCircle2 } from 'lucide-react';

export default function QualityModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const pillars = [
    {
      icon: Microscope,
      title: '1. Farm, Mill & Factory Source Audit',
      desc: 'Every partner agency and manufacturer is onboarded only after verifying FSSAI/ISO credentials, hygiene practices, and direct origin sourcing.',
      checks: ['Direct Mandi & Factory Lots', 'Zero Middlemen Re-bagging'],
    },
    {
      icon: ShieldCheck,
      title: '2. 3-Point Batch Quality Testing',
      desc: 'Random samples from every incoming bulk lot undergo moisture, Sortex purity, weight accuracy, and chemical/dye-free screening before listing.',
      checks: ['Moisture & Purity Score >= 98.8%', 'COA & Lab Report Attached'],
    },
    {
      icon: PackageCheck,
      title: '3. Tamper-Evident Sealed Dispatch',
      desc: 'Bulk sacks, oil tins, and daily cartons leave our hubs with batch seals and instant replacement guarantee if quality falls short by even 1%.',
      checks: ['No-Questions-Asked Lot Replacement', 'Full Weight Accuracy Guarantee'],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 p-6 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-extrabold uppercase tracking-wider mb-1">
            <Award className="w-4 h-4" />
            Vyaparo Zero Compromise Charter
          </div>
          <h2 className="text-2xl font-extrabold">Good Price Never Means Lower Quality</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            We cut distribution layers—not material grade. Here is how we guarantee 99%+ purity on
            every wholesale & daily essential order.
          </p>
        </div>

        <div className="p-6 space-y-4">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-4 bg-slate-50/70"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-extrabold text-slate-900">{pillar.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{pillar.desc}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {pillar.checks.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
