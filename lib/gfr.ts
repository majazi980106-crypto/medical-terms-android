// GFR calculation logic — fully offline.
// CKD-EPI 2021 creatinine (adults, no race coefficient) and Bedside Schwartz (children <18).

export type Sex = 'male' | 'female';
export type CreatinineUnit = 'mg/dL' | 'umol/L';

export interface AdultInput {
  age: number;
  sex: Sex;
  creatinine: number;
  unit: CreatinineUnit;
}

export interface ChildInput {
  age: number;
  sex: Sex;
  heightCm: number;
  creatinine: number;
  unit: CreatinineUnit;
}

export interface GfrResult {
  eGfr: number;
  stage: 'G1' | 'G2' | 'G3a' | 'G3b' | 'G4' | 'G5';
  formula: string;
  steps: string[];
}

const UMOL_TO_MGDL = 0.011312; // 1 / 88.4

export function toMgdl(value: number, unit: CreatinineUnit): number {
  return unit === 'mg/dL' ? value : value * UMOL_TO_MGDL;
}

// CKD-EPI 2021 creatinine eGFR, no race coefficient
// eGFR = 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^age × (123 if female, 141 if male)
export function calcAdultCkdEpi2021({ age, sex, creatinine, unit }: AdultInput): GfrResult {
  const scr = toMgdl(creatinine, unit);
  const kappa = sex === 'female' ? 0.7 : 0.9;
  const alpha = sex === 'female' ? -0.241 : -0.302;

  const ratio = scr / kappa;
  const minTerm = Math.pow(Math.min(ratio, 1), alpha);
  const maxTerm = Math.pow(Math.max(ratio, 1), -1.2);
  const correct = 142 * minTerm * maxTerm * Math.pow(0.9938, age) * (sex === 'female' ? 1.142 : 1);

  return {
    eGfr: correct,
    stage: stageOf(correct),
    formula: 'CKD-EPI 2021 (کراتینین، بدون ضریب نژاد)',
    steps: [
      `کراتینین ورودی: ${creatinine} ${unit === 'mg/dL' ? 'mg/dL' : 'µmol/L'} = ${scr.toFixed(4)} mg/dL`,
      `κ = ${kappa} (جنسیت ${sex === 'female' ? 'زن' : 'مرد'})`,
      `α = ${alpha}`,
      `سن: ${age} سال`,
      `eGFR = 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^سن${sex === 'female' ? ' × 1.142' : ''}`,
      `eGFR = ${correct.toFixed(2)} mL/min/1.73m²`,
    ],
  };
}

// Bedside Schwartz: eGFR = 0.413 × height(cm) / Scr(mg/dL)
export function calcChildSchwartz({ age, sex, heightCm, creatinine, unit }: ChildInput): GfrResult {
  const scr = toMgdl(creatinine, unit);
  const eGfr = (0.413 * heightCm) / scr;

  return {
    eGfr,
    stage: stageOf(eGfr),
    formula: 'Bedside Schwartz (کودکان و نوجوانان زیر ۱۸ سال)',
    steps: [
      `کراتینین ورودی: ${creatinine} ${unit === 'mg/dL' ? 'mg/dL' : 'µmol/L'} = ${scr.toFixed(4)} mg/dL`,
      `قد: ${heightCm} سانتی‌متر`,
      `جنسیت: ${sex === 'female' ? 'زن' : 'مرد'}`,
      `eGFR = 0.413 × ${heightCm} ÷ ${scr.toFixed(4)}`,
      `eGFR = ${eGfr.toFixed(2)} mL/min/1.73m²`,
    ],
  };
}

export function stageOf(eGfr: number): GfrResult['stage'] {
  if (eGfr >= 90) return 'G1';
  if (eGfr >= 60) return 'G2';
  if (eGfr >= 45) return 'G3a';
  if (eGfr >= 30) return 'G3b';
  if (eGfr >= 15) return 'G4';
  return 'G5';
}

export const STAGE_INFO: Record<GfrResult['stage'], { label: string; description: string }> = {
  G1: {
    label: 'G1 — عملکرد طبیعی یا بالا',
    description: 'عملکرد کلیه در محدوده طبیعی است. توجه کنید که G1 به‌تنهایی به معنای بیماری مزمن کلیه نیست.',
  },
  G2: {
    label: 'G2 — کاهش خفیف',
    description: 'کاهش خفیف در عملکرد کلیه. G2 به‌تنهایی نیز به معنای بیماری مزمن کلیه نیست؛ تشخیص CKD نیازمند بررسی شواهد آسیب کلیه و تداوم یافته‌ها حداقل سه ماه است.',
  },
  G3a: {
    label: 'G3a — کاهش خفیف تا متوسط',
    description: 'کاهش خفیف تا متوسط عملکرد کلیه. توصیه می‌شود با پزشک خود درباره پیگیری و بررسی علل احتمالی صحبت کنید.',
  },
  G3b: {
    label: 'G3b — کاهش متوسط تا شدید',
    description: 'کاهش متوسط تا شدید عملکرد کلیه. پیگیری منظم و ارزیابی تخصصی توصیه می‌شود.',
  },
  G4: {
    label: 'G4 — کاهش شدید',
    description: 'کاهش شدید عملکرد کلیه. ارزیابی تخصصی نفروالوژی و برنامه‌ریزی برای درمان ضروری است.',
  },
  G5: {
    label: 'G5 — نارسایی کلیه',
    description: 'نارسایی کلیه. نیاز به ارزیابی فوری تخصصی برای درمان جایگزین عملکرد کلیه وجود دارد.',
  },
};
