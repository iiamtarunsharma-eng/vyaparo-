import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CaptchaWidget({
  onCaptchaChange,
  resetSignal = 0,
  label = 'Security CAPTCHA Verification',
}) {
  const [captchaId, setCaptchaId] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const fetchChallenge = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    setInput('');
    onCaptchaChange?.({ ready: false, captchaId: '', captchaInput: '' });
    try {
      const res = await fetch('/api/captcha');
      if (!res.ok) throw new Error('Unable to load CAPTCHA from backend.');
      const data = await res.json();
      setCaptchaId(data.captchaId);
      setSvgMarkup(data.svg);
    } catch {
      setLoadError('Backend API offline. Start `npm run api` to load CAPTCHA.');
    } finally {
      setLoading(false);
    }
  }, [onCaptchaChange]);

  useEffect(() => {
    fetchChallenge();
  }, [fetchChallenge, resetSignal]);

  const handleInputChange = (e) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    setInput(val);
    onCaptchaChange?.({
      ready: val.length === 6 && Boolean(captchaId),
      captchaId,
      captchaInput: val,
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          {label}
        </span>
        {input.length === 6 && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Ready
          </span>
        )}
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
        <div className="relative flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden shadow-2xs shrink-0 h-[48px]">
          {loading ? (
            <div className="w-[186px] h-[48px] flex items-center justify-center text-[11px] text-slate-400">
              Loading CAPTCHA...
            </div>
          ) : svgMarkup ? (
            <div
              className="w-[186px] h-[48px] select-none"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          ) : (
            <div className="w-[186px] h-[48px] flex items-center justify-center text-[11px] text-red-500 px-2 text-center">
              API offline
            </div>
          )}

          <button
            type="button"
            onClick={fetchChallenge}
            title="Refresh CAPTCHA"
            className="h-full px-2.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border-l border-slate-200 bg-slate-50 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 min-w-[140px]">
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder="6-char code"
            maxLength={6}
            autoComplete="off"
            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-sm font-bold tracking-widest uppercase placeholder:normal-case placeholder:tracking-normal placeholder:font-medium bg-white outline-none transition-all text-slate-900"
          />
        </div>
      </div>

      {loadError && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {loadError}
        </p>
      )}
    </div>
  );
}
