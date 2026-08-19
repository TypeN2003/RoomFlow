import React, { useState } from 'react';
import {
  DoorClosed,
  User,
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  Sun,
  Moon,
  Building,
  CheckCircle2,
  Layers,
  CalendarDays
} from 'lucide-react';
import { useMockData } from '../hooks/useMockData';
import { UserRole } from '../types';
import { UserAvatar } from '../components/common/UserAvatar';
import { AppFooter } from '../components/common/AppFooter';

export const LoginPage: React.FC = () => {
  const { login, theme, toggleTheme } = useMockData();

  // Tab: 'employee' | 'admin'
  const [activeRole, setActiveRole] = useState<UserRole>('employee');

  // Form Fields
  const [email, setEmail] = useState<string>('nattapon.j@company.com');
  const [password, setPassword] = useState<string>('password123');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  // Handle Tab Change
  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
    setErrorMessage('');
    setFieldErrors({});
    if (role === 'employee') {
      setEmail('nattapon.j@company.com');
      setPassword('password123');
    } else {
      setEmail('admin@company.com');
      setPassword('admin123');
    }
  };

  const validateLoginForm = () => {
    const errors: { email?: string; password?: string } = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim()) {
      errors.email = 'กรุณาระบุอีเมล';
    } else if (!emailRegex.test(email.trim())) {
      errors.email = 'รูปแบบอีเมลไม่ถูกต้อง (เช่น name@company.com)';
    }

    if (!password) {
      errors.password = 'กรุณาระบุรหัสผ่าน';
    } else if (password.length < 4) {
      errors.password = 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร';
    }

    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    const errors = validateLoginForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      if (activeRole === 'employee') {
        login('employee', email.trim(), 'ณัฐพล ใจดี', 'Marketing');
      } else {
        login('admin', email.trim(), 'สมชาย บริหารงาน (Admin)', 'Facility & Operations');
      }
    }, 400);
  };

  // Quick 1-Click Demo Login
  const handleQuickLogin = (role: UserRole) => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      if (role === 'employee') {
        login('employee', 'nattapon.j@company.com', 'ณัฐพล ใจดี', 'Marketing');
      } else {
        login('admin', 'admin@company.com', 'สมชาย บริหารงาน (Admin)', 'Facility & Operations');
      }
    }, 300);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      {/* Top Bar with Brand & Theme Switcher */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-600/30">
            <DoorClosed className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>RoomFlow</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                ระบบจองห้องประชุม
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Corporate Meeting Room Management Portal
            </p>
          </div>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          title={theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-slate-600" />
          )}
        </button>
      </header>

      {/* Center Auth Card */}
      <main className="my-auto py-8 max-w-4xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Side: Brand Highlights & Features */}
        <div className="lg:col-span-5 space-y-6 hidden lg:block">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold border border-blue-200 dark:border-blue-900/60">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>เข้าสู่ระบบแยกตามสิทธิ์การใช้งาน</span>
          </div>

          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
            เชื่อมต่อทุกการประชุม <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              อย่างมีประสิทธิภาพ
            </span>
          </h2>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            เลือกเข้าใช้งานได้ตามบทบาทของคุณ ทั้งพนักงานทั่วไปสำหรับการจองห้องด่วน และผู้ดูแลระบบสำหรับการบริหารจัดการสิ่งอำนวยความสะดวกทั้งหมด
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-xs">
              <UserAvatar name="ณัฐพล ใจดี" size="sm" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  พนักงาน (Employee Portal)
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  ค้นหาห้องว่างตามเวลาและอุปกรณ์ จองทันที และจัดการการจองของฉัน
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-xs">
              <UserAvatar name="สมชาย บริหารงาน" role="admin" size="sm" />
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  ผู้ดูแลระบบ (Admin Portal)
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  เพิ่ม/แก้ไขห้องประชุม กำหนดสถานะซ่อมบำรุง และดูประวัติรายงานองค์กร
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form Card with Role Tabs */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
          {/* Top Role Selector Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-1.5 gap-1.5">
            <button
              type="button"
              onClick={() => handleRoleChange('employee')}
              className={`py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                activeRole === 'employee'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs ring-1 ring-slate-200 dark:ring-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <User className="w-4 h-4" />
              <span>พนักงานทั่วไป</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              className={`py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                activeRole === 'admin'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs ring-1 ring-slate-200 dark:ring-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>ผู้ดูแลระบบ (Admin)</span>
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Header Description based on selected role */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    activeRole === 'employee' ? 'bg-blue-600' : 'bg-amber-500'
                  }`}
                />
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {activeRole === 'employee'
                    ? 'เข้าสู่ระบบสำหรับพนักงาน (Employee Portal)'
                    : 'เข้าสู่ระบบสำหรับผู้ดูแล (Admin Portal)'}
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeRole === 'employee'
                  ? 'ใช้อีเมลบริษัทเพื่อเข้าใช้งานและจองห้องประชุม'
                  : 'สำหรับเจ้าหน้าที่ดูแลอาคารและสถานที่เพื่อจัดการสิทธิ์และห้องประชุม'}
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-medium">
                {errorMessage}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  อีเมลบริษัท (Company Email)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }));
                    }}
                    placeholder="name@company.com"
                    className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl text-sm transition-colors focus:outline-hidden focus:ring-2 ${
                      fieldErrors.email
                        ? 'border-rose-500 ring-2 ring-rose-500/20 text-rose-900 dark:text-rose-100 placeholder-rose-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-blue-500/20 focus:border-blue-500'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 font-medium">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  รหัสผ่าน (Password)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }));
                    }}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl text-sm transition-colors focus:outline-hidden focus:ring-2 ${
                      fieldErrors.password
                        ? 'border-rose-500 ring-2 ring-rose-500/20 text-rose-900 dark:text-rose-100 placeholder-rose-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-blue-500/20 focus:border-blue-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 font-medium">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>จดจำการเข้าสู่ระบบ</span>
                </label>

                <span className="text-slate-400 hover:underline cursor-pointer">
                  ลืมรหัสผ่าน?
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3 px-4 rounded-xl text-sm font-bold text-white shadow-md transition-all flex items-center justify-center gap-2 ${
                  activeRole === 'employee'
                    ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                    : 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
                } ${isSubmitting ? 'opacity-70 cursor-wait' : ''}`}
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>
                      {activeRole === 'employee'
                        ? 'เข้าสู่ระบบพนักงาน'
                        : 'เข้าสู่ระบบผู้ดูแลระบบ'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Test Buttons */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block text-center">
                ทดสอบเข้าสู่ระบบแบบด่วน (One-Click Demo)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('employee')}
                  className="p-2.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/40 hover:bg-blue-100/70 text-left transition-colors flex items-center gap-2.5 group"
                >
                  <UserAvatar name="ณัฐพล ใจดี" size="sm" />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-blue-900 dark:text-blue-200 block truncate">
                      ณัฐพล (Employee)
                    </span>
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 truncate block">
                      แผนก Marketing
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin')}
                  className="p-2.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/40 hover:bg-amber-100/70 text-left transition-colors flex items-center gap-2.5 group"
                >
                  <UserAvatar name="สมชาย บริหารงาน" role="admin" size="sm" />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-amber-900 dark:text-amber-200 block truncate">
                      สมชาย (Admin)
                    </span>
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 truncate block">
                      Facility & Operations
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Academic Reference Footer */}
      <AppFooter className="border-t-0 bg-transparent py-3" />
    </div>
  );
};
