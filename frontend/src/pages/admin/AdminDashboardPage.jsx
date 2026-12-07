import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { ShoppingBag, AlertCircle } from "lucide-react";

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((res) => {
        if (res.data.success) {
          setData(res.data.data);
        }
      })
      .catch((err) => console.error("Dashboard load error:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-peach-400 border-t-darkbrown mx-auto mb-3" />
        <p className="text-xs text-darkbrown-300">
          Memuat statistik dashboard admin...
        </p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentOrders = data?.recent_orders || [];

  return (
    <div className="space-y-8">
      {/* Top Welcome Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-darkbrown tracking-tight">
            Ringkasan Statistik Toko
          </h1>
          <p className="text-xs text-darkbrown-400 mt-0.5">
            Pantau arus pemesanan, verifikasi transfer, dan produksi pie buah
            harian.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <Link
            to="/admin/payments"
            className="flex-1 sm:flex-initial text-center justify-center px-4 py-2 rounded-full bg-peach-100 text-darkbrown text-xs font-bold border border-peach-300 hover:bg-peach-200 transition flex items-center gap-1.5"
          >
            <AlertCircle className="w-4 h-4 text-peach-dark" />
            {stats.waiting_verification || 0} Perlu Verifikasi
          </Link>
          <Link
            to="/admin/orders"
            className="flex-1 sm:flex-initial text-center justify-center px-4 py-2 rounded-full bg-darkbrown text-cream text-xs font-bold shadow hover:bg-darkbrown-600 transition flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4 text-peach-300" />
            Kelola Pesanan
          </Link>
        </div>
      </div>

      {/* Main Key Metric Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Total Revenue */}
        <div className="bg-white rounded-3xl p-6 border border-peach-100 shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center justify-center font-bold">Total Pendapatan</div>
          </div>
          <div className="font-serif font-black text-2xl sm:text-3xl text-darkbrown">
            Rp{(stats.total_revenue || 0).toLocaleString("id-ID")}
          </div>
        </div>

        {/* Total Pies Sold */}
        <div className="bg-white rounded-3xl p-6 border border-peach-100 shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center justify-center font-bold">
              Total Pie Terjual
            </div>
          </div>
          <div className="font-serif font-black text-2xl sm:text-3xl text-darkbrown">
            {stats.total_pies_sold || 0} pcs
          </div>
        </div>

        {/* Waiting Verification */}
        <div className="bg-white rounded-3xl p-6 border border-peach-100 shadow-soft space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center justify-center font-bold">
              Menunggu Verifikasi
            </div>
          </div>
          <div className="font-serif font-black text-2xl sm:text-3xl text-darkbrown">
            {stats.waiting_verification || 0}
          </div>
          <Link
            to="/admin/payments"
            className="text-[11px] text-peach-dark font-bold hover:underline block"
          >
            Periksa Bukti Struk →
          </Link>
        </div>
      </div>

      {/* Status Progress Counters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-peach-100 shadow-xs text-center space-y-1">
          <span className="text-[11px] text-darkbrown-300 font-semibold block">
            Pesanan Baru
          </span>
          <span className="font-serif font-bold text-xl text-darkbrown">
            {stats.new_orders || 0}
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-peach-100 shadow-xs text-center space-y-1">
          <span className="text-[11px] text-darkbrown-300 font-semibold block">
            Sedang Diproses
          </span>
          <span className="font-serif font-bold text-xl text-peach-dark">
            {stats.processing || 0}
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-peach-100 shadow-xs text-center space-y-1">
          <span className="text-[11px] text-darkbrown-300 font-semibold block">
            Siap Diambil
          </span>
          <span className="font-serif font-bold text-xl text-sage-dark">
            {stats.ready_for_pickup || 0}
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-peach-100 shadow-xs text-center space-y-1">
          <span className="text-[11px] text-darkbrown-300 font-semibold block">
            Sedang Diantar
          </span>
          <span className="font-serif font-bold text-xl text-blue-600">
            {stats.out_for_delivery || 0}
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-peach-100 shadow-xs text-center space-y-1">
          <span className="text-[11px] text-darkbrown-300 font-semibold block">
            Pesanan Selesai
          </span>
          <span className="font-serif font-bold text-xl text-emerald-600">
            {stats.completed || 0}
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-peach-100 shadow-xs text-center space-y-1">
          <span className="text-[11px] text-darkbrown-300 font-semibold block">
            Total Pesanan
          </span>
          <span className="font-serif font-bold text-xl text-darkbrown">
            {stats.total_orders || 0}
          </span>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-peach-100">
          <h3 className="font-serif font-bold text-xl text-darkbrown">
            Pesanan Terbaru Masuk
          </h3>
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-peach-dark hover:underline"
          >
            Lihat Semua Pesanan →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-peach-100 text-darkbrown-300 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">No. Pesanan</th>
                <th className="py-3 px-3">Pelanggan</th>
                <th className="py-3 px-3">Tanggal Butuh</th>
                <th className="py-3 px-3">Total Bayar</th>
                <th className="py-3 px-3">Metode</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-peach-50">
              {recentOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-darkbrown-300"
                  >
                    Belum ada pesanan terbaru.
                  </td>
                </tr>
              ) : (
                recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-cream-50/50 transition">
                    <td className="py-3 px-3 font-mono font-bold text-darkbrown">
                      {ord.order_number}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-darkbrown block">
                        {ord.customer_name}
                      </span>
                      <span className="text-[10px] text-darkbrown-300">
                        {ord.customer_phone}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-medium text-darkbrown">
                      {ord.needed_date}
                    </td>
                    <td className="py-3 px-3 font-bold text-darkbrown">
                      Rp{ord.total_amount?.toLocaleString("id-ID")}
                    </td>
                    <td className="py-3 px-3 text-[10px] font-semibold">
                      {ord.payment_method === "transfer"
                        ? "Transfer BCA"
                        : "Tunai"}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cream-200 text-darkbrown">
                        {ord.status === "pending"
                          ? "Menunggu"
                          : ord.status === "confirmed"
                            ? "Dikonfirmasi"
                            : ord.status === "processing"
                              ? "Diproses"
                              : ord.status === "ready_for_pickup"
                                ? "Siap Diambil"
                                : ord.status === "out_for_delivery"
                                  ? "Sedang Diantar"
                                  : ord.status === "completed"
                                    ? "Selesai"
                                    : ord.status === "cancelled"
                                      ? "Dibatalkan"
                                      : ord.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        to={`/admin/orders/${ord.id}`}
                        className="px-3 py-1 rounded-xl bg-cream-100 border border-peach-200 font-bold text-darkbrown hover:bg-peach-200 transition"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
