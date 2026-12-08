import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { readDb, updateDb } from './db.js';
import {
  createCaptchaChallenge,
  issueRealTimeOtp,
  verifyRealTimeOtp,
  validateVerificationToken,
} from './otpStore.js';
import {
  getSmsConfigStatus,
  getEmailConfigStatus,
  notifyOwnerExternal,
  sendOrderDetailsEmail,
} from './smsService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

// Health, SMS & Email Configuration Status
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'vyaparo-backend',
    sms: getSmsConfigStatus(),
    email: getEmailConfigStatus(),
    ownerAlertPhoneConfigured: Boolean(process.env.OWNER_ALERT_PHONE),
    ownerWebhookConfigured: Boolean(process.env.OWNER_WEBHOOK_URL),
  });
});

// Server-side CAPTCHA Challenge
app.get('/api/captcha', (_req, res) => {
  const challenge = createCaptchaChallenge();
  res.json(challenge);
});

// Real-Time Mobile SMS / Email OTP Dispatch (never returns OTP in response)
app.post('/api/otp/send', async (req, res) => {
  try {
    const { contact, channel = 'phone', purpose = 'verification', captchaId, captchaInput } =
      req.body || {};
    const result = await issueRealTimeOtp({
      contact,
      channel,
      purpose,
      captchaId,
      captchaInput,
    });
    res.json(result);
  } catch (err) {
    res.status(err.statusCode || 400).json({ error: err.message });
  }
});

// Verify 6-Digit OTP
app.post('/api/otp/verify', (req, res) => {
  try {
    const { contact, channel = 'phone', otp } = req.body || {};
    const result = verifyRealTimeOtp({ contact, channel, otp });
    res.json(result);
  } catch (err) {
    res.status(err.statusCode || 400).json({ error: err.message });
  }
});

// Products Catalog
app.get('/api/products', (_req, res) => {
  const db = readDb();
  res.json({ products: db.products });
});

app.post('/api/products', (req, res) => {
  const product = req.body?.product;
  if (!product || !product.name) {
    return res.status(400).json({ error: 'Valid product payload is required.' });
  }

  const updated = updateDb((db) => {
    db.products.unshift(product);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      type: 'product',
      title: 'New Seller Product Live',
      message: `${product.supplierName || 'Partner Seller'} listed "${product.name}" at ₹${Number(
        product.price
      ).toLocaleString('en-IN')}.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    });
    return db;
  });

  return res.status(201).json({ product, products: updated.products });
});

// Orders & Owner Notifications
app.get('/api/orders', (_req, res) => {
  const db = readDb();
  res.json({
    orders: db.orders,
    incomingOrders: db.incomingOrders,
  });
});

app.post('/api/orders', async (req, res) => {
  const { order, verificationToken } = req.body || {};
  if (!order || !Array.isArray(order.items) || order.items.length === 0) {
    return res.status(400).json({ error: 'Order items are required.' });
  }

  const verified = validateVerificationToken(verificationToken);
  if (!verified) {
    return res.status(401).json({
      error: 'Valid OTP verification token is required before placing an order.',
    });
  }

  const summaryItem = order.items[0]?.name || 'Bulk Order';
  const totalQty = order.items.reduce((acc, it) => acc + Number(it.qty || 0), 0);

  const incomingEntry = {
    id: order.id,
    buyer: order.buyerName || 'Verified Buyer',
    city: order.city || 'India',
    item: `${summaryItem}${order.items.length > 1 ? ` +${order.items.length - 1} more` : ''}`,
    qty: totalQty,
    amount: order.total,
    status: order.status,
  };

  const notifEntry = {
    id: `notif-${Date.now()}`,
    type: 'order',
    orderId: order.id,
    orderStatus: order.status,
    title: `New Order #${order.id} Placed!`,
    message: `${order.buyerName || 'Buyer'} (${order.city}) placed ₹${Number(
      order.total
    ).toLocaleString('en-IN')} (${totalQty} packs).`,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false,
  };

  const updated = updateDb((db) => {
    db.orders.unshift(order);
    db.incomingOrders.unshift(incomingEntry);
    db.notifications.unshift(notifEntry);
    return db;
  });

  // Send full order details to Owner Email + optional SMS/Webhook
  const alertDelivery = await notifyOwnerExternal(order);

  return res.status(201).json({
    order,
    orders: updated.orders,
    incomingOrders: updated.incomingOrders,
    notifications: updated.notifications,
    alertDelivery,
  });
});

app.patch('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!status) {
    return res.status(400).json({ error: 'status is required.' });
  }

  const updated = updateDb((db) => {
    db.orders = db.orders.map((o) => (o.id === id ? { ...o, status } : o));
    db.incomingOrders = db.incomingOrders.map((o) => (o.id === id ? { ...o, status } : o));
    db.notifications = db.notifications.map((n) =>
      n.orderId === id ? { ...n, orderStatus: status, read: true } : n
    );
    return db;
  });

  res.json({
    orders: updated.orders,
    incomingOrders: updated.incomingOrders,
    notifications: updated.notifications,
  });
});

app.get('/api/notifications', (_req, res) => {
  const db = readDb();
  res.json({ notifications: db.notifications });
});

app.post('/api/notifications/read-all', (_req, res) => {
  const updated = updateDb((db) => {
    db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
    return db;
  });
  res.json({ notifications: updated.notifications });
});

app.post('/api/notifications/seller-joined', (req, res) => {
  const { businessName, name, contact } = req.body || {};
  const updated = updateDb((db) => {
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      type: 'seller',
      title: 'New Partner Seller Joined!',
      message: `${businessName || name || 'New Seller'} (${contact || 'Verified'}) completed CAPTCHA + OTP onboarding.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    });
    return db;
  });
  res.status(201).json({ notifications: updated.notifications });
});

// Test sending an Order Details Email to the Owner's email
app.post('/api/notifications/test-email', async (req, res) => {
  try {
    const db = readDb();
    const sampleOrder = db.orders[0] || {
      id: 'VYP-TEST01',
      status: 'New Order · Test Alert',
      buyerName: 'Test Wholesale Buyer',
      buyerContact: '+919876543210',
      city: 'Indore',
      eta: 'Same-Day Dispatch',
      gstInvoice: true,
      savings: 1580,
      total: 5180,
      items: [
        { name: 'Royal Classic 1121 Steam Basmati Rice', packSize: '25 kg Jute Sack', qty: 2, price: 2590 },
      ],
    };
    const result = await sendOrderDetailsEmail(sampleOrder, req.body?.toEmail || null);
    if (!result.sent) {
      return res.status(503).json({ error: result.reason });
    }
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Serve built production frontend from dist/ when available
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Vyaparo Backend API listening on http://127.0.0.1:${PORT}`);
});
