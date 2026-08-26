export const EXPO_APP_JS_CODE = `/**
 * تطبيق: الرسالة - قصص الأنبياء
 * جاهز للتشغيل مباشرة على منصة Expo (React Native)
 * 
 * المتطلبات والتثبيت في مشروع Expo:
 * npx create-expo-app Al-Risalah-App
 * npx expo install react-native-webview @expo/vector-icons
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  I18nManager,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

// تفعيل اتجاه اليمين لليسار في حال الحاجة
// I18nManager.allowRTL(true);
// I18nManager.forceRTL(true);

const { width } = Dimensions.get('window');

// 1. الألوان الأساسية المحددة في النظام
const COLORS = {
  background: '#FDFBF7', // خلفية كريمية دافئة
  gold: '#D4AF37',       // ذهبي مطفي ملكي
  goldLight: '#F3E9CE',  // ذهبي فاتح للبطاقات والأوسمة
  navy: '#0F2C59',       // كحلي / زيتي ملكي للنصوص
  navyLight: '#1C437E',  // كحلي ثانوي
  cardBg: '#FFFFFF',     // بطاقات بيضاء ناصعة
  border: '#EADFC7',     // إطار زخرفي ناعم
  textMuted: '#64748B',  // نص ثانوي رمادي
};

// 2. البيانات الاحتياطية (Fallback Local Data)
const FALLBACK_DATA = [
  {
    id: '1',
    title: 'قصة سيدنا محمد ﷺ',
    category: 'سير الأنبياء',
    icon: 'book-open',
    url: 'https://youtu.be/cJljsPJiqiI',
  },
  {
    id: '2',
    title: 'قصص الأنبياء في القرآن',
    category: 'قوائم تشغيل',
    icon: 'play-circle',
    url: 'https://youtube.com/playlist?list=PLsabgwJDKALr2-EPjszQZ3eTQQ1yl81ui',
  },
  {
    id: '3',
    title: 'تعلم الوضوء والصلاة للأطفال',
    category: 'تعليم ودعوة',
    icon: 'star',
    url: 'https://youtube.com/playlist?list=PL4FnEVtIH0GElgETFb-UAU_ktHMZ1-v6G',
  },
];

// 3. دالة معالجة روابط يوتيوب الذكية
const parseYouTubeUrl = (url) => {
  if (!url) return { type: 'invalid', embedUrl: '' };

  const cleanUrl = url.trim();

  // فحص قوائم التشغيل (Playlists) لمنع خطأ 153
  const playlistMatch = cleanUrl.match(/[?&]list=([a-zA-Z0-9_-]+)/i);
  if (cleanUrl.includes('playlist?list=') || (cleanUrl.includes('youtube.com/playlist') && playlistMatch)) {
    const playlistId = playlistMatch ? playlistMatch[1] : '';
    return {
      type: 'playlist',
      id: playlistId,
      embedUrl: \`https://www.youtube-nocookie.com/embed/?listType=playlist&list=\${playlistId}&autoplay=1\`,
    };
  }

  // فحص الفيديو الفردي
  let videoId = '';
  const shortMatch = cleanUrl.match(/youtu\\.be\\/([a-zA-Z0-9_-]{11})/i);
  const watchMatch = cleanUrl.match(/[?&]v=([a-zA-Z0-9_-]{11})/i);
  const embedMatch = cleanUrl.match(/youtube\\.com\\/embed\\/([a-zA-Z0-9_-]{11})/i);

  if (shortMatch) videoId = shortMatch[1];
  else if (watchMatch) videoId = watchMatch[1];
  else if (embedMatch) videoId = embedMatch[1];
  else if (playlistMatch) {
    return {
      type: 'playlist',
      id: playlistMatch[1],
      embedUrl: \`https://www.youtube-nocookie.com/embed/?listType=playlist&list=\${playlistMatch[1]}&autoplay=1\`,
    };
  }

  if (videoId) {
    return {
      type: 'video',
      id: videoId,
      embedUrl: \`https://www.youtube-nocookie.com/embed/\${videoId}?autoplay=1&rel=0&modestbranding=1\`,
    };
  }

  return { type: 'invalid', embedUrl: cleanUrl };
};

export default function App() {
  const [stories, setStories] = useState(FALLBACK_DATA);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [activeStory, setActiveStory] = useState(null);

  // استدعاء البيانات من API أو استخدام الاحتياطي
  const fetchStories = useCallback(async () => {
    try {
      setLoading(true);
      // يمكنك استبدال هذا الرابط بـ API حقيقي عند توفره
      const response = await fetch('https://api.npoint.io/stories_sample', {
        headers: { 'Cache-Control': 'no-cache' }
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setStories(data);
          return;
        }
      }
      setStories(FALLBACK_DATA);
    } catch (error) {
      console.log('Using fallback local data:', error);
      setStories(FALLBACK_DATA);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStories();
  }, [fetchStories]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStories();
  };

  // تصفية العناصر بحسب الفئة والبحث
  const categories = ['الكل', 'سير الأنبياء', 'قوائم تشغيل', 'تعليم ودعوة'];

  const filteredStories = stories.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'الكل' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // أيقونة مناسبة لكل نوع
  const renderItemIcon = (iconName) => {
    switch (iconName) {
      case 'book-open':
        return <FontAwesome5 name="quran" size={20} color={COLORS.gold} />;
      case 'play-circle':
        return <Ionicons name="play-circle-outline" size={22} color={COLORS.gold} />;
      case 'star':
        return <Ionicons name="star-outline" size={22} color={COLORS.gold} />;
      default:
        return <MaterialCommunityIcons name="book-cross" size={22} color={COLORS.gold} />;
    }
  };

  // شاشة مشغل يوتيوب المدمجة (In-App Player)
  if (activeStory) {
    const parsed = parseYouTubeUrl(activeStory.url);

    return (
      <SafeAreaView style={styles.playerContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0B1E3D" />
        
        {/* شريط التحكم العلوي وزر الرجوع */}
        <View style={styles.playerHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setActiveStory(null)}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
            <Text style={styles.backButtonText}>العودة للرئيسية</Text>
          </TouchableOpacity>

          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>
              {parsed.type === 'playlist' ? 'قائمة تشغيل' : 'فيديو'}
            </Text>
          </View>
        </View>

        {/* مشغل الويب المدمج لليوتيوب */}
        <View style={styles.videoWrapper}>
          <WebView
            source={{ uri: parsed.embedUrl }}
            allowsFullscreenVideo={true}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            style={styles.webview}
            renderLoading={() => (
              <View style={styles.centerLoading}>
                <ActivityIndicator size="large" color={COLORS.gold} />
                <Text style={styles.loadingText}>جاري تحميل المشغل...</Text>
              </View>
            )}
            startInLoadingState={true}
          />
        </View>

        {/* تفاصيل القصة المعروضة */}
        <View style={styles.playerDetails}>
          <Text style={styles.playerTitle}>{activeStory.title}</Text>
          <View style={styles.playerCategoryRow}>
            <Ionicons name="bookmark-outline" size={16} color={COLORS.gold} />
            <Text style={styles.playerCategory}>{activeStory.category}</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // الشاشة الرئيسية
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* الهيدر العلوي بنمط إسلامي */}
      <View style={styles.header}>
        <View style={styles.headerIconWrapper}>
          <FontAwesome5 name="kaaba" size={24} color={COLORS.gold} />
        </View>
        <View>
          <Text style={styles.headerTitle}>الرّسَالَة</Text>
          <Text style={styles.headerSubtitle}>قصص الأنبياء وسيرهم العطرة</Text>
        </View>
      </View>

      {/* شريط البحث */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={COLORS.gold} style={styles.searchIcon} />
          <TextInput
            placeholder="ابحث عن قصة، نبي، أو درس..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* شريط الفئات (Category Tabs) */}
      <View style={styles.categoriesContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.categoriesList}
          renderItem={({ item }) => {
            const isSelected = selectedCategory === item;
            return (
              <TouchableOpacity
                onPress={() => setSelectedCategory(item)}
                style={[
                  styles.categoryChip,
                  isSelected && styles.categoryChipActive,
                ]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isSelected && styles.categoryTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* قائمة القصص التفاعلية */}
      {loading && !refreshing ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={COLORS.gold} />
          <Text style={styles.loadingText}>جاري تحميل القصص المباركة...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredStories}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.gold]}
              tintColor={COLORS.gold}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={48} color={COLORS.gold} />
              <Text style={styles.emptyText}>لم يتم العثور على نتائج مطابقة</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => setActiveStory(item)}
              activeOpacity={0.88}
            >
              {/* إطار جانبي ذهبي */}
              <View style={styles.cardAccentBorder} />

              <View style={styles.cardIconBox}>
                {renderItemIcon(item.icon)}
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <View style={styles.cardMetaRow}>
                  <Text style={styles.cardCategoryBadge}>{item.category}</Text>
                  <Text style={styles.cardType}>
                    {item.url.includes('list=') ? 'قائمة كاملة' : 'فيديو'}
                  </Text>
                </View>
              </View>

              <View style={styles.playArrowCircle}>
                <Ionicons name="play" size={16} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerIconWrapper: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 14,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.navy,
    textAlign: 'right',
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.gold,
    fontWeight: '600',
    textAlign: 'right',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  searchBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  searchIcon: {
    marginLeft: 10,
  },
  searchInput: {
    flex: 1,
    textAlign: 'right',
    fontSize: 14,
    color: COLORS.navy,
  },
  categoriesContainer: {
    marginVertical: 12,
  },
  categoriesList: {
    paddingHorizontal: 20,
    flexDirection: 'row-reverse',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.gold,
  },
  categoryText: {
    fontSize: 13,
    color: COLORS.navy,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: COLORS.gold,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.navy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  cardAccentBorder: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: COLORS.gold,
  },
  cardIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F7F3E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    borderWidth: 1,
    borderColor: COLORS.goldLight,
  },
  cardContent: {
    flex: 1,
    alignItems: 'flex-end',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.navy,
    textAlign: 'right',
    marginBottom: 6,
  },
  cardMetaRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  cardCategoryBadge: {
    fontSize: 11,
    color: COLORS.navy,
    backgroundColor: COLORS.goldLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontWeight: '600',
  },
  cardType: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  playArrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    marginTop: 12,
    color: COLORS.textMuted,
    fontSize: 14,
  },
  playerContainer: {
    flex: 1,
    backgroundColor: '#07162C',
  },
  playerHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#122D53',
  },
  backButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.navy,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  badgeContainer: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: COLORS.navy,
    fontSize: 12,
    fontWeight: '700',
  },
  videoWrapper: {
    width: '100%',
    height: width * (9 / 16),
    backgroundColor: '#000000',
  },
  webview: {
    flex: 1,
  },
  playerDetails: {
    padding: 18,
    alignItems: 'flex-end',
  },
  playerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'right',
    marginBottom: 8,
  },
  playerCategoryRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  playerCategory: {
    color: COLORS.gold,
    fontSize: 14,
    fontWeight: '600',
  },
});
`;
