export interface Infant {
  name: string;
  birthDate: string; // YYYY-MM-DD
  gender: "male" | "female";
}

export type ImmunizationStatus = "done" | "pending";
export type ImmunizationType = "wajib" | "opsional";

export interface ImmunizationRecord {
  id: string;
  name: string;
  ageMonths: number;
  type: ImmunizationType;
  notes: string;
  diseasePrevented: string;
  status: ImmunizationStatus;
  scheduledDate?: string; // Calculated based on birthDate
}

export interface GrowthRecord {
  id: string;
  date: string;
  weight: number; // in kg
  height: number; // in cm
  ageMonths: number;
  weightStatus?: string;
  heightStatus?: string;
  weightForHeightStatus?: string;
  empatheticExplanation?: string;
  recommendations?: string[];
  isAiFallback?: boolean;
}

export interface MilestoneItem {
  id: string;
  ageCategory: string; // "0-3 Bulan", "3-6 Bulan", "6-9 Bulan", "9-12 Bulan", "12-18 Bulan", "18-24 Bulan"
  ageMonthsMin: number;
  ageMonthsMax: number;
  category: "Motorik Kasar" | "Motorik Halus" | "Bahasa & Bicara" | "Sosial & Kemandirian";
  description: string;
  example: string;
  completed: boolean;
}
