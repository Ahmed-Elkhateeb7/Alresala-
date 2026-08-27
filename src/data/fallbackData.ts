import { StoryItem } from '../types';

export const FALLBACK_STORIES: StoryItem[] = [
  {
    id: "1",
    title: "قصة سيدنا محمد ﷺ",
    category: "سير الأنبياء",
    icon: "book-open",
    url: "https://youtu.be/cJljsPJiqiI",
    description: "السيرة العطرة لخاتم الأنبياء والمرسلين نبينا محمد صلى الله عليه وسلم، من المولد الشريف حتى وفاته.",
    isFavorite: false,
  },
  {
    id: "2",
    title: "قصص الأنبياء في القرآن",
    category: "قوائم تشغيل",
    icon: "play-circle",
    url: "https://youtube.com/playlist?list=PLsabgwJDKALr2-EPjszQZ3eTQQ1yl81ui",
    description: "سلسلة شاملة ومرئية تحكي قصص الأنبياء عليهم السلام كما وردت في القرآن الكريم والحديث الشريف.",
    isFavorite: false,
  },
  {
    id: "4",
    title: "مسلسل كرتون غزوات الرسول ﷺ",
    category: "قوائم تشغيل",
    icon: "play-circle",
    url: "https://youtube.com/playlist?list=PLJhbv7gTwMAuONwbjvd8dn_BSAamN_IYO",
    description: "المسلسل الكرتوني التاريخي الرائع الذي يروي كافة غزوات النبي ﷺ وأحداثها الخالدة بالترتيب في 30 حلقة شيقة وممتعة.",
    isFavorite: false,
  },
  {
    id: "3",
    title: "تعلم الوضوء والصلاة للأطفال",
    category: "تعليم ودعوة",
    icon: "star",
    url: "https://youtube.com/playlist?list=PL4FnEVtIH0GElgETFb-UAU_ktHMZ1-v6G",
    description: "دروس مرئية مبسطة ومحببة لتعليم الأطفال صفة الوضوء والصلاة وأركان الإسلام بأسلوب ممتع.",
    isFavorite: false,
  }
];

export const DEFAULT_CATEGORIES = [
  "الكل",
  "سير الأنبياء",
  "قوائم تشغيل",
  "تعليم ودعوة",
  "المفضلة"
];
