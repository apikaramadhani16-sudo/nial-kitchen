import React from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import {
  CheckCircle,
  PackageCheck,
  ArrowRight,
  Home,
  Sparkles,
  Phone,
} from "lucide-react";

export const OrderSuccessPage = () => {
  const { orderNumber } = useParams();
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="py-16 bg-cream-50/60 min-h-[80vh] flex items-center justify-center">
      <div className="max-w-xl w-full mx-auto px-4">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-peach-100 shadow-xl text-center space-y-6">
          {/* Animated Success Icon */}
          <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle className="w-12 h-12 stroke-[2.5]" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-bold text-darkbrown">
              Terima Kasih atas Pesanan Anda!
            </h1>
            <p className="text-sm text-darkbrown-400 max-w-md mx-auto leading-relaxed">
              Pesanan pie buah lezat Anda telah berhasil dicatat dan sedang kami
              proses dengan penuh cinta.
            </p>
          </div>

          {/* Order Details Card */}
          <div className="p-5 rounded-2xl bg-cream-100/70 border border-peach-200 text-left space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-peach-200/60">
              <span className="text-xs text-darkbrown-300 font-medium">
                Nomor Pesanan
              </span>
              <span className="font-mono font-bold text-sm text-darkbrown bg-white px-2.5 py-1 rounded-lg border border-peach-100">
                {orderNumber}
              </span>
            </div>

            {order?.needed_date && (
              <div className="flex justify-between items-center text-xs">
                <span className="text-darkbrown-300">Tanggal Dibutuhkan</span>
                <span className="font-semibold text-darkbrown">
                  {order.needed_date}
                </span>
              </div>
            )}

            {order?.payment_method && (
              <div className="flex justify-between items-center text-xs">
                <span className="text-darkbrown-300">Metode Pembayaran</span>
                <span className="font-semibold text-darkbrown uppercase">
                  {order.payment_method}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center text-xs">
              <span className="text-darkbrown-300">Status Pembayaran</span>
              <span className="font-semibold text-peach-dark capitalize">
                {order?.payment_status === "waiting_verification"
                  ? "Menunggu Verifikasi Admin"
                  : order?.payment_status === "unpaid"
                    ? "Bayar Saat Diterima"
                    : "Lunas"}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3 pt-2">
            <Link
              to={`/orders/track?code=${orderNumber}`}
              className="w-full py-4 rounded-full bg-darkbrown text-cream font-bold text-sm shadow-md hover:bg-darkbrown-600 transition flex items-center justify-center gap-2 group"
            >
              <PackageCheck className="w-5 h-5 text-peach-300" />
              Lacak Pesanan Saya Sekarang
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </Link>

            <Link
              to="/"
              className="w-full py-3.5 rounded-full bg-cream-100 border border-peach-200 text-darkbrown font-bold text-sm hover:bg-peach-100/60 transition flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              Kembali ke Beranda
            </Link>
          </div>

          {/* WhatsApp confirmation note */}
          <div className="pt-4 border-t border-peach-100 flex items-center justify-center gap-2 text-xs text-darkbrown-400">
            <Phone className="w-3.5 h-3.5 text-sage-dark" />
            <span>
              Ada pertanyaan pesanan? Hubungi WhatsApp kami di{" "}
              <strong>+62 889-8981-5771</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
