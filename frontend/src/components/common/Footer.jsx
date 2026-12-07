import React from "react";
import { Link } from "react-router-dom";
import {
  Phone,
  MapPin,
  Heart,
  ShieldCheck,
  Clock,
  CreditCard,
  Sparkles,
} from "lucide-react";

export const InstagramIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 640 640"
    {...props}
  >
    <path
      fill="currentColor"
      d="M320.3 205c-63.5-.2-115.1 51.2-115.3 114.7S256.2 434.8 319.7 435S434.8 383.8 435 320.3S383.8 205.2 320.3 205m-.6 40.4c41.2-.2 74.7 33.1 74.9 74.3s-33.1 74.7-74.3 74.9s-74.7-33.1-74.9-74.3s33.1-74.7 74.3-74.9m93.4-45.1c0-14.8 12-26.8 26.8-26.8s26.8 12 26.8 26.8s-12 26.8-26.8 26.8s-26.8-12-26.8-26.8m129.7 27.2c-1.7-35.9-9.9-67.7-36.2-93.9c-26.2-26.2-58-34.4-93.9-36.2c-37-2.1-147.9-2.1-184.9 0c-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9c1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0c35.9-1.7 67.7-9.9 93.9-36.2c26.2-26.2 34.4-58 36.2-93.9c2.1-37 2.1-147.8 0-184.8M495 452c-7.8 19.6-22.9 34.7-42.6 42.6c-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6c-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6c29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6c11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1"
    />
  </svg>
);

export const TiktokIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    {...props}
  >
    <path
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="3.833"
      d="M21.358 19.14q-8.833-.426-12.28 6.298c-3.446 6.725-.598 17.729 10.9 17.729c11.5 0 11.832-11.112 11.832-12.276V17.875q3.69 2.336 6.22 2.813q2.533.476 3.22.422v-6.476q-2.342-.282-4.05-1.076c-1.709-.794-5.096-2.997-5.096-6.226q.003.024 0-2.499h-7.118q-.031 23.724 0 26.058c.031 2.334-1.78 5.6-5.45 5.6c-3.672 0-5.483-3.263-5.483-5.367c0-1.288.443-3.155 2.272-4.538c1.085-.82 2.59-1.148 5.033-1.148z"
    />
  </svg>
);

export const Footer = () => {
  return (
    <footer
      id="kontak"
      className="bg-darkbrown-700 text-cream-100 pt-16 pb-12 border-t-4 border-peach-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-darkbrown-500">
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/logonial.png"
                alt="Logo NIAL KITCHEN"
                className="w-10 h-10 rounded-full object-cover border border-peach-200 shadow-soft shrink-0"
              />
              <span className="font-serif font-bold text-2xl tracking-tight text-white">
                NIAL KITCHEN
              </span>
            </div>
            <p className="text-sm text-cream-200/80 leading-relaxed">
              "Pie buah buatan rumahan dengan kulit renyah, vla lembut, dan buah
              segar pilihan. Hadirkan camilan manis yang membuat setiap momen
              semakin istimewa."
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-lg text-white mb-4">
              Navigasi Toko
            </h4>
            <ul className="space-y-2 text-sm text-cream-200/80">
              <li>
                <Link to="/" className="hover:text-peach-200 transition">
                  Beranda
                </Link>
              </li>
              <li>
                <a href="#tentang" className="hover:text-peach-200 transition">
                  Tentang Pie Buah
                </a>
              </li>
              <li>
                <a href="#topping" className="hover:text-peach-200 transition">
                  Pilihan Topping Buah
                </a>
              </li>
              <li>
                <a
                  href="#cara-pesan"
                  className="hover:text-peach-200 transition"
                >
                  Cara Pemesanan
                </a>
              </li>
              <li>
                <Link
                  to="/orders/track"
                  className="hover:text-peach-200 transition"
                >
                  Cek Status Pesanan
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="hover:text-peach-200 transition text-xs opacity-60 hover:opacity-100"
                >
                  Portal Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Ketentuan & Pembayaran */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-lg text-white mb-4">
              Ketentuan & Bayar
            </h4>
            <div className="space-y-2 text-xs text-cream-200/80">
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-peach-300 shrink-0 mt-0.5" />
                <span>
                  Pemesanan maksimal <strong>H-1 (besok)</strong> demi menjaga
                  kesegaran buah & vla.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CreditCard className="w-4 h-4 text-peach-300 shrink-0 mt-0.5" />
                <span>
                  <strong>Transfer Bank BCA</strong> (3310782920 a/n NIAL
                  KITCHEN) & <strong>Bayar Tunai</strong> saat diterima.
                </span>
              </div>
            </div>
          </div>

          {/* Col 4: Kontak & Alamat Toko */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-lg text-white mb-4">
              Kontak & Alamat
            </h4>
            <div className="space-y-3 text-xs text-cream-200/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-peach-300 shrink-0 mt-0.5" />
                <span>
                  Jalan Kresno RT 07 RW 01, Kelurahan Polehan, Kecamatan
                  Blimbing, Kota Malang, Jawa Timur.
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-peach-300 shrink-0" />
                <a
                  href="https://wa.me/6288989815771"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-peach-200 font-semibold transition"
                >
                  WhatsApp: +62 889-8981-5771
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <TiktokIcon className="w-4 h-4 text-peach-300 shrink-0" />
                <a
                  href="https://www.tiktok.com/@moci_moly?lang=en-GB"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-peach-200 font-semibold transition"
                >
                  Tiktok : Nial Kitchen
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <InstagramIcon className="w-4 h-4 text-peach-300 shrink-0" />
                <a
                  href="https://www.instagram.com/veri_prestyaningrum/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-peach-200 font-semibold transition"
                >
                  Instagram : @NIAL KITCHEN
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-center text-xs text-cream-200/60 gap-4 text-center">
          <p>
            © {new Date().getFullYear()} PIE BUAH NIAL KITCHEN. PJBL CINDY SAFA
            AVIKA RAMADHANI
          </p>
        </div>
      </div>
    </footer>
  );
};
