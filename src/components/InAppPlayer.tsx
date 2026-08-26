import React, { useState } from 'react';
import { StoryItem } from '../types';
import { parseYouTubeUrl } from '../utils/youtube';
import { ArrowRight, Share2, Heart, Check, Film, BookOpen, ExternalLink, Sparkles, Layers } from 'lucide-react';

interface InAppPlayerProps {
  story: StoryItem;
  allStories: StoryItem[];
  onBack: () => void;
  onSelectStory: (story: StoryItem) => void;
  onToggleFavorite: (id: string) => void;
}

export const InAppPlayer: React.FC<InAppPlayerProps> = ({
  story,
  allStories,
  onBack,
  onSelectStory,
  onToggleFavorite,
}) => {
  const [copied, setCopied] = useState(false);
  const parsed = parseYouTubeUrl(story.url);
  const isPlaylist = parsed.type === 'playlist';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(story.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const relatedStories = allStories
    .filter((s) => s.id !== story.id)
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-[#0A1A33] text-white flex flex-col">
      {/* Top Bar / Navigation */}
      <div className="bg-[#0B1E3D] border-b border-[#1A3866] px-4 py-3 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          
          <button
            onClick={onBack}
            className="flex items-center gap-2 bg-[#0F2C59] hover:bg-[#184282] border border-[#D4AF37]/40 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
            <span>العودة للقائمة الرئيسية</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-lg bg-[#D4AF37] text-[#0F2C59] font-bold">
              {isPlaylist ? 'قائمة تشغيل ذكية' : 'فيديو مفرد'}
            </span>

            <button
              onClick={() => onToggleFavorite(story.id)}
              className="p-2 rounded-xl bg-[#0F2C59] hover:bg-[#184282] border border-[#1A3866] text-white transition-colors cursor-pointer"
              title="المفضلة"
            >
              <Heart
                className={`w-4 h-4 ${
                  story.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-300'
                }`}
              />
            </button>

            <button
              onClick={handleCopyLink}
              className="p-2 rounded-xl bg-[#0F2C59] hover:bg-[#184282] border border-[#1A3866] text-white transition-colors cursor-pointer"
              title="نسخ الرابط"
            >
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Share2 className="w-4 h-4 text-[#D4AF37]" />}
            </button>
          </div>

        </div>
      </div>

      {/* Main Player Screen Content */}
      <div className="max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6 flex-1">
        
        {/* Video / Playlist Viewport */}
        <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border-2 border-[#D4AF37]/30">
          {parsed.embedUrl ? (
            <iframe
              src={parsed.embedUrl}
              title={story.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
              <Film className="w-12 h-12 text-[#D4AF37] mb-2 opacity-60" />
              <p className="text-sm">تعذر تشغيل الرابط بشكل مباشر</p>
              <a
                href={story.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#D4AF37] underline"
              >
                <span>فتح على يوتيوب مباشرة</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Playlist Navigation Alert Banner (خاص بقوائم التشغيل مثل قصص الأنبياء في القرآن) */}
        {isPlaylist && (
          <div className="bg-gradient-to-r from-[#D4AF37]/25 via-[#1C4177] to-[#0D2447] border-2 border-[#D4AF37] rounded-2xl p-4 shadow-xl flex items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#D4AF37] text-[#0F2C59] flex items-center justify-center font-bold shrink-0 shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white font-arabic-calligraphy">
                  تنبيه هام لقائمة التشغيل:
                </p>
                <p className="text-xs text-[#F3E9CE] font-semibold mt-0.5">
                  للانتقال للفيديو التالي، اضغط زر الانتقال في اليمين
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex text-[11px] bg-[#D4AF37] text-[#0F2C59] font-bold px-3 py-1.5 rounded-xl shadow-xs whitespace-nowrap">
              قائمة تشغيل متتالية
            </span>
          </div>
        )}

        {/* Current Story Metadata */}
        <div className="bg-[#0D2447] border border-[#1C4177] rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#D4AF37] bg-[#D4AF37]/10 px-3 py-1 rounded-md border border-[#D4AF37]/20 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              {story.category}
            </span>
            <span className="text-xs text-gray-400 font-mono" dir="ltr">
              ID: {parsed.id || story.id}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white font-arabic-calligraphy leading-snug">
            {story.title}
          </h2>

          {story.description && (
            <p className="text-sm text-gray-300 leading-relaxed pt-2 border-t border-[#1C4177]">
              {story.description}
            </p>
          )}

          {isPlaylist && (
            <div className="mt-3 p-3 bg-[#0A1A33] rounded-xl border border-[#D4AF37]/30 text-xs text-[#EADFC7] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>
                هذه قائمة تشغيل متعددة المقاطع تم تجهيزها برابط <code>nocookie</code> لتجنب مشكلة (153) والتشغيل المتسلسل.
              </span>
            </div>
          )}
        </div>

        {/* Related / Next Stories */}
        {relatedStories.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#D4AF37] flex items-center gap-2 font-arabic-calligraphy">
                <Layers className="w-4 h-4" />
                <span>محتوى مقترح للمتابعة</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedStories.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectStory(item)}
                  className="bg-[#0D2447] hover:bg-[#122F5A] border border-[#1C4177] hover:border-[#D4AF37] rounded-xl p-3 text-right flex items-center justify-between gap-3 transition-all cursor-pointer group"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#D4AF37] font-medium mb-1 truncate">
                      {item.category}
                    </p>
                    <p className="text-sm font-bold text-white group-hover:text-[#D4AF37] transition-colors truncate">
                      {item.title}
                    </p>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-[#0F2C59] group-hover:bg-[#D4AF37] group-hover:text-[#0F2C59] flex items-center justify-center shrink-0 transition-colors">
                    <ArrowRight className="w-3.5 h-3.5 transform -rotate-180" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
