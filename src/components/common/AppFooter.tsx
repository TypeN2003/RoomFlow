import React from 'react';
import { ExternalLink, BookOpen } from 'lucide-react';

interface AppFooterProps {
  className?: string;
}

export const AppFooter: React.FC<AppFooterProps> = ({ className = '' }) => {
  return (
    <footer
      className={`w-full py-4 px-4 border-t border-slate-200/80 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xs transition-colors ${className}`}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 leading-relaxed">
        <span className="flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
          <span>
            โปรเจกต์นี้เป็นงานศึกษา (Academic Prototype) ออกแบบโดยอ้างอิงแนวคิดจาก ระบบจองห้องประชุมเชิงพาณิชย์ของ
          </span>
        </span>
        <a
          href="https://www.exzysmartoffice.com/products/smart-office/meeting-room-booking/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold inline-flex items-center gap-1 hover:underline transition-colors ml-0.5"
          title="Exzy Smart Office Meeting Room Booking"
        >
          <span>Exzy Smart Office</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </footer>
  );
};
