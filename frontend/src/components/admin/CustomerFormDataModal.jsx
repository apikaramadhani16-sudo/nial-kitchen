import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  User,
  Phone,
  Mail,
  Calendar,
  Truck,
  Store,
  MapPin,
  ShoppingBag,
  CreditCard,
  FileText,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ZoomIn,
  Building2,
  Clock
} from 'lucide-react';
import { getImageUrl } from '../../utils/imageUrl';

export const CustomerFormDataModal = ({
  isOpen,
  onClose,
  data,
  onConfirmPayment,
  onRejectPayment,
  onOpenProofModal
}) => {
  const [expandNotes, setExpandNotes] = useState(false);
  const [expandAddress, setExpandAddress] = useState(false);

  if (!isOpen || !data) return null;

  const orderNumber = data.order_number || data.order?.order_number || '-';
  const customerName = data.customer_name || data.order?.customer_name || 'Pelanggan';
  const phone = data.customer_phone || data.order?.customer_phone || '-';
  const email = data.customer_email || data.order?.customer_email || '-';
  const neededDate = data.needed_date || data.order?.needed_date || '-';
  const deliveryMethod = data.delivery_method || data.order?.delivery_method || 'pickup';
  const customerNotes = data.customer_notes || data.order?.customer_notes || '';
  const subtotal = data.subtotal || data.order?.subtotal || 0;
  const deliveryFee = data.delivery_fee || data.order?.delivery_fee || 0;
  const totalAmount = data.total_amount || data.amount || data.order?.total_amount || 0;
  const paymentMethod = data.payment_method || data.order?.payment_method || 'transfer';
  const paymentStatus = data.payment_status || data.order?.payment_status || 'waiting_verification';
  const orderStatus = data.order_status || data.order?.status || 'pending';
  const address = data.address || data.order?.address || null;
  const items = data.items || data.order?.items || [];
  const proofImage = data.proof_image || data.order?.payment?.proof_image || null;
  const orderId = data.order_id || data.order?.id;

  const isDelivery = deliveryMethod === 'delivery';
  const isWaiting = paymentStatus === 'waiting_verification';
  const isPaid = paymentStatus === 'paid' || paymentStatus === 'verified';
  const isRejected = paymentStatus === 'rejected';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-peach-200 relative text-darkbrown"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-peach-100 flex items-center justify-between bg-cream-50/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-lg text-darkbrown">
                Formulir Lengkap Pemesanan Pelanggan
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-peach-200 text-darkbrown">
                #{orderNumber}
              </span>
            </div>
            <p className="text-xs text-darkbrown-400 mt-0.5">
              Seluruh data yang diisi pelanggan pada formulir checkout pesanan NIAL KITCHEN.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white border border-peach-200 hover:bg-peach-100 text-darkbrown transition"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Section 1: Customer Profile */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-darkbrown flex items-center gap-2 pb-2 border-b border-peach-50">
              <User className="w-4 h-4 text-peach-dark" />
              1. Identitas & Kontak Pemesan
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100">
                <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-1">
                  Nama Lengkap
                </span>
                <span className="font-bold text-sm text-darkbrown">{customerName}</span>
              </div>

              <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100">
                <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-1">
                  Nomor WhatsApp
                </span>
                <a
                  href={`https://wa.me/${phone.replace(/^0/, '62')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-sm text-sage-dark hover:underline flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {phone}
                </a>
              </div>

              <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100">
                <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-1">
                  Alamat Email
                </span>
                <span className="font-bold text-xs text-darkbrown break-all">{email}</span>
              </div>
            </div>
          </div>

          {/* Section 2: Schedule & Fulfillment Method */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-darkbrown flex items-center gap-2 pb-2 border-b border-peach-50">
              <Calendar className="w-4 h-4 text-peach-dark" />
              2. Jadwal & Metode Penerimaan
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-0.5">
                    Tanggal Pesanan Dibutuhkan
                  </span>
                  <span className="font-bold text-sm text-darkbrown">{neededDate}</span>
                </div>
                <span className="text-[11px] font-semibold text-sage-dark bg-sage-50 px-2.5 py-1 rounded-full border border-sage-200">
                  Maksimal H-1 Fresh
                </span>
              </div>

              <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-darkbrown-300 uppercase font-bold block mb-0.5">
                    Metode Pengambilan
                  </span>
                  <span className="font-bold text-sm text-darkbrown">
                    {isDelivery ? 'Antar Kurir ke Rumah' : 'Ambil Sendiri di Dapur'}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-xl bg-peach-100 flex items-center justify-center text-peach-dark">
                  {isDelivery ? <Truck className="w-4 h-4" /> : <Store className="w-4 h-4" />}
                </div>
              </div>
            </div>

            {/* If Delivery: Full Address Form Data */}
            {isDelivery && address && (
              <div className="p-4 bg-cream-50/90 rounded-2xl border border-peach-200 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-darkbrown">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-peach-dark" />
                    Alamat Pengantaran Lengkap (Malang, Jatim):
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandAddress(!expandAddress)}
                    className="text-[11px] text-peach-dark hover:underline flex items-center gap-1"
                  >
                    {expandAddress ? 'Ringkas' : 'Rincian Lengkap'}
                    {expandAddress ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <p className="font-medium text-darkbrown leading-relaxed">
                  {address.street_name}
                  {address.house_number ? ` No. ${address.house_number}` : ''}
                  {address.rt ? `, RT ${address.rt}` : ''}
                  {address.rw ? `/RW ${address.rw}` : ''}
                  , Kel. {address.subdistrict}, Kec. {address.district}, {address.city}, {address.province}
                  {address.postal_code ? ` (${address.postal_code})` : ''}
                </p>

                {expandAddress && (
                  <div className="pt-2 border-t border-peach-100 grid grid-cols-2 gap-2 text-[11px] text-darkbrown-400">
                    <div><strong>Patokan / Landmark:</strong> {address.landmark || '-'}</div>
                    <div><strong>Catatan Alamat:</strong> {address.notes || '-'}</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 3: Ordered Products & Toppings */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-darkbrown flex items-center gap-2 pb-2 border-b border-peach-50">
              <ShoppingBag className="w-4 h-4 text-peach-dark" />
              3. Rincian Pie Buah & 3 Pilihan Topping
            </h4>

            <div className="bg-cream-50/50 rounded-2xl border border-peach-100 divide-y divide-peach-100 overflow-hidden text-xs">
              {items.map((it, idx) => (
                <div key={idx} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <span className="font-bold text-darkbrown text-sm">
                      {it.quantity}x {it.product_name || 'Pie Buah NIAL KITCHEN'}
                    </span>
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[10px] text-darkbrown-300 font-semibold">Topping:</span>
                      {it.toppings?.map((t, tidx) => (
                        <span
                          key={tidx}
                          className="px-2 py-0.5 rounded-full bg-peach-100 text-darkbrown text-[10px] font-bold border border-peach-200"
                        >
                          {typeof t === 'string' ? t.replace('Potongan Buah ', '') : t.topping_name?.replace('Potongan Buah ', '')}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-darkbrown-300 block">@ Rp{(it.unit_price || 3000).toLocaleString('id-ID')}</span>
                    <span className="font-serif font-bold text-sm text-darkbrown">
                      Rp{(it.subtotal || (it.unit_price || 3000) * it.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="p-3.5 bg-cream-50 rounded-xl border border-peach-100 space-y-1.5 text-xs">
              <div className="flex justify-between text-darkbrown-400">
                <span>Subtotal Produk:</span>
                <span className="font-semibold text-darkbrown">Rp{subtotal.toLocaleString('id-ID')}</span>
              </div>
              {isDelivery && (
                <div className="flex justify-between text-darkbrown-400">
                  <span>Ongkos Kirim Kurir (Malang):</span>
                  <span className="font-semibold text-darkbrown">Rp{deliveryFee.toLocaleString('id-ID')}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-1.5 border-t border-peach-100 font-bold text-sm">
                <span className="text-darkbrown uppercase">Total Pembayaran:</span>
                <span className="font-serif font-black text-base text-darkbrown">
                  Rp{totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>

          {/* Section 4: Customer Special Notes with Expand */}
          {customerNotes && (
            <div className="space-y-2">
              <h4 className="font-serif font-bold text-sm text-darkbrown flex items-center gap-2">
                <FileText className="w-4 h-4 text-peach-dark" />
                4. Catatan Khusus dari Pembeli
              </h4>
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
                <p className={expandNotes ? '' : 'line-clamp-2'}>"{customerNotes}"</p>
                {customerNotes.length > 100 && (
                  <button
                    type="button"
                    onClick={() => setExpandNotes(!expandNotes)}
                    className="text-[11px] font-bold text-amber-800 underline mt-1"
                  >
                    {expandNotes ? 'Sembunyikan' : 'Baca Selengkapnya'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Section 5: Payment & Proof Preview */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-sm text-darkbrown flex items-center gap-2 pb-2 border-b border-peach-50">
              <CreditCard className="w-4 h-4 text-peach-dark" />
              5. Informasi Pembayaran & Bukti Transfer
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100 space-y-1">
                <span className="text-[10px] text-darkbrown-300 uppercase font-bold block">
                  Metode Pembayaran
                </span>
                <span className="font-bold text-darkbrown">
                  {paymentMethod === 'transfer' ? 'Transfer Bank BCA' : 'Bayar Tunai di Tempat'}
                </span>
                {paymentMethod === 'transfer' && (
                  <p className="text-[11px] text-darkbrown-400">
                    BCA 3310782920 a.n. NIAL KITCHEN
                  </p>
                )}
              </div>

              <div className="p-3 bg-cream-50/70 rounded-xl border border-peach-100 space-y-1">
                <span className="text-[10px] text-darkbrown-300 uppercase font-bold block">
                  Status Pembayaran
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-bold text-xs ${
                    isPaid ? 'text-emerald-700' : isRejected ? 'text-red-700' : 'text-amber-700'
                  }`}
                >
                  {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : isRejected ? <XCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                  {isPaid ? 'Lunas / Terverifikasi' : isRejected ? 'Bukti Ditolak' : 'Menunggu Konfirmasi'}
                </span>
              </div>
            </div>

            {/* Payment Proof Preview Box */}
            {paymentMethod === 'transfer' && (
              <div className="p-4 bg-cream-50/90 rounded-2xl border border-peach-200 flex flex-col sm:flex-row items-center gap-4">
                {proofImage ? (
                  <div
                    onClick={() => onOpenProofModal && onOpenProofModal(data)}
                    className="relative w-28 h-28 rounded-xl bg-white border border-peach-200 p-1 shrink-0 cursor-pointer group overflow-hidden flex items-center justify-center shadow-xs"
                    title="Klik untuk melihat ukuran penuh"
                  >
                    <img
                      src={getImageUrl(proofImage)}
                      alt="Struk Transfer"
                      className="w-full h-full object-contain group-hover:scale-105 transition"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/images/pie-buah-main.svg';
                      }}
                    />
                    <div className="absolute inset-0 bg-darkbrown/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-bold">
                      <ZoomIn className="w-5 h-5 text-peach-300" />
                    </div>
                  </div>
                ) : (
                  <div className="w-28 h-28 rounded-xl bg-gray-100 border border-gray-200 flex flex-col items-center justify-center text-xs text-gray-400 p-2 text-center shrink-0">
                    <AlertCircle className="w-6 h-6 mb-1 text-gray-300" />
                    <span className="text-[10px]">Belum ada struk</span>
                  </div>
                )}

                <div className="flex-1 space-y-2 text-xs">
                  <div>
                    <h5 className="font-bold text-darkbrown">Foto Bukti Transfer Pelanggan</h5>
                    <p className="text-[11px] text-darkbrown-400">
                      {proofImage
                        ? 'Pelanggan telah mengunggah bukti pembayaran. Periksa nomor referensi, tanggal, dan nominal.'
                        : 'Pelanggan belum mengunggah berkas foto bukti transfer.'}
                    </p>
                  </div>

                  {proofImage && onOpenProofModal && (
                    <button
                      type="button"
                      onClick={() => onOpenProofModal(data)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-peach-200 text-darkbrown font-bold text-xs hover:bg-peach-100 transition shadow-2xs"
                    >
                      <ZoomIn className="w-3.5 h-3.5 text-peach-dark" />
                      Periksa Bukti Ukuran Penuh / Unduh
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-peach-100 bg-cream-50/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {isWaiting && onConfirmPayment && (
              <button
                type="button"
                onClick={() => onConfirmPayment(data)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                Konfirmasi Lunas
              </button>
            )}

            {isWaiting && onRejectPayment && (
              <button
                type="button"
                onClick={() => onRejectPayment(data)}
                className="px-4 py-2.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-800 font-bold text-xs flex items-center gap-1.5 transition"
              >
                <XCircle className="w-4 h-4" />
                Tolak Bukti
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {orderId && (
              <Link
                to={`/admin/orders/${orderId}`}
                className="px-4 py-2.5 rounded-xl bg-darkbrown text-cream hover:bg-darkbrown-600 font-bold text-xs flex items-center gap-1.5 transition shadow-xs"
              >
                <ExternalLink className="w-3.5 h-3.5 text-peach-300" />
                Buka Halaman Rincian Pesanan
              </Link>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white border border-peach-200 text-darkbrown hover:bg-peach-100 font-bold text-xs transition"
            >
              Tutup
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
