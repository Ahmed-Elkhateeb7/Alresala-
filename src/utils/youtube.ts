import { ParsedYouTube } from '../types';
import { PRELOADED_PLAYLIST_EPISODES } from '../data/playlistEpisodes';

/**
 * دالة ذكية لمعالجة وتحديد نوع رابط يوتيوب
 * تستخرج معرّف الفيديو أو قائمة التشغيل وتحوله إلى رابط Embed آمن
 * يتجنب الخطأ 153 لقوائم التشغيل
 */
export function parseYouTubeUrl(url: string): ParsedYouTube {
  if (!url || typeof url !== 'string') {
    return {
      type: 'invalid',
      id: '',
      embedUrl: '',
      thumbnailUrl: '',
      rawUrl: url || '',
    };
  }

  const cleanUrl = url.trim();

  // 1. فحص قوائم التشغيل (Playlist) - playlist?list= أو &list=
  // ملاحظة: الأولوية لفحص قائمة التشغيل إذا كان الرابط يحتوي على list=
  const playlistRegex = /[?&]list=([a-zA-Z0-9_-]+)/i;
  const playlistMatch = cleanUrl.match(playlistRegex);

  // إذا كان الرابط مخصصاً لقائمة تشغيل (مثل playlist?list= أو يحتوي على قائمة)
  if (cleanUrl.includes('playlist?list=') || (cleanUrl.includes('youtube.com/playlist') && playlistMatch)) {
    const playlistId = playlistMatch ? playlistMatch[1] : '';
    const realThumbnail = PRELOADED_PLAYLIST_EPISODES[playlistId]?.[0]?.thumbnail;
    return {
      type: 'playlist',
      id: playlistId,
      // استخدام رابط nocookie المخصص لقوائم التشغيل لتجنب خطأ 153
      embedUrl: `https://www.youtube-nocookie.com/embed/?listType=playlist&list=${playlistId}&autoplay=1&rel=0`,
      thumbnailUrl: realThumbnail || 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=600&auto=format&fit=crop&q=80',
      rawUrl: cleanUrl,
    };
  }

  // 2. فحص الفيديو الفردي (Video)
  // يدعم صيغ مختلفة: youtu.be/ID, youtube.com/watch?v=ID, youtube.com/embed/ID, youtube.com/shorts/ID
  let videoId = '';

  const shortUrlMatch = cleanUrl.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/i);
  const watchUrlMatch = cleanUrl.match(/[?&]v=([a-zA-Z0-9_-]{11})/i);
  const embedUrlMatch = cleanUrl.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/i);
  const shortsUrlMatch = cleanUrl.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/i);

  if (shortUrlMatch) {
    videoId = shortUrlMatch[1];
  } else if (watchUrlMatch) {
    videoId = watchUrlMatch[1];
  } else if (embedUrlMatch) {
    videoId = embedUrlMatch[1];
  } else if (shortsUrlMatch) {
    videoId = shortsUrlMatch[1];
  } else if (playlistMatch) {
    // في حال كان الرابط watch?v=...&list=... ولم يكن playlist مباشرة
    // إذا وجدنا videoId نعتبره فيديو وإن لم نجد نعتبره قائمة
    const playlistId = playlistMatch[1];
    return {
      type: 'playlist',
      id: playlistId,
      embedUrl: `https://www.youtube-nocookie.com/embed/?listType=playlist&list=${playlistId}&autoplay=1&rel=0`,
      thumbnailUrl: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=600&auto=format&fit=crop&q=80',
      rawUrl: cleanUrl,
    };
  }

  if (videoId) {
    return {
      type: 'video',
      id: videoId,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      rawUrl: cleanUrl,
    };
  }

  // إذا لم يتطابق، نعيد رابط احتياطي
  return {
    type: 'invalid',
    id: '',
    embedUrl: cleanUrl,
    thumbnailUrl: '',
    rawUrl: cleanUrl,
  };
}
