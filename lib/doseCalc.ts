// Educational dose calculation with safety checks. Fully offline.
import { DoseType, DrugBankEntry } from './drugBank';

export type CalculationMode = 'educational' | 'controlled';

export interface DoseInput {
  mode: CalculationMode;
  drug?: DrugBankEntry;
  drugName?: string;
  ageYears: number;
  weightKg: number;
  doseType: DoseType;
  mgPerKg: number;
  dosesPerDay?: number;
  form?: string;
  concentrationMgPerMl?: number;
  strengthMgPerUnit?: number;
  maxPerDoseMgPerKg?: number;
  maxPerDayMgPerKg?: number;
  maxPerDayMg?: number;
}

export interface DoseResult {
  totalMg?: number;
  perDoseMg: number;
  perDayMg: number;
  mlPerDose?: number;
  mlPerDay?: number;
  unitsPerDose?: number;
  formulaText: string;
  warnings: string[];
  exceedsMaxDose?: boolean;
  exceedsMaxDay?: boolean;
  ageRestricted?: boolean;
  verified?: boolean;
}

export function calculateDose(input: DoseInput): { ok: true; result: DoseResult } | { ok: false; error: string } {
  const warnings: string[] = [];
  const { mode, ageYears, weightKg, doseType, mgPerKg } = input;

  if (!Number.isFinite(ageYears) || ageYears < 0 || ageYears > 120) {
    return { ok: false, error: 'لطفاً سن معتبر (۰ تا ۱۲۰ سال) وارد کنید.' };
  }
  if (!Number.isFinite(weightKg) || weightKg <= 0 || weightKg > 300) {
    return { ok: false, error: 'لطفاً وزن معتبر (بین ۱ تا ۳۰۰ کیلوگرم) وارد کنید.' };
  }
  if (!Number.isFinite(mgPerKg) || mgPerKg <= 0) {
    return { ok: false, error: 'لطفاً مقدار دوز معتبر بر حسب mg/kg وارد کنید.' };
  }

  const isControlled = mode === 'controlled';
  const drug = input.drug;

  if (isControlled && !drug) {
    return { ok: false, error: 'در حالت دارویی کنترل‌شده، انتخاب دارو از بانک دارویی الزامی است.' };
  }

  const verified = isControlled && !!drug;
  if (verified && drug) {
    // Age restrictions
    if (drug.minAgeMonths !== undefined && ageYears * 12 < drug.minAgeMonths) {
      return {
        ok: false,
        error: `این دارو برای سن کمتر از ${drug.minAgeMonths} ماه توصیه نمی‌شود. محاسبه متوقف شد.`,
      };
    }
    if (drug.maxAgeYears !== undefined && ageYears > drug.maxAgeYears) {
      return { ok: false, error: `این دارو برای سن بالاتر از ${drug.maxAgeYears} سال کاربرد ندارد.` };
    }
    if (drug.renalHepaticWarning) warnings.push(drug.renalHepaticWarning);
  }

  // Core calculation
  let perDoseMg: number;
  let perDayMg: number;
  let totalMg: number | undefined;
  let formulaText: string;

  if (doseType === 'mg/kg/dose') {
    perDoseMg = mgPerKg * weightKg;
    if (!input.dosesPerDay || input.dosesPerDay < 1) {
      if (isControlled) {
        return { ok: false, error: 'برای حالت mg/kg/dose، تعداد نوبت مصرف در روز الزامی است.' };
      }
      perDayMg = 0;
      formulaText = `دوز هر نوبت = ${mgPerKg} mg/kg × ${weightKg} kg = ${perDoseMg.toFixed(2)} mg`;
    } else {
      perDayMg = perDoseMg * input.dosesPerDay;
      formulaText =
        `دوز هر نوبت = ${mgPerKg} mg/kg × ${weightKg} kg = ${perDoseMg.toFixed(2)} mg\n` +
        `دوز روزانه = ${perDoseMg.toFixed(2)} mg × ${input.dosesPerDay} نوبت = ${perDayMg.toFixed(2)} mg`;
    }
    totalMg = perDoseMg;
  } else {
    // mg/kg/day
    perDayMg = mgPerKg * weightKg;
    if (!input.dosesPerDay || input.dosesPerDay < 1) {
      if (isControlled) {
        return { ok: false, error: 'برای حالت mg/kg/day، تعداد نوبت مصرف در روز الزامی است.' };
      }
      perDoseMg = perDayMg;
      formulaText = `دوز کل روزانه = ${mgPerKg} mg/kg/day × ${weightKg} kg = ${perDayMg.toFixed(2)} mg`;
    } else {
      perDoseMg = perDayMg / input.dosesPerDay;
      formulaText =
        `دوز کل روزانه = ${mgPerKg} mg/kg/day × ${weightKg} kg = ${perDayMg.toFixed(2)} mg\n` +
        `دوز هر نوبت = ${perDayMg.toFixed(2)} mg ÷ ${input.dosesPerDay} نوبت = ${perDoseMg.toFixed(2)} mg`;
    }
    totalMg = perDayMg;
  }

  const result: DoseResult = {
    perDoseMg,
    perDayMg,
    totalMg,
    formulaText,
    warnings,
    verified,
  };

  // Safety caps (controlled mode or user-provided caps in educational mode)
  const maxPerDoseMgPerKg = input.maxPerDoseMgPerKg ?? drug?.maxPerDoseMgPerKg;
  const maxPerDayMgPerKg = input.maxPerDayMgPerKg ?? drug?.maxPerDayMgPerKg;
  const maxPerDayMg = input.maxPerDayMg ?? drug?.maxPerDayMg;

  if (doseType === 'mg/kg/dose' && maxPerDoseMgPerKg !== undefined && mgPerKg > maxPerDoseMgPerKg) {
    result.exceedsMaxDose = true;
    warnings.push(`هشدار: دوز وارد‌شده (${mgPerKg} mg/kg) از حداکثر مجاز هر نوبت (${maxPerDoseMgPerKg} mg/kg) بیشتر است.`);
  }
  if (doseType === 'mg/kg/day' && maxPerDayMgPerKg !== undefined && mgPerKg > maxPerDayMgPerKg) {
    result.exceedsMaxDay = true;
    warnings.push(`هشدار: دوز روزانه وارد‌شده (${mgPerKg} mg/kg/day) از حداکثر مجاز روزانه (${maxPerDayMgPerKg} mg/kg/day) بیشتر است.`);
  }
  if (maxPerDayMg !== undefined && perDayMg > maxPerDayMg) {
    result.exceedsMaxDay = true;
    warnings.push(`هشدار: مقدار کل روزانه (${perDayMg.toFixed(1)} mg) از حداکثر مجاز مطلق روزانه (${maxPerDayMg} mg) بیشتر است.`);
  }

  // Unit conversion
  const conc = isControlled ? drug?.concentrationMgPerMl : input.concentrationMgPerMl;
  const strength = isControlled ? drug?.strengthMgPerUnit : input.strengthMgPerUnit;

  if (conc && conc > 0) {
    result.mlPerDose = perDoseMg / conc;
    result.mlPerDay = perDayMg / conc;
    result.formulaText += `\nحجم هر نوبت = ${perDoseMg.toFixed(2)} mg ÷ ${conc} mg/mL = ${result.mlPerDose.toFixed(2)} mL`;
  }
  if (strength && strength > 0 && perDoseMg >= strength / 4) {
    result.unitsPerDose = perDoseMg / strength;
    result.formulaText += `\nتعداد قرص/کپسول در هر نوبت = ${perDoseMg.toFixed(2)} mg ÷ ${strength} mg = ${result.unitsPerDose.toFixed(2)}`;
  }

  if (isControlled && !drug?.maxPerDoseMgPerKg && !drug?.maxPerDayMgPerKg && !drug?.maxPerDayMg) {
    warnings.push('برای این دارو سقف دوز معتبری ثبت نشده است؛ نتیجه به‌عنوان دوز قابل تجویز نمایش داده نمی‌شود.');
    result.verified = false;
  }

  return { ok: true, result };
}
