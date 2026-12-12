// Validation tests for dose calculator
import { calculateDose } from '../lib/doseCalc';
import { findDrug } from '../lib/drugBank';

const results: { name: string; pass: boolean; detail?: string }[] = [];
function check(name: string, cond: boolean, detail?: string) {
  results.push({ name, pass: cond, detail });
}

const para = findDrug('paracetamol')!;

// 1. Educational: 15 mg/kg/dose, 20kg child, 4 doses/day → 300 mg/dose, 1200 mg/day
const r1 = calculateDose({
  mode: 'educational',
  ageYears: 6, weightKg: 20, doseType: 'mg/kg/dose', mgPerKg: 15, dosesPerDay: 4,
  concentrationMgPerMl: 25,
});
check('educational per-dose = 300mg', r1.ok && Math.abs(r1.result.perDoseMg - 300) < 0.01, r1.ok ? String(r1.result.perDoseMg) : 'failed');
check('educational per-day = 1200mg', r1.ok && Math.abs(r1.result.perDayMg - 1200) < 0.01);
check('educational ml = 12mL (300/25)', r1.ok && r1.result.mlPerDose !== undefined && Math.abs(r1.result.mlPerDose - 12) < 0.01);

// 2. Controlled mode: paracetamol 10 mg/kg/dose 3x/day for 12kg → 120mg/dose, 360mg/day, no warnings
const r2 = calculateDose({
  mode: 'controlled', drug: para, ageYears: 3, weightKg: 12,
  doseType: 'mg/kg/dose', mgPerKg: 10, dosesPerDay: 3,
});
check('controlled 10mg/kg/dose ok', r2.ok && Math.abs(r2.result.perDoseMg - 120) < 0.01);
check('controlled no over-dose warning', r2.ok && !r2.result.exceedsMaxDose && !r2.result.exceedsMaxDay);

// 3. Exceeds per-dose cap: 20 mg/kg (>15) → warning
const r3 = calculateDose({
  mode: 'controlled', drug: para, ageYears: 3, weightKg: 12,
  doseType: 'mg/kg/dose', mgPerKg: 20, dosesPerDay: 3,
});
check('exceeds per-dose cap flagged', r3.ok && r3.result.exceedsMaxDose === true);
check('over-dose warning text present', r3.ok && r3.result.warnings.some((w) => w.includes('حداکثر مجاز هر نوبت')));

// 4. Exceeds absolute daily cap: 25mg/kg/day x 80kg adult = 2000mg < 4000 OK, but 60mg/kg/day → 3000 < 4000 fine; 20kg child 75mg/kg/day = 1500 = OK; use 90 → 1800 < 4000, but >75 mg/kg → flagged
const r4 = calculateDose({
  mode: 'controlled', drug: para, ageYears: 2, weightKg: 20,
  doseType: 'mg/kg/day', mgPerKg: 90, dosesPerDay: 4,
});
check('exceeds per-day mg/kg cap flagged', r4.ok && r4.result.exceedsMaxDay === true);

// 5. mg/kg/day vs dose distinction: 60mg/kg/day ÷ 4 = 15mg/kg/dose per dose = 300mg for 20kg
const r5 = calculateDose({
  mode: 'educational', ageYears: 6, weightKg: 20, doseType: 'mg/kg/day', mgPerKg: 60, dosesPerDay: 4,
});
check('mg/kg/day → per-dose 300mg', r5.ok && Math.abs(r5.result.perDoseMg - 300) < 0.01);
check('mg/kg/day → daily 1200mg', r5.ok && Math.abs(r5.result.perDayMg - 1200) < 0.01);

// 6. Age restriction: ibuprofen (<6 months) blocked for 0.25yr infant
const ibu = findDrug('ibuprofen')!;
const r6 = calculateDose({
  mode: 'controlled', drug: ibu, ageYears: 0.3, weightKg: 6,
  doseType: 'mg/kg/dose', mgPerKg: 10, dosesPerDay: 3,
});
check('ibuprofen blocked under 6 months', !r6.ok && r6.error.includes('ماه'));

// 7. Missing dosesPerDay in controlled mode → blocked
const r7 = calculateDose({
  mode: 'controlled', drug: para, ageYears: 3, weightKg: 12,
  doseType: 'mg/kg/dose', mgPerKg: 10,
});
check('controlled missing doses blocked', !r7.ok && r7.error.includes('تعداد نوبت'));

// 8. Invalid weight → blocked
const r8 = calculateDose({
  mode: 'educational', ageYears: 6, weightKg: 0, doseType: 'mg/kg/dose', mgPerKg: 15,
});
check('zero weight blocked', !r8.ok && r8.error.includes('وزن'));

// 9. Renal/hepatic warning surfaced
const r9 = calculateDose({
  mode: 'controlled', drug: para, ageYears: 30, weightKg: 70,
  doseType: 'mg/kg/dose', mgPerKg: 10, dosesPerDay: 4,
});
check('renal/hepatic warning shown', r9.ok && r9.result.warnings.some((w) => w.includes('کبد')));

// 10. Tablet conversion: 500mg tab, 750mg dose → 1.5 tabs
const r10 = calculateDose({
  mode: 'educational', ageYears: 30, weightKg: 50, doseType: 'mg/kg/dose', mgPerKg: 15,
  dosesPerDay: 3, strengthMgPerUnit: 500,
});
check('tablet count = 1.5', r10.ok && r10.result.unitsPerDose !== undefined && Math.abs(r10.result.unitsPerDose - 1.5) < 0.01);

let allPass = true;
for (const r of results) {
  console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? ' (' + r.detail + ')' : ''}`);
  if (!r.pass) allPass = false;
}
console.log(allPass ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED');
process.exit(allPass ? 0 : 1);
