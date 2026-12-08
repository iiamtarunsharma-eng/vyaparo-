import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  SlidersHorizontal,
  ShieldCheck,
  Sparkles,
  Store,
  ArrowRight,
  RotateCcw,
  Bell,
} from 'lucide-react';
import {
  INITIAL_PRODUCTS,
  CATEGORIES,
  DELIVERY_LOCATIONS,
  INITIAL_ORDERS,
  SELLER_SAMPLE_INCOMING,
  getEffectiveUnitPrice,
} from './data/mockData';
import Header from './components/Header';
import HeroAndBanners from './components/HeroAndBanners';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import OtpAuthModal from './components/OtpAuthModal';
import SellerPortal from './components/SellerPortal';
import OrdersView from './components/OrdersView';
import QualityModal from './components/QualityModal';
import NotificationsDrawer from './components/NotificationsDrawer';
import { MobileBottomNav, Footer } from './components/MobileBottomNav';

export default function App() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [activeView, setActiveView] = useState('store'); // 'store' | 'seller' | 'orders'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [quickFilter, setQuickFilter] = useState('all'); // 'all' | 'under1500' | 'bulkSaver' | 'zeroCompromise'
  const [sortBy, setSortBy] = useState('featured'); // 'featured' | 'priceLow' | 'priceHigh' | 'rating'
  const [searchQuery, setSearchQuery] = useState('');

  const [location, setLocation] = useState(DELIVERY_LOCATIONS[0]);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [incomingOrders, setIncomingOrders] = useState(SELLER_SAMPLE_INCOMING);

  const [notifications, setNotifications] = useState([
    {
      id: 'notif-init-1',
      type: 'order',
      orderId: 'ORD-4410',
      orderStatus: 'Ready to Pack',
      title: 'New Bulk Order #ORD-4410',
      message: 'Shree Ganesh Supermart (Indore) ordered 12× Bulk Raw Spice Pack (₹25,440).',
      time: 'Just now',
      read: false,
    },
  ]);
  const [liveToast, setLiveToast] = useState(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [browserAlertsEnabled, setBrowserAlertsEnabled] = useState(
    typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted'
  );

  // Cart Map: { [productId]: qty }
  const [cart, setCart] = useState({
    'vyp-101': 1,
    'vyp-106': 2,
  });

  // Modals & Drawers
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [authModalState, setAuthModalState] = useState({ open: false, mode: 'buyer' });
  const [isQualityOpen, setIsQualityOpen] = useState(false);

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const current = prev[product.id] || 0;
      const step = current === 0 ? product.moq || 1 : 1;
      return { ...prev, [product.id]: current + step };
    });
  };

  const handleDecrementCart = (product) => {
    setCart((prev) => {
      const current = prev[product.id] || 0;
      const moq = product.moq || 1;
      if (current <= moq) {
        const next = { ...prev };
        delete next[product.id];
        return next;
      }
      return { ...prev, [product.id]: current - 1 };
    });
  };

  const handleSetCartQty = (product, qty) => {
    setCart((prev) => {
      if (qty <= 0) {
        const next = { ...prev };
        delete next[product.id];
        return next;
      }
      return { ...prev, [product.id]: qty };
    });
  };

  const handleRemoveFromCart = (productId) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const product = products.find((p) => p.id === id);
        return product ? { product, qty } : null;
      })
      .filter(Boolean);
  }, [cart, products]);

  const { cartCount, cartTotal } = useMemo(() => {
    let count = 0;
    let total = 0;
    cartItems.forEach(({ product, qty }) => {
      count += qty;
      total += getEffectiveUnitPrice(product, qty) * qty;
    });
    return { cartCount: count, cartTotal: total };
  }, [cartItems]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (quickFilter === 'under1500') {
      list = list.filter((p) => p.price < 1500);
    } else if (quickFilter === 'bulkSaver') {
      list = list.filter((p) => {
        const top = p.bulkTiers?.[p.bulkTiers.length - 1];
        return top && (p.mrp - top.price) / p.mrp >= 0.2;
      });
    } else if (quickFilter === 'zeroCompromise') {
      list = list.filter((p) => parseFloat(p.qualityScore) >= 99.4);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.packSize.toLowerCase().includes(q) ||
          p.supplierName.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'priceLow') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceHigh') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [products, selectedCategory, quickFilter, searchQuery, sortBy]);

  const activeCategoryName =
    CATEGORIES.find((c) => c.id === selectedCategory)?.name || 'All Bulk & Daily Supplies';

  const handleQuickFilterSelect = (filterId) => {
    setQuickFilter(filterId);
    setActiveView('store');
    setTimeout(() => {
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleAddSellerProduct = async (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: newProduct }),
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products);
      }
    } catch {
      // Fallback to local state if backend isn't running
    }
    pushNotification({
      type: 'product',
      title: 'New Seller Product Live',
      message: `${newProduct.supplierName} listed "${newProduct.name}" at ₹${newProduct.price.toLocaleString('en-IN')}.`,
    });
  };

  const syncFromBackend = useCallback(async () => {
    try {
      const [prodRes, ordRes, notifRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/orders'),
        fetch('/api/notifications'),
      ]);
      if (prodRes.ok) {
        const pData = await prodRes.json();
        if (Array.isArray(pData.products)) setProducts(pData.products);
      }
      if (ordRes.ok) {
        const oData = await ordRes.json();
        if (Array.isArray(oData.orders)) setOrders(oData.orders);
        if (Array.isArray(oData.incomingOrders)) setIncomingOrders(oData.incomingOrders);
      }
      if (notifRes.ok) {
        const nData = await notifRes.json();
        if (Array.isArray(nData.notifications)) setNotifications(nData.notifications);
      }
    } catch {
      // Offline mode gracefully uses seeded local state
    }
  }, []);

  useEffect(() => {
    syncFromBackend();
    const id = setInterval(syncFromBackend, 5000);
    return () => clearInterval(id);
  }, [syncFromBackend]);

  const pushNotification = (payload) => {
    const entry = {
      id: `notif-${Date.now()}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      ...payload,
    };
    setNotifications((prev) => [entry, ...prev]);
    setLiveToast(entry);
    setTimeout(() => {
      setLiveToast((current) => (current?.id === entry.id ? null : current));
    }, 6500);

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      new Notification(entry.title, { body: entry.message });
    }
  };

  const handleEnableBrowserAlerts = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setBrowserAlertsEnabled(perm === 'granted');
  };

  const handleOrderAction = async (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    setIncomingOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    setNotifications((prev) =>
      prev.map((n) =>
        n.orderId === orderId ? { ...n, orderStatus: nextStatus, read: true } : n
      )
    );
    try {
      await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // Ignore if backend unavailable
    }
  };

  const handlePlaceOrder = async (newOrder, verificationToken) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: newOrder, verificationToken }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      setOrders(data.orders);
      setIncomingOrders(data.incomingOrders);
      setNotifications(data.notifications);
      if (data.notifications?.[0]) {
        setLiveToast(data.notifications[0]);
        setTimeout(() => setLiveToast(null), 6500);
      }
      return true;
    } catch {
      return false;
    }
  };

  const unreadAlerts = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-x-clip">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setQuickFilter('all');
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        products={products}
        onSelectProduct={setSelectedProduct}
        location={location}
        onChangeLocation={setLocation}
        user={user}
        onOpenAuth={(mode) => setAuthModalState({ open: true, mode })}
        onLogout={() => setUser(null)}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenQuality={() => setIsQualityOpen(true)}
        unreadAlerts={unreadAlerts}
        onOpenNotifications={() => setIsNotifOpen(true)}
      />

      {/* Live Floating Owner Alert Toast */}
      {liveToast && (
        <div className="fixed top-20 right-4 z-50 max-w-sm rounded-2xl bg-slate-900 text-white border border-emerald-500/40 shadow-2xl p-3.5 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-extrabold text-amber-300">{liveToast.title}</p>
            <p className="text-xs text-slate-200 mt-0.5 leading-snug">{liveToast.message}</p>
            <button
              type="button"
              onClick={() => {
                setLiveToast(null);
                setIsNotifOpen(true);
              }}
              className="mt-1.5 text-[11px] font-extrabold text-emerald-400 hover:underline cursor-pointer"
            >
              Open & Take Action →
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'store' && (
          <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-5 space-y-7">
            {/* Show Hero & Banners when viewing All & not actively searching */}
            {selectedCategory === 'all' && !searchQuery.trim() && quickFilter === 'all' && (
              <HeroAndBanners
                onSelectCategory={(cat) => {
                  setSelectedCategory(cat);
                  document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                onOpenSeller={() => setActiveView('seller')}
                onOpenQuality={() => setIsQualityOpen(true)}
                onQuickFilter={handleQuickFilterSelect}
              />
            )}

            {/* Catalog Section */}
            <section id="catalog-section" className="space-y-4 scroll-mt-32">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                      {searchQuery.trim()
                        ? `Results for "${searchQuery.trim()}"`
                        : activeCategoryName}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                      {filteredProducts.length} items
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Click any item to view lab quality reports & unlock multi-unit wholesale tiers
                  </p>
                </div>

                {/* Filter & Sort Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {(selectedCategory !== 'all' || quickFilter !== 'all' || searchQuery) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setQuickFilter('all');
                        setSearchQuery('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Filters
                    </button>
                  )}

                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-transparent outline-none cursor-pointer"
                    >
                      <option value="featured">Sort: Recommended</option>
                      <option value="priceLow">Price: Low to High</option>
                      <option value="priceHigh">Price: High to Low</option>
                      <option value="rating">Highest Quality Rating</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Quick Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {[
                  { id: 'all', label: 'All Wholesale Lots' },
                  { id: 'under1500', label: 'Under ₹1,500' },
                  { id: 'bulkSaver', label: '20%+ Bulk Discount' },
                  { id: 'zeroCompromise', label: '99.4%+ Purity Verified' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setQuickFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                      quickFilter === f.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Responsive Product Grid: 2 cols mobile, 3 cols tablet, 4-5 cols desktop */}
              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      cartQty={cart[product.id] || 0}
                      onAdd={handleAddToCart}
                      onDecrement={handleDecrementCart}
                      onOpenDetail={setSelectedProduct}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3">
                  <Sparkles className="w-10 h-10 text-slate-300 mx-auto" />
                  <h3 className="text-base font-extrabold text-slate-900">
                    No matching bulk supplies found
                  </h3>
                  <p className="text-xs text-slate-500">
                    Try clearing your search or switching back to all wholesale categories.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setQuickFilter('all');
                      setSearchQuery('');
                    }}
                    className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Show All Products
                  </button>
                </div>
              )}
            </section>

            {/* Bottom Seller Family Invitation Callout */}
            <section className="rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50 to-emerald-50 border border-amber-200 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-800 bg-amber-200/70 px-3 py-1 rounded-full">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Grow With Vyaparo Agency Network
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Are you a Manufacturer, Farm Co-op, or Wholesaler? Become Part of Our Family.
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Create your OTP & CAPTCHA verified Seller Account in under a minute, list your
                  products with bulk slab pricing, and reach thousands of daily buyers across India.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('seller')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-extrabold text-sm shadow-lg shrink-0 transition-all cursor-pointer"
              >
                <Store className="w-4 h-4 text-amber-400" />
                Start Selling Today
                <ArrowRight className="w-4 h-4" />
              </button>
            </section>
          </div>
        )}

        {activeView === 'seller' && (
          <SellerPortal
            user={user}
            onOpenSellerAuth={() => setAuthModalState({ open: true, mode: 'seller' })}
            products={products}
            onAddProduct={handleAddSellerProduct}
            onBackToStore={() => setActiveView('store')}
            incomingOrders={incomingOrders}
            onUpdateIncomingStatus={handleOrderAction}
          />
        )}

        {activeView === 'orders' && (
          <OrdersView orders={orders} onBackToStore={() => setActiveView('store')} />
        )}
      </main>

      <Footer onNavigate={setActiveView} onOpenQuality={() => setIsQualityOpen(true)} />

      <MobileBottomNav
        activeView={activeView}
        onNavigate={setActiveView}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        onResetCategory={() => {
          setSelectedCategory('all');
          setQuickFilter('all');
        }}
      />

      {/* Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        currentCartQty={selectedProduct ? cart[selectedProduct.id] || 0 : 0}
        onClose={() => setSelectedProduct(null)}
        onSetCartQty={handleSetCartQty}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onIncrement={handleAddToCart}
        onDecrement={handleDecrementCart}
        onRemove={handleRemoveFromCart}
        onClearCart={() => setCart({})}
        location={location}
        user={user}
        onPlaceOrder={handlePlaceOrder}
      />

      <OtpAuthModal
        isOpen={authModalState.open}
        initialMode={authModalState.mode}
        onClose={() => setAuthModalState((prev) => ({ ...prev, open: false }))}
        onSuccess={async (verifiedUser) => {
          setUser(verifiedUser);
          if (verifiedUser.role === 'seller') {
            setActiveView('seller');
            pushNotification({
              type: 'seller',
              title: 'New Partner Seller Joined!',
              message: `${verifiedUser.businessName || verifiedUser.name} verified via CAPTCHA + SMS OTP.`,
            });
            try {
              await fetch('/api/notifications/seller-joined', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(verifiedUser),
              });
            } catch {
              // Ignore if backend offline
            }
          }
        }}
      />

      <NotificationsDrawer
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
        notifications={notifications}
        onMarkAllRead={async () => {
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
          try {
            await fetch('/api/notifications/read-all', { method: 'POST' });
          } catch {
            // Ignore if backend offline
          }
        }}
        onOrderAction={handleOrderAction}
        browserAlertsEnabled={browserAlertsEnabled}
        onEnableBrowserAlerts={handleEnableBrowserAlerts}
      />

      <QualityModal isOpen={isQualityOpen} onClose={() => setIsQualityOpen(false)} />
    </div>
  );
}
