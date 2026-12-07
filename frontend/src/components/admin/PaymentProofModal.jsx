import React, { useState, useEffect } from 'react';
import {
  X,
  AlertCircle,
  FileText,
  Clock,
  User,
  CreditCard,
  Building2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { getImageUrl } from '../../utils/imageUrl';

export const PaymentProofModal = ({ isOpen, onClose, data }) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [isOpen, data]);

  if (!isOpen || !data) return null;

  const proofImage = data.proof_image || data.payment?.proof_image;
  const resolvedImageUrl = getImageUrl(proofImage);
  const orderNumber = data.order_number || data.order?.order_number || '-';
  const customerName = data.customer_name || data.order?.customer_name || 'Pelanggan';
  const amount = data.total_amount || data.amount || data.order?.total_amount || 0;
  const paymentDate = data.payment_date || data.uploaded_at || data.payment?.payment_date;
  const status = data.payment_status || data.payment?.status || 'waiting_verification';
  const verifierName = data.verified_by_name || data.payment?.verifier?.name;
  const verifiedAt = data.verified_at || data.payment?.verified_at;
  const rejectionReason = data.rejection_reason || data.payment?.rejection_reason;
  const destinationAccount = data.destination_account || 'BCA 3310782920 a.n. NIAL KITCHEN';

  const isVerified = status === 'verified' || status === 'paid';
  const isRejected = status === 'rejected';
  const isWaiting = status === 'waiting_verification';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-peach-200 relative"
      >
        {/* Header Toolbar */}
        <div className="px-5 sm:px-6 py-4 border-b border-peach-100 flex items-center justify-between bg-cream-50 gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-peach-dark shrink-0" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-darkbrown truncate">
                Bukti Transfer #{orderNumber}
              </h3>
            </div>
            <p className="text-xs text-darkbrown-400 truncate mt-0.5">
              Pemesan: <strong>{customerName}</strong>
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition ml-1"
              title="Tutup Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Layout: Image Viewport + Order Metadata */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px]">
            
            {/* Left / Top: Image Viewport with Error Handling */}
            <div className="lg:col-span-7 bg-stone-900/95 p-4 sm:p-6 flex items-center justify-center min-h-[320px] overflow-hidden relative">
              {!proofImage ? (
                /* Case 1: No Proof Uploaded */
                <div className="text-center p-8 bg-stone-800/80 rounded-2xl border border-stone-700 max-w-sm text-stone-300 space-y-3">
                  <AlertCircle className="w-12 h-12 text-peach-400 mx-auto" />
                  <h4 className="font-serif font-bold text-base text-white">
                    Belum Ada Bukti Pembayaran
                  </h4>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    Pelanggan belum mengunggah foto struk/bukti transfer bank untuk pesanan ini atau pesanan menggunakan metode pembayaran tunai di tempat.
                  </p>
                </div>
              ) : imageError ? (
                /* Case 2: Image Fails to Load / Corrupted */
                <div className="text-center p-8 bg-stone-800/80 rounded-2xl border border-red-500/30 max-w-sm text-stone-300 space-y-3">
                  <XCircle className="w-12 h-12 text-red-400 mx-auto" />
                  <h4 className="font-serif font-bold text-base text-white">
                    Berkas Bukti Transfer Gagal Dimuat
                  </h4>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    File bukti transfer tidak dapat ditampilkan atau tautan file rusak. Pastikan berkas tersimpan dengan benar di server.
                  </p>
                  <button
                    onClick={() => setImageError(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-700 hover:bg-stone-600 text-white text-xs font-bold transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Coba Muat Ulang
                  </button>
                </div>
              ) : (
                /* Case 3: Image Loaded Successfully */
                <img
                  src={resolvedImageUrl}
                  alt={`Bukti Transfer ${orderNumber}`}
                  onError={() => setImageError(true)}
                  className="max-h-[60vh] max-w-full w-auto object-contain rounded-xl shadow-2xl border border-white/20"
                />
              )}
            </div>

            {/* Right / Bottom: Order & Transaction Details */}
            <div className="lg:col-span-5 p-5 sm:p-6 bg-white flex flex-col justify-between space-y-4 border-t lg:border-t-0 lg:border-l border-peach-100">
              <div className="space-y-4">
                
                {/* Status Badge Banner */}
                <div className="flex items-center justify-between pb-3 border-b border-peach-50">
                  <span className="text-xs text-darkbrown-300 font-bold uppercase">Status Bukti:</span>
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                      isVerified
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : isRejected
                        ? 'bg-red-100 text-red-800 border border-red-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {isVerified && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {isRejected && <XCircle className="w-3.5 h-3.5" />}
                    {isWaiting && <Clock className="w-3.5 h-3.5" />}
                    <span>
                      {isVerified
                        ? 'Lunas / Diverifikasi'
                        : isRejected
                        ? 'Bukti Ditolak'
                        : 'Menunggu Verifikasi'}
                    </span>
                  </span>
                </div>

                {/* Detail Information Fields */}
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100">
                    <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-0.5">
                      Nomor Pesanan (Order ID)
                    </span>
                    <span className="font-mono font-bold text-sm text-darkbrown">{orderNumber}</span>
                  </div>

                  <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100">
                    <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-0.5">
                      Nama Pelanggan
                    </span>
                    <span className="font-bold text-darkbrown text-sm">{customerName}</span>
                  </div>

                  <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-0.5">
                        Nominal Harus Dibayar
                      </span>
                      <span className="font-serif font-black text-darkbrown text-base">
                        Rp{amount.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      Transfer Bank BCA
                    </span>
                  </div>

                  <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100">
                    <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-0.5">
                      Rekening Tujuan Pembayaran
                    </span>
                    <span className="font-mono font-bold text-xs text-darkbrown flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-peach-dark" />
                      {destinationAccount}
                    </span>
                  </div>

                  <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100">
                    <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-0.5">
                      Waktu Unggah Struk
                    </span>
                    <span className="font-semibold text-darkbrown text-xs flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-darkbrown-300" />
                      {paymentDate
                        ? new Date(paymentDate).toLocaleString('id-ID', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })
                        : 'Belum diunggah'}
                    </span>
                  </div>
                </div>

                {/* Audit Trail Note */}
                {isVerified && verifierName && (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Diverifikasi oleh <strong>{verifierName}</strong>
                      {verifiedAt && ` pada ${new Date(verifiedAt).toLocaleString('id-ID')}`}.
                    </span>
                  </div>
                )}

                {isRejected && rejectionReason && (
                  <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-xs text-red-800 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold">
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>Alasan Penolakan:</span>
                    </div>
                    <p className="text-[11px] text-red-700 italic pl-5">"{rejectionReason}"</p>
                  </div>
                )}

              </div>

              {/* Modal Footer Controls */}
              <div className="pt-2 border-t border-peach-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 rounded-xl bg-cream-100 text-darkbrown hover:bg-peach-100 font-bold text-xs transition"
                >
                  Tutup Rincian Bukti
                </button>
              </div>

            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
