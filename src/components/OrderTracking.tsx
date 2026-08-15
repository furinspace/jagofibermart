import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';
import { Search, CheckCircle2, Clock, Truck, ShieldCheck, Factory, Copy, ExternalLink, Phone, AlertCircle, RefreshCw } from 'lucide-react';

interface OrderTrackingProps {
  initialSearchId?: string;
  onNavigateCatalog: () => void;
}

export const OrderTracking: React.FC<OrderTrackingProps> = ({ initialSearchId, onNavigateCatalog }) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchId || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedResi, setCopiedResi] = useState(false);

  // 5 Stages definition
  const stages: { status: OrderStatus; label: string; desc: string; icon: any }[] = [
    {
      status: 'DP_TERBAYAR',
      label: '1. Antrian PO & Bahan',
      desc: 'DP Dikonfirmasi & Penyiapan Fiberglass Resin',
      icon: Clock,
    },
    {
      status: 'PROSES_CETAK',
      label: '2. Produksi Cetak',
      desc: 'Pencetakan Resin Fiber & Frame Siku Besi 6mm',
      icon: Factory,
    },
    {
      status: 'QC_FINISHING',
      label: '3. QC & Packing',
      desc: 'Uji Presisi Lepas Beton & Packing Peti Kayu',
      icon: ShieldCheck,
    },
    {
      status: 'SIAP_KIRIM',
      label: '4. Pengiriman Ekspedisi',
      desc: 'Penyerahan ke Kurir Cargo & Resi Terbit',
      icon: Truck,
    },
    {
      status: 'SELESAI',
      label: '5. Selesai',
      desc: 'Diterima di Lokasi & Sisa Pelunasan',
      icon: CheckCircle2,
    },
  ];

  const fetchOrder = async (poNumber: string) => {
    if (!poNumber.trim()) return;
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(poNumber.trim())}`);
      if (!response.ok) {
        throw new Error('Nomor PO tidak ditemukan di sistem Command Center Jago Fiber.');
      }
      const data: Order = await response.json();
      setOrder(data);
    } catch (err: any) {
      setOrder(null);
      setErrorMsg(err.message || 'Gagal memuat status pesanan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Check URL search param ?track=PO-JF-XXXX
    const urlParams = new URLSearchParams(window.location.search);
    const trackParam = urlParams.get('track');
    if (trackParam) {
      setSearchQuery(trackParam);
      fetchOrder(trackParam);
    } else if (initialSearchId) {
      fetchOrder(initialSearchId);
    } else {
      // Fetch default sample order for demo preview
      fetchOrder('PO-JF-202608-461');
    }
  }, [initialSearchId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(searchQuery);
  };

  // Helper function to figure out current stage index (0 to 4)
  const getStageIndex = (currentStatus: OrderStatus) => {
    switch (currentStatus) {
      case 'MENUNGGU_DP':
        return 0;
      case 'DP_TERBAYAR':
        return 0;
      case 'PROSES_CETAK':
        return 1;
      case 'QC_FINISHING':
        return 2;
      case 'SIAP_KIRIM':
        return 3;
      case 'SELESAI':
        return 4;
      default:
        return 0;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedResi(true);
    setTimeout(() => setCopiedResi(false), 2000);
  };

  const currentStageIdx = order ? getStageIndex(order.order_status) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-2">
      {/* Header & Search Bar */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-2xl border border-amber-500/20 shadow-xl space-y-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase">
          <Truck className="w-3.5 h-3.5" /> Realtime PO Tracking System
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Lacak Status Produksi <span className="text-amber-400">PO Cetakan Fiber</span>
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            Pantau 5 tahap pengerjaan pesanan cetakan roster Anda secara transparan dari pabrik Kediri.
          </p>
        </div>

        {/* Search Input Box */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2 pt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Masukkan Nomor PO (Contoh: PO-JF-202608-461)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Search className="w-4 h-4" /> Lacak PO
              </>
            )}
          </button>
        </form>

        {/* Demo Quick Links */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
          <span>Contoh PO Demo:</span>
          {['PO-JF-202608-461', 'PO-JF-202608-402', 'PO-JF-202608-389'].map((demoId) => (
            <button
              key={demoId}
              type="button"
              onClick={() => {
                setSearchQuery(demoId);
                fetchOrder(demoId);
              }}
              className="bg-slate-800 hover:bg-amber-500/20 hover:text-amber-400 border border-slate-700 px-2.5 py-1 rounded-md font-mono text-slate-300 transition-colors"
            >
              {demoId}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message if PO not found */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-5 rounded-2xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm">Pesanan Tidak Ditemukan</h4>
            <p className="text-xs text-red-700 leading-relaxed">{errorMsg}</p>
            <p className="text-xs text-slate-600 pt-1">
              Pastikan Anda memasukkan nomor PO dengan format seperti <code>PO-JF-202608-XXXX</code>, atau tanyakan pada Admin di WhatsApp 087794185518.
            </p>
          </div>
        </div>
      )}

      {/* Order Details & 5-Stage Stepper Display */}
      {order && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-6">
          {/* Header Card Info */}
          <div className="bg-slate-900 text-white p-5 sm:p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded">
                  PO KEDIRI
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Dibuat: {new Date(order.created_at).toLocaleDateString('id-ID')}
                </span>
              </div>
              <h3 className="text-xl font-black text-white font-mono mt-1">{order.id}</h3>
              <p className="text-xs text-slate-300 mt-0.5 font-medium">
                Pemesan: <strong>{order.buyer_name}</strong> ({order.city})
              </p>
            </div>

            <div className="text-left md:text-right bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              <span className="text-[10px] text-slate-400 font-mono block uppercase">
                Estimasi Selesai Produksi
              </span>
              <span className="text-sm font-extrabold text-amber-400 font-mono">
                {order.estimated_completion || '5 Hari Kerja'}
              </span>
            </div>
          </div>

          {/* 5-STAGE PROGRESS STEPPER */}
          <div className="p-5 sm:p-8 space-y-6">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
              Progres 5 Tahap Produksi PO
            </h4>

            <div className="relative">
              {/* Desktop Connecting Line */}
              <div className="hidden md:block absolute top-6 left-12 right-12 h-1 bg-slate-200 z-0">
                <div
                  className="h-full bg-amber-500 transition-all duration-500"
                  style={{
                    width: `${(currentStageIdx / (stages.length - 1)) * 100}%`,
                  }}
                />
              </div>

              {/* Stepper Grid */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative z-10">
                {stages.map((stage, idx) => {
                  const isCompleted = idx < currentStageIdx;
                  const isCurrent = idx === currentStageIdx;
                  const isPending = idx > currentStageIdx;
                  const Icon = stage.icon;

                  return (
                    <div
                      key={stage.status}
                      className={`p-3.5 rounded-xl border transition-all flex md:flex-col items-center md:items-center gap-3 text-left md:text-center ${
                        isCurrent
                          ? 'bg-amber-500/10 border-amber-500 shadow-md ring-2 ring-amber-500/30'
                          : isCompleted
                          ? 'bg-emerald-50/80 border-emerald-300'
                          : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full font-black text-xs flex items-center justify-center shrink-0 transition-transform ${
                          isCurrent
                            ? 'bg-amber-500 text-slate-950 shadow-lg scale-110'
                            : isCompleted
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                      </div>

                      <div className="space-y-0.5">
                        <div
                          className={`text-xs font-extrabold ${
                            isCurrent
                              ? 'text-amber-800'
                              : isCompleted
                              ? 'text-emerald-800'
                              : 'text-slate-700'
                          }`}
                        >
                          {stage.label}
                        </div>
                        <div className="text-[10px] text-slate-500 leading-tight">
                          {stage.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Expedition / Resi Banner if shipped */}
            {order.tracking_number && (
              <div className="bg-slate-900 text-white p-4 rounded-xl border border-amber-500/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <span className="text-[10px] text-amber-400 font-mono uppercase font-bold">
                    Resi Pengiriman Cargo / Ekspedisi:
                  </span>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {order.expedition_name || 'Ekspedisi Cargo Kediri'}
                  </div>
                  <div className="text-xs font-mono text-amber-300 mt-0.5 font-bold">
                    No. Resi: {order.tracking_number}
                  </div>
                </div>

                <button
                  onClick={() => copyToClipboard(order.tracking_number!)}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg flex items-center gap-1.5 shadow"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedResi ? 'Resi Tersalin!' : 'Salin Resi'}
                </button>
              </div>
            )}

            {/* Stage Timeline Log History */}
            <div className="space-y-3 pt-2">
              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Catatan Histori Tahapan produksi
              </h5>

              <div className="space-y-2 border-l-2 border-amber-500/40 pl-4 ml-2">
                {order.tracking_history.map((stepItem, idx) => (
                  <div key={idx} className="relative space-y-1">
                    <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white" />
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-bold text-slate-900 font-mono uppercase">
                        {stepItem.status.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(stepItem.timestamp).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                      {stepItem.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Items Breakdown */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Rincian Item Cetakan Dalam PO Ini
              </h5>

              <div className="space-y-2">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div>
                        <div className="font-bold text-slate-900">{item.product_name}</div>
                        <div className="text-[10px] text-amber-700 font-mono">
                          {item.dimension} • {item.quantity} unit @ Rp{' '}
                          {item.unit_price.toLocaleString('id-ID')}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono font-bold text-slate-900">
                      Rp {(item.unit_price * item.quantity).toLocaleString('id-ID')}
                    </div>
                  </div>
                ))}
              </div>

              {/* DP & Balance Summary */}
              <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Nilai Kontrak Total:</span>
                  <span className="font-mono">Rp {order.total_value.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-amber-400 font-bold">
                  <span>DP Terbayar ({order.dp_percent}%):</span>
                  <span className="font-mono">Rp {order.dp_amount.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-slate-300 border-t border-slate-800 pt-1.5">
                  <span>Sisa Pelunasan:</span>
                  <span className="font-mono">
                    Rp {order.remaining_balance.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            {/* Support WA Action */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <a
                href={`https://wa.me/6287794185518?text=Halo%20Admin%20Jago%20Fiber,%20saya%20ingin%20tanya%20status%20PO%20${order.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow transition-colors"
              >
                <Phone className="w-4 h-4 fill-current" /> Hubungi Admin WA Pabrik (087794185518)
              </a>

              <button
                onClick={onNavigateCatalog}
                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl"
              >
                Pesan Cetakan Tambahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
