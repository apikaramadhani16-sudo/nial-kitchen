import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { User, Mail, Phone, Lock, Eye, EyeOff, UserPlus, ArrowRight } from "lucide-react";
import Swal from "sweetalert2";

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.password_confirmation) {
      Swal.fire({
        icon: "error",
        title: "Konfirmasi Password Tidak Cocok",
        text: "Pastikan password baru dan konfirmasi password sama.",
        confirmButtonColor: "#56351F",
      });
      return;
    }

    setIsSubmitting(true);
    const result = await register(formData);
    setIsSubmitting(false);

    if (result?.success) {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-darkbrown-700">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-peach-100 shadow-xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <div className="flex items-center justify-center gap-3">
              <img
                src="/images/logonial.png"
                alt="Logo NIAL KITCHEN"
                className="w-16 h-16 rounded-full object-cover border border-peach-200 shadow-soft shrink-0" // Ubah w-10 h-10 menjadi w-16 h-16 (atau w-14 h-14)
              />
            </div>
          </Link>
          <h2 className="font-serif text-3xl font-bold text-darkbrown tracking-tight">
            Buat Akun Pembeli
          </h2>
          <p className="text-xs text-darkbrown-400">
            Daftarkan diri Anda untuk memesan dan melacak pie buah lezat.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Contoh: Cindy Safa"
                className="w-full pl-12 pr-4 py-3 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm text-darkbrown placeholder-darkbrown-300 focus:outline-none focus:border-peach-400 focus:ring-2 focus:ring-peach-200 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
              Nomor WhatsApp
            </label>
            <div className="relative">
              <Phone className="w-5 h-5 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="Contoh: 081234567890"
                className="w-full pl-12 pr-4 py-3 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm text-darkbrown placeholder-darkbrown-300 focus:outline-none focus:border-peach-400 focus:ring-2 focus:ring-peach-200 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="nama@gmail.com"
                className="w-full pl-12 pr-4 py-3 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm text-darkbrown placeholder-darkbrown-300 focus:outline-none focus:border-peach-400 focus:ring-2 focus:ring-peach-200 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimal 6 karakter"
                className="w-full pl-12 pr-12 py-3 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm text-darkbrown placeholder-darkbrown-300 focus:outline-none focus:border-peach-400 focus:ring-2 focus:ring-peach-200 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-darkbrown-300 hover:text-darkbrown transition"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                title={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
              >
                {showPassword ? (
                  <Eye className="w-5 h-5" />
                ) : (
                  <EyeOff className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
              Konfirmasi Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPasswordConfirmation ? "text" : "password"}
                name="password_confirmation"
                required
                minLength={6}
                value={formData.password_confirmation}
                onChange={handleChange}
                placeholder="Ulangi kata sandi di atas"
                className="w-full pl-12 pr-12 py-3 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm text-darkbrown placeholder-darkbrown-300 focus:outline-none focus:border-peach-400 focus:ring-2 focus:ring-peach-200 transition"
              />
             <button
                type="button"
                onClick={() => setShowPasswordConfirmation((visible) => !visible)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-darkbrown-300 hover:text-darkbrown transition"
                aria-label={showPasswordConfirmation ? "Sembunyikan konfirmasi kata sandi" : "Lihat konfirmasi kata sandi"}
                title={showPasswordConfirmation ? "Sembunyikan konfirmasi kata sandi" : "Lihat konfirmasi kata sandi"}
              >
                {showPasswordConfirmation ? (
                  <Eye className="w-5 h-5" />
                ) : (
                  <EyeOff className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-4 rounded-full bg-darkbrown text-cream font-bold text-sm shadow-md hover:bg-darkbrown-600 disabled:opacity-50 transition flex items-center justify-center gap-2 group"
          >
            {isSubmitting ? (
              <span className="animate-spin rounded-full h-5 w-5 border-2 border-cream border-t-transparent" />
            ) : (
              <>
                <UserPlus className="w-4 h-4 text-peach-300" />
                Daftar Akun Sekarang
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </>
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="pt-4 border-t border-peach-100 text-center">
          <p className="text-xs text-darkbrown-400">
            Sudah memiliki akun?{" "}
            <Link
              to="/login"
              className="font-bold text-peach-dark hover:underline"
            >
              Masuk di Sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
