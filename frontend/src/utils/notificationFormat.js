export const ORDER_STATUS_MAP = {
  pending: { label: 'Menunggu Konfirmasi', className: 'bg-amber-100 text-amber-800 border-amber-200' },
  confirmed: { label: 'Dikonfirmasi', className: 'bg-blue-100 text-blue-800 border-blue-200' },
  processing: { label: 'Sedang Diproses', className: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  ready_for_pickup: { label: 'Siap Diambil', className: 'bg-teal-100 text-teal-800 border-teal-200' },
  out_for_delivery: { label: 'Sedang Diantar', className: 'bg-sky-100 text-sky-800 border-sky-200' },
  completed: { label: 'Selesai', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  cancelled: { label: 'Dibatalkan', className: 'bg-red-100 text-red-800 border-red-200' },
};

export const PAYMENT_STATUS_MAP = {
  paid: { label: 'Lunas', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  verified: { label: 'Lunas / Terverifikasi', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  waiting_verification: { label: 'Menunggu Verifikasi', className: 'bg-amber-100 text-amber-800 border-amber-200' },
  rejected: { label: 'Bukti Ditolak', className: 'bg-red-100 text-red-800 border-red-200' },
  unpaid: { label: 'Belum Dibayar', className: 'bg-gray-100 text-gray-700 border-gray-200' },
};

const TITLE_STATUS_REPLACEMENTS = {
  'Out for delivery': 'Sedang Diantar',
  'Ready for pickup': 'Siap Diambil',
  'Pending': 'Menunggu Konfirmasi',
  'Confirmed': 'Dikonfirmasi',
  'Processing': 'Sedang Diproses',
  'Completed': 'Selesai',
  'Cancelled': 'Dibatalkan',
};

export function formatNotificationTitle(title) {
  if (!title) return 'Pemberitahuan';
  let result = title;
  Object.entries(TITLE_STATUS_REPLACEMENTS).forEach(([eng, idn]) => {
    if (result.includes(eng)) {
      result = result.replace(eng, idn);
    }
  });
  return result;
}

export function getOrderStatusInfo(status) {
  return ORDER_STATUS_MAP[status] || {
    label: status || '-',
    className: 'bg-cream-100 text-darkbrown border-peach-200',
  };
}

export function getPaymentStatusInfo(status) {
  return PAYMENT_STATUS_MAP[status] || {
    label: status || '-',
    className: 'bg-gray-100 text-gray-700 border-gray-200',
  };
}
