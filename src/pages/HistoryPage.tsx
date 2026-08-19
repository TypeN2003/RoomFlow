import React, { useState, useMemo } from 'react';
import {
  History,
  Download,
  Calendar,
  Filter,
  Eye,
  X,
  FileSpreadsheet,
  Clock,
  Users,
  Building,
  User,
  Info
} from 'lucide-react';
import { useMockData } from '../hooks/useMockData';
import { Booking, Room } from '../types';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { RoomAvatar } from '../components/common/RoomAvatar';

export const HistoryPage: React.FC = () => {
  const { bookings, rooms, showToast } = useMockData();

  const [selectedRoomFilter, setSelectedRoomFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [selectedBookingForView, setSelectedBookingForView] = useState<Booking | null>(null);

  // Filter Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      if (selectedRoomFilter !== 'all' && b.roomId !== selectedRoomFilter) return false;
      if (selectedStatusFilter !== 'all' && b.status !== selectedStatusFilter) return false;
      if (startDate && b.date < startDate) return false;
      if (endDate && b.date > endDate) return false;
      return true;
    });
  }, [bookings, selectedRoomFilter, selectedStatusFilter, startDate, endDate]);

  const handleExport = (format: 'CSV' | 'PDF') => {
    showToast('success', `ส่งออกรายงานประวัติการจองเป็นไฟล์ ${format} สำเร็จ (${filteredBookings.length} รายการ)`);
  };

  const columns: Column<Booking>[] = [
    {
      key: 'title',
      header: 'หัวข้อการประชุม',
      sortable: true,
      accessor: (b: Booking) => {
        const room = rooms.find(r => r.id === b.roomId);
        return (
          <div className="flex items-center gap-3">
            <RoomAvatar name={room?.name || 'ห้อง'} floor={room?.floor} color={room?.color} size="sm" />
            <div className="min-w-0">
              <span className="font-semibold text-slate-900 dark:text-slate-100 block truncate max-w-[220px]">
                {b.title}
              </span>
              <span className="text-xs text-slate-400">
                {room?.name} (ชั้น {room?.floor})
              </span>
            </div>
          </div>
        );
      }
    },
    {
      key: 'date',
      header: 'วันที่',
      sortable: true,
      accessor: (b: Booking) => (
        <span className="font-medium text-slate-800 dark:text-slate-200">{b.date}</span>
      )
    },
    {
      key: 'startTime',
      header: 'เวลาใช้งาน',
      sortable: true,
      accessor: (b: Booking) => (
        <span className="text-xs font-mono font-medium text-slate-600 dark:text-slate-300">
          {b.startTime} - {b.endTime} น.
        </span>
      )
    },
    {
      key: 'attendees',
      header: 'ผู้เข้าร่วม',
      sortable: true,
      accessor: (b: Booking) => (
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          {b.attendees} คน
        </span>
      )
    },
    {
      key: 'organizerName',
      header: 'ผู้จอง / แผนก',
      accessor: (b: Booking) => (
        <div className="text-xs">
          <span className="font-medium text-slate-800 dark:text-slate-200 block">
            {b.organizerName || 'พนักงาน'}
          </span>
          <span className="text-slate-400">{b.department || 'ทั่วไป'}</span>
        </div>
      )
    },
    {
      key: 'status',
      header: 'สถานะ',
      sortable: true,
      accessor: (b: Booking) => <StatusBadge status={b.status} size="sm" />
    },
    {
      key: 'actions',
      header: '',
      accessor: (b: Booking) => (
        <button
          onClick={e => {
            e.stopPropagation();
            setSelectedBookingForView(b);
          }}
          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="ดูรายละเอียด"
        >
          <Eye className="w-4 h-4" />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Export Card */}
      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <History className="w-5 h-5 text-blue-600" />
              <span>ประวัติการจองห้องประชุม</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ตรวจสอบประวัติการใช้งานห้องประชุมย้อนหลัง และส่งออกรายงาน
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => handleExport('CSV')}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 rounded-xl transition-colors flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => handleExport('PDF')}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 rounded-xl transition-colors flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-rose-600" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          {/* Room Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              ห้องประชุม
            </label>
            <select
              value={selectedRoomFilter}
              onChange={e => setSelectedRoomFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              <option value="all">ทุกห้องประชุม</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              สถานะการจอง
            </label>
            <select
              value={selectedStatusFilter}
              onChange={e => setSelectedStatusFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              <option value="all">ทุกสถานะ</option>
              <option value="upcoming">กำลังจะถึง (Upcoming)</option>
              <option value="completed">เสร็จสิ้น (Completed)</option>
              <option value="cancelled">ยกเลิกแล้ว (Cancelled)</option>
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              ตั้งแต่วันที่
            </label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              ถึงวันที่
            </label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
            />
          </div>
        </div>
      </div>

      {/* Main Data Table */}
      <DataTable
        data={filteredBookings}
        columns={columns}
        keyExtractor={b => b.id}
        searchPlaceholder="ค้นหาหัวข้อ, ชื่อห้อง, หรือผู้จัด..."
        searchFilter={(b, q) => {
          const room = rooms.find(r => r.id === b.roomId);
          return (
            b.title.toLowerCase().includes(q) ||
            b.date.includes(q) ||
            (b.organizerName && b.organizerName.toLowerCase().includes(q)) ||
            (room && room.name.toLowerCase().includes(q))
          );
        }}
        onRowClick={b => setSelectedBookingForView(b)}
      />

      {/* Read-Only Booking Detail Modal */}
      {selectedBookingForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative overflow-hidden space-y-4">
            <button
              onClick={() => setSelectedBookingForView(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {(() => {
              const room = rooms.find(r => r.id === selectedBookingForView.roomId);
              return (
                <>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={selectedBookingForView.status} size="md" />
                    <span className="text-xs text-slate-400">ID: {selectedBookingForView.id}</span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {selectedBookingForView.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {room?.name} (ชั้น {room?.floor})
                    </p>
                  </div>

                  <div className="space-y-2 py-3 border-y border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> วันที่จัด
                      </span>
                      <span className="font-semibold">{selectedBookingForView.date}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> เวลา
                      </span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {selectedBookingForView.startTime} - {selectedBookingForView.endTime} น.
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> ผู้เข้าร่วม
                      </span>
                      <span className="font-semibold">{selectedBookingForView.attendees} คน</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" /> ผู้จัดงาน
                      </span>
                      <span className="font-semibold">
                        {selectedBookingForView.organizerName || 'พนักงาน'} ({selectedBookingForView.department || 'ทั่วไป'})
                      </span>
                    </div>
                  </div>

                  {selectedBookingForView.note && (
                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs space-y-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 block">หมายเหตุ:</span>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {selectedBookingForView.note}
                      </p>
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => setSelectedBookingForView(null)}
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
