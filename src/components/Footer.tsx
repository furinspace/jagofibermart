import React from 'react';
import { Factory, Phone, MapPin, Shield, ChevronRight, Heart } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: 'catalog' | 'calculator' | 'tracking' | 'admin') => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  return (
    <footer className="bg-slate-950 text-slate-400 text-xs border-t border-slate-800 pt-12 pb-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand & Location */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-slate-950 font-black">
                <Factory className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="font-black text-base text-white tracking-tight">JAGO FIBER</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Pabrik resmi produsen cetakan fiber & resin heavy duty untuk roster beton, loster angin, &
              panel 3D presisi tinggi di Kediri, Jawa Timur.
            </p>
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>Kediri, Jawa Timur, Indonesia</span>
            </div>
          </div>

          {/* Col 2: Navigation Shortcuts */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">
              Navigasi Layanan
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="hover:text-amber-400 flex items-center gap-1 transition-colors"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Katalog Cetakan Roster
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('calculator')}
                  className="hover:text-amber-400 flex items-center gap-1 transition-colors"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Kalkulator Unit Mold
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('tracking')}
                  className="hover:text-amber-400 flex items-center gap-1 transition-colors"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Tracking Status PO 5 Tahap
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('admin')}
                  className="hover:text-amber-400 flex items-center gap-1 transition-colors"
                >
                  <ChevronRight className="w-3 h-3 text-amber-500" /> Admin Command Center
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: SEO Dominance Keywords */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">
              Layanan Cetakan Fiber
            </h4>
            <ul className="space-y-1.5 text-[11px] text-slate-400">
              <li>• Cetakan Roster Fiber Kediri</li>
              <li>• Mold Loster Resin Heavy Duty 20x20</li>
              <li>• Cetakan Roster Beton Tahan 1000+ Cetak</li>
              <li>• Mold Panel Dinding 3D & Ornamen Pilar</li>
              <li>• Supplier Cetakan Roster Jawa Timur</li>
            </ul>
          </div>

          {/* Col 4: Contact & Hotline */}
          <div className="space-y-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
            <h4 className="font-extrabold text-amber-400 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Phone className="w-4 h-4" /> WhatsApp Hotline
            </h4>
            <div className="text-white font-mono font-bold text-sm">0877-9418-5518</div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Melayani konsultasi kustomisasi mold, pemesanan partai besar, & pengiriman ekspedisi ke seluruh Indonesia.
            </p>
            <a
              href="https://wa.me/6287794185518"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors"
            >
              Chat WA Pabrik Kediri
            </a>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-slate-500">
          <div>
            © {new Date().getFullYear()} Jago Fiber Command Center & Mold Marketplace. All rights reserved.
          </div>
          <div className="flex items-center gap-1">
            <span>Pabrik Cetakan Roster Presisi Kediri</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
