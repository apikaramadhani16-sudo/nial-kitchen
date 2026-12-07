import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
  ShoppingBag,
  Search,
  Filter,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Clock,
} from "lucide-react";
import Swal from "sweetalert2";

export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [date, setDate] = useState("");

  const fetchOrders = async (targetPage = 1) => {
    setLoading(true);
    try {
      const params = {
        page: targetPage,
        search: search.trim() || undefined,
        status: status || undefined,
        payment_status: paymentStatus || undefined,
        payment_method: paymentMethod || undefined,
        date: date || undefined,
      };

      const res = await api.get("/admin/orders", { params });
      if (res.data.success) {
        setOrders(res.data.data.data);
        setPagination({
          current_page: res.data.data.current_page,
          last_page: res.data.data.last_page,
          total: res.data.data.total,
        });
        setPage(res.data.data.current_page);
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(1);
  }, [status, paymentStatus, paymentMethod, date]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrders(1);
  };

  const handleQuickStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.put(`/admin/orders/${orderId}/status`, {
        status: newStatus,
      });
      if (res.data.success) {
        Swal.fire({
          icon: "success",
          title: "Status Diperbarui",
          text: `Status pesanan berhasil diubah menjadi ${newStatus}.`,
          timer: 1500,
          showConfirmButton: false,
        });
        fetchOrders(page);
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal Memperbarui",
        text: err.response?.data?.message || "Terjadi kesalahan.",
        confirmButtonColor: "#56351F",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-peach-100 gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-darkbrown tracking-tight">
            Manajemen Pesanan Pie Buah
          </h1>
          <p className="text-xs text-darkbrown-400 mt-0.5">
            Kelola seluruh pesanan pelanggan, perbarui progres, dan filter
            transaksi.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(page)}
          className="px-4 py-2 rounded-2xl bg-cream-100 border border-peach-200 text-darkbrown text-xs font-bold hover:bg-peach-100 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Segarkan Data
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-6 border border-peach-100 shadow-soft space-y-4">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor pesanan, nama pembeli, atau WhatsApp..."
              className="w-full pl-11 pr-4 py-3 bg-cream-50/60 rounded-2xl border border-peach-200 text-xs focus:outline-none focus:border-peach-400"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-darkbrown text-cream text-xs font-bold hover:bg-darkbrown-600 transition shrink-0"
          >
            Cari
          </button>
        </form>

        {/* Dropdown Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-[10px] font-bold text-darkbrown-300 uppercase mb-1">
              Status Pesanan
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full p-2.5 bg-cream-50/60 rounded-xl border border-peach-200 text-xs focus:outline-none"
            >
              <option value="">Semua Status</option>
              <option value="pending">Menunggu Konfirmasi</option>
              <option value="confirmed">Dikonfirmasi</option>
              <option value="processing">Sedang Diproses (Dapur)</option>
              <option value="ready_for_pickup">Siap Diambil</option>
              <option value="out_for_delivery">Sedang Diantar</option>
              <option value="completed">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-darkbrown-300 uppercase mb-1">
              Status Pembayaran
            </label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="w-full p-2.5 bg-cream-50/60 rounded-xl border border-peach-200 text-xs focus:outline-none"
            >
              <option value="">Semua Status Bayar</option>
              <option value="unpaid">Belum Dibayar (Tunai)</option>
              <option value="waiting_verification">Menunggu Verifikasi</option>
              <option value="paid">Lunas</option>
              <option value="rejected">Ditolak</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-darkbrown-300 uppercase mb-1">
              Metode Pembayaran
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full p-2.5 bg-cream-50/60 rounded-xl border border-peach-200 text-xs focus:outline-none"
            >
              <option value="">Semua Metode</option>
              <option value="transfer">Transfer BCA</option>
              <option value="cash">Tunai</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-darkbrown-300 uppercase mb-1">
              Tanggal Dibutuhkan
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-2.5 bg-cream-50/60 rounded-xl border border-peach-200 text-xs focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Orders Table & Mobile Cards */}
      <div className="bg-white rounded-3xl border border-peach-100 shadow-soft overflow-hidden">
        {/* Mobile Responsive Cards (Visible on screens < 768px) */}
        <div className="block md:hidden divide-y divide-peach-50">
          {loading ? (
            <div className="py-12 text-center text-darkbrown-300">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-peach-300 border-t-darkbrown mx-auto mb-2" />
              Memuat data pesanan...
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-darkbrown-300">
              Tidak ditemukan data pesanan sesuai filter.
            </div>
          ) : (
            orders.map((ord) => {
              const pieCount =
                ord.items?.reduce((sum, it) => sum + it.quantity, 0) || 0;
              return (
                <div key={ord.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-darkbrown text-sm block">
                        {ord.order_number}
                      </span>
                      <span className="text-[10px] text-darkbrown-300">
                        {new Date(ord.created_at).toLocaleDateString("id-ID")}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        ord.payment_status === "paid"
                          ? "bg-emerald-100 text-emerald-800"
                          : ord.payment_status === "waiting_verification"
                            ? "bg-amber-100 text-amber-800 animate-pulse"
                            : ord.payment_status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {ord.payment_status === "paid"
                        ? "Lunas"
                        : ord.payment_status === "waiting_verification"
                          ? "Perlu Verifikasi"
                          : ord.payment_status === "rejected"
                            ? "Ditolak"
                            : "Belum Bayar"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-cream-50/60 p-3 rounded-2xl border border-peach-100">
                    <div>
                      <span className="text-darkbrown-300 text-[10px] block">
                        Pelanggan
                      </span>
                      <span className="font-bold text-darkbrown truncate block">
                        {ord.customer_name}
                      </span>
                      <a
                        href={`https://wa.me/${ord.customer_phone?.replace(/^0/, "62")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-sage-dark font-semibold hover:underline"
                      >
                        {ord.customer_phone}
                      </a>
                    </div>
                    <div>
                      <span className="text-darkbrown-300 text-[10px] block">
                        Total Pesanan
                      </span>
                      <span className="font-serif font-black text-sm text-darkbrown block">
                        Rp{ord.total_amount?.toLocaleString("id-ID")}
                      </span>
                      <span className="text-[10px] text-darkbrown-400">
                        {pieCount} pcs •{" "}
                        {ord.delivery_method === "delivery" ? "Antar" : "Ambil"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        handleQuickStatusChange(ord.id, e.target.value)
                      }
                      className="text-xs font-bold bg-cream-100 border border-peach-200 rounded-xl px-2.5 py-2 flex-1 focus:outline-none"
                    >
                      <option value="pending">Menunggu</option>
                      <option value="confirmed">Dikonfirmasi</option>
                      <option value="processing">Diproses Dapur</option>
                      <option value="ready_for_pickup">Siap Diambil</option>
                      <option value="out_for_delivery">Sedang Diantar</option>
                      <option value="completed">Selesai</option>
                      <option value="cancelled">Dibatalkan</option>
                    </select>
                    <Link
                      to={`/admin/orders/${ord.id}`}
                      className="px-3.5 py-2 rounded-xl bg-darkbrown text-cream hover:bg-darkbrown-600 font-bold text-xs inline-flex items-center gap-1 transition shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Rincian
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table (Hidden on screens < 768px) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-cream-100/70 border-b border-peach-100 text-darkbrown-400 uppercase tracking-wider text-[10px]">
                <th className="py-4 px-4 font-bold">Nomor Pesanan</th>
                <th className="py-4 px-4 font-bold">Pelanggan</th>
                <th className="py-4 px-4 font-bold">Jumlah & Topping</th>
                <th className="py-4 px-4 font-bold">Tanggal Butuh</th>
                <th className="py-4 px-4 font-bold">Penerimaan</th>
                <th className="py-4 px-4 font-bold">Total Harga</th>
                <th className="py-4 px-4 font-bold">Bayar</th>
                <th className="py-4 px-4 font-bold">Status Pesanan</th>
                <th className="py-4 px-4 font-bold text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-peach-50">
              {loading ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-12 text-center text-darkbrown-300"
                  >
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-peach-300 border-t-darkbrown mx-auto mb-2" />
                    Memuat data pesanan...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-12 text-center text-darkbrown-300"
                  >
                    Tidak ditemukan data pesanan sesuai filter.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => {
                  const pieCount =
                    ord.items?.reduce((sum, it) => sum + it.quantity, 0) || 0;
                  return (
                    <tr
                      key={ord.id}
                      className="hover:bg-cream-50/40 transition"
                    >
                      {/* No Pesanan */}
                      <td className="py-4 px-4">
                        <span className="font-mono font-bold text-darkbrown block">
                          {ord.order_number}
                        </span>
                        <span className="text-[10px] text-darkbrown-300">
                          {new Date(ord.created_at).toLocaleDateString("id-ID")}
                        </span>
                      </td>

                      {/* Customer Info */}
                      <td className="py-4 px-4">
                        <span className="font-bold text-darkbrown block">
                          {ord.customer_name}
                        </span>
                        <a
                          href={`https://wa.me/${ord.customer_phone.replace(/^0/, "62")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-sage-dark font-semibold hover:underline block"
                        >
                          {ord.customer_phone}
                        </a>
                      </td>

                      {/* Items & Toppings */}
                      <td className="py-4 px-4 max-w-xs">
                        <span className="font-bold text-darkbrown block">
                          {pieCount} pcs Pie Buah
                        </span>
                        <div className="text-[11px] text-darkbrown-400 truncate">
                          {ord.items?.[0]?.toppings
                            ?.map((t) =>
                              t.topping_name.replace("Potongan Buah ", ""),
                            )
                            .join(", ")}
                        </div>
                      </td>

                      {/* Needed Date */}
                      <td className="py-4 px-4 font-semibold text-darkbrown whitespace-nowrap">
                        {ord.needed_date}
                      </td>

                      {/* Delivery Method */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            ord.delivery_method === "delivery"
                              ? "bg-blue-50 text-blue-800 border border-blue-200"
                              : "bg-cream-200 text-darkbrown border border-peach-200"
                          }`}
                        >
                          {ord.delivery_method === "delivery"
                            ? "Antar Rumah"
                            : "Ambil Sendiri"}
                        </span>
                      </td>

                      {/* Total */}
                      <td className="py-4 px-4 font-serif font-bold text-darkbrown whitespace-nowrap">
                        Rp{ord.total_amount?.toLocaleString("id-ID")}
                      </td>

                      {/* Payment Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="space-y-0.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold block text-center ${
                              ord.payment_status === "paid"
                                ? "bg-emerald-100 text-emerald-800"
                                : ord.payment_status === "waiting_verification"
                                  ? "bg-amber-100 text-amber-800 animate-pulse"
                                  : ord.payment_status === "rejected"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {ord.payment_status === "paid"
                              ? "Lunas"
                              : ord.payment_status === "waiting_verification"
                                ? "Perlu Verifikasi"
                                : ord.payment_status === "rejected"
                                  ? "Ditolak"
                                  : "Belum Dibayar"}
                          </span>
                          <span className="text-[10px] text-darkbrown-400 block text-center">
                            {ord.payment_method === "transfer"
                              ? "Transfer BCA"
                              : "Tunai"}
                          </span>
                        </div>
                      </td>

                      {/* Order Status Dropdown */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            handleQuickStatusChange(ord.id, e.target.value)
                          }
                          className="text-[11px] font-bold bg-cream-100 border border-peach-200 rounded-xl px-2.5 py-1.5 focus:outline-none"
                        >
                          <option value="pending">Menunggu</option>
                          <option value="confirmed">Dikonfirmasi</option>
                          <option value="processing">Diproses Dapur</option>
                          <option value="ready_for_pickup">Siap Diambil</option>
                          <option value="out_for_delivery">
                            Sedang Diantar
                          </option>
                          <option value="completed">Selesai</option>
                          <option value="cancelled">Dibatalkan</option>
                        </select>
                      </td>

                      {/* Action */}
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <Link
                          to={`/admin/orders/${ord.id}`}
                          className="px-3 py-1.5 rounded-xl bg-darkbrown text-cream hover:bg-darkbrown-600 font-bold text-xs inline-flex items-center gap-1 transition shadow-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Rincian
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {pagination.last_page > 1 && (
          <div className="p-4 border-t border-peach-100 flex items-center justify-between text-xs">
            <span className="text-darkbrown-400">
              Menampilkan halaman <strong>{pagination.current_page}</strong>{" "}
              dari <strong>{pagination.last_page}</strong> ({pagination.total}{" "}
              total)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => fetchOrders(page - 1)}
                disabled={page <= 1}
                className="p-2 rounded-xl bg-cream-100 border border-peach-200 text-darkbrown disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => fetchOrders(page + 1)}
                disabled={page >= pagination.last_page}
                className="p-2 rounded-xl bg-cream-100 border border-peach-200 text-darkbrown disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
