import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import api from '../../services/api';
import {
  Bell,
  Check,
  Clock,
  ExternalLink,
  CreditCard,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  Search,
  Filter,
  ShoppingBag,
  Building2,
  User,
  Calendar,
  AlertCircle,
  ShieldCheck,
  Truck,
  Store,
  ChevronRight
} from 'lucide-react';
import Swal from 'sweetalert2';
import { PaymentProofModal } from '../../components/admin/PaymentProofModal';
import { CustomerFormDataModal } from '../../components/admin/CustomerFormDataModal';
import { getImageUrl } from '../../utils/imageUrl';
import { formatNotificationTitle } from '../../utils/notificationFormat';

export const AdminNotificationsPage = () => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    fetchNotifications,
    openNotificationDetail,
  } = useNotifications();
  const navigate = useNavigate();

  // Filter & Search states
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'unread' | 'payment_proof' | 'order_new'
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [selectedProofData, setSelectedProofData] = useState(null);
  const [selectedFormData, setSelectedFormData] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  // Mark notification as read and open its detail modal on click
  const handleItemClick = async (notif) => {
    if (!notif.read_at) {
      await markAsRead(notif.id);
    }
    const data = notif.data || {};
    if (data.order_id || data.order_number) {
      setSelectedFormData(data);
    } else {
      openNotificationDetail(notif);
    }
  };

  // Open Payment Proof Modal
  const handleOpenProofModal = (notifOrData, e) => {
    if (e) e.stopPropagation();
    const data = notifOrData.data || notifOrData;
    setSelectedProofData(data);
  };

  // Open Full Customer Form Data Modal
  const handleOpenFormDataModal = (notif, e) => {
    if (e) e.stopPropagation();
    if (!notif.read_at) {
      markAsRead(notif.id);
    }
    setSelectedFormData(notif.data || {});
  };

  // Konfirmasi Pembayaran Lunas
  const handleConfirmPayment = async (notifOrData, e) => {
    if (e) e.stopPropagation();
    const data = notifOrData.data || notifOrData;
    const paymentId = data.payment_id || data.order_id;
    const amount = data.amount || data.total_amount || 0;
    const orderNumber = data.order_number || '-';
    const customerName = data.customer_name || 'Pelanggan';

    const result = await Swal.fire({
      title: 'Konfirmasi Pembayaran Lunas?',
      html: `
        <div class="text-left text-xs space-y-2 p-3 bg-cream-50 rounded-xl border border-peach-200">
          <div><strong>No. Pesanan:</strong> ${orderNumber}</div>
          <div><strong>Nama Pemesan:</strong> ${customerName}</div>
          <div><strong>Nominal Validasi:</strong> <span class="text-emerald-700 font-bold">Rp${Number(amount).toLocaleString('id-ID')}</span></div>
        </div>
        <p class="text-xs text-darkbrown-400 mt-3">
          Pastikan mutasi dana telah benar-benar masuk ke rekening BCA resmi toko sebelum menyetujui.
        </p>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16A34A',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Ya, Uang Sudah Masuk (LUNAS)',
      cancelButtonText: 'Batal',
    });

    if (!result.isConfirmed) return;

    const notifId = notifOrData.id || null;
    if (notifId) setProcessingId(notifId);

    try {
      const res = await api.post(`/admin/payments/${paymentId}/verify`);
      if (res.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Pembayaran Dikonfirmasi!',
          text: `Pesanan ${orderNumber} kini berstatus LUNAS. Notifikasi real-time telah dikirimkan ke pelanggan.`,
          timer: 2000,
          showConfirmButton: false,
        });

        // Tutup modal jika sedang terbuka
        setSelectedFormData(null);
        setSelectedProofData(null);

        if (notifId) await markAsRead(notifId);
        if (fetchNotifications) fetchNotifications();
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Konfirmasi',
        text: err.response?.data?.message || 'Terjadi kesalahan sistem saat memverifikasi pembayaran.',
        confirmButtonColor: '#56351F',
      });
    } finally {
      if (notifId) setProcessingId(null);
    }
  };

  // Tolak Pembayaran Transfer
  const handleRejectPayment = async (notifOrData, e) => {
    if (e) e.stopPropagation();
    const data = notifOrData.data || notifOrData;
    const paymentId = data.payment_id || data.order_id;
    const orderNumber = data.order_number || '-';

    const { value: reason } = await Swal.fire({
      title: 'Tolak Bukti Transfer',
      text: `Masukkan alasan penolakan bukti transfer pesanan ${orderNumber}. Alasan ini akan dikirimkan kepada pelanggan untuk unggah ulang.`,
      input: 'textarea',
      inputLabel: 'Alasan Penolakan (Wajib Diisi)',
      inputPlaceholder: 'Contoh: Foto struk buram/tidak terbaca, nominal transfer kurang, atau dana belum masuk rekening...',
      inputValidator: (value) => {
        if (!value || value.trim().length < 5) {
          return 'Alasan penolakan wajib diisi minimal 5 karakter!';
        }
      },
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Tolak Pembayaran',
      cancelButtonText: 'Batal',
    });

    if (!reason) return;

    const notifId = notifOrData.id || null;
    if (notifId) setProcessingId(notifId);

    try {
      const res = await api.post(`/admin/payments/${paymentId}/reject`, { reason });
      if (res.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Bukti Transfer Ditolak',
          text: 'Pemberitahuan penolakan beserta alasan telah dikirimkan kepada pelanggan.',
          timer: 2000,
          showConfirmButton: false,
        });

        setSelectedFormData(null);
        setSelectedProofData(null);

        if (notifId) await markAsRead(notifId);
        if (fetchNotifications) fetchNotifications();
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menolak',
        text: err.response?.data?.message || 'Terjadi kesalahan saat memproses penolakan.',
        confirmButtonColor: '#56351F',
      });
    } finally {
      if (notifId) setProcessingId(null);
    }
  };

  // Filter & Search Logic
  const filteredNotifications = useMemo(() => {
    return notifications.filter((notif) => {
      const data = notif.data || {};
      const type = data.type || '';
      const isUnread = !notif.read_at;

      // Filter Tab
      if (activeTab === 'unread' && !isUnread) return false;
      if (activeTab === 'payment_proof' && type !== 'payment_proof_uploaded') return false;
      if (activeTab === 'order_new' && type !== 'new_order_placed' && !type.includes('order')) return false;

      // Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const orderNumber = (data.order_number || '').toLowerCase();
        const customerName = (data.customer_name || '').toLowerCase();
        const message = (data.message || '').toLowerCase();
        const title = (data.title || '').toLowerCase();

        return (
          orderNumber.includes(query) ||
          customerName.includes(query) ||
          message.includes(query) ||
          title.includes(query)
        );
      }

      return true;
    });
  }, [notifications, activeTab, searchQuery]);

  // Counts for tabs
  const countStats = useMemo(() => {
    let unread = 0;
    let paymentProof = 0;
    let newOrder = 0;

    notifications.forEach((n) => {
      if (!n.read_at) unread++;
      const t = n.data?.type || '';
      if (t === 'payment_proof_uploaded') paymentProof++;
      if (t === 'new_order_placed' || t.includes('order')) newOrder++;
    });

    return { total: notifications.length, unread, paymentProof, newOrder };
  }, [notifications]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-peach-100 gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-darkbrown tracking-tight">
              Pusat Notifikasi Admin
            </h1>
            {countStats.unread > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-peach-500 text-white text-xs font-bold animate-pulse">
                {countStats.unread} Baru
              </span>
            )}
          </div>
          <p className="text-xs text-darkbrown-400 mt-1">
            Kelola konfirmasi bukti transfer, pantau formulir checkout pelanggan, dan tindak lanjuti pesanan baru NIAL KITCHEN.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-cream-100 border border-peach-300 text-xs font-bold text-darkbrown hover:bg-peach-200 transition self-start sm:self-auto shadow-2xs"
          >
            <Check className="w-4 h-4 text-peach-dark" />
            Tandai Semua Dibaca
          </button>
        )}
      </div>

      {/* Control Bar: Filter Tabs & Search Box */}
      <div className="bg-white rounded-3xl p-3 sm:p-4 border border-peach-100 shadow-soft flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-darkbrown text-cream shadow-xs'
                : 'bg-cream-50 text-darkbrown-400 hover:bg-peach-100/70 hover:text-darkbrown'
            }`}
          >
            <span>Semua</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeTab === 'all' ? 'bg-cream/20 text-cream' : 'bg-peach-200/60 text-darkbrown'
            }`}>
              {countStats.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('unread')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'unread'
                ? 'bg-darkbrown text-cream shadow-xs'
                : 'bg-cream-50 text-darkbrown-400 hover:bg-peach-100/70 hover:text-darkbrown'
            }`}
          >
            <span>Belum Dibaca</span>
            {countStats.unread > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-peach-500 text-white font-bold">
                {countStats.unread}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('payment_proof')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'payment_proof'
                ? 'bg-darkbrown text-cream shadow-xs'
                : 'bg-cream-50 text-darkbrown-400 hover:bg-peach-100/70 hover:text-darkbrown'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Bukti Transfer</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeTab === 'payment_proof' ? 'bg-cream/20 text-cream' : 'bg-peach-200/60 text-darkbrown'
            }`}>
              {countStats.paymentProof}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('order_new')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'order_new'
                ? 'bg-darkbrown text-cream shadow-xs'
                : 'bg-cream-50 text-darkbrown-400 hover:bg-peach-100/70 hover:text-darkbrown'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Pesanan Baru</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              activeTab === 'order_new' ? 'bg-cream/20 text-cream' : 'bg-peach-200/60 text-darkbrown'
            }`}>
              {countStats.newOrder}
            </span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[220px] md:w-72">
          <Search className="w-4 h-4 text-darkbrown-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari no. order / nama pemesan..."
            className="w-full pl-9 pr-3 py-2 bg-cream-50 border border-peach-200 rounded-2xl text-xs text-darkbrown placeholder:text-darkbrown-300 focus:outline-none focus:border-peach-400 focus:bg-white transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-darkbrown-300 hover:text-darkbrown font-bold"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 sm:p-16 text-center text-darkbrown-300 space-y-3 border border-peach-100 shadow-soft">
            <Bell className="w-12 h-12 mx-auto text-peach-200 stroke-1" />
            <div>
              <p className="font-bold text-base text-darkbrown">Tidak Ada Notifikasi</p>
              <p className="text-xs text-darkbrown-400 mt-1">
                {searchQuery
                  ? `Tidak ada notifikasi yang cocok dengan kata kunci "${searchQuery}".`
                  : activeTab === 'unread'
                  ? 'Semua notifikasi telah dibaca.'
                  : 'Aktivitas baru pelanggan akan muncul di sini secara otomatis.'}
              </p>
            </div>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded-full bg-cream-100 border border-peach-200 text-xs font-bold text-darkbrown hover:bg-peach-200 transition"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        ) : (
          filteredNotifications.map((n) => {
            const isUnread = !n.read_at;
            const data = n.data || {};
            const isPaymentProof = data.type === 'payment_proof_uploaded';
            const status = data.payment_status || 'waiting_verification';
            const isWaiting = status === 'waiting_verification';
            const isVerified = status === 'verified' || status === 'paid';
            const isRejected = status === 'rejected';

            // CARD 1: NOTIFIKASI BUKTI TRANSFER DIUNGGAH (SPECIALIZED RICH CARD)
            if (isPaymentProof) {
              return (
                <div
                  key={n.id}
                  onClick={() => handleItemClick(n)}
                  className={`bg-white rounded-3xl border transition shadow-soft overflow-hidden group cursor-pointer ${
                    isUnread
                      ? 'border-peach-300 ring-2 ring-peach-100/70 bg-gradient-to-b from-peach-50/20 to-white'
                      : 'border-peach-100 hover:border-peach-200'
                  }`}
                >
                  {/* Card Header */}
                  <div className="p-4 sm:p-5 border-b border-peach-50 flex flex-wrap items-center justify-between gap-3 bg-cream-50/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-peach-200 text-darkbrown flex items-center justify-center shrink-0 shadow-2xs">
                        <CreditCard className="w-5 h-5 text-peach-dark" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-darkbrown">
                            Bukti Transfer Diunggah
                          </span>
                          {isUnread && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-peach-500 text-white animate-pulse">
                              Baru
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-xs font-bold text-peach-dark">
                            #{data.order_number || '-'}
                          </span>
                          <span className="text-darkbrown-200">•</span>
                          <span className="text-xs text-darkbrown-400 font-medium">
                            {data.customer_name || 'Pelanggan'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge & Timestamp */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          isVerified
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : isRejected
                            ? 'bg-red-100 text-red-800 border border-red-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {isVerified && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {isRejected && <XCircle className="w-3.5 h-3.5" />}
                        {isWaiting && <Clock className="w-3.5 h-3.5 animate-spin" />}
                        <span>
                          {isVerified
                            ? 'Lunas / Terkonfirmasi'
                            : isRejected
                            ? 'Bukti Ditolak'
                            : 'Menunggu Verifikasi'}
                        </span>
                      </span>

                      <span className="text-[11px] text-darkbrown-300 hidden sm:inline-flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(data.uploaded_at || n.created_at).toLocaleString('id-ID', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Card Body: Thumbnail & Details */}
                  <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    
                    {/* Thumbnail Preview with Lightbox Trigger */}
                    <div className="md:col-span-4 flex flex-col items-center">
                      {data.proof_image ? (
                        <div
                          onClick={(e) => handleOpenProofModal(n, e)}
                          className="relative w-full h-44 sm:h-48 rounded-2xl bg-cream-50 border-2 border-dashed border-peach-200 p-2 cursor-pointer group/thumb overflow-hidden flex items-center justify-center shadow-xs hover:border-peach-400 transition"
                          title="Klik untuk membuka lightbox preview & zoom"
                        >
                          <img
                            src={getImageUrl(data.proof_image)}
                            alt="Struk Transfer"
                            className="w-full h-full object-contain group-hover/thumb:scale-105 transition duration-300"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = '/images/pie-buah-main.svg';
                            }}
                          />
                          <div className="absolute inset-0 bg-darkbrown/40 opacity-0 group-hover/thumb:opacity-100 transition flex flex-col items-center justify-center gap-1 text-white text-xs font-bold backdrop-blur-2xs">
                            <Eye className="w-5 h-5 text-peach-300" />
                            <span>Buka Ukuran Penuh</span>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-44 rounded-2xl bg-gray-50 border border-dashed border-gray-300 flex flex-col items-center justify-center text-xs text-gray-400 p-4 text-center">
                          <AlertCircle className="w-6 h-6 mb-1 text-gray-400" />
                          <span>Berkas bukti belum tersedia</span>
                        </div>
                      )}
                      <span className="text-[10px] text-darkbrown-300 mt-2 text-center flex items-center gap-1">
                         Klik foto untuk perbesar & unduh berkas
                      </span>
                    </div>

                    {/* Supporting Payment Information Grid */}
                    <div className="md:col-span-8 space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        
                        <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100 space-y-0.5">
                          <span className="text-darkbrown-300 text-[10px] uppercase font-bold block">
                            Nama Pelanggan
                          </span>
                          <span className="font-bold text-darkbrown text-sm">
                            {data.customer_name || 'Pelanggan NIAL KITCHEN'}
                          </span>
                        </div>

                        <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100 space-y-0.5">
                          <span className="text-darkbrown-300 text-[10px] uppercase font-bold block">
                            Nominal yang Dibayar
                          </span>
                          <span className="font-serif font-black text-darkbrown text-base">
                            Rp{Number(data.amount || data.total_amount || 0).toLocaleString('id-ID')}
                          </span>
                        </div>

                        <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100 space-y-0.5">
                          <span className="text-darkbrown-300 text-[10px] uppercase font-bold block">
                            Rekening Tujuan Toko
                          </span>
                          <span className="font-mono font-bold text-darkbrown text-xs flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-peach-dark" />
                            {data.destination_account || 'BCA 3310782920 a.n. NIAL KITCHEN'}
                          </span>
                        </div>

                        <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100 space-y-0.5">
                          <span className="text-darkbrown-300 text-[10px] uppercase font-bold block">
                            Waktu Unggah Bukti
                          </span>
                          <span className="font-semibold text-darkbrown text-xs">
                            {new Date(data.uploaded_at || n.created_at).toLocaleString('id-ID', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </span>
                        </div>

                      </div>

                      {/* Audit History Trail */}
                      {isVerified && data.verified_by_name && (
                        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            Dikonfirmasi LUNAS oleh <strong>{data.verified_by_name}</strong>
                            {data.verified_at && ` pada ${new Date(data.verified_at).toLocaleString('id-ID')}`}.
                          </span>
                        </div>
                      )}

                      {isRejected && (
                        <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-xs text-red-800 space-y-1">
                          <div className="flex items-center gap-2 font-bold">
                            <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                            <span>
                              Ditolak oleh {data.verified_by_name || 'Admin'}
                              {data.verified_at && ` pada ${new Date(data.verified_at).toLocaleString('id-ID')}`}.
                            </span>
                          </div>
                          {data.rejection_reason && (
                            <p className="text-[11px] text-red-700 pl-6">
                              Alasan: "{data.rejection_reason}"
                            </p>
                          )}
                        </div>
                      )}

                      {/* Action Buttons Row */}
                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-peach-50">
                        {/* Tombol Lihat Formulir Lengkap Pesanan */}
                        <button
                          type="button"
                          onClick={(e) => handleOpenFormDataModal(n, e)}
                          className="px-3.5 py-2 rounded-xl bg-peach-100 hover:bg-peach-200 text-darkbrown font-bold text-xs flex items-center gap-1.5 transition shadow-2xs"
                        >
                          <FileText className="w-3.5 h-3.5 text-peach-dark" />
                          <span>Lihat Formulir Lengkap</span>
                        </button>

                        {/* Tombol Buka Bukti Ukuran Penuh */}
                        {data.proof_image && (
                          <button
                            type="button"
                            onClick={(e) => handleOpenProofModal(n, e)}
                            className="px-3.5 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 border border-peach-200 text-darkbrown font-bold text-xs flex items-center gap-1.5 transition"
                          >
                            <Eye className="w-3.5 h-3.5 text-peach-dark" />
                            <span>Lihat Bukti Transfer</span>
                          </button>
                        )}

                        {/* Tombol Aksi Verifikasi / Tolak (jika masih waiting) */}
                        {isWaiting && (
                          <div className="flex items-center gap-2 ml-auto">
                            <button
                              type="button"
                              onClick={(e) => handleConfirmPayment(n, e)}
                              disabled={processingId === n.id}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-2xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Konfirmasi Lunas</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => handleRejectPayment(n, e)}
                              disabled={processingId === n.id}
                              className="px-3.5 py-2 rounded-xl bg-red-100 hover:bg-red-200 text-red-800 disabled:opacity-50 font-bold text-xs flex items-center gap-1.5 transition"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Tolak</span>
                            </button>
                          </div>
                        )}

                        {/* Link ke halaman detail pesanan */}
                        <Link
                          to={`/admin/orders/${data.order_id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="p-2 rounded-xl hover:bg-peach-100 text-darkbrown-400 hover:text-darkbrown transition ml-auto"
                          title="Buka Halaman Pesanan"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>

                    </div>

                  </div>
                </div>
              );
            }

            // CARD 2: NOTIFIKASI PESANAN BARU & AKTIVITAS UMUM TOKO
            const hasOrderData = !!(data.order_id || data.order_number);

            return (
              <div
                key={n.id}
                onClick={() => handleItemClick(n)}
                className={`bg-white rounded-3xl p-4 sm:p-6 border transition cursor-pointer flex flex-col sm:flex-row gap-4 items-start justify-between shadow-soft ${
                  isUnread
                    ? 'border-peach-300 ring-2 ring-peach-100/70 bg-gradient-to-b from-peach-50/20 to-white'
                    : 'border-peach-100 hover:bg-cream-50/40'
                }`}
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <div
                    className={`mt-1 w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                      isUnread ? 'bg-peach-200 text-peach-dark' : 'bg-cream-100 text-darkbrown-300'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                  </div>

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-serif font-bold text-base text-darkbrown">
                        {formatNotificationTitle(data.title || 'Aktivitas Toko')}
                      </h4>
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full bg-peach-500 animate-pulse" />
                      )}
                      {data.order_number && (
                        <span className="font-mono text-xs font-bold text-peach-dark bg-peach-50 px-2 py-0.5 rounded-full border border-peach-200">
                          #{data.order_number}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-darkbrown-400 leading-relaxed">
                      {data.message}
                    </p>

                    {/* Metadata strip */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-darkbrown-300 pt-1">
                      <span className="flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(n.created_at).toLocaleString('id-ID', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>

                      {data.customer_name && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-peach-dark" />
                            {data.customer_name}
                          </span>
                        </>
                      )}

                      {data.total_amount && (
                        <>
                          <span>•</span>
                          <span className="font-bold text-darkbrown">
                            Rp{Number(data.total_amount).toLocaleString('id-ID')}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Action buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-peach-50 w-full sm:w-auto justify-end">
                  {hasOrderData && (
                    <button
                      type="button"
                      onClick={(e) => handleOpenFormDataModal(n, e)}
                      className="px-3.5 py-2 rounded-xl bg-peach-100 hover:bg-peach-200 text-darkbrown font-bold text-xs flex items-center gap-1.5 transition shadow-2xs"
                      title="Lihat seluruh data isian formulir checkout pemesan"
                    >
                      <FileText className="w-3.5 h-3.5 text-peach-dark" />
                      <span>Formulir Lengkap</span>
                    </button>
                  )}

                  {data.order_id && (
                    <Link
                      to={`/admin/orders/${data.order_id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="p-2 rounded-xl hover:bg-cream-100 border border-peach-200 text-darkbrown-400 hover:text-darkbrown transition"
                      title="Buka Detail Pesanan"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL 1: PREVIEW BUKTI TRANSFER DENGAN ZOOM & UNDUH */}
      <PaymentProofModal
        isOpen={!!selectedProofData}
        onClose={() => setSelectedProofData(null)}
        data={selectedProofData}
      />

      {/* MODAL 2: FORMULIR LENGKAP ISIAN CHECKOUT PELANGGAN */}
      <CustomerFormDataModal
        isOpen={!!selectedFormData}
        onClose={() => setSelectedFormData(null)}
        data={selectedFormData}
        onConfirmPayment={handleConfirmPayment}
        onRejectPayment={handleRejectPayment}
        onOpenProofModal={(formData) => setSelectedProofData(formData)}
      />

    </div>
  );
};
