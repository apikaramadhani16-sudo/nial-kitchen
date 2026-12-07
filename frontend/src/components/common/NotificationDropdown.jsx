import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { formatNotificationTitle } from '../../utils/notificationFormat';
import { Bell, Check, Clock, ExternalLink, ChevronRight } from 'lucide-react';

export const NotificationDropdown = ({ isOpen, onClose }) => {
  const { notifications, unreadCount, markAllAsRead, openNotificationDetail } = useNotifications();
  const { isAdmin } = useAuth();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNotificationClick = async (item) => {
    onClose();
    await openNotificationDetail(item);
  };

  return (
    <div
      ref={dropdownRef}
      className="fixed inset-x-3 top-12 sm:top-auto sm:inset-x-auto sm:right-0 sm:mt-3 w-auto max-w-md mx-auto sm:mx-0 sm:w-96 bg-white rounded-2xl shadow-2xl border border-peach-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150"
    >
      <div className="p-3.5 sm:p-4 bg-gradient-to-r from-cream-100 to-peach-50 border-b border-peach-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-darkbrown shrink-0" />
          <h3 className="font-serif font-bold text-darkbrown text-sm sm:text-base truncate">
            Notifikasi
          </h3>
          {unreadCount > 0 && (
            <span className="bg-peach-400 text-darkbrown text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0">
              {unreadCount} Baru
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="text-[11px] sm:text-xs text-sage-dark hover:text-darkbrown flex items-center gap-1 font-semibold transition shrink-0"
          >
            <Check className="w-3.5 h-3.5" />
            Tandai Dibaca
          </button>
        )}
      </div>

      <div className="max-h-[65vh] sm:max-h-80 overflow-y-auto divide-y divide-peach-50">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-darkbrown-300">
            <Bell className="w-10 h-10 mx-auto text-peach-200 mb-2 stroke-1" />
            <p className="text-sm font-medium">Belum ada notifikasi.</p>
          </div>
        ) : (
          notifications.slice(0, 6).map((n) => {
            const isUnread = !n.read_at;
            const data = n.data || {};
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => handleNotificationClick(n)}
                className={`w-full text-left p-3.5 sm:p-4 transition cursor-pointer flex gap-2.5 sm:gap-3 items-start group ${
                  isUnread ? 'bg-peach-50/50 hover:bg-peach-100/50' : 'hover:bg-cream-100/50'
                }`}
              >
                <div className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${isUnread ? 'bg-peach-500' : 'bg-transparent border border-peach-200'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-xs sm:text-sm font-semibold text-darkbrown truncate">
                      {formatNotificationTitle(data.title)}
                    </p>
                    <span className="text-[10px] sm:text-[11px] text-darkbrown-300 flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {new Date(n.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-darkbrown-400 line-clamp-2 leading-relaxed">
                    {data.message}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] font-semibold text-peach-dark">
                    <span>{data.order_number ? `#${data.order_number}` : ''}</span>
                    <span className="inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                      Lihat detail
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="p-3 bg-cream-50 text-center border-t border-peach-100">
        <Link
          to={isAdmin ? '/admin/notifications' : '/notifications'}
          onClick={onClose}
          className="text-xs text-darkbrown-500 hover:text-darkbrown font-semibold flex items-center justify-center gap-1 transition"
        >
          Lihat Semua Notifikasi
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
};
