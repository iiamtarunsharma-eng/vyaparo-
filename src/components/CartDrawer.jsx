import React, { useState, useCallback } from 'react';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ShieldCheck,
  TrendingDown,
  Truck,
  FileText,
  ArrowRight,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { getEffectiveUnitPrice } from '../data/mockData';
import CaptchaWidget from './CaptchaWidget';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onIncrement,
  onDecrement,
  onRemove,
  onClearCart,
  location,
  user,
  onPlaceOrder,
}) {
  const [gstEnabled, setGstEnabled] = useState(true);
  const [gstin, setGstin] = useState(user?.gstNumber || '23AABCV4590R1Z5');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Real-time Server CAPTCHA + SMS OTP Confirmation Gate
  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart' | 'verify'
  const [buyerPhone, setBuyerPhone] = useState(user?.contact || '');
  const [captchaState, setCaptchaState] = useState({
    ready: false,
    captchaId: '',
    captchaInput: '',
  });
  const [captchaResetTick, setCaptchaResetTick] = useState(0);
  const [otpSentInfo, setOtpSentInfo] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCaptchaChange = useCallback((next) => {
    setCaptchaState(next);
  }, []);

  if (!isOpen) return null;

  let subtotal = 0;
  let mrpTotal = 0;
  let totalUnits = 0;

  cartItems.forEach(({ product, qty }) => {
    const unitPrice = getEffectiveUnitPrice(product, qty);
    subtotal += unitPrice * qty;
    mrpTotal += product.mrp * qty;
    totalUnits += qty;
  });

  const bulkSavings = mrpTotal - subtotal;
  const freeFreightThreshold = 5000;
  const deliveryFee = subtotal === 0 || subtotal >= freeFreightThreshold ? 0 : 149;
  const grandTotal = subtotal + deliveryFee;

  const handleProceedToVerify = () => {
    setVerifyError('');
    setOtpSentInfo(null);
    setOtpInput('');
    if (user?.contact && !buyerPhone) {
      setBuyerPhone(user.contact);
    }
    setCaptchaResetTick((t) => t + 1);
    setCheckoutStep('verify');
  };

  const handleSendOrderOtp = async () => {
    setVerifyError('');
    if (!/^[6-9]\d{9}$/.test(buyerPhone.replace(/^\+91/, '').trim())) {
      setVerifyError('Enter a valid 10-digit Indian mobile number to receive your real-time SMS OTP.');
      return;
    }
    if (!captchaState.ready) {
      setVerifyError('Please enter the 6-character CAPTCHA code above first.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: buyerPhone.trim(),
          channel: 'phone',
          purpose: 'order confirmation',
          captchaId: captchaState.captchaId,
          captchaInput: captchaState.captchaInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVerifyError(data.error || 'Could not send real-time SMS OTP.');
        setCaptchaResetTick((t) => t + 1);
        return;
      }
      setOtpSentInfo(data);
      setOtpInput('');
    } catch {
      setVerifyError('Backend API is offline. Start `npm run api` to send real-time SMS OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAndPlaceOrder = async (e) => {
    e.preventDefault();
    setVerifyError('');
    if (!otpSentInfo) {
      setVerifyError('Click "Send Real-Time SMS OTP" after solving the CAPTCHA.');
      return;
    }
    if (otpInput.trim().length !== 6) {
      setVerifyError('Enter the 6-digit OTP sent to your mobile phone.');
      return;
    }

    setSubmitting(true);
    try {
      const verifyRes = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: buyerPhone.trim(),
          channel: 'phone',
          otp: otpInput.trim(),
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        setVerifyError(verifyData.error || 'OTP verification failed.');
        return;
      }

      const newOrder = {
        id: `VYP-${Math.floor(10000 + Math.random() * 89999)}`,
        date: 'Just now',
        status: 'New Order · Pending Acceptance',
        eta: `${location.city} Hub (${location.eta})`,
        total: grandTotal,
        savings: bulkSavings,
        gstInvoice: gstEnabled,
        buyerName: user?.name || 'Verified Customer',
        buyerContact: verifyData.contact,
        city: location.city,
        items: cartItems.map(({ product, qty }) => ({
          name: product.name,
          qty,
          packSize: product.packSize,
          price: getEffectiveUnitPrice(product, qty),
        })),
      };

      const placed = await onPlaceOrder(newOrder, verifyData.verificationToken);
      if (placed === false) {
        setVerifyError('Failed to save order on backend. Please retry.');
        return;
      }

      onClearCart();
      setCheckoutStep('cart');
      setOrderSuccess(newOrder);
    } catch {
      setVerifyError('Could not connect to backend API (`npm run api`).');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseDrawer = () => {
    setOrderSuccess(null);
    setCheckoutStep('cart');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                {checkoutStep === 'verify' ? 'Verify Order (Real SMS OTP)' : 'Your Bulk Cart'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {totalUnits} {totalUnits === 1 ? 'pack' : 'packs'} · Delivering to {location.city}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="p-2 rounded-full hover:bg-slate-200 text-slate-600 cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {orderSuccess ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold border border-emerald-200">
                Order #{orderSuccess.id} Placed & Owner Notified
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-3">
                Bulk Order Confirmed!
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                {orderSuccess.eta}. You saved{' '}
                <span className="font-extrabold text-emerald-700">
                  ₹{orderSuccess.savings.toLocaleString('en-IN')}
                </span>{' '}
                using Vyaparo Wholesale Rates.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCloseDrawer}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">Your wholesale cart is empty</h3>
            <p className="text-xs text-slate-500 max-w-xs">
              Add raw materials, grains, oils, or packaging supplies to unlock automatic multi-unit
              tier discounts.
            </p>
            <button
              type="button"
              onClick={handleCloseDrawer}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs cursor-pointer"
            >
              Browse Wholesale Catalog
            </button>
          </div>
        ) : checkoutStep === 'verify' ? (
          <form
            onSubmit={handleVerifyAndPlaceOrder}
            className="flex-1 overflow-y-auto p-5 space-y-4"
          >
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 flex items-center justify-between">
              <span className="font-bold">Order Total ({totalUnits} packs)</span>
              <span className="text-base font-black text-emerald-800">
                ₹{grandTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mobile Number (+91) for Real-Time SMS OTP *
              </label>
              <input
                type="tel"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="Enter 10-digit mobile number"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <CaptchaWidget
              onCaptchaChange={handleCaptchaChange}
              resetSignal={captchaResetTick}
              label="Step 1: Verify Server CAPTCHA"
            />

            <button
              type="button"
              onClick={handleSendOrderOtp}
              disabled={submitting}
              className={`w-full py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                captchaState.ready
                  ? 'bg-slate-900 hover:bg-slate-800 text-white'
                  : 'bg-slate-200 text-slate-500'
              }`}
            >
              {submitting ? 'Sending SMS...' : 'Send Real-Time SMS OTP'}
            </button>

            {otpSentInfo && (
              <div className="space-y-3 pt-1">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
                  Real-time 6-digit OTP sent to <strong>{otpSentInfo.destination}</strong> via{' '}
                  <strong>{otpSentInfo.provider?.toUpperCase()}</strong>.
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
                    <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                    Step 2: Enter 6-Digit SMS OTP *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit code from SMS"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-center text-base font-extrabold tracking-widest outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            )}

            {verifyError && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2 leading-relaxed">
                {verifyError}
              </p>
            )}

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setCheckoutStep('cart')}
                className="px-4 py-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md cursor-pointer"
              >
                {submitting ? 'Verifying...' : 'Confirm & Place Order'}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="px-5 py-2.5 bg-emerald-50 border-b border-emerald-100 flex items-center gap-2 text-xs">
              <Truck className="w-4 h-4 text-emerald-700 shrink-0" />
              {subtotal >= freeFreightThreshold ? (
                <span className="font-bold text-emerald-800">
                  FREE Bulk Fleet Delivery unlocked! (Orders ₹5,000+)
                </span>
              ) : (
                <span className="text-emerald-900">
                  Add{' '}
                  <strong className="font-extrabold">
                    ₹{(freeFreightThreshold - subtotal).toLocaleString('en-IN')}
                  </strong>{' '}
                  more for FREE bulk fleet delivery
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cartItems.map(({ product, qty }) => {
                const unitPrice = getEffectiveUnitPrice(product, qty);
                const nextTier = product.bulkTiers?.find((t) => t.minQty > qty);
                return (
                  <div
                    key={product.id}
                    className="rounded-2xl border border-slate-200 p-3 space-y-2 bg-white shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-900 line-clamp-2">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {product.packSize} · ₹{unitPrice.toLocaleString('en-IN')}/unit
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {nextTier && (
                      <div className="flex items-center justify-between text-[11px] bg-amber-50 text-amber-900 px-2.5 py-1 rounded-lg border border-amber-200/80">
                        <span className="flex items-center gap-1 font-semibold">
                          <TrendingDown className="w-3.5 h-3.5 text-amber-600" />
                          Add {nextTier.minQty - qty} more for ₹
                          {nextTier.price.toLocaleString('en-IN')}/unit
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center rounded-xl border border-emerald-600 bg-emerald-50 text-emerald-800">
                        <button
                          type="button"
                          onClick={() => onDecrement(product)}
                          className="px-2.5 py-1 hover:bg-emerald-100 rounded-l-xl cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-extrabold">{qty}</span>
                        <button
                          type="button"
                          onClick={() => onIncrement(product)}
                          className="px-2.5 py-1 hover:bg-emerald-100 rounded-r-xl cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-black text-slate-950">
                        ₹{(unitPrice * qty).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                );
              })}

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    Claim GST Input Tax Credit (B2B Invoice)
                  </span>
                  <input
                    type="checkbox"
                    checked={gstEnabled}
                    onChange={(e) => setGstEnabled(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                </label>
                {gstEnabled && (
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="Enter 15-digit GSTIN"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold uppercase outline-none focus:border-emerald-500"
                  />
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
                <p className="text-xs font-bold text-slate-800">Payment Mode</p>
                <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
                  {[
                    { id: 'upi', label: 'UPI / QR' },
                    { id: 'credit', label: '14-Day Credit' },
                    { id: 'cod', label: 'Pay on Delivery' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`py-2 px-2 rounded-lg border transition-all cursor-pointer ${
                        paymentMethod === m.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-white space-y-3">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Wholesale Subtotal</span>
                  <span className="font-bold text-slate-900">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Total MRP & Tier Savings</span>
                  <span>- ₹{bulkSavings.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Hub Freight / Delivery</span>
                  <span className="font-bold text-emerald-700">
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-950 pt-1.5 border-t border-slate-100">
                  <span>Grand Total</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleProceedToVerify}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Place Order via CAPTCHA & SMS OTP
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
