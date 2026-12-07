import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import {
  PackageCheck,
  Search,
  Calendar,
  Clock,
  MapPin,
  CreditCard,
  CheckCircle,
  Truck,
  Store,
  ChefHat,
  Sparkles,
  AlertCircle,
  Upload,
  ArrowRight,
} from "lucide-react";
import Swal from "sweetalert2";

export const TrackOrderPage = () => {
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const [orderNumberInput, setOrderNumberInput] = useState(initialCode);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  // Re-upload proof state
  const [newProofFile, setNewProofFile] = useState(null);
  const [newProofPreview, setNewProofPreview] = useState(null);
  const [uploadingProof, setUploadingProof] = useState(false);

  // Fetch customer's orders list on mount
  useEffect(() => {
    if (isAuthenticated) {
      api
        .get("/orders")
        .then((res) => {
          if (res.data.success) {
            setUserOrders(res.data.data);
            if (initialCode) {
              fetchOrderDetail(initialCode);
            } else if (res.data.data.length > 0) {
              fetchOrderDetail(res.data.data[0].order_number);
            }
          }
        })
        .catch((err) => console.warn("Could not fetch user orders:", err));
    }
  }, [isAuthenticated, initialCode]);

  const fetchOrderDetail = async (number) => {
    if (!number) return;
    setLoading(true);
    try {
      const res = await api.get(`/orders/${number}`);
      if (res.data.success) {
        setCurrentOrder(res.data.data);
        setOrderNumberInput(number);
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Pesanan Tidak Ditemukan",
        text: "Nomor pesanan tidak ditemukan atau bukan milik akun Anda.",
        confirmButtonColor: "#56351F",
      });
      setCurrentOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (orderNumberInput.trim()) {
      fetchOrderDetail(orderNumberInput.trim());
    }
  };

  const handleReuploadProof = async (e) => {
    e.preventDefault();
    if (!newProofFile || !currentOrder) return;

    setUploadingProof(true);
    try {
      const formData = new FormData();
      formData.append("proof_image", newProofFile);
      formData.append("notes", "Unggah ulang bukti transfer oleh pelanggan");

      const res = await api.post(
        `/orders/${currentOrder.order_number}/payment-proof`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );

      if (res.data.success) {
        Swal.fire({
          icon: "success",
          title: "Bukti Berhasil Diunggah!",
          text: "Bukti transfer terbaru Anda telah dikirim dan menunggu verifikasi admin.",
          confirmButtonColor: "#56351F",
        });
        setNewProofFile(null);
        azh;
        setNewProofPreview(null);
        fetchOrderDetail(currentOrder.order_number);
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal Mengunggah",
        text:
          err.response?.data?.message ||
          "Terjadi kesalahan saat mengunggah bukti transfer.",
        confirmButtonColor: "#56351F",
      });
    } finally {
      setUploadingProof(false);
    }
  };

  // Timeline Step Definitions
  const timelineSteps = [
    {
      key: "pending",
      title: "1. Pesanan Dibuat",
      desc: "Pesanan telah masuk ke sistem",
    },
    {
      key: "verification",
      title: "2. Verifikasi Pembayaran",
      desc: "Khusus transfer BCA",
      isVerification: true,
    },
    {
      key: "confirmed",
      title: "3. Dikonfirmasi",
      desc: "Pesanan disetujui oleh toko",
    },
    {
      key: "processing",
      title: "4. Sedang Diproses",
      desc: "Pie buah sedang dibuat & dipanggang",
    },
    {
      key: "ready_for_pickup",
      title:
        currentOrder?.delivery_method === "delivery"
          ? "5. Siap Diantar"
          : "5. Siap Diambil",
      desc: "Pesanan matang sempurna",
    },
    ...(currentOrder?.delivery_method === "delivery"
      ? [
          {
            key: "out_for_delivery",
            title: "6. Sedang Diantar",
            desc: "Kurir menuju lokasi rumah Anda",
          },
        ]
      : []),
    {
      key: "completed",
      title:
        currentOrder?.delivery_method === "delivery"
          ? "7. Pesanan Selesai"
          : "6. Pesanan Selesai",
      desc: "Pesanan telah diterima",
    },
  ];

  // Helper to check if step is active / completed
  const getStepStatus = (stepKey) => {
    if (!currentOrder) return "pending";
    const status = currentOrder.status;
    const paymentStatus = currentOrder.payment_status;

    if (status === "cancelled") return "cancelled";

    const orderHierarchy = [
      "pending",
      "confirmed",
      "processing",
      "ready_for_pickup",
      "out_for_delivery",
      "completed",
    ];

    if (stepKey === "verification") {
      if (currentOrder.payment_method === "cash") return "skipped";
      if (paymentStatus === "paid") return "done";
      if (paymentStatus === "rejected") return "rejected";
      return "active";
    }

    const currentIdx = orderHierarchy.indexOf(status);
    const stepIdx = orderHierarchy.indexOf(stepKey);

    if (stepIdx < currentIdx) return "done";
    if (stepIdx === currentIdx) return "active";
    return "pending";
  };

  if (!isAuthenticated) {
    return (
      <div className="py-20 text-center bg-cream-50 min-h-[75vh] flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-peach-100 shadow-xl space-y-4">
          <PackageCheck className="w-16 h-16 text-peach-300 mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-darkbrown">
            Masuk untuk Melacak Pesanan
          </h2>
          <p className="text-sm text-darkbrown-400">
            Pelacakan status pesanan dilindungi untuk menjaga privasi data
            pesanan Anda.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to="/login"
              className="px-6 py-3 rounded-full bg-darkbrown text-cream font-bold text-sm shadow hover:bg-darkbrown-600 transition"
            >
              Masuk Akun
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-cream-50/60 min-h-[85vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="pb-8 mb-8 border-b border-peach-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-sage-dark uppercase tracking-wider mb-1">
              <PackageCheck className="w-4 h-4" />
              Lacak Pesanan Real-Time
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-darkbrown">
              Status & Riwayat Pemesanan
            </h1>
          </div>

          {/* Search by Order Code */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex gap-2 max-w-md w-full"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderNumberInput}
                onChange={(e) => setOrderNumberInput(e.target.value)}
                placeholder="Masukkan Nomor Pesanan (NK-...)"
                className="w-full pl-10 pr-4 py-3 bg-white rounded-2xl border border-peach-200 text-sm focus:outline-none focus:border-peach-400 shadow-sm uppercase font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-2xl bg-darkbrown text-cream font-bold text-xs hover:bg-darkbrown-600 transition shrink-0"
            >
              Cari
            </button>
          </form>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Quick Order Selector List */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-serif font-bold text-lg text-darkbrown">
              Pesanan Anda ({userOrders.length})
            </h3>

            {userOrders.length === 0 ? (
              <div className="bg-white p-6 rounded-3xl border border-peach-100 text-center text-xs text-darkbrown-400">
                Belum ada riwayat pesanan.
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {userOrders.map((ord) => {
                  const isSelected =
                    currentOrder?.order_number === ord.order_number;
                  return (
                    <button
                      key={ord.id}
                      onClick={() => fetchOrderDetail(ord.order_number)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all ${
                        isSelected
                          ? "bg-peach-100/80 border-peach-400 shadow-sm ring-2 ring-peach-300"
                          : "bg-white border-peach-100 hover:border-peach-300 hover:bg-cream-100/50"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-mono font-bold text-xs text-darkbrown">
                          {ord.order_number}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cream-200 text-darkbrown">
                          {ord.status.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="text-xs text-darkbrown-400 flex items-center justify-between">
                        <span>Dibutuhkan: {ord.needed_date}</span>
                        <span className="font-bold text-darkbrown">
                          Rp{ord.total_amount?.toLocaleString("id-ID")}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Active Order Details & Timeline */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="bg-white rounded-3xl p-16 text-center border border-peach-100">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-peach-300 border-t-darkbrown mx-auto mb-3" />
                <p className="text-xs text-darkbrown-300">
                  Memuat status pesanan...
                </p>
              </div>
            ) : !currentOrder ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-peach-100 shadow-soft">
                <PackageCheck className="w-12 h-12 text-peach-300 mx-auto mb-3" />
                <h4 className="font-serif font-bold text-lg text-darkbrown">
                  Pilih atau Cari Pesanan
                </h4>
                <p className="text-xs text-darkbrown-400 max-w-sm mx-auto mt-1">
                  Pilih nomor pesanan dari daftar di samping atau masukkan nomor
                  pesanan pada kolom pencarian di atas.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Order Summary Header Card */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-peach-100 gap-4">
                    <div>
                      <span className="text-xs text-darkbrown-300 block font-medium">
                        Nomor Pesanan
                      </span>
                      <h2 className="font-mono font-black text-2xl text-darkbrown tracking-tight">
                        {currentOrder.order_number}
                      </h2>
                      <span className="text-xs text-darkbrown-400 mt-0.5 block">
                        Dipesan pada{" "}
                        {new Date(currentOrder.created_at).toLocaleDateString(
                          "id-ID",
                          { dateStyle: "full" },
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] text-darkbrown-300 uppercase block">
                          Status Saat Ini
                        </span>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full inline-block ${
                            currentOrder.status === "completed"
                              ? "bg-emerald-100 text-emerald-800"
                              : currentOrder.status === "cancelled"
                                ? "bg-red-100 text-red-800"
                                : "bg-peach-100 text-peach-dark"
                          }`}
                        >
                          {currentOrder.status === "pending"
                            ? "Menunggu Konfirmasi"
                            : currentOrder.status === "confirmed"
                              ? "Dikonfirmasi"
                              : currentOrder.status === "processing"
                                ? "Sedang Diproses"
                                : currentOrder.status === "ready_for_pickup"
                                  ? "Siap Diambil"
                                  : currentOrder.status === "out_for_delivery"
                                    ? "Sedang Diantar"
                                    : currentOrder.status === "completed"
                                      ? "Selesai"
                                      : currentOrder.status === "cancelled"
                                        ? "Dibatalkan"
                                        : currentOrder.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 7-Step Visual Timeline */}
                  <div>
                    <h4 className="font-serif font-bold text-sm text-darkbrown mb-6 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-peach-dark" />
                      Progres Pelacakan Pesanan
                    </h4>

                    <div className="space-y-6 relative pl-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-peach-100">
                      {timelineSteps.map((step, idx) => {
                        const stepState = getStepStatus(step.key);
                        const isDone = stepState === "done";
                        const isActive = stepState === "active";
                        const isRejected = stepState === "rejected";

                        return (
                          <div
                            key={idx}
                            className="relative flex items-start gap-4"
                          >
                            {/* Circle Indicator */}
                            <div
                              className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all ${
                                isDone
                                  ? "bg-sage-dark border-sage-dark text-white"
                                  : isActive
                                    ? "bg-peach-400 border-darkbrown text-darkbrown ring-4 ring-peach-100 animate-pulse"
                                    : isRejected
                                      ? "bg-red-500 border-red-600 text-white"
                                      : "bg-white border-peach-200 text-darkbrown-300"
                              }`}
                            >
                              {isDone ? "✓" : isRejected ? "✕" : idx + 1}
                            </div>

                            <div className="flex-1">
                              <h5
                                className={`text-xs font-bold ${isActive ? "text-darkbrown font-black text-sm" : isDone ? "text-darkbrown" : "text-darkbrown-300"}`}
                              >
                                {step.title}
                              </h5>
                              <p className="text-[11px] text-darkbrown-400">
                                {step.desc}
                              </p>

                              {/* Show specific alerts for active verification */}
                              {step.key === "verification" &&
                                currentOrder.payment_method === "transfer" && (
                                  <div className="mt-2 text-xs">
                                    {currentOrder.payment_status ===
                                      "waiting_verification" && (
                                      <div className="p-3 bg-amber-50 text-amber-800 rounded-xl border border-amber-200 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 shrink-0" />
                                        <span>
                                          Bukti transfer telah diterima sistem.
                                          Menunggu pengecekan & persetujuan
                                          admin.
                                        </span>
                                      </div>
                                    )}
                                    {currentOrder.payment_status ===
                                      "rejected" && (
                                      <div className="p-3 bg-red-50 text-red-800 rounded-xl border border-red-200 space-y-2">
                                        <p className="font-bold">
                                          Bukti Pembayaran Ditolak Admin:
                                        </p>
                                        <p className="text-xs">
                                          Alasan:{" "}
                                          {currentOrder.rejection_reason ||
                                            "Bukti transfer tidak valid atau dana belum masuk rekening."}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Re-upload Form if payment rejected or missing proof */}
                  {currentOrder.payment_method === "transfer" &&
                    currentOrder.payment_status === "rejected" && (
                      <div className="p-5 rounded-2xl bg-peach-50 border border-peach-200 space-y-4">
                        <h5 className="font-bold text-xs text-darkbrown uppercase tracking-wider flex items-center gap-2">
                          <Upload className="w-4 h-4 text-peach-dark" />
                          Unggah Ulang Bukti Transfer yang Valid
                        </h5>
                        <form
                          onSubmit={handleReuploadProof}
                          className="space-y-3"
                        >
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/jpg"
                            onChange={(e) => {
                              const f = e.target.files[0];
                              if (f) {
                                setNewProofFile(f);
                                setNewProofPreview(URL.createObjectURL(f));
                              }
                            }}
                            className="block text-xs text-darkbrown"
                          />
                          {newProofPreview && (
                            <div className="w-32 h-36 rounded-xl overflow-hidden border border-peach-200 bg-white">
                              <img
                                src={newProofPreview}
                                alt="Preview"
                                className="w-full h-full object-contain"
                              />
                            </div>
                          )}
                          <button
                            type="submit"
                            disabled={!newProofFile || uploadingProof}
                            className="px-5 py-2.5 rounded-full bg-darkbrown text-cream text-xs font-bold hover:bg-darkbrown-600 disabled:opacity-40 transition"
                          >
                            {uploadingProof
                              ? "Mengunggah..."
                              : "Kirim Bukti Pembayaran Baru"}
                          </button>
                        </form>
                      </div>
                    )}

                  {/* Detail Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-peach-100 text-xs">
                    <div>
                      <span className="text-darkbrown-300 block mb-0.5">
                        Tanggal Dibutuhkan
                      </span>
                      <span className="font-bold text-darkbrown flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-peach-dark" />
                        {currentOrder.needed_date}
                      </span>
                    </div>

                    <div>
                      <span className="text-darkbrown-300 block mb-0.5">
                        Metode Penerimaan
                      </span>
                      <span className="font-bold text-darkbrown flex items-center gap-1.5">
                        {currentOrder.delivery_method === "delivery" ? (
                          <>
                            <Truck className="w-3.5 h-3.5 text-peach-dark" />
                            Diantar ke Rumah
                          </>
                        ) : (
                          <>
                            <Store className="w-3.5 h-3.5 text-peach-dark" />
                            Ambil Sendiri di Toko
                          </>
                        )}
                      </span>
                    </div>

                    <div>
                      <span className="text-darkbrown-300 block mb-0.5">
                        Metode Pembayaran
                      </span>
                      <span className="font-bold text-darkbrown flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-peach-dark" />
                        {currentOrder.payment_method === "transfer"
                          ? "Transfer Bank BCA"
                          : "Bayar Tunai"}
                      </span>
                    </div>

                    <div>
                      <span className="text-darkbrown-300 block mb-0.5">
                        Total Pembayaran
                      </span>
                      <span className="font-bold text-darkbrown text-sm">
                        Rp{currentOrder.total_amount?.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>

                  {/* Address info if delivery */}
                  {currentOrder.delivery_method === "delivery" &&
                    currentOrder.address && (
                      <div className="p-4 bg-cream-50 rounded-2xl border border-peach-100 text-xs space-y-1">
                        <div className="font-bold text-darkbrown flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-peach-dark" />
                          Alamat Pengiriman:
                        </div>
                        <p className="text-darkbrown-400 leading-relaxed">
                          {currentOrder.address.street_name}
                          {currentOrder.address.house_number
                            ? ` No. ${currentOrder.address.house_number}`
                            : ""}
                          {currentOrder.address.rt
                            ? `, RT ${currentOrder.address.rt}`
                            : ""}
                          {currentOrder.address.rw
                            ? `/RW ${currentOrder.address.rw}`
                            : ""}
                          , Kel. {currentOrder.address.subdistrict}, Kec.{" "}
                          {currentOrder.address.district},{" "}
                          {currentOrder.address.city},{" "}
                          {currentOrder.address.province}
                        </p>
                        {currentOrder.address.landmark && (
                          <p className="text-darkbrown-300 italic">
                            Patokan: {currentOrder.address.landmark}
                          </p>
                        )}
                      </div>
                    )}

                  {/* Items purchased */}
                  <div className="pt-2">
                    <h5 className="font-serif font-bold text-sm text-darkbrown mb-3">
                      Item Pie Buah:
                    </h5>
                    <div className="space-y-2">
                      {currentOrder.items?.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 bg-cream-50/50 rounded-xl flex justify-between items-center text-xs"
                        >
                          <div>
                            <span className="font-bold text-darkbrown">
                              {item.quantity} pcs × {item.product_name}
                            </span>
                            <div className="text-[11px] text-darkbrown-400 mt-0.5">
                              Topping:{" "}
                              {item.toppings
                                ?.map((t) => t.topping_name)
                                .join(", ")}
                            </div>
                          </div>
                          <span className="font-semibold text-darkbrown">
                            Rp{item.subtotal?.toLocaleString("id-ID")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
