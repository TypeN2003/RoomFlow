import React from 'react';
import {
  LayoutDashboard,
  CalendarPlus,
  DoorClosed,
  CalendarDays,
  BookmarkCheck,
  History,
  Bell,
  Settings,
  ShieldCheck,
  ChevronRight,
  LogOut,
  Sparkles
} from 'lucide-react';
import { useMockData } from '../../hooks/useMockData';
import { UserAvatar } from '../common/UserAvatar';

export type ActiveNavTab =
  | 'dashboard'
  | 'book'
  | 'rooms'
  | 'calendar'
  | 'my-bookings'
  | 'history'
  | 'notifications'
  | 'settings'
  | 'admin-rooms';

interface SidebarProps {
  activeTab: ActiveNavTab;
  onSelectTab: (tab: ActiveNavTab) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen,
  onClose
}) => {
  const { currentUser, unreadNotificationCount, logout } = useMockData();
  const isAdmin = currentUser.role === 'admin';

  // Standard menu items for all users (History is moved to Admin only)
  const menuItems = [
    { id: 'dashboard' as ActiveNavTab, label: 'แดชบอร์ด', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'book' as ActiveNavTab, label: 'จองห้องประชุม', icon: CalendarPlus, path: '/book' },
    { id: 'rooms' as ActiveNavTab, label: 'ห้องประชุมทั้งหมด', icon: DoorClosed, path: '/rooms' },
    { id: 'calendar' as ActiveNavTab, label: 'ปฏิทินการจอง', icon: CalendarDays, path: '/calendar' },
    { id: 'my-bookings' as ActiveNavTab, label: 'การจองของฉัน', icon: BookmarkCheck, path: '/my-bookings' },
    {
      id: 'notifications' as ActiveNavTab,
      label: 'การแจ้งเตือน',
      icon: Bell,
      path: '/notifications',
      badge: unreadNotificationCount > 0 ? unreadNotificationCount : undefined
    },
    { id: 'settings' as ActiveNavTab, label: 'ตั้งค่า', icon: Settings, path: '/settings' },
  ];

  // Admin exclusive menu items
  const adminMenuItems = [
    {
      id: 'admin-rooms' as ActiveNavTab,
      label: 'จัดการห้องประชุม',
      icon: ShieldCheck,
      path: '/admin/rooms'
    },
    {
      id: 'history' as ActiveNavTab,
      label: 'ประวัติการจองทั้งหมด',
      icon: History,
      path: '/history'
    }
  ];

  const handleNavClick = (tab: ActiveNavTab) => {
    onSelectTab(tab);
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Logo Header */}
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs shadow-blue-600/30">
                <DoorClosed className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-lg text-slate-900 dark:text-slate-100 tracking-tight block leading-tight">
                  RoomFlow
                </span>
                <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Meeting Suite
                </span>
              </div>
            </div>
          </div>

          {/* Nav Items List */}
          <nav className="px-3 py-4 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              เมนูหลัก
            </div>
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs shadow-blue-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4.5 h-4.5 ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                        isActive
                          ? 'bg-white text-blue-600'
                          : 'bg-rose-500 text-white animate-pulse'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Admin Only Section */}
            {isAdmin && (
              <>
                <div className="pt-4 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-amber-500 dark:text-amber-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>สำหรับผู้ดูแล (Admin)</span>
                </div>
                <div className="space-y-1">
                  {adminMenuItems.map(item => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                          isActive
                            ? 'bg-amber-600 text-white shadow-xs shadow-amber-600/30'
                            : 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-4.5 h-4.5" />
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 opacity-60" />
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </nav>
        </div>

        {/* User Profile Mini Footer */}
        <div className="p-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-1">
          <div
            onClick={() => handleNavClick('settings')}
            className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-white dark:hover:bg-slate-800 cursor-pointer transition-colors flex-1 min-w-0"
          >
            <UserAvatar name={currentUser.name} role={currentUser.role} size="md" />
            <div className="min-w-0 flex-1">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate block">
                {currentUser.name}
              </span>
              <span className="text-[11px] text-slate-400 truncate block">
                {currentUser.department} • {currentUser.role === 'admin' ? 'Admin' : 'Staff'}
              </span>
            </div>
          </div>

          <button
            onClick={() => logout()}
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors shrink-0"
            title="ออกจากระบบ"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
};
