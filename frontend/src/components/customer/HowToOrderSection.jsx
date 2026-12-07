import React from "react";
import { ShoppingCart, Calendar, CreditCard, PackageCheck } from "lucide-react";

export const HowToOrderSection = () => {
  const steps = [
    {
      title: "Pilih Jumlah & Topping",
      description:
        "Tentukan jumlah pie buah yang diinginkan dan pilih 3 varian buah segar favorit Anda.",
      icon: ShoppingCart,
    },
    {
      title: "Tentukan Tanggal & Metode",
      description:
        "Pilih tanggal pengiriman/pengambilan (maksimal H-1 WIB). Pilih Diantar ke Rumah atau Ambil Sendiri di toko Malang.",
      icon: Calendar,
    },
    {
      title: "Pilih Metode Pembayaran",
      description:
        "Gunakan Transfer Bank BCA (unggah bukti transfer) atau Bayar Tunai langsung saat pie diterima.",
      icon: CreditCard,
    },
    {
      title: "Lacak Status Pesanan",
      description:
        "Pantau proses pesanan dari persiapan, pemanggangan, hingga siap diambil atau diantar melalui menu Lacak Pesanan.",
      icon: PackageCheck,
    },
  ];

  return (
    <section id="cara-pesan" className="py-20 bg-cream-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-darkbrown tracking-tight">
            Cara Pemesanan di NIAL KITCHEN
          </h2>
          <p className="text-base sm:text-lg text-darkbrown-400 leading-relaxed">
            Nikmati kemudahan pesan pie buah secara online dan lacak pesananmu sampai tiba di rumah.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-6 border border-peach-100 shadow-soft relative flex flex-col justify-between hover:-translate-y-1 transition duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-cream-100 text-darkbrown flex items-center justify-center font-bold">
                      <Icon className="w-6 h-6 text-peach-dark" />
                    </div>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-darkbrown mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-darkbrown-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
