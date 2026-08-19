import React, { useState, useEffect } from 'react';
import {
  DoorClosed,
  CalendarCheck,
  Award,
  Clock,
  CalendarPlus,
  ArrowRight,
  TrendingUp,
  Users,
  ChevronRight,
  Sparkles,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import { useMockData } from '../hooks/useMockData';
import { RoomCard } from '../components/rooms/RoomCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { RoomAvatar } from '../components/common/RoomAvatar';
import { DashboardStatsSkeleton, RoomCardSkeleton } from '../components/common/SkeletonLoader';
import { EmptyState } from '../components/common/EmptyState';
import { Room, Booking } from '../types';
import { RoomDetailModal } from '../components/rooms/RoomDetailModal';

interface DashboardPageProps {
  onNavigate: (tab: any, params?: any) => void;
  onBookRoom: (room: Room) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onBookRoom }) => {
  const { rooms, bookings, currentUser } = useMockData();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRoomForDetail, setSelectedRoomForDetail] = useState<Room | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  // Compute metrics
  const availableRoomsCount = rooms.filter(r => r.status === 'available').length;
  const occupiedRoomsCount = rooms.filter(r => r.status === 'occupied').length;
  const maintenanceRoomsCount = rooms.filter(r => r.status === 'maintenance').length;

  // Upcoming user and organization meetings
  const todayStr = '2026-08-20';
  const upcomingMeetings = bookings
    .filter(b => b.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
    .slice(0, 4);

  // Most popular room calculation
  const roomBookingCount: Record<string, number> = {};
  bookings.forEach(b => {
    roomBookingCount[b.roomId] = (roomBookingCount[b.roomId] || 0) + 1;
  });
  const mostPopularRoomId = Object.keys(roomBookingCount).sort(
    (a, b) => roomBookingCount[b] - roomBookingCount[a]
  )[0];
  const mostPopularRoom = rooms.find(r => r.id === mostPopularRoomId) || rooms[0];

  // Weekly Room Usage Data for Recharts Bar Chart
  const weeklyUsageData = [
    { day: 'จันทร์', hours: 14.5, bookings: 6 },
    { day: 'อังคาร', hours: 18.0, bookings: 8 },
    { day: 'พุธ', hours: 22.5, bookings: 11 },
    { day: 'พฤหัส', hours: 19.0, bookings: 9 },
    { day: 'ศุกร์', hours: 16.0, bookings: 7 },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <DashboardStatsSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800" />
          <div className="h-72 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome Banner with Quick CTA */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white p-6 sm:p-8 shadow-sm">
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-medium border border-white/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ยินดีต้อนรับ, คุณ{currentUser.name}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              จองห้องประชุมสะดวก รวดเร็ว และไม่มีการชนกัน
            </h2>
            <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
              ปัจจุบันมีห้องว่างพร้อมใช้งาน <strong className="text-white font-semibold">{availableRoomsCount} ห้อง</strong> จากทั้งหมด {rooms.length} ห้องในองค์กร
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('book')}
              className="px-5 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 transition-all shadow-md flex items-center gap-2"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>จองห้องด่วน</span>
            </button>
            <button
              onClick={() => onNavigate('calendar')}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-medium text-sm border border-white/20 transition-all backdrop-blur-md flex items-center gap-2"
            >
              <span>ดูตารางรวม</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Available Rooms */}
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              ห้องว่างตอนนี้
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <DoorClosed className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {availableRoomsCount}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              / {rooms.length} ห้อง
            </span>
          </div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>พร้อมใช้งานทันที</span>
          </div>
        </div>

        {/* Card 2: Today's Bookings */}
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              การจองวันนี้
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {bookings.filter(b => b.status === 'upcoming').length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              รายการที่รอ
            </span>
          </div>
          <div className="text-xs text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>กำลังดำเนินการ</span>
          </div>
        </div>

        {/* Card 3: Most Popular Room */}
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              ห้องยอดนิยม
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="min-w-0">
            <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate block">
              {mostPopularRoom?.name.split(' ')[0] || 'ห้องมรกต'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ความจุ {mostPopularRoom?.capacity} คน (ชั้น {mostPopularRoom?.floor})
            </span>
          </div>
          <div className="text-xs text-amber-600 dark:text-amber-400 font-medium">
            มีอัตราการใช้งานสูงสุด
          </div>
        </div>

        {/* Card 4: Total Booked Hours */}
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              ชั่วโมงการใช้งานรวม
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              90.0
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ชม. / สัปดาห์นี้
            </span>
          </div>
          <div className="text-xs text-purple-600 dark:text-purple-400 font-medium">
            ครอบคลุมทุกแผนก
          </div>
        </div>
      </div>

      {/* Main Grid: Chart & Upcoming Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Room Usage Chart (Recharts) */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
                สถิติการใช้งานห้องประชุมรายสัปดาห์
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                จำนวนชั่วโมงการประชุมสะสมในแต่ละวันทำงาน
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium self-start sm:self-auto">
              สัปดาห์ปัจจุบัน
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyUsageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.6} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  unit=" ชม."
                />
                <Tooltip
                  cursor={{ fill: 'rgba(59, 130, 246, 0.08)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 rounded-xl shadow-lg text-xs space-y-1">
                          <span className="font-bold text-slate-900 dark:text-slate-100 block">
                            วัน{data.day}
                          </span>
                          <span className="text-blue-600 dark:text-blue-400 font-semibold block">
                            รวม {data.hours} ชั่วโมง
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 block">
                            ทั้งหมด {data.bookings} การจอง
                          </span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                  {weeklyUsageData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === 2 ? '#2563EB' : '#93C5FD'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Meetings Widget */}
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
                การประชุมที่ใกล้จะถึง
              </h3>
              <button
                onClick={() => onNavigate('my-bookings')}
                className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-0.5"
              >
                <span>ดูทั้งหมด</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 mt-2">
              {upcomingMeetings.length > 0 ? (
                upcomingMeetings.map(meeting => {
                  const room = rooms.find(r => r.id === meeting.roomId);
                  return (
                    <div key={meeting.id} className="py-3 first:pt-1 last:pb-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate flex-1">
                          {meeting.title}
                        </h4>
                        <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md shrink-0">
                          {meeting.startTime} - {meeting.endTime}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: room?.color || '#3B82F6' }} />
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {room?.name.split(' ')[0] || 'ห้องประชุม'}
                          </span>
                          <span>(ชั้น {room?.floor})</span>
                        </div>
                        <span>{meeting.date}</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 text-center text-xs text-slate-400">
                  ไม่มีการประชุมที่ใกล้ถึงเวลา
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigate('book')}
            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-xs hover:bg-slate-200 dark:hover:bg-slate-750 transition-colors flex items-center justify-center gap-1.5"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>สร้างการจองใหม่</span>
          </button>
        </div>
      </div>

      {/* Available Rooms Carousel / Quick List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
              ห้องประชุมที่พร้อมใช้งาน
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              เลือกห้องที่ต้องการเพื่อเริ่มต้นการจองได้ทันที
            </p>
          </div>
          <button
            onClick={() => onNavigate('rooms')}
            className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-0.5"
          >
            <span>ดูห้องทั้งหมด ({rooms.length})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {rooms.slice(0, 3).map(room => (
            <RoomCard
              key={room.id}
              room={room}
              onBook={onBookRoom}
              onViewDetail={r => setSelectedRoomForDetail(r)}
            />
          ))}
        </div>
      </div>

      {/* Room Detail Modal */}
      <RoomDetailModal
        room={selectedRoomForDetail}
        isOpen={!!selectedRoomForDetail}
        onClose={() => setSelectedRoomForDetail(null)}
        onBook={room => {
          setSelectedRoomForDetail(null);
          onBookRoom(room);
        }}
      />
    </div>
  );
};
