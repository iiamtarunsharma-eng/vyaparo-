import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { readDb, updateDb } from './db.js';
import { getSmsConfigStatus, notifyOwnerExternal } from './smsService.js';

const server = new McpServer({
  name: 'vyaparo-marketplace-mcp',
  version: '1.0.0',
});

// Resource: Live Product Catalog
server.registerResource(
  'catalog',
  'vyaparo://catalog',
  {
    description: 'Complete Vyaparo wholesale & daily-essentials product catalog',
    mimeType: 'application/json',
  },
  async () => {
    const db = readDb();
    return {
      contents: [
        {
          uri: 'vyaparo://catalog',
          mimeType: 'application/json',
          text: JSON.stringify(db.products, null, 2),
        },
      ],
    };
  }
);

// Resource: Live Orders
server.registerResource(
  'orders',
  'vyaparo://orders',
  {
    description: 'Active buyer and incoming wholesale seller orders',
    mimeType: 'application/json',
  },
  async () => {
    const db = readDb();
    return {
      contents: [
        {
          uri: 'vyaparo://orders',
          mimeType: 'application/json',
          text: JSON.stringify(
            { orders: db.orders, incomingOrders: db.incomingOrders },
            null,
            2
          ),
        },
      ],
    };
  }
);

// Resource: Owner Notifications
server.registerResource(
  'notifications',
  'vyaparo://notifications',
  {
    description: 'Owner and order alert feed',
    mimeType: 'application/json',
  },
  async () => {
    const db = readDb();
    return {
      contents: [
        {
          uri: 'vyaparo://notifications',
          mimeType: 'application/json',
          text: JSON.stringify(db.notifications, null, 2),
        },
      ],
    };
  }
);

// Tool: Store Summary & SMS OTP Config Status
server.registerTool(
  'get_store_summary',
  {
    description:
      'Get Vyaparo marketplace summary (product count, active orders, unread alerts, and real-time SMS OTP configuration status).',
  },
  async () => {
    const db = readDb();
    const unread = db.notifications.filter((n) => !n.read).length;
    const summary = {
      totalProducts: db.products.length,
      buyerOrdersCount: db.orders.length,
      incomingOrdersCount: db.incomingOrders.length,
      unreadNotifications: unread,
      smsOtp: getSmsConfigStatus(),
      emailOtpConfigured: Boolean(process.env.RESEND_API_KEY),
    };
    return {
      content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }],
    };
  }
);

// Tool: Search / List Products
server.registerTool(
  'list_products',
  {
    description: 'List or search products in the Vyaparo bulk catalog by category or keyword.',
    inputSchema: {
      category: z
        .string()
        .optional()
        .describe('Category id such as grains, oils, dairy, raw, packaging, cleaning, beverages, hardware, pharma'),
      query: z.string().optional().describe('Search keyword in product name, brand, or supplier'),
    },
  },
  async ({ category, query }) => {
    const db = readDb();
    let items = db.products;
    if (category && category !== 'all') {
      items = items.filter((p) => p.category === category);
    }
    if (query) {
      const q = query.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.supplierName.toLowerCase().includes(q)
      );
    }
    const compact = items.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      packSize: p.packSize,
      price: p.price,
      mrp: p.mrp,
      qualityScore: p.qualityScore,
      supplierName: p.supplierName,
    }));
    return {
      content: [{ type: 'text', text: JSON.stringify(compact, null, 2) }],
    };
  }
);

// Tool: Add Product to Live Store
server.registerTool(
  'add_product',
  {
    description: 'Add a new wholesale or daily-essential product directly to the live Vyaparo catalog.',
    inputSchema: {
      name: z.string().min(3),
      category: z.enum([
        'grains',
        'oils',
        'dairy',
        'raw',
        'packaging',
        'cleaning',
        'beverages',
        'hardware',
        'pharma',
      ]),
      packSize: z.string(),
      price: z.number().positive(),
      mrp: z.number().positive(),
      supplierName: z.string(),
      origin: z.string().optional(),
      description: z.string().optional(),
    },
  },
  async ({ name, category, packSize, price, mrp, supplierName, origin, description }) => {
    const newProduct = {
      id: `vyp-mcp-${Date.now()}`,
      name,
      brand: supplierName,
      category,
      packSize,
      moq: 1,
      mrp: Math.max(mrp, price),
      price,
      bulkTiers: [
        { minQty: 1, label: '1 - 4 Units', price },
        { minQty: 5, label: '5 - 19 Units', price: Math.round(price * 0.92) },
        { minQty: 20, label: '20+ Units (Agency)', price: Math.round(price * 0.85) },
      ],
      rating: 5.0,
      reviews: 1,
      stock: 200,
      qualityGrade: 'Lab Verified · Grade A+',
      qualityScore: '99.5%',
      origin: origin || 'Indore, MP',
      supplierName,
      deliveryEta: 'Same-Day Dispatch',
      badge: 'New Partner Lot',
      visual: { bg: '#ECFDF5', accent: '#059669', tag: packSize.slice(0, 10).toUpperCase() },
      description: description || 'Added via Vyaparo MCP Backend.',
      labChecks: ['Partner Quality Verified', 'Batch Seal Checked'],
      isSellerAdded: true,
    };

    updateDb((db) => {
      db.products.unshift(newProduct);
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        type: 'product',
        title: 'Product Added via MCP Server',
        message: `${supplierName} listed "${name}" at ₹${price}.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
      });
      return db;
    });

    return {
      content: [{ type: 'text', text: JSON.stringify({ added: newProduct }, null, 2) }],
    };
  }
);

// Tool: List Orders
server.registerTool(
  'list_orders',
  {
    description: 'List current buyer and incoming seller orders in Vyaparo.',
  },
  async () => {
    const db = readDb();
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            { orders: db.orders, incomingOrders: db.incomingOrders },
            null,
            2
          ),
        },
      ],
    };
  }
);

// Tool: Update Order Status (Direct Owner Action)
server.registerTool(
  'update_order_status',
  {
    description:
      'Take direct action on an order (e.g. "Accepted · Packing", "Dispatched Fleet", "Delivered · Quality Passed", or "Cancelled by Agency").',
    inputSchema: {
      orderId: z.string().describe('Order ID such as ORD-4410 or VYP-98421'),
      status: z.string().describe('New order status string'),
    },
  },
  async ({ orderId, status }) => {
    let found = false;
    updateDb((db) => {
      db.orders = db.orders.map((o) => {
        if (o.id === orderId) {
          found = true;
          return { ...o, status };
        }
        return o;
      });
      db.incomingOrders = db.incomingOrders.map((o) => {
        if (o.id === orderId) {
          found = true;
          return { ...o, status };
        }
        return o;
      });
      db.notifications = db.notifications.map((n) =>
        n.orderId === orderId ? { ...n, orderStatus: status, read: true } : n
      );
      return db;
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ updated: found, orderId, status }, null, 2),
        },
      ],
    };
  }
);

// Tool: Place Sample/MCP Order & Notify Owner
server.registerTool(
  'place_order',
  {
    description: 'Place an order by productId and quantity, creating an owner notification.',
    inputSchema: {
      productId: z.string(),
      qty: z.number().int().positive(),
      buyerName: z.string(),
      city: z.string().optional(),
    },
  },
  async ({ productId, qty, buyerName, city = 'Indore' }) => {
    const db = readDb();
    const product = db.products.find((p) => p.id === productId);
    if (!product) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Product not found: ${productId}` }],
      };
    }

    const total = product.price * qty;
    const order = {
      id: `VYP-${Math.floor(10000 + Math.random() * 89999)}`,
      date: 'Just now',
      status: 'New Order · Pending Acceptance',
      eta: `${city} Hub`,
      total,
      savings: Math.max(0, (product.mrp - product.price) * qty),
      gstInvoice: true,
      buyerName,
      city,
      items: [{ name: product.name, qty, packSize: product.packSize, price: product.price }],
    };

    updateDb((curr) => {
      curr.orders.unshift(order);
      curr.incomingOrders.unshift({
        id: order.id,
        buyer: buyerName,
        city,
        item: product.name,
        qty,
        amount: total,
        status: order.status,
      });
      curr.notifications.unshift({
        id: `notif-${Date.now()}`,
        type: 'order',
        orderId: order.id,
        orderStatus: order.status,
        title: `New Order #${order.id} Placed!`,
        message: `${buyerName} (${city}) ordered ${qty}× ${product.name} (₹${total}).`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
      });
      return curr;
    });

    await notifyOwnerExternal(order);

    return {
      content: [{ type: 'text', text: JSON.stringify({ placed: order }, null, 2) }],
    };
  }
);

// Tool: List & Clear Notifications
server.registerTool(
  'list_notifications',
  {
    description: 'View owner notifications and unread order alerts.',
  },
  async () => {
    const db = readDb();
    return {
      content: [{ type: 'text', text: JSON.stringify(db.notifications, null, 2) }],
    };
  }
);

server.registerTool(
  'mark_notifications_read',
  {
    description: 'Mark all owner notifications as read.',
  },
  async () => {
    const updated = updateDb((db) => {
      db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
      return db;
    });
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ unreadCount: 0, total: updated.notifications.length }),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Vyaparo MCP Server running on stdio');
}

main().catch((err) => {
  console.error('Vyaparo MCP Server error:', err);
  process.exit(1);
});
