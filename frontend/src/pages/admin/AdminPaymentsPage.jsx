import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  CreditCard,
  CheckCircle,
  XCircle,
  Eye,
  ZoomIn,
  AlertCircle,
  Clock,
  User,
  ShoppingBag,
  RefreshCw,
  X
} from 'lucide-react';
import Swal from 'sweetalert2';
import { getImageUrl } from '../../utils/imageUrl';

export const AdminPaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProof, setSelectedProof] = useState(null); // Modal viewing proof
  const [activeTab, setActiveTab] = useState('waiting_verification'); // waiting_verification, verified, rejected, all

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/payments?status=${activeTab}`);
      if (res.data.success) {
        setPayments(res.data.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [activeTab]);

  const handleVerify = async (payment) => {
    const result = await Swal.fire({
      title: 'Verifikasi Pembayaran Lunas?',
      text: `Pastikan dana sebesar Rp${payment.amount.toLocaleString('id-ID')} telah benar-benar masuk ke rekening BCA toko.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#22C55E',
      cancelButtonColor: '#56351F',
      confirmButtonText: 'Ya, Uang Sudah Masuk (LUNAS)',
      cancelButtonText: 'Batal',
    });

    if (!result.isConfirmed) return;

    try {
      const res = await api.post(`/admin/payments/${payment.id}/verify`);
      if (res.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Berhasil Diverifikasi',
          text: 'Status pembayaran diubah menjadi LUNAS. Notifikasi telah dikirim ke pelanggan.',
          timer: 2000,
          showConfirmButton: false,
        });
        setSelectedProof(null);
        fetchPayments();
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal',
        text: err.response?.data?.message || 'Terjadi kesalahan.',
        confirmButtonColor: '#56351F',
      });
    }
  };

  const handleReject = async (payment) => {
    const { value: reason } = await Swal.fire({
      title: 'Tolak Pembayaran',
      input: 'textarea',
      inputLabel: 'Alasan Penolakan (Wajib Diisi)',
      inputPlaceholder: 'Contoh: Nama pengirim tidak sesuai, struk tidak terbaca, atau dana belum masuk rekening...',
      inputValidator: (value) => {
        if (!value || value.trim().length < 5) {
          return 'Harap masukkan alasan penolakan minimal 5 karakter!';
        }
      },
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Tolak Pembayaran',
      cancelButtonText: 'Batal',
    });

    if (!reason) return;

    try {
      const res = await api.post(`/admin/payments/${payment.id}/reject`, { reason });
      if (res.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Pembayaran Ditolak',
          text: 'Pemberitahuan penolakan beserta alasan telah dikirimkan ke pelanggan.',
          timer: 2000,
          showConfirmButton: false,
        });
        setSelectedProof(null);
        fetchPayments();
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal',
        text: err.response?.data?.message || 'Terjadi kesalahan.',
        confirmButtonColor: '#56351F',
      });
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-peach-100 gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-darkbrown tracking-tight">
            Verifikasi Transfer Pembayaran
          </h1>
          <p className="text-xs text-darkbrown-400 mt-0.5">
            Periksa keabsahan bukti transfer bank BCA sebelum menandai transaksi sebagai Lunas.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-cream-100 rounded-2xl border border-peach-200 overflow-x-auto max-w-full">
          {[
            { key: 'waiting_verification', label: 'Menunggu' },
            { key: 'verified', label: 'Lunas' },
            { key: 'rejected', label: 'Ditolak' },
            { key: 'all', label: 'Semua' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap shrink-0 transition ${activeTab === tab.key
                ? 'bg-darkbrown text-cream shadow-xs'
                : 'text-darkbrown-400 hover:text-darkbrown'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Proofs Grid / Cards */}
      {loading ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-peach-100">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-peach-300 border-t-darkbrown mx-auto mb-2" />
          <p className="text-xs text-darkbrown-300">Memuat data bukti transfer...</p>
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-peach-100 shadow-soft space-y-2">
          <CreditCard className="w-12 h-12 text-peach-300 mx-auto mb-2" />
          <h3 className="font-serif font-bold text-lg text-darkbrown">Tidak Ada Bukti Transfer</h3>
          <p className="text-xs text-darkbrown-400">
            Tidak ada transaksi transfer yang memerlukan pemeriksaan pada kategori ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {payments.map((p) => {
            const ord = p.order;
            const isWaiting = p.status === 'waiting_verification';
            return (
              <div
                key={p.id}
                className="bg-white rounded-3xl border border-peach-100 shadow-soft p-5 flex flex-col justify-between space-y-4 hover:shadow-card transition"
              >
                <div>

                  {/* Status & Date */}
                  <div className="flex items-center justify-between pb-3 border-b border-peach-50 text-xs">
                    <span className="font-mono font-bold text-darkbrown">
                      {ord?.order_number}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'verified'
                      ? 'bg-emerald-100 text-emerald-800'
                      : p.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800 animate-pulse'
                      }`}>
                      {p.status === 'verified' ? 'Lunas' : p.status === 'rejected' ? 'Ditolak' : 'Menunggu Verifikasi'}
                    </span>
                  </div>

                  {/* Customer & Nominal */}
                  <div className="pt-3 space-y-2 text-xs">
                    <div>
                      <span className="text-darkbrown-300 block">Nama Pembeli</span>
                      <span className="font-bold text-darkbrown text-sm">{ord?.customer_name}</span>
                    </div>

                    <div className="flex justify-between items-baseline">
                      <div>
                        <span className="text-darkbrown-300 block">Nominal Ditransfer</span>
                        <span className="font-serif font-black text-xl text-darkbrown">
                          Rp{p.amount.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <span className="text-[10px] text-darkbrown-400">
                        {p.payment_date ? new Date(p.payment_date).toLocaleDateString('id-ID') : '-'}
                      </span>
                    </div>
                  </div>

                  {/* Thumbnail Image Box */}
                  <div className="mt-4">
                    {p.proof_image ? (
                      <div
                        onClick={() => setSelectedProof(p)}
                        className="relative w-full h-44 rounded-2xl overflow-hidden bg-cream-50 border border-peach-200 cursor-pointer group flex items-center justify-center p-2"
                      >
                        <img
                          src={getImageUrl(p.proof_image)}
                          alt="Bukti Transfer"
                          className="w-full h-full object-contain group-hover:scale-105 transition"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/images/pie-buah-main.svg';
                          }}
                        />
                        <div className="absolute inset-0 bg-darkbrown/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 text-white text-xs font-bold">
                          <ZoomIn className="w-4 h-4" />
                          Klik untuk Perbesar
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-32 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-center text-xs text-gray-400">
                        Belum ada foto struk
                      </div>
                    )}
                  </div>

                  {p.rejection_reason && (
                    <div className="mt-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-800">
                      <strong>Alasan Tolak:</strong> {p.rejection_reason}
                    </div>
                  )}
                </div>

                {/* Actions */}
                {isWaiting && (
                  <div className="pt-3 border-t border-peach-50 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleReject(p)}
                      className="py-2.5 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      Tolak
                    </button>
                    <button
                      onClick={() => handleVerify(p)}
                      className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Setujui Lunas
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Zoom Review */}
      {selectedProof && (
        <div className="fixed inset-0 bg-darkbrown/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-peach-200 shadow-2xl relative animate-in zoom-in-95 duration-200">

            <button
              onClick={() => setSelectedProof(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-cream-100 text-darkbrown hover:bg-peach-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-xl text-darkbrown">
                Pemeriksaan Bukti Transfer #{selectedProof.order?.order_number}
              </span>
            </div>

            {/* Large Image View */}
            <div className="w-full max-h-[50vh] rounded-2xl overflow-hidden bg-cream-50 border border-peach-200 p-2 flex items-center justify-center">
              <img
                src={getImageUrl(selectedProof.proof_image)}
                alt="Bukti Transfer Penuh"
                className="max-h-[48vh] w-auto object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/images/pie-buah-main.svg';
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-cream-50 p-4 rounded-2xl border border-peach-100">
              <div>
                <span className="text-darkbrown-300 block">Nama Pelanggan</span>
                <span className="font-bold text-darkbrown">{selectedProof.order?.customer_name}</span>
              </div>
              <div>
                <span className="text-darkbrown-300 block">Nomor WhatsApp</span>
                <span className="font-bold text-darkbrown">{selectedProof.order?.customer_phone}</span>
              </div>
              <div>
                <span className="text-darkbrown-300 block">Nominal yang Harus Dibayar</span>
                <span className="font-bold text-base text-darkbrown">
                  Rp{selectedProof.amount?.toLocaleString('id-ID')}
                </span>
              </div>
              <div>
                <span className="text-darkbrown-300 block">Waktu Unggah Struk</span>
                <span className="font-semibold text-darkbrown">
                  {selectedProof.payment_date ? new Date(selectedProof.payment_date).toLocaleString('id-ID') : '-'}
                </span>
              </div>
            </div>

            {selectedProof.status === 'waiting_verification' && (
              <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-2">
                <button
                  onClick={() => handleReject(selectedProof)}
                  className="w-full sm:flex-1 py-3.5 rounded-full bg-red-100 text-red-800 hover:bg-red-200 text-xs font-bold transition flex items-center justify-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Tolak Pembayaran (Ada Masalah)
                </button>
                <button
                  onClick={() => handleVerify(selectedProof)}
                  className="w-full sm:flex-1 py-3.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition flex items-center justify-center gap-2 shadow-md"
                >
                  <CheckCircle className="w-4 h-4" />
                  Setujui Pembayaran (LUNAS)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
