import React from 'react';
import { StoryItem } from '../types';
import { parseYouTubeUrl } from '../utils/youtube';
import { Play, BookOpen, Star, Film, Sparkles, Scroll, Heart, Trash2 } from 'lucide-react';

interface StoryCardProps {
  story: StoryItem;
  isAdminUnlocked?: boolean;
  onSelect: (story: StoryItem) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onDelete?: (story: StoryItem, e: React.MouseEvent) => void;
}

export const StoryCard: React.FC<StoryCardProps> = ({
  story,
  isAdminUnlocked = false,
  onSelect,
  onToggleFavorite,
  onDelete,
}) => {
  const parsed = parseYouTubeUrl(story.url);
  const isPlaylist = parsed.type === 'playlist';

  // Helper icon renderer
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'book-open':
        return <BookOpen className="w-5 h-5 text-[#D4AF37]" />;
      case 'play-circle':
        return <Film className="w-5 h-5 text-[#D4AF37]" />;
      case 'star':
        return <Star className="w-5 h-5 text-[#D4AF37]" />;
      case 'sparkles':
        return <Sparkles className="w-5 h-5 text-[#D4AF37]" />;
      case 'scroll':
        return <Scroll className="w-5 h-5 text-[#D4AF37]" />;
      case 'heart':
        return <Heart className="w-5 h-5 text-[#D4AF37]" />;
      default:
        return <BookOpen className="w-5 h-5 text-[#D4AF37]" />;
    }
  };

  return (
    <div
      onClick={() => onSelect(story)}
      className="group relative bg-white border border-[#EADFC7] hover:border-[#D4AF37] rounded-2xl p-4 transition-all duration-200 hover:shadow-md hover:shadow-[#D4AF37]/10 cursor-pointer overflow-hidden flex flex-col justify-between"
    >
      {/* Decorative Golden Corner Accent */}
      <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-[#D4AF37]/20 to-transparent rounded-bl-2xl pointer-events-none" />

      <div>
        {/* Top bar: Category + Action buttons */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FAF5E8] text-[#8C6B16] border border-[#EADFC7]">
              {renderIcon(story.icon)}
              <span className="mr-1">{story.category}</span>
            </span>

            {isPlaylist ? (
              <span className="text-[10px] font-bold bg-[#0F2C59] text-[#D4AF37] px-2 py-0.5 rounded-md flex items-center gap-1">
                <Film className="w-3 h-3" />
                قائمة تشغيل
              </span>
            ) : (
              <span className="text-[10px] font-semibold bg-[#0F2C59]/10 text-[#0F2C59] px-2 py-0.5 rounded-md">
                فيديو
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Delete button (only for Admin) */}
            {isAdminUnlocked && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(story, e);
                }}
                title="حذف العنصر (صلاحيات المسؤول)"
                className="p-1.5 rounded-full text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={(e) => onToggleFavorite(story.id, e)}
              title={story.isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
              className="p-1.5 rounded-full text-[#0F2C59]/40 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 transition-transform active:scale-125 ${
                  story.isFavorite ? 'fill-red-500 text-red-500' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-[#0F2C59] group-hover:text-[#8C6B16] transition-colors leading-snug mb-2 font-arabic-calligraphy">
          {story.title}
        </h3>

        {/* Description */}
        {story.description && (
          <p className="text-xs text-[#0F2C59]/70 line-clamp-2 leading-relaxed mb-4">
            {story.description}
          </p>
        )}
      </div>

      {/* Card Footer: Play Action Button */}
      <div className="pt-3 border-t border-[#F0EAE1] flex items-center justify-between text-xs text-[#0F2C59]/70">
        <span className="text-[11px] text-[#8C6B16] font-medium flex items-center gap-1">
          <span>انقر للمشاهدة بالمشغل الذكي</span>
        </span>

        <div className="w-8 h-8 rounded-full bg-[#0F2C59] group-hover:bg-[#D4AF37] text-white group-hover:text-[#0F2C59] flex items-center justify-center transition-all shadow-xs group-hover:scale-105">
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
        </div>
      </div>
    </div>
  );
};
