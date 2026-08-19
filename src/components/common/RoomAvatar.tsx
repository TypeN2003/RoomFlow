import React from 'react';
import { DoorClosed, Sparkles } from 'lucide-react';

interface RoomAvatarProps {
  name: string;
  floor?: number;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  className?: string;
}

const COLOR_MAP: Record<string, { bg: string; text: string; gradient: string }> = {
  '#10B981': { bg: 'bg-emerald-100 dark:bg-emerald-950', text: 'text-emerald-700 dark:text-emerald-300', gradient: 'from-emerald-500 to-teal-700' },
  '#3B82F6': { bg: 'bg-blue-100 dark:bg-blue-950', text: 'text-blue-700 dark:text-blue-300', gradient: 'from-blue-500 to-indigo-700' },
  '#F59E0B': { bg: 'bg-amber-100 dark:bg-amber-950', text: 'text-amber-700 dark:text-amber-300', gradient: 'from-amber-500 to-orange-700' },
  '#8B5CF6': { bg: 'bg-purple-100 dark:bg-purple-950', text: 'text-purple-700 dark:text-purple-300', gradient: 'from-purple-500 to-violet-800' },
  '#EF4444': { bg: 'bg-rose-100 dark:bg-rose-950', text: 'text-rose-700 dark:text-rose-300', gradient: 'from-rose-500 to-red-700' },
  '#14B8A6': { bg: 'bg-teal-100 dark:bg-teal-950', text: 'text-teal-700 dark:text-teal-300', gradient: 'from-teal-500 to-cyan-700' },
};

export const RoomAvatar: React.FC<RoomAvatarProps> = ({
  name,
  floor,
  color = '#3B82F6',
  size = 'md',
  className = ''
}) => {
  // Extract ONLY the first consonant/letter (strip "ห้อง" prefix, skip leading vowels like เ, แ, โ, ใ, ไ, and vowels/tone marks)
  const getFirstConsonant = (rawName: string): string => {
    if (!rawName || !rawName.trim()) return 'R';
    // Remove "ห้อง" prefix
    const cleaned = rawName.replace(/^ห้อง\s*/i, '').trim();
    // Match the first Thai consonant (ก-ฮ: \u0E01-\u0E2E) or Latin letter/digit (a-zA-Z0-9)
    const match = cleaned.match(/[\u0E01-\u0E2Ea-zA-Z0-9]/);
    if (match) {
      return match[0].toUpperCase();
    }
    return cleaned.charAt(0).toUpperCase();
  };

  const initials = getFirstConsonant(name);

  const colorConfig = COLOR_MAP[color] || {
    bg: 'bg-indigo-100 dark:bg-indigo-950',
    text: 'text-indigo-700 dark:text-indigo-300',
    gradient: 'from-indigo-500 to-purple-700'
  };

  if (size === 'hero') {
    return (
      <div className={`relative w-full h-44 rounded-xl overflow-hidden bg-gradient-to-br ${colorConfig.gradient} flex flex-col justify-between p-4 shadow-sm text-white select-none ${className}`}>
        {/* Abstract pattern grid */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.2),transparent)] pointer-events-none" />
        <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
        
        <div className="relative z-10 flex items-center justify-between">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white/20 backdrop-blur-md text-white border border-white/20">
            {floor ? `ชั้น ${floor}` : 'Meeting Suite'}
          </span>
          <Sparkles className="w-4 h-4 text-white/80" />
        </div>

        <div className="relative z-10">
          <span className="text-3xl font-bold tracking-tight block text-white drop-shadow-sm">{name}</span>
          <span className="text-xs text-white/80 font-medium">RoomFlow Executive Spaces</span>
        </div>
      </div>
    );
  }

  if (size === 'xl') {
    return (
      <div className={`relative w-full h-32 rounded-lg overflow-hidden bg-gradient-to-tr ${colorConfig.gradient} flex flex-col justify-between p-3.5 shadow-sm text-white select-none ${className}`}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-black/20 text-white backdrop-blur-xs">
            {floor ? `ชั้น ${floor}` : 'Meeting Room'}
          </span>
          <DoorClosed className="w-4 h-4 text-white/80" />
        </div>
        <div>
          <span className="text-lg font-bold block text-white leading-tight">{name}</span>
        </div>
      </div>
    );
  }

  const dimensions = {
    sm: 'w-8 h-8 text-xs rounded-md',
    md: 'w-10 h-10 text-sm rounded-lg',
    lg: 'w-12 h-12 text-base rounded-xl'
  };

  return (
    <div
      className={`inline-flex items-center justify-center font-bold bg-gradient-to-br ${colorConfig.gradient} text-white shadow-xs shrink-0 select-none ${dimensions[size]} ${className}`}
      title={name}
    >
      <span>{initials}</span>
    </div>
  );
};
