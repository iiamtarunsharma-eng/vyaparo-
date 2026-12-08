import React, { useState, useEffect } from 'react';
import {
  X,
  Bell,
  CheckCircle2,
  PackageCheck,
  Truck,
  XCircle,
  Store,
  Sparkles,
  BellRing,
  Mail,
  Send,
} from 'lucide-react';

export default function NotificationsDrawer({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
  onOrderAction,
  browserAlertsEnabled,
  onEnableBrowserAlerts,
}) {
  const [health, setHealth] = useState(null);
  const [testEmail, setTestEmail] = useState('');
  const [emailFeedback, setEmailFeedback] = useState(null);
  const [sendingTest, setSendingTest] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setHealth(d))
      .catch(() => setHealth(null));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendTestEmail = async (e) => {
    e.preventDefault();
    setEmailFeedback(null);
    setSendingTest(true);
    try {
      const res = await fetch('/api/notifications/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toEmail: testEmail.trim() || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailFeedback({ ok: false, msg: data.error || 'Email could not be sent.' });
      } else {
        setEmailFeedback({
          ok: true,
          msg: `Order details email sent to ${data.to} via ${data.provider.toUpperCase()}!`,
        });
      }
    } catch {
      setEmailFeedback({ ok: false, msg: 'Backend API offline. Start `npm run api`.' });
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold">Owner & Order Alerts</h2>
              <p className="text-[11px] text-slate-300">
                Direct access to review orders & take instant action
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15 text-white cursor-pointer"
            aria-label="Close notifications"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Browser Push Toggle + Mark All Read */}
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onEnableBrowserAlerts}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
              browserAlertsEnabled
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-500'
            }`}
          >
            <BellRing className="w-3.5 h-3.5" />
            {browserAlertsEnabled ? 'Browser Alerts Active' : 'Enable Browser Alerts'}
          </button>

          {notifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
            >
              Mark all read
            </button>
          )}
        </div>

        {/* Owner Email Order Details Status & Test */}
        <div className="px-4 py-3 bg-white border-b border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-slate-800">
              <Mail className="w-4 h-4 text-emerald-600" />
              Customer Order Email Alerts
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                health?.email?.transportConfigured
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {health?.email?.transportConfigured
                ? `Active (${health.email.provider.toUpperCase()})`
                : 'Add SMTP / Resend in .env'}
            </span>
          </div>

          <form onSubmit={handleSendTestEmail} className="flex gap-1.5">
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder={
                health?.email?.ownerAlertEmail
                  ? `Owner: ${health.email.ownerAlertEmail}`
                  : 'Enter your email to test order alert'
              }
              className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={sendingTest}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold shrink-0 cursor-pointer"
            >
              <Send className="w-3 h-3" />
              {sendingTest ? 'Sending...' : 'Test Mail'}
            </button>
          </form>

          {emailFeedback && (
            <p
              className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg ${
                emailFeedback.ok
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {emailFeedback.msg}
            </p>
          )}
        </div>

        {/* Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <Bell className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-800">No alerts yet</p>
              <p className="text-xs text-slate-500">
                Place an order or register a seller to test instant owner notifications.
              </p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`rounded-2xl border p-3.5 space-y-2.5 transition-all ${
                  notif.read
                    ? 'bg-white border-slate-200'
                    : 'bg-emerald-50/60 border-emerald-300 shadow-2xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        notif.type === 'order'
                          ? 'bg-emerald-100 text-emerald-700'
                          : notif.type === 'seller'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {notif.type === 'order' ? (
                        <PackageCheck className="w-4 h-4" />
                      ) : notif.type === 'seller' ? (
                        <Store className="w-4 h-4" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-extrabold text-slate-900">{notif.title}</p>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-snug">{notif.message}</p>
                      <p className="text-[10px] font-semibold text-slate-400 mt-1">{notif.time}</p>
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons for Order Notifications */}
                {notif.type === 'order' && notif.orderId && (
                  <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-500">Current Status:</span>
                      <span className="font-extrabold text-emerald-700">{notif.orderStatus}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOrderAction(notif.orderId, 'Accepted · Packing')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Accept & Pack
                      </button>
                      <button
                        type="button"
                        onClick={() => onOrderAction(notif.orderId, 'Dispatched Fleet')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Truck className="w-3 h-3" />
                        Dispatch
                      </button>
                      <button
                        type="button"
                        onClick={() => onOrderAction(notif.orderId, 'Delivered · Quality Passed')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Delivered
                      </button>
                      <button
                        type="button"
                        onClick={() => onOrderAction(notif.orderId, 'Cancelled by Agency')}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold cursor-pointer"
                      >
                        <XCircle className="w-3 h-3" />
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
