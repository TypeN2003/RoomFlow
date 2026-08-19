import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import initialMockData from '../mock-data.json';
import {
  MockDataState,
  User,
  Room,
  Booking,
  Notification,
  BookingFormInput,
  BookingValidationErrors,
  ToastMessage,
  ToastType,
  UserRole
} from '../types';

interface MockDataContextType {
  currentUser: User;
  isAuthenticated: boolean;
  rooms: Room[];
  bookings: Booking[];
  notifications: Notification[];
  unreadNotificationCount: number;
  theme: 'light' | 'dark';
  toasts: ToastMessage[];
  isLoading: boolean;
  setSimulatedLoading: (loading: boolean) => void;
  // Auth actions
  login: (role: UserRole, email?: string, name?: string, department?: string) => void;
  logout: () => void;
  // Actions
  addBooking: (input: BookingFormInput) => { success: boolean; errors?: BookingValidationErrors; booking?: Booking };
  updateBooking: (id: string, input: Partial<BookingFormInput>) => { success: boolean; errors?: BookingValidationErrors };
  cancelBooking: (id: string, reason?: string) => boolean;
  validateBookingInput: (input: BookingFormInput, roomCapacity: number, excludeBookingId?: string) => BookingValidationErrors;
  getRoom: (id: string) => Room | undefined;
  getBookingsForRoom: (roomId: string, date?: string) => Booking[];
  getConflictingBooking: (roomId: string, date: string, startTime: string, endTime: string, excludeBookingId?: string) => Booking | undefined;
  isRoomAvailable: (roomId: string, date: string, startTime: string, endTime: string, excludeBookingId?: string) => boolean;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  updateCurrentUser: (updates: Partial<User>) => void;
  toggleTheme: () => void;
  setRole: (role: UserRole) => void;
  // Admin actions
  addRoom: (room: Omit<Room, 'id'>) => Room;
  updateRoom: (id: string, updates: Partial<Room>) => void;
  deleteRoom: (id: string) => void;
  // Toast actions
  showToast: (type: ToastType, message: string, duration?: number) => void;
  dismissToast: (id: string) => void;
}

const MockDataContext = createContext<MockDataContextType | undefined>(undefined);

export const MockDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [data, setData] = useState<MockDataState>(() => {
    try {
      const saved = localStorage.getItem('roomflow_data');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse saved roomflow_data', e);
    }
    return initialMockData as MockDataState;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('roomflow_authenticated') === 'true';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('roomflow_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.currentUser?.settings?.theme) {
          return parsed.currentUser.settings.theme;
        }
      }
    } catch (e) {
      // ignore
    }
    return (initialMockData.currentUser.settings?.theme as 'light' | 'dark') || 'light';
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync data to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem('roomflow_data', JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save roomflow_data to localStorage', e);
    }
  }, [data]);

  // Initial simulated loading delay 400ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  // Synchronize dark theme class on document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const nextTheme = prev === 'light' ? 'dark' : 'light';
      setData(d => ({
        ...d,
        currentUser: {
          ...d.currentUser,
          settings: {
            ...d.currentUser.settings,
            theme: nextTheme
          }
        }
      }));
      return nextTheme;
    });
  }, []);

  const setRole = useCallback((role: UserRole) => {
    setData(prev => ({
      ...prev,
      currentUser: {
        ...prev.currentUser,
        role
      }
    }));
    showToast('info', `เปลี่ยนสถานะเป็น ${role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'พนักงาน (Employee)'}`);
  }, []);

  const login = useCallback((role: UserRole, email?: string, name?: string, department?: string) => {
    const userMap: Record<UserRole, { name: string; email: string; department: string }> = {
      employee: {
        name: name || 'ณัฐพล ใจดี',
        email: email || 'nattapon.j@company.com',
        department: department || 'Marketing'
      },
      admin: {
        name: name || 'สมชาย บริหารงาน (Admin)',
        email: email || 'admin@company.com',
        department: department || 'Facility & Operations'
      }
    };

    const target = userMap[role];
    setData(prev => ({
      ...prev,
      currentUser: {
        ...prev.currentUser,
        role,
        name: target.name,
        email: target.email,
        department: target.department
      }
    }));

    setIsAuthenticated(true);
    localStorage.setItem('roomflow_authenticated', 'true');
    showToast('success', `ยินดีต้อนรับคุณ ${target.name} เข้าสู่ระบบ (${role === 'admin' ? 'ผู้ดูแลระบบ' : 'พนักงาน'})`);
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    localStorage.removeItem('roomflow_authenticated');
    showToast('info', 'ออกจากระบบเรียบร้อยแล้ว');
  }, []);

  const showToast = useCallback((type: ToastType, message: string, duration = 3500) => {
    const id = 'toast_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const newToast: ToastMessage = { id, type, message, duration };
    setToasts(prev => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, duration);
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const getRoom = useCallback((id: string): Room | undefined => {
    return data.rooms.find(r => r.id === id);
  }, [data.rooms]);

  const getBookingsForRoom = useCallback((roomId: string, date?: string): Booking[] => {
    return data.bookings.filter(b => {
      if (b.roomId !== roomId) return false;
      if (b.status === 'cancelled') return false;
      if (date && b.date !== date) return false;
      return true;
    });
  }, [data.bookings]);

  // Convert HH:mm to minutes for accurate time range comparison
  const timeToMinutes = (timeStr: string) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  // Find first conflicting booking where status = 'upcoming', same date, and time overlaps (startA < endB && startB < endA)
  const getConflictingBooking = useCallback((
    roomId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeBookingId?: string
  ): Booking | undefined => {
    const startA = timeToMinutes(startTime);
    const endA = timeToMinutes(endTime);

    if (endA <= startA) return undefined;

    return data.bookings.find(b => {
      if (b.roomId !== roomId) return false;
      if (b.date !== date) return false;
      if (b.status !== 'upcoming') return false;
      if (excludeBookingId && b.id === excludeBookingId) return false;

      const startB = timeToMinutes(b.startTime);
      const endB = timeToMinutes(b.endTime);

      // Overlap condition: startA < endB && startB < endA
      return startA < endB && startB < endA;
    });
  }, [data.bookings]);

  const isRoomAvailable = useCallback((
    roomId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeBookingId?: string
  ): boolean => {
    const room = data.rooms.find(r => r.id === roomId);
    if (!room || room.status === 'maintenance') return false;

    const startA = timeToMinutes(startTime);
    const endA = timeToMinutes(endTime);

    if (endA <= startA) return false;

    const conflict = getConflictingBooking(roomId, date, startTime, endTime, excludeBookingId);
    return !conflict;
  }, [data.rooms, getConflictingBooking]);

  // 4 Strict PRD Validations + Conflict check
  const validateBookingInput = useCallback((
    input: BookingFormInput,
    roomCapacity: number,
    excludeBookingId?: string
  ): BookingValidationErrors => {
    const errors: BookingValidationErrors = {};

    // 1. วันที่: ห้ามเป็นวันในอดีต
    if (!input.date) {
      errors.date = 'กรุณาเลือกวันที่ใช้งาน';
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const chosenDate = new Date(input.date);
      chosenDate.setHours(0, 0, 0, 0);
      if (chosenDate < today) {
        errors.date = 'วันที่ต้องไม่เป็นวันในอดีต';
      }
    }

    // 2. เวลาสิ้นสุด: ต้องมากกว่าเวลาเริ่มอย่างน้อย 15 นาที
    if (!input.startTime) {
      errors.startTime = 'กรุณาระบุเวลาเริ่มต้น';
    }
    if (!input.endTime) {
      errors.endTime = 'กรุณาระบุเวลาสิ้นสุด';
    }
    if (input.startTime && input.endTime) {
      const startMin = timeToMinutes(input.startTime);
      const endMin = timeToMinutes(input.endTime);
      if (endMin <= startMin) {
        errors.endTime = 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น';
      } else if (endMin - startMin < 15) {
        errors.endTime = 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มอย่างน้อย 15 นาที';
      }
    }

    // 3. หัวข้อประชุม: บังคับกรอก สูงสุด 100 ตัวอักษร
    if (!input.title || input.title.trim() === '') {
      errors.title = 'กรุณากรอกหัวข้อการประชุม';
    } else if (input.title.trim().length > 100) {
      errors.title = 'หัวข้อการประชุมต้องไม่เกิน 100 ตัวอักษร';
    }

    // 4. จำนวนผู้เข้าร่วม: ต้องมากกว่า 0 และไม่เกินความจุห้อง
    if (!input.attendees || input.attendees <= 0) {
      errors.attendees = 'จำนวนผู้เข้าร่วมต้องมากกว่า 0 คน';
    } else if (input.attendees > roomCapacity) {
      errors.attendees = `จำนวนผู้เข้าร่วม (${input.attendees} คน) เกินความจุของห้องนี้ (${roomCapacity} คน)`;
    }

    // 5. Conflict Check: ห้องนั้นมี booking ที่ status = "upcoming" ในวันเดียวกันและช่วงเวลาทับซ้อนกันหรือไม่ (startA < endB && startB < endA)
    if (!errors.date && !errors.startTime && !errors.endTime && input.roomId) {
      const conflict = getConflictingBooking(input.roomId, input.date, input.startTime, input.endTime, excludeBookingId);
      if (conflict) {
        const organizer = conflict.organizerName || 'ผู้ใช้งาน';
        errors.general = `ห้องนี้ถูกจองแล้วในช่วง ${conflict.startTime}–${conflict.endTime} โดย ${organizer}`;
      }
    }

    return errors;
  }, [getConflictingBooking]);

  const addBooking = useCallback((input: BookingFormInput): { success: boolean; errors?: BookingValidationErrors; booking?: Booking } => {
    const targetRoom = getRoom(input.roomId);
    if (!targetRoom) {
      showToast('error', 'ไม่พบข้อมูลห้องประชุมที่เลือก');
      return { success: false, errors: { general: 'ไม่พบห้องประชุม' } };
    }

    const errors = validateBookingInput(input, targetRoom.capacity);
    if (Object.keys(errors).length > 0) {
      showToast('error', Object.values(errors)[0] || 'ข้อมูลการจองไม่ถูกต้อง');
      return { success: false, errors };
    }

    const newBookingId = 'b' + String(Date.now()).slice(-5);
    const newBooking: Booking = {
      id: newBookingId,
      roomId: input.roomId,
      userId: data.currentUser.id,
      organizerName: data.currentUser.name,
      department: data.currentUser.department,
      title: input.title.trim(),
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      attendees: Number(input.attendees),
      status: 'upcoming',
      note: input.note?.trim() || ''
    };

    const newNotification: Notification = {
      id: 'n' + Date.now(),
      userId: data.currentUser.id,
      type: 'new_booking',
      message: `การจองห้อง '${targetRoom.name}' สำหรับ '${newBooking.title}' สำเร็จแล้ว`,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkToBookingId: newBookingId
    };

    setData(prev => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
      notifications: [newNotification, ...prev.notifications]
    }));

    showToast('success', `จอง${targetRoom.name} สำเร็จเรียบร้อย`);
    return { success: true, booking: newBooking };
  }, [data.currentUser, getRoom, validateBookingInput, showToast]);

  const updateBooking = useCallback((id: string, input: Partial<BookingFormInput>): { success: boolean; errors?: BookingValidationErrors } => {
    const existing = data.bookings.find(b => b.id === id);
    if (!existing) {
      showToast('error', 'ไม่พบรายการจองนี้');
      return { success: false };
    }

    const roomId = input.roomId || existing.roomId;
    const targetRoom = getRoom(roomId);
    if (!targetRoom) {
      showToast('error', 'ไม่พบข้อมูลห้องประชุม');
      return { success: false };
    }

    const fullInput: BookingFormInput = {
      roomId,
      title: input.title !== undefined ? input.title : existing.title,
      date: input.date || existing.date,
      startTime: input.startTime || existing.startTime,
      endTime: input.endTime || existing.endTime,
      attendees: input.attendees !== undefined ? input.attendees : existing.attendees,
      note: input.note !== undefined ? input.note : existing.note
    };

    const errors = validateBookingInput(fullInput, targetRoom.capacity, id);
    if (Object.keys(errors).length > 0) {
      showToast('error', Object.values(errors)[0] || 'ข้อมูลการจองไม่ถูกต้อง');
      return { success: false, errors };
    }

    setData(prev => ({
      ...prev,
      bookings: prev.bookings.map(b => b.id === id ? {
        ...b,
        ...fullInput,
        attendees: Number(fullInput.attendees)
      } : b)
    }));

    showToast('success', 'แก้ไขข้อมูลการจองสำเร็จแล้ว');
    return { success: true };
  }, [data.bookings, getRoom, validateBookingInput, showToast]);

  const cancelBooking = useCallback((id: string, reason?: string): boolean => {
    const booking = data.bookings.find(b => b.id === id);
    if (!booking) {
      showToast('error', 'ไม่พบการจองที่ต้องการยกเลิก');
      return false;
    }

    const room = getRoom(booking.roomId);
    const roomName = room ? room.name : 'ห้องประชุม';

    const cancelNotification: Notification = {
      id: 'n' + Date.now(),
      userId: data.currentUser.id,
      type: 'cancelled',
      message: `การจอง '${roomName}' วันที่ ${booking.date} ถูกยกเลิกแล้ว${reason ? ` (${reason})` : ''}`,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkToBookingId: booking.id
    };

    setData(prev => ({
      ...prev,
      bookings: prev.bookings.map(b => b.id === id ? {
        ...b,
        status: 'cancelled',
        note: reason ? `${b.note ? b.note + ' | ' : ''}เหตุผลการยกเลิก: ${reason}` : b.note
      } : b),
      notifications: [cancelNotification, ...prev.notifications]
    }));

    showToast('info', 'ยกเลิกการจองเรียบร้อยแล้ว');
    return true;
  }, [data.bookings, data.currentUser.id, getRoom, showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => n.id === id ? { ...n, isRead: true } : n)
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setData(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => ({ ...n, isRead: true }))
    }));
    showToast('success', 'ทำเครื่องหมายว่าอ่านแล้วทั้งหมด');
  }, [showToast]);

  const deleteNotification = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      notifications: prev.notifications.filter(n => n.id !== id)
    }));
  }, []);

  const updateCurrentUser = useCallback((updates: Partial<User>) => {
    setData(prev => ({
      ...prev,
      currentUser: {
        ...prev.currentUser,
        ...updates
      }
    }));
    showToast('success', 'บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว');
  }, [showToast]);

  const addRoom = useCallback((room: Omit<Room, 'id'>): Room => {
    const newId = 'r' + String(Date.now()).slice(-4);
    const newRoom: Room = {
      ...room,
      id: newId,
      imageUrl: `/rooms/${newId}.jpg`
    };

    setData(prev => ({
      ...prev,
      rooms: [...prev.rooms, newRoom]
    }));
    showToast('success', `เพิ่ม ${newRoom.name} สำเร็จ`);
    return newRoom;
  }, [showToast]);

  const updateRoom = useCallback((id: string, updates: Partial<Room>) => {
    setData(prev => ({
      ...prev,
      rooms: prev.rooms.map(r => r.id === id ? { ...r, ...updates } : r)
    }));
    showToast('success', 'อัปเดตข้อมูลห้องประชุมสำเร็จ');
  }, [showToast]);

  const deleteRoom = useCallback((id: string) => {
    const room = getRoom(id);
    setData(prev => ({
      ...prev,
      rooms: prev.rooms.filter(r => r.id !== id)
    }));
    showToast('info', `ลบห้อง ${room?.name || ''} เรียบร้อยแล้ว`);
  }, [getRoom, showToast]);

  const unreadNotificationCount = data.notifications.filter(n => !n.isRead).length;

  return (
    <MockDataContext.Provider
      value={{
        currentUser: data.currentUser,
        isAuthenticated,
        rooms: data.rooms,
        bookings: data.bookings,
        notifications: data.notifications,
        unreadNotificationCount,
        theme,
        toasts,
        isLoading,
        setSimulatedLoading: setIsLoading,
        login,
        logout,
        addBooking,
        updateBooking,
        cancelBooking,
        validateBookingInput,
        getRoom,
        getBookingsForRoom,
        getConflictingBooking,
        isRoomAvailable,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        updateCurrentUser,
        toggleTheme,
        setRole,
        addRoom,
        updateRoom,
        deleteRoom,
        showToast,
        dismissToast
      }}
    >
      {children}
    </MockDataContext.Provider>
  );
};

export const useMockData = () => {
  const context = useContext(MockDataContext);
  if (!context) {
    throw new Error('useMockData must be used within a MockDataProvider');
  }
  return context;
};
