import { normalizeCompany, computeTotalCompensation } from "./utils";

const VALID_LEVELS = ["L3", "L4", "L5", "L6", "L7"];
const VALID_LOCATIONS = [
  "Bangalore",
  "Hyderabad",
  "Mumbai",
  "Delhi",
  "Remote",
];

export interface IngestPayload {
  company: string;
  role: string;
  level: string;
  location: string;
  experience_years: number;
  base_salary: number;
  bonus?: number;
  stock?: number;
  confidence_score?: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  data?: {
    company: string;
    company_display: string;
    role: string;
    level: string;
    location: string;
    experience_years: number;
    base_salary: number;
    bonus: number;
    stock: number;
    total_compensation: number;
    confidence_score: number;
  };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function parseNumber(value: unknown): number | null {
  if (typeof value === "number" && !isNaN(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = parseFloat(value);
    if (!isNaN(parsed)) return parsed;
  }
  return null;
}

export function validateIngestPayload(body: unknown): ValidationResult {
  const errors: Record<string, string> = {};

  if (!body || typeof body !== "object") {
    return { valid: false, errors: { _form: "Invalid request body" } };
  }

  const payload = body as Record<string, unknown>;

  if (!isNonEmptyString(payload.company)) {
    errors.company = "Company is required";
  }

  if (!isNonEmptyString(payload.role)) {
    errors.role = "Role is required";
  }

  if (!isNonEmptyString(payload.level)) {
    errors.level = "Level is required";
  } else if (!VALID_LEVELS.includes(payload.level.trim())) {
    errors.level = "Level must be one of: L3, L4, L5, L6, L7";
  }

  if (!isNonEmptyString(payload.location)) {
    errors.location = "Location is required";
  } else if (!VALID_LOCATIONS.includes(payload.location.trim())) {
    errors.location =
      "Location must be one of: Bangalore, Hyderabad, Mumbai, Delhi, Remote";
  }

  const experienceYears = parseNumber(payload.experience_years);
  if (experienceYears === null) {
    errors.experience_years = "Experience years is required and must be a number";
  } else if (experienceYears < 0 || !Number.isInteger(experienceYears)) {
    errors.experience_years = "Experience years must be a non-negative integer";
  }

  const baseSalary = parseNumber(payload.base_salary);
  if (baseSalary === null) {
    errors.base_salary = "Base salary is required and must be a number";
  } else if (baseSalary <= 0) {
    errors.base_salary = "Base salary must be greater than 0";
  }

  let bonus = 0;
  if (payload.bonus !== undefined && payload.bonus !== null && payload.bonus !== "") {
    const parsedBonus = parseNumber(payload.bonus);
    if (parsedBonus === null) {
      errors.bonus = "Bonus must be a number";
    } else if (parsedBonus < 0) {
      errors.bonus = "Bonus cannot be negative";
    } else {
      bonus = parsedBonus;
    }
  }

  let stock = 0;
  if (payload.stock !== undefined && payload.stock !== null && payload.stock !== "") {
    const parsedStock = parseNumber(payload.stock);
    if (parsedStock === null) {
      errors.stock = "Stock must be a number";
    } else if (parsedStock < 0) {
      errors.stock = "Stock cannot be negative";
    } else {
      stock = parsedStock;
    }
  }

  let confidenceScore = 0.8;
  if (
    payload.confidence_score !== undefined &&
    payload.confidence_score !== null &&
    payload.confidence_score !== ""
  ) {
    const parsedConfidence = parseNumber(payload.confidence_score);
    if (parsedConfidence === null) {
      errors.confidence_score = "Confidence score must be a number";
    } else if (parsedConfidence < 0 || parsedConfidence > 1) {
      errors.confidence_score = "Confidence score must be between 0 and 1";
    } else {
      confidenceScore = parsedConfidence;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const companyDisplay = (payload.company as string).trim();
  const company = normalizeCompany(companyDisplay);

  return {
    valid: true,
    errors: {},
    data: {
      company,
      company_display: companyDisplay,
      role: (payload.role as string).trim(),
      level: (payload.level as string).trim(),
      location: (payload.location as string).trim(),
      experience_years: experienceYears!,
      base_salary: baseSalary!,
      bonus,
      stock,
      total_compensation: computeTotalCompensation(baseSalary!, bonus, stock),
      confidence_score: confidenceScore,
    },
  };
}
