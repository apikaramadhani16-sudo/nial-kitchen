import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { User, Phone, Mail, Lock, ShieldCheck, Check } from "lucide-react";
import Swal from "sweetalert2";

export const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const [passwordData, setPasswordData] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      const res = await api.put("/user/profile", profileData);
      if (res.data.success) {
        updateUser(res.data.data);
        Swal.fire({
          icon: "success",
          title: "Profil Diperbarui",
          text: "Data profil Anda telah berhasil disimpan.",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal Memperbarui",
        text: err.response?.data?.message || "Terjadi kesalahan.",
        confirmButtonColor: "#56351F",
      });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.password !== passwordData.password_confirmation) {
      Swal.fire({
        icon: "error",
        title: "Konfirmasi Password Tidak Cocok",
        text: "Password baru dan konfirmasi password harus sama.",
        confirmButtonColor: "#56351F",
      });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await api.put("/user/password", passwordData);
      if (res.data.success) {
        Swal.fire({
          icon: "success",
          title: "Kata Sandi Berhasil Diubah",
          text: "Gunakan kata sandi baru Anda untuk masuk berikutnya.",
          timer: 2000,
          showConfirmButton: false,
        });
        setPasswordData({
          current_password: "",
          password: "",
          password_confirmation: "",
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal Mengubah Kata Sandi",
        text:
          err.response?.data?.message || "Kata sandi saat ini tidak sesuai.",
        confirmButtonColor: "#56351F",
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="py-12 bg-cream-50/60 min-h-[80vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="pb-6 border-b border-peach-100">
          <div className="flex items-center gap-2 text-xs font-bold text-sage-dark uppercase tracking-wider mb-1">
            <User className="w-4 h-4" />
            Pengaturan Akun
          </div>
          <h1 className="font-serif text-3xl font-bold text-darkbrown">
            Profil Pelanggan
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1: Informasi Dasar */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-6">
            <h3 className="font-serif font-bold text-xl text-darkbrown pb-3 border-b border-peach-50">
              Informasi Pribadi
            </h3>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
                  Email Akun
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 rounded-2xl border border-gray-200 text-sm text-darkbrown-400 cursor-not-allowed"
                  />
                </div>
                <span className="text-[10px] text-darkbrown-300 mt-1 block">
                  Email tidak dapat diubah
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={profileData.name}
                    onChange={(e) =>
                      setProfileData({ ...profileData, name: e.target.value })
                    }
                    className="w-full pl-11 pr-4 py-3 bg-cream-50/50 rounded-2xl border border-peach-200 text-sm text-darkbrown focus:outline-none focus:border-peach-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
                  Nomor WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={profileData.phone}
                    onChange={(e) =>
                      setProfileData({ ...profileData, phone: e.target.value })
                    }
                    className="w-full pl-11 pr-4 py-3 bg-cream-50/50 rounded-2xl border border-peach-200 text-sm text-darkbrown focus:outline-none focus:border-peach-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="w-full py-3.5 rounded-full bg-darkbrown text-cream font-bold text-xs shadow hover:bg-darkbrown-600 disabled:opacity-40 transition flex items-center justify-center gap-2"
              >
                {isUpdatingProfile ? "Menyimpan..." : "Simpan Perubahan Profil"}
              </button>
            </form>
          </div>

          {/* Card 2: Keamanan / Ganti Kata Sandi */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-peach-100 shadow-soft space-y-6">
            <h3 className="font-serif font-bold text-xl text-darkbrown pb-3 border-b border-peach-50">
              Ganti Kata Sandi
            </h3>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
                  Kata Sandi Saat Ini
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={passwordData.current_password}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        current_password: e.target.value,
                      })
                    }
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-3 bg-cream-50/50 rounded-2xl border border-peach-200 text-sm focus:outline-none focus:border-peach-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
                  Kata Sandi Baru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordData.password}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        password: e.target.value,
                      })
                    }
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-11 pr-4 py-3 bg-cream-50/50 rounded-2xl border border-peach-200 text-sm focus:outline-none focus:border-peach-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-darkbrown uppercase tracking-wider mb-1.5">
                  Ulangi Kata Sandi Baru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-darkbrown-300 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordData.password_confirmation}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        password_confirmation: e.target.value,
                      })
                    }
                    placeholder="Konfirmasi kata sandi baru"
                    className="w-full pl-11 pr-4 py-3 bg-cream-50/50 rounded-2xl border border-peach-200 text-sm focus:outline-none focus:border-peach-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdatingPassword}
                className="w-full py-3.5 rounded-full bg-cream-200 border border-peach-300 text-darkbrown font-bold text-xs hover:bg-peach-200 disabled:opacity-40 transition flex items-center justify-center gap-2"
              >
                {isUpdatingPassword ? "Memproses..." : "Ubah Kata Sandi"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
