// Rebuilds data/medicalTerms.json from data/Medical_Terms_1000.csv
// Usage: node scripts/buildData.mjs
import { readFileSync, writeFileSync } from 'node:fs';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      rows.push(row);
      row = [];
    } else field += c;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ''));
}

function normalizeKey(s) {
  return s
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[«»"'.,()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const csv = readFileSync(new URL('../data/Medical_Terms_1000.csv', import.meta.url), 'utf8');
const rows = parseCsv(csv.replace(/^\uFEFF/, ''));
const header = rows.shift();

const colAbbr = header.indexOf('مخفف/اصطلاح');
const colEn = header.indexOf('نام کامل انگلیسی');
const colFa = header.indexOf('معنی فارسی');
const colCat = header.indexOf('دسته‌بندی');
const colDef = header.indexOf('توضیح ساده');

if ([colAbbr, colEn, colFa, colCat, colDef].some((i) => i < 0)) {
  console.error('CSV header mismatch:', header);
  process.exit(1);
}

const seen = new Map();
let raw = 0;
for (const r of rows) {
  const abbr = (r[colAbbr] ?? '').trim();
  const en = (r[colEn] ?? '').trim() || abbr;
  const fa = (r[colFa] ?? '').trim();
  if (!en || !fa) continue;
  raw++;
  const key = normalizeKey(en) + '|' + normalizeKey(fa);
  if (seen.has(key)) continue;
  seen.set(key, {
    en,
    fa,
    abbr: abbr && abbr !== en ? abbr : '',
    definition: (r[colDef] ?? '').trim(),
    category: (r[colCat] ?? '').trim() || 'عمومی',
  });
}

const data = [...seen.values()];
writeFileSync(new URL('../data/medicalTerms.json', import.meta.url), JSON.stringify(data, null, 1) + '\n');
console.log(`raw rows: ${raw}, unique records written: ${data.length}`);
console.log('categories:', new Set(data.map((d) => d.category)).size);
