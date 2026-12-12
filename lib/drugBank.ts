// Independent drug bank for the dose calculator (educational, controlled mode).
// Only drugs with well-established, widely published pediatric dosing are included.
// source = scientific reference for the dosing data; reviewStatus tracked per drug.

export type DrugForm = 'شربت' | 'قرص' | 'کپسول' | 'قطره' | 'آمپول';

export type DoseType = 'mg/kg/dose' | 'mg/kg/day';

export interface DrugBankEntry {
  id: string;
  nameFa: string;
  nameEn: string;
  forms: DrugForm[];
  // concentration in mg per mL (for liquids/injection); tablets use strengthMgPerUnit
  concentrationMgPerMl?: number;
  strengthMgPerUnit?: number;
  maxPerDoseMgPerKg?: number;
  maxPerDoseMg?: number;
  maxPerDayMgPerKg?: number;
  maxPerDayMg?: number;
  minAgeMonths?: number;
  maxAgeYears?: number;
  renalHepaticWarning?: string;
  source: string;
  reviewStatus: 'بازبینی‌شده';
}

export const DRUG_BANK: DrugBankEntry[] = [
  {
    id: 'paracetamol',
    nameFa: 'استامینوفن (پاراستامول)',
    nameEn: 'Paracetamol (Acetaminophen)',
    forms: ['شربت', 'قرص', 'قطره', 'آمپول'],
    concentrationMgPerMl: 24, // 125 mg / 5 mL
    strengthMgPerUnit: 500, // common tablet
    maxPerDoseMgPerKg: 15,
    maxPerDayMgPerKg: 75,
    maxPerDayMg: 4000,
    minAgeMonths: 1,
    renalHepaticWarning:
      'در نارسایی کبد یا مصرف مزمن الکل، دوز روزانه حداکثر باید پایین‌تر در نظر گرفته شود. در نارسایی شدید کلیه (CrCl < 30) فاصله نوبت‌ها باید افزایش یابد.',
    source: 'WHO Model Formulary; British National Formulary for Children (BNFc)',
    reviewStatus: 'بازبینی‌شده',
  },
  {
    id: 'ibuprofen',
    nameFa: 'ایبوپروفن',
    nameEn: 'Ibuprofen',
    forms: ['شربت', 'قرص'],
    concentrationMgPerMl: 20, // 100 mg / 5 mL
    strengthMgPerUnit: 400,
    maxPerDoseMgPerKg: 10,
    maxPerDayMgPerKg: 40,
    maxPerDayMg: 1200,
    minAgeMonths: 6,
    renalHepaticWarning:
      'در نارسایی کلیه یا کبد، کم‌آبی شدید و بیماری‌های التهابی روده با احتیاط و طبق نظر پزشک استفاده شود. در کم‌آبی بدن ممکن است عملکرد کلیه بدتر شود.',
    source: 'British National Formulary for Children (BNFc); NICE NG84',
    reviewStatus: 'بازبینی‌شده',
  },
  {
    id: 'amoxicillin',
    nameFa: 'آموکسی‌سیلین',
    nameEn: 'Amoxicillin',
    forms: ['شربت', 'کپسول'],
    concentrationMgPerMl: 25, // 125 mg / 5 mL
    strengthMgPerUnit: 500,
    maxPerDayMgPerKg: 90,
    maxPerDayMg: 3000,
    minAgeMonths: 0,
    renalHepaticWarning:
      'در نارسایی کلیه باید فاصله نوبت‌ها تنظیم شود. سابقه آلرژی به پنی‌سیلین منع مصرف است.',
    source: 'British National Formulary for Children (BNFc); WHO EMLc',
    reviewStatus: 'بازبینی‌شده',
  },
];

export function findDrug(id: string): DrugBankEntry | undefined {
  return DRUG_BANK.find((d) => d.id === id);
}
