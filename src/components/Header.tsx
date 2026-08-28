import React, { useRef } from 'react';
import { Sparkles, Code2, Plus, RefreshCw, BookOpen, Lock, Unlock, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  isAdminUnlocked: boolean;
  onOpenAdminAuth: () => void;
  onLockAdmin: () => void;
  onOpenAddModal: () => void;
  onOpenExpoModal: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  itemCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  isAdminUnlocked,
  onOpenAdminAuth,
  onLockAdmin,
  onOpenAddModal,
  onOpenExpoModal,
  onRefresh,
  isRefreshing,
  itemCount,
}) => {
  const clickCount = useRef(0);
  const clickTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleBookClick = () => {
    if (isAdminUnlocked) return;
    
    clickCount.current += 1;
    
    if (clickTimeout.current) {
      clearTimeout(clickTimeout.current);
    }

    if (clickCount.current >= 3) {
      onOpenAdminAuth();
      clickCount.current = 0;
    } else {
      clickTimeout.current = setTimeout(() => {
        clickCount.current = 0;
      }, 1000);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FDFBF7]/95 backdrop-blur-md border-b border-[#EADFC7] shadow-sm">
      <div className="max-w-4xl mx-auto px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-3">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <button 
              onClick={handleBookClick}
              className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#0F2C59] border-2 border-[#D4AF37] flex items-center justify-center shadow-md shadow-[#0F2C59]/15 cursor-pointer hover:scale-105 transition-transform"
            >
              <BookOpen className="w-6 h-6 text-[#D4AF37]" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F2C59] font-arabic-calligraphy">
                  الرِّسَالَةُ
                </h1>
                <span className="text-[11px] font-bold bg-[#D4AF37]/15 text-[#8C6B16] border border-[#D4AF37]/40 px-2 py-0.5 rounded-full">
                  قصص الأنبياء
                </span>
                {isAdminUnlocked && (
                  <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs">
                    <ShieldCheck className="w-3 h-3" />
                    لوحة المسؤول
                  </span>
                )}
              </div>
              <p className="text-xs text-[#0F2C59]/70 hidden sm:block">
                مكتبة مرئية مباركة لسير الأنبياء والدروس الإيمانية
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Refresh button */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              title="تحديث البيانات (Pull to Refresh)"
              className="p-2 sm:px-3 sm:py-2 rounded-xl text-[#0F2C59] bg-white border border-[#EADFC7] hover:border-[#D4AF37] hover:bg-[#F9F6EE] transition-all flex items-center gap-1.5 shadow-xs disabled:opacity-60 text-xs font-medium cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 text-[#D4AF37] ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">تحديث</span>
            </button>

            {isAdminUnlocked && (
              <>
                {/* Expo Code Viewer Button (Admin) */}
                <button
                  onClick={onOpenExpoModal}
                  title="عرض ونسخ كود Expo App.js"
                  className="p-2 sm:px-3 sm:py-2 rounded-xl bg-[#0F2C59] text-white hover:bg-[#16386d] transition-all flex items-center gap-1.5 shadow-sm text-xs font-semibold border border-[#D4AF37]/50 cursor-pointer animate-in fade-in"
                >
                  <Code2 className="w-4 h-4 text-[#D4AF37]" />
                  <span className="hidden sm:inline">كود Expo (App.js)</span>
                </button>

                {/* Add Story Button (Admin) */}
                <button
                  onClick={onOpenAddModal}
                  title="إضافة قصة أو قائمة تشغيل جديدة"
                  className="p-2 sm:px-3.5 sm:py-2 rounded-xl bg-[#D4AF37] text-[#0F2C59] hover:bg-[#c49f2c] transition-all flex items-center gap-1.5 shadow-sm text-xs font-bold cursor-pointer animate-in fade-in"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span className="hidden sm:inline">إضافة محتوى</span>
                </button>

                {/* Lock Admin Session */}
                <button
                  onClick={onLockAdmin}
                  title="إغلاق وضع المسؤول"
                  className="p-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
                >
                  <Unlock className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
