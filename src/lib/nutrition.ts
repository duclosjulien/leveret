import type { IconName } from './icons';
import { C, TINTS } from './theme';

/** Protein g, calcium mg, vitamin D mcg, choline mg, omega-3 (EPA + DHA) mg. */
export type Amounts = number[];

export type Food = {
  id: string;
  name: string;
  serving: string;
  icon: IconName;
  tint: string;
  v: Amounts;
  /** Meals only: how many servings of each food go in. */
  parts?: Record<string, number>;
  /** Created by the user rather than built in. */
  mine?: boolean;
};

export type LogEntry = {
  key: string;
  foodId: string;
  name: string;
  serving: string;
  icon: IconName;
  tint: string;
  v: Amounts;
  /** Milliseconds since 1970. */
  at: number;
};

export type Day = { log: LogEntry[] };

// General US reference amounts for pregnancy, ages 19 to 50, one baby.
// Have these checked by a dietitian or midwife before relying on them.
export const NUTRIENTS = [
  { name: 'Protéines', short: 'Protéines', unit: 'g', goal: 71, limit: 0, note: 'Construisent les muscles et les tissus du bébé, et soutiennent l’augmentation du volume sanguin de la mère.' },
  { name: 'Calcium', short: 'Calcium', unit: 'mg', goal: 1000, limit: 2500, note: 'Construit les os et les dents. Les produits laitiers et les aliments enrichis sont les sources les plus faciles.' },
  { name: 'Vitamine D', short: 'Vit. D', unit: 'µg', goal: 15, limit: 100, note: 'Aide le corps à utiliser le calcium. Peu d’aliments en contiennent beaucoup, surtout les poissons gras et le lait enrichi.' },
  { name: 'Choline', short: 'Choline', unit: 'mg', goal: 450, limit: 3500, note: 'Soutient le développement du cerveau. Les œufs en sont l’une des meilleures sources.' },
  // EPA + DHA only. EFSA: 250 mg a day, plus at least 100 mg more DHA in pregnancy.
  { name: 'Oméga-3', short: 'Oméga-3', unit: 'mg', goal: 350, limit: 0, note: 'Soutiennent le cerveau et les yeux du bébé. On compte ici l’AEP et l’ADH, présents surtout dans les poissons gras. Une portion de saumon en contient pour plusieurs jours, alors un total bas certains jours n’est pas un problème.' },
];

export const DEFAULT_KG = 62;

const food = (id: string, icon: IconName, name: string, serving: string, tint: keyof typeof TINTS, v: Amounts): Food => ({ id, icon, name, serving, tint: TINTS[tint], v });

// Approximate amounts per serving. Packaged foods vary by brand.
export const BASICS: Food[] = [
  food('milk', 'milk', 'Lait', '1 verre', 'Blue', [8, 300, 2.9, 40, 0]),
  food('cereal', 'cereal', 'Céréales', '1 bol, enrichies', 'Yellow', [4, 110, 2, 10, 0]),
  food('eggs', 'eggs', 'Œufs', '2 œufs, cuits', 'Coral', [13, 56, 2, 294, 60]),
  food('yogurt', 'yogurt', 'Yogourt', '1 pot, grec', 'Lilac', [17, 190, 0, 26, 0]),
  food('orange', 'orange', 'Orange', '1 moyenne', 'Green', [1, 60, 0, 12, 0]),
  food('broccoli', 'broccoli', 'Brocoli', '1 tasse, cuit', 'Yellow', [4, 62, 0, 62, 0]),
  food('salmon', 'salmon', 'Saumon', '100 g, cuit', 'Teal', [22, 10, 12, 85, 2100]),
  food('banana', 'banana', 'Banane', '1 moyenne', 'Blue', [1, 6, 0, 12, 0]),
  food('toast', 'toast', 'Pain de blé entier', '2 tranches', 'Teal', [8, 60, 0, 16, 0]),
  food('lentils', 'lentils', 'Lentilles', '1 tasse, cuites', 'Yellow', [18, 38, 0, 65, 0]),
  food('spinach', 'spinach', 'Épinards', '½ tasse, cuits', 'Lilac', [3, 122, 0, 18, 0]),
  food('almonds', 'almonds', 'Amandes', '1 poignée', 'Green', [6, 76, 0, 15, 0]),
  food('cheese', 'cheese', 'Cheddar', '1 tranche, 28 g', 'Blue', [7, 200, 0.2, 5, 0]),
  food('chicken', 'chicken', 'Poulet', '100 g, cuit', 'Green', [31, 15, 0.1, 85, 30]),
  food('beef', 'beef', 'Bœuf maigre', '85 g, cuit', 'Blue', [22, 15, 0.1, 75, 0]),
  food('avocado', 'avocado', 'Avocat', '½ avocat', 'Coral', [2, 12, 0, 14, 0]),
  food('berries', 'berries', 'Fraises', '1 tasse', 'Blue', [1, 24, 0, 9, 0]),
  food('peanut', 'peanut', 'Beurre d’arachide', '2 c. à soupe', 'Teal', [7, 17, 0, 20, 0]),
];

export const DEFAULT_PINS = ['milk', 'cereal', 'eggs', 'yogurt', 'orange', 'broccoli', 'salmon'];

export const round = (x: number) => (x >= 20 ? Math.round(x) : Math.round(x * 10) / 10);
export const fmt = (x: number) => round(x).toLocaleString('fr-CA');

export const dayKey = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

export const proteinGoal = (kg: number) => Math.max(NUTRIENTS[0].goal, Math.round(1.1 * kg));

/** For editing: a plain number with a decimal comma. */
export const toInput = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');

export const parseAmount = (text: string) => Math.max(0, parseFloat(text.replace(',', '.')) || 0);

export const mealAmounts = (parts: Record<string, number>, foods: Food[]): Amounts =>
  NUTRIENTS.map((_, i) => foods.reduce((sum, f) => sum + f.v[i] * (parts[f.id] ?? 0), 0));

const pct = (x: number): `${number}%` => `${Math.min(100, x * 100)}%`;

export function progress(day: Day, kg: number) {
  return NUTRIENTS.map((n, i) => {
    const goal = i === 0 ? proteinGoal(kg) : n.goal;
    const got = day.log.reduce((sum, l) => sum + l.v[i], 0);
    // Tolerates floating point error, so 71 of 71 always counts as met.
    const met = got >= goal - 1e-6;
    return {
      ...n,
      goal,
      got,
      met,
      percent: Math.floor((got / goal) * 100 + 1e-6),
      fill: pct(got / goal),
      color: met ? C.foodMet : C.food,
      overLimit: n.limit > 0 && got > n.limit,
    };
  });
}

export type Progress = ReturnType<typeof progress>[number];

export function summary(items: Progress[]) {
  const met = items.filter((n) => n.met).length;
  if (met === items.length) return `Les ${met} besoins du jour sont comblés.`;
  const low = items.reduce((a, b) => (b.got / b.goal < a.got / a.goal ? b : a));
  // In French, 0 and 1 are both singular.
  const s = met > 1 ? 's' : '';
  return `${met} besoin${s} sur ${items.length} comblé${s}. Le plus en retard\u00a0: ${low.name}, encore ${fmt(low.goal - low.got)} ${low.unit}.`;
}
