import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import Swal from 'sweetalert2';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [cart, setCart] = useState({
    items: [],
    total_items: 0,
    total_quantity: 0,
    total_price: 0,
  });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!isAuthenticated) {
      setCart({ items: [], total_items: 0, total_quantity: 0, total_price: 0 });
      return;
    }

    try {
      setLoading(true);
      const res = await api.get('/cart');
      if (res.data.success) {
        setCart(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [isAuthenticated, user?.id]);

  const addToCart = async (
    productId,
    quantity,
    toppingIds,
    { showSuccessAlert = true } = {},
  ) => {
    if (!isAuthenticated) {
      Swal.fire({
        icon: 'warning',
        title: 'Silakan Masuk Terlebih Dahulu',
        text: 'Anda harus masuk atau mendaftar akun untuk menambahkan produk ke keranjang belanja.',
        confirmButtonText: 'Masuk Sekarang',
        confirmButtonColor: '#56351F',
        showCancelButton: true,
        cancelButtonText: 'Nanti Saja',
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = '/login';
        }
      });
      return false;
    }

    if (!toppingIds || toppingIds.length < 1 || toppingIds.length > 3) {
      Swal.fire({
        icon: 'warning',
        title: 'Pilihan Topping Belum Tepat',
        text: 'Pilih minimal 1 dan maksimal 3 varian buah untuk topping pie.',
        confirmButtonColor: '#56351F',
      });
      return false;
    }

    try {
      setLoading(true);
      const res = await api.post('/cart/items', {
        product_id: productId,
        quantity,
        topping_ids: toppingIds,
      });

      if (res.data.success) {
        await fetchCart();
        if (showSuccessAlert) {
          Swal.fire({
            icon: 'success',
            title: 'Berhasil Masuk Keranjang!',
            text: `${quantity} pcs Pie Buah pilihan Anda telah ditambahkan ke keranjang.`,
            timer: 2000,
            showConfirmButton: false,
          });
        }
        return true;
      }
      
    } catch (err) {
      const message = err.response?.data?.message || 'Gagal menambahkan produk ke keranjang.';
      Swal.fire({
        icon: 'error',
        title: 'Gagal',
        text: message,
        confirmButtonColor: '#56351F',
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      const res = await api.put(`/cart/items/${itemId}`, { quantity: newQuantity });
      if (res.data.success) {
        await fetchCart();
      }
    } catch (err) {
      console.error('Failed to update cart quantity:', err);
    }
  };

  const removeItem = async (itemId) => {
    const result = await Swal.fire({
      title: 'Hapus Item?',
      text: 'Apakah Anda yakin ingin menghapus pie buah ini dari keranjang belanja?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#56351F',
      cancelButtonColor: '#A8B99A',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    });

    if (!result.isConfirmed) return;

    try {
      const res = await api.delete(`/cart/items/${itemId}`);
      if (res.data.success) {
        await fetchCart();
        Swal.fire({
          icon: 'success',
          title: 'Dihapus',
          text: 'Item berhasil dihapus dari keranjang.',
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menghapus',
        text: 'Terjadi kesalahan saat menghapus item.',
        confirmButtonColor: '#56351F',
      });
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart');
      await fetchCart();
    } catch (err) {
      console.error('Failed to clear cart:', err);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        itemCount: cart.total_items,
        totalQuantity: cart.total_quantity,
        totalPrice: cart.total_price,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
