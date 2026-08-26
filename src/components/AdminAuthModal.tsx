import React, { useState } from 'react';
import { X, Lock, KeyRound, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === '2005') {
      setError('');
      setPin('');
      onSuccess();
      onClose();
    } else {
      setError('كود المسؤول غير صحيح، يرجى المحاولة مرة أخرى.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#FDFBF7] border-2 border-[#D4AF37] rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl overflow-hidden relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#EADFC7]">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-[#0F2C59] text-[#D4AF37] shadow-sm">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0F2C59] font-arabic-calligraphy">
                لوحة تحكم المسؤول
              </h3>
              <p className="text-xs text-[#0F2C59]/70">
                أدخل كود الأدمن السري لفتح الصلاحيات
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setError('');
              setPin('');
              onClose();
            }}
            className="p-1 rounded-full text-[#0F2C59]/40 hover:text-[#0F2C59] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PIN Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0F2C59] mb-1.5 text-center">
              رمز الدخول السري (PIN)
            </label>
            <div className="relative">
              <input
                type="password"
                maxLength={8}
                autoFocus
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError('');
                }}
                placeholder="••••"
                className="w-full text-center tracking-widest text-lg font-mono font-bold bg-white border-2 border-[#EADFC7] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 rounded-2xl py-3 text-[#0F2C59] outline-hidden shadow-xs"
              />
              <KeyRound className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
            </div>
            <p className="text-[11px] text-[#0F2C59]/60 text-center mt-1.5">
              يتيح لك تعديل البيانات الاحتياطية وإضافة المحتوى وتصدير الكود.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#EADFC7]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#EADFC7] text-[#0F2C59] text-xs font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#0F2C59] text-[#D4AF37] hover:bg-[#184282] text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>تأكيد الرمز</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
