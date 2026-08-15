import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from './src/data/initialData.ts';
import { Product, Order, OrderStatus } from './src/types.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory persistent database store initialized with sample data
  let products: Product[] = [...INITIAL_PRODUCTS];
  let orders: Order[] = [...INITIAL_ORDERS];

  // Helper status labels for tracking history
  const statusLabels: Record<OrderStatus, string> = {
    MENUNGGU_DP: 'Antrian PO & Menunggu Konfirmasi DP',
    DP_TERBAYAR: 'DP Dikonfirmasi & Penyiapan Bahan Baku (Fiber/Resin)',
    PROSES_CETAK: 'Produksi - Pencetakan Resin Fiber & Frame Siku Besi',
    QC_FINISHING: 'Siap Packing - Quality Control Presisi & Packing Kayu',
    SIAP_KIRIM: 'Pengiriman - Penyerahan ke Kurir / Ekspedisi Cargo',
    SELESAI: 'Pesanan Selesai & Diterima di Lokasi',
  };

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'Jago Fiber Command Center & Mold Marketplace' });
  });

  // Admin Auth
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (email === 'jagofiber@gmail.com' && password === 'AHazafa19') {
      res.json({
        success: true,
        user: { email, name: 'Admin Command Center Jago Fiber' },
        token: 'jago-fiber-admin-token-2026',
      });
    } else {
      res.status(401).json({ success: false, message: 'Email atau password Admin tidak valid.' });
    }
  });

  // Products CRUD
  app.get('/api/products', (req, res) => {
    res.json(products);
  });

  app.post('/api/products', (req, res) => {
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      ...req.body,
    };
    products.unshift(newProduct);
    res.status(201).json(newProduct);
  });

  app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const index = products.findIndex((p) => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...req.body };
      res.json(products[index]);
    } else {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }
  });

  app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    products = products.filter((p) => p.id !== id);
    res.json({ success: true, message: 'Produk berhasil dihapus.' });
  });

  // Orders API
  app.get('/api/orders', (req, res) => {
    res.json(orders);
  });

  app.get('/api/orders/:id', (req, res) => {
    const { id } = req.params;
    const formattedId = id.trim().toUpperCase();
    const order = orders.find((o) => o.id.toUpperCase() === formattedId);
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ error: 'Nomor PO / Order tidak ditemukan.' });
    }
  });

  app.post('/api/orders', (req, res) => {
    const {
      buyer_name,
      buyer_phone,
      buyer_address,
      city,
      notes,
      items,
      total_value,
      dp_percent,
    } = req.body;

    const timestamp = new Date().toISOString();
    const dateCode = new Date().toISOString().slice(0, 7).replace('-', '');
    const randomNum = Math.floor(100 + Math.random() * 900);
    const orderId = `PO-JF-${dateCode}-${randomNum}`;

    const dp_amount = Math.round((total_value * (dp_percent || 50)) / 100);
    const remaining_balance = total_value - dp_amount;

    const newOrder: Order = {
      id: orderId,
      created_at: timestamp,
      updated_at: timestamp,
      buyer_name,
      buyer_phone,
      buyer_address,
      city: city || 'Kediri',
      notes,
      items,
      total_value,
      dp_percent: dp_percent || 50,
      dp_amount,
      remaining_balance,
      order_status: 'MENUNGGU_DP',
      tracking_history: [
        {
          status: 'MENUNGGU_DP',
          timestamp,
          note: `Pesanan PO berhasil dibuat. Silakan transfer DP ${dp_percent}% (Rp ${dp_amount.toLocaleString('id-ID')}) untuk memulai antrian produksi.`,
        },
      ],
      estimated_completion: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10),
    };

    orders.unshift(newOrder);
    res.status(201).json(newOrder);
  });

  app.patch('/api/orders/:id/status', (req, res) => {
    const { id } = req.params;
    const { new_status, note, expedition_name, tracking_number, estimated_completion } = req.body;

    const orderIndex = orders.findIndex((o) => o.id.toUpperCase() === id.trim().toUpperCase());
    if (orderIndex === -1) {
      return res.status(404).json({ error: 'Order tidak ditemukan.' });
    }

    const currentOrder = orders[orderIndex];
    const timestamp = new Date().toISOString();

    const updatedHistory = [
      ...currentOrder.tracking_history,
      {
        status: new_status as OrderStatus,
        timestamp,
        note: note || statusLabels[new_status as OrderStatus] || 'Status diperbarui oleh Admin.',
      },
    ];

    orders[orderIndex] = {
      ...currentOrder,
      order_status: new_status as OrderStatus,
      updated_at: timestamp,
      tracking_history: updatedHistory,
      expedition_name: expedition_name || currentOrder.expedition_name,
      tracking_number: tracking_number || currentOrder.tracking_number,
      estimated_completion: estimated_completion || currentOrder.estimated_completion,
    };

    res.json(orders[orderIndex]);
  });

  // Serve Vite Dev Middleware or Static Production Files
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Jago Fiber] Server running on http://localhost:${PORT}`);
  });
}

startServer();
