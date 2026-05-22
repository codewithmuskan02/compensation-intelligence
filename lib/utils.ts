export function normalizeCompany(name: string): string {
  return name.toLowerCase().trim();
}

export function formatCurrencyLPA(amount: number): string {
  const formatted = Number.isInteger(amount)
    ? amount.toString()
    : amount.toFixed(1);
  return `₹ ${formatted} LPA`;
}

export function computeTotalCompensation(
  base: number,
  bonus: number,
  stock: number
): number {
  return Math.round((base + bonus + stock) * 10) / 10;
}

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 10) / 10;
  }
  return sorted[mid];
}

export const LEVELS = ["L3", "L4", "L5", "L6", "L7"] as const;

export const LEVEL_ORDER: Record<string, number> = {
  L3: 3,
  L4: 4,
  L5: 5,
  L6: 6,
  L7: 7,
};

export function getLevelDifference(
  level1: string,
  level2: string
): { difference: number; description: string } {
  const order1 = LEVEL_ORDER[level1] ?? 0;
  const order2 = LEVEL_ORDER[level2] ?? 0;
  const diff = order1 - order2;

  if (diff === 0) {
    return { difference: 0, description: "Same level" };
  }
  if (diff > 0) {
    return {
      difference: diff,
      description: `Salary 1 is ${diff} level(s) higher than Salary 2`,
    };
  }
  return {
    difference: Math.abs(diff),
    description: `Salary 2 is ${Math.abs(diff)} level(s) higher than Salary 1`,
  };
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
