import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  ShoppingBag,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  CreditCard,
  User,
  Phone,
  Mail,
  Truck,
  Store,
  CheckCircle,
  AlertCircle,
  FileText,
  Eye
} from 'lucide-react';
import Swal from 'sweetalert2';
import { PaymentProofModal } from '../../components/admin/PaymentProofModal';
import { getImageUrl } from '../../utils/imageUrl';

export const AdminOrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [statusDesc, setStatusDesc] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [showProofModal, setShowProofModal] = useState(false);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/orders/${id}`);
      if (res.data.success) {
        setOrder(res.data.data);
        setNewStatus(res.data.data.status);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await api.put(`/admin/orders/${id}/status`, {
        status: newStatus,
        description: statusDesc || undefined,
      });

      if (res.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Status Berhasil Diperbarui',
          text: `Status pesanan diubah menjadi ${newStatus}. Notifikasi telah dikirimkan ke pelanggan.`,
          timer: 2000,
          showConfirmButton: false,
        });
        setStatusDesc('');
        fetchOrder();
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Memperbarui',
        text: err.response?.data?.message || 'Terjadi kesalahan.',
        confirmButtonColor: '#56351F',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-peach-300 border-t-darkbrown mx-auto mb-3" />
        <p className="text-xs text-darkbrown-300">Memuat rincian pesanan...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="font-bold text-darkbrown">Pesanan tidak ditemukan.</p>
        <Link to="/admin/orders" className="text-xs text-peach-dark underline">
          Kembali ke daftar pesanan
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-peach-100 gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/orders"
            className="p-2 rounded-2xl bg-cream-100 text-darkbrown hover:bg-peach-100 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <span className="text-xs text-darkbrown-300 block font-mono">
              Pesanan #{order.order_number}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-darkbrown">
              Rincian Lengkap Pesanan
            </h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left Column: Detail Information */}
        <div className="lg:col-span-8 space-y-6">

          {/* Customer & Delivery Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-6">
            <h3 className="font-serif font-bold text-lg text-darkbrown pb-3 border-b border-peach-50">
              Informasi Pemesan & Alamat
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-darkbrown-300 block mb-0.5">Nama Pelanggan</span>
                <span className="font-bold text-darkbrown text-sm">{order.customer_name}</span>
              </div>
              <div>
                <span className="text-darkbrown-300 block mb-0.5">Nomor WhatsApp</span>
                <a
                  href={`https://wa.me/${order.customer_phone.replace(/^0/, '62')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-sage-dark text-sm hover:underline"
                >
                  {order.customer_phone}
                </a>
              </div>
              <div>
                <span className="text-darkbrown-300 block mb-0.5">Alamat Email</span>
                <span className="font-bold text-darkbrown text-sm">{order.customer_email}</span>
              </div>
            </div>

            {/* Delivery address if delivery */}
            <div className="p-4 bg-cream-50 rounded-2xl border border-peach-100 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-darkbrown">
                {order.delivery_method === 'delivery' ? (
                  <>
                    <Truck className="w-4 h-4 text-peach-dark" />
                    <span>Diantar ke Rumah</span>
                  </>
                ) : (
                  <>
                    <Store className="w-4 h-4 text-peach-dark" />
                    <span>Ambil Sendiri di Toko Malang</span>
                  </>
                )}
              </div>

              {order.delivery_method === 'delivery' && order.address ? (
                <div className="text-darkbrown-400 space-y-1">
                  <p className="font-medium">
                    {order.address.street_name}
                    {order.address.house_number ? ` No. ${order.address.house_number}` : ''}
                    {order.address.rt ? `, RT ${order.address.rt}` : ''}
                    {order.address.rw ? `/RW ${order.address.rw}` : ''}
                    , Kel. {order.address.subdistrict}, Kec. {order.address.district}, {order.address.city}, {order.address.province}
                  </p>
                  {order.address.landmark && (
                    <p className="text-darkbrown-300 italic">Patokan: {order.address.landmark}</p>
                  )}
                </div>
              ) : (
                <p className="text-darkbrown-400">
                  Pelanggan mengambil langsung ke alamat dapur: Jalan Kresno RT 07 RW 01, Kelurahan Polehan, Blimbing, Malang.
                </p>
              )}
            </div>

            {order.customer_notes && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
                <span className="font-bold block mb-0.5">Catatan Khusus dari Pembeli:</span>
                "{order.customer_notes}"
              </div>
            )}
          </div>

          {/* Items Table Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-4">
            <h3 className="font-serif font-bold text-lg text-darkbrown pb-3 border-b border-peach-50">
              Rincian Item Pie Buah
            </h3>

            <div className="divide-y divide-peach-50">
              {order.items?.map((item) => (
                <div key={item.id} className="py-3 flex justify-between items-center text-xs">
                  <div>
                    <h5 className="font-bold text-darkbrown text-sm">
                      {item.quantity} pcs × {item.product_name}
                    </h5>
                    <div className="text-darkbrown-400 mt-1 flex flex-wrap gap-1">
                      <span className="font-medium">3 Topping Pilihan:</span>
                      {item.toppings?.map((t) => (
                        <span key={t.id} className="px-2 py-0.5 rounded-full bg-peach-100 text-darkbrown font-semibold text-[10px]">
                          {t.topping_name.replace('Potongan Buah ', '')}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-darkbrown-300 block">@ Rp{item.unit_price.toLocaleString('id-ID')}</span>
                    <span className="font-serif font-bold text-base text-darkbrown">
                      Rp{item.subtotal.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-peach-100 space-y-1.5 text-xs text-darkbrown-400">
              <div className="flex justify-between">
                <span>Subtotal Produk</span>
                <span className="font-bold text-darkbrown">Rp{order.subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Biaya Pengantaran</span>
                <span className="font-bold text-darkbrown">Rp{order.delivery_fee.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-base font-serif font-bold text-darkbrown pt-2 border-t border-peach-100">
                <span>Total Akhir</span>
                <span className="text-xl">Rp{order.total_amount.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>

          {/* Timeline Status History Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-4">
            <h3 className="font-serif font-bold text-lg text-darkbrown pb-3 border-b border-peach-50">
              Riwayat Perubahan Status (Audit Trail)
            </h3>

            <div className="space-y-4 pl-4 border-l-2 border-peach-200">
              {order.status_histories?.map((hist) => (
                <div key={hist.id} className="text-xs space-y-1 relative">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-darkbrown px-2 py-0.5 rounded bg-cream-200 text-[10px]">
                      {hist.status === 'pending' ? 'Menunggu' :
                        hist.status === 'confirmed' ? 'Dikonfirmasi' :
                          hist.status === 'processing' ? 'Diproses' :
                            hist.status === 'ready_for_pickup' ? 'Siap Diambil' :
                              hist.status === 'out_for_delivery' ? 'Sedang Diantar' :
                                hist.status === 'completed' ? 'Selesai' :
                                  hist.status === 'cancelled' ? 'Dibatalkan' : hist.status}
                    </span>
                    <span className="text-[10px] text-darkbrown-300">
                      {new Date(hist.created_at).toLocaleString('id-ID')}
                    </span>
                    {hist.creator && (
                      <span className="text-[10px] text-sage-dark font-medium">
                        oleh {hist.creator.name}
                      </span>
                    )}
                  </div>
                  <p className="text-darkbrown-400 pl-1">{hist.description}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Update Status & Payment Control */}
        <div className="lg:col-span-4 space-y-6">

          {/* Action Card: Update Status */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-5">
            <h3 className="font-serif font-bold text-lg text-darkbrown pb-3 border-b border-peach-50">
              Perbarui Status Pesanan
            </h3>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
                  Pilih Status Baru
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-3 bg-cream-50 rounded-2xl border border-peach-200 text-xs font-bold text-darkbrown focus:outline-none"
                >
                  <option value="pending">Menunggu Konfirmasi</option>
                  <option value="confirmed">Dikonfirmasi</option>
                  <option value="processing">Sedang Diproses (Dapur)</option>
                  <option value="ready_for_pickup">Siap Diambil di Toko</option>
                  <option value="out_for_delivery">Sedang Diantar Kurir</option>
                  <option value="completed">Pesanan Selesai</option>
                  <option value="cancelled">Batalkan Pesanan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
                  Pesan Notifikasi untuk Pembeli (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={statusDesc}
                  onChange={(e) => setStatusDesc(e.target.value)}
                  placeholder="Keterangan tambahan untuk pelanggan..."
                  className="w-full p-3 bg-cream-50 rounded-2xl border border-peach-200 text-xs text-darkbrown focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdating || newStatus === order.status}
                className="w-full py-3.5 rounded-full bg-darkbrown text-cream font-bold text-xs shadow hover:bg-darkbrown-600 disabled:opacity-40 transition"
              >
                {isUpdating ? 'Memperbarui...' : 'Simpan & Kirim Notifikasi'}
              </button>
            </form>
          </div>

          {/* Payment Card & Proof */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-4">
            <h3 className="font-serif font-bold text-lg text-darkbrown pb-3 border-b border-peach-50">
              Status Pembayaran
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-darkbrown-300">Metode</span>
                <span className="font-bold text-darkbrown uppercase">{order.payment_method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-darkbrown-300">Status</span>
                <span className={`font-bold uppercase ${order.payment_status === 'paid' ? 'text-emerald-700' : 'text-peach-dark'
                  }`}>
                  {order.payment_status}
                </span>
              </div>
            </div>

            {/* If Transfer: Show Proof Thumbnail */}
            {order.payment_method === 'transfer' && (
              <div className="pt-3 border-t border-peach-50 space-y-3">
                <span className="text-xs font-bold text-darkbrown block">Foto Bukti Transfer:</span>
                {order.payment?.proof_image ? (
                  <div className="space-y-2">
                    <div
                      onClick={() => setShowProofModal(true)}
                      className="relative w-full h-48 rounded-2xl overflow-hidden border-2 border-dashed border-peach-200 bg-cream-50 p-2 cursor-pointer group hover:border-peach-400 transition flex items-center justify-center"
                      title="Klik untuk melihat bukti transfer"
                    >
                      <img
                        src={getImageUrl(order.payment.proof_image)}
                        alt="Struk Transfer"
                        className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/images/pie-buah-main.svg';
                        }}
                      />
                      <div className="absolute inset-0 bg-darkbrown/40 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-1 text-white text-xs font-bold backdrop-blur-2xs">
                        <Eye className="w-5 h-5 text-peach-300" />
                        <span>Buka Ukuran Penuh</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowProofModal(true)}
                      className="w-full text-center text-xs font-bold text-peach-dark hover:underline flex items-center justify-center gap-1 py-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Lihat Bukti Transfer</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">Belum Ada Bukti</span>
                      <span className="text-[11px] text-amber-700">Pelanggan belum mengunggah foto bukti transfer.</span>
                    </div>
                  </div>
                )}

                <Link
                  to="/admin/payments"
                  className="block text-center py-2.5 rounded-xl bg-peach-100 hover:bg-peach-200 text-darkbrown font-bold text-xs transition shadow-2xs"
                >
                  Buka Halaman Verifikasi Pembayaran
                </Link>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* MODAL PREVIEW BUKTI PEMBAYARAN */}
      <PaymentProofModal
        isOpen={showProofModal}
        onClose={() => setShowProofModal(false)}
        data={{
          ...order,
          payment: order.payment,
          proof_image: order.payment?.proof_image,
          order_number: order.order_number,
          customer_name: order.customer_name,
          amount: order.total_amount,
          uploaded_at: order.payment?.payment_date || order.payment?.created_at,
          payment_status: order.payment?.status || order.payment_status,
          verified_by_name: order.payment?.verifier?.name,
          verified_at: order.payment?.verified_at,
          rejection_reason: order.payment?.rejection_reason
        }}
      />

    </div>
  );
};
