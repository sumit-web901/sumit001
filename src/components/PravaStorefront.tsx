'use client';

import React, { useMemo, useState, useEffect } from 'react';
import {
  Truck, Leaf, Tag, Search, User, ShoppingBag, ShieldCheck, Menu, X,
  ArrowRight, Star, Eye, CheckCircle2, Trash2, MapPin, Phone, Mail,
  Package, Users, Ticket, BarChart3, Award, Sprout, ChevronRight, Lock
} from 'lucide-react';

import CustomerAccount from './CustomerAccount';
interface Variant {
  weight: string;
  mrp: number;
  price: number;
  stock: number;
}

interface Review {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  text: string;
}

interface Product {
  id: string;
  name: string;
  category: string;
  bestseller: boolean;
  isNew: boolean;
  popularity: number;
  rating: number;
  reviewCount: number;
  shortDesc: string;
  description: string;
  images: string[];
  variants: Variant[];
  features: string[];
  ingredients: string;
  storage: string;
  nutrition: Record<string, string>;
  reviews: Review[];
}

interface CartItem {
  productId: string;
  name: string;
  weight: string;
  price: number;
  mrp: number;
  qty: number;
  img: string;
}

interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrder: number;
  expiry: string;
  active: boolean;
}

interface Order {
  id: string;
  date: string;
  customerName: string;
  mobile: string;
  email: string;
  address: {
    house: string;
    street: string;
    landmark: string;
    city: string;
    state: string;
    pin: string;
    type: string;
  };
  items: CartItem[];
  subtotal: number;
  productDiscount: number;
  couponCode: string;
  couponDiscount: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  estimatedDelivery: string;
}

const CATEGORIES = [
  { id: 'Chuda / Flattened Rice', label: 'Chuda / Flattened Rice', tagline: 'Aromatic Sonachur Special Poha', img: '/images/katarni_chuda.jpg' },
  { id: 'Sonachur Chura', label: 'Sonachur Chura', tagline: 'Delicate ivory heirloom flattened rice', img: '/images/sonachur.jpg' },
  { id: 'Fry Chuda', label: 'Fry Chuda', tagline: 'Crisp roasted Bihar tea-time snacks', img: '/images/fry_chuda.jpg' },
  { id: 'Premium Rice', label: 'Premium Rice', tagline: 'Aged Katarni & Govindbhog grains', img: '/images/premium_rice.jpg' },
  { id: 'Traditional Food Products', label: 'Traditional Food Products', tagline: 'Chana Sattu & Mithila Makhana', img: '/images/traditional_pantry.jpg' },
];

const ORDER_STATUSES = ['Order Placed', 'Order Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
const INDIAN_STATES = ['Bihar', 'Delhi', 'Maharashtra', 'Karnataka', 'Uttar Pradesh', 'West Bengal', 'Jharkhand', 'Gujarat', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Madhya Pradesh', 'Haryana', 'Punjab'];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'pf-sonachur-chura',
    name: 'Royal Sonachur Chura',
    category: 'Sonachur Chura',
    bestseller: true,
    isNew: false,
    popularity: 99,
    rating: 4.9,
    reviewCount: 148,
    shortDesc: 'Signature delicate, snow-white flattened rice from Bihar with natural sweetness and melt-in-mouth softness.',
    description: 'Harvested from traditional Sonachur paddy farms in Bihar, our Royal Sonachur Chura is gently steamed and beaten to thin, feather-light flakes ideal for Dahi-Chura breakfasts and festive platters.',
    images: ['/images/file_000000007bdc82118a52dcd5eb501a5e.png', '/images/file_000000005ed4820a96b53848cefecb1d.png', '/images/file_000000007bdc82118a52dcd5eb501a5e.png'],
    variants: [
      { weight: '250g', mrp: 115, price: 195, stock: 64 },
      { weight: '500g', mrp: 220, price: 279, stock: 85 },
      { weight: '1kg', mrp: 420, price: 469, stock: 42 },
    ],
    features: ['Single-origin Bihar Sonachur paddy', 'Zero polishing or chemical whitener', 'Triple-cleaned moisture-lock pouch', 'Ideal for Dahi-Chura & poha'],
    ingredients: '100% Natural Sonachur Flattened Rice.',
    storage: 'Store in a cool, dry airtight container away from moisture.',
    nutrition: { Energy: '356 kcal', Protein: '6.8 g', Carbs: '78.4 g', Fiber: '2.4 g', Fat: '1.1 g', Iron: '2.9 mg' },
    reviews: [{ id: 'r1', author: 'Ananya Sinha', city: 'Patna', rating: 5, date: '2026-10-18', text: 'Cleanest pack of Bihar Sonachur Chura with unmistakable natural aroma.' }],
  },
  {
    id: 'pf-katarni-chuda',
    name: 'Katarni Chuda',
    category: 'Chuda / Flattened Rice',
    bestseller: true,
    isNew: false,
    popularity: 96,
    rating: 4.8,
    reviewCount: 112,
    shortDesc: 'Aromatic Katarni flattened rice celebrated for its sweet floral fragrance and uniform fine flakes.',
    description: 'Crafted from select aromatic Katarni paddy grown in the Rohtas belt of Bihar. Every flake carries the signature scent of Katarni grain.',
    images: ['/images/file_000000007bdc82118a52dcd5eb501a5e.png', '/images/file_000000007bdc82118a52dcd5eb501a5e.png', '/images/file_000000007bdc82118a52dcd5eb501a5e.png'],
    variants: [
      { weight: '250g', mrp: 125, price: 105, stock: 50 },
      { weight: '500g', mrp: 240, price: 195, stock: 70 },
      { weight: '1kg', mrp: 460, price: 375, stock: 30 },
    ],
    features: ['Authentic Bhagalpur Katarni paddy', 'Rich natural floral aroma', 'Zero artificial essence', 'Resealable freshness pouch'],
    ingredients: '100% Aromatic Katarni Flattened Rice.',
    storage: 'Keep resealed in a dry pantry.',
    nutrition: { Energy: '352 kcal', Protein: '7.1 g', Carbs: '77.6 g', Fiber: '2.6 g', Fat: '1.2 g', Iron: '3.1 mg' },
    reviews: [{ id: 'r2', author: 'Meera Jha', city: 'Noida', rating: 5, date: '2026-10-29', text: 'The aroma fills the kitchen the moment you open the pack.' }],
  },
  {
    id: 'pf-classic-fry-chuda',
    name: 'Bihari Masala Fry Chuda',
    category: 'Fry Chuda',
    bestseller: true,
    isNew: false,
    popularity: 94,
    rating: 4.9,
    reviewCount: 95,
    shortDesc: 'Crisp slow-roasted flattened rice tossed with roasted peanuts, curry leaves, black salt, and mild spices.',
    description: 'Prepared in small hygienic batches using cold-pressed groundnut oil, crispy peanuts, fresh curry leaves, and homestead spices.',
    images: ['/images/file_000000007bdc82118a52dcd5eb501a5e.png', '/images/file_000000007bdc82118a52dcd5eb501a5e.png'],
    variants: [
      { weight: '250g', mrp: 140, price: 115, stock: 90 },
      { weight: '500g', mrp: 265, price: 215, stock: 48 },
      { weight: '1kg', mrp: 510, price: 410, stock: 18 },
    ],
    features: ['Small-batch slow roasted crunch', 'Whole roasted peanuts & curry leaves', 'Zero palm oil or MSG', 'Ready-to-eat tea-time snack'],
    ingredients: 'Flattened Rice (68%), Roasted Peanuts (16%), Cold-Pressed Groundnut Oil, Curry Leaves, Black Salt, Mild Spices.',
    storage: 'Keep tightly sealed after serving.',
    nutrition: { Energy: '442 kcal', Protein: '10.2 g', Carbs: '62.5 g', Fiber: '4.1 g', Fat: '16.4 g' },
    reviews: [],
  },
  {
    id: 'pf-katarni-rice',
    name: 'Aged Katarni Aromatic Rice',
    category: 'Premium Rice',
    bestseller: true,
    isNew: false,
    popularity: 91,
    rating: 4.8,
    reviewCount: 84,
    shortDesc: '12-month naturally aged slender aromatic Bihar rice that cooks fluffy, fragrant, and non-sticky.',
    description: 'Aged for a full year to enhance grain elongation and natural sweetness. Ideal for daily dal-chawal, festive pulao, and kheer.',
    images: ['/images/file_000000007bdc82118a52dcd5eb501a5e.png', '/file_000000007bdc82118a52dcd5eb501a5e.png'],
    variants: [
      { weight: '500g', mrp: 160, price: 135, stock: 55 },
      { weight: '1kg', mrp: 310, price: 259, stock: 74 },
      { weight: '2kg', mrp: 590, price: 489, stock: 26 },
    ],
    features: ['12-month naturally aged heirloom grain', 'Fluffy non-sticky separation', 'Unpolished nutrient retention', 'Ideal for kheer & daily meals'],
    ingredients: '100% Aged Katarni Aromatic Rice.',
    storage: 'Store in a dry, cool container.',
    nutrition: { Energy: '348 kcal', Protein: '7.4 g', Carbs: '77.9 g', Fiber: '1.8 g', Fat: '0.8 g' },
    reviews: [],
  },
  {
    id: 'pf-chana-sattu',
    name: 'Stone-Ground Roasted Chana Sattu',
    category: 'Traditional Food Products',
    bestseller: true,
    isNew: true,
    popularity: 90,
    rating: 4.9,
    reviewCount: 73,
    shortDesc: 'High-protein traditional Bihar roasted Bengal gram flour stone-ground slowly for rich nutty flavor.',
    description: 'Sand-roasted desi chana slowly stone-ground to retain fiber, natural plant protein, and toasted aroma for sattu sharbat and litti.',
    images: ['/images/file_000000007bdc82118a52dcd5eb501a5e.png', '/images/file_000000007bdc82118a52dcd5eb501a5e.png'],
    variants: [
      { weight: '250g', mrp: 110, price: 89, stock: 60 },
      { weight: '500g', mrp: 205, price: 169, stock: 92 },
      { weight: '1kg', mrp: 390, price: 319, stock: 34 },
    ],
    features: ['21g natural plant protein per 100g', 'Slow chakki stone-milled', '100% pure roasted desi chana', 'No besan or fillers'],
    ingredients: '100% Roasted Desi Bengal Gram (Chana).',
    storage: 'Store in an airtight jar in a cool place.',
    nutrition: { Energy: '382 kcal', Protein: '21.4 g', Carbs: '61.2 g', Fiber: '11.5 g', Fat: '5.8 g' },
    reviews: [],
  },
  {
    id: 'pf-mithila-makhana',
    name: 'Handpicked Mithila Phool Makhana',
    category: 'Traditional Food Products',
    bestseller: false,
    isNew: true,
    popularity: 88,
    rating: 4.8,
    reviewCount: 61,
    shortDesc: 'Jumbo 5-Suta+ snow-white fox nuts harvested from Mithila ponds — crisp, light, and guilt-free.',
    description: 'Sourced directly from farming collectives in Darbhanga and Madhubani, hand-sorted for bold white crisp pops.',
    images: ['/images/file_000000007bdc82118a52dcd5eb501a5e.png', '/images/file_000000007bdc82118a52dcd5eb501a5e.png'],
    variants: [
      { weight: '250g', mrp: 340, price: 279, stock: 45 },
      { weight: '500g', mrp: 650, price: 529, stock: 22 },
      { weight: '1kg', mrp: 1260, price: 999, stock: 6 },
    ],
    features: ['Premium 5-Suta+ Mithila grade', 'Naturally gluten-free superfood', 'Hand-sorted uniform pops', 'Direct North Bihar sourcing'],
    ingredients: '100% Natural Lotus Seeds (Phool Makhana).',
    storage: 'Keep airtight; dry-roast 3 minutes if humid.',
    nutrition: { Energy: '347 kcal', Protein: '9.7 g', Carbs: '76.9 g', Fiber: '14.5 g', Fat: '0.1 g' },
    reviews: [],
  },
];

const INITIAL_COUPONS: Coupon[] = [
  { id: 'c1', code: 'PRAVA10', type: 'percentage', value: 10, minOrder: 299, expiry: '2027-03-31', active: true },
  { id: 'c2', code: 'BIHAR50', type: 'fixed', value: 50, minOrder: 499, expiry: '2027-03-31', active: true },
];

    const INITIAL_ORDERS: Order[] = [];
 
function formatINR(n: number) {
  return '₹' + Math.round(n || 0).toLocaleString('en-IN');
}

export default function PravaStorefront() {
  const [route, setRoute] = useState<'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'confirmation' | 'track' | 'account' | 'admin' | 'story' | 'quality' | 'contact'>('home');
  useEffect(() => {
    const validRoutes = ['home', 'shop', 'product', 'cart', 'checkout', 'confirmation', 'track', 'account', 'admin', 'story', 'quality', 'contact'] as const;
    const h = window.location.hash.replace('#', '');
    if ((validRoutes as readonly string[]).includes(h)) {
      setRoute(h as typeof route);
    }
    try {
      const savedProd = sessionStorage.getItem('prava_active_product');
      if (savedProd) setActiveProductId(savedProd);
    } catch {}
  }, []);

  useEffect(() => {
    if (!window.location.hash.includes('access_token')) {
      window.history.replaceState(null, '', route === 'home' ? window.location.pathname : `#${route}`);
    }
  }, [route]);

  useEffect(() => {
    try {
      sessionStorage.setItem('prava_active_product', activeProductId);
    } catch {}
  }, [activeProductId]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [showLaunchPopup, setShowLaunchPopup] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState('');
  
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  const [selectedWeights, setSelectedWeights] = useState<Record<string, number>>({});
  const [activeProductId, setActiveProductId] = useState<string>(INITIAL_PRODUCTS[0].id);
  const [pdpQty, setPdpQty] = useState(1); 
  const [pdpImgIdx, setPdpImgIdx] = useState(0);
  useEffect(() => { setPdpImgIdx(0); }, [activeProductId]);

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');

  const [checkout, setCheckout] = useState({
    name: '', mobile: '', email: '', house: '', street: '', landmark: '', city: '', state: 'Bihar', pin: '', type: 'Home', paymentMethod: 'cod',});
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [trackId, setTrackId] = useState('');
const [trackMobile, setTrackMobile] = useState('');
const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);

  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminLoginErr, setAdminLoginErr] = useState('');
  const [adminLoggingIn, setAdminLoggingIn] = useState(false);
  const [adminTab, setAdminTab] = useState<'overview' | 'products' | 'orders' | 'coupons'>('overview');
  const [newProd, setNewProd] = useState({ name: '', category: 'Sonachur Chura', shortDesc: '', mrp: 220, price: 179, stock: 40 });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('prava_farms_next_cart');
      if (saved) setCart(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('prava_farms_next_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      const savedOrders = localStorage.getItem('prava_farms_next_orders');
      if (savedOrders) {
        const parsed: Order[] = JSON.parse(savedOrders);
        setOrders(parsed);
        if (parsed.length > 0) {
          setTrackedOrder(parsed[0]);
          setTrackId(parsed[0].id);
          setTrackMobile(parsed[0].mobile);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('prava_farms_next_orders', JSON.stringify(orders));
    } catch {}
  }, [orders]);
  
  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function getVariant(p: Product) {
    const idx = selectedWeights[p.id] ?? (p.variants.length > 1 ? 1 : 0);
    return p.variants[idx] || p.variants[0];
  }

  function addToCart(p: Product, qty = 1, goCheckout = false) {
    const v = getVariant(p);
    if (v.stock <= 0) return notify('Out of stock');
    setCart(prev => {
      const idx = prev.findIndex(c => c.productId === p.id && c.weight === v.weight);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: Math.min(v.stock, copy[idx].qty + qty) };
        return copy;
      }
      return [...prev, { productId: p.id, name: p.name, weight: v.weight, price: v.price, mrp: v.mrp, qty, img: p.images[0] }];
    });
    if (goCheckout) {
      setRoute('checkout');
    } else {
      notify(`Added ${p.name} (${v.weight}) to cart`);
    }
  }

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const mrpTotal = cart.reduce((s, i) => s + i.mrp * i.qty, 0);
    const itemCount = cart.reduce((s, i) => s + i.qty, 0);
    const productDiscount = Math.max(0, mrpTotal - subtotal);
    const coupon = coupons.find(c => c.code.toUpperCase() === appliedCoupon.toUpperCase() && c.active);
    let couponDiscount = 0;
    if (coupon && subtotal >= coupon.minOrder) {
      couponDiscount = coupon.type === 'percentage' ? Math.round((subtotal * coupon.value) / 100) : Math.min(subtotal, coupon.value);
    }
    const afterCoupon = Math.max(0, subtotal - couponDiscount);
    const shipping = subtotal === 0 ? 0 : afterCoupon >= 499 ? 0 : 49;
    return { subtotal, productDiscount, couponDiscount, shipping, total: afterCoupon + shipping, itemCount };
  }, [cart, coupons, appliedCoupon]);

  const filteredProducts = useMemo(() => {
    const list = products.filter(p => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q) && !p.shortDesc.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.variants[0].price - b.variants[0].price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.variants[0].price - a.variants[0].price);
    return [...list].sort((a, b) => b.popularity - a.popularity);
  }, [products, categoryFilter, searchQuery, sortBy]);

  function finalizeOrder(orderId: string, methodLabel: string, paymentStatus: string) {
    const newOrder: Order = {
      id: orderId,
      date: new Date().toISOString().slice(0, 10),
      customerName: checkout.name,
      mobile: checkout.mobile,
      email: checkout.email,
      address: {
        house: checkout.house, street: checkout.street, landmark: checkout.landmark,
        city: checkout.city, state: checkout.state, pin: checkout.pin, type: checkout.type,
      },
      items: cart,
      subtotal: totals.subtotal,
      productDiscount: totals.productDiscount,
      couponCode: appliedCoupon,
      couponDiscount: totals.couponDiscount,
      shipping: totals.shipping,
      total: totals.total,
      paymentMethod: methodLabel,
      paymentStatus,
      status: 'Order Confirmed',
      estimatedDelivery: '3–5 Business Days',
    };
    setOrders(prev => [newOrder, ...prev]);
    setLastOrder(newOrder);
    setTrackedOrder(newOrder);
    setTrackId(orderId);
    setTrackMobile(checkout.mobile);
    setCart([]);
    setAppliedCoupon('');
    fetch('/api/orders/notify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(newOrder),
}).catch(() => {});
    setRoute('confirmation');
    notify(`Order ${orderId} confirmed!`);
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setPayError('');

    if (checkout.paymentMethod === 'cod') {
      const orderId = `PF-2026-${1045 + orders.length}`;
      finalizeOrder(orderId, 'Cash on Delivery', 'Pending (COD)');
      return;
    }

    setPaying(true);
    try {
      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountPaise: Math.round(totals.total * 100),
          customer: { name: checkout.name, email: checkout.email, mobile: checkout.mobile },
          address: {
            house: checkout.house, street: checkout.street, landmark: checkout.landmark,
            city: checkout.city, state: checkout.state, pin: checkout.pin, type: checkout.type,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not initialize Razorpay order');

      const win = window as unknown as {
        Razorpay?: new (opts: Record<string, unknown>) => {
          open: () => void;
          on: (ev: string, cb: (r: { error?: { description?: string } }) => void) => void;
        };
      };
      if (!win.Razorpay) throw new Error('Razorpay checkout script is still loading. Please try again.');

      const rzp = new win.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Prava Farms',
        description: 'Prava Farms Order',
        order_id: data.razorpayOrderId,
        prefill: { name: checkout.name, email: checkout.email, contact: checkout.mobile },
        theme: { color: '#1B4332' },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const vRes = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          const vData = await vRes.json();
          if (vRes.ok && vData.verified) {
            finalizeOrder(vData.orderNumber || data.razorpayOrderId, 'Razorpay (UPI / Card)', 'Verified (Paid)');
          } else {
            setPayError(vData.error || 'Payment verification failed. Please contact support if amount was deducted.');
          }
          setPaying(false);
        },
        modal: { ondismiss: () => setPaying(false) },
      });

      rzp.on('payment.failed', (resp) => {
        setPayError(resp.error?.description || 'Payment failed. Please try again or choose Cash on Delivery.');
        setPaying(false);
      });
      rzp.open();
    } catch (err: unknown) {
      setPayError(err instanceof Error ? err.message : 'Unable to start payment.');
      setPaying(false);
    }
  }

  const activeProduct = products.find(p => p.id === activeProductId) || products[0];

  return (
    <div className="min-h-screen flex flex-col">
     {/* Announcement Bar (Smooth Moving Ticker) */}
      <div className="bg-forest-800 text-cream text-xs sm:text-sm py-2 overflow-hidden">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap font-medium">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-gold-400" /> Free delivery on orders above ₹499
              </span>
              <span className="text-forest-300">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="w-3.5 h-3.5 text-gold-400" /> Farm-Fresh Bihar Harvest Quality Promise
              </span>
              <span className="text-forest-300">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-gold-400" /> Use <strong className="text-gold-400">PRAVA10</strong> for 10% off your first order
              </span>
              <span className="text-forest-300">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          <button type="button" onClick={() => setRoute('home')} className="flex items-center gap-2.5 text-left">
            <svg className="w-9 h-9 shrink-0" viewBox="0 0 48 48" fill="none">
              <rect width="48" height="48" rx="12" fill="#1B4332" />
              <path d="M24 37V14" stroke="#E5B44B" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M24 31C17.5 30.5 13.5 26 14 20.5C19.5 20.5 23.5 24.5 24 31Z" fill="#559E76" />
              <path d="M24 27C30.5 26.5 34.5 22 34 16.5C28.5 16.5 24.5 20.5 24 27Z" fill="#8ABEA0" />
              <path d="M24 19C20.5 16.5 19.5 12.5 22 9.5C25 11.5 25.5 15.5 24 19Z" fill="#E5B44B" />
            </svg>
            <div>
              <div className="font-display text-xl font-bold text-forest-1000 leading-none">Prava Farms</div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-forest-500 font-semibold mt-0.5"> WOW IN TASTE </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-stone-700">
            {([['home', 'Home'], ['shop', 'Shop All'], ['story', 'Our Story'], ['quality', 'Quality Promise'], ['track', 'Track Order'], ['contact', 'Contact Us']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setRoute(id)} className={`hover:text-forest-700 transition ${route === id ? 'text-forest-700 font-semibold' : ''}`}>{label}</button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setRoute('shop')} aria-label="Search" className="p-2 rounded-full text-stone-700 hover:bg-forest-50"><Search className="w-5 h-5" /></button>
            <button type="button" onClick={() => setRoute('account')} aria-label="Account" className="p-2 rounded-full text-stone-700 hover:bg-forest-50"><User className="w-5 h-5" /></button>
            <button type="button" onClick={() => setRoute('cart')} aria-label="Cart" className="p-2 rounded-full text-stone-700 hover:bg-forest-50 relative">
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-forest-700 text-white text-[11px] font-bold flex items-center justify-center">{totals.itemCount}</span>
            </button>
            <button type="button" onClick={() => setRoute('admin')} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-forest-200 bg-forest-50 text-forest-800 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Admin
            </button>
            <button type="button" onClick={() => setMobileMenu(!mobileMenu)} className="lg:hidden p-2 rounded-full text-stone-700 hover:bg-forest-50">
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1">
            {([['home', 'Home'], ['shop', 'Shop All'], ['story', 'Our Story'], ['quality', 'Quality Promise'], ['track', 'Track Order'], ['contact', 'Contact Us'], ['admin', 'Admin Dashboard']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => { setRoute(id); setMobileMenu(false); }} className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium hover:bg-forest-50">{label}</button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {route === 'home' && (
          <div>
            {/* Hero */}
            <section className="bg-gradient-to-br from-forest-800 via-forest-700 to-forest-900 text-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-gold-400 text-xs font-semibold uppercase">
                    <Sprout className="w-3.5 h-3.5" /> Authentic Bihar Taste
                  </div>
                  <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight">Bringing the Taste of Tradition to Your Home</h1>
                  <p className="text-forest-100 text-base sm:text-lg leading-relaxed">
                    Discover authentic, carefully selected food products from Prava Farms — single-origin Sonachur Chura, aromatic Katarni flattened rice, roasted fry chuda, and heirloom grains.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button type="button" onClick={() => setRoute('shop')} className="px-7 py-3.5 rounded-full bg-gold-500 hover:bg-gold-400 text-forest-900 font-bold text-sm inline-flex items-center gap-2">
                      Shop Now <ArrowRight className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => setRoute('story')} className="px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm">
                      Explore Our Products
                    </button>
                  </div>
                </div>
                <div className="lg:col-span-6">
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/15 bg-cream">
                    <img src="/images/hero.jpg" alt="Prava Farms traditional Bihar food products" className="w-full h-auto object-cover aspect-[16/10]" />
                    <div className="absolute bottom-4 left-4 bg-white/95 text-stone-900 rounded-2xl px-4 py-3 shadow-lg flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center"><Award className="w-5 h-5" /></div>
                      <div>
                        <div className="text-xs font-bold text-forest-800">Direct from Kaimur Hills </div>
                        <div className="text-[11px] text-stone-500">Sasaram · Rohtas · Kaimur · Patna</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

   

                       {/* Bestsellers */}
            <section className="bg-white border-y border-stone-200 py-14">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="font-display text-3xl font-bold text-stone-900 mb-8">Bestselling Products</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.filter(p => p.bestseller).map(p => {
                    const v = getVariant(p);
                    const vIdx = selectedWeights[p.id] ?? (p.variants.length > 1 ? 1 : 0);
                    return (
                      <div key={p.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs flex flex-col">
                        <img src={p.images[0]} alt={p.name} onClick={() => { setActiveProductId(p.id); setRoute('product'); }} className="w-full aspect-[4/3] object-contain bg-cream p-2 cursor-pointer" />
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-forest-600 font-semibold">{p.category}</span>
                            <span className="inline-flex items-center gap-1 font-semibold"><Star className="w-3.5 h-3.5 fill-gold-500 text-gold-500" /> {p.rating}</span>
                          </div>
                          <h3 onClick={() => { setActiveProductId(p.id); setRoute('product'); }} className="font-display text-lg font-bold text-stone-900 mt-1 cursor-pointer hover:text-forest-700">{p.name}</h3>
                          <p className="text-xs text-stone-600 mt-1 flex-1">{p.shortDesc}</p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {p.variants.map((vr, i) => (
                              <button key={vr.weight} type="button" onClick={() => setSelectedWeights(prev => ({ ...prev, [p.id]: i }))} className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${i === vIdx ? 'border-forest-700 bg-forest-50 text-forest-800' : 'border-stone-200 text-stone-600'}`}>
                                {vr.weight}
                              </button>
                            ))}
                          </div>
                          <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-lg font-bold text-forest-800">{formatINR(v.price)}</span>
                            <span className="text-xs line-through text-stone-400">{formatINR(v.mrp)}</span>
                          </div>
                          <div className="mt-4 grid grid-cols-2 gap-2">
                            <button type="button" onClick={() => addToCart(p, 1, false)} className="py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-semibold">Add to Cart</button>
                            <button type="button" onClick={() => addToCart(p, 1, true)} className="py-2.5 rounded-xl border border-forest-700 text-forest-800 hover:bg-forest-50 text-xs font-semibold">Buy Now</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}
        {route === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Shop All Products</h1>
            <div className="flex flex-wrap gap-3 mb-6">
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search Chura, Rice, Sattu..." className="px-4 py-2 rounded-xl border border-stone-300 bg-white text-sm flex-1 min-w-[200px]" />
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm">
                <option value="All">All Categories</option>
                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm">
                <option value="popular">Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(p => {
                const v = getVariant(p);
                const vIdx = selectedWeights[p.id] ?? (p.variants.length > 1 ? 1 : 0);
                return (
                  <div key={p.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden flex flex-col">
                    <img src={p.images[0]} alt={p.name} onClick={() => { setActiveProductId(p.id); setRoute('product'); }} className="w-full aspect-[4/3] object-contain bg-cream p-2 cursor-pointer" />
                    <div className="p-5 flex-1 flex flex-col">
                      <span className="text-xs font-semibold text-forest-600">{p.category}</span>
                      <h3 onClick={() => { setActiveProductId(p.id); setRoute('product'); }} className="font-display text-lg font-bold text-stone-900 mt-1 cursor-pointer">{p.name}</h3>
                      <p className="text-xs text-stone-600 mt-1 flex-1">{p.shortDesc}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {p.variants.map((vr, i) => (
                          <button key={vr.weight} type="button" onClick={() => setSelectedWeights(prev => ({ ...prev, [p.id]: i }))} className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${i === vIdx ? 'border-forest-700 bg-forest-50 text-forest-800' : 'border-stone-200 text-stone-600'}`}>{vr.weight}</button>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div><span className="font-bold text-forest-800 text-lg">{formatINR(v.price)}</span> <span className="text-xs line-through text-stone-400">{formatINR(v.mrp)}</span></div>
                        <button type="button" onClick={() => { setActiveProductId(p.id); setRoute('product'); }} className="text-xs font-semibold text-forest-700 inline-flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Details</button>
                      </div>
                      <button type="button" onClick={() => addToCart(p, 1, false)} className="mt-4 w-full py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-sm font-semibold">Add to Cart</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {route === 'product' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <button type="button" onClick={() => setRoute('shop')} className="text-sm font-semibold text-forest-700 mb-6">← Back to Shop</button>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
             <div className="space-y-3">
                <div className="relative rounded-3xl overflow-hidden border border-stone-200 bg-cream">
                  <img
                    src={activeProduct.images[pdpImgIdx] || activeProduct.images[0]}
                    alt={activeProduct.name}
                    className="w-full aspect-[4/3] object-contain p-4"
                  />
                  {activeProduct.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setPdpImgIdx((pdpImgIdx - 1 + activeProduct.images.length) % activeProduct.images.length)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow text-forest-800 text-xl font-bold flex items-center justify-center"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        onClick={() => setPdpImgIdx((pdpImgIdx + 1) % activeProduct.images.length)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow text-forest-800 text-xl font-bold flex items-center justify-center"
                      >
                        ›
                      </button>
                    </>
                  )}
                </div>
                {activeProduct.images.length > 1 && (
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {activeProduct.images.map((img, i) => (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        onClick={() => setPdpImgIdx(i)}
                        className={`w-20 h-16 rounded-xl overflow-hidden border-2 bg-cream p-1 shrink-0 transition ${i === pdpImgIdx ? 'border-forest-700' : 'border-stone-200 opacity-70 hover:opacity-100'}`}
                      >
                        <img src={img} alt={`${activeProduct.name} ${i + 1}`} className="w-full h-full object-contain" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase text-forest-600">{activeProduct.category}</span>
                <h1 className="font-display text-3xl font-bold text-stone-900">{activeProduct.name}</h1>
                <p className="text-sm text-stone-600 leading-relaxed">{activeProduct.description}</p>
                <div className="flex flex-wrap gap-2">
                  {activeProduct.variants.map((vr, i) => {
                    const sel = (selectedWeights[activeProduct.id] ?? 1) === i;
                    return (
                      <button key={vr.weight} type="button" onClick={() => setSelectedWeights(prev => ({ ...prev, [activeProduct.id]: i }))} className={`px-4 py-2 rounded-xl border text-sm font-semibold ${sel ? 'bg-forest-700 text-white border-forest-700' : 'bg-white border-stone-300'}`}>
                        {vr.weight} · {formatINR(vr.price)}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <div className="inline-flex items-center border border-stone-300 rounded-xl bg-white">
                    <button type="button" onClick={() => setPdpQty(Math.max(1, pdpQty - 1))} className="px-3 py-2 font-bold">−</button>
                    <span className="px-3 font-bold text-sm">{pdpQty}</span>
                    <button type="button" onClick={() => setPdpQty(pdpQty + 1)} className="px-3 py-2 font-bold">+</button>
                  </div>
                  <button type="button" onClick={() => addToCart(activeProduct, pdpQty, false)} className="flex-1 py-3 rounded-xl bg-forest-700 text-white font-semibold text-sm">Add to Cart</button>
                  <button type="button" onClick={() => addToCart(activeProduct, pdpQty, true)} className="px-5 py-3 rounded-xl bg-gold-500 text-forest-900 font-bold text-sm">Buy Now</button>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-stone-200 text-sm space-y-2">
                  <div><strong>Ingredients:</strong> {activeProduct.ingredients}</div>
                  <div><strong>Storage:</strong> {activeProduct.storage}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {route === 'cart' && (
          <div className="max-w-5xl mx-auto px-4 py-10">
            <h1 className="font-display text-3xl font-bold text-stone-900 mb-6">Shopping Cart</h1>
            {cart.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-stone-200">
                <p className="text-stone-600">Your cart is empty.</p>
                <button type="button" onClick={() => setRoute('shop')} className="mt-4 px-6 py-2.5 rounded-full bg-forest-700 text-white text-sm font-semibold">Shop Products</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-3">
                  {cart.map((item, idx) => (
                    <div key={`${item.productId}-${item.weight}`} className="bg-white rounded-2xl p-4 border border-stone-200 flex items-center gap-4">
                      <img src={item.img} alt={item.name} className="w-20 h-16 rounded-xl object-contain bg-cream p-1" />
                      <div className="flex-1">
                        <div className="font-bold text-stone-900">{item.name}</div>
                        <div className="text-xs text-stone-500">{item.weight} · {formatINR(item.price)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setCart(prev => prev.map((c, i) => i === idx ? { ...c, qty: Math.max(1, c.qty - 1) } : c))} className="w-7 h-7 rounded bg-cream font-bold">−</button>
                        <span className="text-sm font-bold">{item.qty}</span>
                        <button type="button" onClick={() => setCart(prev => prev.map((c, i) => i === idx ? { ...c, qty: c.qty + 1 } : c))} className="w-7 h-7 rounded bg-cream font-bold">+</button>
                        <button type="button" onClick={() => setCart(prev => prev.filter((_, i) => i !== idx))} className="p-2 text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-stone-200 space-y-4 h-fit">
                  <h2 className="font-display text-xl font-bold">Summary</h2>
                  <div className="flex gap-2">
                    <input value={couponInput} onChange={e => setCouponInput(e.target.value)} placeholder="PRAVA10" className="flex-1 px-3 py-2 rounded-xl border border-stone-300 text-sm uppercase" />
                    <button type="button" onClick={() => { setAppliedCoupon(couponInput.trim().toUpperCase()); notify('Coupon updated'); }} className="px-4 py-2 rounded-xl bg-forest-700 text-white text-xs font-bold">Apply</button>
                  </div>
                  <div className="space-y-1.5 text-sm border-t pt-3">
                    <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(totals.subtotal)}</span></div>
                    {totals.couponDiscount > 0 && <div className="flex justify-between text-forest-700"><span>Coupon</span><span>−{formatINR(totals.couponDiscount)}</span></div>}
                    <div className="flex justify-between"><span>Shipping</span><span>{totals.shipping === 0 ? 'FREE' : formatINR(totals.shipping)}</span></div>
                    <div className="flex justify-between font-bold text-base border-t pt-2"><span>Total</span><span>{formatINR(totals.total)}</span></div>
                  </div>
                  <button type="button" onClick={() => setRoute('checkout')} className="w-full py-3 rounded-xl bg-forest-700 text-white font-bold text-sm">Proceed to Checkout</button>
                </div>
              </div>
            )}
          </div>
        )}

        {route === 'checkout' && (
          <form onSubmit={placeOrder} className="max-w-4xl mx-auto px-4 py-10 space-y-6">
            <h1 className="font-display text-3xl font-bold text-stone-900">Checkout & Payment</h1>
            <div className="bg-white rounded-2xl p-6 border border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder="Full Name" value={checkout.name} onChange={e => setCheckout({ ...checkout, name: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm sm:col-span-2" />
              <input required pattern="[6-9][0-9]{9}" maxLength={10} placeholder="10-digit Mobile" value={checkout.mobile} onChange={e => setCheckout({ ...checkout, mobile: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
              <input required type="email" placeholder="Email Address" value={checkout.email} onChange={e => setCheckout({ ...checkout, email: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
              <input required placeholder="House / Flat No." value={checkout.house} onChange={e => setCheckout({ ...checkout, house: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
              <input required placeholder="Street / Locality" value={checkout.street} onChange={e => setCheckout({ ...checkout, street: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
              <input required placeholder="City" value={checkout.city} onChange={e => setCheckout({ ...checkout, city: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
              <select value={checkout.state} onChange={e => setCheckout({ ...checkout, state: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm">
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <input required pattern="[1-9][0-9]{5}" maxLength={6} placeholder="6-digit PIN Code" value={checkout.pin} onChange={e => setCheckout({ ...checkout, pin: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
              <select value={checkout.paymentMethod} onChange={e => setCheckout({ ...checkout, paymentMethod: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm">
                <option value="cod">Cash on Delivery (COD)</option>
                <option value="razorpay">UPI / GPay / PhonePe / Card (Razorpay)</option>
              </select>
            </div>
            {payError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                {payError}
              </div>
            )}
            <button
              type="submit"
              disabled={paying}
              className="w-full py-3.5 rounded-xl bg-forest-700 hover:bg-forest-800 disabled:opacity-50 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {paying
                ? 'Opening Razorpay...'
                : checkout.paymentMethod === 'cod'
                  ? `Confirm COD Order · ${formatINR(totals.total)}`
                  : `Pay ${formatINR(totals.total)} with Razorpay`}
            </button>
            <button type="submit" className="w-full py-3.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" /> Confirm Order · {formatINR(totals.total)}
            </button>
          </form>
        )}

        {route === 'confirmation' && lastOrder && (
          <div className="max-w-2xl mx-auto px-4 py-14 text-center">
            <div className="bg-white rounded-3xl p-8 border border-stone-200 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-forest-700 mx-auto" />
              <h1 className="font-display text-3xl font-bold">Thank You for Shopping with Prava Farms!</h1>
              <p className="text-sm text-stone-600">Order <strong>{lastOrder.id}</strong> ({formatINR(lastOrder.total)}) is confirmed.</p>
              <div className="flex justify-center gap-3 pt-2">
                <button type="button" onClick={() => setRoute('track')} className="px-6 py-2.5 rounded-full bg-forest-700 text-white text-sm font-semibold">Track My Order</button>
                <button type="button" onClick={() => setRoute('shop')} className="px-6 py-2.5 rounded-full border border-forest-700 text-forest-800 text-sm font-semibold">Continue Shopping</button>
              </div>
            </div>
          </div>
        )}

        {route === 'track' && (
          <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
            <h1 className="font-display text-3xl font-bold text-center">Track Your Order</h1>
            <div className="bg-white rounded-2xl p-5 border border-stone-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input value={trackId} onChange={e => setTrackId(e.target.value)} placeholder="Order ID" className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
              <input value={trackMobile} onChange={e => setTrackMobile(e.target.value)} placeholder="Mobile Number" className="px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
              <button type="button" onClick={() => setTrackedOrder(orders.find(o => o.id.toUpperCase() === trackId.toUpperCase() && o.mobile === trackMobile) || null)} className="py-2.5 rounded-xl bg-forest-700 text-white font-bold text-sm">Track</button>
            </div>
               {trackedOrder && trackedOrder.status !== 'Delivered' && (             
                <div className="bg-white rounded-2xl p-6 border border-stone-200 space-y-5">
                <div className="flex justify-between items-center">
                  <div className="font-display text-xl font-bold text-forest-800">{trackedOrder.id}</div>
                  <span className="px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-bold">{trackedOrder.status}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  {ORDER_STATUSES.map((st, idx) => {
                    const active = ORDER_STATUSES.indexOf(trackedOrder.status) >= idx;
                    return (
                      <div key={st} className={`p-3 rounded-xl text-center text-xs font-semibold border ${active ? 'bg-forest-50 border-forest-300 text-forest-900' : 'bg-stone-50 border-stone-200 text-stone-400'}`}>
                        {st}
                      </div>
                    );
                  })}
                </div>
                {/* Live Delivery Map */}
                <div className="pt-2 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="text-stone-700">
                      <span className="font-semibold text-forest-800">Dispatched from:</span> Patna, Bihar →{' '}
                      <span className="font-semibold text-stone-900">
                        {trackedOrder.address.city}, {trackedOrder.address.state} ({trackedOrder.address.pin})
                      </span>
                    </div>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent('Patna, Bihar, India')}&destination=${encodeURIComponent(`${trackedOrder.address.street}, ${trackedOrder.address.city}, ${trackedOrder.address.state} ${trackedOrder.address.pin}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-forest-700 hover:underline inline-flex items-center gap-1"
                    >
                      <MapPin className="w-3.5 h-3.5" /> View Route in Google Maps
                    </a>
                  </div>
                  <div className="rounded-2xl overflow-hidden border border-stone-200 h-64 sm:h-72 bg-cream">
                    <iframe
                      title="Order Delivery Location Map"
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(`${trackedOrder.address.street}, ${trackedOrder.address.city}, ${trackedOrder.address.state} ${trackedOrder.address.pin}`)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {route === 'admin' && (
          <div className="max-w-6xl mx-auto px-4 py-10">
            {!adminAuthed ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setAdminLoginErr('');
                  setAdminLoggingIn(true);
                  try {
                    const res = await fetch('/api/admin/login', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email: adminEmailInput, password: adminPasswordInput }),
                    });
                    const data = await res.json();
                    if (res.ok && data.ok) {
                      setAdminAuthed(true);
                      setAdminPasswordInput('');
                      notify('Signed in to Prava Farms Admin');
                    } else {
                      setAdminLoginErr(data.error || 'Invalid credentials');
                    }
                  } catch {
                    setAdminLoginErr('Unable to verify login. Please try again.');
                  } finally {
                    setAdminLoggingIn(false);
                  }
                }}
                className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-4"
              >
                <div className="text-center">
                  <h1 className="font-display text-2xl font-bold text-stone-900">Prava Farms Admin Login</h1>
                  <p className="text-xs text-stone-500 mt-1">Authorized store administrators only</p>
                </div>
                {adminLoginErr && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                    {adminLoginErr}
                  </div>
                )}
                <input
                  type="email"
                  required
                  value={adminEmailInput}
                  onChange={(e) => setAdminEmailInput(e.target.value)}
                  placeholder="Admin Email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm outline-none focus:border-forest-700"
                />
                <input
                  type="password"
                  required
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder="Admin Password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm outline-none focus:border-forest-700"
                />
                <button
                  type="submit"
                  disabled={adminLoggingIn}
                  className="w-full py-3 rounded-xl bg-forest-800 hover:bg-forest-900 disabled:opacity-50 text-white font-bold text-sm transition"
                >
                  {adminLoggingIn ? 'Verifying...' : 'Sign In to Admin Dashboard'}
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
                  <div className="flex gap-2">
                    {([['overview', 'Overview', BarChart3], ['products', 'Products', Package], ['orders', 'Orders', Users], ['coupons', 'Coupons', Ticket]] as const).map(([id, label, Icon]) => (
                      <button key={id} type="button" onClick={() => setAdminTab(id)} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold ${adminTab === id ? 'bg-forest-700 text-white' : 'bg-white border border-stone-200'}`}>
                        <Icon className="w-3.5 h-3.5" /> {label}
                      </button>
                    ))}
                  </div>
                </div>
                {adminTab === 'overview' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl p-5 border border-stone-200"><div className="text-xs text-stone-500">Total Sales</div><div className="text-2xl font-bold text-forest-800 mt-1">{formatINR(orders.reduce((s, o) => s + o.total, 0))}</div></div>
                    <div className="bg-white rounded-2xl p-5 border border-stone-200"><div className="text-xs text-stone-500">Total Orders</div><div className="text-2xl font-bold mt-1">{orders.length}</div></div>
                    <div className="bg-white rounded-2xl p-5 border border-stone-200"><div className="text-xs text-stone-500">Catalog Products</div><div className="text-2xl font-bold mt-1">{products.length}</div></div>
                  </div>
                )}
                {adminTab === 'products' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <form onSubmit={e => {
                      e.preventDefault();
                      setProducts(prev => [{
                        id: 'pf-' + Date.now(), name: newProd.name, category: newProd.category, bestseller: true, isNew: true, popularity: 85, rating: 4.9, reviewCount: 1,
                        shortDesc: newProd.shortDesc, description: newProd.shortDesc, images: ['/images/sonachur.jpg'],
                        variants: [{ weight: '500g', mrp: newProd.mrp, price: newProd.price, stock: newProd.stock }],
                        features: ['Authentic Bihar harvest'], ingredients: '100% Natural', storage: 'Store airtight', nutrition: {}, reviews: []
                      }, ...prev]);
                      setNewProd({ name: '', category: 'Sonachur Chura', shortDesc: '', mrp: 220, price: 179, stock: 40 });
                      notify('Product added!');
                    }} className="lg:col-span-5 bg-white rounded-2xl p-5 border border-stone-200 space-y-3 h-fit">
                      <h2 className="font-bold">Add Product</h2>
                      <input required placeholder="Product Name" value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm" />
                      <input required placeholder="Short Description" value={newProd.shortDesc} onChange={e => setNewProd({ ...newProd, shortDesc: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm" />
                      <div className="grid grid-cols-3 gap-2">
                        <input type="number" value={newProd.mrp} onChange={e => setNewProd({ ...newProd, mrp: Number(e.target.value) })} className="px-2 py-2 rounded-xl border border-stone-300 text-sm" />
                        <input type="number" value={newProd.price} onChange={e => setNewProd({ ...newProd, price: Number(e.target.value) })} className="px-2 py-2 rounded-xl border border-stone-300 text-sm" />
                        <input type="number" value={newProd.stock} onChange={e => setNewProd({ ...newProd, stock: Number(e.target.value) })} className="px-2 py-2 rounded-xl border border-stone-300 text-sm" />
                      </div>
                      <button type="submit" className="w-full py-2.5 rounded-xl bg-forest-700 text-white text-sm font-bold">Add to Store</button>
                    </form>
                    <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-stone-200 space-y-2.5">
                      {products.map(p => (
                        <div key={p.id} className="p-3 rounded-xl border border-stone-200 flex items-center justify-between">
                          <div><div className="font-semibold text-sm">{p.name}</div><div className="text-xs text-stone-500">{p.category}</div></div>
                          <button type="button" onClick={() => setProducts(prev => prev.filter(x => x.id !== p.id))} className="text-xs font-semibold text-red-600">Delete</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {adminTab === 'orders' && (
                  <div className="bg-white rounded-2xl p-5 border border-stone-200 space-y-3">
                    {orders.map(o => (
                      <div key={o.id} className="p-3.5 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-3">
                        <div><div className="font-bold text-forest-800">{o.id} · {formatINR(o.total)}</div><div className="text-xs text-stone-500">{o.customerName} ({o.mobile})</div></div>
                        <select value={o.status} onChange={e => setOrders(prev => prev.map(x => x.id === o.id ? { ...x, status: e.target.value } : x))} className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold">
                          {ORDER_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                )}
                {adminTab === 'coupons' && (
                  <div className="bg-white rounded-2xl p-5 border border-stone-200 space-y-2.5">
                    {coupons.map(c => (
                      <div key={c.id} className="p-3 rounded-xl border border-stone-200 flex justify-between items-center text-sm">
                        <span><strong>{c.code}</strong> — {c.type === 'percentage' ? `${c.value}% off` : `${formatINR(c.value)} off`}</span>
                        <button type="button" onClick={() => setCoupons(prev => prev.map(x => x.id === c.id ? { ...x, active: !x.active } : x))} className="text-xs font-semibold text-forest-700">{c.active ? 'Active' : 'Paused'}</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

       {route === 'account' && (
          <CustomerAccount
            orders={orders}
            onTrack={(id) => { setTrackId(id); setTrackedOrder(orders.find(o => o.id === id) || null); setRoute('track'); }}
            onCheckout={() => setRoute('checkout')}
          />
        )}
        {(route === 'story' || route === 'quality' || route === 'contact') && (
          <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="bg-white rounded-3xl p-8 border border-stone-200 space-y-4">
              <h1 className="font-display text-3xl font-bold text-stone-900">
                {route === 'story' ? 'Rooted in Tradition, Delivered with Care' : route === 'quality' ? 'Our Quality Promise' : route === 'contact' ? 'Contact Prava Farms' : 'Customer Account'}
              </h1>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                {route === 'contact'
                  ? 'Reach our Patna care team at care@pravafarms.in or +91 612 400 8820 (Boring Road, Patna, Bihar 800001).'
                  : 'Prava Farms partners directly with Bihar farming families to bring single-origin Sonachur Chura, aromatic Katarni flattened rice, roasted fry chuda, and heirloom grains hygienically to modern Indian kitchens.'}
              </p>
              <button type="button" onClick={() => setRoute('shop')} className="px-6 py-2.5 rounded-full bg-forest-700 text-white text-sm font-semibold">Explore Products</button>
            </div>
          </div>
        )}
      </main>



      {/* Footer */}
      <footer className="bg-forest-900 text-stone-300 mt-14 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <div className="font-display text-xl font-bold text-white">Prava Farms</div>
            <p className="mt-2 text-stone-400">Authentic traditional Bihar food products delivered fresh across India.</p>
          </div>
          <div className="space-y-1.5">
            <div className="font-semibold text-white">Contact</div>
            <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gold-400" /> Sasaram, Rohtas, Bihar 821115</div>
            <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-gold-400" /> +91 787 053 1002</div>
            <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-gold-400" /> pravafarms.gmail.com</div>
          </div>
          <div className="text-xs text-stone-400 md:text-right flex flex-col justify-end">
            <p>© 2026 Prava Farms Agro Foods Pvt. Ltd. All rights reserved.</p>
          </div>
        </div>
      </footer>
{showLaunchPopup && route === 'home' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-cream rounded-3xl max-w-md w-full p-7 sm:p-8 border-2 border-forest-700/20 shadow-2xl text-center space-y-4">
            <button
              type="button"
              onClick={() => setShowLaunchPopup(false)}
              aria-label="Close popup"
              className="absolute top-4 right-4 p-1.5 rounded-full text-stone-500 hover:bg-stone-200/70 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-forest-800 text-gold-400 text-xs font-bold uppercase tracking-widest">
              <Sprout className="w-3.5 h-3.5" /> Coming Soon
            </div>

            <h2 className="font-display text-3xl font-bold text-forest-900 leading-tight">
              Prava Farms is Launching Soon!
            </h2>

            <p className="text-sm text-stone-600 leading-relaxed">
              We’re preparing fresh Bihar harvests of authentic <strong>Sonachur Chura</strong>, <strong>Katarni Rice</strong>, and traditional staples. Leave your email for early access and <strong>10% OFF</strong> on launch day.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNotifyEmail('');
                setShowLaunchPopup(false);
                notify('You are on the Prava Farms launch list! Use code PRAVA10.');
              }}
              className="space-y-2.5 pt-1"
            >
              <input
                type="email"
                required
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm outline-none focus:border-forest-700"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-bold text-sm transition"
              >
                Notify Me at Launch
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowLaunchPopup(false)}
              className="text-xs font-semibold text-stone-500 hover:text-forest-700 underline"
            >
              Continue to Store Preview →
            </button>
          </div>
        </div>
      )}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-forest-800 text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium">{toast}</div>
      )}
    </div>
  );
}
