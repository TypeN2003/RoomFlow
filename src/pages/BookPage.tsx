import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Users,
  Search,
  Filter,
  Layers,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  SlidersHorizontal
} from 'lucide-react';
import { useMockData } from '../hooks/useMockData';
import { RoomCard } from '../components/rooms/RoomCard';
import { BookingModal } from '../components/booking/BookingModal';
import { RoomDetailModal } from '../components/rooms/RoomDetailModal';
import { RoomCardSkeleton } from '../components/common/SkeletonLoader';
import { EmptyState } from '../components/common/EmptyState';
import { Room } from '../types';

interface BookPageProps {
  onNavigate: (tab: any, params?: any) => void;
  prefilledRoomId?: string;
  prefilledDate?: string;
  prefilledStartTime?: string;
  prefilledEndTime?: string;
}

export const BookPage: React.FC<BookPageProps> = ({
  onNavigate,
  prefilledRoomId,
  prefilledDate,
  prefilledStartTime,
  prefilledEndTime
}) => {
  const { rooms, isRoomAvailable } = useMockData();

  const getTodayStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Filter Form State
  const [date, setDate] = useState<string>(prefilledDate || getTodayStr());
  const [startTime, setStartTime] = useState<string>(prefilledStartTime || '10:00');
  const [endTime, setEndTime] = useState<string>(prefilledEndTime || '11:30');
  const [attendees, setAttendees] = useState<number>(4);
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [selectedEquipments, setSelectedEquipments] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // UI State
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState<Room | null>(null);
  const [selectedRoomForDetail, setSelectedRoomForDetail] = useState<Room | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);

  // Available equipment options in system
  const allEquipmentOptions = [
    'Projector',
    'Whiteboard',
    'Video Conference',
    'Sound System',
    'Wi-Fi',
    'Coffee Station'
  ];

  // Handle prefilled room
  useEffect(() => {
    if (prefilledRoomId) {
      const room = rooms.find(r => r.id === prefilledRoomId);
      if (room) {
        setSelectedRoomForBooking(room);
        setIsBookingModalOpen(true);
      }
    }
  }, [prefilledRoomId, rooms]);

  // Trigger simulated 500ms Skeleton on search criteria changes
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, [date, startTime, endTime, attendees, selectedFloor, selectedEquipments]);

  const toggleEquipment = (eq: string) => {
    setSelectedEquipments(prev =>
      prev.includes(eq) ? prev.filter(e => e !== eq) : [...prev, eq]
    );
  };

  const handleResetFilters = () => {
    setDate(getTodayStr());
    setStartTime('10:00');
    setEndTime('11:30');
    setAttendees(4);
    setSelectedFloor('all');
    setSelectedEquipments([]);
    setSearchQuery('');
  };

  // Filter available rooms matching real-time schedule conflict and capacity
  const matchingRooms = useMemo(() => {
    return rooms.filter(room => {
      // 1. Exclude maintenance rooms
      if (room.status === 'maintenance') return false;

      // 2. Capacity check
      if (attendees > 0 && room.capacity < attendees) return false;

      // 3. Floor check
      if (selectedFloor !== 'all' && room.floor !== Number(selectedFloor)) return false;

      // 4. Equipment check
      if (selectedEquipments.length > 0) {
        const hasAllEquipments = selectedEquipments.every(eq =>
          room.equipment.some(e => e.toLowerCase() === eq.toLowerCase())
        );
        if (!hasAllEquipments) return false;
      }

      // 5. Search query check
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!room.name.toLowerCase().includes(q) && !room.description?.toLowerCase().includes(q)) {
          return false;
        }
      }

      // 6. Time conflict check against bookings
      const available = isRoomAvailable(room.id, date, startTime, endTime);
      return available;
    });
  }, [rooms, date, startTime, endTime, attendees, selectedFloor, selectedEquipments, searchQuery, isRoomAvailable]);

  const handleOpenBooking = (room: Room) => {
    setSelectedRoomForBooking(room);
    setIsBookingModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Search & Filter Hero Card */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Search className="w-5 h-5 text-blue-600" />
              <span>ค้นหาและกรองห้องประชุม</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ระบุวัน เวลา และจำนวนคนเพื่อค้นหาห้องที่ว่างตรงความต้องการ
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ล้างตัวกรองทั้งหมด</span>
          </button>
        </div>

        {/* Primary Filter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>วันที่ใช้งาน</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* 2. Start Time */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>เวลาเริ่ม</span>
            </label>
            <input
              type="time"
              step="900"
              value={startTime}
              onChange={e => setStartTime(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* 3. End Time */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>เวลาสิ้นสุด</span>
            </label>
            <input
              type="time"
              step="900"
              value={endTime}
              onChange={e => setEndTime(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* 4. Attendees */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>จำนวนผู้เข้าร่วม</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={50}
                value={attendees}
                onChange={e => setAttendees(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <span className="text-xs text-slate-400 font-medium shrink-0">คน</span>
            </div>
          </div>
        </div>

        {/* Secondary Filters: Floor & Equipment */}
        <div className="pt-2 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-t border-slate-100 dark:border-slate-800">
          {/* Floor selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" /> ชั้น:
            </span>
            <select
              value={selectedFloor}
              onChange={e => setSelectedFloor(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              <option value="all">ทุกชั้น (All Floors)</option>
              <option value="2">ชั้น 2</option>
              <option value="3">ชั้น 3</option>
              <option value="4">ชั้น 4</option>
              <option value="5">ชั้น 5</option>
            </select>
          </div>

          {/* Equipment Checkboxes / Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mr-1">
              อุปกรณ์ที่ต้องการ:
            </span>
            {allEquipmentOptions.map(eq => {
              const isChecked = selectedEquipments.includes(eq);
              return (
                <button
                  key={eq}
                  type="button"
                  onClick={() => toggleEquipment(eq)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    isChecked
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-750'
                  }`}
                >
                  {isChecked ? '✓ ' : '+ '}
                  {eq}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Search Result Count & Status Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
            ห้องประชุมที่ว่างตรงเงื่อนไข
          </h3>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
            {matchingRooms.length} ห้อง
          </span>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          วันที่ {date} • {startTime} - {endTime} น.
        </div>
      </div>

      {/* Room Results Grid / Skeleton / Empty State */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <RoomCardSkeleton key={i} />
          ))}
        </div>
      ) : matchingRooms.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {matchingRooms.map(room => (
            <RoomCard
              key={room.id}
              room={room}
              onBook={handleOpenBooking}
              onViewDetail={r => setSelectedRoomForDetail(r)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="ไม่พบห้องว่างในช่วงเวลานี้"
          description={`ไม่มีห้องประชุมที่ว่างหรือรองรับผู้เข้าร่วม ${attendees} คน ในช่วงเวลา ${startTime} - ${endTime} น. ของวันที่ ${date}`}
          actionText="ลองเปลี่ยนช่วงเวลา"
          onAction={() => {
            setStartTime('14:00');
            setEndTime('15:30');
          }}
          secondaryActionText="ล้างตัวกรองทั้งหมด"
          onSecondaryAction={handleResetFilters}
        />
      )}

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => {
          setIsBookingModalOpen(false);
          setSelectedRoomForBooking(null);
        }}
        selectedRoom={selectedRoomForBooking}
        initialDate={date}
        initialStartTime={startTime}
        initialEndTime={endTime}
        initialAttendees={attendees}
        onSuccess={() => onNavigate('my-bookings')}
      />

      {/* Room Detail Modal */}
      <RoomDetailModal
        room={selectedRoomForDetail}
        isOpen={!!selectedRoomForDetail}
        onClose={() => setSelectedRoomForDetail(null)}
        onBook={room => {
          setSelectedRoomForDetail(null);
          handleOpenBooking(room);
        }}
      />
    </div>
  );
};
