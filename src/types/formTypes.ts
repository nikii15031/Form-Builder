export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "radio"
  | "checkbox"
  | "date";

export interface ValidationRule {
  required?: boolean;
  minLength?: number | null;
  maxLength?: number | null;
  email?: boolean;
  passwordRule?: boolean; // minimum 8 chars + number - example
}

export interface DerivedField {
  parents: string[]; // field ids
  formula: string; // JS expression string that has access to `values` object; e.g. "(() => { const dob = values['dob']; if(!dob) return ''; return new Date().getFullYear() - new Date(dob).getFullYear(); })()"
}

export interface FieldConfig {
  id: string;
  type: FieldType;
  label: string;
  defaultValue?: string;
  options?: string[]; // for select/radio/checkbox
  validation?: ValidationRule;
  derived?: DerivedField | null;
}

export interface FormSchema {
  name: string;
  createdAt: string; // ISO
  fields: FieldConfig[];
}
