import React, { useState, useMemo } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { formatNotificationTitle, getOrderStatusInfo } from '../../utils/notificationFormat';
import { Bell, Check, Clock, ChevronRight, ShoppingBag } from 'lucide-react';

export const NotificationsPage = () => {
  const { notifications, unreadCount, markAllAsRead, openNotificationDetail } = useNotifications();
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'unread'

  const filteredNotifications = useMemo(() => {
    if (filterTab === 'unread') {
      return notifications.filter((n) => !n.read_at);
    }
    return notifications;
  }, [notifications, filterTab]);

  return (
    <div className="py-8 sm:py-12 bg-cream-50/60 min-h-[80vh]">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">

        {/* Header */}
        <div className="pb-5 border-b border-peach-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-sage-dark uppercase tracking-wider mb-1">
              <Bell className="w-4 h-4" />
              Pemberitahuan
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-darkbrown">
              Semua Notifikasi ({notifications.length})
            </h1>
            <p className="text-xs text-darkbrown-400 mt-1">
              Ketuk salah satu notifikasi untuk melihat rincian lengkap pesanan dan statusnya.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-cream-200 border border-peach-300 text-xs font-bold text-darkbrown hover:bg-peach-200 transition self-start sm:self-auto"
            >
              <Check className="w-4 h-4" />
              Tandai Semua Sudah Dibaca
            </button>
          )}
        </div>

        {/* Responsive Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition whitespace-nowrap ${
              filterTab === 'all'
                ? 'bg-darkbrown text-cream shadow-xs'
                : 'bg-white border border-peach-200 text-darkbrown-400 hover:bg-peach-50 hover:text-darkbrown'
            }`}
          >
            Semua ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab('unread')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              filterTab === 'unread'
                ? 'bg-darkbrown text-cream shadow-xs'
                : 'bg-white border border-peach-200 text-darkbrown-400 hover:bg-peach-50 hover:text-darkbrown'
            }`}
          >
            <span>Belum Dibaca</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-peach-500 text-white text-[10px] leading-none">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* List */}
        <div className="bg-white rounded-3xl border border-peach-100 shadow-soft overflow-hidden divide-y divide-peach-50">
          {filteredNotifications.length === 0 ? (
            <div className="p-10 sm:p-16 text-center text-darkbrown-300 space-y-2">
              <Bell className="w-12 h-12 mx-auto text-peach-200 stroke-1" />
              <p className="font-bold text-base text-darkbrown">
                {filterTab === 'unread' ? 'Semua Notifikasi Sudah Dibaca' : 'Belum Ada Notifikasi'}
              </p>
              <p className="text-xs">Pemberitahuan terkait status pesanan Anda akan muncul di sini.</p>
            </div>
          ) : (
            filteredNotifications.map((n) => {
              const isUnread = !n.read_at;
              const data = n.data || {};
              const statusInfo = data.order_status ? getOrderStatusInfo(data.order_status) : null;

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => openNotificationDetail(n)}
                  className={`w-full text-left p-4 sm:p-6 transition cursor-pointer flex gap-3 sm:gap-4 items-start group ${
                    isUnread ? 'bg-peach-50/40 hover:bg-peach-100/40' : 'hover:bg-cream-50'
                  }`}
                >
                  <div
                    className={`mt-1.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full shrink-0 ${
                      isUnread ? 'bg-peach-500 shadow-xs' : 'bg-transparent border border-peach-200'
                    }`}
                  />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <h4 className="font-serif font-bold text-sm sm:text-base text-darkbrown">
                          {formatNotificationTitle(data.title)}
                        </h4>
                        {data.order_number && (
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-cream-100 text-peach-dark border border-peach-200">
                            #{data.order_number}
                          </span>
                        )}
                      </div>

                      <span className="text-[11px] sm:text-xs text-darkbrown-300 flex items-center gap-1 shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(n.created_at).toLocaleString('id-ID', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-darkbrown-400 leading-relaxed line-clamp-2 sm:line-clamp-none">
                      {data.message}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {statusInfo && (
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusInfo.className}`}>
                            {statusInfo.label}
                          </span>
                        )}
                        {typeof data.total_amount === 'number' && data.total_amount > 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-darkbrown bg-cream-100 px-2.5 py-0.5 rounded-full">
                            <ShoppingBag className="w-3 h-3 text-peach-dark" />
                            Rp{Number(data.total_amount).toLocaleString('id-ID')}
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-peach-dark group-hover:translate-x-0.5 transition-transform ml-auto">
                        Lihat Detail
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
};
