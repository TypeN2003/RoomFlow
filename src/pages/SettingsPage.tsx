import React, { useState } from 'react';
import {
  Settings,
  User,
  Bell,
  Palette,
  Save,
  CheckCircle2,
  Moon,
  Sun,
  Mail,
  Building,
  BookOpen,
  ExternalLink,
  Info
} from 'lucide-react';
import { useMockData } from '../hooks/useMockData';
import { UserAvatar } from '../components/common/UserAvatar';

export const SettingsPage: React.FC = () => {
  const { currentUser, updateCurrentUser, theme, toggleTheme, showToast, logout } = useMockData();

  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [department, setDepartment] = useState(currentUser.department);
  const [emailNotification, setEmailNotification] = useState(currentUser.settings?.emailNotification ?? true);
  const [inAppNotification, setInAppNotification] = useState(currentUser.settings?.inAppNotification ?? true);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      name: name.trim(),
      email: email.trim(),
      department: department.trim(),
      settings: {
        theme,
        emailNotification,
        inAppNotification
      }
    });
  };

  return (
    <div className="max-w-4xl space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-600" />
          <span>ตั้งค่าระบบและโปรไฟล์</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          จัดการข้อมูลส่วนตัว ความเป็นส่วนตัว การแจ้งเตือน และธีมการแสดงผล
        </p>
      </div>

      {/* Profile Form Card */}
      <form onSubmit={handleSaveProfile} className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <UserAvatar name={currentUser.name} role={currentUser.role} size="lg" />
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
              ข้อมูลบัญชีผู้ใช้
            </h3>
            <span className="text-xs text-slate-400">รหัสพนักงาน: {currentUser.id}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              ชื่อ - นามสกุล
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              อีเมลบริษัท
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              แผนก / สังกัด
            </label>
            <input
              type="text"
              value={department}
              onChange={e => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              ตำแหน่ง / สิทธิ์
            </label>
            <input
              type="text"
              disabled
              value={currentUser.role === 'admin' ? 'ผู้ดูแลระบบห้องประชุม (Facility Admin)' : 'พนักงานประจำ (Full-time Employee)'}
              className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>บันทึกข้อมูลโปรไฟล์</span>
          </button>
        </div>
      </form>

      {/* Appearance / Theme Settings */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
          <Palette className="w-4.5 h-4.5 text-blue-600" />
          <span>ธีมและการแสดงผล</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div
            onClick={() => theme !== 'light' && toggleTheme()}
            className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
              theme === 'light'
                ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 ring-2 ring-blue-500/20'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-amber-100 text-amber-600">
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm block">
                  โหมดสว่าง (Light Mode)
                </span>
                <span className="text-xs text-slate-500">โทนสีขาวสะอาดตา สบายตา</span>
              </div>
            </div>
            {theme === 'light' && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
          </div>

          <div
            onClick={() => theme !== 'dark' && toggleTheme()}
            className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
              theme === 'dark'
                ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 ring-2 ring-blue-500/20'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-slate-800 text-slate-200">
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm block">
                  โหมดมืด (Dark Mode)
                </span>
                <span className="text-xs text-slate-500">โทนสีมืด ถนอมสายตาในที่แสงน้อย</span>
              </div>
            </div>
            {theme === 'dark' && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
          </div>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
          <Bell className="w-4.5 h-4.5 text-blue-600" />
          <span>การแจ้งเตือน</span>
        </h3>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <div className="py-3.5 flex items-center justify-between">
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm block">
                แจ้งเตือนผ่านอีเมล (Email Notifications)
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                รับอีเมลยืนยันการจอง และการแจ้งเตือนล่วงหน้า 30 นาทีก่อนเริ่มประชุม
              </span>
            </div>
            <input
              type="checkbox"
              checked={emailNotification}
              onChange={e => {
                setEmailNotification(e.target.checked);
                showToast('info', `ตั้งค่าการแจ้งเตือนทางอีเมล: ${e.target.checked ? 'เปิด' : 'ปิด'}`);
              }}
              className="w-4.5 h-4.5 text-blue-600 rounded focus:ring-blue-500"
            />
          </div>

          <div className="py-3.5 flex items-center justify-between">
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm block">
                แจ้งเตือนภายในเว็บแอป (In-App Notifications)
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                แสดงจุดสีแดงบนไอคอนกระดิ่ง และการแจ้งเตือนแบบป๊อปอัป
              </span>
            </div>
            <input
              type="checkbox"
              checked={inAppNotification}
              onChange={e => {
                setInAppNotification(e.target.checked);
                showToast('info', `ตั้งค่าการแจ้งเตือนในแอป: ${e.target.checked ? 'เปิด' : 'ปิด'}`);
              }}
              className="w-4.5 h-4.5 text-blue-600 rounded focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Account Logout Action Card */}
      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-rose-200/80 dark:border-rose-900/60 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            ออกจากระบบ (Sign Out)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            สิ้นสุดเซสชันการใช้งานปัจจุบัน และกลับไปยังหน้าเข้าสู่ระบบ
          </p>
        </div>

        <button
          type="button"
          onClick={() => logout()}
          className="px-4 py-2 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-xl border border-rose-200 dark:border-rose-800 transition-colors self-start sm:self-auto"
        >
          ออกจากระบบทันที
        </button>
      </div>

      {/* Reference & Academic Information Section */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>แหล่งอ้างอิง / Reference</span>
          </h3>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-900/60">
            Academic Prototype
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            โปรเจกต์นี้เป็นงานศึกษา (Academic Prototype) ออกแบบโดยอ้างอิงแนวคิดจากระบบจองห้องประชุมเชิงพาณิชย์ของ <strong>Exzy Smart Office</strong> โดยนำกระบวนการทำงานหลัก (Core Workflows) มาประยุกต์และพัฒนา ได้แก่:
          </p>

          <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1.5 list-disc list-inside pl-1">
            <li>การจัดสรรทรัพยากรห้องประชุมตามความจุและอุปกรณ์ (Meeting Room Resource Allocation)</li>
            <li>ระบบป้องกันเวลาและห้องซ้ำซ้อนแบบเรียลไทม์ (Conflict Prevention & Instant Availability)</li>
            <li>การแยกบทบาทการใช้งานระหว่างพนักงานทั่วไป (Employee) และผู้ดูแลสถานที่ (Facility Admin)</li>
            <li>ตารางแสดงผลเวลาใช้งานแบบ Interactive Timeline และระบบรายงานสถิติการใช้งานห้องประชุม</li>
          </ul>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200/60 dark:border-slate-700/60">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ศึกษาข้อมูลผลิตภัณฑ์ต้นฉบับเพิ่มเติมได้ที่:
            </span>
            <a
              href="https://www.exzysmartoffice.com/products/smart-office/meeting-room-booking/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 text-xs font-semibold hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors shadow-2xs self-start sm:self-auto"
            >
              <span>Exzy Smart Office Meeting Room Booking</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
