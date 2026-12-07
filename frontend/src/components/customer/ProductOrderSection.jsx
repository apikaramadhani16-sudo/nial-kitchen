import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import {
  ShoppingBag,
  Plus,
  Minus,
  Check,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import Swal from "sweetalert2";

export const ProductOrderSection = ({ product, toppings }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedToppings, setSelectedToppings] = useState([]);
  const { addToCart, loading } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const unitPrice = product?.price || 3000;
  const totalPrice = unitPrice * quantity;
  const toppingChoices =
    toppings?.length > 0
      ? toppings
      : [
          {
            id: 1,
            name: "Potongan Buah Anggur",
            slug: "anggur",
            image: "/images/anggur.png",
            taste_notes: "Manis segar",
          },
          {
            id: 2,
            name: "Potongan Buah Kiwi",
            slug: "kiwi",
            image: "/images/kiwi.jpg",
            taste_notes: "Manis asam",
          },
          {
            id: 3,
            name: "Potongan Buah Nanas",
            slug: "nanas",
            image: "/images/nanas.jpg",
            taste_notes: "Segar eksotis",
          },
          {
            id: 4,
            name: "Potongan Buah Strawberry",
            slug: "strawberry",
            image: "/images/strawberry.jpg",
            taste_notes: "Manis aromatik",
          },
        ];

  // Toggle topping selection with a maximum of 3 choices
  const toggleTopping = (toppingId) => {
    if (selectedToppings.includes(toppingId)) {
      // Allow unselecting
      setSelectedToppings(selectedToppings.filter((id) => id !== toppingId));
    } else {
      if (selectedToppings.length >= 3) {
        Swal.fire({
          icon: "info",
          title: "Maksimal 3 Topping",
          text: "Anda telah memilih 3 topping buah. Untuk memilih topping lain, silakan batalkan pilihan salah satu topping terlebih dahulu.",
          confirmButtonColor: "#56351F",
          confirmButtonText: "Mengerti",
        });
        return;
      }
      setSelectedToppings([...selectedToppings, toppingId]);
    }
  };

  const handleAddToCart = async () => {
    if (selectedToppings.length < 1) {
      Swal.fire({
        icon: "warning",
        title: "Pilih Topping",
        text: "Setiap pesanan pie buah wajib memilih minimal 1 dari 4 pilihan topping buah.",
        confirmButtonColor: "#56351F",
      });
      return;
    }

    await addToCart(product.id, quantity, selectedToppings);
  };

  const handleOrderNow = async () => {
    if (!isAuthenticated) {
      Swal.fire({
        icon: "warning",
        title: "Masuk Terlebih Dahulu",
        text: "Silakan masuk atau daftar akun untuk melakukan pemesanan langsung.",
        confirmButtonColor: "#56351F",
        confirmButtonText: "Masuk Sekarang",
        showCancelButton: true,
        cancelButtonText: "Batal",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/login");
        }
      });
      return;
    }

    if (selectedToppings.length < 1) {
      Swal.fire({
        icon: "warning",
        title: "Pilih Topping",
        text: "Setiap pesanan pie buah wajib memilih minimal 1 dari 4 pilihan topping buah.",
        confirmButtonColor: "#56351F",
      });
      return;
    }

    navigate("/checkout", {
      state: {
        directItem: {
          product_id: product.id,
          product_name: product.name || "Pie Buah NIAL KITCHEN",
          product_image: product.image,
          quantity,
          unit_price: unitPrice,
          subtotal: totalPrice,
          topping_ids: selectedToppings,
          toppings: toppingChoices
            .filter((topping) => selectedToppings.includes(topping.id))
            .map((topping) => ({ id: topping.id, name: topping.name })),
        },
      },
    });
  };

  return (
    <section
      id="pesan"
      className="py-20 bg-gradient-to-b from-white via-cream-50 to-white relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-darkbrown tracking-tight">
            Pesan Pie Buah NIAL KITCHEN Sekarang
          </h2>
          <p className="text-base sm:text-lg text-darkbrown-400 leading-relaxed">
            Pilih jumlah pie dan kombinasikan maksimal 3 topping buah favorit
            Anda. Nikmati kemudahan memesan camilan lezat secara langsung dari
            dapur kami.
          </p>
        </div>

        {/* Master Order Card */}
        <div className="bg-white rounded-3xl border border-peach-100 shadow-2xl overflow-hidden max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            {/* Left Column: Product Visual & Highlights */}
            <div className="lg:col-span-5 bg-gradient-to-br from-cream-100/90 via-peach-50/50 to-white p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-peach-100">
              <div className="space-y-4">
                <h3 className="font-serif text-3xl font-extrabold text-darkbrown leading-tight">
                  {product?.name || "Pie Buah NIAL KITCHEN"}
                </h3>
                <p className="text-sm text-darkbrown-400 leading-relaxed">
                  {product?.description ||
                    "Pie buah buatan rumahan renyah dan gurih dengan vla lembut serta potongan buah segar pilihan."}
                </p>
              </div>

              {/* Product Big Photo */}
              <div className="my-8 relative">
                <div className="w-full h-64 rounded-2xl bg-white p-4 shadow-soft border border-peach-100 flex items-center justify-center">
                  <img
                    src="/images/piebuah2.jpeg"
                    alt="Pie Buah Renyah Segar"
                    className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="absolute -bottom-3 right-4 bg-darkbrown text-cream px-3.5 py-1.5 rounded-full text-xs font-bold shadow-md">
                  Rp{unitPrice.toLocaleString("id-ID")} / pcs
                </div>
              </div>

              {/* Features bullets */}
              <div className="space-y-2 pt-2 text-xs text-darkbrown-400 border-t border-peach-100/60">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0" />
                  <span>Kulit pie selalu renyah saat dikirim.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0" />
                  <span>Vla creamy dari susu asli tanpa pemanis buatan.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0" />
                  <span>Maksimal pemesanan H-1 untuk menjaga kesegaran.</span>
                </div>
              </div>
            </div>

            {/* Right Column: Customization & Actions */}
            <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between space-y-8">
              {/* Step 1: Input Quantity */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold text-darkbrown flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-peach-300 text-darkbrown text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                    Tentukan Jumlah Pie Buah
                  </label>
                </div>

                <div className="flex items-center gap-4 p-2 bg-cream-50 rounded-2xl border border-peach-100 max-w-xs">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="w-10 h-10 rounded-xl bg-white text-darkbrown border border-peach-200 flex items-center justify-center hover:bg-peach-100 disabled:opacity-40 transition shadow-sm"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (!isNaN(val) && val >= 1) setQuantity(val);
                    }}
                    className="flex-1 text-center font-serif font-black text-2xl text-darkbrown bg-transparent focus:outline-none"
                  />

                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-xl bg-white text-darkbrown border border-peach-200 flex items-center justify-center hover:bg-peach-100 transition shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Step 2: Choose up to 3 toppings */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-darkbrown flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-peach-300 text-darkbrown text-xs font-bold flex items-center justify-center">
                      2
                    </span>
                    Pilih Topping Buah
                  </label>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      selectedToppings.length === 3
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-peach-100 text-peach-dark"
                    }`}
                  >
                    {selectedToppings.length} / 3 Terpilih
                  </span>
                </div>
                <p className="text-xs text-darkbrown-300 mb-4">
                  Pilih 1 sampai 3 varian untuk setiap pie. Topping tidak
                  menambah jumlah pie; jumlah pie diatur pada bagian sebelumnya.
                  Setelah memilih 3 buah, pilihan lainnya otomatis terkunci.
                </p>

                {/* Toppings Grid Interactive Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {toppingChoices.map((topping) => {
                    const isSelected = selectedToppings.includes(topping.id);
                    const isDisabled =
                      !isSelected && selectedToppings.length >= 3;

                    return (
                      <button
                        key={topping.id}
                        type="button"
                        onClick={() => toggleTopping(topping.id)}
                        disabled={isDisabled}
                        aria-pressed={isSelected}
                        className={`relative min-h-[68px] px-3 py-2.5 rounded-xl border text-left transition-all duration-200 flex items-center gap-2.5 ${
                          isSelected
                            ? "bg-peach-100/90 border-peach-400 shadow-sm ring-2 ring-peach-300"
                            : isDisabled
                              ? "bg-gray-50 border-gray-200 opacity-40 cursor-not-allowed"
                              : "bg-white border-peach-100 hover:border-peach-300 hover:bg-cream-50"
                        }`}
                      >
                        {/* Fruit Thumbnail */}
                        <div className="w-11 h-11 rounded-lg bg-cream-100/70 p-1 overflow-hidden flex items-center justify-center shrink-0 border border-peach-100">
                          <img
                            src={
                              topping.image ||
                              `/images/topping-${topping.slug}.svg`
                            }
                            alt={topping.name}
                            className="w-full h-full object-contain rounded-lg"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = `/images/topping-${topping.slug}.svg`;
                            }}
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-darkbrown truncate">
                            {topping.name.replace("Potongan Buah ", "")}
                          </div>
                        </div>

                        {/* Checkbox circle indicator */}
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition ${
                            isSelected
                              ? "bg-darkbrown border-darkbrown text-white"
                              : "border-peach-200 bg-white text-transparent"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Total Price & Actions */}
              <div className="pt-6 border-t border-peach-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-darkbrown-300 block">
                      Total Perhitungan Harga
                    </span>
                    <span className="text-xs text-darkbrown-400">
                      {quantity} pcs × Rp{unitPrice.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="font-serif font-black text-3xl text-darkbrown">
                    Rp{totalPrice.toLocaleString("id-ID")}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    onClick={handleAddToCart}
                    disabled={loading || selectedToppings.length < 1}
                    className="w-full py-4 px-6 rounded-full bg-cream-200 border border-peach-300 text-darkbrown font-bold text-sm hover:bg-peach-200 disabled:opacity-50 transition flex items-center justify-center gap-2 shadow-sm"
                  >
                    <ShoppingBag className="w-4 h-4" />+ Tambahkan ke Keranjang
                  </button>

                  <button
                    onClick={handleOrderNow}
                    disabled={loading || selectedToppings.length < 1}
                    className="w-full py-4 px-6 rounded-full bg-darkbrown text-cream font-bold text-sm hover:bg-darkbrown-600 disabled:opacity-50 transition flex items-center justify-center gap-2 shadow-card"
                  >
                    Pesan Sekarang
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-[11px] text-darkbrown-300 text-center italic">
                  * Ingin memesan kombinasi topping buah lainnya? Anda dapat
                  menambahkan kombinasi baru sebagai item terpisah di keranjang
                  belanja.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
