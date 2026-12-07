import React, { useState, useEffect } from "react";
import api from "../../services/api";
import {
  Sliders,
  Save,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import Swal from "sweetalert2";

export const AdminProductPage = () => {
  const [product, setProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    price: 3000,
    description: "",
    daily_capacity: 100,
    is_active: true,
  });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    api
      .get("/admin/product")
      .then((res) => {
        if (res.data.success && res.data.data) {
          const p = res.data.data;
          setProduct(p);
          setFormData({
            name: p.name,
            price: p.price,
            description: p.description,
            daily_capacity: p.daily_capacity,
            is_active: Boolean(p.is_active),
          });
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!product) return;

    setIsSubmitting(true);
    try {
      const res = await api.put(`/admin/product/${product.id}`, formData);
      if (res.data.success) {
        Swal.fire({
          icon: "success",
          title: "Perubahan Disimpan!",
          text: "Harga dan pengaturan produk berhasil diperbarui di database.",
          timer: 2000,
          showConfirmButton: false,
        });
        setProduct(res.data.data);
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal Menyimpan",
        text: err.response?.data?.message || "Terjadi kesalahan.",
        confirmButtonColor: "#56351F",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-peach-300 border-t-darkbrown mx-auto mb-2" />
        <p className="text-xs text-darkbrown-300">
          Memuat konfigurasi produk...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="pb-4 border-b border-peach-100">
        <h1 className="font-serif text-3xl font-bold text-darkbrown tracking-tight">
          Pengaturan Produk & Harga Satuan
        </h1>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-2">
                Nama Produk
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full p-3.5 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm focus:outline-none focus:border-peach-400 font-semibold text-darkbrown"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-2">
                Harga Satuan Pie (Rp) *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-darkbrown text-sm">
                  Rp
                </span>
                <input
                  type="number"
                  required
                  min={500}
                  step={500}
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      price: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full pl-12 pr-4 py-3.5 bg-cream-50/60 rounded-2xl border border-peach-200 text-base font-serif font-black text-darkbrown focus:outline-none focus:border-peach-400"
                />
              </div>
              <span className="text-[10px] text-darkbrown-300 mt-1 block">
                Harga awal standar: Rp3.000 / pcs
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-2">
                Kapasitas Produksi Harian (Pcs) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={formData.daily_capacity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    daily_capacity: parseInt(e.target.value) || 1,
                  })
                }
                className="w-full p-3.5 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm font-bold text-darkbrown focus:outline-none focus:border-peach-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-2">
              Deskripsi Produk
            </label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full p-3.5 bg-cream-50/60 rounded-2xl border border-peach-200 text-xs text-darkbrown focus:outline-none focus:border-peach-400 leading-relaxed"
            />
          </div>

          <div className="pt-4 border-t border-peach-100 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3.5 rounded-full bg-darkbrown text-cream font-bold text-xs shadow-md hover:bg-darkbrown-600 disabled:opacity-50 transition flex items-center gap-2"
            >
              <Save className="w-4 h-4 text-peach-300" />
              {isSubmitting ? "Menyimpan..." : "Simpan Pengaturan Produk"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
