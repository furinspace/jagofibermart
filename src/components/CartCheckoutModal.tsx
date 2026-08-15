import React, { useState } from 'react';
import { Product, OrderItem, Order } from '../types';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, CheckCircle2, Phone, CreditCard, Building2, ExternalLink, AlertCircle } from 'lucide-react';

export interface CartItem {
  product: Product;
  quantity: number;
  customNotes?: string;
}

interface CartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderCreated: (order: Order) => void;
}

export const CartCheckoutModal: React.FC<CartCheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderCreated,
}) => {
  const [step, setStep] = useState<'CART' | 'CHECKOUT' | 'SUCCESS'>('CART');
  const [dpPercent, setDpPercent] = useState<number>(50); // Default 50%
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [city, setCity] = useState('Kediri');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  // Calculate totals
  const totalValue = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const dpAmount = Math.round((totalValue * dpPercent) / 100);
  const remainingBalance = totalValue - dpAmount;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName || !buyerPhone || !buyerAddress) {
      alert('Mohon lengkapi Nama, Nomor WA, dan Alamat Pengiriman.');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderItemsData = cartItems.map((item) => ({
        id: `item-${Date.now()}-${Math.random()}`,
        product_id: item.product.id,
        product_name: item.product.name,
        product_image: item.product.image_url,
        dimension: item.product.dimension,
        quantity: item.quantity,
        unit_price: item.product.price,
        custom_notes: item.customNotes,
      }));

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyer_name: buyerName,
          buyer_phone: buyerPhone,
          buyer_address: buyerAddress,
          city,
          notes,
          items: orderItemsData,
          total_value: totalValue,
          dp_percent: dpPercent,
        }),
      });

      if (!response.ok) throw new Error('Gagal membuat pesanan');

      const newOrder: Order = await response.json();
      setCreatedOrder(newOrder);
      onOrderCreated(newOrder);
      onClearCart();
      setStep('SUCCESS');
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan saat memproses pesanan PO. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Generate Official WhatsApp Message
  const getWhatsAppUrl = (order: Order) => {
    const currentDomain = window.location.origin;
    const trackingUrl = `${currentDomain}?track=${order.id}`;

    const itemsText = order.items
      .map(
        (i, idx) =>
          `${idx + 1}. *${i.product_name}* (${i.dimension}) x ${i.quantity} unit @ Rp ${i.unit_price.toLocaleString('id-ID')}`
      )
      .join('\n');

    const message = `*PEMESANAN PO CETAKAN JAGO FIBER*
____________________________
*ID Order:* ${order.id}
*Nama Pemesan:* ${order.buyer_name}
*No. WA:* ${order.buyer_phone}
*Alamat Kirim:* ${order.buyer_address}, ${order.city}

*DAFTAR CETAKAN PO:*
${itemsText}

____________________________
*TOTAL ORDER:* Rp ${order.total_value.toLocaleString('id-ID')}
*OPSI SKEMA:* DP ${order.dp_percent}%
*DP WAJIB:* Rp ${order.dp_amount.toLocaleString('id-ID')}
*SISA PELUNASAN:* Rp ${order.remaining_balance.toLocaleString('id-ID')}

*LINK TRACKING 5 TAHAP PRODUKSI:*
${trackingUrl}

Halo Admin Jago Fiber Kediri, mohon konfirmasi rekening transfer DP & jadwalkan antrian cetak PO saya. Terima kasih!`;

    return `https://wa.me/6287794185518?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-slate-200 animate-in slide-in-from-right duration-300">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-extrabold text-base text-white">
                {step === 'CART' && 'Keranjang Pemesanan PO'}
                {step === 'CHECKOUT' && 'Formulir Checkout & DP'}
                {step === 'SUCCESS' && 'PO Berhasil Dibuat!'}
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                Pabrik Cetakan Fiber & Resin Jago Fiber Kediri
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* STEP 1: CART REVIEW */}
          {step === 'CART' && (
            <>
              {cartItems.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 text-sm">Keranjang PO Masih Kosong</h4>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      Silakan pilih cetakan fiber roster di katalog atau gunakan kalkulator untuk menghitung paket dinding.
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs px-5 py-2.5 rounded-xl transition-colors"
                  >
                    Buka Katalog Cetakan
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-600 border-b border-slate-100 pb-2">
                    <span>Daftar Cetakan ({cartItems.length} Variasi)</span>
                    <button
                      onClick={onClearCart}
                      className="text-red-600 hover:underline flex items-center gap-1 text-[11px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Kosongkan
                    </button>
                  </div>

                  {/* Cart Items List */}
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <div
                        key={item.product.id}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex gap-3 items-center"
                      >
                        <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="w-14 h-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-bold text-xs text-slate-900 truncate">
                            {item.product.name}
                          </h5>
                          <div className="text-[11px] text-amber-700 font-mono font-medium">
                            {item.product.dimension} • Rp {item.product.price.toLocaleString('id-ID')}
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                              className="w-6 h-6 rounded bg-white hover:bg-slate-200 border border-slate-300 font-bold text-slate-800 text-xs flex items-center justify-center"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono text-xs font-bold text-slate-900 px-1">
                              {item.quantity} unit
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                              className="w-6 h-6 rounded bg-white hover:bg-slate-200 border border-slate-300 font-bold text-slate-800 text-xs flex items-center justify-center"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            {/* Quick Add +5 Shortcut */}
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.quantity + 5)}
                              className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded hover:bg-amber-200"
                            >
                              +5
                            </button>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-xs font-black text-slate-900 font-mono">
                            Rp {(item.product.price * item.quantity).toLocaleString('id-ID')}
                          </div>
                          <button
                            onClick={() => onRemoveItem(item.product.id)}
                            className="text-slate-400 hover:text-red-600 p-1 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT & DP FORM */}
          {step === 'CHECKOUT' && (
            <form onSubmit={handleSubmitOrder} className="space-y-5">
              {/* DP Selector */}
              <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <label className="block text-xs font-bold text-slate-900">
                  Pilih Skema Pembayaran DP Resmi:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[30, 50, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDpPercent(pct)}
                      className={`py-2 px-1 rounded-xl text-xs font-extrabold text-center border transition-all ${
                        dpPercent === pct
                          ? 'bg-slate-900 text-amber-400 border-amber-500 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      <div>{pct === 100 ? 'Pelunasan 100%' : `DP ${pct}%`}</div>
                      <div className="text-[10px] opacity-80 font-mono font-normal">
                        Rp {Math.round((totalValue * pct) / 100).toLocaleString('id-ID')}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Buyer Form Fields */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-1">
                  Data Pemesan & Alamat Kirim
                </h4>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Nama Pemesan / Perusahaan *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bpk. Supri / PT Karya Beton Kediri"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Nomor WhatsApp / Telp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="081234567890"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Kota / Kabupaten *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Kediri / Madiun / Surabaya"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Catatan Ekspedisi
                    </label>
                    <input
                      type="text"
                      placeholder="Paking kayu extra / Truk cargo"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Alamat Lengkap Pengiriman *
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Jl. Pahlawan No. 12, RT 02 RW 05, Kecamatan Pare, Kediri"
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium"
                  />
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2 border border-slate-800">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Total Cetakan PO:</span>
                  <span className="font-mono">Rp {totalValue.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-xs text-amber-400 font-bold">
                  <span>Wajib Transfer DP ({dpPercent}%):</span>
                  <span className="font-mono text-sm">Rp {dpAmount.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-1.5">
                  <span>Sisa Pelunasan (Saat QC/Kirim):</span>
                  <span className="font-mono">Rp {remainingBalance.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </form>
          )}

          {/* STEP 3: ORDER CREATED SUCCESS & WA GENERATOR */}
          {step === 'SUCCESS' && createdOrder && (
            <div className="space-y-6 py-2">
              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-emerald-900 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">Nomor PO Diterbitkan!</h4>
                  <p className="text-xs text-emerald-800 font-mono mt-0.5">
                    Order ID: <strong>{createdOrder.id}</strong>
                  </p>
                  <p className="text-xs text-emerald-700 mt-1">
                    Pesanan Anda telah berhasil tercatat di database Command Center Jago Fiber Kediri.
                  </p>
                </div>
              </div>

              {/* Rekening Transfer Bank Oficial */}
              <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 border-b border-slate-800 pb-2">
                  <CreditCard className="w-4 h-4" />
                  Rekening Resmi Pembayaran DP Jago Fiber
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="bg-slate-800 p-2.5 rounded-lg flex justify-between items-center">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase">Bank BCA Kediri</div>
                      <div className="font-bold text-white text-sm">142-009-8877</div>
                      <div className="text-[10px] text-amber-400">a.n Jago Fiber Kediri</div>
                    </div>
                    <Building2 className="w-6 h-6 text-slate-500" />
                  </div>

                  <div className="bg-slate-800 p-2.5 rounded-lg flex justify-between items-center">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase">Bank Mandiri</div>
                      <div className="font-bold text-white text-sm">171-00-1122334-5</div>
                      <div className="text-[10px] text-amber-400">a.n Jago Fiber Kediri</div>
                    </div>
                    <Building2 className="w-6 h-6 text-slate-500" />
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 text-center font-sans pt-1">
                  Transfer DP Sebesar:{' '}
                  <strong className="text-amber-400 font-mono">
                    Rp {createdOrder.dp_amount.toLocaleString('id-ID')}
                  </strong>
                </div>
              </div>

              {/* Direct WA Launch Action */}
              <div className="space-y-2">
                <a
                  href={getWhatsAppUrl(createdOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
                >
                  <Phone className="w-4 h-4 fill-current" />
                  Kirim Format PO & Bukti Transfer ke WA Admin
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={onClose}
                  className="w-full py-2.5 text-xs text-slate-500 hover:text-slate-800 font-bold"
                >
                  Tutup & Lacak Status di Menu Tracking
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        {step !== 'SUCCESS' && (
          <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-500 font-mono">Total Rincian Order:</span>
              <span className="text-lg font-black text-slate-900 font-mono">
                Rp {totalValue.toLocaleString('id-ID')}
              </span>
            </div>

            {step === 'CART' && (
              <button
                onClick={() => setStep('CHECKOUT')}
                disabled={cartItems.length === 0}
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
              >
                Lanjut Ke Pembayaran DP <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 'CHECKOUT' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('CART')}
                  className="py-3 px-4 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleSubmitOrder}
                  disabled={isSubmitting}
                  className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
                >
                  {isSubmitting ? 'Memproses PO...' : 'Terbitkan PO & Format WA'}
                  <Phone className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
