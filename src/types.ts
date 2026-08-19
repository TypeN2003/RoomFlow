export type UserRole = 'employee' | 'admin';

export interface UserSettings {
  theme: 'light' | 'dark';
  emailNotification: boolean;
  inAppNotification: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  role: UserRole;
  avatarUrl: string;
  settings: UserSettings;
}

export type RoomStatus = 'available' | 'occupied' | 'maintenance';

export interface Room {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipment: string[];
  status: RoomStatus;
  imageUrl: string;
  color?: string;
  description?: string;
}

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled' | 'pending';

export interface Booking {
  id: string;
  roomId: string;
  userId: string;
  organizerName?: string;
  department?: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  attendees: number;
  status: BookingStatus;
  note?: string;
}

export type NotificationType = 'upcoming' | 'cancelled' | 'system' | 'new_booking';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  message: string;
  timestamp: string;
  isRead: boolean;
  linkToBookingId?: string;
}

export interface MockDataState {
  currentUser: User;
  rooms: Room[];
  bookings: Booking[];
  notifications: Notification[];
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

export interface BookingFormInput {
  roomId: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  note?: string;
}

export interface BookingValidationErrors {
  date?: string;
  startTime?: string;
  endTime?: string;
  title?: string;
  attendees?: string;
  general?: string;
}
