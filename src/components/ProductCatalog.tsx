import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import {
  Search,
  Shield,
  Plus,
  Minus,
  ShoppingCart,
  Check,
  SlidersHorizontal,
} from 'lucide-react';

interface ProductCatalogProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number, customNotes?: string) => void;
  onOpenCalculator: () => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  onSelectProduct,
  onAddToCart,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDimension, setSelectedDimension] = useState<string>('SEMUA');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('SEMUA');
  const [sortBy, setSortBy] = useState<'POPULAR' | 'PRICE_LOW' | 'PRICE_HIGH' | 'NAME'>('POPULAR');
  const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});
  const [addedToast, setAddedToast] = useState<{ id: string; name: string; qty: number } | null>(null);

  const dimensions = ['SEMUA', '20x20 cm', '30x30 cm', '20x40 cm', 'Custom'];
  const materials = ['SEMUA', 'Fiberglass Resin Heavy Duty', 'Silikon Rubber', 'Siku Besi'];

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesSearch =
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.material_grade.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.dimension.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDim =
          selectedDimension === 'SEMUA' || p.dimension.toLowerCase() === selectedDimension.toLowerCase();

        const matchesMat =
          selectedMaterial === 'SEMUA' ||
          p.material_grade.toLowerCase().includes(selectedMaterial.toLowerCase());

        return matchesSearch && matchesDim && matchesMat;
      })
      .sort((a, b) => {
        if (sortBy === 'PRICE_LOW') return a.price - b.price;
        if (sortBy === 'PRICE_HIGH') return b.price - a.price;
        if (sortBy === 'NAME') return a.name.localeCompare(b.name);
        return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
      });
  }, [products, searchTerm, selectedDimension, selectedMaterial, sortBy]);

  const getItemQty = (productId: string) => cardQuantities[productId] || 1;

  const updateItemQty = (productId: string, delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCardQuantities((prev) => {
      const current = prev[productId] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [productId]: next };
    });
  };

  const handleAddToCartClick = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    const qty = getItemQty(product.id);
    onAddToCart(product, qty);
    setAddedToast({ id: product.id, name: product.name, qty });
    setTimeout(() => setAddedToast(null), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {addedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-amber-500/40 flex items-center gap-3 animate-bounce">
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            <Check className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-amber-400">
              +{addedToast.qty} Unit Ditambahkan!
            </div>
            <div className="text-[11px] text-slate-300">
              Berhasil masuk ke keranjang pesanan.
            </div>
          </div>
        </div>
      )}

      {/* 1. Single-Row Search & Filter Bar ("Search dll 1 baris agar ringkas") */}
      <div className="bg-white rounded-2xl p-2.5 sm:p-3 border border-slate-200 shadow-sm flex items-center gap-2 overflow-x-auto text-xs">
        {/* Search Input Field */}
        <div className="relative flex-1 min-w-[140px] sm:min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari cetakan roster..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
          />
        </div>

        {/* Divider 1 */}
        <div className="h-6 w-px bg-slate-200 shrink-0" />

        {/* Ukuran Filter Dropdown */}
        <div className="shrink-0 flex items-center">
          <select
            value={selectedDimension}
            onChange={(e) => setSelectedDimension(e.target.value)}
            className="bg-transparent text-xs text-slate-700 font-medium py-1 px-1.5 focus:outline-none cursor-pointer"
          >
            <option value="SEMUA">Ukuran ∨</option>
            {dimensions.filter((d) => d !== 'SEMUA').map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Divider 2 */}
        <div className="h-6 w-px bg-slate-200 shrink-0" />

        {/* Bahan Filter Dropdown */}
        <div className="shrink-0 flex items-center">
          <select
            value={selectedMaterial}
            onChange={(e) => setSelectedMaterial(e.target.value)}
            className="bg-transparent text-xs text-slate-700 font-medium py-1 px-1.5 focus:outline-none cursor-pointer"
          >
            <option value="SEMUA">Bahan ∨</option>
            {materials.filter((m) => m !== 'SEMUA').map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Divider 3 */}
        <div className="h-6 w-px bg-slate-200 shrink-0" />

        {/* Sorting Dropdown */}
        <div className="shrink-0 flex items-center">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-transparent text-xs text-slate-700 font-medium py-1 px-1.5 focus:outline-none cursor-pointer"
          >
            <option value="POPULAR">Paling Populer ∨</option>
            <option value="PRICE_LOW">Harga Terendah</option>
            <option value="PRICE_HIGH">Harga Tertinggi</option>
            <option value="NAME">Nama A-Z</option>
          </select>
        </div>

        {/* Divider 4 */}
        <div className="h-6 w-px bg-slate-200 shrink-0" />

        {/* Sliders Filter Icon Button */}
        <button
          onClick={() => {
            setSelectedDimension('SEMUA');
            setSelectedMaterial('SEMUA');
            setSearchTerm('');
            setSortBy('POPULAR');
          }}
          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors shrink-0"
          title="Reset Filter"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Strict 2-Column Product Grid ("Produk berisi 2 kolom agar mudah") */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        {filteredProducts.map((product) => {
          const currentQty = getItemQty(product.id);

          return (
            <div
              key={product.id}
              onClick={() => onSelectProduct(product)}
              className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-all duration-200 shadow-sm overflow-hidden flex flex-col cursor-pointer group"
            >
              {/* Product Image & Badges Overlay */}
              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />

                {/* Top Left: BEST SELLER Badge */}
                {product.popular && (
                  <span className="absolute top-2 left-2 bg-[#f59e0b] text-slate-950 font-black text-[9px] sm:text-[10px] px-2 py-0.5 rounded shadow-sm tracking-wider uppercase">
                    BEST SELLER
                  </span>
                )}

                {/* Top Right: READY STOCK Badge */}
                <span className="absolute top-2 right-2 bg-[#10b981] text-white font-extrabold text-[9px] sm:text-[10px] px-2 py-0.5 rounded shadow-sm tracking-wider uppercase">
                  READY STOCK
                </span>

                {/* Bottom Left on Image: Dimension Overlay Tag e.g. 20x20 cm */}
                <span className="absolute bottom-2 left-2 bg-slate-950/80 text-white font-mono text-[9px] sm:text-[10px] px-2 py-0.5 rounded backdrop-blur-sm">
                  {product.dimension}
                </span>
              </div>

              {/* Product Details Section */}
              <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  {/* Category in Orange */}
                  <div className="text-[10px] sm:text-xs font-bold text-[#f59e0b] uppercase tracking-wider">
                    {product.category.toUpperCase()}
                  </div>

                  {/* Product Title */}
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-2 mt-0.5 leading-snug">
                    {product.name}
                  </h3>

                  {/* Description text */}
                  <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                    {product.description}
                  </p>

                  {/* Shield Material Tag */}
                  <div className="mt-2 flex items-center gap-1.5 text-[10px] sm:text-xs text-slate-700">
                    <Shield className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" />
                    <span className="truncate">{product.material_grade}</span>
                  </div>
                </div>

                {/* Price & Quantity / Add To Cart Action Row */}
                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  {/* Price */}
                  <div className="text-sm sm:text-base font-extrabold text-slate-900 font-mono">
                    Rp {product.price.toLocaleString('id-ID')}
                  </div>

                  {/* Stepper + Orange Cart Button */}
                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                    {/* Stepper [- 1 +] */}
                    <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-slate-50 text-xs">
                      <button
                        onClick={(e) => updateItemQty(product.id, -1, e)}
                        className="px-2 py-1 text-slate-600 hover:bg-slate-200 font-bold transition-colors"
                        title="Kurangi Qty"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 py-1 font-bold text-slate-800 text-xs min-w-[20px] text-center">
                        {currentQty}
                      </span>
                      <button
                        onClick={(e) => updateItemQty(product.id, 1, e)}
                        className="px-2 py-1 text-slate-600 hover:bg-slate-200 font-bold transition-colors"
                        title="Tambah Qty"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Orange Cart Action Button */}
                    <button
                      onClick={(e) => handleAddToCartClick(product, e)}
                      className="bg-[#f59e0b] hover:bg-amber-400 text-slate-950 p-2 rounded-lg font-bold transition-colors shadow-sm"
                      title="Tambah ke Keranjang"
                    >
                      <ShoppingCart className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 space-y-2">
          <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Tidak ada cetakan yang cocok</h3>
          <p className="text-xs text-slate-500">Coba atur ulang kata kunci atau filter ukuran.</p>
        </div>
      )}
    </div>
  );
};

