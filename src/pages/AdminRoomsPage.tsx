import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Plus,
  Edit3,
  Trash2,
  AlertTriangle,
  Layers,
  Users,
  Tv,
  Sparkles,
  X,
  CheckCircle2,
  Wrench,
  DoorClosed
} from 'lucide-react';
import { useMockData } from '../hooks/useMockData';
import { Room, RoomStatus } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { RoomAvatar } from '../components/common/RoomAvatar';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

export const AdminRoomsPage: React.FC = () => {
  const { rooms, addRoom, updateRoom, deleteRoom, currentUser } = useMockData();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (isAddModalOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsAddModalOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isAddModalOpen]);

  // Form State for Add / Edit
  const [name, setName] = useState('');
  const [floor, setFloor] = useState(3);
  const [capacity, setCapacity] = useState(8);
  const [status, setStatus] = useState<RoomStatus>('available');
  const [description, setDescription] = useState('');
  const [selectedEquipments, setSelectedEquipments] = useState<string[]>([]);
  const [color, setColor] = useState('#3B82F6');

  const allEquipments = [
    'Projector',
    'Whiteboard',
    'Video Conference',
    'Sound System',
    'Wi-Fi',
    'Coffee Station',
    'Smart TV',
    'Stage Mic'
  ];

  const handleOpenAdd = () => {
    setName('');
    setFloor(3);
    setCapacity(8);
    setStatus('available');
    setDescription('');
    setSelectedEquipments(['Projector', 'Whiteboard', 'Wi-Fi']);
    setColor('#10B981');
    setEditingRoom(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (room: Room) => {
    setEditingRoom(room);
    setName(room.name);
    setFloor(room.floor);
    setCapacity(room.capacity);
    setStatus(room.status);
    setDescription(room.description || '');
    setSelectedEquipments(room.equipment);
    setColor(room.color || '#3B82F6');
    setIsAddModalOpen(true);
  };

  const handleToggleMaintenance = (room: Room) => {
    const nextStatus: RoomStatus = room.status === 'maintenance' ? 'available' : 'maintenance';
    updateRoom(room.id, { status: nextStatus });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingRoom) {
      updateRoom(editingRoom.id, {
        name: name.trim(),
        floor: Number(floor),
        capacity: Number(capacity),
        status,
        description: description.trim(),
        equipment: selectedEquipments,
        color
      });
    } else {
      addRoom({
        name: name.trim(),
        floor: Number(floor),
        capacity: Number(capacity),
        status,
        description: description.trim(),
        equipment: selectedEquipments,
        imageUrl: `/rooms/${Date.now()}.jpg`,
        color
      });
    }
    setIsAddModalOpen(false);
  };

  const handleToggleEquipment = (eq: string) => {
    setSelectedEquipments(prev =>
      prev.includes(eq) ? prev.filter(e => e !== eq) : [...prev, eq]
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Admin Header Bar */}
      <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-semibold border border-amber-200 dark:border-amber-800">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Facility Management</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            จัดการข้อมูลห้องประชุม
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            เพิ่มห้องใหม่ แก้ไขความจุ ปรับปรุงอุปกรณ์ และกำหนดสถานะการเปิดใช้งาน
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มห้องประชุมใหม่</span>
        </button>
      </div>

      {/* Rooms Table List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">ห้องประชุม</th>
                <th className="py-3.5 px-4">ชั้น</th>
                <th className="py-3.5 px-4">ความจุ</th>
                <th className="py-3.5 px-4">อุปกรณ์</th>
                <th className="py-3.5 px-4">สถานะ</th>
                <th className="py-3.5 px-4 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rooms.map(room => (
                <tr key={room.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  {/* Name & Avatar */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <RoomAvatar name={room.name} floor={room.floor} color={room.color} size="md" />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-slate-100 block">
                          {room.name}
                        </span>
                        <span className="text-xs text-slate-400 line-clamp-1 max-w-xs">
                          {room.description || 'ไม่มีรายละเอียด'}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Floor */}
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                    ชั้น {room.floor}
                  </td>

                  {/* Capacity */}
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {room.capacity} คน
                  </td>

                  {/* Equipment */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {room.equipment.slice(0, 3).map((eq, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px]"
                        >
                          {eq}
                        </span>
                      ))}
                      {room.equipment.length > 3 && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400 text-[11px]">
                          +{room.equipment.length - 3}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    <StatusBadge status={room.status} size="sm" />
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleToggleMaintenance(room)}
                        className={`p-1.5 rounded-lg text-xs font-medium transition-colors ${
                          room.status === 'maintenance'
                            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                            : 'text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title={room.status === 'maintenance' ? 'เปิดให้จอง' : 'ตั้งเป็นปิดปรับปรุง'}
                      >
                        <Wrench className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleOpenEdit(room)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="แก้ไขข้อมูลห้อง"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          setRoomToDelete(room);
                          setIsDeleteDialogOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="ลบห้อง"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Room Modal */}
      {isAddModalOpen && (
        <div
          onClick={() => setIsAddModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editingRoom ? 'แก้ไขข้อมูลห้องประชุม' : 'เพิ่มห้องประชุมใหม่'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  ชื่อห้องประชุม *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="เช่น ห้องอัญมณี (Garnet)"
                  className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    ตำแหน่งชั้น *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={floor}
                    onChange={e => setFloor(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    ความจุผู้เข้าร่วม (คน) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    required
                    value={capacity}
                    onChange={e => setCapacity(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    สถานะเริ่มต้น
                  </label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as RoomStatus)}
                    className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden"
                  >
                    <option value="available">ว่างพร้อมใช้ (Available)</option>
                    <option value="occupied">กำลังใช้งาน (Occupied)</option>
                    <option value="maintenance">ปิดปรับปรุง (Maintenance)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    โทนสีประจำห้อง
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={color}
                      onChange={e => setColor(e.target.value)}
                      className="w-10 h-9 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer bg-white"
                    />
                    <span className="text-xs font-mono text-slate-500">{color}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  อุปกรณ์และสิ่งอำนวยความสะดวก
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {allEquipments.map(eq => {
                    const isChecked = selectedEquipments.includes(eq);
                    return (
                      <button
                        key={eq}
                        type="button"
                        onClick={() => handleToggleEquipment(eq)}
                        className={`p-2 rounded-lg text-xs font-medium text-left border transition-all ${
                          isChecked
                            ? 'bg-blue-50 dark:bg-blue-950 border-blue-500 text-blue-700 dark:text-blue-300'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {isChecked ? '✓ ' : '+ '}
                        {eq}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  คำอธิบายห้อง
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับห้องประชุมนี้..."
                  className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-hidden"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
                >
                  {editingRoom ? 'บันทึกการแก้ไข' : 'สร้างห้องใหม่'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Room Confirm Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="ยืนยันการลบห้องประชุม"
        message={`คุณแน่ใจหรือไม่ว่าต้องการลบ '${roomToDelete?.name}' ออกจากระบบ? การลบนี้จะมีผลทันที`}
        confirmText="ลบห้องนี้"
        cancelText="ยกเลิก"
        variant="danger"
        onConfirm={() => {
          if (roomToDelete) {
            deleteRoom(roomToDelete.id);
            setIsDeleteDialogOpen(false);
            setRoomToDelete(null);
          }
        }}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setRoomToDelete(null);
        }}
      />
    </div>
  );
};
