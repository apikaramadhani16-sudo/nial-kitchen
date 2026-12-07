import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useNotifications } from "../../context/NotificationContext";
import { NotificationDropdown } from "./NotificationDropdown";
import {
  ShoppingBag,
  Bell,
  User,
  LogOut,
  PackageCheck,
  ChevronDown,
  LayoutDashboard,
} from "lucide-react";

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { unreadCount } = useNotifications();
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState("beranda");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== "/") {
      setActiveNavItem(
        location.pathname === "/orders/track" ? "orders/track" : null,
      );
      return undefined;
    }

    const sectionIds = ["beranda", "tentang", "topping", "cara-pesan", "kontak"];
    const hashSection = location.hash.slice(1);
    setActiveNavItem(
      sectionIds.includes(hashSection) ? hashSection : "beranda",
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const activeEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          )[0];

        if (activeEntry) {
          setActiveNavItem(activeEntry.target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );

    sectionIds.forEach((sectionId) => {
      const section = document.getElementById(sectionId);
      if (section) observer.observe(section);
    });

    let scrollFrame;
    if (sectionIds.includes(hashSection)) {
      scrollFrame = requestAnimationFrame(() => {
        document
          .getElementById(hashSection)
          ?.scrollIntoView({ behavior: "smooth" });
      });
    }

    return () => {
      observer.disconnect();
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
    };
  }, [location.pathname, location.hash]);

  const getNavItemClass = (item, baseClass) =>
    `${baseClass} border-b-2 ${
      activeNavItem === item
        ? "border-peach-400 text-darkbrown"
        : "border-transparent text-darkbrown-400"
    }`;

  const handleNavClick = (sectionId) => {
    setActiveNavItem(sectionId);

    if (location.pathname !== "/" || location.hash !== `#${sectionId}`) {
      navigate(`/#${sectionId}`, {
        replace: location.pathname === "/",
      });
    }

    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleHomeClick = (event) => {
    event.preventDefault();
    setActiveNavItem("beranda");
    navigate("/", { replace: location.pathname === "/" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-40 border-t-2 border-t-darkbrown-400 border-b border-b-peach-100 bg-white/95 backdrop-blur-md transition-all duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-9 sm:h-12 xl:h-16">
          {/* BRAND LOGO */}
          <Link to="/" className="flex items-center gap-1 sm:gap-2 shrink-0 group">
            <img
              src="/images/logonial.png"
              alt="Logo Nial Kitchen"
              className="w-6 h-6 sm:w-8 sm:h-8 xl:w-10 xl:h-10 rounded-full object-cover shadow-soft border border-peach-200 group-hover:scale-105 transition"
            />
            <div>
              <span className="font-serif font-bold text-[9px] sm:text-xs xl:text-lg tracking-tight text-darkbrown block leading-none">
                NIAL KITCHEN
              </span>
            </div>
          </Link>

          {/* DESKTOP NAV LINKS */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-x-10 lg:gap-x-5 xl:gap-x-5">
            <Link
              to="/"
              onClick={handleHomeClick}
              aria-current={activeNavItem === "beranda" ? "page" : undefined}
              className={getNavItemClass(
                "beranda",
                "text-xs lg:text-sm font-semibold hover:text-peach-dark transition py-1 whitespace-nowrap",
              )}
            >
              Beranda
            </Link>
            <button
              type="button"
              onClick={() => handleNavClick("tentang")}
              aria-current={activeNavItem === "tentang" ? "location" : undefined}
              className={getNavItemClass(
                "tentang",
                "text-xs lg:text-sm font-semibold hover:text-darkbrown transition py-1 whitespace-nowrap",
              )}
            >
              Tentang Kami
            </button>
            <button
              type="button"
              onClick={() => handleNavClick("topping")}
              aria-current={activeNavItem === "topping" ? "location" : undefined}
              className={getNavItemClass(
                "topping",
                "text-xs lg:text-sm font-semibold hover:text-darkbrown transition py-1 whitespace-nowrap",
              )}
            >
              Pilihan Topping
            </button>
            <button
              type="button"
              onClick={() => handleNavClick("cara-pesan")}
              aria-current={activeNavItem === "cara-pesan" ? "location" : undefined}
              className={getNavItemClass(
                "cara-pesan",
                "text-xs lg:text-sm font-semibold hover:text-darkbrown transition py-1 whitespace-nowrap",
              )}
            >
              Cara Pemesanan
            </button>
            <button
              type="button"
              onClick={() => handleNavClick("kontak")}
              aria-current={activeNavItem === "kontak" ? "location" : undefined}
              className={getNavItemClass(
                "kontak",
                "text-xs lg:text-sm font-semibold hover:text-darkbrown transition py-1 whitespace-nowrap",
              )}
            >
              Kontak
            </button>
            <Link
              to="/orders/track"
              aria-current={
                activeNavItem === "orders/track" ? "page" : undefined
              }
              className={`text-xs lg:text-sm font-semibold hover:text-darkbrown transition flex items-center gap-1.5 px-3 py-1.5 rounded-full border whitespace-nowrap shadow-sm ${
                activeNavItem === "orders/track"
                  ? "text-darkbrown bg-sage-100 border-sage-300"
                  : "text-sage-dark bg-sage-50 border-sage-200"
              }`}
            >
              <PackageCheck className="w-4 h-4" />
              Cek Status Pesanan
            </Link>
          </nav>

          {/* RIGHT ACTION BUTTONS */}
          <div className="flex items-center gap-1 sm:gap-2 xl:gap-3 shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-1.5 sm:p-2 xl:p-2.5 rounded-full text-darkbrown-400 hover:text-darkbrown hover:bg-cream-100 transition"
                aria-label="Notifikasi"
              >
                <Bell className="w-4 h-4 xl:w-5 xl:h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-peach-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              <NotificationDropdown
                isOpen={notifDropdownOpen}
                onClose={() => setNotifDropdownOpen(false)}
              />
            </div>

            {/* Shopping Cart Icon */}
            <Link
              to="/cart"
              className="relative p-1.5 sm:p-2 xl:p-2.5 rounded-full text-darkbrown-400 hover:text-darkbrown hover:bg-cream-100 transition"
              aria-label="Keranjang Belanja"
            >
              <ShoppingBag className="w-4 h-4 xl:w-5 xl:h-5" />
              {itemCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-darkbrown text-cream text-[10px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* User Profile / Login */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1.5 xl:gap-2 pl-2 pr-3 py-1 rounded-full bg-cream-100 border border-peach-200 hover:bg-peach-50 transition"
                >
                  <div className="w-6 h-6 xl:w-8 xl:h-8 rounded-full bg-peach-300 text-darkbrown font-bold text-xs flex items-center justify-center uppercase">
                    {user?.name?.charAt(0) || "U"}
                  </div>
                  <span className="text-xs font-semibold text-darkbrown max-w-[90px] truncate hidden sm:inline">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-darkbrown-300" />
                </button>

                {userDropdownOpen && (
                  <div
                    onMouseLeave={() => setUserDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-peach-100 py-2 z-50"
                  >
                    <div className="px-4 py-3 border-b border-peach-50">
                      <p className="text-xs text-darkbrown-300">Masuk sebagai</p>
                      <p className="text-sm font-bold text-darkbrown truncate">
                        {user?.name}
                      </p>
                      <p className="text-[11px] text-darkbrown-400 truncate">
                        {user?.email}
                      </p>
                      <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-sage-100 text-sage-dark">
                        {user?.role === "admin" ? "Administrator" : "Pelanggan"}
                      </span>
                    </div>

                    {isAdmin && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-darkbrown hover:bg-peach-50 transition"
                      >
                        <LayoutDashboard className="w-4 h-4 text-peach-dark" />
                        Dasbor Admin
                      </Link>
                    )}

                    <Link
                      to="/orders"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-darkbrown-500 hover:bg-cream-100 transition"
                    >
                      <PackageCheck className="w-4 h-4 text-darkbrown-400" />
                      Riwayat Pesanan
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-darkbrown-500 hover:bg-cream-100 transition"
                    >
                      <User className="w-4 h-4 text-darkbrown-400" />
                      Profil Saya
                    </Link>

                    <div className="border-t border-peach-50 my-1" />

                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition text-left"
                    >
                      <LogOut className="w-4 h-4 text-red-500" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link
                  to="/login"
                  className="text-xs font-bold text-darkbrown px-3 py-1.5 rounded-full hover:bg-cream-100 transition whitespace-nowrap"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="inline-block text-xs font-bold text-white bg-darkbrown px-4 py-1.5 rounded-full shadow-soft hover:bg-darkbrown-600 transition whitespace-nowrap"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Compact horizontal navigation for phones and tablets */}
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden flex items-center gap-3 overflow-x-auto whitespace-nowrap border-t border-peach-50 px-1 py-2 text-xs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Link
            to="/"
            onClick={handleHomeClick}
            aria-current={activeNavItem === "beranda" ? "page" : undefined}
            className={getNavItemClass(
              "beranda",
              "shrink-0 font-semibold hover:text-darkbrown transition",
            )}
          >
            Beranda
          </Link>
          <button
            type="button"
            onClick={() => handleNavClick("tentang")}
            aria-current={activeNavItem === "tentang" ? "location" : undefined}
            className={getNavItemClass(
              "tentang",
              "shrink-0 font-semibold hover:text-darkbrown transition",
            )}
          >
            Tentang Kami
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("topping")}
            aria-current={activeNavItem === "topping" ? "location" : undefined}
            className={getNavItemClass(
              "topping",
              "shrink-0 font-semibold hover:text-darkbrown transition",
            )}
          >
            Pilihan Topping
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("cara-pesan")}
            aria-current={activeNavItem === "cara-pesan" ? "location" : undefined}
            className={getNavItemClass(
              "cara-pesan",
              "shrink-0 font-semibold hover:text-darkbrown transition",
            )}
          >
            Cara Pemesanan
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("kontak")}
            aria-current={activeNavItem === "kontak" ? "location" : undefined}
            className={getNavItemClass(
              "kontak",
              "shrink-0 font-semibold hover:text-darkbrown transition",
            )}
          >
            Kontak
          </button>
          <Link
            to="/orders/track"
            aria-current={
              activeNavItem === "orders/track" ? "page" : undefined
            }
            className={`shrink-0 font-semibold transition ${
              activeNavItem === "orders/track"
                ? "border-b-2 border-peach-400 text-darkbrown"
                : "text-sage-dark"
            }`}
          >
            Cek Status Pesanan
          </Link>
        </nav>
      </div>
    </header>
  );
};