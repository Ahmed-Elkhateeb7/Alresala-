import React, { useState } from 'react';
import { StoryItem } from '../types';
import { parseYouTubeUrl } from '../utils/youtube';
import { X, Plus, Sparkles, AlertCircle, CheckCircle2, Film, Video } from 'lucide-react';

interface AddStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newStory: StoryItem) => void;
  existingCategories: string[];
}

export const AddStoryModal: React.FC<AddStoryModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  existingCategories,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('سير الأنبياء');
  const [customCategory, setCustomCategory] = useState('');
  const [icon, setIcon] = useState('book-open');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const parsed = parseYouTubeUrl(url);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('يرجى إدخال عنوان المقطع أو القصة');
      return;
    }
    if (!url.trim()) {
      setError('يرجى إدخال رابط يوتيوب صالح');
      return;
    }
    if (parsed.type === 'invalid') {
      setError('الرابط غير متوافق. يرجى إدخال رابط يوتيوب (فيديو أو قائمة تشغيل)');
      return;
    }

    const finalCategory = category === 'new' ? customCategory.trim() || 'عام' : category;

    const newStory: StoryItem = {
      id: Date.now().toString(),
      title: title.trim(),
      category: finalCategory,
      icon,
      url: url.trim(),
      description: description.trim() || undefined,
      isFavorite: false,
    };

    onAdd(newStory);
    // Reset form
    setTitle('');
    setUrl('');
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#FDFBF7] border border-[#D4AF37] rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl overflow-hidden relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#EADFC7]">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#0F2C59] text-[#D4AF37]">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0F2C59] font-arabic-calligraphy">
                إضافة محتوى جديد
              </h2>
              <p className="text-xs text-[#0F2C59]/70">
                إضافة فيديو أو قائمة تشغيل يوتيوب إلى التطبيق
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#0F2C59]/50 hover:text-[#0F2C59] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-[#0F2C59] mb-1">
              عنوان القصة أو المقطع *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="مثال: قصة سيدنا إبراهيم عليه السلام"
              className="w-full bg-white border border-[#EADFC7] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#0F2C59] outline-hidden"
            />
          </div>

          {/* URL with smart detection */}
          <div>
            <label className="block text-xs font-bold text-[#0F2C59] mb-1">
              رابط يوتيوب (فيديو أو قائمة تشغيل) *
            </label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError('');
              }}
              placeholder="https://youtu.be/... أو https://youtube.com/playlist?list=..."
              className="w-full bg-white border border-[#EADFC7] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#0F2C59] outline-hidden font-mono text-xs"
              dir="ltr"
            />

            {/* Smart URL preview feedback */}
            {url.trim() && (
              <div className="mt-2 p-2.5 rounded-xl text-xs flex items-center justify-between border bg-[#FAF7F0] border-[#EADFC7]">
                <div className="flex items-center gap-2">
                  {parsed.type === 'playlist' ? (
                    <span className="flex items-center gap-1 text-[#8C6B16] font-bold">
                      <Film className="w-3.5 h-3.5" />
                      تم التعرف على: قائمة تشغيل (Playlist)
                    </span>
                  ) : parsed.type === 'video' ? (
                    <span className="flex items-center gap-1 text-[#0F2C59] font-bold">
                      <Video className="w-3.5 h-3.5 text-[#D4AF37]" />
                      تم التعرف على: فيديو مفرد
                    </span>
                  ) : (
                    <span className="text-amber-700">تأكد من صحة رابط يوتيوب</span>
                  )}
                </div>

                {parsed.type !== 'invalid' && (
                  <span className="text-emerald-700 flex items-center gap-1 font-semibold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    جاهز للتضمين
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Category & Icon */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0F2C59] mb-1">
                القسم / التصنيف
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-[#EADFC7] focus:border-[#D4AF37] rounded-xl px-3 py-2.5 text-sm text-[#0F2C59] outline-hidden cursor-pointer"
              >
                {existingCategories.filter(c => c !== 'الكل' && c !== 'المفضلة').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="new">+ قسم جديد مخصص</option>
              </select>

              {category === 'new' && (
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="اسم القسم الجديد..."
                  className="mt-2 w-full bg-white border border-[#EADFC7] rounded-xl px-3 py-2 text-xs text-[#0F2C59] outline-hidden"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F2C59] mb-1">
                الأيقونة
              </label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full bg-white border border-[#EADFC7] focus:border-[#D4AF37] rounded-xl px-3 py-2.5 text-sm text-[#0F2C59] outline-hidden cursor-pointer"
              >
                <option value="book-open">كتاب / سيرة (book-open)</option>
                <option value="play-circle">مشغل / قائمة (play-circle)</option>
                <option value="star">نجمة / تعليم (star)</option>
                <option value="sparkles">بريق / عبر (sparkles)</option>
                <option value="scroll">مخطوطة / وثيقة (scroll)</option>
                <option value="heart">قلب / موعظة (heart)</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-[#0F2C59] mb-1">
              وصف مختصر (اختياري)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="نبذة عن محتوى المقطع والفوائد المستخلصة منه..."
              className="w-full bg-white border border-[#EADFC7] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 rounded-xl px-3.5 py-2 text-xs text-[#0F2C59] outline-hidden resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#EADFC7]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#EADFC7] text-[#0F2C59] text-xs font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0F2C59] text-[#D4AF37] hover:bg-[#184282] text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة وحفظ</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
