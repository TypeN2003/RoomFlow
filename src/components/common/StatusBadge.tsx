import React from 'react';
import { RoomStatus, BookingStatus } from '../../types';

interface StatusBadgeProps {
  status: RoomStatus | BookingStatus | string;
  type?: 'room' | 'booking' | 'general';
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
  className?: string;
  customLabel?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type = 'general',
  size = 'md',
  showDot = true,
  className = '',
  customLabel
}) => {
  let label = customLabel || status;
  let bgClass = 'bg-slate-100 dark:bg-slate-800';
  let textClass = 'text-slate-700 dark:text-slate-300';
  let dotClass = 'bg-slate-400';
  let borderClass = 'border-slate-200 dark:border-slate-700';

  // Specific mappings
  switch (status) {
    // Green (เขียว = ว่าง, จองสำเร็จ, upcoming)
    case 'available':
      label = customLabel || 'ว่างพร้อมใช้';
      bgClass = 'bg-emerald-50 dark:bg-emerald-950/50';
      textClass = 'text-emerald-700 dark:text-emerald-300';
      dotClass = 'bg-emerald-500 animate-pulse';
      borderClass = 'border-emerald-200 dark:border-emerald-800/60';
      break;

    case 'upcoming':
      label = customLabel || 'กำลังจะถึง';
      bgClass = 'bg-blue-50 dark:bg-blue-950/50';
      textClass = 'text-blue-700 dark:text-blue-300';
      dotClass = 'bg-blue-500';
      borderClass = 'border-blue-200 dark:border-blue-800/60';
      break;

    case 'completed':
      label = customLabel || 'เสร็จสิ้น';
      bgClass = 'bg-emerald-50 dark:bg-emerald-950/40';
      textClass = 'text-emerald-600 dark:text-emerald-400';
      dotClass = 'bg-emerald-400';
      borderClass = 'border-emerald-200 dark:border-emerald-800/40';
      break;

    // Red (แดง = ไม่ว่าง, ยกเลิก, error)
    case 'occupied':
      label = customLabel || 'กำลังใช้งาน';
      bgClass = 'bg-rose-50 dark:bg-rose-950/50';
      textClass = 'text-rose-700 dark:text-rose-300';
      dotClass = 'bg-rose-500';
      borderClass = 'border-rose-200 dark:border-rose-800/60';
      break;

    case 'cancelled':
      label = customLabel || 'ยกเลิกแล้ว';
      bgClass = 'bg-rose-50 dark:bg-rose-950/40';
      textClass = 'text-rose-600 dark:text-rose-400';
      dotClass = 'bg-rose-400';
      borderClass = 'border-rose-200 dark:border-rose-800/40';
      break;

    // Amber/Yellow (เหลือง = รออนุมัติ, ซ่อมบำรุง, warning)
    case 'maintenance':
      label = customLabel || 'ปิดปรับปรุง';
      bgClass = 'bg-amber-50 dark:bg-amber-950/50';
      textClass = 'text-amber-700 dark:text-amber-300';
      dotClass = 'bg-amber-500';
      borderClass = 'border-amber-200 dark:border-amber-800/60';
      break;

    case 'pending':
      label = customLabel || 'รออนุมัติ';
      bgClass = 'bg-amber-50 dark:bg-amber-950/50';
      textClass = 'text-amber-700 dark:text-amber-300';
      dotClass = 'bg-amber-500';
      borderClass = 'border-amber-200 dark:border-amber-800/60';
      break;

    default:
      label = customLabel || status;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs font-medium px-2.5 py-1 gap-1.5',
    lg: 'text-sm font-medium px-3 py-1.5 gap-2'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${sizeClasses[size]} ${bgClass} ${textClass} ${borderClass} whitespace-nowrap shadow-xs ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dotClass} shrink-0`} />}
      <span>{label}</span>
    </span>
  );
};
