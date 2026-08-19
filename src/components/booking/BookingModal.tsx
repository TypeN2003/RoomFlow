import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Users, FileText, Sparkles, CheckCircle2, AlertCircle, Info, Layers } from 'lucide-react';
import { Room, Booking, BookingFormInput, BookingValidationErrors } from '../../types';
import { useMockData } from '../../hooks/useMockData';
import { RoomAvatar } from '../common/RoomAvatar';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedRoom: Room | null;
  initialDate?: string;
  initialStartTime?: string;
  initialEndTime?: string;
  initialAttendees?: number;
  editingBooking?: Booking | null;
  onSuccess?: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  selectedRoom,
  initialDate = '',
  initialStartTime = '10:00',
  initialEndTime = '11:00',
  initialAttendees = 4,
  editingBooking = null,
  onSuccess
}) => {
  const { addBooking, updateBooking, rooms, validateBookingInput } = useMockData();

  // Get current today date formatted as YYYY-MM-DD
  const getTodayStr = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [roomId, setRoomId] = useState<string>(selectedRoom?.id || '');
  const [title, setTitle] = useState<string>('');
  const [date, setDate] = useState<string>(initialDate || getTodayStr());
  const [startTime, setStartTime] = useState<string>(initialStartTime || '10:00');
  const [endTime, setEndTime] = useState<string>(initialEndTime || '11:00');
  const [attendees, setAttendees] = useState<number>(initialAttendees || 4);
  const [note, setNote] = useState<string>('');
  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Sync state when modal opens or props change
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      if (editingBooking) {
        setRoomId(editingBooking.roomId);
        setTitle(editingBooking.title);
        setDate(editingBooking.date);
        setStartTime(editingBooking.startTime);
        setEndTime(editingBooking.endTime);
        setAttendees(editingBooking.attendees);
        setNote(editingBooking.note || '');
      } else {
        setRoomId(selectedRoom?.id || (rooms[0]?.id || ''));
        setTitle('');
        setDate(initialDate || getTodayStr());
        setStartTime(initialStartTime || '10:00');
        setEndTime(initialEndTime || '11:00');
        setAttendees(Math.min(initialAttendees || 4, selectedRoom?.capacity || 8));
        setNote('');
      }
      setErrors({});
      setIsSubmitting(false);

      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, selectedRoom, editingBooking, initialDate, initialStartTime, initialEndTime, initialAttendees, rooms, onClose]);

  if (!isOpen) return null;

  const currentRoom = rooms.find(r => r.id === roomId) || selectedRoom || rooms[0];
  const maxCapacity = currentRoom?.capacity || 20;

  // Real-time inline field validation
  const handleValidateField = (field: keyof BookingValidationErrors) => {
    const input: BookingFormInput = {
      roomId,
      title: title.trim(),
      date,
      startTime,
      endTime,
      attendees: Number(attendees),
      note
    };
    const validationErrors = validateBookingInput(input, maxCapacity, editingBooking?.id);
    setErrors(prev => ({
      ...prev,
      [field]: validationErrors[field]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const input: BookingFormInput = {
      roomId,
      title: title.trim(),
      date,
      startTime,
      endTime,
      attendees: Number(attendees),
      note: note.trim()
    };

    const validationErrors = validateBookingInput(input, maxCapacity, editingBooking?.id);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    if (editingBooking) {
      const res = updateBooking(editingBooking.id, input);
      if (res.success) {
        onClose();
        if (onSuccess) onSuccess();
      } else if (res.errors) {
        setErrors(res.errors);
      }
    } else {
      const res = addBooking(input);
      if (res.success) {
        onClose();
        if (onSuccess) onSuccess();
      } else if (res.errors) {
        setErrors(res.errors);
      }
    }
    setIsSubmitting(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="px-6 py-4.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {editingBooking ? 'แก้ไขการจองห้องประชุม' : 'ยืนยันการจองห้องประชุม'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              กรอกข้อมูลเพื่อจองห้องประชุมแบบไม่ซ้ำซ้อน
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Room Banner */}
        {currentRoom && (
          <div className="px-6 py-3.5 bg-blue-50/50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <RoomAvatar name={currentRoom.name} floor={currentRoom.floor} color={currentRoom.color} size="md" />
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm block">
                  {currentRoom.name}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span>ชั้น {currentRoom.floor}</span> • <span>ความจุสูงสุด {currentRoom.capacity} คน</span>
                </span>
              </div>
            </div>

            {/* Room Selector if not fixed */}
            <div className="relative">
              <select
                value={roomId}
                onChange={e => {
                  setRoomId(e.target.value);
                  setErrors({});
                }}
                className="text-xs font-medium px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
              >
                {rooms.map(r => (
                  <option key={r.id} value={r.id} disabled={r.status === 'maintenance'}>
                    {r.name} (ชั้น {r.floor}, {r.capacity} คน){r.status === 'maintenance' ? ' [ปิดปรับปรุง]' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Global Conflict / Error message */}
        {errors.general && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-200 shadow-2xs animate-in fade-in slide-in-from-top-1 duration-150">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <span className="font-semibold leading-relaxed">{errors.general}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4.5">
          {/* 1. Meeting Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              หัวข้อการประชุม <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={title}
                onChange={e => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors(prev => ({ ...prev, title: undefined }));
                }}
                onBlur={() => handleValidateField('title')}
                placeholder="เช่น ประชุมสรุปผลงานประจำไตรมาส Q3, Sprint Planning"
                maxLength={100}
                className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border rounded-xl text-sm transition-all focus:outline-hidden focus:ring-2 ${
                  errors.title
                    ? 'border-rose-500 ring-2 ring-rose-500/20 text-rose-900 dark:text-rose-100 placeholder-rose-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">
                {title.length}/100
              </span>
            </div>
            {errors.title && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1 animate-in fade-in duration-100">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.title}
              </p>
            )}
          </div>

          {/* 2. Date & Attendees in 2 columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                วันที่ประชุม <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  onChange={e => {
                    setDate(e.target.value);
                    if (errors.date) setErrors(prev => ({ ...prev, date: undefined, general: undefined }));
                  }}
                  onBlur={() => handleValidateField('date')}
                  className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border rounded-xl text-sm transition-all focus:outline-hidden focus:ring-2 ${
                    errors.date
                      ? 'border-rose-500 ring-2 ring-rose-500/20 text-rose-900 dark:text-rose-100'
                      : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:ring-blue-500/20'
                  }`}
                />
              </div>
              {errors.date && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.date}
                </p>
              )}
            </div>

            {/* Attendees */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                จำนวนผู้เข้าร่วม (คน) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  max={maxCapacity}
                  value={attendees}
                  onChange={e => {
                    setAttendees(Number(e.target.value));
                    if (errors.attendees) setErrors(prev => ({ ...prev, attendees: undefined }));
                  }}
                  onBlur={() => handleValidateField('attendees')}
                  className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border rounded-xl text-sm transition-all focus:outline-hidden focus:ring-2 ${
                    errors.attendees
                      ? 'border-rose-500 ring-2 ring-rose-500/20 text-rose-900 dark:text-rose-100'
                      : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:ring-blue-500/20'
                  }`}
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-slate-400">
                  สูงสุด {maxCapacity}
                </span>
              </div>
              {errors.attendees && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.attendees}
                </p>
              )}
            </div>
          </div>

          {/* 3. Start Time & End Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                เวลาเริ่มต้น <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                step="900"
                value={startTime}
                onChange={e => {
                  setStartTime(e.target.value);
                  if (errors.startTime || errors.endTime) {
                    setErrors(prev => ({ ...prev, startTime: undefined, endTime: undefined, general: undefined }));
                  }
                }}
                onBlur={() => handleValidateField('startTime')}
                className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border rounded-xl text-sm transition-all focus:outline-hidden focus:ring-2 ${
                  errors.startTime
                    ? 'border-rose-500 ring-2 ring-rose-500/20'
                    : 'border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {errors.startTime && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.startTime}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                เวลาสิ้นสุด <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                step="900"
                value={endTime}
                onChange={e => {
                  setEndTime(e.target.value);
                  if (errors.endTime) {
                    setErrors(prev => ({ ...prev, endTime: undefined, general: undefined }));
                  }
                }}
                onBlur={() => handleValidateField('endTime')}
                className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border rounded-xl text-sm transition-all focus:outline-hidden focus:ring-2 ${
                  errors.endTime
                    ? 'border-rose-500 ring-2 ring-rose-500/20 text-rose-900 dark:text-rose-100'
                    : 'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {errors.endTime && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.endTime}
                </p>
              )}
            </div>
          </div>

          {/* 4. Note (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              หมายเหตุ / รายละเอียดเพิ่มเติม (ไม่บังคับ)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="เช่น ขอไมโครโฟนไร้สาย 2 ตัว, เตรียมน้ำดื่มและกาแฟ, ประชุมแบบ Hybrid"
              className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
            />
          </div>

          {/* Validation Rules Checklist Reminder */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300 block">ข้อกำหนดการจอง:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              <span>• เวลาสิ้นสุด ≥ เวลาเริ่มต้น + 15 นาที</span>
              <span>• วันที่ต้องไม่เป็นวันในอดีต</span>
              <span>• หัวข้อบังคับ ≤ 100 ตัวอักษร</span>
              <span>• ผู้เข้าร่วมไม่เกินความจุห้อง ({maxCapacity} คน)</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{editingBooking ? 'บันทึกการแก้ไข' : 'ยืนยันการจอง'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
