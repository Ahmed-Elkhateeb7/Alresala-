import React from 'react';
import { StoryItem } from '../types';
import { Trash2, AlertTriangle, X } from 'lucide-react';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  story: StoryItem | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  story,
  onClose,
  onConfirm,
}) => {
  if (!isOpen || !story) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#FDFBF7] border-2 border-red-300 rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl overflow-hidden relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#EADFC7]">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-red-100 text-red-600 shadow-xs">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0F2C59] font-arabic-calligraphy">
                تأكيد حذف العنصر
              </h3>
              <p className="text-xs text-[#0F2C59]/70">
                صلاحيات المسؤول (الأدمن)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#0F2C59]/40 hover:text-[#0F2C59] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 space-y-3">
          <div className="bg-red-50 border border-red-200/80 rounded-2xl p-3.5 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="text-xs text-red-900 leading-relaxed">
              <span>هل أنت متأكد من رغبتك في حذف:</span>
              <p className="font-bold text-sm text-[#0F2C59] mt-1 font-arabic-calligraphy">
                « {story.title} »
              </p>
              <span className="text-red-700/80 block mt-1">
                سيتم إزالة هذا العنصر من الموقع وقائمة العرض.
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>نعم، حذف نهائي</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-[#0F2C59] font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer text-center"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
};
