import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Smartphone,
  Mail,
  Store,
  User,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  RotateCcw,
} from 'lucide-react';
import CaptchaWidget from './CaptchaWidget';

export default function OtpAuthModal({
  isOpen,
  initialMode = 'buyer', // 'buyer' | 'seller'
  onClose,
  onSuccess,
}) {
  const [role, setRole] = useState(initialMode);
  const [authType, setAuthType] = useState('signup'); // 'login' | 'signup'
  const [channel, setChannel] = useState('phone'); // 'phone' | 'email'
  const [contact, setContact] = useState('');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');

  const [captchaState, setCaptchaState] = useState({
    ready: false,
    captchaId: '',
    captchaInput: '',
  });
  const [captchaResetTick, setCaptchaResetTick] = useState(0);

  const [step, setStep] = useState('details'); // 'details' | 'otp' | 'done'
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [timer, setTimer] = useState(0);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const otpRefs = useRef([]);

  const handleCaptchaChange = useCallback((next) => {
    setCaptchaState(next);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setRole(initialMode);
      setStep('details');
      setOtpDigits(['', '', '', '', '', '']);
      setOtpError('');
      setFormError('');
      setDeliveryInfo(null);
      setCaptchaResetTick((t) => t + 1);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (timer <= 0) return undefined;
    const id = setInterval(() => setTimer((prev) => prev - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  if (!isOpen) return null;

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setFormError('');

    if (channel === 'phone' && !/^[6-9]\d{9}$/.test(contact.trim())) {
      setFormError('Please enter a valid 10-digit Indian mobile number (starts with 6-9).');
      return;
    }
    if (channel === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (authType === 'signup' && fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (role === 'seller' && authType === 'signup' && businessName.trim().length < 2) {
      setFormError('Please enter your Agency / Shop / Factory name.');
      return;
    }
    if (!captchaState.ready) {
      setFormError('Please enter the 6-character security CAPTCHA code above.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: contact.trim(),
          channel,
          purpose: role === 'seller' ? 'seller onboarding' : 'account login',
          captchaId: captchaState.captchaId,
          captchaInput: captchaState.captchaInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Failed to send OTP.');
        setCaptchaResetTick((t) => t + 1);
        return;
      }

      setDeliveryInfo(data);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpError('');
      setTimer(30);
      setStep('otp');
      setTimeout(() => otpRefs.current[0]?.focus(), 80);
    } catch {
      setFormError('Could not reach Vyaparo Backend API. Make sure `npm run api` is running.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpChange = (idx, value) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...otpDigits];
      next[idx] = '';
      setOtpDigits(next);
      setOtpError('');
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      pasted.forEach((d, i) => {
        next[i] = d;
      });
      setOtpDigits(next);
      setOtpError('');
      otpRefs.current[Math.min(pasted.length, 5)]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[idx] = clean;
    setOtpDigits(next);
    setOtpError('');
    if (idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    if (entered.length < 6) {
      setOtpError('Please enter all 6 digits received on your phone/email.');
      return;
    }

    setSubmitting(true);
    setOtpError('');
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: contact.trim(),
          channel,
          otp: entered,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || 'Invalid OTP code.');
        return;
      }

      setStep('done');
      const userPayload = {
        name: fullName.trim() || (role === 'seller' ? 'Verified Vyaparo Seller' : 'Verified Buyer'),
        contact: data.contact || contact.trim(),
        channel,
        role,
        businessName: businessName.trim() || (role === 'seller' ? 'Vyaparo Partner Store' : ''),
        gstNumber: gstNumber.trim().toUpperCase(),
        verificationToken: data.verificationToken,
        verifiedAt: new Date().toLocaleTimeString(),
      };

      setTimeout(() => {
        onSuccess(userPayload);
        onClose();
      }, 900);
    } catch {
      setOtpError('Backend verification error. Check `npm run api`.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            aria-label="Close authentication modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-emerald-100 text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            Real-Time SMS OTP & CAPTCHA Security
          </div>
          <h2 className="text-xl font-extrabold">
            {role === 'seller' ? 'Join the Vyaparo Seller Family' : 'Welcome to Vyaparo Wholesale'}
          </h2>
          <p className="text-xs text-emerald-50/90 mt-1">
            {role === 'seller'
              ? 'Verify your mobile number via live SMS OTP to list bulk goods & accept orders.'
              : 'Verify your mobile number via live SMS OTP for wholesale orders & GST invoices.'}
          </p>
        </div>

        <div className="p-6">
          {step === 'details' && (
            <>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 mb-4">
                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    role === 'buyer'
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  Buyer Account
                </button>
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    role === 'seller'
                      ? 'bg-white text-amber-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Store className="w-3.5 h-3.5" />
                  Seller / Partner
                </button>
              </div>

              <div className="flex items-center justify-between mb-4 text-xs">
                <span className="text-slate-500 font-medium">
                  {authType === 'signup' ? 'Creating a new account' : 'Sign in to existing account'}
                </span>
                <button
                  type="button"
                  onClick={() => setAuthType(authType === 'signup' ? 'login' : 'signup')}
                  className="font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  {authType === 'signup' ? 'Already registered? Login' : 'New here? Create Account'}
                </button>
              </div>

              <form onSubmit={handleRequestOtp} className="space-y-3.5">
                {authType === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Rajesh Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>
                )}

                {role === 'seller' && authType === 'signup' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Business / Agency Name *
                      </label>
                      <input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g., Sharma Agro Traders"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        GSTIN (Optional)
                      </label>
                      <input
                        type="text"
                        value={gstNumber}
                        onChange={(e) => setGstNumber(e.target.value)}
                        placeholder="23AABCU9603R1ZM"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm uppercase focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      {channel === 'phone' ? 'Mobile Number (India +91) *' : 'Email Address *'}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setChannel(channel === 'phone' ? 'email' : 'phone');
                        setContact('');
                      }}
                      className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      Use {channel === 'phone' ? 'Email instead' : 'Mobile SMS instead'}
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">
                      {channel === 'phone' ? (
                        <Smartphone className="w-4 h-4" />
                      ) : (
                        <Mail className="w-4 h-4" />
                      )}
                    </span>
                    <input
                      type={channel === 'phone' ? 'tel' : 'email'}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={channel === 'phone' ? '9876543210' : 'orders@yourbusiness.com'}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>
                </div>

                <CaptchaWidget
                  onCaptchaChange={handleCaptchaChange}
                  resetSignal={captchaResetTick}
                  label="Verify Server CAPTCHA to send real SMS OTP"
                />

                {formError && (
                  <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 leading-relaxed">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white shadow-md transition-all cursor-pointer ${
                    captchaState.ready
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25'
                      : 'bg-slate-400 hover:bg-slate-500'
                  }`}
                >
                  {submitting ? 'Sending Real-Time OTP...' : 'Send 6-Digit SMS OTP'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900">
                <p className="font-extrabold">
                  Real-time OTP sent to {deliveryInfo?.destination || contact}
                </p>
                <p className="text-[11px] text-emerald-700 mt-0.5">
                  Delivered via {deliveryInfo?.provider?.toUpperCase() || 'SMS'}. Check your mobile
                  messages (expires in 5 minutes).
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-emerald-600" />
                    Enter 6-Digit Verification Code
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('details');
                      setCaptchaResetTick((t) => t + 1);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Change number / Resend
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="h-12 text-center text-lg font-extrabold rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none bg-slate-50 focus:bg-white transition-all"
                    />
                  ))}
                </div>
              </div>

              {otpError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {otpError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/25 transition-all cursor-pointer"
              >
                {submitting ? 'Verifying...' : 'Verify OTP & Continue'}
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                {timer > 0 ? (
                  <span>Resend available in {timer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setStep('details');
                      setCaptchaResetTick((t) => t + 1);
                    }}
                    className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Request New OTP (with CAPTCHA)
                  </button>
                )}
              </div>
            </form>
          )}

          {step === 'done' && (
            <div className="py-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">Mobile & CAPTCHA Verified!</h3>
              <p className="text-sm text-slate-600">
                {role === 'seller'
                  ? 'Welcome to the Vyaparo Seller Family! Opening your Seller Dashboard...'
                  : 'Your Vyaparo wholesale account is now active.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
