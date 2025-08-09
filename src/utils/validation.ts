import type { ValidationRule } from "../types/formTypes";

export function validateSingle(value: unknown, rule?: ValidationRule): string | null {
  if (!rule) return null;
  const v = value ?? "";
  if (rule.required && (v === "" || v === null || v === undefined || (Array.isArray(v) && v.length === 0))) {
    return "This field is required";
  }
  if (rule.minLength && typeof v === "string" && v.length < rule.minLength) {
    return `Minimum length ${rule.minLength}`;
  }
  if (rule.maxLength && typeof v === "string" && v.length > rule.maxLength) {
    return `Maximum length ${rule.maxLength}`;
  }
  if (rule.email && typeof v === "string") {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(v)) return "Enter a valid email";
  }
  if (rule.passwordRule && typeof v === "string") {
    if (v.length < 8 || !/\d/.test(v)) return "Password must be ≥8 chars and include a number";
  }
  return null;
}
