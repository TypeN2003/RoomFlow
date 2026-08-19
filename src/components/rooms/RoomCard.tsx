import React from 'react';
import { Users, Layers, Tv, Video, Mic, Wifi, Coffee, Sparkles, CalendarPlus, Eye } from 'lucide-react';
import { Room } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { RoomAvatar } from '../common/RoomAvatar';

interface RoomCardProps {
  room: Room;
  onBook?: (room: Room) => void;
  onViewDetail?: (room: Room) => void;
  viewMode?: 'grid' | 'list';
  isSelected?: boolean;
}

export const RoomCard: React.FC<RoomCardProps> = ({
  room,
  onBook,
  onViewDetail,
  viewMode = 'grid',
  isSelected = false
}) => {
  const getEquipmentIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('projector') || lower.includes('tv') || lower.includes('monitor') || lower.includes('screen')) {
      return <Tv className="w-3.5 h-3.5 text-blue-500" />;
    }
    if (lower.includes('video') || lower.includes('conference')) {
      return <Video className="w-3.5 h-3.5 text-emerald-500" />;
    }
    if (lower.includes('mic') || lower.includes('sound')) {
      return <Mic className="w-3.5 h-3.5 text-purple-500" />;
    }
    if (lower.includes('wifi') || lower.includes('wi-fi')) {
      return <Wifi className="w-3.5 h-3.5 text-sky-500" />;
    }
    if (lower.includes('coffee')) {
      return <Coffee className="w-3.5 h-3.5 text-amber-500" />;
    }
    return <Sparkles className="w-3.5 h-3.5 text-slate-400" />;
  };

  const isAvailable = room.status === 'available';
  const isMaintenance = room.status === 'maintenance';

  if (viewMode === 'list') {
    return (
      <div
        className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white dark:bg-slate-900 border ${
          isSelected
            ? 'border-blue-500 ring-2 ring-blue-500/20'
            : 'border-slate-200 dark:border-slate-800'
        } rounded-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs gap-4`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <RoomAvatar name={room.name} floor={room.floor} color={room.color} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base truncate">
                {room.name}
              </h3>
              <StatusBadge status={room.status} size="sm" />
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
              <span className="flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" /> ชั้น {room.floor}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> ความจุ {room.capacity} คน
              </span>
            </div>
          </div>
        </div>

        {/* Equipment Tags */}
        <div className="flex flex-wrap gap-1.5 max-w-sm">
          {room.equipment.slice(0, 3).map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs"
            >
              {getEquipmentIcon(item)}
              {item}
            </span>
          ))}
          {room.equipment.length > 3 && (
            <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs">
              +{room.equipment.length - 3}
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {onViewDetail && (
            <button
              onClick={() => onViewDetail(room)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 rounded-lg transition-colors flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" /> รายละเอียด
            </button>
          )}
          {onBook && (
            <button
              onClick={() => onBook(room)}
              disabled={!isAvailable}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 shadow-xs ${
                isAvailable
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              {isMaintenance ? 'ปิดปรับปรุง' : !isAvailable ? 'ห้องไม่ว่าง' : 'จองห้องนี้'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Grid View
  return (
    <div
      className={`group bg-white dark:bg-slate-900 border ${
        isSelected
          ? 'border-blue-500 ring-2 ring-blue-500/20'
          : 'border-slate-200 dark:border-slate-800'
      } rounded-2xl p-5 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md transition-all shadow-xs`}
    >
      <div>
        {/* Room Header Info */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <RoomAvatar name={room.name} floor={room.floor} color={room.color} size="md" />
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                {room.name}
              </h3>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-slate-400" /> ชั้น {room.floor}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" /> ความจุ {room.capacity} คน
                </span>
              </div>
            </div>
          </div>
          <StatusBadge status={room.status} size="sm" />
        </div>

        {room.description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 pt-1 leading-relaxed">
            {room.description}
          </p>
        )}

        {/* Equipment Badges */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap gap-1.5">
          {room.equipment.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-medium"
            >
              {getEquipmentIcon(item)}
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Card Actions */}
      <div className="mt-4 pt-3 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800">
        {onViewDetail && (
          <button
            onClick={() => onViewDetail(room)}
            className="flex-1 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 rounded-xl transition-colors flex items-center justify-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>ดูรายละเอียด</span>
          </button>
        )}
        {onBook && (
          <button
            onClick={() => onBook(room)}
            disabled={!isAvailable}
            className={`flex-1 py-2 text-xs font-medium rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs ${
              isAvailable
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
            }`}
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>{isMaintenance ? 'ปิดปรับปรุง' : !isAvailable ? 'ห้องไม่ว่าง' : 'จองห้องนี้'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
