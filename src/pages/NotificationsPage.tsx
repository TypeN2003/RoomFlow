import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  CalendarCheck,
  XCircle,
  AlertTriangle,
  Clock,
  Trash2,
  Check,
  Sparkles,
  Info,
  ExternalLink
} from 'lucide-react';
import { useMockData } from '../hooks/useMockData';
import { Notification, NotificationType } from '../types';
import { EmptyState } from '../components/common/EmptyState';

interface NotificationsPageProps {
  onNavigate: (tab: any, params?: any) => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ onNavigate }) => {
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification
  } = useMockData();

  const [selectedType, setSelectedType] = useState<string>('all');

  // Relative timestamp calculation helper
  const getRelativeTime = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const mins = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (mins < 1) return 'เมื่อสักครู่';
    if (mins < 60) return `${mins} นาทีที่แล้ว`;
    if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
    if (days === 1) return 'เมื่อวานนี้';
    return `${days} วันที่แล้ว`;
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'upcoming':
        return (
          <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        );
      case 'cancelled':
        return (
          <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
        );
      case 'new_booking':
        return (
          <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </div>
        );
      case 'system':
      default:
        return (
          <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        );
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (selectedType === 'all') return true;
    if (selectedType === 'unread') return !n.isRead;
    return n.type === selectedType;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Bell className="w-5 h-5 text-blue-600" />
              <span>การแจ้งเตือน</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              คุณมี {unreadNotificationCount} การแจ้งเตือนที่ยังไม่ได้อ่าน
            </p>
          </div>

          {unreadNotificationCount > 0 && (
            <button
              onClick={markAllNotificationsRead}
              className="px-3.5 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-xl transition-colors flex items-center gap-1.5 self-start sm:self-auto border border-blue-200/60 dark:border-blue-900/60"
            >
              <CheckCheck className="w-4 h-4" />
              <span>ทำเครื่องหมายว่าอ่านแล้วทั้งหมด</span>
            </button>
          )}
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-2 border-t border-slate-100 dark:border-slate-800">
          {[
            { id: 'all', label: 'ทั้งหมด' },
            { id: 'unread', label: 'ยังไม่อ่าน' },
            { id: 'upcoming', label: 'ใกล้ถึงเวลาประชุม' },
            { id: 'new_booking', label: 'การจองใหม่' },
            { id: 'cancelled', label: 'การยกเลิก' },
            { id: 'system', label: 'ระบบ' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedType(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedType === cat.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-750'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notification Items List */}
      {filteredNotifications.length > 0 ? (
        <div className="space-y-3">
          {filteredNotifications.map(notification => (
            <div
              key={notification.id}
              onClick={() => {
                markNotificationRead(notification.id);
                if (notification.linkToBookingId) {
                  onNavigate('my-bookings');
                }
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                !notification.isRead
                  ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/60 hover:bg-blue-50/70 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                {getNotificationIcon(notification.type)}
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm leading-snug ${!notification.isRead ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-700 dark:text-slate-300'}`}>
                      {notification.message}
                    </p>
                    {!notification.isRead && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{getRelativeTime(notification.timestamp)}</span>
                    {notification.linkToBookingId && (
                      <span className="text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-0.5">
                        <span>ดูรายการจอง</span>
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1 self-start shrink-0">
                {!notification.isRead && (
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      markNotificationRead(notification.id);
                    }}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="ทำเครื่องหมายว่าอ่านแล้ว"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={e => {
                    e.stopPropagation();
                    deleteNotification(notification.id);
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                  title="ลบการแจ้งเตือน"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="ไม่มีการแจ้งเตือนในหมวดหมู่นี้"
          description="การแจ้งเตือนเกี่ยวกับการจอง การเปลี่ยนแปลงเวลา หรือข่าวสารระบบจะแสดงที่นี่"
          actionText="ดูการแจ้งเตือนทั้งหมด"
          onAction={() => setSelectedType('all')}
        />
      )}
    </div>
  );
};
