import React, { useState } from 'react';
import {
  BookmarkCheck,
  Calendar,
  Clock,
  Users,
  Edit3,
  Trash2,
  AlertTriangle,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  History,
  DoorClosed
} from 'lucide-react';
import { useMockData } from '../hooks/useMockData';
import { Booking, Room } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { RoomAvatar } from '../components/common/RoomAvatar';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { BookingModal } from '../components/booking/BookingModal';
import { EmptyState } from '../components/common/EmptyState';

interface MyBookingsPageProps {
  onNavigate: (tab: any, params?: any) => void;
}

type TabType = 'upcoming' | 'completed' | 'cancelled';

export const MyBookingsPage: React.FC<MyBookingsPageProps> = ({ onNavigate }) => {
  const { bookings, rooms, cancelBooking, currentUser } = useMockData();

  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [bookingToEdit, setBookingToEdit] = useState<Booking | null>(null);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Filter bookings for current user
  const userBookings = bookings.filter(b => b.userId === currentUser.id);

  const upcomingCount = userBookings.filter(b => b.status === 'upcoming').length;
  const completedCount = userBookings.filter(b => b.status === 'completed').length;
  const cancelledCount = userBookings.filter(b => b.status === 'cancelled').length;

  const currentTabBookings = userBookings.filter(b => {
    if (b.status !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const room = rooms.find(r => r.id === b.roomId);
      return (
        b.title.toLowerCase().includes(q) ||
        b.date.includes(q) ||
        room?.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenCancelDialog = (booking: Booking) => {
    setBookingToCancel(booking);
    setIsCancelDialogOpen(true);
  };

  const handleConfirmCancel = () => {
    if (bookingToCancel) {
      cancelBooking(bookingToCancel.id, 'ผู้ใช้ยกเลิกผ่านหน้าการจองของฉัน');
      setIsCancelDialogOpen(false);
      setBookingToCancel(null);
    }
  };

  const handleOpenEditModal = (booking: Booking) => {
    setBookingToEdit(booking);
    setIsEditModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Tabs */}
      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BookmarkCheck className="w-5 h-5 text-blue-600" />
              <span>การจองของฉัน</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              จัดการรายการจองที่กำลังจะถึง ตรวจสอบ และแก้ไขข้อมูล
            </p>
          </div>

          <button
            onClick={() => onNavigate('book')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>จองห้องประชุมใหม่</span>
          </button>
        </div>

        {/* Tab Buttons & Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'upcoming'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span>กำลังจะถึง</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                {upcomingCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('completed')}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'completed'
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span>เสร็จสิ้น</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                {completedCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('cancelled')}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'cancelled'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span>ยกเลิกแล้ว</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
                {cancelledCount}
              </span>
            </button>
          </div>

          {/* Search box */}
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อการประชุม หรือห้อง..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>
      </div>

      {/* Bookings Content List */}
      {currentTabBookings.length > 0 ? (
        <div className="space-y-4">
          {currentTabBookings.map(booking => {
            const room = rooms.find(r => r.id === booking.roomId);
            const isUpcoming = booking.status === 'upcoming';

            return (
              <div
                key={booking.id}
                className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Left: Room Badge & Info */}
                <div className="flex items-start gap-4">
                  <RoomAvatar
                    name={room?.name || 'ห้องประชุม'}
                    floor={room?.floor}
                    color={room?.color}
                    size="lg"
                  />
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                        {booking.title}
                      </h3>
                      <StatusBadge status={booking.status} size="sm" />
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {room?.name} (ชั้น {room?.floor})
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> {booking.date}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400">
                        <Clock className="w-3.5 h-3.5" /> {booking.startTime} - {booking.endTime} น.
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> {booking.attendees} คน
                      </span>
                    </div>

                    {booking.note && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg mt-1 border border-slate-100 dark:border-slate-800">
                        {booking.note}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Actions (Edit / Cancel) */}
                {isUpcoming && (
                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    <button
                      onClick={() => handleOpenEditModal(booking)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-blue-500" />
                      <span>แก้ไข</span>
                    </button>
                    <button
                      onClick={() => handleOpenCancelDialog(booking)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-xl transition-colors flex items-center gap-1.5 border border-rose-200/60 dark:border-rose-900/60"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ยกเลิกการจอง</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title={
            activeTab === 'upcoming'
              ? 'ไม่มีการจองที่กำลังจะถึง'
              : activeTab === 'completed'
              ? 'ยังไม่มีการประชุมที่เสร็จสิ้น'
              : 'ไม่มีรายการจองที่ถูกยกเลิก'
          }
          description={
            activeTab === 'upcoming'
              ? 'คุณยังไม่มีการจองห้องประชุมที่รอการใช้งาน สามารถเริ่มต้นสร้างการจองใหม่ได้ทันที'
              : 'ประวัติการใช้งานห้องประชุมจะแสดงที่นี่เมื่อถึงกำหนดเวลา'
          }
          actionText="จองห้องประชุมทันที"
          onAction={() => onNavigate('book')}
        />
      )}

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isCancelDialogOpen}
        title="ยืนยันการยกเลิกการจองห้องประชุม"
        message={`คุณแน่ใจหรือไม่ที่จะยกเลิกการจอง '${bookingToCancel?.title}' ในวันที่ ${bookingToCancel?.date} (${bookingToCancel?.startTime} - ${bookingToCancel?.endTime} น.)? การกระทำนี้จะคืนสถานะห้องให้ผู้อื่นสามารถจองได้`}
        confirmText="ยืนยันการยกเลิก"
        cancelText="เก็บการจองไว้"
        variant="danger"
        onConfirm={handleConfirmCancel}
        onClose={() => {
          setIsCancelDialogOpen(false);
          setBookingToCancel(null);
        }}
      />

      {/* Edit Booking Modal */}
      <BookingModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setBookingToEdit(null);
        }}
        selectedRoom={rooms.find(r => r.id === bookingToEdit?.roomId) || null}
        editingBooking={bookingToEdit}
      />
    </div>
  );
};
