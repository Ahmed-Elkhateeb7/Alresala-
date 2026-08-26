import React from 'react';
import { Search, X, Layers, Book, Film, Star, Heart } from 'lucide-react';

interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  favoritesCount: number;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  favoritesCount,
}) => {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'سير الأنبياء':
        return <Book className="w-3.5 h-3.5" />;
      case 'قوائم تشغيل':
        return <Film className="w-3.5 h-3.5" />;
      case 'تعليم ودعوة':
        return <Star className="w-3.5 h-3.5" />;
      case 'المفضلة':
        return <Heart className="w-3.5 h-3.5 fill-current" />;
      default:
        return <Layers className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Islamic Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#D4AF37]">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ابحث عن قصة نبي، قائمة تشغيل، أو درس تعليمي..."
          className="w-full bg-white border border-[#EADFC7] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 rounded-2xl pr-10 pl-10 py-3 text-sm text-[#0F2C59] placeholder-[#0F2C59]/40 transition-all outline-hidden shadow-xs"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#0F2C59]/50 hover:text-[#0F2C59] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer border ${
                isSelected
                  ? 'bg-[#0F2C59] text-[#FDFBF7] border-[#D4AF37] shadow-sm ring-2 ring-[#D4AF37]/30'
                  : 'bg-white text-[#0F2C59]/80 border-[#EADFC7] hover:border-[#D4AF37] hover:bg-[#FAF7F0]'
              }`}
            >
              <span className={isSelected ? 'text-[#D4AF37]' : 'text-[#0F2C59]/60'}>
                {getCategoryIcon(cat)}
              </span>
              <span>{cat}</span>
              {cat === 'المفضلة' && favoritesCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected ? 'bg-[#D4AF37] text-[#0F2C59]' : 'bg-[#D4AF37]/20 text-[#8C6B16]'
                }`}>
                  {favoritesCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
