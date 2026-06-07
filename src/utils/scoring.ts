import { Recipe, AddedIngredient, ScoreResult } from "../types";
import {
  creativeNamePrefixes,
  creativeNamePrefixesEn,
  creativeNameSuffixes,
  creativeNameSuffixesEn,
  creativeDescriptions,
} from "../data/decorations";

export function calculateScore(
  recipe: Recipe,
  addedIngredients: AddedIngredient[],
): ScoreResult {
  const requiredIds = recipe.ingredients.map((r) => r.ingredientId);

  let missingCount = 0;
  let extraCount = 0;
  let amountAccuracy = 0;
  let amountCount = 0;

  for (const req of recipe.ingredients) {
    const added = addedIngredients.find((a) => a.id === req.ingredientId);
    if (!added) {
      missingCount++;
    } else {
      const diff = Math.abs(added.amount - req.amount);
      const maxDiff = req.tolerance * 2;
      const ingredientAccuracy = Math.max(0, 1 - diff / maxDiff);
      amountAccuracy += ingredientAccuracy;
      amountCount++;
    }
  }

  for (const added of addedIngredients) {
    if (!requiredIds.includes(added.id)) {
      extraCount++;
    }
  }

  const baseIngredientScore =
    amountCount > 0 ? (amountAccuracy / amountCount) * 60 : 0;
  const missingPenalty = missingCount * 15;
  const extraPenalty = extraCount * 10;
  const finalIngredientScore = Math.max(
    0,
    baseIngredientScore - missingPenalty - extraPenalty,
  );

  const completenessScore =
    amountCount === recipe.ingredients.length && extraCount === 0 ? 20 : 0;

  const totalRequired = requiredIds.length + extraCount;
  const matchedCount = amountCount;
  const overallAccuracy = totalRequired > 0 ? matchedCount / totalRequired : 0;

  const techniqueScore = 20;
  const score = Math.round(
    finalIngredientScore + completenessScore + techniqueScore,
  );
  const maxScore = 100;
  const accuracy = Math.round(overallAccuracy * 100);

  return {
    score,
    maxScore,
    accuracy,
  };
}

export function canProceedToMix(
  recipe: Recipe,
  addedIngredients: AddedIngredient[],
): boolean {
  for (const req of recipe.ingredients) {
    const added = addedIngredients.find((a) => a.id === req.ingredientId);
    if (!added) return false;
    if (Math.abs(added.amount - req.amount) > req.tolerance * 3) return false;
  }
  return true;
}

export function getIngredientStatus(
  ingredientId: string,
  recipe: Recipe,
  addedIngredients: AddedIngredient[],
): "missing" | "correct" | "wrong" | "extra" | undefined {
  const inRecipe = recipe.ingredients.find(
    (r) => r.ingredientId === ingredientId,
  );
  const added = addedIngredients.find((a) => a.id === ingredientId);

  if (inRecipe && !added) return "missing";
  if (inRecipe && added) {
    const diff = Math.abs(added.amount - inRecipe.amount);
    return diff <= inRecipe.tolerance ? "correct" : "wrong";
  }
  if (!inRecipe && added) return "extra";
  return undefined;
}

function generateCreativeName(addedIngredients: AddedIngredient[]): {
  name: string;
  nameEn: string;
} {
  if (addedIngredients.length === 0) {
    return { name: "神秘之水", nameEn: "Mystery Elixir" };
  }

  const hasSpirit = addedIngredients.some((i) => i.type === "spirit");
  const hasJuice = addedIngredients.some((i) => i.type === "juice");
  const hasLiqueur = addedIngredients.some((i) => i.type === "liqueur");
  const hasSyrup = addedIngredients.some((i) => i.type === "syrup");
  const hasGarnish = addedIngredients.some((i) => i.type === "garnish");

  const prefixIdx = Math.floor(Math.random() * creativeNamePrefixes.length);
  const suffixIdx = Math.floor(Math.random() * creativeNameSuffixes.length);

  let prefix = creativeNamePrefixes[prefixIdx];
  let suffix = creativeNameSuffixes[suffixIdx];
  let prefixEn = creativeNamePrefixesEn[prefixIdx];
  let suffixEn = creativeNameSuffixesEn[suffixIdx];

  if (hasJuice && !hasSpirit) {
    const juicePrefixes = ["清新", "鲜果", "阳光", "热带", "蜜语", "夏日"];
    const juicePrefixesEn = [
      "Fresh",
      "Fruity",
      "Sunny",
      "Tropical",
      "Honey",
      "Summer",
    ];
    const idx = Math.floor(Math.random() * juicePrefixes.length);
    prefix = juicePrefixes[idx];
    prefixEn = juicePrefixesEn[idx];
  }

  if (hasLiqueur && hasSpirit) {
    const elegantPrefixes = ["魅惑", "夜色", "醇厚", "烈焰", "爵士"];
    const elegantPrefixesEn = ["Enchanting", "Night", "Rich", "Fiery", "Jazzy"];
    const idx = Math.floor(Math.random() * elegantPrefixes.length);
    prefix = elegantPrefixes[idx];
    prefixEn = elegantPrefixesEn[idx];
  }

  if (hasSyrup) {
    const sweetSuffixes = ["甜心", "蜜语", "甜蜜", "梦境"];
    const sweetSuffixesEn = ["Sweetheart", "Honey", "Sweet", "Dream"];
    const idx = Math.floor(Math.random() * sweetSuffixes.length);
    suffix = sweetSuffixes[idx];
    suffixEn = sweetSuffixesEn[idx];
  }

  if (hasGarnish && addedIngredients.some((i) => i.id === "mint")) {
    prefix = "薄荷";
    prefixEn = "Mint";
  }

  return {
    name: `${prefix}${suffix}`,
    nameEn: `${prefixEn} ${suffixEn}`,
  };
}

function generateCreativeDescription(
  addedIngredients: AddedIngredient[],
): string {
  if (addedIngredients.length === 0) {
    return "一杯纯粹的创作，等待你赋予它意义。";
  }
  const descIdx = Math.floor(Math.random() * creativeDescriptions.length);
  return creativeDescriptions[descIdx];
}

function calculateCreativityScore(addedIngredients: AddedIngredient[]): number {
  if (addedIngredients.length === 0) return 0;

  const uniqueTypes = new Set(addedIngredients.map((i) => i.type)).size;
  const varietyScore = Math.min(30, uniqueTypes * 8);

  const unusualCombos =
    addedIngredients.length >= 4 ? 15 : addedIngredients.length * 3;

  return Math.min(35, varietyScore + unusualCombos);
}

function calculateBalanceScore(addedIngredients: AddedIngredient[]): number {
  if (addedIngredients.length === 0) return 0;

  const totalAmount = addedIngredients.reduce((sum, i) => sum + i.amount, 0);
  const spiritAmount = addedIngredients
    .filter((i) => i.type === "spirit")
    .reduce((sum, i) => sum + i.amount, 0);
  const sweetAmount = addedIngredients
    .filter((i) => i.type === "syrup" || i.type === "liqueur")
    .reduce((sum, i) => sum + i.amount, 0);
  const acidAmount = addedIngredients
    .filter((i) => i.type === "juice")
    .reduce((sum, i) => sum + i.amount, 0);

  let balance = 20;

  if (spiritAmount > 0) {
    const spiritRatio = spiritAmount / totalAmount;
    if (spiritRatio >= 0.2 && spiritRatio <= 0.5) {
      balance += 15;
    } else if (spiritRatio > 0.7) {
      balance += 5;
    }
  }

  if (sweetAmount > 0 && acidAmount > 0) {
    const ratio =
      Math.min(sweetAmount, acidAmount) / Math.max(sweetAmount, acidAmount);
    balance += Math.round(ratio * 10);
  }

  return Math.min(35, balance);
}

function calculatePresentationScore(
  addedIngredients: AddedIngredient[],
): number {
  if (addedIngredients.length === 0) return 0;

  let score = 15;

  const hasGarnish = addedIngredients.some((i) => i.type === "garnish");
  if (hasGarnish) score += 10;

  const colors = addedIngredients.map((i) => i.color);
  if (colors.length >= 2) score += 5;

  return Math.min(30, score);
}

export function calculateFreestyleScore(
  addedIngredients: AddedIngredient[],
): ScoreResult {
  const creativity = calculateCreativityScore(addedIngredients);
  const balance = calculateBalanceScore(addedIngredients);
  const presentation = calculatePresentationScore(addedIngredients);

  const totalScore = creativity + balance + presentation;
  const { name, nameEn } = generateCreativeName(addedIngredients);
  const description = generateCreativeDescription(addedIngredients);

  return {
    score: totalScore,
    maxScore: 100,
    accuracy: Math.round((totalScore / 100) * 100),
    creativeName: name,
    creativeNameEn: nameEn,
    creativeDescription: description,
    creativityScore: creativity,
    balanceScore: balance,
    presentationScore: presentation,
  };
}

export function canProceedToFreestyleMix(
  addedIngredients: AddedIngredient[],
): boolean {
  return addedIngredients.length >= 2;
}

export function getMixedColor(addedIngredients: AddedIngredient[]): string {
  if (addedIngredients.length === 0) return "#D4AF37";

  const totalAmount = addedIngredients.reduce((sum, i) => sum + i.amount, 0);
  if (totalAmount === 0) return "#D4AF37";

  let r = 0,
    g = 0,
    b = 0;
  for (const ing of addedIngredients) {
    const weight = ing.amount / totalAmount;
    const hex = ing.color.replace("#", "");
    r += parseInt(hex.substring(0, 2), 16) * weight;
    g += parseInt(hex.substring(2, 4), 16) * weight;
    b += parseInt(hex.substring(4, 6), 16) * weight;
  }

  return `#${Math.round(r).toString(16).padStart(2, "0")}${Math.round(g).toString(16).padStart(2, "0")}${Math.round(b).toString(16).padStart(2, "0")}`;
}
