import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const COMPANIES = [
  "Google",
  "Microsoft",
  "Amazon",
  "Meta",
  "Apple",
  "Flipkart",
  "Swiggy",
  "Zomato",
  "Zepto",
  "PhonePe",
  "Razorpay",
  "CRED",
  "Meesho",
  "Groww",
  "Paytm",
  "Ola",
  "Byju's",
  "Unacademy",
  "Infosys",
  "TCS",
  "Wipro",
];

const ROLES = [
  "Software Engineer",
  "Senior Software Engineer",
  "Staff Engineer",
  "Engineering Manager",
  "Data Engineer",
  "Product Manager",
  "DevOps Engineer",
];

const LEVELS = ["L3", "L4", "L5", "L6", "L7"];

const LOCATIONS = [
  "Bangalore",
  "Hyderabad",
  "Mumbai",
  "Delhi",
  "Remote",
];

type LevelRange = {
  base: [number, number];
  bonus: [number, number];
  stock: [number, number];
  exp: [number, number];
};

const LEVEL_RANGES: Record<string, LevelRange> = {
  L3: { base: [12, 20], bonus: [1, 3], stock: [2, 5], exp: [0, 3] },
  L4: { base: [20, 35], bonus: [3, 8], stock: [5, 15], exp: [3, 7] },
  L5: { base: [35, 60], bonus: [8, 15], stock: [15, 30], exp: [7, 12] },
  L6: { base: [60, 100], bonus: [15, 30], stock: [30, 60], exp: [12, 18] },
  L7: { base: [100, 180], bonus: [30, 60], stock: [60, 120], exp: [15, 25] },
};

function randomInRange(min: number, max: number): number {
  return Math.round((min + Math.random() * (max - min)) * 10) / 10;
}

function normalizeCompany(name: string): string {
  return name.toLowerCase().trim();
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function computeTotal(base: number, bonus: number, stock: number): number {
  return Math.round((base + bonus + stock) * 10) / 10;
}

function generateEntry() {
  const company_display = pick(COMPANIES);
  const level = pick(LEVELS);
  const range = LEVEL_RANGES[level];
  const base_salary = randomInRange(range.base[0], range.base[1]);
  const bonus = randomInRange(range.bonus[0], range.bonus[1]);
  const stock = randomInRange(range.stock[0], range.stock[1]);
  const experience_years = Math.floor(
    randomInRange(range.exp[0], range.exp[1])
  );

  return {
    company: normalizeCompany(company_display),
    company_display,
    role: pick(ROLES),
    level,
    location: pick(LOCATIONS),
    experience_years,
    base_salary,
    bonus,
    stock,
    total_compensation: computeTotal(base_salary, bonus, stock),
    confidence_score: Math.round((0.7 + Math.random() * 0.25) * 100) / 100,
  };
}

function duplicateKey(entry: {
  company: string;
  role: string;
  level: string;
  location: string;
  base_salary: number;
}): string {
  return [
    entry.company,
    entry.role,
    entry.level,
    entry.location,
    String(entry.base_salary),
  ].join("|");
}

async function main(): Promise<void> {
  console.log("Seeding database...");

  await prisma.salary.deleteMany();

  const entries = [];
  const seen = new Set<string>();

  while (entries.length < 75) {
    const entry = generateEntry();
    const key = duplicateKey(entry);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    entries.push(entry);
  }

  const result = await prisma.salary.createMany({ data: entries });

  console.log(`Seeded ${result.count} salary entries.`);
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
