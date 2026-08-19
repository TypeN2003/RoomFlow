import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Users,
  Layers,
  Sparkles,
  X,
  CalendarPlus,
  Filter,
  User,
  Info
} from 'lucide-react';
import { useMockData } from '../hooks/useMockData';
import { Booking, Room } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { RoomAvatar } from '../components/common/RoomAvatar';

interface CalendarPageProps {
  onNavigate: (tab: any, params?: any) => void;
}

type CalendarViewMode = 'day' | 'week' | 'month';

export const CalendarPage: React.FC<CalendarPageProps> = ({ onNavigate }) => {
  const { rooms, bookings } = useMockData();

  // Current selected reference date: default to 2026-08-20 (aligned with mock data)
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 7, 20)); // Aug 20, 2026
  const [viewMode, setViewMode] = useState<CalendarViewMode>('week');
  const [selectedRoomIds, setSelectedRoomIds] = useState<string[]>(rooms.map(r => r.id));
  const [selectedBookingForDetail, setSelectedBookingForDetail] = useState<Booking | null>(null);

  // Time Slots 08:00 to 18:00
  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'
  ];

  // Room Toggle
  const toggleRoomFilter = (roomId: string) => {
    setSelectedRoomIds(prev =>
      prev.includes(roomId) ? prev.filter(id => id !== roomId) : [...prev, roomId]
    );
  };

  // Date Navigation Helpers
  const handlePrev = () => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      if (viewMode === 'day') d.setDate(d.getDate() - 1);
      else if (viewMode === 'week') d.setDate(d.getDate() - 7);
      else if (viewMode === 'month') d.setMonth(d.getMonth() - 1);
      return d;
    });
  };

  const handleNext = () => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      if (viewMode === 'day') d.setDate(d.getDate() + 1);
      else if (viewMode === 'week') d.setDate(d.getDate() + 7);
      else if (viewMode === 'month') d.setMonth(d.getMonth() + 1);
      return d;
    });
  };

  const handleToday = () => {
    setCurrentDate(new Date(2026, 7, 20));
  };

  const formatDateYMD = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Compute Week Days
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    const dayOfWeek = startOfWeek.getDay(); // 0 is Sunday
    const distanceToMonday = (dayOfWeek + 6) % 7; // Monday as first day
    startOfWeek.setDate(startOfWeek.getDate() - distanceToMonday);

    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  }, [currentDate]);

  // Compute Month Days
  const monthDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days: { date: Date; isCurrentMonth: boolean }[] = [];

    // Prepend previous month days to start on Monday
    const startDayIndex = (firstDay.getDay() + 6) % 7;
    for (let i = startDayIndex; i > 0; i--) {
      const prevDate = new Date(year, month, 1 - i);
      days.push({ date: prevDate, isCurrentMonth: false });
    }

    // Current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true });
    }

    // Append next month days to complete 35 or 42 grid cells
    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }

    return days;
  }, [currentDate]);

  // Active bookings matching selected room filters and status != cancelled
  const activeBookings = useMemo(() => {
    return bookings.filter(
      b => selectedRoomIds.includes(b.roomId) && b.status !== 'cancelled'
    );
  }, [bookings, selectedRoomIds]);

  // Click on empty slot -> pre-fill /book
  const handleEmptySlotClick = (dateStr: string, timeStr = '10:00') => {
    const [h] = timeStr.split(':').map(Number);
    const nextHour = String(Math.min(20, h + 1)).padStart(2, '0') + ':00';
    onNavigate('book', {
      prefilledDate: dateStr,
      prefilledStartTime: timeStr,
      prefilledEndTime: nextHour
    });
  };

  const thaiMonthNames = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  const thaiDayNames = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'];

  const getHeaderTitle = () => {
    const y = currentDate.getFullYear() + 543; // Thai BE year
    if (viewMode === 'day') {
      const d = currentDate.getDate();
      const m = thaiMonthNames[currentDate.getMonth()];
      const dayName = thaiDayNames[(currentDate.getDay() + 6) % 7];
      return `วัน${dayName}ที่ ${d} ${m} พ.ศ. ${y}`;
    }
    if (viewMode === 'week') {
      const first = weekDays[0];
      const last = weekDays[6];
      return `${first.getDate()} ${thaiMonthNames[first.getMonth()]} - ${last.getDate()} ${thaiMonthNames[last.getMonth()]} ${y}`;
    }
    return `${thaiMonthNames[currentDate.getMonth()]} พ.ศ. ${y}`;
  };

  // Modal overflow lock & ESC handler
  React.useEffect(() => {
    if (selectedBookingForDetail) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setSelectedBookingForDetail(null);
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [selectedBookingForDetail]);

  return (
    <div className="space-y-6 pb-12">
      {/* Calendar Top Control Header */}
      <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Navigation Controls */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 min-w-[200px]">
              {getHeaderTitle()}
            </h2>

            <div className="flex items-center gap-1">
              <button
                onClick={handlePrev}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 transition-colors"
                title="ก่อนหน้า"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleToday}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 transition-colors"
              >
                วันนี้
              </button>
              <button
                onClick={handleNext}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 transition-colors"
                title="ถัดไป"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* View Switcher Tabs (Day/Week/Month) + CTA */}
          <div className="flex items-center gap-3 self-end lg:self-auto flex-wrap">
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setViewMode('day')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  viewMode === 'day'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                รายวัน (Day)
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  viewMode === 'week'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                รายสัปดาห์ (Week)
              </button>
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  viewMode === 'month'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                รายเดือน (Month)
              </button>
            </div>

            <button
              onClick={() => onNavigate('book')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>จองห้อง</span>
            </button>
          </div>
        </div>

        {/* Room Color Filter Pills */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> แสดงตามห้อง:
          </span>
          {rooms.map(room => {
            const isSelected = selectedRoomIds.includes(room.id);
            return (
              <button
                key={room.id}
                onClick={() => toggleRoomFilter(room.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600'
                    : 'bg-transparent text-slate-400 dark:text-slate-500 border border-slate-200/50 dark:border-slate-800 opacity-60'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: room.color || '#3B82F6' }}
                />
                <span>{room.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: WEEK VIEW */}
      {viewMode === 'week' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          {/* Week Days Header Row */}
          <div className="grid grid-cols-8 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-center">
            <div className="p-3 text-xs font-semibold text-slate-400 border-r border-slate-200 dark:border-slate-800 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            {weekDays.map((day, idx) => {
              const isToday = formatDateYMD(day) === formatDateYMD(new Date(2026, 7, 20));
              return (
                <div
                  key={idx}
                  className={`p-2.5 sm:p-3 border-r border-slate-200 dark:border-slate-800 last:border-0 ${
                    isToday ? 'bg-blue-50/60 dark:bg-blue-950/40' : ''
                  }`}
                >
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                    {thaiDayNames[idx]}
                  </span>
                  <span
                    className={`text-sm sm:text-base font-bold inline-block mt-0.5 px-2 py-0.5 rounded-full ${
                      isToday
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {day.getDate()}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Time Slots & Events Grid */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[600px] overflow-y-auto">
            {timeSlots.map(time => (
              <div key={time} className="grid grid-cols-8 min-h-[72px]">
                {/* Time Label */}
                <div className="p-2 text-xs font-mono font-medium text-slate-400 border-r border-slate-100 dark:border-slate-800/80 flex items-start justify-center bg-slate-50/30 dark:bg-slate-800/20">
                  {time}
                </div>

                {/* Day Columns */}
                {weekDays.map((day, dIdx) => {
                  const dateStr = formatDateYMD(day);
                  // Find bookings starting or spanning this slot
                  const slotBookings = activeBookings.filter(b => {
                    if (b.date !== dateStr) return false;
                    const bH = Number(b.startTime.split(':')[0]);
                    const tH = Number(time.split(':')[0]);
                    return bH === tH;
                  });

                  return (
                    <div
                      key={dIdx}
                      onClick={() => slotBookings.length === 0 && handleEmptySlotClick(dateStr, time)}
                      className="relative p-1 border-r border-slate-100 dark:border-slate-800/80 last:border-0 hover:bg-blue-50/20 dark:hover:bg-blue-950/20 transition-colors cursor-pointer group"
                    >
                      {slotBookings.length > 0 ? (
                        <div className="space-y-1">
                          {slotBookings.map(b => {
                            const room = rooms.find(r => r.id === b.roomId);
                            return (
                              <div
                                key={b.id}
                                onClick={e => {
                                  e.stopPropagation();
                                  setSelectedBookingForDetail(b);
                                }}
                                className="p-1.5 rounded-lg text-white text-[11px] font-medium shadow-xs hover:scale-[1.02] transition-transform select-none"
                                style={{ backgroundColor: room?.color || '#3B82F6' }}
                                title={`${b.title} (${b.startTime} - ${b.endTime})`}
                              >
                                <span className="font-bold truncate block">{b.title}</span>
                                <div className="text-[10px] opacity-90 truncate flex items-center justify-between mt-0.5">
                                  <span>{b.startTime}-{b.endTime}</span>
                                  <span>{room?.name.split(' ')[0]}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="opacity-0 group-hover:opacity-100 text-[10px] text-blue-500 font-medium p-1 block">
                          + จองช่วงนี้
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 2: MONTH VIEW */}
      {viewMode === 'month' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          {/* Days Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-center py-2.5">
            {thaiDayNames.map(dayName => (
              <div key={dayName} className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {dayName}
              </div>
            ))}
          </div>

          {/* Month Days 7-column Grid */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/80">
            {monthDays.map((item, idx) => {
              const dateStr = formatDateYMD(item.date);
              const isToday = dateStr === formatDateYMD(new Date(2026, 7, 20));
              const dayBookings = activeBookings.filter(b => b.date === dateStr);

              return (
                <div
                  key={idx}
                  onClick={() => handleEmptySlotClick(dateStr, '10:00')}
                  className={`min-h-[100px] p-2 transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 flex flex-col justify-between ${
                    !item.isCurrentMonth ? 'opacity-35 bg-slate-50/40 dark:bg-slate-950/20' : ''
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span
                      className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.date.getDate()}
                    </span>
                    {dayBookings.length > 0 && (
                      <span className="text-[10px] font-semibold text-slate-400">
                        {dayBookings.length} จอง
                      </span>
                    )}
                  </div>

                  {/* Booking pills in month day */}
                  <div className="space-y-1 overflow-y-auto max-h-16">
                    {dayBookings.slice(0, 2).map(b => {
                      const room = rooms.find(r => r.id === b.roomId);
                      return (
                        <div
                          key={b.id}
                          onClick={e => {
                            e.stopPropagation();
                            setSelectedBookingForDetail(b);
                          }}
                          className="px-1.5 py-0.5 rounded text-[10px] font-medium text-white truncate shadow-2xs"
                          style={{ backgroundColor: room?.color || '#3B82F6' }}
                        >
                          {b.startTime} {b.title}
                        </div>
                      );
                    })}
                    {dayBookings.length > 2 && (
                      <span className="text-[10px] text-blue-600 font-semibold block text-center">
                        +{dayBookings.length - 2} รายการ
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: DAY VIEW */}
      {viewMode === 'day' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                กำหนดการวันนี้ ({formatDateYMD(currentDate)})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                คลิกที่ช่วงเวลาว่างเพื่อเริ่มทำการจอง
              </p>
            </div>
            <button
              onClick={() => handleEmptySlotClick(formatDateYMD(currentDate), '10:00')}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>จองห้องวันนี้</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {timeSlots.map(time => {
              const dateStr = formatDateYMD(currentDate);
              const slotBookings = activeBookings.filter(b => {
                if (b.date !== dateStr) return false;
                const bH = Number(b.startTime.split(':')[0]);
                const tH = Number(time.split(':')[0]);
                return bH === tH;
              });

              return (
                <div
                  key={time}
                  onClick={() => slotBookings.length === 0 && handleEmptySlotClick(dateStr, time)}
                  className="py-3 px-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl transition-colors cursor-pointer group"
                >
                  <div className="w-16 text-xs font-mono font-bold text-slate-500 dark:text-slate-400 shrink-0">
                    {time} น.
                  </div>

                  <div className="flex-1">
                    {slotBookings.length > 0 ? (
                      <div className="space-y-2">
                        {slotBookings.map(b => {
                          const room = rooms.find(r => r.id === b.roomId);
                          return (
                            <div
                              key={b.id}
                              onClick={e => {
                                e.stopPropagation();
                                setSelectedBookingForDetail(b);
                              }}
                              className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between gap-3 shadow-xs hover:border-blue-500 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className="w-3 h-3 rounded-full shrink-0"
                                  style={{ backgroundColor: room?.color || '#3B82F6' }}
                                />
                                <div>
                                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                    {b.title}
                                  </h4>
                                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {room?.name} • ผู้เข้าร่วม {b.attendees} คน • จัดโดย {b.organizerName || 'พนักงาน'}
                                  </span>
                                </div>
                              </div>
                              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                                {b.startTime} - {b.endTime}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 group-hover:text-blue-600 transition-colors flex items-center gap-1.5">
                        <span>ว่าง — คลิกเพื่อจองเวลานี้</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Booking Detail Popover / Modal */}
      {selectedBookingForDetail && (
        <div
          onClick={() => setSelectedBookingForDetail(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative overflow-hidden space-y-4"
          >
            <button
              onClick={() => setSelectedBookingForDetail(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {(() => {
              const room = rooms.find(r => r.id === selectedBookingForDetail.roomId);
              return (
                <>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={selectedBookingForDetail.status} size="md" />
                    <span className="text-xs text-slate-400">ID: {selectedBookingForDetail.id}</span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {selectedBookingForDetail.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {room?.name} (ชั้น {room?.floor})
                    </p>
                  </div>

                  <div className="space-y-2 py-3 border-y border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <CalendarIcon className="w-3.5 h-3.5" /> วันที่
                      </span>
                      <span className="font-semibold">{selectedBookingForDetail.date}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> เวลา
                      </span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {selectedBookingForDetail.startTime} - {selectedBookingForDetail.endTime} น.
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> ผู้เข้าร่วม
                      </span>
                      <span className="font-semibold">{selectedBookingForDetail.attendees} คน</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" /> ผู้จัด
                      </span>
                      <span className="font-semibold">
                        {selectedBookingForDetail.organizerName || 'พนักงาน'} ({selectedBookingForDetail.department || 'ทั่วไป'})
                      </span>
                    </div>
                  </div>

                  {selectedBookingForDetail.note && (
                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs space-y-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 block">หมายเหตุ:</span>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {selectedBookingForDetail.note}
                      </p>
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => setSelectedBookingForDetail(null)}
                      className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold rounded-xl transition-colors"
                    >
                      ปิด
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
