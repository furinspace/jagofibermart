import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { Calculator, Sparkles, CheckCircle, ArrowRight, ShieldAlert, ShoppingBag, Factory } from 'lucide-react';

interface MoldCalculatorProps {
  products: Product[];
  onAddToCart: (product: Product, quantity: number, customNotes?: string) => void;
  onNavigateCatalog: () => void;
}

export const MoldCalculator: React.FC<MoldCalculatorProps> = ({
  products,
  onAddToCart,
  onNavigateCatalog,
}) => {
  const [wallWidth, setWallWidth] = useState<number>(10); // 10 meter
  const [wallHeight, setWallHeight] = useState<number>(3); // 3 meter
  const [selectedDimension, setSelectedDimension] = useState<'20x20' | '30x30' | '20x40'>('20x20');
  const [targetDays, setTargetDays] = useState<number>(7); // 7 hari kerja
  const [castsPerMoldPerDay, setCastsPerMoldPerDay] = useState<number>(2.5); // 2.5 kali lepas cetak per hari
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Constants: Roster density per m²
  const rosterDensityMap = {
    '20x20': 25, // 25 pcs / m²
    '30x30': 11.1, // 11.1 pcs / m²
    '20x40': 12.5, // 12.5 pcs / m²
  };

  // Perform calculations
  const calcResults = useMemo(() => {
    const areaSqM = Math.max(0.1, wallWidth * wallHeight);
    const density = rosterDensityMap[selectedDimension];
    const totalRostersNeeded = Math.ceil(areaSqM * density);

    // Total production capacity per mold over the target days
    const capacityPerMold = Math.max(1, targetDays * castsPerMoldPerDay);

    // Recommended number of molds
    const recommendedMolds = Math.max(1, Math.ceil(totalRostersNeeded / capacityPerMold));

    // Matching catalog product recommendation
    const matchedProduct = products.find(
      (p) =>
        p.dimension.includes(selectedDimension.replace('x', 'x')) ||
        p.category === 'Roster Minimalis'
    ) || products[0];

    const estimatedCost = matchedProduct ? matchedProduct.price * recommendedMolds : 0;

    return {
      areaSqM,
      totalRostersNeeded,
      recommendedMolds,
      matchedProduct,
      estimatedCost,
    };
  }, [wallWidth, wallHeight, selectedDimension, targetDays, castsPerMoldPerDay, products]);

  const handleBuyPackage = () => {
    if (calcResults.matchedProduct) {
      onAddToCart(
        calcResults.matchedProduct,
        calcResults.recommendedMolds,
        `Paket Kalkulator Dinding ${calcResults.areaSqM.toFixed(1)}m² (${calcResults.totalRostersNeeded} pcs roster)`
      );
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 2500);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-2">
      {/* Header Title */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-2xl border border-amber-500/20 shadow-xl space-y-3 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase">
          <Calculator className="w-3.5 h-3.5" /> Client Utility • Estimasi Dinding
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white">
          Kalkulator Kebutuhan <span className="text-amber-400">Unit Cetakan Roster</span>
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">
          Hitung secara ilmiah berapa unit cetakan fiber/resin yang harus disiapkan oleh pabrik roster Anda
          agar pengerjaan pesanan dinding selesai tepat waktu sesuai deadline proyek.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input Form (5 Cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Factory className="w-5 h-5 text-amber-600" />
            1. Parameter Dinding & Target
          </h3>

          {/* Wall Dimensions */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-800">
              Panjang & Tinggi Dinding Roster (Meter):
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-slate-500 block">Panjang (m):</span>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={wallWidth}
                  onChange={(e) => setWallWidth(parseFloat(e.target.value) || 1)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Tinggi (m):</span>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={wallHeight}
                  onChange={(e) => setWallHeight(parseFloat(e.target.value) || 1)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Roster Dimension Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800">
              Ukuran Roster Rencana:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: '20x20', label: '20x20 cm', density: '25 pcs/m²' },
                { id: '30x30', label: '30x30 cm', density: '11.1 pcs/m²' },
                { id: '20x40', label: '20x40 cm', density: '12.5 pcs/m²' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedDimension(item.id as any)}
                  className={`p-2.5 rounded-xl text-xs font-bold text-center border transition-all ${
                    selectedDimension === item.id
                      ? 'bg-slate-900 text-amber-400 border-amber-500 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="font-extrabold">{item.label}</div>
                  <div className="text-[10px] opacity-75 font-mono">{item.density}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Target Completion Days */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="font-bold text-slate-800">Target Waktu Selesai:</label>
              <span className="font-extrabold text-amber-600 font-mono">{targetDays} Hari</span>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              value={targetDays}
              onChange={(e) => setTargetDays(parseInt(e.target.value) || 1)}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>1 Hari (Kilat)</span>
              <span>14 Hari</span>
              <span>30 Hari</span>
            </div>
          </div>

          {/* Turnaround speed per mold */}
          <div className="space-y-1.5 bg-amber-50/60 p-3 rounded-xl border border-amber-200">
            <div className="flex justify-between items-center text-xs">
              <label className="font-bold text-amber-900">Rotasi Lepas Cetakan Per Hari:</label>
              <span className="font-bold text-amber-700 font-mono">{castsPerMoldPerDay}x / hari</span>
            </div>
            <select
              value={castsPerMoldPerDay}
              onChange={(e) => setCastsPerMoldPerDay(parseFloat(e.target.value))}
              className="w-full text-xs p-2 bg-white border border-amber-300 rounded-lg text-slate-900 font-semibold focus:outline-none"
            >
              <option value={1.5}>1.5x / hari (Proses Alami Standard)</option>
              <option value={2.5}>2.5x / hari (Standard Pabrik + Obat Fast Setting)</option>
              <option value={4.0}>4.0x / hari (Cepat + Vibrator Beton & Pengering)</option>
            </select>
          </div>
        </div>

        {/* Right Column: Calculated Results & Quick Action (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                2. Hasil Analisis Kebutuhan Cetakan
              </h3>
              <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-mono">
                Rekomendasi Presisi
              </span>
            </div>

            {/* Grid Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700/80">
                <span className="text-[11px] text-slate-400 block font-mono">Luas Total Dinding</span>
                <span className="text-xl font-black text-white font-mono">
                  {calcResults.areaSqM.toFixed(1)} m²
                </span>
              </div>
              <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700/80">
                <span className="text-[11px] text-slate-400 block font-mono">Total Roster Beton</span>
                <span className="text-xl font-black text-amber-400 font-mono">
                  {calcResults.totalRostersNeeded} pcs
                </span>
              </div>
            </div>

            {/* Highlight Recommended Mold Unit Box */}
            <div className="bg-gradient-to-br from-amber-500/20 via-slate-800 to-amber-950 p-5 rounded-2xl border-2 border-amber-500/50 space-y-3 relative">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-xs text-amber-300 uppercase font-mono font-bold">
                    Rekomendasi Unit Cetakan Wajib:
                  </div>
                  <div className="text-3xl sm:text-4xl font-black text-white font-mono mt-1">
                    {calcResults.recommendedMolds} <span className="text-amber-400 text-lg font-bold">Unit Cetakan</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-amber-500 text-slate-950 font-black rounded-xl flex items-center justify-center text-xl shadow-lg">
                  {calcResults.recommendedMolds}x
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Dengan memiliki <strong>{calcResults.recommendedMolds} unit cetakan fiber</strong>, pabrik Anda
                dapat memproduksi total {calcResults.totalRostersNeeded} pcs roster beton dalam target{' '}
                <strong>{targetDays} hari</strong> secara stabil tanpa over-capacity.
              </p>
            </div>

            {/* Matched Product Details */}
            {calcResults.matchedProduct && (
              <div className="bg-slate-800/90 p-4 rounded-xl border border-slate-700 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={calcResults.matchedProduct.image_url}
                    alt={calcResults.matchedProduct.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div>
                    <div className="text-xs font-bold text-white line-clamp-1">
                      {calcResults.matchedProduct.name}
                    </div>
                    <div className="text-[10px] text-amber-400 font-mono">
                      @ Rp {calcResults.matchedProduct.price.toLocaleString('id-ID')} / unit
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[10px] text-slate-400 font-mono">Total Investasi Cetakan</div>
                  <div className="text-base font-black text-amber-400 font-mono">
                    Rp {calcResults.estimatedCost.toLocaleString('id-ID')}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Button */}
          <div className="space-y-3 pt-2">
            <button
              onClick={handleBuyPackage}
              className={`w-full py-3.5 px-4 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 shadow-xl ${
                addedSuccess
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
              }`}
            >
              {addedSuccess ? (
                <>
                  <CheckCircle className="w-5 h-5" /> Paket {calcResults.recommendedMolds} Unit Cetakan Ditambahkan ke Keranjang!
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" /> Beli Paket {calcResults.recommendedMolds} Unit Cetakan Ini Langsung
                </>
              )}
            </button>

            <div className="text-center">
              <button
                onClick={onNavigateCatalog}
                className="text-xs text-slate-400 hover:text-amber-400 transition-colors inline-flex items-center gap-1"
              >
                Atau lihat semua variasi model cetakan di Katalog <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
