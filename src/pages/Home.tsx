import RecipeSelector from "@/components/RecipeSelector/RecipeSelector";
import LiquorShelf from "@/components/LiquorShelf/LiquorShelf";
import MixingArea from "@/components/MixingArea/MixingArea";
import ResultArea from "@/components/ResultArea/ResultArea";
import BarDecorator from "@/components/BarDecorator/BarDecorator";
import { useCocktailStore } from "@/store/useCocktailStore";
import { backgroundDecorations, garnishDecorations } from "@/data/decorations";

export default function Home() {
  const { barConfig } = useCocktailStore();

  const bgDecor = backgroundDecorations.find((b) => b.id === barConfig.backgroundId);
  const garnishes = garnishDecorations.filter((g) => barConfig.garnishIds.includes(g.id) && g.id !== 'garnish-none');

  const getPatternStyle = () => {
    if (!bgDecor?.pattern) return {};
    switch (bgDecor.pattern) {
      case 'neon':
        return {
          backgroundImage: `
            radial-gradient(circle at 20% 30%, rgba(255,0,128,0.15) 0%, transparent 40%),
            radial-gradient(circle at 80% 70%, rgba(0,255,255,0.15) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, rgba(128,0,255,0.1) 0%, transparent 50%)
          `,
        };
      case 'tropical':
        return {
          backgroundImage: `
            radial-gradient(circle at 10% 90%, rgba(255,200,100,0.2) 0%, transparent 30%),
            radial-gradient(circle at 90% 10%, rgba(100,200,255,0.15) 0%, transparent 30%)
          `,
        };
      case 'artdeco':
        return {
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Cpath d='M30 0 L60 30 L30 60 L0 30 Z' fill='%23D4AF37' fill-opacity='0.03'/%3E%3C/svg%3E")`,
        };
      case 'citylights':
        return {
          backgroundImage: `
            radial-gradient(circle at 15% 80%, rgba(255,200,100,0.12) 0%, transparent 20%),
            radial-gradient(circle at 35% 75%, rgba(100,200,255,0.1) 0%, transparent 15%),
            radial-gradient(circle at 55% 85%, rgba(255,150,200,0.1) 0%, transparent 18%),
            radial-gradient(circle at 75% 70%, rgba(200,255,200,0.08) 0%, transparent 22%),
            radial-gradient(circle at 90% 78%, rgba(255,255,150,0.1) 0%, transparent 15%)
          `,
        };
      case 'leaves':
        return {
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cpath d='M40 10 Q60 30 40 70 Q20 30 40 10' fill='%23228B22' fill-opacity='0.04'/%3E%3C/svg%3E")`,
        };
      case 'gold':
        return {
          backgroundImage: `
            radial-gradient(circle at 50% 0%, rgba(255,215,0,0.1) 0%, transparent 50%),
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='1.5' fill='%23FFD700' fill-opacity='0.08'/%3E%3C/svg%3E")
          `,
        };
      default:
        return {};
    }
  };

  const bgGradient = bgDecor?.gradient || 'from-[#2C1810] via-[#1a0f0a] to-[#2C1810]';

  return (
    <div className={`h-screen bg-gradient-to-br ${bgGradient} text-[#FFF8E7] overflow-hidden relative transition-all duration-700`}>
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={getPatternStyle()}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,0,0,0.1),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(212,175,55,0.06),transparent_50%)]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 8 8'%3E%3Cg fill='%23D4AF37' fill-opacity='1'%3E%3Cpath d='M0 0h4v4H0V0zm4 4h4v4H4V4z'/%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {garnishes.length > 0 && (
          <div className="absolute top-4 right-4 flex gap-2 opacity-60">
            {garnishes.slice(0, 3).map((g) => (
              <span key={g.id} className="text-3xl" title={g.name}>{g.icon}</span>
            ))}
          </div>
        )}
      </div>

      <div className="relative z-10 flex flex-col h-screen min-h-0">
        <header className="shrink-0 px-6 py-4 border-b border-[#D4AF37]/20 bg-gradient-to-r from-[#2C1810]/80 via-[#1a0f0a]/80 to-[#2C1810]/80 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl">🍸</div>
              <div>
                <h1 className="font-serif text-2xl text-[#D4AF37] tracking-wide">
                  虚拟调酒台
                </h1>
                <p className="text-[#FFF8E7]/50 text-xs">
                  Virtual Cocktail Bar
                </p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-4 text-xs text-[#FFF8E7]/40">
              <span>自由创作 · 配方调酒 · 装扮吧台</span>
            </div>
          </div>
        </header>

        <RecipeSelector />

        <main className="flex-1 p-2 lg:p-3 overflow-hidden flex flex-col min-h-0">
          <div className="max-w-7xl mx-auto w-full flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2 lg:gap-3">
            <div className="lg:col-span-3 h-full min-h-0">
              <LiquorShelf />
            </div>
            <div className="lg:col-span-6 h-full min-h-0">
              <MixingArea />
            </div>
            <div className="lg:col-span-3 h-full min-h-0">
              <ResultArea />
            </div>
          </div>
        </main>

        <footer className="shrink-0 px-6 py-3 border-t border-[#D4AF37]/10 bg-[#0f0a07]/60 backdrop-blur-sm">
          <p className="text-center text-[#D4AF37]/30 text-xs">
            请适度饮酒 · 禁止酒后驾车 · 未成年人禁止饮酒
          </p>
        </footer>
      </div>

      <BarDecorator />
    </div>
  );
}
