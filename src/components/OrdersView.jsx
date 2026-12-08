import React from 'react';
import { PackageCheck, Truck, FileText, ArrowLeft, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function OrdersView({ orders, onBackToStore }) {
  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Marketplace
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900">My Wholesale & Daily Orders</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track bulk fleet dispatches, quality batch certificates, and GST invoices.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900">#{order.id}</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Placed: {order.date} · <Truck className="w-3 h-3 inline mr-1" />
                    {order.eta}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-lg font-black text-slate-950">
                  ₹{order.total.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] font-bold text-emerald-700">
                  Saved ₹{order.savings.toLocaleString('en-IN')} in bulk rates
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl"
                >
                  <div>
                    <span className="font-bold text-slate-900">{item.name}</span>
                    <span className="text-slate-500 ml-2">
                      ({item.packSize} × {item.qty})
                    </span>
                  </div>
                  <span className="font-extrabold text-slate-800">
                    ₹{(item.price * item.qty).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Quality Lot Sealed & Batch Tested
              </span>
              {order.gstInvoice && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold">
                  <FileText className="w-3.5 h-3.5" />
                  GST Tax Invoice Included
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
