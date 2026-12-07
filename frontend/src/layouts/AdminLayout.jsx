import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Sliders,
  Settings,
  Bell,
  LogOut,
  Store,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dasbor Utama" },
    { to: "/admin/orders", icon: ShoppingBag, label: "Kelola Pesanan" },
    { to: "/admin/payments", icon: CreditCard, label: "Verifikasi Pembayaran" },
    { to: "/admin/product", icon: Sliders, label: "Pengaturan Produk & Harga" },
    { to: "/admin/settings", icon: Settings, label: "Pengaturan Toko" },
    {
      to: "/admin/notifications",
      icon: Bell,
      label: "Notifikasi Admin",
      badge: unreadCount,
    },
  ];

  return (
    <div className="min-h-screen bg-cream-50/70 flex text-darkbrown font-sans">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-darkbrown/40 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* ADMIN SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-72 bg-white border-r border-peach-100 flex flex-col z-50 transition-transform duration-300 shadow-sm lg:shadow-none ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Top Header Logo (Pinned) */}
        <div className="p-5 sm:p-6 pb-4 border-b border-peach-100 shrink-0 bg-white">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex items-center justify-center gap-3">
                <img
                  src="/images/logonial.png"
                  alt="Logo NIAL KITCHEN"
                  className="w-16 h-16 rounded-full object-cover border border-peach-200 shadow-soft shrink-0" // Ubah w-10 h-10 menjadi w-16 h-16 (atau w-14 h-14)
                />
              </div>
              <div>
                <span className="font-serif font-bold text-lg text-darkbrown block leading-tight">
                  NIAL KITCHEN
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-peach-dark block">
                  Panel Admin
                </span>
              </div>
            </Link>

            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-xl hover:bg-cream-100 text-darkbrown-300 hover:text-darkbrown transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Navigation Items */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 py-4 space-y-1">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition ${
                      isActive
                        ? "bg-peach-100 text-darkbrown shadow-xs border border-peach-200"
                        : "text-darkbrown-400 hover:text-darkbrown hover:bg-cream-100/60"
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0 text-peach-dark" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-peach-500 text-white text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Box (Pinned at bottom) */}
        <div className="p-4 sm:p-5 border-t border-peach-100 bg-cream-50/70 space-y-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-peach-300 text-darkbrown font-bold text-xs flex items-center justify-center uppercase shrink-0 shadow-xs">
              {user?.name?.charAt(0) || "A"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-darkbrown truncate">
                {user?.name}
              </p>
              <p className="text-[10px] text-darkbrown-300 truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Link
              to="/"
              className="flex-1 text-center py-2 rounded-xl bg-white border border-peach-200 text-[11px] font-bold text-darkbrown hover:bg-peach-100 transition flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <Store className="w-3.5 h-3.5" />
              Lihat Toko
            </Link>

            <button
              onClick={() => logout()}
              className="py-2 px-3 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 text-[11px] font-bold transition flex items-center justify-center"
              title="Keluar"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN ADMIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-peach-100 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-darkbrown hover:bg-cream-100"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden sm:block">
              <span className="text-xs text-darkbrown-300 font-medium">
                Panel Kontrol Operasional Toko
              </span>
              <p className="text-sm font-bold text-darkbrown">
                NIAL KITCHEN Malang
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/notifications"
              className="relative p-2.5 rounded-full text-darkbrown-400 hover:text-darkbrown hover:bg-cream-100 transition"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-peach-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </Link>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sage-50 text-sage-dark text-xs font-bold border border-sage-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Terotentikasi</span>
            </div>
          </div>
        </header>

        {/* Admin Page Content */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
