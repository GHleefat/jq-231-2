export type IngredientType =
  | "spirit"
  | "liqueur"
  | "juice"
  | "syrup"
  | "garnish"
  | "other";

export interface Ingredient {
  id: string;
  name: string;
  nameEn: string;
  type: IngredientType;
  color: string;
  icon: string;
  defaultAmount: number;
}

export interface AddedIngredient extends Ingredient {
  amount: number;
  order: number;
}

export interface RecipeIngredient {
  ingredientId: string;
  amount: number;
  tolerance: number;
}

export type MixAction = "shake" | "stir" | "build";

export interface Recipe {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  ingredients: RecipeIngredient[];
  action: MixAction;
  actionTarget: number;
  glassType: string;
  color: string;
  garnish: string;
  isHidden?: boolean;
  unlockCondition?: string;
  difficulty: "easy" | "medium" | "hard";
}

export type GamePhase = "selecting" | "adding" | "mixing" | "finished";

export type GameMode = "recipe" | "freestyle";

export interface ScoreResult {
  score: number;
  maxScore: number;
  accuracy: number;
  unlockedRecipeId?: string;
  creativeName?: string;
  creativeNameEn?: string;
  creativeDescription?: string;
  creativityScore?: number;
  balanceScore?: number;
  presentationScore?: number;
}

export type DecorCategory = "glass" | "garnish" | "background";

export interface DecorItem {
  id: string;
  name: string;
  nameEn: string;
  category: DecorCategory;
  icon: string;
  cost: number;
  description: string;
  style?: string;
}

export interface GlassDecor extends DecorItem {
  category: "glass";
  glassType: string;
}

export interface GarnishDecor extends DecorItem {
  category: "garnish";
  position: "rim" | "inside" | "side";
}

export interface BackgroundDecor extends DecorItem {
  category: "background";
  gradient: string;
  pattern?: string;
}

export interface BarConfig {
  glassId: string;
  garnishIds: string[];
  backgroundId: string;
}

export interface CocktailState {
  mode: GameMode;
  currentRecipeId: string | null;
  addedIngredients: AddedIngredient[];
  phase: GamePhase;
  isMixing: boolean;
  mixProgress: number;
  shakeOffset: { x: number; y: number };
  score: ScoreResult | null;
  unlockedRecipes: string[];
  completedRecipes: string[];
  points: number;
  unlockedDecor: string[];
  barConfig: BarConfig;
  showDecorShop: boolean;
}
