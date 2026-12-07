import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, LogIn, ArrowRight } from 'lucide-react';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result?.success) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-darkbrown-700">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-peach-100 shadow-xl space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <img
              src="/images/logonial.png"
              alt="Logo NIAL KITCHEN"
              className="w-16 h-16 rounded-full object-cover border border-peach-200 shadow-soft shrink-0" // Ubah w-10 h-10 menjadi w-16 h-16 (atau w-14 h-14)
            />
          </div>
          <h2 className="font-serif text-3xl font-bold text-darkbrown tracking-tight">
            Selamat Datang Kembali
          </h2>
          <p className="text-xs text-darkbrown-400">
            Masuk untuk melanjutkan pesanan pie buah segar Anda.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-2">
              Email
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full pl-12 pr-4 py-3.5 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm text-darkbrown placeholder-darkbrown-300 focus:outline-none focus:border-peach-400 focus:ring-2 focus:ring-peach-200 transition"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider">
                Kata Sandi
              </label>
            </div>
            <div className="relative">
              <Lock className="w-5 h-5 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3.5 bg-cream-50/60 rounded-2xl border border-peach-200 text-sm text-darkbrown placeholder-darkbrown-300 focus:outline-none focus:border-peach-400 focus:ring-2 focus:ring-peach-200 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-full bg-darkbrown text-cream font-bold text-sm shadow-md hover:bg-darkbrown-600 disabled:opacity-50 transition flex items-center justify-center gap-2 group"
          >
            {isSubmitting ? (
              <span className="animate-spin rounded-full h-5 w-5 border-2 border-cream border-t-transparent" />
            ) : (
              <>
                <LogIn className="w-4 h-4 text-peach-300" />
                Masuk ke Akun
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </>
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="pt-4 border-t border-peach-100 text-center space-y-3">
          <p className="text-xs text-darkbrown-400">
            Belum memiliki akun NIAL KITCHEN?{' '}
            <Link to="/register" className="font-bold text-peach-dark hover:underline">
              Daftar Sekarang
            </Link>
          </p>
          <p className="text-[11px] text-darkbrown-300">
            Admin toko?{' '}
            <Link to="/admin/login" className="font-semibold text-darkbrown hover:underline">
              Masuk Dasbor Admin
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};
