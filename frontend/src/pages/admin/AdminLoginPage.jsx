import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ShieldCheck, Mail, Lock, LogIn, ArrowRight } from "lucide-react";
import Swal from "sweetalert2";

export const AdminLoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result?.success) {
      if (result.user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        Swal.fire({
          icon: "error",
          title: "Akses Ditolak",
          text: "Akun Anda bukan Administrator toko NIAL KITCHEN.",
          confirmButtonColor: "#56351F",
        });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-darkbrown-700 p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 shadow-2xl border border-peach-200 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <img
              src="/images/logonial.png"
              alt="Logo NIAL KITCHEN"
              className="w-12 h-12 rounded-full object-cover border border-peach-200 shadow-soft shrink-0"
            />
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-darkbrown">
            NIAL KITCHEN Admin
          </h2>
          <p className="text-xs text-darkbrown-400">
            Masuk dengan kredensial administrator toko.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
              Email Admin
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@nialkitchen.com"
                className="w-full pl-12 pr-4 py-3 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm focus:outline-none focus:border-peach-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
              Kata Sandi Admin
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm focus:outline-none focus:border-peach-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-full bg-darkbrown text-cream font-bold text-sm shadow hover:bg-darkbrown-600 disabled:opacity-50 transition flex items-center justify-center gap-2 group mt-2"
          >
            {isSubmitting ? (
              <span className="animate-spin rounded-full h-5 w-5 border-2 border-cream border-t-transparent" />
            ) : (
              <>
                <LogIn className="w-4 h-4 text-peach-300" />
                Masuk Dashboard Admin
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-peach-100 text-center">
          <Link
            to="/"
            className="text-xs text-darkbrown-400 hover:text-darkbrown transition"
          >
            ← Kembali ke Website Toko Utama
          </Link>
        </div>
      </div>
    </div>
  );
};
