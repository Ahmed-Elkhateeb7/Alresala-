import React, { useState, useEffect } from 'react';
import { StoryItem } from '../types';
import { parseYouTubeUrl } from '../utils/youtube';
import { PRELOADED_PLAYLIST_EPISODES, PlaylistEpisode } from '../data/playlistEpisodes';
import { ArrowRight, Share2, Heart, Check, Film, BookOpen, ExternalLink, Sparkles, Layers, PlayCircle, Loader2, Trash2 } from 'lucide-react';

interface InAppPlayerProps {
  story: StoryItem;
  allStories: StoryItem[];
  isAdminUnlocked?: boolean;
  onBack: () => void;
  onSelectStory: (story: StoryItem) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteStory?: (story: StoryItem) => void;
}

export const InAppPlayer: React.FC<InAppPlayerProps> = ({
  story,
  allStories,
  isAdminUnlocked = false,
  onBack,
  onSelectStory,
  onToggleFavorite,
  onDeleteStory,
}) => {
  const [copied, setCopied] = useState(false);
  const parsed = parseYouTubeUrl(story.url);
  const isPlaylist = parsed.type === 'playlist';

  // Initialize with preloaded episodes if available for instant display (0ms latency)
  const initialEpisodes: PlaylistEpisode[] = (isPlaylist && parsed.id && PRELOADED_PLAYLIST_EPISODES[parsed.id]) 
    ? PRELOADED_PLAYLIST_EPISODES[parsed.id] 
    : [];

  const [playlistEpisodes, setPlaylistEpisodes] = useState<PlaylistEpisode[]>(initialEpisodes);
  const [loadingEpisodes, setLoadingEpisodes] = useState<boolean>(isPlaylist && parsed.id ? initialEpisodes.length === 0 : false);
  const [activeEpisodeId, setActiveEpisodeId] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    if (isPlaylist && parsed.id) {
      const playlistId = parsed.id;
      
      // Check preloaded first for instant loading
      if (PRELOADED_PLAYLIST_EPISODES[playlistId] && PRELOADED_PLAYLIST_EPISODES[playlistId].length > 0) {
        setPlaylistEpisodes(PRELOADED_PLAYLIST_EPISODES[playlistId]);
        setLoadingEpisodes(false);
        setFetchError(false);
        return;
      }

      setLoadingEpisodes(true);
      setFetchError(false);

      // Fetch from local server API with a 4s timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      fetch(`/api/playlist/${playlistId}`, { signal: controller.signal })
        .then(res => {
          if (!res.ok) throw new Error('API Error');
          return res.json();
        })
        .then(data => {
          if (data && data.episodes && data.episodes.length > 0) {
            setPlaylistEpisodes(data.episodes);
          } else {
            throw new Error('No episodes returned');
          }
        })
        .catch(err => {
          console.log('Error fetching playlist:', err);
          // Fallback to Lemnos public proxy
          fetch(`https://yt.lemnoslife.com/noKey/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=50`)
            .then(res => res.ok ? res.json() : null)
            .then(data => {
              if (data && data.items && data.items.length > 0) {
                const eps = data.items.map((item: any) => ({
                  id: item.snippet.resourceId.videoId,
                  title: item.snippet.title,
                  thumbnail: item.snippet.thumbnails?.high?.url || `https://img.youtube.com/vi/${item.snippet.resourceId.videoId}/hqdefault.jpg`
                })).filter((ep: any) => !ep.title.includes('Private video') && !ep.title.includes('Deleted video'));
                setPlaylistEpisodes(eps);
              } else {
                setFetchError(true);
              }
            })
            .catch(() => setFetchError(true));
        })
        .finally(() => {
          clearTimeout(timeoutId);
          setLoadingEpisodes(false);
        });
    }
  }, [parsed.id, isPlaylist]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(story.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const relatedStories = allStories
    .filter((s) => s.id !== story.id)
    .slice(0, 4);

  const currentEmbedUrl = activeEpisodeId 
    ? `https://www.youtube-nocookie.com/embed/${activeEpisodeId}?autoplay=1&rel=0`
    : parsed.embedUrl;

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

            {isAdminUnlocked && (
              <button
                onClick={() => onDeleteStory?.(story)}
                className="p-2 rounded-xl bg-red-900/60 hover:bg-red-800 border border-red-500/50 text-red-200 hover:text-white transition-colors cursor-pointer"
                title="حذف العنصر (صلاحيات المسؤول)"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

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
          {currentEmbedUrl ? (
            <iframe
              src={currentEmbedUrl}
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

        {/* Playlist Episodes List */}
        {isPlaylist && (playlistEpisodes.length > 0 || loadingEpisodes || fetchError) && (
          <div className="bg-[#0D2447] border border-[#1C4177] rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-[#D4AF37] font-arabic-calligraphy flex items-center gap-2">
              <Layers className="w-5 h-5" />
              حلقات القائمة {playlistEpisodes.length > 0 ? `(${playlistEpisodes.length})` : ''}
            </h3>
            
            {loadingEpisodes ? (
              <div className="flex flex-col items-center justify-center py-10 text-[#0F2C59]/60">
                <Loader2 className="w-8 h-8 text-[#D4AF37] animate-spin mb-2" />
                <p className="text-sm text-gray-400">جاري جلب الحلقات...</p>
              </div>
            ) : fetchError || playlistEpisodes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
                <p className="text-sm text-gray-400">
                  لم نتمكن من جلب قائمة الحلقات مباشرة في الوقت الحالي.
                </p>
                <p className="text-xs text-[#D4AF37]">
                  يمكنك استخدام زر القائمة (≡) الموجود داخل شاشة الفيديو للتبديل بين الحلقات.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                {playlistEpisodes.map((ep, idx) => {
                  const isActive = activeEpisodeId === ep.id || (!activeEpisodeId && idx === 0);
                  return (
                    <button
                      key={ep.id}
                      onClick={() => setActiveEpisodeId(ep.id)}
                      className={`flex items-center gap-3 p-2 rounded-xl transition-all w-full text-right group ${
                        isActive
                          ? 'bg-[#1C4177] border border-[#D4AF37] shadow-md'
                          : 'hover:bg-[#122F5A] border border-transparent'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img 
                          src={ep.thumbnail} 
                          alt={ep.title} 
                          referrerPolicy="no-referrer"
                          className="w-24 h-16 sm:w-28 sm:h-20 object-cover rounded-lg shadow-sm"
                          onError={(e) => {
                            // Fallback image if thumbnail fails
                            (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${ep.id}/hqdefault.jpg`;
                          }}
                        />
                        <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity rounded-lg ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                          <PlayCircle className={`w-8 h-8 ${isActive ? 'text-[#D4AF37]' : 'text-white'}`} />
                        </div>
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className={`text-sm sm:text-base font-semibold line-clamp-2 leading-tight ${isActive ? 'text-[#D4AF37]' : 'text-white'}`}>
                          {ep.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Removed the old redundant alert banner since the playlist UI handles it now */}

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
