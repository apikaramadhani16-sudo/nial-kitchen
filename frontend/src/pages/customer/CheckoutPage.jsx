import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Upload,
  Check,
  Copy,
  Calendar,
  AlertCircle,
  ArrowRight,
  MapPin,
  ChevronRight,
  Eye,
  X
} from 'lucide-react';
import Swal from 'sweetalert2';

export const CheckoutPage = () => {
  const { cart, loading: cartLoading, fetchCart, totalPrice, totalQuantity } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const selectedItemIds = location.state?.selectedItemIds || null;
  const directItem = location.state?.directItem || null;
  const fileInputRef = useRef(null);
  const datePickerRef = useRef(null);

  // Settings
  const [storeSettings, setStoreSettings] = useState({
    bca_account_number: '3310782920',
    bca_account_name: 'NIAL KITCHEN',
    bca_bank_name: 'BCA',
    store_address: 'Jl. Kresno RT 7 RW 1, Kelurahan Polehan, Kecamatan Blimbing, Malang.',
    default_delivery_fee: '0',
  });

  // Calculate Dates for Asia/Jakarta (WIB)
  const todayObj = new Date();
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);

  const formatDateYMD = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatShortDate = (d) => {
    const day = d.getDate();
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
    return `${day} ${months[d.getMonth()]}`;
  };

  const formatIndonesianDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const minDate = formatDateYMD(tomorrowObj);
  const todayBadgeDate = formatShortDate(todayObj);
  const tomorrowBadgeDate = formatShortDate(tomorrowObj);

  // Form States
  const [customerInfo, setCustomerInfo] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
  });

  const [neededDate, setNeededDate] = useState(minDate);
  const [deliveryMethod, setDeliveryMethod] = useState('pickup'); // 'pickup' or 'delivery'
  const [address, setAddress] = useState({
    province: 'Jawa Timur',
    city: 'Kota Malang',
    district: '',
    subdistrict: '',
    street_name: '',
    house_number: '',
    rt: '',
    rw: '',
    postal_code: '',
    landmark: '',
    notes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('transfer'); // 'transfer' or 'cash'
  const [customerNotes, setCustomerNotes] = useState('');
  const [copiedRekening, setCopiedRekening] = useState(false);

  // Transfer Proof
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomerInfo((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data.success) {
          setStoreSettings((prev) => ({ ...prev, ...res.data.data }));
        }
      } catch (err) {
        console.warn('Could not load settings:', err);
      }
    };
    fetchSettings();
  }, []);

  // Calculate items to checkout based on selection
  const allCartItems = cart?.items || [];
  const itemsToCheckout = directItem
    ? [{
        ...directItem,
        id: 'direct-order',
        product: { name: directItem.product_name, image: directItem.product_image },
      }]
    : selectedItemIds && selectedItemIds.length > 0
      ? allCartItems.filter((i) => selectedItemIds.includes(i.id))
      : allCartItems;

  const checkoutSubtotal = itemsToCheckout.reduce(
    (sum, item) => sum + (item.subtotal || (item.unit_price || 3000) * item.quantity),
    0
  );
  const checkoutTotalQty = itemsToCheckout.reduce((sum, item) => sum + item.quantity, 0);

  // Delivery distance calculation (Rp 3.000 / km)
  const RATE_PER_KM = 3000;
  const [deliveryDistance, setDeliveryDistance] = useState(2.5);

  const calculateDistanceFee = (dist) => {
    const d = parseFloat(dist);
    if (isNaN(d) || d < 0) return 0;
    return Math.round(d * RATE_PER_KM);
  };

  const deliveryFee = deliveryMethod === 'delivery' ? calculateDistanceFee(deliveryDistance) : 0;
  const finalTotal = checkoutSubtotal + deliveryFee;

  const handleCopyRekening = () => {
    navigator.clipboard.writeText(storeSettings.bca_account_number);
    setCopiedRekening(true);
    setTimeout(() => setCopiedRekening(false), 2500);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        icon: 'error',
        title: 'Ukuran File Terlalu Besar',
        text: 'Ukuran file gambar bukti transfer maksimal 5 MB.',
        confirmButtonColor: '#A0482B',
      });
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      Swal.fire({
        icon: 'error',
        title: 'Format File Tidak Didukung',
        text: 'Format file yang diperbolehkan hanya JPG, JPEG, atau PNG.',
        confirmButtonColor: '#A0482B',
      });
      return;
    }

    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!itemsToCheckout || itemsToCheckout.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Keranjang Kosong',
        text: 'Silakan pilih pie buah di keranjang belanja terlebih dahulu untuk checkout.',
        confirmButtonColor: '#A0482B',
      });
      return;
    }

    if (!neededDate || neededDate < minDate) {
      Swal.fire({
        icon: 'error',
        title: 'Tanggal Pemesanan Tidak Valid',
        text: 'Pemesanan harus minimal H-1 (mulai besok). Pesanan untuk hari ini atau tanggal lampau tidak diperbolehkan.',
        confirmButtonColor: '#A0482B',
      });
      return;
    }

    if (!customerInfo.name.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Nama Pemesan Belum Diisi',
        text: 'Harap isi nama lengkap pemesan.',
        confirmButtonColor: '#A0482B',
      });
      return;
    }

    if (!customerInfo.phone.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Nomor WhatsApp Belum Diisi',
        text: 'Harap isi nomor WhatsApp aktif untuk konfirmasi pembaruan pesanan.',
        confirmButtonColor: '#A0482B',
      });
      return;
    }

    if (deliveryMethod === 'delivery') {
      if (
        !address.province ||
        !address.city ||
        !address.district ||
        !address.subdistrict ||
        !address.street_name
      ) {
        Swal.fire({
          icon: 'warning',
          title: 'Alamat Belum Lengkap',
          text: 'Harap lengkapi formulir alamat pengantaran rumah (Provinsi, Kota, Kecamatan, Kelurahan, dan Nama Jalan).',
          confirmButtonColor: '#A0482B',
        });
        return;
      }

      // Area Restriction Check: Only Malang, Jawa Timur!
      const prov = (address.province || '').trim().toLowerCase();
      const city = (address.city || '').trim().toLowerCase();
      const isEastJava = prov.includes('jawa timur') || prov === 'jatim';
      const isMalang = city.includes('malang');

      if (!isEastJava || !isMalang) {
        Swal.fire({
          icon: 'error',
          title: 'Area Pengiriman Tidak Dilayani',
          text: 'Mohon maaf, layanan pengantaran kurir NIAL KITCHEN saat ini HANYA melayani wilayah Kota Malang dan Kabupaten Malang, Jawa Timur. Pesanan di luar area Malang / luar Jawa Timur tidak dapat diproses.',
          confirmButtonColor: '#A0482B',
        });
        return;
      }
    }

    if (paymentMethod === 'transfer' && !proofFile) {
      Swal.fire({
        icon: 'warning',
        title: 'Unggah Bukti Transfer',
        text: 'Metode transfer BCA mewajibkan Anda mengunggah foto struk/bukti transfer.',
        confirmButtonColor: '#A0482B',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        customer_name: customerInfo.name,
        customer_phone: customerInfo.phone,
        customer_email: customerInfo.email || user?.email || 'customer@nialkitchen.com',
        delivery_method: deliveryMethod,
        needed_date: neededDate,
        payment_method: paymentMethod,
        customer_notes: customerNotes,
      };

      if (directItem) {
        payload.direct_item = {
          product_id: directItem.product_id,
          quantity: directItem.quantity,
          topping_ids: directItem.topping_ids,
        };
      } else if (selectedItemIds && selectedItemIds.length > 0) {
        payload.selected_cart_item_ids = selectedItemIds;
      }

      if (deliveryMethod === 'delivery') {
        payload.province = address.province;
        payload.city = address.city;
        payload.district = address.district;
        payload.subdistrict = address.subdistrict;
        payload.street_name = address.street_name;
        payload.house_number = address.house_number;
        payload.rt = address.rt;
        payload.rw = address.rw;
        payload.postal_code = address.postal_code;
        payload.landmark = address.landmark;
        payload.address_notes = address.notes;
        payload.delivery_distance = deliveryDistance;
      }

      const res = await api.post('/orders', payload);

      if (res.data.success) {
        const orderData = res.data.data;
        const orderNumber = orderData.order_number;

        if (paymentMethod === 'transfer' && proofFile) {
          const formData = new FormData();
          formData.append('proof_image', proofFile);
          formData.append('notes', 'Bukti transfer diunggah saat konfirmasi checkout');

          await api.post(`/orders/${orderNumber}/payment-proof`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }

        await fetchCart();

        Swal.fire({
          icon: 'success',
          title: 'Pesanan Berhasil Dibuat!',
          text: `Nomor pesanan Anda: ${orderNumber}`,
          confirmButtonColor: '#A0482B',
          confirmButtonText: 'Lihat Detail & Lacak Pesanan',
        }).then(() => {
          navigate(`/orders/success/${orderNumber}`, { state: { order: orderData } });
        });
      }
    } catch (err) {
      console.error('Checkout error:', err);
      const message =
        err.response?.data?.message || 'Terjadi kesalahan saat memproses pesanan. Periksa kembali data Anda.';
      Swal.fire({
        icon: 'error',
        title: 'Gagal Konfirmasi Pesanan',
        text: message,
        confirmButtonColor: '#A0482B',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper to extract toppings string from items
  const getItemToppingsString = (item) => {
    if (item.toppings && item.toppings.length > 0) {
      return item.toppings.map((t) => t.name).join(' · ');
    }
    return 'Anggur · Kiwi · Nanas';
  };

  return (
    <div className="py-10 sm:py-14 bg-[#FAFAF8] min-h-[90vh] text-[#2D231E]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Figma Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#2D231E] tracking-tight">
            Sedikit detail, lalu siap dibuat.
          </h1>
          <p className="text-sm sm:text-base text-[#7D716A] mt-1.5">
            Lengkapi pesananmu. Kami siapkan segar di tanggal pilihanmu.
          </p>
        </div>

        <form onSubmit={handleSubmitOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left 8 Cols: Form Cards */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* CARD 01: Jadwal & data pemesan */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#EAE6DF] shadow-sm space-y-5">
                <div className="font-serif font-medium text-lg sm:text-xl text-[#2D231E]">
                  <span className="text-[#8C827A] mr-2.5">01</span>
                  Jadwal & data pemesan
                </div>

                {/* Tanggal Pesanan */}
                <div>
                  <label className="block text-xs font-semibold text-[#4A3E38] mb-1.5">
                    Tanggal pesanan *
                  </label>
                  
                  {/* Date Input with DatePicker trigger */}
                  <div className="relative">
                    <input
                      type="text"
                      readOnly
                      onClick={() => datePickerRef.current?.showPicker ? datePickerRef.current.showPicker() : datePickerRef.current?.focus()}
                      value={formatIndonesianDate(neededDate)}
                      className="w-full px-4 py-3 bg-white rounded-xl border border-[#EAE6DF] text-sm text-[#2D231E] font-medium cursor-pointer focus:outline-none focus:border-[#A0482B] transition"
                    />
                    <button
                      type="button"
                      onClick={() => datePickerRef.current?.showPicker ? datePickerRef.current.showPicker() : datePickerRef.current?.focus()}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C827A] hover:text-[#2D231E]"
                    >
                      <Calendar className="w-4 h-4" />
                    </button>
                    {/* Hidden native date picker */}
                    <input
                      ref={datePickerRef}
                      type="date"
                      min={minDate}
                      value={neededDate}
                      onChange={(e) => setNeededDate(e.target.value)}
                      className="sr-only"
                    />
                  </div>

                  <p className="text-xs text-[#8C827A] mt-1.5">
                    Maksimal H-1. Tanggal paling awal: {formatIndonesianDate(minDate)}.
                  </p>

                  {/* Date Selector Pills (Matching Figma) */}
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    {/* Today Pill (Disabled) */}
                    <div className="p-3 rounded-xl bg-[#FDF2EE] border border-[#F5D8CE] text-left cursor-not-allowed select-none">
                      <div className="font-bold text-xs sm:text-sm text-[#9E5E4E] uppercase tracking-wide">
                        {todayBadgeDate}
                      </div>
                      <div className="text-[11px] text-[#A66D60] mt-0.5 font-normal">
                        Hari ini · Tidak tersedia
                      </div>
                    </div>

                    {/* Tomorrow Pill (Selected / Selectable) */}
                    <div
                      onClick={() => setNeededDate(minDate)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition select-none ${
                        neededDate === minDate
                          ? 'bg-[#E6EFE2] border-[#C2DAB9]'
                          : 'bg-white border-[#EAE6DF] hover:bg-[#F4F8F1]'
                      }`}
                    >
                      <div className="font-bold text-xs sm:text-sm text-[#365438] uppercase tracking-wide">
                        {tomorrowBadgeDate}
                      </div>
                      <div className="text-[11px] text-[#365438] mt-0.5 font-medium flex items-center justify-between">
                        <span>Besok · {neededDate === minDate ? 'Dipilih ✓' : 'Pilih'}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#8C827A] mt-2">
                    Pesanan hari H otomatis tidak dapat dipilih.
                  </p>
                </div>

                {/* Nama Lengkap */}
                <div>
                  <label className="block text-xs font-semibold text-[#4A3E38] mb-1.5">
                    Nama lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                    placeholder="Alya Putri"
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#EAE6DF] text-sm text-[#2D231E] placeholder:text-[#A09892] focus:outline-none focus:border-[#A0482B] transition"
                  />
                </div>

                {/* Nomor WhatsApp */}
                <div>
                  <label className="block text-xs font-semibold text-[#4A3E38] mb-1.5">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                    placeholder="+62 812-3456-7890"
                    className="w-full px-4 py-3 bg-white rounded-xl border border-[#EAE6DF] text-sm text-[#2D231E] placeholder:text-[#A09892] focus:outline-none focus:border-[#A0482B] transition"
                  />
                  <p className="text-xs text-[#8C827A] mt-1.5">
                    Nomor aktif untuk konfirmasi dan pembaruan pesanan.
                  </p>
                </div>
              </div>

              {/* CARD 02: Cara menerima pesanan */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#EAE6DF] shadow-sm space-y-5">
                <div className="font-serif font-medium text-lg sm:text-xl text-[#2D231E]">
                  <span className="text-[#8C827A] mr-2.5">02</span>
                  Cara menerima pesanan
                </div>

                {/* Selection Cards (Matching Figma) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  
                  {/* Option 1: Antar ke rumah */}
                  <div
                    onClick={() => setDeliveryMethod('delivery')}
                    className={`p-4 rounded-xl border cursor-pointer transition ${
                      deliveryMethod === 'delivery'
                        ? 'bg-[#E6EFE2] border-[#BDD7B4]'
                        : 'bg-white border-[#EAE6DF] hover:border-[#D5CFCE]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          deliveryMethod === 'delivery'
                            ? 'border-[#2D231E] bg-[#2D231E]'
                            : 'border-[#B4AAA2] bg-white'
                        }`}
                      >
                        {deliveryMethod === 'delivery' && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="font-semibold text-sm text-[#2D231E]">
                        Antar ke rumah
                      </span>
                    </div>
                    <div className="text-xs text-[#7D716A] mt-1.5 pl-6.5 space-y-0.5">
                      <div>Alamat lengkap wajib diisi.</div>
                      <div>Ongkir dikonfirmasi admin.</div>
                    </div>
                  </div>

                  {/* Option 2: Ambil sendiri */}
                  <div
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`p-4 rounded-xl border cursor-pointer transition ${
                      deliveryMethod === 'pickup'
                        ? 'bg-[#E6EFE2] border-[#BDD7B4]'
                        : 'bg-white border-[#EAE6DF] hover:border-[#D5CFCE]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          deliveryMethod === 'pickup'
                            ? 'border-[#2D231E] bg-[#2D231E]'
                            : 'border-[#B4AAA2] bg-white'
                        }`}
                      >
                        {deliveryMethod === 'pickup' && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="font-semibold text-sm text-[#2D231E]">
                        Ambil sendiri
                      </span>
                    </div>
                    <div className="text-xs text-[#7D716A] mt-1.5 pl-6.5 space-y-0.5">
                      <div>Tanpa ongkir.</div>
                      <div>Ambil di dapur Nial Kitchen.</div>
                    </div>
                  </div>
                </div>

                {/* If Ambil Sendiri: Figma Cream Location Callout */}
                {deliveryMethod === 'pickup' && (
                  <div className="p-4 rounded-xl bg-[#FFF9F0] border border-[#F4E8D3] transition">
                    <div className="text-xs font-semibold text-[#8C7665] mb-1">
                      Lokasi ambil pesanan
                    </div>
                    <div className="text-xs sm:text-sm text-[#3A271D] leading-relaxed">
                      {storeSettings.store_address}
                    </div>
                  </div>
                )}

                {/* If Antar ke Rumah: Address Form */}
                {deliveryMethod === 'delivery' && (
                  <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#EAE6DF] space-y-4 transition">
                    <div className="text-xs font-semibold text-[#4A3E38] uppercase tracking-wider">
                      Alamat Pengantaran
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-[#6B5E55] mb-1">Provinsi *</label>
                        <input
                          type="text"
                          required
                          value={address.province}
                          onChange={(e) => setAddress({ ...address, province: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs focus:outline-none focus:border-[#A0482B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5E55] mb-1">Kota / Kabupaten *</label>
                        <input
                          type="text"
                          required
                          value={address.city}
                          onChange={(e) => setAddress({ ...address, city: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs focus:outline-none focus:border-[#A0482B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5E55] mb-1">Kecamatan *</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Blimbing"
                          value={address.district}
                          onChange={(e) => setAddress({ ...address, district: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs focus:outline-none focus:border-[#A0482B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#6B5E55] mb-1">Kelurahan *</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Polehan"
                          value={address.subdistrict}
                          onChange={(e) => setAddress({ ...address, subdistrict: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs focus:outline-none focus:border-[#A0482B]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-[#6B5E55] mb-1">Nama Jalan & Nomor Rumah *</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Jl. Kresno No. 12"
                          value={address.street_name}
                          onChange={(e) => setAddress({ ...address, street_name: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs focus:outline-none focus:border-[#A0482B]"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                        <div>
                          <label className="block text-xs text-[#6B5E55] mb-1">RT</label>
                          <input
                            type="text"
                            placeholder="07"
                            value={address.rt}
                            onChange={(e) => setAddress({ ...address, rt: e.target.value })}
                            className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs focus:outline-none focus:border-[#A0482B]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#6B5E55] mb-1">RW</label>
                          <input
                            type="text"
                            placeholder="01"
                            value={address.rw}
                            onChange={(e) => setAddress({ ...address, rw: e.target.value })}
                            className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs focus:outline-none focus:border-[#A0482B]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[#6B5E55] mb-1">Kode Pos</label>
                          <input
                            type="text"
                            placeholder="65126"
                            value={address.postal_code}
                            onChange={(e) => setAddress({ ...address, postal_code: e.target.value })}
                            className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs focus:outline-none focus:border-[#A0482B]"
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs text-[#6B5E55] mb-1">Patokan Rumah / Catatan Kurir</label>
                        <input
                          type="text"
                          placeholder="Contoh: Pagar hitam depan pos ronda"
                          value={address.landmark}
                          onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs focus:outline-none focus:border-[#A0482B]"
                        />
                      </div>
                    </div>

                    {/* Modul Kalkulator Biaya Kurir Otomatis Berdasarkan Jarak */}
                    <div className="mt-4 pt-4 border-t border-[#EAE6DF] space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-[#4A3E38]">
                          Perkiraan Jarak Pengiriman (km) *
                        </label>
                        <span className="text-[11px] text-[#A0482B] font-semibold">
                          Tarif: Rp 3.000 / km
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="relative flex-1">
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="50"
                            value={deliveryDistance}
                            onChange={(e) => setDeliveryDistance(e.target.value === '' ? '' : parseFloat(e.target.value))}
                            placeholder="Contoh: 2.5"
                            className="w-full px-3 py-2 bg-white rounded-lg border border-[#EAE6DF] text-xs font-bold text-[#2D231E] focus:outline-none focus:border-[#A0482B]"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#8C827A] font-semibold">
                            km
                          </span>
                        </div>

                        {/* Preset buttons */}
                        <div className="flex items-center gap-1.5">
                          {[2.5, 5, 7.5, 10].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setDeliveryDistance(preset)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                                Number(deliveryDistance) === preset
                                  ? 'bg-[#E6EFE2] border-[#C2DAB9] text-[#365438]'
                                  : 'bg-white border-[#EAE6DF] text-[#6B5E55] hover:bg-[#F4F8F1]'
                              }`}
                            >
                              {preset} km
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Rincian Biaya Kurir Box */}
                      <div className="p-3.5 rounded-xl bg-[#FFF9F0] border border-[#F4E8D3] space-y-1.5 text-xs">
                        <div className="font-semibold text-[#3A271D] pb-1 border-b border-[#F4E8D3] flex items-center justify-between">
                          <span>Rincian Biaya Pengantaran</span>
                          <span className="text-[11px] font-normal text-[#8C7665]">Dihitung Otomatis</span>
                        </div>
                        <div className="flex justify-between text-[#6B5E55]">
                          <span>Jarak Tempuh:</span>
                          <span className="font-medium text-[#2D231E]">{deliveryDistance || 0} km</span>
                        </div>
                        <div className="flex justify-between text-[#6B5E55]">
                          <span>Tarif per Kilometer:</span>
                          <span className="font-medium text-[#2D231E]">Rp 3.000 / km</span>
                        </div>
                        <div className="flex justify-between text-[#6B5E55]">
                          <span>Perhitungan Proporsional:</span>
                          <span className="font-medium text-[#2D231E]">{deliveryDistance || 0} km × Rp 3.000</span>
                        </div>
                        <div className="flex justify-between text-[#2D231E] font-bold pt-1 border-t border-[#F4E8D3]">
                          <span>Total Biaya Kurir:</span>
                          <span className="text-[#A0482B] text-sm">Rp{deliveryFee.toLocaleString('id-ID')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* CARD 03: Pilih pembayaran */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#EAE6DF] shadow-sm space-y-4">
                <div className="font-serif font-medium text-lg sm:text-xl text-[#2D231E]">
                  <span className="text-[#8C827A] mr-2.5">03</span>
                  Pilih pembayaran
                </div>

                {/* Option 1: Tunai saat diterima / diambil */}
                <div
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'cash'
                      ? 'bg-[#E6EFE2] border-[#BDD7B4]'
                      : 'bg-white border-[#EAE6DF] hover:border-[#D5CFCE]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        paymentMethod === 'cash'
                          ? 'border-[#2D231E] bg-[#2D231E]'
                          : 'border-[#B4AAA2] bg-white'
                      }`}
                    >
                      {paymentMethod === 'cash' && (
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </div>
                    <span className="font-semibold text-sm text-[#2D231E]">
                      Tunai saat diterima / diambil
                    </span>
                  </div>
                  <div className="text-xs text-[#7D716A] mt-1 pl-6.5">
                    Bayar langsung ketika pesanan sampai atau diambil.
                  </div>
                </div>

                {/* Option 2: Transfer BCA (Matching Figma Light Sage Box) */}
                <div
                  className={`rounded-2xl border transition ${
                    paymentMethod === 'transfer'
                      ? 'bg-[#E6EFE2] border-[#BDD7B4] p-5 sm:p-6'
                      : 'bg-white border-[#EAE6DF] hover:border-[#D5CFCE] p-4 cursor-pointer'
                  }`}
                  onClick={() => paymentMethod !== 'transfer' && setPaymentMethod('transfer')}
                >
                  {/* Header Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          paymentMethod === 'transfer'
                            ? 'border-[#2D231E] bg-[#2D231E]'
                            : 'border-[#B4AAA2] bg-white'
                        }`}
                      >
                        {paymentMethod === 'transfer' && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="font-semibold text-sm text-[#2D231E]">
                        Transfer BCA
                      </span>
                    </div>

                    {paymentMethod === 'transfer' && (
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base sm:text-lg font-bold text-[#2D231E]">
                          {storeSettings.bca_account_number}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyRekening();
                          }}
                          className="px-2 py-1 text-[11px] font-semibold bg-white/80 hover:bg-white text-[#2D231E] rounded-md border border-[#C6DABF] transition shadow-2xs"
                        >
                          {copiedRekening ? 'Tersalin ✓' : 'Salin'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Expanded Transfer Detail (Figma Layout) */}
                  {paymentMethod === 'transfer' && (
                    <div className="mt-4 pt-3 border-t border-[#D5E4D1] space-y-4">
                      <div>
                        <div className="text-xs text-[#4A3E38]">Bank BCA</div>
                        <div className="text-sm sm:text-base font-bold text-[#2D231E] mt-0.5">
                          Jumlah transfer: Rp{finalTotal.toLocaleString('id-ID')}
                        </div>
                        <div className="text-xs text-[#5D6B5A] mt-0.5">
                          Pastikan nomor rekening benar sebelum transfer.
                        </div>
                      </div>

                      {/* Upload Button Box */}
                      <div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png, image/jpeg, image/jpg"
                          onChange={handleFileChange}
                          className="hidden"
                        />

                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full py-3 px-4 rounded-xl border border-dashed border-[#A4BDA0] bg-white/70 hover:bg-white text-[#2D231E] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition"
                        >
                          <Upload className="w-4 h-4 text-[#2D231E]" />
                          <span>↑ Unggah foto bukti transfer</span>
                        </button>

                        <div className="text-[11px] text-[#5D6B5A] mt-1.5 text-center">
                          JPG / PNG • Maks. 5 MB • Wajib untuk pembayaran transfer
                        </div>
                      </div>

                      {/* Uploaded File Status Row */}
                      {proofFile && (
                        <div className="flex items-center justify-between bg-white/90 px-3.5 py-2.5 rounded-xl border border-[#C2DAB8] text-xs">
                          <div className="flex items-center gap-2 font-medium text-[#2D231E] truncate max-w-[70%]">
                            <Check className="w-4 h-4 text-[#365438] shrink-0" />
                            <span className="truncate">✓ {proofFile.name}</span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {proofPreview && (
                              <button
                                type="button"
                                onClick={() => setShowPreviewModal(true)}
                                className="text-[#365438] hover:underline text-xs flex items-center gap-1 font-medium"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Lihat</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="text-[#7A6E67] hover:text-[#2D231E] underline text-xs font-semibold"
                            >
                              Ganti
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Ringkasan Pesanan (Figma Layout) */}
            <div className="lg:col-span-4 sticky top-24">
              <div className="bg-white rounded-2xl p-6 border border-[#EAE6DF] shadow-sm space-y-4">
                <h3 className="font-serif font-medium text-lg sm:text-xl text-[#2D231E]">
                  Ringkasan pesanan
                </h3>
                <p className="text-[11px] text-[#8C827A]">
                  Jumlah pcs adalah jumlah pie; topping yang dipilih berlaku untuk
                  setiap pie.
                </p>

                {/* Product Items List */}
                <div className="space-y-3 pt-1">
                  {itemsToCheckout && itemsToCheckout.length > 0 ? (
                    itemsToCheckout.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <img
                          src={item.product?.image || '/images/piebuah2.jpeg'}
                          alt="Pie Buah"
                          className="w-14 h-14 rounded-xl object-cover bg-[#FFF8EE] border border-[#F4E8D3] shrink-0"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/images/piebuah2.jpeg';
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-xs sm:text-sm text-[#2D231E] truncate">
                            {item.product?.name || 'Pie Buah'}
                          </div>
                          <div className="text-xs text-[#8C827A] mt-0.5">
                            {item.quantity} pcs × Rp{(item.unit_price || 3000).toLocaleString('id-ID')}
                          </div>
                          <div className="text-[11px] text-[#8C827A] truncate mt-0.5">
                            {getItemToppingsString(item)}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center gap-3">
                      <img
                        src="/images/piebuah2.jpeg"
                        alt="Pie Buah"
                        className="w-14 h-14 rounded-xl object-cover bg-[#FFF8EE] border border-[#F4E8D3] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-xs sm:text-sm text-[#2D231E]">
                          Pie Buah
                        </div>
                        <div className="text-xs text-[#8C827A] mt-0.5">
                          12 pcs × Rp3.000
                        </div>
                        <div className="text-[11px] text-[#8C827A]">
                          Anggur · Kiwi · Nanas
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-[#EAE6DF] pt-3.5 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between items-center text-[#4A3E38]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#2D231E]">
                      Rp{checkoutSubtotal.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[#4A3E38]">
                    <span>Pengiriman</span>
                    <span className="font-medium text-[#2D231E]">
                      {deliveryMethod === 'pickup' ? 'Ambil sendiri' : 'Antar ke rumah'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[#4A3E38]">
                    <span>Biaya pengiriman</span>
                    <span className="font-medium text-[#2D231E]">
                      Rp{deliveryFee.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* Total Pembayaran */}
                <div className="border-t border-[#EAE6DF] pt-3.5">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs sm:text-sm text-[#4A3E38]">Total pembayaran</span>
                    <span className="font-bold text-base sm:text-lg text-[#2D231E]">
                      Rp{finalTotal.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8C827A] mt-1">
                    {deliveryMethod === 'pickup'
                      ? 'Tanpa biaya tambahan untuk ambil sendiri.'
                      : `Termasuk ongkos kurir Rp${deliveryFee.toLocaleString('id-ID')} (${deliveryDistance || 0} km × Rp 3.000/km).`}
                  </p>
                </div>

                {/* Submit Button (Figma Terracotta Style) */}
                <button
                  type="submit"
                  disabled={isSubmitting || itemsToCheckout.length === 0}
                  className="w-full mt-2 bg-[#A0482B] hover:bg-[#883B20] disabled:bg-[#C9AFA7] text-white font-medium py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition duration-200 shadow-sm cursor-pointer disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Konfirmasi Pesanan</span>
                      <span className="text-base">→</span>
                    </>
                  )}
                </button>

                {/* Footer Assurances */}
                <div className="pt-1 text-center space-y-0.5 text-xs text-[#8C827A]">
                  <div>Pesanan dibuat fresh khusus untukmu.</div>
                  <div>Pastikan detail pesanan sudah benar.</div>
                </div>
              </div>
            </div>

          </div>
        </form>

        {/* Modal Preview Bukti Transfer */}
        {showPreviewModal && proofPreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-white rounded-2xl p-4 max-w-lg w-full relative">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="absolute top-4 right-4 p-1 rounded-full bg-cream-100 hover:bg-cream-200 text-darkbrown"
              >
                <X className="w-5 h-5" />
              </button>
              <h4 className="font-bold text-sm text-[#2D231E] mb-3">
                Preview Bukti Transfer
              </h4>
              <img
                src={proofPreview}
                alt="Bukti Transfer"
                className="w-full max-h-[70vh] object-contain rounded-xl border border-[#EAE6DF]"
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default CheckoutPage;
