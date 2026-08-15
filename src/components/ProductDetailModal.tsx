import React, { useState } from 'react';
import { Product } from '../types';
import { X, Shield, Plus, Minus, ShoppingBag, CheckCircle2, Factory, Phone } from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, customNotes?: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [customNotes, setCustomNotes] = useState('');
  const [isAdded, setIsAdded] = useState(false);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, quantity, customNotes);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-slate-900/60 hover:bg-slate-900 text-white rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Column: Image & Badges */}
          <div className="relative bg-slate-100 aspect-square md:aspect-auto">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

            <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
              <span className="bg-amber-500 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded tracking-wider">
                {product.category}
              </span>
              <div className="text-xs text-slate-300 font-mono">
                Presisi Industri Kediri, Jawa Timur
              </div>
            </div>
          </div>

          {/* Right Column: Specs & Form */}
          <div className="p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div>
                <span className="text-xs font-mono text-amber-600 font-bold uppercase">
                  {product.dimension} • {product.stock_status}
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
                  {product.name}
                </h2>
              </div>

              {/* Technical Specifications Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px]">Ketahanan Mold:</span>
                  <span className="font-bold text-slate-900">{product.durability_prints}+ Cetakan</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Berat Unit:</span>
                  <span className="font-bold text-slate-900">{product.weight_kg} kg</span>
                </div>
                <div className="col-span-2 pt-1 border-t border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Material Grade:</span>
                  <span className="font-semibold text-amber-700 flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 shrink-0" />
                    {product.material_grade}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{product.description}</p>

              {/* Kustomisasi / Catatan Tambahan */}
              <div className="space-y-1.5 pt-2">
                <label className="block text-xs font-bold text-slate-800">
                  Catatan Kustomisasi (Opsional):
                </label>
                <input
                  type="text"
                  placeholder="Misal: Tambah siku penguat 6mm / klem gagang ganda..."
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Price & Add To Cart Bar */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Harga Per Unit</span>
                  <div className="text-2xl font-black text-slate-900 font-mono">
                    Rp {(product.price * quantity).toLocaleString('id-ID')}
                  </div>
                </div>

                {/* Quantity Counter */}
                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-300">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-lg bg-white hover:bg-slate-200 text-slate-900 font-bold flex items-center justify-center shadow-sm"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-bold text-sm text-slate-900 font-mono">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-8 h-8 rounded-lg bg-white hover:bg-slate-200 text-slate-900 font-bold flex items-center justify-center shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleAdd}
                  disabled={isAdded}
                  className={`flex-1 py-3 px-4 rounded-xl font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-lg ${
                    isAdded
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Masuk Keranjang!
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" /> Tambahkan Ke Keranjang PO
                    </>
                  )}
                </button>
                <a
                  href={`https://wa.me/6287794185518?text=Halo%20Jago%20Fiber,%20saya%20tertarik%20tanya%20detail%20cetakan:%20${encodeURIComponent(
                    product.name
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-xl flex items-center justify-center"
                  title="Tanya Admin di WA"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
