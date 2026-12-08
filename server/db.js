import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  SELLER_SAMPLE_INCOMING,
} from '../src/data/mockData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'store.json');

function createSeedData() {
  return {
    products: INITIAL_PRODUCTS,
    orders: INITIAL_ORDERS,
    incomingOrders: SELLER_SAMPLE_INCOMING,
    notifications: [
      {
        id: 'notif-init-1',
        type: 'order',
        orderId: 'ORD-4410',
        orderStatus: 'Ready to Pack',
        title: 'New Bulk Order #ORD-4410',
        message: 'Shree Ganesh Supermart (Indore) ordered 12× Bulk Raw Spice Pack (₹25,440).',
        time: 'Seeded',
        read: false,
      },
    ],
  };
}

export function readDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

export function writeDb(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
  return data;
}

export function updateDb(mutator) {
  const current = readDb();
  const updated = mutator(current) || current;
  return writeDb(updated);
}
