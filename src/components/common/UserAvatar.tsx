import React from 'react';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  role?: string;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  size = 'md',
  role,
  className = ''
}) => {
  // Extract ONLY the first consonant/letter of the FIRST NAME (no last name, skip leading Thai vowels like เ, แ, โ, ใ, ไ)
  const getFirstConsonantInitial = (fullName: string): string => {
    if (!fullName || !fullName.trim()) return 'U';
    
    // 1. Take only the first word/first name (ignore last name)
    const firstName = fullName.trim().split(/\s+/)[0];
    
    // 2. Match first Thai consonant (ก-ฮ: \u0E01-\u0E2E) or Latin letter/number (a-zA-Z0-9)
    const match = firstName.match(/[\u0E01-\u0E2Ea-zA-Z0-9]/);
    if (match) {
      return match[0].toUpperCase();
    }
    
    // Fallback: first character in uppercase
    return firstName.charAt(0).toUpperCase();
  };

  const initials = getFirstConsonantInitial(name);

  const sizeClasses = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-11 h-11 text-base'
  };

  const isAdmin = role === 'admin';

  return (
    <div
      className={`relative inline-flex items-center justify-center font-semibold rounded-full select-none shrink-0 ${
        isAdmin 
          ? 'bg-gradient-to-tr from-amber-500 to-rose-500 text-white shadow-xs' 
          : 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-xs'
      } ${sizeClasses[size]} ${className}`}
      title={name}
    >
      <span>{initials}</span>
      {isAdmin && (
        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-amber-400 border-2 border-white dark:border-slate-900 rounded-full" title="Admin" />
      )}
    </div>
  );
};
