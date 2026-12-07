import React from "react";
import { ShoppingBag, ArrowRight } from "lucide-react";

export const HeroSection = ({ product, onOrderClick, onLearnClick }) => {
  const price = product?.price || 3000;

  return (
    <section id="beranda" className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24 bg-gradient-to-b from-cream-100/80 via-cream-50 to-white">
      {/* Background Soft Glow Orbs */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-peach-200/40 via-peach-100/30 to-sage-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Text & CTA */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Main Headline */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold text-darkbrown tracking-tight leading-[1.15]">
              Manisnya Buah Segar dalam{" "}
              <span className="text-peach-dark">Setiap Gigitan!</span>
            </h1>

            {/* Promotional Description */}
            <p className="text-base sm:text-lg text-darkbrown-400 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Nikmati kelezatan <strong>Pie Buah NIAL KITCHEN</strong>,
              perpaduan kulit pie yang gurih dan renyah, vla lembut yang lumer,
              serta potongan buah segar pilihan di atasnya. Dibuat secara buatan
              rumahan higienis dengan penuh perhatian untuk menghadirkan camilan
              manis yang segar dan nikmat di setiap kesempatan.
            </p>

            {/* Price Highlight Banner */}
            <div className="inline-flex items-center gap-4 p-3 pr-6 bg-white/90 backdrop-blur rounded-2xl border border-peach-100 shadow-card">
              <div className="w-12 h-12 rounded-xl bg-peach-300 text-darkbrown flex items-center justify-center font-serif font-black text-xl shadow-inner">
                Rp
              </div>
              <div className="text-left">
                <span className="text-xs text-darkbrown-300 block font-medium">
                  Harga Spesial Promo
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="font-serif font-black text-2xl text-darkbrown">
                    Rp{price.toLocaleString("id-ID")}
                  </span>
                  <span className="text-xs font-semibold text-darkbrown-400">
                    / pcs
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onOrderClick}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-darkbrown text-cream font-bold text-base shadow-lg shadow-darkbrown/15 hover:bg-darkbrown-600 hover:scale-[1.02] active:scale-[0.98] transition flex items-center justify-center gap-2 group"
              >
                <ShoppingBag className="w-5 h-5 text-peach-300" />
                Pesan Sekarang
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </button>

              <button
                onClick={onLearnClick}
                className="w-full sm:w-auto px-7 py-4 rounded-full bg-cream-100 border border-peach-200 text-darkbrown font-bold text-base hover:bg-peach-100/60 transition"
              >
                Kenali Produk Kami
              </button>
            </div>
          </div>

          {/* Right Column: Hero Visual Product Image */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="w-full max-w-md lg:max-w-lg flex items-center justify-center">
              <img
                src="/images/2piebuah.png"
                alt="Pie Buah NIAL KITCHEN Renyah dan Segar"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
