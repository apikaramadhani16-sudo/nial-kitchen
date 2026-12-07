import React from "react";
import { Cookie, Droplets, Apple } from "lucide-react";

export const AboutSection = () => {
  return (
    <section id="tentang" className="py-20 bg-cream-50/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-darkbrown tracking-tight">
            Kenali Kelezatan Pie Buah NIAL KITCHEN
          </h2>
          <p className="text-base sm:text-lg text-darkbrown-400 leading-relaxed">
            Pie buah NIAL KITCHEN merupakan camilan buatan rumahan yang
            memadukan tekstur kulit pie yang renyah dengan vla lembut dan
            creamy. Setiap pie dilengkapi potongan buah pilihan yang memberikan
            perpaduan rasa manis, segar, dan nikmat. Cocok dinikmati sebagai
            camilan pribadi, hidangan keluarga, maupun sajian untuk berbagai
            acara.
          </p>
        </div>

        {/* 3 Pillars / Keunggulan */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-white rounded-3xl p-8 border border-peach-100 shadow-soft hover:shadow-card hover:-translate-y-1 transition duration-300 relative group overflow-hidden">
            <h3 className="font-serif text-xl font-bold text-darkbrown mb-8">
              Kulit Pie Gurih dan Renyah
            </h3>
            <p className="text-sm text-darkbrown-400 leading-relaxed">
              Dibuat dengan perpaduan bahan pilihan untuk menghasilkan kulit pie
              yang gurih, kokoh, dan renyah saat digigit. Tidak mudah hancur dan
              beraroma mentega yang khas.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-3xl p-8 border border-peach-100 shadow-soft hover:shadow-card hover:-translate-y-1 transition duration-300 relative group overflow-hidden">
            <h3 className="font-serif text-xl font-bold text-darkbrown mb-8">
              Vla Lembut dan Lumer
            </h3>
            <p className="text-sm text-darkbrown-400 leading-relaxed">
              Isian vla memiliki tekstur lembut dan creamy dengan rasa manis
              yang pas sehingga tidak mudah membuat enek. Menggunakan susu
              berkualitas tinggi tanpa pemanis berlebih.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-3xl p-8 border border-peach-100 shadow-soft hover:shadow-card hover:-translate-y-1 transition duration-300 relative group overflow-hidden">
            <h3 className="font-serif text-xl font-bold text-darkbrown mb-8">
              Buah Segar Pilihan
            </h3>
            <p className="text-sm text-darkbrown-400 leading-relaxed">
              Menggunakan potongan buah segar pilihan sebagai topping yang
              memberikan rasa manis alami, sedikit asam menyegarkan, serta
              tampilan warna-warni yang menggugah selera.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
