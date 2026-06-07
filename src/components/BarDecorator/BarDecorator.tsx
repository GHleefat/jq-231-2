import { useState } from "react";
import { useCocktailStore } from "../../store/useCocktailStore";
import {
  glassDecorations,
  garnishDecorations,
  backgroundDecorations,
} from "../../data/decorations";
import { DecorCategory, DecorItem, BackgroundDecor } from "../../types";
import { X, Coins, Lock, Check, Wine, Flower2, Palette } from "lucide-react";

const categoryConfig: Record<
  DecorCategory,
  { label: string; icon: React.ReactNode }
> = {
  glass: { label: "杯具", icon: <Wine className="w-4 h-4" /> },
  garnish: { label: "装饰物", icon: <Flower2 className="w-4 h-4" /> },
  background: { label: "背景", icon: <Palette className="w-4 h-4" /> },
};

export default function BarDecorator() {
  const {
    showDecorShop,
    toggleDecorShop,
    points,
    unlockedDecor,
    barConfig,
    unlockDecor,
    setBarGlass,
    setBarGarnish,
    setBarBackground,
  } = useCocktailStore();

  const [activeCategory, setActiveCategory] = useState<DecorCategory>("glass");

  if (!showDecorShop) return null;

  const getCategoryItems = (category: DecorCategory): DecorItem[] => {
    switch (category) {
      case "glass":
        return glassDecorations;
      case "garnish":
        return garnishDecorations;
      case "background":
        return backgroundDecorations;
    }
  };

  const isSelected = (item: DecorItem): boolean => {
    switch (item.category) {
      case "glass":
        return barConfig.glassId === item.id;
      case "garnish":
        return barConfig.garnishIds.includes(item.id);
      case "background":
        return barConfig.backgroundId === item.id;
    }
  };

  const handleSelect = (item: DecorItem) => {
    if (!unlockedDecor.includes(item.id)) return;
    switch (item.category) {
      case "glass":
        setBarGlass(item.id);
        break;
      case "garnish":
        setBarGarnish(item.id);
        break;
      case "background":
        setBarBackground(item.id);
        break;
    }
  };

  const handleUnlock = (item: DecorItem) => {
    unlockDecor(item.id);
  };

  const items = getCategoryItems(activeCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-gradient-to-b from-[#2C1810] via-[#1a0f0a] to-[#2C1810] rounded-2xl border-2 border-[#D4AF37]/40 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D4AF37]/20 bg-gradient-to-r from-[#D4AF37]/10 via-transparent to-[#D4AF37]/10">
          <div className="flex items-center gap-3">
            <Palette className="w-6 h-6 text-[#D4AF37]" />
            <h2 className="text-[#D4AF37] font-serif text-2xl">吧台装饰商店</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30">
              <Coins className="w-5 h-5 text-[#D4AF37]" />
              <span className="text-[#D4AF37] font-bold text-lg">{points}</span>
              <span className="text-[#FFF8E7]/50 text-sm">积分</span>
            </div>
            <button
              onClick={() => toggleDecorShop(false)}
              className="w-10 h-10 rounded-full bg-[#1a0f0a] border border-[#D4AF37]/30 text-[#FFF8E7]/60 hover:text-[#FFF8E7] hover:border-[#D4AF37] transition-all flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex border-b border-[#D4AF37]/20">
          {(Object.keys(categoryConfig) as DecorCategory[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 transition-all ${
                activeCategory === cat
                  ? "bg-[#D4AF37]/10 text-[#D4AF37] border-b-2 border-[#D4AF37]"
                  : "text-[#FFF8E7]/50 hover:text-[#D4AF37] hover:bg-[#D4AF37]/5"
              }`}
            >
              {categoryConfig[cat].icon}
              <span className="font-medium">{categoryConfig[cat].label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((item) => {
              const isUnlocked = unlockedDecor.includes(item.id);
              const selected = isSelected(item);
              const canAfford = points >= item.cost;

              return (
                <div
                  key={item.id}
                  className={`relative rounded-xl border-2 p-4 transition-all ${
                    selected
                      ? "border-[#D4AF37] bg-[#D4AF37]/10 shadow-lg shadow-[#D4AF37]/20"
                      : isUnlocked
                        ? "border-[#D4AF37]/30 bg-[#1a0f0a]/60 hover:border-[#D4AF37]/60"
                        : "border-gray-700/50 bg-[#1a0f0a]/30"
                  }`}
                >
                  {selected && (
                    <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#D4AF37] flex items-center justify-center shadow-lg">
                      <Check className="w-4 h-4 text-[#1a0f0a]" />
                    </div>
                  )}

                  {!isUnlocked && (
                    <div className="absolute inset-0 rounded-xl bg-black/50 backdrop-blur-[1px] flex items-center justify-center">
                      <Lock className="w-8 h-8 text-gray-400" />
                    </div>
                  )}

                  <div className="flex flex-col items-center text-center">
                    {activeCategory === "background" ? (
                      <div
                        className={`w-16 h-16 rounded-xl bg-gradient-to-br shadow-inner border border-white/10 ${(item as BackgroundDecor).gradient}`}
                      />
                    ) : (
                      <div className="text-5xl mb-2">{item.icon}</div>
                    )}
                    <h3 className="text-[#FFF8E7] font-serif text-base font-medium mt-2">
                      {item.name}
                    </h3>
                    <p className="text-[#D4AF37]/50 text-xs">{item.nameEn}</p>
                    <p className="text-[#FFF8E7]/40 text-xs mt-2 line-clamp-2 h-8">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4">
                    {isUnlocked ? (
                      <button
                        onClick={() => handleSelect(item)}
                        disabled={selected}
                        className={`w-full py-2 rounded-lg text-sm font-medium transition-all ${
                          selected
                            ? "bg-[#D4AF37] text-[#1a0f0a] cursor-default"
                            : "bg-[#D4AF37]/10 text-[#D4AF37] hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30"
                        }`}
                      >
                        {selected
                          ? "使用中"
                          : activeCategory === "garnish" && selected
                            ? "取消选择"
                            : "选择使用"}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUnlock(item)}
                        disabled={!canAfford}
                        className={`w-full py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-all ${
                          canAfford
                            ? "bg-gradient-to-r from-[#8B0000] to-[#A52A2A] text-[#FFF8E7] hover:shadow-lg hover:shadow-[#8B0000]/30"
                            : "bg-gray-700/50 text-gray-500 cursor-not-allowed"
                        }`}
                      >
                        <Coins className="w-4 h-4" />
                        {item.cost} 解锁
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#D4AF37]/20 bg-[#D4AF37]/5">
          <div className="flex items-center justify-between text-xs text-[#FFF8E7]/50">
            <span>💡 完成调酒可获得积分，用于解锁更多装饰</span>
            <span>
              已解锁 {unlockedDecor.length} / 共{" "}
              {glassDecorations.length +
                garnishDecorations.length +
                backgroundDecorations.length}{" "}
              项
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
