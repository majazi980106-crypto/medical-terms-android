export interface MedicalTerm {
  id: number;
  en: string;
  fa: string;
  abbr: string;
  definition: string;
  category: string;
}

export interface SearchResult {
  term: MedicalTerm;
  score: number;
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toEnglishDigits(text: string): string {
  return text.replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)));
}

// Normalizes Persian/Arabic character variants, diacritics, digits and whitespace
export function normalizePersian(text: string): string {
  let t = text;
  t = toEnglishDigits(t);
  t = t.normalize('NFKC');
  t = t.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ''); // zero-width & directional marks
  t = t.replace(/[\u064B-\u065F\u0670\u0640]/g, ''); // diacritics & tatweel
  t = t.replace(/[يى]/g, 'ی');
  t = t.replace(/[كۀة]/g, 'ک');
  t = t.replace(/أ/g, 'ا').replace(/إ/g, 'ا').replace(/آ/g, 'ا');
  t = t.replace(/ؤ/g, 'و').replace(/ئ/g, 'ی');
  t = t.replace(/\u064A/g, 'ی');
  t = t.toLowerCase();
  t = t.replace(/[أإآ]/g, 'ا');
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

let terms: MedicalTerm[] | null = null;

export function loadTerms(): MedicalTerm[] {
  if (terms) return terms;
  const raw: unknown = require('../data/medicalTerms.json');
  terms = (raw as Omit<MedicalTerm, 'id'>[]).map((t, i) => ({
    ...t,
    id: i + 1,
    abbr: t.abbr ?? '',
    definition: t.definition ?? '',
    category: t.category ?? 'عمومی',
  }));
  return terms;
}

function normalizeEnglish(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9ا-ی\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function searchTerms(query: string): SearchResult[] {
  const all = loadTerms();
  const q = normalizePersian(query);
  if (!q) return [];

  const qTokens = q.split(' ').filter(Boolean);
  const results: SearchResult[] = [];

  for (const term of all) {
    const nEn = normalizePersian(term.en);
    const nFa = normalizePersian(term.fa);
    const nAbbr = normalizePersian(term.abbr);
    const nDef = normalizePersian(term.definition);
    const nCat = normalizePersian(term.category);

    let score = 0;
    let matched = false;

    // Exact match
    if (nEn === q || nFa === q || (nAbbr && nAbbr === q)) {
      score = 100;
      matched = true;
    } else if (nAbbr && nAbbr.split(' ').some((w) => qTokens.every((t) => nAbbr.includes(t)))) {
      score = 90;
      matched = true;
    } else if (nEn.startsWith(q) || nFa.startsWith(q)) {
      score = 80;
      matched = true;
    } else if (nEn.includes(q) || nFa.includes(q)) {
      score = 70;
      matched = true;
    } else if (nAbbr && nAbbr.includes(q)) {
      score = 65;
      matched = true;
    } else if (nCat.includes(q)) {
      score = 55;
      matched = true;
    } else if (nDef.includes(q)) {
      score = 50;
      matched = true;
    } else {
      // All tokens must appear somewhere in the record
      let allFound = true;
      let minTokenScore = 100;
      for (const tok of qTokens) {
        let tokScore = 0;
        if (nEn.includes(tok) || nFa.includes(tok)) tokScore = 40;
        else if (nAbbr && nAbbr.includes(tok)) tokScore = 35;
        else if (nCat.includes(tok)) tokScore = 30;
        else if (nDef.includes(tok)) tokScore = 25;
        else {
          allFound = false;
          break;
        }
        minTokenScore = Math.min(minTokenScore, tokScore);
      }
      if (allFound) {
        score = minTokenScore;
        matched = true;
      }
    }

    if (matched) results.push({ term, score });
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.term.en.localeCompare(b.term.en);
  });

  return results;
}

export function getCategories(): { name: string; count: number }[] {
  const all = loadTerms();
  const map = new Map<string, number>();
  for (const t of all) {
    map.set(t.category, (map.get(t.category) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'fa'));
}

export function getTermsByCategory(category: string): MedicalTerm[] {
  return loadTerms()
    .filter((t) => t.category === category)
    .sort((a, b) => a.en.localeCompare(b.en));
}
