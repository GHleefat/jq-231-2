import CocktailGlass from "./CocktailGlass";
import RecipeCard from "./RecipeCard";
import ScoreDisplay from "./ScoreDisplay";
import { useCocktailStore } from "../../store/useCocktailStore";
import { recipes } from "../../data/recipes";
import { Recipe, AddedIngredient } from "../../types";
import { getMixedColor } from "../../utils/scoring";
import { glassDecorations, garnishDecorations } from "../../data/decorations";
import { RotateCcw, Sparkles, Coins, Shuffle } from "lucide-react";

export default function ResultArea() {
  const {
    currentRecipeId,
    phase,
    score,
    mode,
    addedIngredients,
    resetGame,
    completedRecipes,
    unlockedRecipes,
    points,
    selectRecipe,
    startFreestyle,
    barConfig,
  } = useCocktailStore();

  const recipe = recipes.find((r: Recipe) => r.id === currentRecipeId);
  const selectedGlass = glassDecorations.find(
    (g) => g.id === barConfig.glassId,
  );
  const selectedGarnishes = garnishDecorations.filter((g) =>
    barConfig.garnishIds.includes(g.id),
  );

  const freestylePseudoRecipe =
    addedIngredients.length > 0
      ? {
          id: "freestyle",
          name: score?.creativeName || "创意鸡尾酒",
          nameEn: score?.creativeNameEn || "Freestyle Cocktail",
          description: score?.creativeDescription || "一杯充满创意的原创作品",
          ingredients: [],
          action: "shake" as const,
          actionTarget: 20,
          glassType: selectedGlass?.glassType || "cocktail",
          color: getMixedColor(addedIngredients),
          garnish: selectedGarnishes.map((g) => g.name).join(" + ") || "无",
          difficulty: "medium" as const,
        }
      : null;

  return (
    <div
      className={`h-full flex flex-col rounded-2xl border-2 overflow-hidden ${
        mode === "freestyle"
          ? "bg-gradient-to-b from-[#1a0a1a] via-[#2C1828] to-[#1a0a1a] border-[#FF69B4]/30"
          : "bg-gradient-to-b from-[#1a0f0a] via-[#2C1810] to-[#1a0f0a] border-[#D4AF37]/30"
      }`}
    >
      <div
        className={`px-4 py-3 border-b flex items-center justify-between ${
          mode === "freestyle"
            ? "border-[#FF69B4]/20 bg-gradient-to-l from-[#FF69B4]/10 to-transparent"
            : "border-[#D4AF37]/20 bg-gradient-to-l from-[#D4AF37]/10 to-transparent"
        }`}
      >
        <h3
          className={`font-serif text-lg flex items-center gap-2 ${
            mode === "freestyle" ? "text-[#FF69B4]" : "text-[#D4AF37]"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          {mode === "freestyle" ? "创意成果" : "成品展示"}
        </h3>
        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-[#D4AF37]/10">
          <Coins className="w-3 h-3 text-[#D4AF37]" />
          <span className="text-[#D4AF37] text-xs font-bold">{points}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {phase === "finished" &&
          mode === "freestyle" &&
          score &&
          freestylePseudoRecipe && (
            <>
              <div className="relative flex items-center justify-center py-6 bg-gradient-to-b from-transparent via-[#FF69B4]/5 to-transparent rounded-xl">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-[#FF69B4]/10 blur-3xl animate-pulse" />
                </div>
                <CocktailGlass recipe={freestylePseudoRecipe} showPour />
                {selectedGarnishes.length > 0 && (
                  <div className="absolute top-2 right-2 flex gap-1">
                    {selectedGarnishes
                      .filter((g) => g.id !== "garnish-none")
                      .map((g) => (
                        <span key={g.id} className="text-2xl" title={g.name}>
                          {g.icon}
                        </span>
                      ))}
                  </div>
                )}
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Shuffle className="w-5 h-5 text-[#FF69B4]" />
                  <h2 className="text-[#FF69B4] font-serif text-2xl font-bold">
                    {score.creativeName}
                  </h2>
                </div>
                <p className="text-[#9370DB]/70 text-sm italic">
                  {score.creativeNameEn}
                </p>
                <p className="text-[#FFF8E7]/60 text-xs mt-2 px-4">
                  {score.creativeDescription}
                </p>
              </div>

              <ScoreDisplay score={score} isFreestyle />

              <div className="p-3 rounded-xl bg-[#1a0f0a]/50 border border-[#FF69B4]/20">
                <p className="text-[#FF69B4]/70 text-xs font-medium mb-2">
                  使用配料：
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {addedIngredients.map((ing: AddedIngredient) => (
                    <span
                      key={ing.id}
                      className="px-2 py-1 rounded-full text-xs bg-[#FF69B4]/10 text-[#FF69B4]/80 border border-[#FF69B4]/20"
                    >
                      {ing.icon} {ing.name} {ing.amount}ml
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={resetGame}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#FF69B4] to-[#9370DB] text-white font-medium hover:shadow-lg hover:shadow-[#FF69B4]/30 transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  再次创作
                </button>
              </div>
            </>
          )}

        {phase === "finished" && mode === "recipe" && recipe && score && (
          <>
            <div className="relative flex items-center justify-center py-6 bg-gradient-to-b from-transparent via-[#D4AF37]/5 to-transparent rounded-xl">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full bg-[#D4AF37]/10 blur-3xl animate-pulse" />
              </div>
              <CocktailGlass recipe={recipe} showPour />
            </div>

            <div className="text-center">
              <h2 className="text-[#FFF8E7] font-serif text-2xl font-bold">
                {recipe.name}
              </h2>
              <p className="text-[#D4AF37]/70 text-sm italic">
                {recipe.nameEn}
              </p>
            </div>

            <ScoreDisplay score={score} />

            <RecipeCard recipe={recipe} />

            <div className="flex gap-2">
              <button
                onClick={resetGame}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#8B0000] to-[#A52A2A] text-[#FFF8E7] font-medium hover:shadow-lg hover:shadow-[#8B0000]/30 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                重新开始
              </button>
            </div>
          </>
        )}

        {phase !== "finished" && mode === "freestyle" && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
            <div className="relative">
              <div className="text-6xl">✨</div>
              <div className="absolute -top-1 -right-1 text-2xl animate-bounce">
                🎨
              </div>
            </div>
            <div>
              <p className="text-[#FF69B4] font-serif text-lg">自由创作模式</p>
              <p className="text-[#FF69B4]/50 text-xs mt-1">
                添加配料开始你的创意创作
              </p>
            </div>
            <button
              onClick={startFreestyle}
              className="mt-4 px-4 py-2 rounded-lg bg-[#FF69B4]/10 border border-[#FF69B4]/30 text-[#FF69B4] text-xs hover:bg-[#FF69B4]/20 transition-colors"
            >
              {phase === "adding" ? "重新开始创作" : "开始自由创作"}
            </button>
          </div>
        )}

        {phase !== "finished" && mode === "recipe" && recipe && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
            <CocktailGlass recipe={recipe} />
            <div>
              <p className="text-[#FFF8E7] font-serif text-lg">{recipe.name}</p>
              <p className="text-[#D4AF37]/50 text-xs mt-1">
                完成调制后查看详情
              </p>
            </div>
          </div>
        )}

        {!recipe && mode === "recipe" && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12 text-[#FFF8E7]/30">
            <span className="text-5xl">🍸</span>
            <p className="text-sm">选择配方开始调酒</p>
            <p className="text-xs">完成后将在这里展示成品</p>
          </div>
        )}

        <div
          className={`mt-auto pt-4 border-t ${mode === "freestyle" ? "border-[#FF69B4]/10" : "border-[#D4AF37]/10"}`}
        >
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-3 rounded-lg bg-[#1a0f0a]/50">
              <p className="text-[#D4AF37] text-2xl font-serif font-bold">
                {completedRecipes.length}
              </p>
              <p className="text-[#FFF8E7]/50 text-xs">已完成</p>
            </div>
            <div className="p-3 rounded-lg bg-[#1a0f0a]/50">
              <p className="text-[#D4AF37] text-2xl font-serif font-bold">
                {unlockedRecipes.length}
              </p>
              <p className="text-[#FFF8E7]/50 text-xs">已解锁</p>
            </div>
          </div>

          {completedRecipes.length > 0 && (
            <div className="mt-3">
              <p className="text-[#FFF8E7]/50 text-xs mb-2">已完成的酒款：</p>
              <div className="flex flex-wrap gap-1">
                {completedRecipes.map((id) => {
                  const r = recipes.find((x: Recipe) => x.id === id);
                  if (!r) return null;
                  return (
                    <button
                      key={id}
                      onClick={() => selectRecipe(id)}
                      className="px-2 py-1 rounded bg-[#D4AF37]/10 text-[#D4AF37]/80 text-xs hover:bg-[#D4AF37]/20 transition-colors"
                    >
                      {r.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
