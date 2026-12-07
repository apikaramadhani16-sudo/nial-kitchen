import React from "react";
import { Info, CheckCircle2 } from "lucide-react";

export const ToppingsSection = () => {
  const toppingsData = [
    {
      id: 1,
      name: "Potongan Buah Anggur",
      fruit: "Anggur Ungu Segar",
      image: "/images/anggur.png",

      description:
        "Rasakan sensasi segar dari potongan buah anggur dengan rasa manis khas yang berpadu sempurna dengan vla lembut dan kulit pie renyah.",
      tag: "Manis & Segar",
      badgeColor: "bg-purple-100 text-purple-800 border-purple-200",
    },
    {
      id: 2,
      name: "Potongan Buah Kiwi",
      fruit: "Kiwi Hijau Tropis",
      image: "/images/kiwi.jpg",

      description:
        "Pilihan kiwi memberikan sentuhan rasa segar dengan perpaduan manis dan sedikit asam yang membuat setiap gigitan pie buah terasa semakin istimewa.",
      tag: "Segar Tropis",
      badgeColor: "bg-lime-100 text-lime-800 border-lime-200",
    },
    {
      id: 3,
      name: "Potongan Buah Nanas",
      fruit: "Nanas Madu Manis",
      image: "/images/nanas.jpg",

      description:
        "Potongan nanas menghadirkan rasa buah yang segar dan manis dengan sentuhan sedikit asam, cocok untuk melengkapi kelembutan vla.",
      tag: "Manis Eksotis",
      badgeColor: "bg-yellow-100 text-yellow-800 border-yellow-200",
    },
    {
      id: 4,
      name: "Potongan Buah Strawberry",
      fruit: "Strawberry Merah Merona",
      image: "/images/strawberry.jpg",

      description:
        "Strawberry memberikan sentuhan rasa manis dan sedikit asam dengan tampilan merah yang cantik. Pembeli dapat memilih strawberry sebagai salah satu topping pengganti.",
      tag: "Favorit Pengganti",
      badgeColor: "bg-rose-100 text-rose-800 border-rose-200",
      isSubstitute: true,
    },
  ];

  return (
    <section id="topping" className="py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-6">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-darkbrown tracking-tight">
            Pilihan Topping Buah Segar
          </h2>
          <p className="text-base sm:text-lg text-darkbrown-400 leading-relaxed">
            Setiap pembelian pie buah NIAL KITCHEN dapat dilengkapi dengan{" "}
            <strong>maksimal 3 pilihan topping</strong> dari 4 jenis buah segar
            di bawah ini. Anda dapat mengkombinasikan buah favorit Anda sesuai
            selera!
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {toppingsData.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-6 border border-peach-100 shadow-soft hover:shadow-card hover:-translate-y-1.5 transition duration-300 flex flex-col justify-between group relative overflow-hidden"
            >
              <div>
                {/* Topping Image Container */}
                <div className="w-full h-48 rounded-2xl overflow-hidden bg-cream-50/70 p-4 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform duration-300">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Subtitle Card identification */}
                <span className="text-[10px] font-bold tracking-widest text-darkbrown-300 uppercase block mb-1">
                  {item.title}
                </span>

                {/* Name */}
                <h3 className="font-serif text-xl font-bold text-darkbrown mb-2">
                  {item.name}
                </h3>

                {/* Description */}
                <p className="text-xs text-darkbrown-400 leading-relaxed mb-4">
                  "{item.description}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
