// Validation examples for GFR calculations
import { calcAdultCkdEpi2021, calcChildSchwartz, stageOf } from '../lib/gfr';

const results: { name: string; got: number; expected: number; pass: boolean }[] = [];

// CKD-EPI 2021 hand-derived expectations (2021 equation, not the older 2009 one):
// m40 cr1.0: 142×(1/0.9→max 1.111^-1.2=0.8812)×0.9938^40(0.7797) = 97.58
const r1 = calcAdultCkdEpi2021({ age: 40, sex: 'male', creatinine: 1.0, unit: 'mg/dL' });
results.push({ name: 'adult m40 cr1.0', got: r1.eGfr, expected: 97.58, pass: Math.abs(r1.eGfr - 97.58) < 0.05 });

// f40 cr1.0: 142×(1/0.7→1.4286^-1.2=0.6520)×0.7797×1.142 = 82.41
const r2 = calcAdultCkdEpi2021({ age: 40, sex: 'female', creatinine: 1.0, unit: 'mg/dL' });
results.push({ name: 'adult f40 cr1.0', got: r2.eGfr, expected: 82.41, pass: Math.abs(r2.eGfr - 82.41) < 0.05 });

// m60 cr2.0: 142×(2/0.9=2.2222^-1.2=0.3836)×0.9938^60(0.6885) = 37.51
const r3 = calcAdultCkdEpi2021({ age: 60, sex: 'male', creatinine: 2.0, unit: 'mg/dL' });
results.push({ name: 'adult m60 cr2.0', got: r3.eGfr, expected: 37.51, pass: Math.abs(r3.eGfr - 37.51) < 0.05 });

// Unit conversion: 88.4 µmol/L = 1.0 mg/dL (same as r1)
const r4 = calcAdultCkdEpi2021({ age: 40, sex: 'male', creatinine: 88.4, unit: 'umol/L' });
results.push({ name: 'unit conv 88.4umol', got: r4.eGfr, expected: r1.eGfr, pass: Math.abs(r4.eGfr - r1.eGfr) < 0.01 });

// Bedside Schwartz: child 100cm, cr 0.8 → 0.413*100/0.8 = 51.6
const c1 = calcChildSchwartz({ age: 6, sex: 'male', heightCm: 100, creatinine: 0.8, unit: 'mg/dL' });
results.push({ name: 'child 100cm cr0.8', got: c1.eGfr, expected: 51.625, pass: Math.abs(c1.eGfr - 51.625) < 0.01 });

// Child with µmol/L: 70.72 µmol/L = 0.8 mg/dL → same as above
const c2 = calcChildSchwartz({ age: 6, sex: 'male', heightCm: 100, creatinine: 70.72, unit: 'umol/L' });
results.push({ name: 'child umol conv', got: c2.eGfr, expected: 51.625, pass: Math.abs(c2.eGfr - 51.625) < 0.1 });

// Stage checks
const stageChecks = [
  { v: 95, s: 'G1' },
  { v: 75, s: 'G2' },
  { v: 50, s: 'G3a' },
  { v: 35, s: 'G3b' },
  { v: 20, s: 'G4' },
  { v: 10, s: 'G5' },
];
for (const { v, s } of stageChecks) {
  results.push({ name: `stage ${v}`, got: stageOf(v) as unknown as number, expected: s as unknown as number, pass: stageOf(v) === s });
}

let allPass = true;
for (const r of results) {
  console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}: got=${r.got}${r.pass ? '' : ' expected=' + r.expected}`);
  if (!r.pass) allPass = false;
}
console.log(allPass ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED');
process.exit(allPass ? 0 : 1);
