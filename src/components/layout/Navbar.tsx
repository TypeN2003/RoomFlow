import React, { useState } from 'react';
import {
  Menu,
  Bell,
  Sun,
  Moon,
  Search,
  Check,
  Calendar,
  Layers,
  ChevronRight,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useMockData } from '../../hooks/useMockData';
import { ActiveNavTab } from './Sidebar';
import { UserAvatar } from '../common/UserAvatar';

interface NavbarProps {
  activeTab: ActiveNavTab;
  onSelectTab: (tab: ActiveNavTab) => void;
  onToggleSidebar: () => void;
  onSearchSelect?: (type: 'room' | 'booking', id: string) => void;
}

const TAB_TITLES: Record<ActiveNavTab, { title: string; subtitle: string }> = {
  dashboard: { title: 'แดชบอร์ด', subtitle: 'ภาพรวมการจองและสถานะห้องประชุมวันนี้' },
  book: { title: 'จองห้องประชุม', subtitle: 'ค้นหาห้องว่างและทำการจองแบบเรียลไทม์' },
  rooms: { title: 'ห้องประชุมทั้งหมด', subtitle: 'รายการห้องประชุม ความจุ และสิ่งอำนวยความสะดวก' },
  calendar: { title: 'ปฏิทินการจอง', subtitle: 'ตารางเวลาการใช้ห้องประชุมทั้งหมด' },
  'my-bookings': { title: 'การจองของฉัน', subtitle: 'จัดการรายการจองที่กำลังจะถึงและประวัติการใช้งาน' },
  history: { title: 'ประวัติการจองทั้งหมด (Admin)', subtitle: 'บันทึกการประชุมย้อนหลังและรายงานภาพรวมทั้งองค์กร' },
  notifications: { title: 'การแจ้งเตือน', subtitle: 'รายการแจ้งเตือนการจองและระบบ' },
  settings: { title: 'ตั้งค่า', subtitle: 'จัดการข้อมูลบัญชี การแจ้งเตือน และธีม' },
  'admin-rooms': { title: 'จัดการห้องประชุม (Admin)', subtitle: 'เพิ่ม แก้ไข และดูแลสถานะห้องประชุม' }
};

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onToggleSidebar,
  onSearchSelect
}) => {
  const {
    currentUser,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    theme,
    toggleTheme,
    rooms,
    bookings
  } = useMockData();

  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const currentTabInfo = TAB_TITLES[activeTab] || { title: 'RoomFlow', subtitle: 'ระบบจองห้องประชุม' };

  // Filter for global quick search
  const filteredRooms = searchQuery.trim()
    ? rooms.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()) || String(r.floor).includes(searchQuery))
    : [];

  const filteredBookings = searchQuery.trim()
    ? bookings.filter(b => b.title.toLowerCase().includes(searchQuery.toLowerCase()) || b.date.includes(searchQuery))
    : [];

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between transition-colors">
      {/* Left side: Hamburger + Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors lg:hidden"
          aria-label="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
            <span>RoomFlow</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-600 dark:text-slate-300 font-medium">{currentTabInfo.title}</span>
          </div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight">
            {currentTabInfo.title}
          </h1>
        </div>
      </div>

      {/* Right side: Global Search + Notifications + Theme Toggle + User Avatar */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Quick Search Input */}
        <div className="relative hidden md:block w-56 lg:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setShowSearchDropdown(true);
            }}
            onFocus={() => setShowSearchDropdown(true)}
            placeholder="ค้นหาห้อง หรือการประชุม..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 border border-transparent focus:border-blue-500/50 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-400"
          />

          {/* Quick Search Popover Result */}
          {showSearchDropdown && searchQuery.trim().length > 0 && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowSearchDropdown(false)}
              />
              <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-40 p-3 space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex justify-between items-center text-xs text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">ผลการค้นหา</span>
                  <span>"{searchQuery}"</span>
                </div>

                {/* Rooms Found */}
                <div>
                  <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">
                    ห้องประชุม ({filteredRooms.length})
                  </span>
                  {filteredRooms.length > 0 ? (
                    <div className="space-y-1">
                      {filteredRooms.slice(0, 3).map(r => (
                        <button
                          key={r.id}
                          onClick={() => {
                            setShowSearchDropdown(false);
                            setSearchQuery('');
                            onSelectTab('rooms');
                          }}
                          className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between text-xs transition-colors"
                        >
                          <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                            {r.name}
                          </span>
                          <span className="text-slate-400 text-[11px]">ชั้น {r.floor}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 block px-2">ไม่พบห้องประชุม</span>
                  )}
                </div>

                {/* Bookings Found */}
                <div>
                  <span className="text-[11px] font-semibold uppercase text-slate-400 block mb-1">
                    การประชุม ({filteredBookings.length})
                  </span>
                  {filteredBookings.length > 0 ? (
                    <div className="space-y-1">
                      {filteredBookings.slice(0, 3).map(b => (
                        <button
                          key={b.id}
                          onClick={() => {
                            setShowSearchDropdown(false);
                            setSearchQuery('');
                            onSelectTab('my-bookings');
                          }}
                          className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between text-xs transition-colors"
                        >
                          <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                            {b.title}
                          </span>
                          <span className="text-slate-400 text-[11px]">{b.date}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 block px-2">ไม่พบรายการประชุม</span>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-slate-600" />
          )}
        </button>

        {/* Notifications Bell Button & Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
            title="การแจ้งเตือน"
            aria-label="Open Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse" />
            )}
          </button>

          {/* Quick Notification Dropdown */}
          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-40 p-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      การแจ้งเตือน
                    </span>
                    {unreadNotificationCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                        {unreadNotificationCount} ใหม่
                      </span>
                    )}
                  </div>
                  {unreadNotificationCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> อ่านทั้งหมด
                    </button>
                  )}
                </div>

                {/* Notification Items List */}
                <div className="max-h-72 overflow-y-auto space-y-2 divide-y divide-slate-50 dark:divide-slate-800/50">
                  {notifications.slice(0, 4).map(item => (
                    <div
                      key={item.id}
                      onClick={() => {
                        markNotificationRead(item.id);
                        if (item.linkToBookingId) {
                          onSelectTab('my-bookings');
                          setShowNotifications(false);
                        }
                      }}
                      className={`p-2.5 rounded-xl cursor-pointer transition-colors flex items-start gap-3 ${
                        !item.isRead
                          ? 'bg-blue-50/60 dark:bg-blue-950/40 hover:bg-blue-50 dark:hover:bg-blue-950/60'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          !item.isRead ? 'bg-blue-500' : 'bg-transparent'
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-800 dark:text-slate-200 leading-snug">
                          {item.message}
                        </p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {new Date(item.timestamp).toLocaleDateString('th-TH', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                  <button
                    onClick={() => {
                      setShowNotifications(false);
                      onSelectTab('notifications');
                    }}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>ดูการแจ้งเตือนทั้งหมด</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Mini Profile Button */}
        <button
          onClick={() => onSelectTab('settings')}
          className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="โปรไฟล์และตั้งค่า"
        >
          <UserAvatar name={currentUser.name} role={currentUser.role} size="sm" />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 hidden lg:inline max-w-[120px] truncate">
            {currentUser.name}
          </span>
        </button>
      </div>
    </header>
  );
};
