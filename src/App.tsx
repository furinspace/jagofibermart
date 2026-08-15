/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, Order } from './types';
import { INITIAL_PRODUCTS } from './data/initialData';
import { Header } from './components/Header';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { MoldCalculator } from './components/MoldCalculator';
import { CartCheckoutModal, CartItem } from './components/CartCheckoutModal';
import { OrderTracking } from './components/OrderTracking';
import { AdminCommandCenter } from './components/AdminCommandCenter';
import { SeoStructuredData } from './components/SeoStructuredData';
import { Footer } from './components/Footer';

export default function App() {
  const [activeTab, setActiveTab] = useState<'catalog' | 'calculator' | 'tracking' | 'admin'>('catalog');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('jago_fiber_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem('jago_fiber_admin_logged') === 'true';
    } catch (e) {
      return false;
    }
  });
  const [trackingInitialPo, setTrackingInitialPo] = useState<string>('');

  // Fetch products from server API
  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to fetch products from API:', err);
    }
  };

  useEffect(() => {
    fetchProducts();

    // Check URL parameters for ?track=PO-JF-XXXX
    const urlParams = new URLSearchParams(window.location.search);
    const trackParam = urlParams.get('track');
    if (trackParam) {
      setTrackingInitialPo(trackParam);
      setActiveTab('tracking');
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('jago_fiber_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart:', e);
    }
  }, [cart]);

  // Cart operations
  const handleAddToCart = (product: Product, quantity: number, customNotes?: string) => {
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex((item) => item.product.id === product.id);
      if (existingIdx !== -1) {
        const updated = [...prevCart];
        updated[existingIdx].quantity += quantity;
        if (customNotes) updated[existingIdx].customNotes = customNotes;
        return updated;
      }
      return [...prevCart, { product, quantity, customNotes }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    try {
      localStorage.setItem('jago_fiber_admin_logged', 'true');
    } catch (e) {}
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    try {
      localStorage.removeItem('jago_fiber_admin_logged');
    } catch (e) {}
  };

  const handleOrderCreated = (order: Order) => {
    setTrackingInitialPo(order.id);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col selection:bg-amber-500 selection:text-slate-950">
      {/* Schema.org JSON-LD Structured Data */}
      <SeoStructuredData products={products} />

      {/* Main Sticky Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        isAdminLoggedIn={isAdminLoggedIn}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {activeTab === 'catalog' && (
          <ProductCatalog
            products={products}
            onSelectProduct={(product) => setSelectedProduct(product)}
            onAddToCart={handleAddToCart}
            onOpenCalculator={() => setActiveTab('calculator')}
          />
        )}

        {activeTab === 'calculator' && (
          <MoldCalculator
            products={products}
            onAddToCart={handleAddToCart}
            onNavigateCatalog={() => setActiveTab('catalog')}
          />
        )}

        {activeTab === 'tracking' && (
          <OrderTracking
            initialSearchId={trackingInitialPo}
            onNavigateCatalog={() => setActiveTab('catalog')}
          />
        )}

        {activeTab === 'admin' && (
          <AdminCommandCenter
            isAdminLoggedIn={isAdminLoggedIn}
            onAdminLoginSuccess={handleAdminLoginSuccess}
            onAdminLogout={handleAdminLogout}
            products={products}
            onRefreshProducts={fetchProducts}
            onRefreshOrders={() => {}}
          />
        )}
      </main>

      {/* Detail Product Specs Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart & Checkout Slide-Over Modal */}
      <CartCheckoutModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onOrderCreated={handleOrderCreated}
      />

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />
    </div>
  );
}
