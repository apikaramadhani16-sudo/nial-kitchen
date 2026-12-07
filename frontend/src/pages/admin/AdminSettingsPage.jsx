import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Settings, Save, CheckCircle, Store, CreditCard, Phone, MapPin } from 'lucide-react';
import Swal from 'sweetalert2';

export const AdminSettingsPage = () => {
  const [settings, setSettings] = useState({
    store_name: 'NIAL KITCHEN',
    store_tagline: 'Manisnya Buah Segar dalam Setiap Gigitan!',
    store_description: 'Pie buah buatan rumahan dengan kulit renyah, vla lembut, dan buah segar pilihan.',
    store_address: 'Jalan Kresno RT 07 RW 01, Kelurahan Polehan, Kecamatan Blimbing, Kota Malang, Jawa Timur',
    store_whatsapp: '+62 889-8981-5771',
    store_tiktok: 'Nial Kitchen',
    store_instagram: 'NIAL KITCHEN',
    bca_bank_name: 'BCA',
    bca_account_number: '3310782920',
    bca_account_name: 'NIAL KITCHEN',
    default_delivery_fee: '0',
    daily_production_capacity: '100',
  });

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    api.get('/admin/settings')
      .then((res) => {
        if (res.data.success) {
          setSettings((prev) => ({ ...prev, ...res.data.data }));
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.put('/admin/settings', { settings });
      if (res.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Pengaturan Disimpan',
          text: 'Konfigurasi toko dan nomor rekening BCA berhasil diperbarui.',
          timer: 2000,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan',
        text: err.response?.data?.message || 'Terjadi kesalahan.',
        confirmButtonColor: '#56351F',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-peach-300 border-t-darkbrown mx-auto mb-2" />
        <p className="text-xs text-darkbrown-300">Memuat konfigurasi toko...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">

      {/* Header */}
      <div className="pb-4 border-b border-peach-100">
        <h1 className="font-serif text-3xl font-bold text-darkbrown tracking-tight">
          Pengaturan Toko & Rekening BCA
        </h1>
        <p className="text-xs text-darkbrown-400 mt-0.5">
          Atur informasi rekening pembayaran, kontak WhatsApp, alamat toko fisik Malang, dan biaya pengantaran.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Card 1: Rekening Bank BCA */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-4">
          <h3 className="font-serif font-bold text-lg text-darkbrown pb-3 border-b border-peach-50 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-peach-dark" />
            Rekening Pembayaran BCA Resmi
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkbrown uppercase mb-1.5">
                Nama Bank
              </label>
              <input
                type="text"
                name="bca_bank_name"
                value={settings.bca_bank_name}
                onChange={handleChange}
                className="w-full p-3 bg-cream-50/60 rounded-xl border border-peach-200 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkbrown uppercase mb-1.5">
                Nomor Rekening BCA *
              </label>
              <input
                type="text"
                name="bca_account_number"
                required
                value={settings.bca_account_number}
                onChange={handleChange}
                className="w-full p-3 bg-cream-50/60 rounded-xl border border-peach-200 text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkbrown uppercase mb-1.5">
                Atas Nama Rekening (Pemilik) *
              </label>
              <input
                type="text"
                name="bca_account_name"
                required
                value={settings.bca_account_name}
                onChange={handleChange}
                className="w-full p-3 bg-cream-50/60 rounded-xl border border-peach-200 text-xs font-bold"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Alamat Toko Fisik & Kontak */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-4">
          <h3 className="font-serif font-bold text-lg text-darkbrown pb-3 border-b border-peach-50 flex items-center gap-2">
            <Store className="w-5 h-5 text-peach-dark" />
            Alamat Toko & Kontak Layanan
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-darkbrown uppercase mb-1.5">
                Alamat Toko Pengambilan Sendiri (Malang) *
              </label>
              <textarea
                rows={2}
                name="store_address"
                required
                value={settings.store_address}
                onChange={handleChange}
                className="w-full p-3 bg-cream-50/60 rounded-xl border border-peach-200 text-xs font-medium leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase mb-1.5">
                  Nomor WhatsApp Toko *
                </label>
                <input
                  type="text"
                  name="store_whatsapp"
                  required
                  value={settings.store_whatsapp}
                  onChange={handleChange}
                  className="w-full p-3 bg-cream-50/60 rounded-xl border border-peach-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase mb-1.5">
                  Akun TikTok
                </label>
                <input
                  type="text"
                  name="store_tiktok"
                  value={settings.store_tiktok}
                  onChange={handleChange}
                  className="w-full p-3 bg-cream-50/60 rounded-xl border border-peach-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase mb-1.5">
                  Akun Instagram
                </label>
                <input
                  type="text"
                  name="store_instagram"
                  value={settings.store_instagram}
                  onChange={handleChange}
                  className="w-full p-3 bg-cream-50/60 rounded-xl border border-peach-200 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Biaya Pengantaran */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-4">
          <h3 className="font-serif font-bold text-lg text-darkbrown pb-3 border-b border-peach-50 flex items-center gap-2">
            <Settings className="w-5 h-5 text-peach-dark" />
            Biaya Pengantaran & Kuota
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkbrown uppercase mb-1.5">
                Biaya Pengantaran Standar (Rp)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                name="default_delivery_fee"
                value={settings.default_delivery_fee}
                onChange={handleChange}
                className="w-full p-3 bg-cream-50/60 rounded-xl border border-peach-200 text-xs font-bold font-mono"
              />
              <span className="text-[10px] text-darkbrown-300 mt-1 block">
                Jika bernilai 0, maka pengantaran ditampilkan sebagai Rp0 (Gratis)
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-darkbrown uppercase mb-1.5">
                Kapasitas Produksi Harian (Pcs)
              </label>
              <input
                type="number"
                min={1}
                name="daily_production_capacity"
                value={settings.daily_production_capacity}
                onChange={handleChange}
                className="w-full p-3 bg-cream-50/60 rounded-xl border border-peach-200 text-xs font-bold font-mono"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto justify-center px-8 py-3.5 rounded-full bg-darkbrown text-cream font-bold text-xs shadow-md hover:bg-darkbrown-600 disabled:opacity-40 transition flex items-center gap-2"
          >
            <Save className="w-4 h-4 text-peach-300" />
            {isSubmitting ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
          </button>
        </div>

      </form>

    </div>
  );
};
