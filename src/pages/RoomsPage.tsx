import React, { useState, useEffect, useMemo } from 'react';
import {
  Grid,
  List,
  Search,
  SlidersHorizontal,
  Layers,
  Users,
  RotateCcw,
  Sparkles,
  DoorClosed,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useMockData } from '../hooks/useMockData';
import { RoomCard } from '../components/rooms/RoomCard';
import { RoomDetailModal } from '../components/rooms/RoomDetailModal';
import { RoomCardSkeleton } from '../components/common/SkeletonLoader';
import { EmptyState } from '../components/common/EmptyState';
import { Room, RoomStatus } from '../types';

interface RoomsPageProps {
  onNavigate: (tab: any, params?: any) => void;
  onBookRoom: (room: Room) => void;
}

export const RoomsPage: React.FC<RoomsPageProps> = ({ onNavigate, onBookRoom }) => {
  const { rooms } = useMockData();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [capacityFilter, setCapacityFilter] = useState<string>('all');
  const [selectedEquipment, setSelectedEquipment] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedRoomForDetail, setSelectedRoomForDetail] = useState<Room | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 350);
    return () => clearTimeout(timer);
  }, []);

  const allEquipments = [
    'Projector',
    'Whiteboard',
    'Video Conference',
    'Sound System',
    'Wi-Fi',
    'Coffee Station'
  ];

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setFloorFilter('all');
    setCapacityFilter('all');
    setSelectedEquipment('all');
  };

  // Filtered rooms calculation
  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = room.name.toLowerCase().includes(q);
        const matchDesc = room.description?.toLowerCase().includes(q) || false;
        const matchEquip = room.equipment.some(e => e.toLowerCase().includes(q));
        if (!matchName && !matchDesc && !matchEquip) return false;
      }

      // 2. Status
      if (statusFilter !== 'all' && room.status !== statusFilter) return false;

      // 3. Floor
      if (floorFilter !== 'all' && room.floor !== Number(floorFilter)) return false;

      // 4. Capacity
      if (capacityFilter !== 'all') {
        if (capacityFilter === 'small' && room.capacity > 6) return false;
        if (capacityFilter === 'medium' && (room.capacity < 7 || room.capacity > 15)) return false;
        if (capacityFilter === 'large' && room.capacity < 16) return false;
      }

      // 5. Equipment
      if (selectedEquipment !== 'all') {
        if (!room.equipment.some(e => e.toLowerCase() === selectedEquipment.toLowerCase())) {
          return false;
        }
      }

      return true;
    });
  }, [rooms, searchQuery, statusFilter, floorFilter, capacityFilter, selectedEquipment]);

  return (
    <div className="space-y-6 pb-12">
      {/* Search & Filter Header Bar */}
      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อห้อง, อุปกรณ์ หรือรายละเอียด..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* View Mode Toggle & Reset */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              onClick={handleResetFilters}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
              title="ล้างตัวกรอง"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>รีเซ็ต</span>
            </button>

            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                title="มุมมองแบบการ์ด (Grid)"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                title="มุมมองแบบรายการ (List)"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Dropdowns Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          {/* 1. Status Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              สถานะห้อง
            </label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              <option value="all">สถานะทั้งหมด</option>
              <option value="available">ว่างพร้อมใช้ (Available)</option>
              <option value="occupied">กำลังใช้งาน (Occupied)</option>
              <option value="maintenance">ปิดปรับปรุง (Maintenance)</option>
            </select>
          </div>

          {/* 2. Floor Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              ตำแหน่งชั้น
            </label>
            <select
              value={floorFilter}
              onChange={e => setFloorFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              <option value="all">ทุกชั้น</option>
              <option value="2">ชั้น 2</option>
              <option value="3">ชั้น 3</option>
              <option value="4">ชั้น 4</option>
              <option value="5">ชั้น 5</option>
            </select>
          </div>

          {/* 3. Capacity Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              ความจุห้อง
            </label>
            <select
              value={capacityFilter}
              onChange={e => setCapacityFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              <option value="all">ทุกขนาด</option>
              <option value="small">ขนาดเล็ก (1 - 6 คน)</option>
              <option value="medium">ขนาดกลาง (7 - 15 คน)</option>
              <option value="large">ขนาดใหญ่ (16 คนขึ้นไป)</option>
            </select>
          </div>

          {/* 4. Equipment Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              อุปกรณ์ที่มี
            </label>
            <select
              value={selectedEquipment}
              onChange={e => setSelectedEquipment(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              <option value="all">ทุกอุปกรณ์</option>
              {allEquipments.map(eq => (
                <option key={eq} value={eq}>
                  {eq}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
            ห้องประชุมทั้งหมด
          </h3>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {filteredRooms.length} ห้อง
          </span>
        </div>
      </div>

      {/* Room List or Grid */}
      {isLoading ? (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
              : 'space-y-3'
          }
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <RoomCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredRooms.length > 0 ? (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
              : 'space-y-3'
          }
        >
          {filteredRooms.map(room => (
            <RoomCard
              key={room.id}
              room={room}
              viewMode={viewMode}
              onBook={onBookRoom}
              onViewDetail={r => setSelectedRoomForDetail(r)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="ไม่พบห้องประชุมที่ตรงกับเงื่อนไข"
          description="ลองปรับเปลี่ยนตัวกรองค้นหา หรือกดปุ่มรีเซ็ตเพื่อดูรายการห้องประชุมทั้งหมด"
          actionText="รีเซ็ตตัวกรอง"
          onAction={handleResetFilters}
        />
      )}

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
