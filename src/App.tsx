import React, { useState, useEffect, useCallback } from 'react';
import { StoryItem } from './types';
import { FALLBACK_STORIES, DEFAULT_CATEGORIES } from './data/fallbackData';
import { Header } from './components/Header';
import { CategoryFilter } from './components/CategoryFilter';
import { StoryCard } from './components/StoryCard';
import { InAppPlayer } from './components/InAppPlayer';
import { AddStoryModal } from './components/AddStoryModal';
import { ExpoCodeModal } from './components/ExpoCodeModal';
import { RemoteConfigBar } from './components/RemoteConfigBar';
import { AdminAuthModal } from './components/AdminAuthModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { BookOpen, Sparkles, AlertCircle, Loader2, Lock, ShieldCheck } from 'lucide-react';

const STORAGE_KEY_STORIES = 'al_risalah_stories_v3';
const STORAGE_KEY_REMOTE_URL = 'al_risalah_remote_url_v2';
const STORAGE_KEY_ADMIN = 'al_risalah_admin_unlocked_v2';

export default function App() {
  const [stories, setStories] = useState<StoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STORIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Clean out unwanted stories and any old/top duplicates of Ghazawat
          const cleaned: StoryItem[] = [];
          for (const s of parsed) {
            if (
              s.title.includes('اذكار') ||
              s.title.includes('أذكار') ||
              s.title.includes('يوسف') ||
              s.title.includes('سلسلة قصص القرآن') ||
              s.title.includes('غزوات') || // remove top/old duplicate
              s.url.includes('PLJhbv7gTwMAuONwbjvd8dn_BSAamN_IYO')
            ) {
              continue;
            }
            cleaned.push(s);
          }
          
          // Ensure all standard fallback stories (including Ghazawat series at bottom) are included once
          for (const fallback of FALLBACK_STORIES) {
            if (!cleaned.some(s => s.id === fallback.id || s.title === fallback.title || s.url === fallback.url)) {
              cleaned.push(fallback);
            }
          }

          if (cleaned.length > 0) return cleaned;
        }
      }
    } catch {
      // ignore
    }
    return FALLBACK_STORIES;
  });

  const [remoteUrl, setRemoteUrl] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY_REMOTE_URL) || 'https://raw.githubusercontent.com/islamic-data/stories-sample/main/data.json';
  });

  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_ADMIN) === 'true';
    } catch {
      return false;
    }
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isOnlineLoaded, setIsOnlineLoaded] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isExpoModalOpen, setIsExpoModalOpen] = useState<boolean>(false);
  const [isAdminAuthModalOpen, setIsAdminAuthModalOpen] = useState<boolean>(false);
  const [storyToDelete, setStoryToDelete] = useState<StoryItem | null>(null);
  const [pendingAdminAction, setPendingAdminAction] = useState<'add' | 'expo' | 'config' | null>(null);

  // Persistence
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STORIES, JSON.stringify(stories));
    } catch {
      // ignore
    }
  }, [stories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_REMOTE_URL, remoteUrl);
    } catch {
      // ignore
    }
  }, [remoteUrl]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ADMIN, isAdminUnlocked ? 'true' : 'false');
    } catch {
      // ignore
    }
  }, [isAdminUnlocked]);

  // Fetch from Remote API or fallback
  const fetchStories = useCallback(async (targetUrl = remoteUrl, isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const response = await fetch(targetUrl, {
        signal: controller.signal,
        headers: { 'Cache-Control': 'no-cache' }
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          // Normalize items
          const formatted: StoryItem[] = data.map((item: any, index: number) => ({
            id: item.id ? String(item.id) : String(index + 1),
            title: item.title || 'مقطع مبارك',
            category: item.category || 'سير الأنبياء',
            icon: item.icon || 'book-open',
            url: item.url || '',
            description: item.description,
            isFavorite: Boolean(item.isFavorite),
          }));
          setStories(formatted);
          setIsOnlineLoaded(true);
          return;
        }
      }
      throw new Error('Response not ok or invalid array');
    } catch (err) {
      console.log('Remote load failed, using local storage or fallback data:', err);
      setIsOnlineLoaded(false);
      // Keep existing stories or ensure fallback exists
      setStories((prev) => (prev && prev.length > 0 ? prev : FALLBACK_STORIES));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [remoteUrl]);

  // Initial load
  useEffect(() => {
    fetchStories(remoteUrl, false);
  }, []);

  const handleRefresh = () => {
    fetchStories(remoteUrl, true);
  };

  const handleUpdateRemoteUrl = (newUrl: string) => {
    setRemoteUrl(newUrl);
    fetchStories(newUrl, true);
  };

  const handleResetFallback = () => {
    setStories(FALLBACK_STORIES);
    setIsOnlineLoaded(false);
    setSearchQuery('');
    setSelectedCategory('الكل');
  };

  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setStories((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
    if (activeStory && activeStory.id === id) {
      setActiveStory((prev) => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
    }
  };

  const handleAddStory = (newStory: StoryItem) => {
    setStories((prev) => [newStory, ...prev]);
  };

  const handleConfirmDelete = () => {
    if (!storyToDelete) return;
    setStories((prev) => prev.filter((item) => item.id !== storyToDelete.id));
    if (activeStory && activeStory.id === storyToDelete.id) {
      setActiveStory(null);
    }
    setStoryToDelete(null);
  };

  const requireAdmin = (action: 'add' | 'expo' | 'config') => {
    if (isAdminUnlocked) {
      if (action === 'add') setIsAddModalOpen(true);
      if (action === 'expo') setIsExpoModalOpen(true);
    } else {
      setPendingAdminAction(action);
      setIsAdminAuthModalOpen(true);
    }
  };

  const handleAdminSuccess = () => {
    setIsAdminUnlocked(true);
    if (pendingAdminAction === 'add') setIsAddModalOpen(true);
    if (pendingAdminAction === 'expo') setIsExpoModalOpen(true);
    setPendingAdminAction(null);
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    localStorage.removeItem(STORAGE_KEY_ADMIN);
  };

  // Derive categories
  const dynamicCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...stories.map((s) => s.category)])
  );

  // Filtered stories (with strict deduplication)
  const filteredStories = stories.filter((item, index, self) => {
    // Keep only the first occurrence by ID or identical URL
    const isUnique = self.findIndex((s) => s.id === item.id || (s.url && s.url === item.url)) === index;
    if (!isUnique) return false;

    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (selectedCategory === 'الكل') return matchesSearch;
    if (selectedCategory === 'المفضلة') return matchesSearch && item.isFavorite;
    return matchesSearch && item.category === selectedCategory;
  });

  const favoritesCount = stories.filter((s) => s.isFavorite).length;

  // If in-app player is active, show the smart player screen
  if (activeStory) {
    return (
      <>
        <InAppPlayer
          story={activeStory}
          allStories={stories}
          isAdminUnlocked={isAdminUnlocked}
          onBack={() => setActiveStory(null)}
          onSelectStory={(s) => setActiveStory(s)}
          onToggleFavorite={(id) => handleToggleFavorite(id)}
          onDeleteStory={(story) => setStoryToDelete(story)}
        />
        <DeleteConfirmModal
          isOpen={Boolean(storyToDelete)}
          story={storyToDelete}
          onClose={() => setStoryToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] bg-islamic-pattern text-[#0F2C59] flex flex-col font-sans">
      
      {/* Top Header */}
      <Header
        isAdminUnlocked={isAdminUnlocked}
        onOpenAdminAuth={() => {
          setPendingAdminAction(null);
          setIsAdminAuthModalOpen(true);
        }}
        onLockAdmin={handleLockAdmin}
        onOpenAddModal={() => requireAdmin('add')}
        onOpenExpoModal={() => requireAdmin('expo')}
        onRefresh={handleRefresh}
        isRefreshing={refreshing}
        itemCount={stories.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 sm:py-6 space-y-5">
        
        {/* Islamic Greeting & Intro Banner */}
        <div className="relative bg-gradient-to-l from-[#0F2C59] to-[#163D78] rounded-3xl p-5 sm:p-6 text-white overflow-hidden shadow-lg border border-[#D4AF37]/40">
          <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-[#D4AF37]/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                <span className="text-xs font-semibold text-[#D4AF37]">
                  بِسْمِ اللَّـهِ الرَّحْمَـٰنِ الرَّحِيمِ
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-arabic-calligraphy text-white">
                تطبيق الرسالة لقصص الأنبياء والدروس النبوية
              </h2>
              <p className="text-xs sm:text-sm text-gray-200 mt-1 max-w-xl leading-relaxed">
                مشاهدة واستماع مباشر مع مشغل يوتيوب ذكي مدمج يدعم الفيديوهات وقوائم التشغيل بدون أخطاء.
              </p>
            </div>

            {isAdminUnlocked && (
              <div className="flex items-center gap-2 self-start sm:self-auto animate-in fade-in">
                <button
                  onClick={() => setIsExpoModalOpen(true)}
                  className="bg-[#D4AF37] hover:bg-[#c29e2c] text-[#0F2C59] text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-sm cursor-pointer whitespace-nowrap"
                >
                  تصدير كود Expo
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Remote JSON and Sync Bar (مغلق ومخصص فقط للمسؤول مع كود 2005) */}
        {isAdminUnlocked && (
          <div className="animate-in fade-in">
            <RemoteConfigBar
              remoteUrl={remoteUrl}
              onUpdateRemoteUrl={handleUpdateRemoteUrl}
              isOnlineLoaded={isOnlineLoaded}
              onRefresh={handleRefresh}
              isRefreshing={refreshing}
              onResetFallback={handleResetFallback}
            />
          </div>
        )}

        {/* Search & Category Filter */}
        <CategoryFilter
          categories={dynamicCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          favoritesCount={favoritesCount}
        />

        {/* Stories List */}
        {loading && !refreshing ? (
          <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
            <Loader2 className="w-8 h-8 text-[#D4AF37] animate-spin" />
            <p className="text-sm font-semibold text-[#0F2C59]">
              جاري تحميل القصص المباركة...
            </p>
          </div>
        ) : filteredStories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {filteredStories.map((story) => (
              <StoryCard
                key={story.id}
                story={story}
                isAdminUnlocked={isAdminUnlocked}
                onSelect={(s) => setActiveStory(s)}
                onToggleFavorite={handleToggleFavorite}
                onDelete={(s) => setStoryToDelete(s)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#EADFC7] rounded-2xl p-10 text-center space-y-3 shadow-xs">
            {selectedCategory === 'المفضلة' ? (
              <>
                <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto text-red-500">
                  <svg className="w-6 h-6 fill-red-500 text-red-500" viewBox="0 0 24 24">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-[#0F2C59] font-arabic-calligraphy">
                  قائمة المفضلة فارغة حالياً
                </h3>
                <p className="text-xs text-[#0F2C59]/60 max-w-sm mx-auto">
                  يمكنك إضافة أي قصة أو قائمة تشغيل إلى مفضلتك عبر النقر على رمز القلب ❤️ الموجود في أعلى بطاقة كل قصة.
                </p>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-[#FAF5E8] border border-[#EADFC7] flex items-center justify-center mx-auto text-[#D4AF37]">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#0F2C59]">
                  لم يتم العثور على محتوى مطابق
                </h3>
                <p className="text-xs text-[#0F2C59]/60 max-w-sm mx-auto">
                  جرب تغيير كلمات البحث أو اختيار تصنيف آخر.
                </p>
              </>
            )}
            <div className="pt-2 flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('الكل');
                }}
                className="px-4 py-2 text-xs font-bold text-[#0F2C59] bg-[#FAF7F0] border border-[#EADFC7] hover:border-[#D4AF37] rounded-xl transition-colors cursor-pointer"
              >
                تصفح كافة المحتويات
              </button>
              {isAdminUnlocked && (
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0F2C59] hover:bg-[#184282] rounded-xl transition-colors cursor-pointer"
                >
                  + إضافة قصة جديدة
                </button>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-[#EADFC7] bg-[#FAF8F2] py-5 px-4 mt-12 text-center text-xs text-[#0F2C59]/70">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-arabic-calligraphy text-sm font-bold text-[#0F2C59]">
            تطبيق الرسالة — قصص الأنبياء وسير الصالحين
          </p>
          <div className="flex items-center gap-4 text-[11px]">
            {isAdminUnlocked && (
              <button
                onClick={handleLockAdmin}
                className="text-[#0F2C59]/60 hover:text-[#D4AF37] transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Lock className="w-3 h-3 text-[#D4AF37]" />
                <span>وضع المسؤول مفعّل (قفل)</span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AddStoryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddStory}
        existingCategories={dynamicCategories}
      />

      <ExpoCodeModal
        isOpen={isExpoModalOpen}
        onClose={() => setIsExpoModalOpen(false)}
      />

      <AdminAuthModal
        isOpen={isAdminAuthModalOpen}
        onClose={() => {
          setIsAdminAuthModalOpen(false);
          setPendingAdminAction(null);
        }}
        onSuccess={handleAdminSuccess}
      />

      <DeleteConfirmModal
        isOpen={Boolean(storyToDelete)}
        story={storyToDelete}
        onClose={() => setStoryToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

    </div>
  );
}
