import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getImageUrl } from '../../utils/imageUrl';
import {
  formatNotificationTitle,
  getOrderStatusInfo,
  getPaymentStatusInfo,
} from '../../utils/notificationFormat';
import {
  X,
  Bell,
  Clock,
  ShoppingBag,
  CreditCard,
  Truck,
  Store,
  MapPin,
  Calendar,
  FileText,
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ZoomIn,
  User,
} from 'lucide-react';

export const NotificationDetailModal = ({ notification, onClose }) => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [proofExpanded, setProofExpanded] = useState(false);

  useEffect(() => {
    setProofExpanded(false);
  }, [notification?.id]);

  useEffect(() => {
    if (!notification) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [notification, onClose]);

  if (!notification) return null;

  const data = notification.data || {};
  const title = formatNotificationTitle(data.title);
  const type = data.type || '';
  const hasOrderData = !!(data.order_id || data.order_number);

  const orderStatusInfo = getOrderStatusInfo(data.order_status || data.status);
  const paymentStatusInfo = getPaymentStatusInfo(data.payment_status);

  const isDelivery = data.delivery_method === 'delivery';
  const proofUrl = data.proof_image ? getImageUrl(data.proof_image) : '';

  const getHeaderIcon = () => {
    if (type.includes('payment_verified')) {
      return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
    }
    if (type.includes('payment_rejected')) {
      return <XCircle className="w-5 h-5 text-red-600" />;
    }
    if (type.includes('payment')) {
      return <CreditCard className="w-5 h-5 text-peach-dark" />;
    }
    if (hasOrderData) {
      return <ShoppingBag className="w-5 h-5 text-peach-dark" />;
    }
    return <Bell className="w-5 h-5 text-peach-dark" />;
  };

  const getActionUrl = () => {
    if (isAdmin && data.order_id) {
      return `/admin/orders/${data.order_id}`;
    }
    if (data.order_number) {
      return `/orders/track?code=${encodeURIComponent(data.order_number)}`;
    }
    if (data.url && !data.url.startsWith('/orders/NK-')) {
      return data.url;
    }
    return '/orders';
  };

  const handleOpenOrderPage = () => {
    const targetUrl = getActionUrl();
    onClose();
    navigate(targetUrl);
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-darkbrown/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-detail-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-peach-200 text-darkbrown"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-peach-100 bg-cream-50/90 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-peach-100 border border-peach-200 flex items-center justify-center shrink-0 mt-0.5">
              {getHeaderIcon()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="notif-detail-title"
                  className="font-serif font-bold text-base sm:text-lg text-darkbrown leading-snug"
                >
                  {title}
                </h3>
                {data.order_number && (
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-peach-100 text-peach-dark border border-peach-200">
                    #{data.order_number}
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-darkbrown-300 flex items-center gap-1.5 mt-1">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {new Date(notification.created_at).toLocaleString('id-ID', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  })}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white border border-peach-200 text-darkbrown-400 hover:text-darkbrown hover:bg-peach-100 transition shrink-0"
            aria-label="Tutup detail notifikasi"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Full Message Panel */}
          <div className="p-4 rounded-2xl bg-peach-50/60 border border-peach-200 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-peach-dark block">
              Pesan Pemberitahuan
            </span>
            <p className="text-xs sm:text-sm text-darkbrown leading-relaxed whitespace-pre-line">
              {data.message || 'Tidak ada detail pesan tambahan.'}
            </p>
          </div>

          {/* Rejection Reason Alert */}
          {data.payment_status === 'rejected' && data.rejection_reason && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Alasan Penolakan Bukti Transfer:</span>
                <p className="mt-0.5 leading-relaxed">{data.rejection_reason}</p>
              </div>
            </div>
          )}

          {/* Related Order Details */}
          {hasOrderData && (
            <div className="space-y-4">
              {/* Status & Schedule Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {data.order_status && (
                  <div className="p-3 rounded-2xl bg-cream-50/70 border border-peach-100 flex items-center justify-between gap-2">
                    <span className="text-darkbrown-300 font-semibold">Status Pesanan</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${orderStatusInfo.className}`}>
                      {orderStatusInfo.label}
                    </span>
                  </div>
                )}

                {data.payment_status && (
                  <div className="p-3 rounded-2xl bg-cream-50/70 border border-peach-100 flex items-center justify-between gap-2">
                    <span className="text-darkbrown-300 font-semibold">Status Bayar</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${paymentStatusInfo.className}`}>
                      {paymentStatusInfo.label}
                    </span>
                  </div>
                )}

                {data.customer_name && (
                  <div className="p-3 rounded-2xl bg-cream-50/70 border border-peach-100 flex items-center justify-between gap-2">
                    <span className="text-darkbrown-300 font-semibold flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-peach-dark" />
                      Pemesan
                    </span>
                    <span className="font-bold text-darkbrown text-right truncate">
                      {data.customer_name}
                    </span>
                  </div>
                )}

                {data.needed_date && (
                  <div className="p-3 rounded-2xl bg-cream-50/70 border border-peach-100 flex items-center justify-between gap-2">
                    <span className="text-darkbrown-300 font-semibold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-peach-dark" />
                      Tgl Dibutuhkan
                    </span>
                    <span className="font-bold text-darkbrown">{data.needed_date}</span>
                  </div>
                )}
              </div>

              {/* Delivery / Pickup Info */}
              {data.delivery_method && (
                <div className="p-3.5 rounded-2xl bg-cream-50/70 border border-peach-100 text-xs space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-darkbrown">
                    {isDelivery ? (
                      <>
                        <Truck className="w-4 h-4 text-peach-dark shrink-0" />
                        <span>Diantar Kurir ke Alamat</span>
                      </>
                    ) : (
                      <>
                        <Store className="w-4 h-4 text-peach-dark shrink-0" />
                        <span>Ambil Sendiri di Toko NIAL KITCHEN Malang</span>
                      </>
                    )}
                  </div>

                  {isDelivery && data.address && (
                    <div className="text-darkbrown-400 pl-6 space-y-1 leading-relaxed">
                      <p className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-peach-dark shrink-0 mt-0.5" />
                        <span>
                          {data.address.street_name}
                          {data.address.house_number ? ` No. ${data.address.house_number}` : ''}
                          {data.address.rt ? `, RT ${data.address.rt}` : ''}
                          {data.address.rw ? `/RW ${data.address.rw}` : ''}
                          {data.address.subdistrict ? `, Kel. ${data.address.subdistrict}` : ''}
                          {data.address.district ? `, Kec. ${data.address.district}` : ''}
                          {data.address.city ? `, ${data.address.city}` : ''}
                          {data.address.province ? `, ${data.address.province}` : ''}
                        </span>
                      </p>
                      {data.address.landmark && (
                        <p className="text-[11px] text-darkbrown-300 italic">
                          Patokan: {data.address.landmark}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Ordered Items */}
              {Array.isArray(data.items) && data.items.length > 0 && (
                <div className="rounded-2xl border border-peach-100 overflow-hidden">
                  <div className="px-4 py-2.5 bg-cream-50 border-b border-peach-100 text-xs font-bold text-darkbrown flex items-center gap-2">
                    <ShoppingBag className="w-3.5 h-3.5 text-peach-dark" />
                    <span>Rincian Item Pesanan</span>
                  </div>
                  <div className="divide-y divide-peach-50 bg-white">
                    {data.items.map((item, idx) => (
                      <div key={item.id || idx} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="space-y-1">
                          <span className="font-bold text-darkbrown block">
                            {item.quantity} pcs × {item.product_name}
                          </span>
                          {Array.isArray(item.toppings) && item.toppings.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {item.toppings.map((t, tIdx) => {
                                const label = typeof t === 'string' ? t : t?.topping_name || '';
                                return (
                                  <span
                                    key={tIdx}
                                    className="px-2 py-0.5 rounded-full bg-peach-100 text-darkbrown text-[10px] font-semibold"
                                  >
                                    {label.replace('Potongan Buah ', '')}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                        <span className="font-serif font-bold text-sm text-darkbrown self-end sm:self-center shrink-0">
                          Rp{Number(item.subtotal || 0).toLocaleString('id-ID')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Customer Notes */}
              {data.customer_notes && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <span className="font-bold flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-amber-700" />
                    Catatan Pembeli:
                  </span>
                  <p className="leading-relaxed">"{data.customer_notes}"</p>
                </div>
              )}

              {/* Payment Summary */}
              {typeof data.total_amount === 'number' && data.total_amount > 0 && (
                <div className="p-4 rounded-2xl bg-cream-50/70 border border-peach-100 text-xs space-y-1.5">
                  <div className="flex justify-between text-darkbrown-400">
                    <span>Metode Pembayaran</span>
                    <span className="font-bold text-darkbrown">
                      {data.payment_method === 'transfer' ? 'Transfer Bank BCA' : 'Tunai (Bayar Langsung)'}
                    </span>
                  </div>
                  {typeof data.subtotal === 'number' && (
                    <div className="flex justify-between text-darkbrown-400">
                      <span>Subtotal Produk</span>
                      <span className="font-semibold text-darkbrown">
                        Rp{Number(data.subtotal).toLocaleString('id-ID')}
                      </span>
                    </div>
                  )}
                  {isDelivery && typeof data.delivery_fee === 'number' && (
                    <div className="flex justify-between text-darkbrown-400">
                      <span>Biaya Pengantaran</span>
                      <span className="font-semibold text-darkbrown">
                        Rp{Number(data.delivery_fee).toLocaleString('id-ID')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-2 border-t border-peach-100">
                    <span className="font-bold text-darkbrown uppercase">Total Bayar</span>
                    <span className="font-serif font-black text-base text-darkbrown">
                      Rp{Number(data.total_amount).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              )}

              {/* Proof Preview if uploaded */}
              {proofUrl && (
                <div className="p-3.5 rounded-2xl bg-cream-50/70 border border-peach-100 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-darkbrown flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-peach-dark" />
                      Bukti Transfer Terunggah
                    </span>
                    <button
                      type="button"
                      onClick={() => setProofExpanded((prev) => !prev)}
                      className="text-[11px] font-bold text-peach-dark hover:underline flex items-center gap-1"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                      {proofExpanded ? 'Perkecil' : 'Perbesar'}
                    </button>
                  </div>
                  <div
                    onClick={() => setProofExpanded((prev) => !prev)}
                    className={`rounded-xl bg-white border border-peach-200 p-2 flex items-center justify-center cursor-pointer overflow-hidden transition-all ${
                      proofExpanded ? 'max-h-96' : 'max-h-40'
                    }`}
                  >
                    <img
                      src={proofUrl}
                      alt={`Bukti transfer ${data.order_number || ''}`}
                      className={`w-full object-contain ${proofExpanded ? 'max-h-88' : 'max-h-36'}`}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-peach-100 bg-cream-50/90 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-white border border-peach-200 text-xs font-bold text-darkbrown hover:bg-cream-100 transition text-center"
          >
            Tutup
          </button>

          {hasOrderData && (
            <button
              type="button"
              onClick={handleOpenOrderPage}
              className="px-5 py-2.5 rounded-full bg-darkbrown text-cream text-xs font-bold hover:bg-darkbrown-600 transition flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>{isAdmin ? 'Buka Halaman Pesanan' : 'Lacak & Kelola Pesanan'}</span>
              <ExternalLink className="w-3.5 h-3.5 text-peach-300" />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
