import React, { useState } from 'react';
import { ShoppingBag, Calculator, Search, ShieldCheck, Phone, MapPin, Truck, Home, Menu, X } from 'lucide-react';

interface HeaderProps {
  activeTab: 'catalog' | 'calculator' | 'tracking' | 'admin';
  setActiveTab: (tab: 'catalog' | 'calculator' | 'tracking' | 'admin') => void;
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  isAdminLoggedIn: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  cartCount,
  cartTotal,
  onOpenCart,
  isAdminLoggedIn,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0f172a] text-white border-b border-slate-800 shadow-xl">
      {/* 1. Top Bar Announcement & Hotline (Orange Bar) */}
      <div className="bg-[#f59e0b] text-slate-950 px-4 py-1.5 text-xs font-bold flex justify-between items-center">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 fill-slate-950 text-amber-500" />
          <span>PABRIK RESMI KEDIRI</span>
        </div>
        <a
          href="https://wa.me/6287794185518"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 hover:underline font-extrabold"
        >
          <Phone className="w-3.5 h-3.5 fill-slate-950 text-amber-500" />
          <span>WA Official: 0877-9418-5518</span>
        </a>
      </div>

      {/* 2. Main Header Logo & Actions Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        {/* Brand Logo & Title */}
        <div
          onClick={() => setActiveTab('catalog')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-slate-950 shadow-md">
            <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-1c0-2.33 4.67-3.5 7-3.5s7 1.17 7 3.5v1z"/>
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-white font-sans">
                JAGO FIBER
              </h1>
              <span className="text-[10px] font-bold bg-slate-900 text-amber-400 border border-amber-500/50 px-2 py-0.5 rounded font-mono uppercase">
                MOLD B2B
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">
              Command Center & Marketplace Cetakan Roster
            </p>
          </div>
        </div>

        {/* Header Right Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Cart Trigger */}
          <button
            onClick={onOpenCart}
            className="relative p-2.5 bg-slate-800/90 hover:bg-slate-700 text-white rounded-xl border border-slate-700 flex items-center justify-center"
            id="header-cart-btn"
            title="Keranjang Pesanan"
          >
            <ShoppingBag className="w-5 h-5 text-slate-200" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-slate-950 font-black text-[11px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900">
                {cartCount}
              </span>
            )}
          </button>

          {/* Admin Indicator button */}
          <button
            onClick={() => setActiveTab('admin')}
            className={`p-2.5 rounded-xl border transition-colors ${
              activeTab === 'admin'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title="Admin Command Center"
          >
            <ShieldCheck className="w-5 h-5" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2.5 bg-slate-800/90 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* 3. Navigation Sub-Header Tabs */}
      <div className="bg-[#0b1120] border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-around sm:justify-start sm:gap-8 overflow-x-auto py-2 text-xs font-bold">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`flex items-center gap-2 py-2 border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'catalog'
                  ? 'border-amber-500 text-amber-400'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Home className="w-4 h-4 text-amber-500" />
              <span>Marketplace</span>
            </button>

            <button
              onClick={() => setActiveTab('calculator')}
              className={`flex items-center gap-2 py-2 border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'calculator'
                  ? 'border-amber-500 text-amber-400'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Calculator className="w-4 h-4 text-slate-400" />
              <span>Kalkulator Mold</span>
            </button>

            <button
              onClick={() => setActiveTab('tracking')}
              className={`flex items-center gap-2 py-2 border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'tracking'
                  ? 'border-amber-500 text-amber-400'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Truck className="w-4 h-4 text-slate-400" />
              <span>Lacak PO (5 Tahap)</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 space-y-2 text-xs font-semibold">
          <button
            onClick={() => {
              setActiveTab('catalog');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 rounded hover:bg-slate-800 text-slate-200"
          >
            Marketplace Mold
          </button>
          <button
            onClick={() => {
              setActiveTab('calculator');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 rounded hover:bg-slate-800 text-slate-200"
          >
            Kalkulator Mold Unit
          </button>
          <button
            onClick={() => {
              setActiveTab('tracking');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 rounded hover:bg-slate-800 text-slate-200"
          >
            Lacak Status PO 5 Tahap
          </button>
          <button
            onClick={() => {
              setActiveTab('admin');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 rounded hover:bg-slate-800 text-amber-400 flex items-center justify-between"
          >
            <span>Admin Command Center</span>
            {isAdminLoggedIn && <span className="text-[10px] bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded font-mono">Aktif</span>}
          </button>
        </div>
      )}
    </header>
  );
};

