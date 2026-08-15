import React, { useState, useEffect } from 'react';
import { Product, Order, OrderStatus } from '../types';
import {
  ShieldCheck,
  Lock,
  Layers,
  Factory,
  Search,
  Plus,
  Edit2,
  Trash2,
  Phone,
  CheckCircle2,
  AlertCircle,
  Truck,
  DollarSign,
  TrendingUp,
  ExternalLink,
  X,
  RefreshCw,
  LogOut,
} from 'lucide-react';

interface AdminCommandCenterProps {
  isAdminLoggedIn: boolean;
  onAdminLoginSuccess: () => void;
  onAdminLogout: () => void;
  products: Product[];
  onRefreshProducts: () => void;
  onRefreshOrders: () => void;
}

export const AdminCommandCenter: React.FC<AdminCommandCenterProps> = ({
  isAdminLoggedIn,
  onAdminLoginSuccess,
  onAdminLogout,
  products,
  onRefreshProducts,
  onRefreshOrders,
}) => {
  // Login form state
  const [email, setEmail] = useState('jagofiber@gmail.com');
  const [password, setPassword] = useState('AHazafa19');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Admin View Tab
  const [adminTab, setAdminTab] = useState<'ORDERS' | 'PRODUCTS'>('ORDERS');

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('SEMUA');

  // Modal Status Update State
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('PROSES_CETAK');
  const [statusNote, setStatusNote] = useState('');
  const [expeditionName, setExpeditionName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Modal Product Add/Edit State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodForm, setProdForm] = useState<Partial<Product>>({
    name: '',
    category: 'Roster Minimalis',
    dimension: '20x20 cm',
    price: 185000,
    image_url: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f',
    material_grade: 'Fiberglass Resin Heavy Duty (1200+ Cetak)',
    weight_kg: 2.2,
    stock_status: 'READY',
    description: '',
    durability_prints: 1200,
  });

  // Fetch orders when logged in
  const fetchOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchOrders();
    }
  }, [isAdminLoggedIn]);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (data.success) {
        onAdminLoginSuccess();
        fetchOrders();
      } else {
        setLoginError(data.message || 'Login gagal.');
      }
    } catch (err) {
      setLoginError('Terjadi kesalahan jaringan.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Status update handler
  const handleUpdateOrderStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;

    setIsUpdatingStatus(true);
    try {
      const res = await fetch(`/api/orders/${editingOrder.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          new_status: newStatus,
          note: statusNote,
          expedition_name: expeditionName,
          tracking_number: trackingNumber,
        }),
      });

      if (res.ok) {
        await fetchOrders();
        onRefreshOrders();
        setEditingOrder(null);
        alert(`Status PO ${editingOrder.id} berhasil diperbarui ke ${newStatus}!`);
      }
    } catch (err) {
      alert('Gagal memperbarui status PO.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Product Add / Edit Submit Handler
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        // Edit product
        await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(prodForm),
        });
      } else {
        // Add new product
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(prodForm),
        });
      }

      onRefreshProducts();
      setIsProductModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      alert('Gagal menyimpan data produk.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus produk ini dari katalog?')) return;
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      onRefreshProducts();
    } catch (err) {
      alert('Gagal menghapus produk.');
    }
  };

  // WA Alert generator for buyer
  const getBuyerWaAlert = (order: Order) => {
    const trackingUrl = `${window.location.origin}?track=${order.id}`;
    const text = `*PEMBARUAN STATUS PO JAGO FIBER*
____________________________
*Nomor PO:* ${order.id}
*Pemesan:* ${order.buyer_name}
*Status Terbaru:* ${order.order_status.replace('_', ' ')}

*Catatan Admin Pabrik:*
"${order.tracking_history[order.tracking_history.length - 1]?.note || 'Pesanan sedang diproses.'}"

${order.tracking_number ? `*No. Resi Ekspedisi:* ${order.tracking_number} (${order.expedition_name})\n` : ''}
*Lacak Detail 5 Tahap:*
${trackingUrl}

Terima kasih atas kepercayaan Anda pada Pabrik Jago Fiber Kediri!`;

    return `https://wa.me/${order.buyer_phone.replace(/^0/, '62')}?text=${encodeURIComponent(text)}`;
  };

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.buyer_name.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.buyer_phone.includes(orderSearch);
    const matchesStatus = orderStatusFilter === 'SEMUA' || o.order_status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculation Stats
  const totalRevenue = orders.reduce((acc, o) => acc + o.total_value, 0);
  const totalDpCollected = orders.reduce((acc, o) => acc + o.dp_amount, 0);
  const activeOrdersCount = orders.filter(
    (o) => o.order_status !== 'SELESAI' && o.order_status !== 'MENUNGGU_DP'
  ).length;

  if (!isAdminLoggedIn) {
    return (
      <div className="max-w-md mx-auto py-10 px-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-slate-900 text-white p-6 text-center space-y-2 border-b border-slate-800">
            <div className="w-12 h-12 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-black text-white">Admin Command Center</h2>
            <p className="text-xs text-slate-400 font-mono">
              Akses khusus Admin Pabrik Jago Fiber Kediri
            </p>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {loginError && (
              <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                {loginError}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-800">Email Admin</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-xs p-3 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-800">Password Access</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-xs p-3 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            {/* Credential Helper Button */}
            <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-[11px] text-amber-900">
              <strong>Info Akses Resmi (PRD):</strong>
              <div className="font-mono text-[10px] mt-0.5">jagofiber@gmail.com | AHazafa19</div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
            >
              {isLoggingIn ? 'Memverifikasi...' : 'Masuk Command Center'}
              <ShieldCheck className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-2">
      {/* Admin Top Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded uppercase font-mono">
              Mode Admin Aktif
            </span>
            <span className="text-xs text-slate-400 font-mono">Pabrik Kediri, Jawa Timur</span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1">
            Command Center <span className="text-amber-400">Jago Fiber</span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              fetchOrders();
              onRefreshProducts();
            }}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700"
          >
            <RefreshCw className="w-4 h-4" /> Refresh Data
          </button>
          <button
            onClick={onAdminLogout}
            className="p-2.5 bg-red-950/80 hover:bg-red-900 text-red-300 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-red-800/80"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </div>

      {/* Overview Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Pesanan PO</span>
            <Layers className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono mt-1">{orders.length} PO</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>PO Dalam Produksi</span>
            <Factory className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 font-mono mt-1">
            {activeOrdersCount} PO
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total DP Masuk</span>
            <DollarSign className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-lg font-black text-slate-900 font-mono mt-1">
            Rp {totalDpCollected.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Nilai Kontrak</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-lg font-black text-slate-900 font-mono mt-1">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </div>
        </div>
      </div>

      {/* Tab Switcher Controls */}
      <div className="bg-white rounded-xl p-2 border border-slate-200 shadow-sm flex gap-2">
        <button
          onClick={() => setAdminTab('ORDERS')}
          className={`flex-1 py-2.5 px-4 rounded-lg font-extrabold text-xs transition-all flex items-center justify-center gap-2 ${
            adminTab === 'ORDERS'
              ? 'bg-slate-900 text-amber-400 shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" /> Kelora Produksi & Status PO ({orders.length})
        </button>
        <button
          onClick={() => setAdminTab('PRODUCTS')}
          className={`flex-1 py-2.5 px-4 rounded-lg font-extrabold text-xs transition-all flex items-center justify-center gap-2 ${
            adminTab === 'PRODUCTS'
              ? 'bg-slate-900 text-amber-400 shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Factory className="w-4 h-4" /> Kelola Katalog Cetakan ({products.length})
        </button>
      </div>

      {/* TAB 1: ORDERS MANAGEMENT TABLE */}
      {adminTab === 'ORDERS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-5">
          {/* Table Search & Status Filters */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari PO-JF-XXXX, nama pemesan, no WA..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1">
              {['SEMUA', 'MENUNGGU_DP', 'PROSES_CETAK', 'QC_FINISHING', 'SIAP_KIRIM', 'SELESAI'].map(
                (st) => (
                  <button
                    key={st}
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      orderStatusFilter === st
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Orders Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="bg-slate-900 text-white font-mono text-[11px] uppercase">
                <tr>
                  <th className="p-3">ID PO / Tanggal</th>
                  <th className="p-3">Pemesan & Lokasi</th>
                  <th className="p-3">Item Cetakan</th>
                  <th className="p-3">Nilai & DP</th>
                  <th className="p-3">Tahap Status</th>
                  <th className="p-3 text-right">Aksi Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-mono">
                      <div className="font-extrabold text-slate-900">{ord.id}</div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(ord.created_at).toLocaleDateString('id-ID')}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{ord.buyer_name}</div>
                      <div className="text-[10px] text-slate-500">
                        {ord.buyer_phone} • {ord.city}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="text-slate-900 font-semibold">
                        {ord.items.length} Variasi Mold ({ord.items.reduce((a, b) => a + b.quantity, 0)} Unit)
                      </div>
                      <div className="text-[10px] text-slate-500 line-clamp-1">
                        {ord.items.map((i) => `${i.product_name} (${i.quantity}x)`).join(', ')}
                      </div>
                    </td>
                    <td className="p-3 font-mono">
                      <div className="font-extrabold text-slate-900">
                        Rp {ord.total_value.toLocaleString('id-ID')}
                      </div>
                      <div className="text-[10px] text-emerald-700 font-bold">
                        DP {ord.dp_percent}%: Rp {ord.dp_amount.toLocaleString('id-ID')}
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="inline-block bg-slate-900 text-amber-400 text-[10px] font-black px-2 py-0.5 rounded font-mono">
                        {ord.order_status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setEditingOrder(ord);
                          setNewStatus(ord.order_status);
                          setExpeditionName(ord.expedition_name || '');
                          setTrackingNumber(ord.tracking_number || '');
                          setStatusNote('');
                        }}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-sm"
                      >
                        Update Stage
                      </button>

                      <a
                        href={getBuyerWaAlert(ord)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg inline-flex items-center justify-center align-middle"
                        title="Kirim Notifikasi WA ke Pembeli"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS CATALOG MANAGEMENT */}
      {adminTab === 'PRODUCTS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">Katalog Mold Pabrik</h3>
              <p className="text-xs text-slate-500">Kelola daftar cetakan fiber, harga, & spesifikasi grade</p>
            </div>

            <button
              onClick={() => {
                setEditingProduct(null);
                setProdForm({
                  name: '',
                  category: 'Roster Minimalis',
                  dimension: '20x20 cm',
                  price: 185000,
                  image_url: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f',
                  material_grade: 'Fiberglass Resin Heavy Duty (1200+ Cetak)',
                  weight_kg: 2.2,
                  stock_status: 'READY',
                  description: 'Cetakan fiber roster presisi.',
                  durability_prints: 1200,
                });
                setIsProductModalOpen(true);
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" /> Tambah Produk Baru
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p.id} className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex gap-3">
                <img
                  src={p.image_url}
                  alt={p.name}
                  className="w-20 h-20 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                    {p.dimension}
                  </span>
                  <h5 className="font-bold text-xs text-slate-900 truncate">{p.name}</h5>
                  <div className="text-xs font-black text-slate-900 font-mono">
                    Rp {p.price.toLocaleString('id-ID')}
                  </div>
                  <div className="text-[10px] text-slate-500">{p.material_grade}</div>

                  <div className="pt-2 flex gap-2">
                    <button
                      onClick={() => {
                        setEditingProduct(p);
                        setProdForm(p);
                        setIsProductModalOpen(true);
                      }}
                      className="px-2 py-1 bg-slate-800 text-white rounded text-[10px] font-bold flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="px-2 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded text-[10px] font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL UPDATE STAGE STATUS */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 border border-slate-200 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Update Stage PO: {editingOrder.id}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  Pemesan: {editingOrder.buyer_name}
                </p>
              </div>
              <button
                onClick={() => setEditingOrder(null)}
                className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateOrderStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Pilih Tahapan Status Baru:
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none"
                >
                  <option value="MENUNGGU_DP">1. MENUNGGU_DP (Antrian Order)</option>
                  <option value="DP_TERBAYAR">1. DP_TERBAYAR (DP Dikonfirmasi)</option>
                  <option value="PROSES_CETAK">2. PROSES_CETAK (Pencetakan Fiber/Resin)</option>
                  <option value="QC_FINISHING">3. QC_FINISHING (QC & Packing Kayu)</option>
                  <option value="SIAP_KIRIM">4. SIAP_KIRIM (Penyerahan Ekspedisi)</option>
                  <option value="SELESAI">5. SELESAI (Pesanan Diterima)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Catatan Progres Admin (Akan Muncul di Tracking Link):
                </label>
                <textarea
                  rows={2}
                  placeholder="Misal: Mold fiberglass selesai dilaminasi layer ke-3. Pemasangan siku penguat besok pagi."
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Nama Ekspedisi Cargo
                  </label>
                  <input
                    type="text"
                    placeholder="Baraka / J&T Cargo"
                    value={expeditionName}
                    onChange={(e) => setExpeditionName(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Nomor Resi Pengiriman
                  </label>
                  <input
                    type="text"
                    placeholder="BRK-KDR-99201"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingStatus}
                  className="py-2.5 px-5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-md shadow-amber-500/20"
                >
                  {isUpdatingStatus ? 'Menyimpan...' : 'Simpan & Update Progres'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ADD / EDIT PRODUCT */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">
                {editingProduct ? 'Edit Cetakan' : 'Tambah Cetakan Baru'}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-800">Nama Produk Cetakan</label>
                <input
                  type="text"
                  required
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-800">Kategori</label>
                  <select
                    value={prodForm.category}
                    onChange={(e) => setProdForm({ ...prodForm, category: e.target.value as any })}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Roster Minimalis">Roster Minimalis</option>
                    <option value="Loster Jalusi">Loster Jalusi</option>
                    <option value="Panel Dinding 3D">Panel Dinding 3D</option>
                    <option value="Ornamen & Pilar">Ornamen & Pilar</option>
                    <option value="Aksesoris & Siku">Aksesoris & Siku</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800">Ukuran Dimensi</label>
                  <input
                    type="text"
                    required
                    value={prodForm.dimension}
                    onChange={(e) => setProdForm({ ...prodForm, dimension: e.target.value })}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-800">Harga Resmi (Rp)</label>
                  <input
                    type="number"
                    required
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: parseFloat(e.target.value) || 0 })}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800">Berat (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={prodForm.weight_kg}
                    onChange={(e) => setProdForm({ ...prodForm, weight_kg: parseFloat(e.target.value) || 0 })}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800">Material Grade Tag</label>
                <input
                  type="text"
                  required
                  value={prodForm.material_grade}
                  onChange={(e) => setProdForm({ ...prodForm, material_grade: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800">URL Gambar Produk</label>
                <input
                  type="text"
                  required
                  value={prodForm.image_url}
                  onChange={(e) => setProdForm({ ...prodForm, image_url: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800">Deskripsi Lengkap</label>
                <textarea
                  rows={2}
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="py-2 px-4 bg-slate-100 text-slate-700 font-bold text-xs rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-lg shadow"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
