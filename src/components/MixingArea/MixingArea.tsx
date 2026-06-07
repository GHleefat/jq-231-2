import CocktailShaker from "./CocktailShaker";
import IngredientList from "./IngredientList";
import MixActions from "./MixActions";
import { useCocktailStore } from "../../store/useCocktailStore";
import { recipes } from "../../data/recipes";
import { Recipe } from "../../types";
import { Sparkles } from "lucide-react";

export default function MixingArea() {
  const { currentRecipeId, mode } = useCocktailStore();
  const recipe = recipes.find((r: Recipe) => r.id === currentRecipeId);

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-[#2C1810] via-[#3D2317] to-[#2C1810] rounded-2xl border-2 border-[#D4AF37]/30 overflow-hidden">
      {mode === "freestyle" ? (
        <div className="px-4 py-3 border-b border-[#FF69B4]/20 bg-gradient-to-r from-[#FF69B4]/10 via-transparent to-[#9370DB]/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF69B4] to-[#9370DB] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-[#FF69B4] font-serif text-xl">
                  自由创作模式
                </h3>
                <p className="text-[#FF69B4]/70 text-xs">Freestyle Mode</p>
              </div>
            </div>
            <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#FF69B4]/10">
              <span className="text-[#FF69B4] text-xs font-medium">
                ✨ 创意无限
              </span>
            </div>
          </div>
          <p className="text-[#FFF8E7]/60 text-xs mt-2">
            自由搭配任何配料，系统将根据你的组合生成独特的创意酒名和评分。至少添加
            2 种配料开始创作！
          </p>
        </div>
      ) : (
        recipe && (
          <div className="px-4 py-3 border-b border-[#D4AF37]/20 bg-gradient-to-r from-[#D4AF37]/10 via-transparent to-[#D4AF37]/10">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[#FFF8E7] font-serif text-xl">
                  {recipe.name}
                </h3>
                <p className="text-[#D4AF37]/70 text-xs">{recipe.nameEn}</p>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[#FFF8E7]/50 text-xs">难度:</span>
                <span
                  className={`text-xs ${
                    recipe.difficulty === "easy"
                      ? "text-green-400"
                      : recipe.difficulty === "medium"
                        ? "text-yellow-400"
                        : "text-red-400"
                  }`}
                >
                  {recipe.difficulty === "easy"
                    ? "简单"
                    : recipe.difficulty === "medium"
                      ? "中等"
                      : "困难"}
                </span>
              </div>
            </div>
            <p className="text-[#FFF8E7]/60 text-xs mt-2">
              {recipe.description}
            </p>
          </div>
        )
      )}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-2 p-2 min-h-0">
        <div className="lg:col-span-2 border border-[#D4AF37]/10 rounded-xl overflow-hidden bg-[#1a0f0a]/30">
          <IngredientList />
        </div>

        <div className="lg:col-span-2 flex items-center justify-center bg-[#1a0f0a]/20 rounded-xl border border-[#D4AF37]/10 overflow-hidden">
          <CocktailShaker />
        </div>

        <div className="lg:col-span-1 border border-[#D4AF37]/10 rounded-xl overflow-hidden bg-[#1a0f0a]/30">
          <MixActions />
        </div>
      </div>
    </div>
  );
}
