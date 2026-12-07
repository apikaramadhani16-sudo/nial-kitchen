import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export const CartPage = () => {
  const { cart, loading, updateQuantity, removeItem, clearCart, totalPrice, totalQuantity } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const items = cart.items || [];

  // Selective Checkout State: array of selected cart item IDs
  const [selectedItemIds, setSelectedItemIds] = React.useState([]);

  // Auto-select all items on initial load or when items change
  React.useEffect(() => {
    if (items.length > 0) {
      setSelectedItemIds(items.map((i) => i.id));
    } else {
      setSelectedItemIds([]);
    }
  }, [items.length]);

  const toggleSelectItem = (id) => {
    if (selectedItemIds.includes(id)) {
      setSelectedItemIds(selectedItemIds.filter((itemId) => itemId !== id));
    } else {
      setSelectedItemIds([...selectedItemIds, id]);
    }
  };

  const isAllSelected = items.length > 0 && selectedItemIds.length === items.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedItemIds([]);
    } else {
      setSelectedItemIds(items.map((i) => i.id));
    }
  };

  // Calculate selected subtotal & quantity
  const selectedItems = items.filter((item) => selectedItemIds.includes(item.id));
  const selectedSubtotal = selectedItems.reduce((sum, item) => sum + (item.subtotal || item.unit_price * item.quantity), 0);
  const selectedQuantity = selectedItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleProceedToCheckout = () => {
    if (selectedItemIds.length === 0) {
      return;
    }
    navigate('/checkout', { state: { selectedItemIds } });
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-peach-100 shadow-xl space-y-4">
          <ShoppingBag className="w-16 h-16 text-peach-300 mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-darkbrown">Masuk ke Akun Anda</h2>
          <p className="text-sm text-darkbrown-400">
            Silakan masuk untuk melihat keranjang belanja Anda yang tersimpan di sistem.
          </p>
          <div className="pt-4 flex gap-3 justify-center">
            <Link
              to="/login"
              className="px-6 py-3 rounded-full bg-darkbrown text-cream font-bold text-sm shadow hover:bg-darkbrown-600 transition"
            >
              Masuk Akun
            </Link>
            <Link
              to="/register"
              className="px-6 py-3 rounded-full bg-cream-100 text-darkbrown font-bold text-sm border border-peach-200 hover:bg-peach-100 transition"
            >
              Daftar Baru
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-cream-50/60 min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 mb-8 border-b border-peach-100 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-sage-dark uppercase tracking-wider mb-1">
              <ShoppingBag className="w-4 h-4" />
              Keranjang Belanja
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-darkbrown">
              Pesanan Pie Buah Anda
            </h1>
          </div>
          <Link
            to="/#pesan"
            className="inline-flex items-center gap-2 text-sm font-semibold text-darkbrown hover:text-peach-dark transition self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            Tambah Kombinasi Pie Lain
          </Link>
        </div>

        {items.length === 0 ? (
          /* Empty Cart State */
          <div className="bg-white rounded-3xl p-12 text-center border border-peach-100 shadow-card max-w-xl mx-auto space-y-4">
            <div className="w-20 h-20 rounded-full bg-cream-100 text-peach-300 flex items-center justify-center mx-auto mb-2">
              <ShoppingBag className="w-10 h-10 text-peach-400" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-darkbrown">Keranjang Anda Masih Kosong</h3>
            <p className="text-sm text-darkbrown-400 max-w-md mx-auto leading-relaxed">
              Anda belum menambahkan pie buah ke dalam keranjang belanja. Pilih pie buah renyah dengan topping buah favorit Anda sekarang!
            </p>
            <div className="pt-4">
              <Link
                to="/#pesan"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-darkbrown text-cream font-bold text-sm shadow-md hover:bg-darkbrown-600 transition"
              >
                Pilih Pie Buah Sekarang
                <ArrowRight className="w-4 h-4 text-peach-300" />
              </Link>
            </div>
          </div>
        ) : (
          /* Cart Content Table & Summary */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Items Column */}
            <div className="lg:col-span-8 space-y-4">
              
              {/* Select All Controls Header */}
              <div className="bg-white rounded-2xl px-6 py-3.5 border border-peach-100 shadow-xs flex items-center justify-between">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded text-darkbrown focus:ring-peach-300 cursor-pointer accent-[#56351F]"
                  />
                  <span className="text-xs font-bold text-darkbrown">
                    Pilih Semua ({items.length} Item)
                  </span>
                </label>
                <span className="text-xs text-darkbrown-400">
                  {selectedItemIds.length} item dipilih
                </span>
              </div>

              {/* Items Card List */}
              <div className="bg-white rounded-3xl border border-peach-100 shadow-soft overflow-hidden divide-y divide-peach-50">
                {items.map((item) => {
                  const isChecked = selectedItemIds.includes(item.id);
                  return (
                    <div key={item.id} className={`p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-5 items-start sm:items-center justify-between transition ${isChecked ? 'bg-white' : 'bg-cream-50/40 opacity-75'}`}>
                      
                      {/* Checkbox & Item Image & Description */}
                      <div className="flex items-start gap-3 sm:gap-3.5 flex-1 min-w-0 w-full sm:w-auto">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectItem(item.id)}
                          className="w-4 h-4 mt-2 rounded text-darkbrown focus:ring-peach-300 cursor-pointer accent-[#56351F]"
                          title="Pilih item untuk checkout"
                        />

                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-cream-100 p-1.5 sm:p-2 shrink-0 border border-peach-100 flex items-center justify-center">
                          <img
                            src="/images/piebuah2.jpeg"
                            alt={item.product_name}
                            className="w-full h-full object-contain rounded-xl"
                          />
                        </div>

                        <div className="space-y-1 min-w-0 flex-1">
                          <h4 className="font-serif font-bold text-base sm:text-lg text-darkbrown break-words">
                            {item.product_name}
                          </h4>
                          <div className="text-xs text-darkbrown-300">
                            Harga Satuan:{' '}
                            <span className="font-semibold text-darkbrown">
                              Rp{item.unit_price.toLocaleString('id-ID')}
                            </span>
                          </div>

                          {/* Selected 3 Toppings Pills */}
                          <div className="pt-1.5 flex flex-wrap gap-1.5 items-center">
                            <span className="text-[11px] font-medium text-darkbrown-300 mr-1">Topping:</span>
                            {item.toppings?.map((topping) => (
                              <span
                                key={topping.id}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-peach-100 text-darkbrown text-[11px] font-semibold border border-peach-200"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-peach-500" />
                                {topping.name.replace('Potongan Buah ', '')}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Quantity Modifier & Subtotal */}
                      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-peach-50">
                        
                        {/* Counter */}
                        <div className="flex items-center gap-2 p-1.5 bg-cream-50 rounded-xl border border-peach-200">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-7 h-7 rounded-lg bg-white text-darkbrown flex items-center justify-center hover:bg-peach-100 disabled:opacity-40 transition shadow-xs text-xs font-bold"
                            title="Kurangi"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-bold text-sm text-darkbrown">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-7 rounded-lg bg-white text-darkbrown flex items-center justify-center hover:bg-peach-100 transition shadow-xs text-xs font-bold"
                            title="Tambah"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Subtotal */}
                        <div className="text-right min-w-[90px]">
                          <span className="text-[10px] text-darkbrown-300 uppercase block">Subtotal</span>
                          <span className="font-serif font-bold text-lg text-darkbrown">
                            Rp{item.subtotal.toLocaleString('id-ID')}
                          </span>
                        </div>

                        {/* Delete */}
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                          title="Hapus pie buah ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                      </div>

                    </div>
                  );
                })}
              </div>

              {/* Action row under items */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 px-2 text-xs">
                <button
                  onClick={clearCart}
                  className="text-red-500 hover:underline flex items-center gap-1 font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Kosongkan Seluruh Keranjang
                </button>
                <span className="text-darkbrown-300">
                  Total {totalQuantity} pcs pie buah ({selectedQuantity} pcs dipilih)
                </span>
              </div>

            </div>

            {/* Right Summary Column */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-6">
              <h3 className="font-serif font-bold text-xl text-darkbrown pb-4 border-b border-peach-100">
                Ringkasan Belanja
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-darkbrown-400">
                  <span>Item Dipilih</span>
                  <span className="font-semibold text-darkbrown">{selectedQuantity} pcs ({selectedItemIds.length} jenis)</span>
                </div>
                <div className="flex justify-between text-darkbrown-400">
                  <span>Subtotal Pesanan</span>
                  <span className="font-semibold text-darkbrown">Rp{selectedSubtotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-darkbrown-400">
                  <span>Ongkos Kirim</span>
                  <span className="text-xs font-semibold text-sage-dark bg-sage-50 px-2 py-0.5 rounded-full">
                    Dihitung di checkout
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-peach-100 flex justify-between items-baseline">
                <div>
                  <span className="text-xs text-darkbrown-300 uppercase font-bold block">Total Sementara</span>
                  <span className="text-[11px] text-darkbrown-400">Item terpilih</span>
                </div>
                <span className="font-serif font-black text-2xl text-darkbrown">
                  Rp{selectedSubtotal.toLocaleString('id-ID')}
                </span>
              </div>

              <button
                onClick={handleProceedToCheckout}
                disabled={selectedItemIds.length === 0}
                className="w-full py-4 rounded-full bg-darkbrown text-cream font-bold text-sm shadow-md hover:bg-darkbrown-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 group"
              >
                {selectedItemIds.length === 0 ? 'Pilih Item untuk Checkout' : `Checkout (${selectedItemIds.length} Item)`}
                <ArrowRight className="w-4 h-4 text-peach-300 group-hover:translate-x-1 transition" />
              </button>

              <div className="pt-2 text-[11px] text-darkbrown-400 space-y-1.5 border-t border-peach-50">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-sage-dark shrink-0" />
                  <span>Harga dijamin valid dan dihitung langsung oleh sistem backend.</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
