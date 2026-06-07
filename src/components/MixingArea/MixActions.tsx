import { useRef, useState } from "react";
import { Recipe, MixAction } from "../../types";
import { useCocktailStore } from "../../store/useCocktailStore";
import { recipes } from "../../data/recipes";
import { canProceedToMix, canProceedToFreestyleMix } from "../../utils/scoring";
import { Trash2, Play, AlertCircle, Sparkles, Shuffle } from "lucide-react";

export default function MixActions() {
  const {
    currentRecipeId,
    addedIngredients,
    phase,
    mixProgress,
    mode,
    startMixing,
    updateMixProgress,
    updateShakeOffset,
    finishCocktail,
    finishFreestyle,
    clearShaker,
  } = useCocktailStore();

  const recipe = recipes.find((r: Recipe) => r.id === currentRecipeId);
  const canMix =
    mode === "freestyle"
      ? canProceedToFreestyleMix(addedIngredients)
      : recipe && canProceedToMix(recipe, addedIngredients);

  const [isPerforming, setIsPerforming] = useState(false);
  const actionAreaRef = useRef<HTMLDivElement>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const accumulatedRef = useRef(0);
  const angleRef = useRef(0);
  const lastAngleRef = useRef<number | null>(null);
  const circleCenterRef = useRef<{ x: number; y: number } | null>(null);

  const freestyleAction: MixAction = "shake";

  const getActionLabel = (action: MixAction) => {
    switch (action) {
      case "shake":
        return "摇晃调酒壶";
      case "stir":
        return "搅拌";
      case "build":
        return "直接完成";
    }
  };

  const getActionHint = (action: MixAction) => {
    switch (action) {
      case "shake":
        return "按住鼠标快速左右拖动";
      case "stir":
        return "按住鼠标绕中心做圆周运动";
      case "build":
        return "点击按钮即可完成";
    }
  };

  const getActionIcon = (action: MixAction) => {
    switch (action) {
      case "shake":
        return "🥢";
      case "stir":
        return "🥄";
      case "build":
        return "✨";
    }
  };

  const currentAction = mode === "freestyle" ? freestyleAction : recipe?.action;

  const handleActionStart = (e: React.MouseEvent) => {
    if (phase !== "mixing") return;
    if (currentAction === "build") return;

    e.preventDefault();
    setIsPerforming(true);
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    accumulatedRef.current = 0;
    angleRef.current = 0;
    lastAngleRef.current = null;

    if (actionAreaRef.current && currentAction === "stir") {
      const rect = actionAreaRef.current.getBoundingClientRect();
      circleCenterRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }

    const handleMove = (moveEvent: MouseEvent) => {
      if (!lastPosRef.current) return;
      const actionTarget =
        mode === "freestyle" ? 15 : (recipe?.actionTarget ?? 20);

      if (currentAction === "shake") {
        const dx = moveEvent.clientX - lastPosRef.current.x;
        const dy = moveEvent.clientY - lastPosRef.current.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        accumulatedRef.current += absDx + absDy;
        const progress = Math.min(
          100,
          (accumulatedRef.current / (actionTarget * 100)) * 100,
        );
        updateMixProgress(progress);
        const shakeX = Math.max(-12, Math.min(12, dx * 0.8));
        const shakeY = Math.max(-8, Math.min(8, dy * 0.5));
        updateShakeOffset({ x: shakeX, y: shakeY });
      } else if (currentAction === "stir" && circleCenterRef.current) {
        const dx = moveEvent.clientX - circleCenterRef.current.x;
        const dy = moveEvent.clientY - circleCenterRef.current.y;
        const angle = Math.atan2(dy, dx);
        if (lastAngleRef.current !== null) {
          let delta = angle - lastAngleRef.current;
          if (delta > Math.PI) delta -= 2 * Math.PI;
          if (delta < -Math.PI) delta += 2 * Math.PI;
          angleRef.current += Math.abs(delta);
          const progress = Math.min(
            100,
            (angleRef.current / (actionTarget * Math.PI * 0.5)) * 100,
          );
          updateMixProgress(progress);
        }
        lastAngleRef.current = angle;
      }

      lastPosRef.current = { x: moveEvent.clientX, y: moveEvent.clientY };
    };

    const handleUp = () => {
      setIsPerforming(false);
      lastPosRef.current = null;
      lastAngleRef.current = null;
      updateShakeOffset({ x: 0, y: 0 });
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseup", handleUp);
    };

    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseup", handleUp);
  };

  const handleBuild = () => {
    if (currentAction !== "build") return;
    const target =
      (mode === "freestyle" ? 5 : (recipe?.actionTarget ?? 5)) * 100;
    let current = 0;
    const interval = setInterval(() => {
      current += 20;
      updateMixProgress(Math.min(100, (current / target) * 100));
      if (current >= target) {
        clearInterval(interval);
      }
    }, 100);
  };

  const handleStartMix = () => {
    if (!canMix) return;
    startMixing();
    if (currentAction === "build") {
      handleBuild();
    }
  };

  const handleFinish = () => {
    if (mode === "freestyle") {
      finishFreestyle();
    } else {
      finishCocktail();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div
        className={`flex items-center justify-between px-4 py-2 border-b ${mode === "freestyle" ? "border-[#FF69B4]/20" : "border-[#D4AF37]/20"}`}
      >
        <h4
          className={`font-serif text-sm ${mode === "freestyle" ? "text-[#FF69B4]" : "text-[#D4AF37]"}`}
        >
          操作区
        </h4>
        {phase === "adding" && addedIngredients.length > 0 && (
          <button
            onClick={clearShaker}
            className="text-[#FFF8E7]/50 hover:text-red-400 text-xs flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            清空
          </button>
        )}
      </div>

      <div className="flex-1 flex flex-col p-4 gap-4">
        {phase === "adding" && (
          <>
            {!canMix ? (
              <div
                className={`flex flex-col items-center justify-center h-full text-center p-4 rounded-xl border ${
                  mode === "freestyle"
                    ? "bg-[#FF69B4]/5 border-[#FF69B4]/20"
                    : "bg-yellow-500/5 border-yellow-500/20"
                }`}
              >
                <AlertCircle
                  className={`w-10 h-10 mb-2 ${mode === "freestyle" ? "text-[#FF69B4]" : "text-yellow-500"}`}
                />
                <p
                  className={`text-sm ${mode === "freestyle" ? "text-[#FF69B4]" : "text-yellow-400"}`}
                >
                  {mode === "freestyle"
                    ? "至少添加 2 种配料"
                    : "请先添加正确的配料"}
                </p>
                <p className="text-[#FFF8E7]/50 text-xs mt-1">
                  {mode === "freestyle"
                    ? "开始你的创意调酒之旅"
                    : "参考下方配方要求调整配料和用量"}
                </p>
              </div>
            ) : (
              <button
                onClick={handleStartMix}
                className={`flex-1 flex flex-col items-center justify-center gap-3 rounded-xl border-2 transition-all group cursor-pointer ${
                  mode === "freestyle"
                    ? "border-[#FF69B4]/50 bg-gradient-to-br from-[#FF69B4]/10 to-[#9370DB]/10 hover:from-[#FF69B4]/20 hover:to-[#9370DB]/20"
                    : "border-[#D4AF37]/50 bg-gradient-to-br from-[#D4AF37]/10 to-[#8B0000]/10 hover:from-[#D4AF37]/20 hover:to-[#8B0000]/20"
                }`}
              >
                <div className="text-5xl group-hover:scale-110 transition-transform">
                  {mode === "freestyle" ? (
                    <Shuffle className="w-12 h-12 text-[#FF69B4]" />
                  ) : (
                    getActionIcon(currentAction!)
                  )}
                </div>
                <div>
                  <p
                    className={`font-serif text-lg font-medium ${mode === "freestyle" ? "text-[#FF69B4]" : "text-[#D4AF37]"}`}
                  >
                    {mode === "freestyle"
                      ? "开始创意调制"
                      : getActionLabel(currentAction!)}
                  </p>
                  <p className="text-[#FFF8E7]/50 text-xs mt-1">
                    {mode === "freestyle"
                      ? "摇晃调酒壶完成创作"
                      : getActionHint(currentAction!)}
                  </p>
                </div>
                <Play
                  className={`w-8 h-8 group-hover:translate-x-1 transition-transform ${mode === "freestyle" ? "text-[#FF69B4]" : "text-[#D4AF37]"}`}
                />
              </button>
            )}
          </>
        )}

        {phase === "mixing" && currentAction && currentAction !== "build" && (
          <div
            ref={actionAreaRef}
            onMouseDown={handleActionStart}
            className={`flex-1 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-3 transition-all cursor-grab active:cursor-grabbing select-none ${
              isPerforming
                ? mode === "freestyle"
                  ? "border-[#FF69B4] bg-[#FF69B4]/10"
                  : "border-[#D4AF37] bg-[#D4AF37]/10"
                : mode === "freestyle"
                  ? "border-[#FF69B4]/40 bg-[#1a0f0a]/40 hover:border-[#FF69B4]/70"
                  : "border-[#D4AF37]/40 bg-[#1a0f0a]/40 hover:border-[#D4AF37]/70"
            }`}
          >
            <div className={`text-5xl ${isPerforming ? "animate-bounce" : ""}`}>
              {mode === "freestyle" ? (
                <Sparkles className="w-12 h-12 text-[#FF69B4]" />
              ) : (
                getActionIcon(currentAction)
              )}
            </div>
            <p
              className={`font-serif text-lg ${mode === "freestyle" ? "text-[#FF69B4]" : "text-[#D4AF37]"}`}
            >
              {mode === "freestyle"
                ? "按住鼠标快速摇晃"
                : getActionHint(currentAction)}
            </p>
            <p className="text-[#FFF8E7]/50 text-xs">按住鼠标开始调制</p>
          </div>
        )}

        {phase === "mixing" && currentAction === "build" && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-[#D4AF37]/30 bg-[#1a0f0a]/40">
            <div className="text-5xl">{getActionIcon(currentAction)}</div>
            <p className="text-[#D4AF37] font-serif text-lg">调制中...</p>
          </div>
        )}

        {phase === "mixing" && mixProgress >= 100 && (
          <button
            onClick={handleFinish}
            className={`w-full py-4 rounded-xl font-serif text-lg font-bold hover:shadow-lg transition-all animate-pulse ${
              mode === "freestyle"
                ? "bg-gradient-to-r from-[#FF69B4] to-[#9370DB] text-white hover:shadow-[#FF69B4]/30"
                : "bg-gradient-to-r from-[#D4AF37] to-[#FFD700] text-[#1a0f0a] hover:shadow-[#D4AF37]/30"
            }`}
          >
            {mode === "freestyle"
              ? "✨ 诞生你的创意鸡尾酒！"
              : "🍸 倒入酒杯，完成鸡尾酒！"}
          </button>
        )}

        {phase === "finished" && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
            <p
              className={`font-serif text-lg ${mode === "freestyle" ? "text-[#FF69B4]" : "text-[#D4AF37]"}`}
            >
              ✨ 已完成
            </p>
            <p className="text-[#FFF8E7]/50 text-xs mt-1">
              可在右侧查看成品详情
            </p>
          </div>
        )}

        {phase === "selecting" && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-[#FFF8E7]/30">
            <span className="text-4xl mb-2">🍹</span>
            <p className="text-sm">请选择配方或自由创作模式</p>
          </div>
        )}
      </div>
    </div>
  );
}
