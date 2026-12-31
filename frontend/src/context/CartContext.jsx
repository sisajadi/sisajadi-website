import { createContext, useContext, useState, useMemo } from 'react';
import {
  MOCK_CART_ITEMS,
  MOCK_SHIPPING_ADDRESS,
  COURIER_OPTIONS,
  MOCK_ORDERS,
} from '../utils/mockData';
import { MOCK_INCOMING_ORDERS } from '../utils/mockSellerData';
import {
  canBuyerCancel,
  canSellerCancel,
  getNextStatus,
} from '../utils/orderStatus';
import { usePersistentState } from '../hooks/usePersistentState';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

// Pembeli contoh untuk pengunjung yang belum masuk (sama dengan akun demo pembeli)
const GUEST_BUYER = { id: 101, name: 'Kinaya Arsara' };

const BASE_ORDERS = [
  ...MOCK_ORDERS.map((order) => ({ ...order, pembeli: GUEST_BUYER })),
  ...MOCK_INCOMING_ORDERS,
];

export function CartProvider({ children }) {
  // Menggunakan data awal dari mockData agar tampilan keranjang & checkout langsung terisi saat pengujian
  const [cartItems, setCartItems] = useState(MOCK_CART_ITEMS);
  const [shippingAddress, setShippingAddress] = useState(MOCK_SHIPPING_ADDRESS);
  const [selectedCourierId, setSelectedCourierId] = useState('local_instant');
  const { user, role } = useAuth();
  const buyer =
    user && role === 'buyer' ? { id: user.id, name: user.name } : GUEST_BUYER;

  // Hanya pesanan baru/berubah yang disimpan, supaya tanggal contoh tetap segar
  const [savedOrders, setSavedOrders] = usePersistentState('demo_orders', {});

  // Semua pesanan (dipakai halaman mitra), terbaru di atas
  const allOrders = useMemo(() => {
    const merged = { ...savedOrders };
    BASE_ORDERS.forEach((order) => {
      merged[order.id] = savedOrders[order.id] || order;
    });
    return Object.values(merged).sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
  }, [savedOrders]);

  // Pesanan milik pembeli yang sedang masuk
  const orders = useMemo(
    () => allOrders.filter((order) => order.pembeli?.id === buyer.id),
    [allOrders, buyer.id],
  );

  // Tambah item ke keranjang dengan validasi min_order dan stok maksimal
  const addToCart = (product) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.material_id === product.material_id && !item.nego,
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        const current = updated[existingIndex];
        const nextQty = Math.min(
          current.qty + (product.qty || 1),
          current.stok,
        );
        updated[existingIndex] = { ...current, qty: nextQty };
        return updated;
      }

      const initialQty = Math.min(
        Math.max(product.min_order || 1, product.qty || 1),
        product.stok,
      );

      return [
        ...prev,
        {
          ...product,
          id: Date.now(),
          qty: initialQty,
        },
      ];
    });
  };

  // Masukkan hasil negosiasi: jumlah dan harga terkunci sesuai kesepakatan
  const addDealToCart = (product) => {
    setCartItems((prev) => [
      ...prev.filter(
        (item) => !(item.nego && item.material_id === product.material_id),
      ),
      {
        ...product,
        id: Date.now(),
        nego: true,
        min_order: product.qty,
        stok: product.qty,
      },
    ]);
  };

  // Ubah kuantitas item dengan batas bawah (min_order) dan batas atas (stok)
  const updateQuantity = (itemId, newQty) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const minQty = item.min_order || 1;
        const clampedQty = Math.max(minQty, Math.min(newQty, item.stok));
        return { ...item, qty: clampedQty };
      }),
    );
  };

  // Hapus satu item dari keranjang
  const removeFromCart = (itemId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  // Kosongkan keranjang setelah checkout berhasil
  const clearCart = () => {
    setCartItems([]);
  };

  // Kelompokkan item berdasarkan toko mitra (sesuai kartu per mitra pada desain)
  const groupedBySeller = useMemo(() => {
    const groups = {};
    cartItems.forEach((item) => {
      if (!groups[item.seller_id]) {
        groups[item.seller_id] = {
          seller_id: item.seller_id,
          seller_name: item.seller_name,
          seller_verified: item.seller_verified,
          seller_city: item.seller_city,
          items: [],
        };
      }
      groups[item.seller_id].items.push(item);
    });
    return Object.values(groups);
  }, [cartItems]);

  // Opsi kurir yang sedang dipilih
  const selectedCourier = useMemo(() => {
    return (
      COURIER_OPTIONS.find((c) => c.id === selectedCourierId) ||
      COURIER_OPTIONS[0]
    );
  }, [selectedCourierId]);

  // Kalkulasi ringkasan harga, ongkir, dan total berat limbah (kg)
  const summary = useMemo(() => {
    const totalItems = cartItems.length;
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.harga * item.qty,
      0,
    );
    const totalWeightKg = cartItems.reduce(
      (sum, item) => sum + (item.berat_per_unit_kg || 1) * item.qty,
      0,
    );
    const shippingCost = totalItems === 0 ? 0 : selectedCourier.ongkir;
    const totalPayment = subtotal + shippingCost;

    return {
      totalItems,
      subtotal,
      totalWeightKg,
      shippingCost,
      totalPayment,
    };
  }, [cartItems, selectedCourier]);

  const saveOrder = (order) =>
    setSavedOrders((prev) => ({ ...prev, [order.id]: order }));

  // Buat pesanan baru dari keranjang (simulasi sebelum integrasi POST /api/v1/orders)
  const createOrder = (paymentMethod = 'QRIS') => {
    if (cartItems.length === 0) return null;

    const now = new Date();
    const deadline = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Batas bayar 24 jam
    const orderId = `ORD-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate(),
    ).padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`;

    const newOrder = {
      id: orderId,
      pembeli: buyer,
      created_at: now.toISOString(),
      status: 'pending_payment',
      metode_pembayaran: paymentMethod,
      batas_bayar: deadline.toISOString(),
      kurir: selectedCourier.nama,
      no_resi: null,
      alamat: shippingAddress,
      items: [...cartItems],
      subtotal: summary.subtotal,
      ongkir: summary.shippingCost,
      total_bayar: summary.totalPayment,
      total_berat_kg: summary.totalWeightKg,
    };

    saveOrder(newOrder);
    clearCart();
    return newOrder;
  };

  // Ubah status satu pesanan (nanti diganti PATCH /api/v1/orders/:id/status)
  const updateOrderStatus = (orderId, status, changes = {}) => {
    const order = allOrders.find((ord) => ord.id === orderId);
    if (order) saveOrder({ ...order, ...changes, status });
  };

  // Simulasi untuk demo tanpa backend: maju satu tahap status
  const advanceOrderStatus = (orderId) => {
    const order = allOrders.find((ord) => ord.id === orderId);
    if (!order) return;
    const status = getNextStatus(order.status);
    updateOrderStatus(orderId, status, {
      no_resi:
        order.no_resi ||
        (status === 'shipped'
          ? `SJ-${order.id.slice(-3)}-${Date.now().toString().slice(-6)}`
          : null),
    });
  };

  // Batalkan pesanan. `by`: 'buyer' | 'seller'
  const cancelOrder = (orderId, by, reason) => {
    const order = allOrders.find((ord) => ord.id === orderId);
    const allowed = by === 'seller' ? canSellerCancel : canBuyerCancel;
    if (!order || !allowed(order)) return;
    updateOrderStatus(orderId, 'cancelled', {
      dibatalkan_oleh: by,
      alasan_batal: reason,
      dibatalkan_pada: new Date().toISOString(),
      sudah_dibayar: order.status !== 'pending_payment',
    });
  };

  // Konfirmasi pesanan diterima oleh pembeli (ubah status ke 'completed')
  const confirmOrderReceived = (orderId) => {
    updateOrderStatus(orderId, 'completed');
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        groupedBySeller,
        shippingAddress,
        setShippingAddress,
        selectedCourierId,
        setSelectedCourierId,
        selectedCourier,
        courierOptions: COURIER_OPTIONS,
        summary,
        orders,
        allOrders,
        addToCart,
        addDealToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        createOrder,
        confirmOrderReceived,
        cancelOrder,
        updateOrderStatus,
        advanceOrderStatus,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart harus digunakan di dalam CartProvider');
  }
  return context;
}
