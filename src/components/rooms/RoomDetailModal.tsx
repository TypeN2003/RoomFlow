import React, { useEffect } from 'react';
import { X, Users, Layers, Calendar, Clock, Sparkles, Tv, Video, Mic, Wifi, Coffee, CalendarPlus } from 'lucide-react';
import { Room } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { RoomAvatar } from '../common/RoomAvatar';
import { useMockData } from '../../hooks/useMockData';

interface RoomDetailModalProps {
  room: Room | null;
  isOpen: boolean;
  onClose: () => void;
  onBook: (room: Room) => void;
}

export const RoomDetailModal: React.FC<RoomDetailModalProps> = ({
  room,
  isOpen,
  onClose,
  onBook
}) => {
  const { getBookingsForRoom } = useMockData();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen || !room) return null;

  const todayStr = '2026-08-20'; // Reference date or today
  const roomBookings = getBookingsForRoom(room.id);

  const getEquipmentIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('projector') || lower.includes('tv') || lower.includes('monitor') || lower.includes('screen')) {
      return <Tv className="w-4 h-4 text-blue-500" />;
    }
    if (lower.includes('video') || lower.includes('conference')) {
      return <Video className="w-4 h-4 text-emerald-500" />;
    }
    if (lower.includes('mic') || lower.includes('sound')) {
      return <Mic className="w-4 h-4 text-purple-500" />;
    }
    if (lower.includes('wifi') || lower.includes('wi-fi')) {
      return <Wifi className="w-4 h-4 text-sky-500" />;
    }
    if (lower.includes('coffee')) {
      return <Coffee className="w-4 h-4 text-amber-500" />;
    }
    return <Sparkles className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Clean Modal Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-3.5 min-w-0">
            <RoomAvatar name={room.name} floor={room.floor} color={room.color} size="lg" />
            <div className="min-w-0">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 truncate">
                {room.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                RoomFlow Executive Spaces • ชั้น {room.floor}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Key Specs */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <StatusBadge status={room.status} size="lg" />
            </div>
            <div className="flex items-center gap-4 text-sm font-medium text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <Layers className="w-4 h-4 text-slate-500" /> ชั้น {room.floor}
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <Users className="w-4 h-4 text-slate-500" /> ความจุ {room.capacity} คน
              </span>
            </div>
          </div>

          {/* Description */}
          {room.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                รายละเอียดห้อง
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {room.description}
              </p>
            </div>
          )}

          {/* Equipment Grid */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              อุปกรณ์และสิ่งอำนวยความสะดวก
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {room.equipment.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  <div className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-2xs">
                    {getEquipmentIcon(item)}
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Schedule Overview */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span>ตารางการจองที่เกี่ยวข้อง</span>
              <span className="text-[11px] font-normal text-slate-400">ทั้งหมด {roomBookings.length} รายการ</span>
            </h4>

            {roomBookings.length > 0 ? (
              <div className="space-y-2">
                {roomBookings.slice(0, 3).map(b => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {b.title}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {b.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {b.startTime} - {b.endTime}
                        </span>
                      </div>
                    </div>
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {b.organizerName || 'พนักงาน'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-500 dark:text-slate-400">
                ยังไม่มีรายการจองสำหรับห้องนี้ คุณสามารถจองได้ทันที
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors"
          >
            ปิด
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBook(room);
            }}
            disabled={room.status === 'maintenance'}
            className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>จองห้องนี้</span>
          </button>
        </div>
      </div>
    </div>
  );
};
