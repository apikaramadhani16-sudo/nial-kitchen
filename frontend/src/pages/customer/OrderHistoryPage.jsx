import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
  PackageCheck,
  Calendar,
  ArrowRight,
  Clock,
  ShoppingBag,
} from "lucide-react";

export const OrderHistoryPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api
      .get("/orders")
      .then((res) => {
        if (res.data.success) {
          setOrders(res.data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filteredOrders = orders.filter((order) => {
    if (filter === "all") return true;
    if (filter === "active")
      return !["completed", "cancelled"].includes(order.status);
    if (filter === "completed") return order.status === "completed";
    if (filter === "cancelled") return order.status === "cancelled";
    return true;
  });

  return (
    <div className="py-12 bg-cream-50/60 min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="pb-8 mb-8 border-b border-peach-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-sage-dark uppercase tracking-wider mb-1">
              <PackageCheck className="w-4 h-4" />
              Akun Pelanggan
            </div>
            <h1 className="font-serif text-3xl font-bold text-darkbrown">
              Riwayat Pesanan Anda
            </h1>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-cream-100 rounded-2xl border border-peach-200">
            {["all", "active", "completed", "cancelled"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${
                  filter === tab
                    ? "bg-darkbrown text-cream shadow-xs"
                    : "text-darkbrown-400 hover:text-darkbrown"
                }`}
              >
                {tab === "all"
                  ? "Semua"
                  : tab === "active"
                    ? "Sedang Berjalan"
                    : tab === "completed"
                      ? "Selesai"
                      : "Dibatalkan"}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-peach-100">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-peach-300 border-t-darkbrown mx-auto mb-3" />
            <p className="text-xs text-darkbrown-300">
              Memuat riwayat transaksi...
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-peach-100 max-w-lg mx-auto space-y-4">
            <ShoppingBag className="w-12 h-12 text-peach-300 mx-auto" />
            <h3 className="font-serif font-bold text-xl text-darkbrown">
              Tidak Ada Pesanan
            </h3>
            <p className="text-xs text-darkbrown-400">
              Tidak ada data pesanan pada kategori yang Anda pilih.
            </p>
            <Link
              to="/#pesan"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-darkbrown text-cream text-xs font-bold shadow hover:bg-darkbrown-600 transition"
            >
              Pesan Pie Buah
              <ArrowRight className="w-4 h-4 text-peach-300" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-3xl p-6 border border-peach-100 shadow-soft hover:shadow-card transition flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-sm text-darkbrown">
                      {order.order_number}
                    </span>
                    <span className="text-xs text-darkbrown-300">•</span>
                    <span className="text-xs text-darkbrown-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Dibutuhkan: {order.needed_date}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        order.status === "completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : order.status === "cancelled"
                            ? "bg-red-100 text-red-800"
                            : "bg-peach-100 text-peach-dark"
                      }`}
                    >
                      {order.status === "pending"
                        ? "Menunggu Konfirmasi"
                        : order.status === "confirmed"
                          ? "Dikonfirmasi"
                          : order.status === "processing"
                            ? "Sedang Diproses"
                            : order.status === "ready_for_pickup"
                              ? "Siap Diambil"
                              : order.status === "out_for_delivery"
                                ? "Sedang Diantar"
                                : order.status === "completed"
                                  ? "Selesai"
                                  : order.status === "cancelled"
                                    ? "Dibatalkan"
                                    : order.status}
                    </span>
                  </div>

                  {/* Items purchased preview */}
                  <div className="text-xs text-darkbrown-400 space-y-1">
                    {order.items?.map((it) => (
                      <div key={it.id}>
                        <span className="font-semibold text-darkbrown">
                          {it.quantity} pcs {it.product_name}
                        </span>
                        <span className="text-darkbrown-300 ml-2">
                          (
                          {it.toppings
                            ?.map((t) =>
                              t.topping_name.replace("Potongan Buah ", ""),
                            )
                            .join(", ")}
                          )
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-peach-50">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] text-darkbrown-300 uppercase block">
                      Total Bayar
                    </span>
                    <span className="font-serif font-black text-xl text-darkbrown">
                      Rp{order.total_amount?.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[10px] text-darkbrown-400 block mt-0.5">
                      {order.payment_method === "transfer"
                        ? "Transfer BCA"
                        : "Tunai"}{" "}
                      •{" "}
                      {order.payment_status === "paid"
                        ? "Lunas"
                        : order.payment_status === "waiting_verification"
                          ? "Perlu Verifikasi"
                          : order.payment_status === "rejected"
                            ? "Ditolak"
                            : "Belum Dibayar"}
                    </span>
                  </div>

                  <Link
                    to={`/orders/track?code=${order.order_number}`}
                    className="px-5 py-2.5 rounded-full bg-cream-100 border border-peach-200 text-darkbrown hover:bg-peach-200 font-bold text-xs transition flex items-center gap-1.5 shrink-0"
                  >
                    Lacak Pesanan
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
