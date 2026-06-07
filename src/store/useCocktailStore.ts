import { create } from "zustand";
import {
  CocktailState,
  AddedIngredient,
  Recipe,
  Ingredient,
  GameMode,
  BarConfig,
  DecorItem,
} from "../types";
import { recipes } from "../data/recipes";
import { calculateScore, calculateFreestyleScore } from "../utils/scoring";
import { allDecorations } from "../data/decorations";

const initialUnlocked = recipes
  .filter((r: Recipe) => !r.isHidden)
  .map((r: Recipe) => r.id);

const initialUnlockedDecor = allDecorations
  .filter((d: DecorItem) => d.cost === 0)
  .map((d: DecorItem) => d.id);

const initialBarConfig: BarConfig = {
  glassId: "glass-default",
  garnishIds: ["garnish-none"],
  backgroundId: "bg-classic",
};

interface CocktailActions {
  setMode: (mode: GameMode) => void;
  selectRecipe: (recipeId: string) => void;
  startFreestyle: () => void;
  addIngredient: (ingredient: Ingredient) => void;
  removeIngredient: (ingredientId: string) => void;
  updateIngredientAmount: (ingredientId: string, amount: number) => void;
  startMixing: () => void;
  updateMixProgress: (progress: number) => void;
  updateShakeOffset: (offset: { x: number; y: number }) => void;
  finishCocktail: () => void;
  finishFreestyle: () => void;
  resetGame: () => void;
  clearShaker: () => void;
  unlockDecor: (decorId: string) => boolean;
  setBarGlass: (glassId: string) => void;
  setBarGarnish: (garnishId: string) => void;
  setBarBackground: (backgroundId: string) => void;
  toggleDecorShop: (show?: boolean) => void;
}

const STORAGE_KEY = "cocktail-bar-progress";

interface SavedProgress {
  unlockedRecipes: string[];
  completedRecipes: string[];
  points: number;
  unlockedDecor: string[];
  barConfig: BarConfig;
}

function loadProgress(): SavedProgress {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        unlockedRecipes: parsed.unlockedRecipes ?? initialUnlocked,
        completedRecipes: parsed.completedRecipes ?? [],
        points: parsed.points ?? 0,
        unlockedDecor: parsed.unlockedDecor ?? initialUnlockedDecor,
        barConfig: parsed.barConfig ?? initialBarConfig,
      };
    }
  } catch {
    // ignore
  }
  return {
    unlockedRecipes: initialUnlocked,
    completedRecipes: [],
    points: 0,
    unlockedDecor: initialUnlockedDecor,
    barConfig: initialBarConfig,
  };
}

function saveProgress(progress: SavedProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

const savedProgress = loadProgress();

export const useCocktailStore = create<CocktailState & CocktailActions>(
  (set, get) => ({
    mode: "recipe",
    currentRecipeId: null,
    addedIngredients: [],
    phase: "selecting",
    isMixing: false,
    mixProgress: 0,
    shakeOffset: { x: 0, y: 0 },
    score: null,
    unlockedRecipes: savedProgress.unlockedRecipes,
    completedRecipes: savedProgress.completedRecipes,
    points: savedProgress.points,
    unlockedDecor: savedProgress.unlockedDecor,
    barConfig: savedProgress.barConfig,
    showDecorShop: false,

    setMode: (mode) => {
      set({
        mode,
        currentRecipeId: null,
        addedIngredients: [],
        phase: "selecting",
        isMixing: false,
        mixProgress: 0,
        shakeOffset: { x: 0, y: 0 },
        score: null,
      });
    },

    selectRecipe: (recipeId) => {
      set({
        mode: "recipe",
        currentRecipeId: recipeId,
        phase: "adding",
        addedIngredients: [],
        isMixing: false,
        mixProgress: 0,
        shakeOffset: { x: 0, y: 0 },
        score: null,
      });
    },

    startFreestyle: () => {
      set({
        mode: "freestyle",
        currentRecipeId: null,
        phase: "adding",
        addedIngredients: [],
        isMixing: false,
        mixProgress: 0,
        shakeOffset: { x: 0, y: 0 },
        score: null,
      });
    },

    addIngredient: (ingredient) => {
      const { addedIngredients } = get();
      const existing = addedIngredients.find((a) => a.id === ingredient.id);
      if (existing) {
        set({
          addedIngredients: addedIngredients.map((a) =>
            a.id === ingredient.id
              ? { ...a, amount: a.amount + ingredient.defaultAmount }
              : a,
          ),
        });
      } else {
        const newIngredient: AddedIngredient = {
          ...ingredient,
          amount: ingredient.defaultAmount,
          order: addedIngredients.length,
        };
        set({ addedIngredients: [...addedIngredients, newIngredient] });
      }
    },

    removeIngredient: (ingredientId) => {
      const { addedIngredients } = get();
      set({
        addedIngredients: addedIngredients
          .filter((a) => a.id !== ingredientId)
          .map((a, idx) => ({ ...a, order: idx })),
      });
    },

    updateIngredientAmount: (ingredientId, amount) => {
      const { addedIngredients } = get();
      set({
        addedIngredients: addedIngredients.map((a) =>
          a.id === ingredientId ? { ...a, amount: Math.max(0, amount) } : a,
        ),
      });
    },

    startMixing: () => {
      set({
        phase: "mixing",
        isMixing: true,
        mixProgress: 0,
        shakeOffset: { x: 0, y: 0 },
      });
    },

    updateMixProgress: (progress) => {
      set({ mixProgress: Math.min(100, Math.max(0, progress)) });
    },

    updateShakeOffset: (offset) => {
      set({ shakeOffset: offset });
    },

    finishCocktail: () => {
      const {
        currentRecipeId,
        addedIngredients,
        completedRecipes,
        unlockedRecipes,
        points,
      } = get();
      const recipe = recipes.find((r: Recipe) => r.id === currentRecipeId);
      if (!recipe) return;

      const scoreResult = calculateScore(recipe, addedIngredients);
      let newCompleted = completedRecipes;
      let newUnlocked = unlockedRecipes;

      if (!completedRecipes.includes(recipe.id)) {
        newCompleted = [...completedRecipes, recipe.id];
      }

      const hiddenRecipes = recipes.filter((r: Recipe) => r.isHidden);
      for (const hidden of hiddenRecipes) {
        if (!unlockedRecipes.includes(hidden.id)) {
          if (hidden.id === "whiskey-sour" && newCompleted.length >= 3) {
            newUnlocked = [...newUnlocked, hidden.id];
            scoreResult.unlockedRecipeId = hidden.id;
          }
          if (hidden.id === "espresso-martini" && newCompleted.length >= 5) {
            newUnlocked = [...newUnlocked, hidden.id];
            scoreResult.unlockedRecipeId = hidden.id;
          }
        }
      }

      const earnedPoints = Math.round(scoreResult.score / 2);
      const newPoints = points + earnedPoints;

      const newProgress = {
        unlockedRecipes: newUnlocked,
        completedRecipes: newCompleted,
        points: newPoints,
        unlockedDecor: get().unlockedDecor,
        barConfig: get().barConfig,
      };
      saveProgress(newProgress);

      set({
        phase: "finished",
        isMixing: false,
        shakeOffset: { x: 0, y: 0 },
        score: scoreResult,
        completedRecipes: newCompleted,
        unlockedRecipes: newUnlocked,
        points: newPoints,
      });
    },

    finishFreestyle: () => {
      const { addedIngredients, points } = get();
      const scoreResult = calculateFreestyleScore(addedIngredients);

      const earnedPoints = Math.round(scoreResult.score / 2) + 10;
      const newPoints = points + earnedPoints;

      const newProgress = {
        unlockedRecipes: get().unlockedRecipes,
        completedRecipes: get().completedRecipes,
        points: newPoints,
        unlockedDecor: get().unlockedDecor,
        barConfig: get().barConfig,
      };
      saveProgress(newProgress);

      set({
        phase: "finished",
        isMixing: false,
        shakeOffset: { x: 0, y: 0 },
        score: scoreResult,
        points: newPoints,
      });
    },

    resetGame: () => {
      set({
        mode: "recipe",
        currentRecipeId: null,
        addedIngredients: [],
        phase: "selecting",
        isMixing: false,
        mixProgress: 0,
        shakeOffset: { x: 0, y: 0 },
        score: null,
      });
    },

    clearShaker: () => {
      set({
        addedIngredients: [],
        isMixing: false,
        mixProgress: 0,
        shakeOffset: { x: 0, y: 0 },
        score: null,
      });
    },

    unlockDecor: (decorId) => {
      const { points, unlockedDecor } = get();
      const decor = allDecorations.find((d) => d.id === decorId);
      if (!decor) return false;
      if (unlockedDecor.includes(decorId)) return false;
      if (points < decor.cost) return false;

      const newPoints = points - decor.cost;
      const newUnlockedDecor = [...unlockedDecor, decorId];

      const newProgress = {
        unlockedRecipes: get().unlockedRecipes,
        completedRecipes: get().completedRecipes,
        points: newPoints,
        unlockedDecor: newUnlockedDecor,
        barConfig: get().barConfig,
      };
      saveProgress(newProgress);

      set({
        points: newPoints,
        unlockedDecor: newUnlockedDecor,
      });
      return true;
    },

    setBarGlass: (glassId) => {
      const { unlockedDecor, barConfig } = get();
      if (!unlockedDecor.includes(glassId)) return;
      const newConfig = { ...barConfig, glassId };
      const newProgress = {
        unlockedRecipes: get().unlockedRecipes,
        completedRecipes: get().completedRecipes,
        points: get().points,
        unlockedDecor: get().unlockedDecor,
        barConfig: newConfig,
      };
      saveProgress(newProgress);
      set({ barConfig: newConfig });
    },

    setBarGarnish: (garnishId) => {
      const { unlockedDecor, barConfig } = get();
      if (!unlockedDecor.includes(garnishId)) return;
      const newGarnishIds = barConfig.garnishIds.includes(garnishId)
        ? barConfig.garnishIds.filter((id) => id !== garnishId)
        : [
            ...barConfig.garnishIds.filter((id) => id !== "garnish-none"),
            garnishId,
          ];

      const finalGarnishIds =
        newGarnishIds.length === 0 ? ["garnish-none"] : newGarnishIds;

      const newConfig = { ...barConfig, garnishIds: finalGarnishIds };
      const newProgress = {
        unlockedRecipes: get().unlockedRecipes,
        completedRecipes: get().completedRecipes,
        points: get().points,
        unlockedDecor: get().unlockedDecor,
        barConfig: newConfig,
      };
      saveProgress(newProgress);
      set({ barConfig: newConfig });
    },

    setBarBackground: (backgroundId) => {
      const { unlockedDecor, barConfig } = get();
      if (!unlockedDecor.includes(backgroundId)) return;
      const newConfig = { ...barConfig, backgroundId };
      const newProgress = {
        unlockedRecipes: get().unlockedRecipes,
        completedRecipes: get().completedRecipes,
        points: get().points,
        unlockedDecor: get().unlockedDecor,
        barConfig: newConfig,
      };
      saveProgress(newProgress);
      set({ barConfig: newConfig });
    },

    toggleDecorShop: (show) => {
      if (show !== undefined) {
        set({ showDecorShop: show });
      } else {
        set({ showDecorShop: !get().showDecorShop });
      }
    },
  }),
);
