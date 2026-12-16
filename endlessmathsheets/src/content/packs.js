// Printable PDF packs: a fixed set of existing worksheets, one per day, with answer keys.
// Every day is an existing worksheet page (slug) at one of its own problem counts, so the
// problems come from the same generators and the same answer checks as the site.
// Days run from review (skills tagged for an earlier grade) to this grade's skills,
// easier to harder. The PDFs are made by scripts/packs.js and live in src/static/packs/.
import { FOLDED, foldTarget } from './worksheets.js';

export const PACKS = [
  {
    slug: 'winter-break-math-review',
    title: 'Winter Break Math Review',
    file: (g) => `winter-break-math-review-grade-${g}`,
    seed: 410000,
    // Pages that show a short link to this pack.
    linkFrom: ['/', '/christmas-math-worksheets/'],
    promo: 'One worksheet a day for 10 days, grades 1–6, with answer keys. Free PDF downloads, no sign-up.',
    grades: [
      {
        grade: 1,
        note: 'Starts with adding and subtracting within 10, then clocks, comparing numbers and facts within 20.',
        days: [
          { slug: 'addition/within-10', count: 20 },
          { slug: 'subtraction/within-10', count: 20 },
          { slug: 'mixed-operations/addition-and-subtraction-within-10', count: 20 },
          { slug: 'telling-time/hour', count: 9 },
          { slug: 'telling-time/half-hour', count: 9 },
          { slug: 'comparing-numbers/up-to-100', count: 20, name: 'Comparing to 100' },
          { slug: 'addition/within-20', count: 20 },
          { slug: 'subtraction/within-20', count: 20 },
          { slug: 'addition/missing-addend', count: 20 },
          { slug: 'mixed-operations/addition-and-subtraction-within-20', count: 20 },
        ],
      },
      {
        grade: 2,
        note: 'Starts with facts within 20 and 2-digit work without regrouping, then regrouping, comparing to 1,000 and time to 5 minutes.',
        days: [
          { slug: 'addition/within-20', count: 20 },
          { slug: 'subtraction/within-20', count: 20 },
          { slug: 'telling-time/half-hour', count: 9 },
          { slug: 'addition/2-digit-no-regrouping', count: 15 },
          { slug: 'subtraction/2-digit-no-regrouping', count: 15 },
          { slug: 'mixed-operations/addition-and-subtraction-within-20', count: 20 },
          { slug: 'addition/2-digit-with-regrouping', count: 15, name: 'Add With Regrouping' },
          { slug: 'subtraction/2-digit-with-regrouping', count: 15, name: 'Subtract With Regrouping' },
          { slug: 'comparing-numbers/3-digit', count: 20, name: 'Comparing to 1,000' },
          { slug: 'telling-time/5-minutes', count: 9 },
        ],
      },
      {
        grade: 3,
        note: 'Starts with time and regrouping review, then rounding and the first multiplication and division facts.',
        days: [
          { slug: 'telling-time/5-minutes', count: 9 },
          { slug: 'mixed-operations/2-digit-addition-and-subtraction', count: 15 },
          { slug: 'addition/3-digit-with-regrouping', count: 15, name: '3-Digit Addition' },
          { slug: 'subtraction/3-digit-with-regrouping', count: 15, name: '3-Digit Subtraction' },
          { slug: 'rounding/nearest-10', count: 20, name: 'Rounding to Tens' },
          { slug: 'rounding/nearest-100', count: 20, name: 'Rounding to Hundreds' },
          { slug: 'multiplication/5-times-table', count: 20 },
          { slug: 'multiplication/facts-0-10', count: 20 },
          { slug: 'division/facts', count: 20 },
          { slug: 'multiplication/missing-factor', count: 20 },
        ],
      },
      {
        grade: 4,
        note: 'Starts with multiplication and division facts and rounding, then 4-digit addition and subtraction, multiplying by 1 digit and long division.',
        days: [
          { slug: 'multiplication/facts-0-10', count: 20 },
          { slug: 'division/facts', count: 20 },
          { slug: 'rounding/nearest-100', count: 20, name: 'Rounding to Hundreds' },
          { slug: 'subtraction/across-zeros', count: 15 },
          { slug: 'addition/4-digit', count: 15 },
          { slug: 'subtraction/4-digit', count: 15 },
          { slug: 'rounding/nearest-1000', count: 20, name: 'Rounding to Thousands' },
          { slug: 'multiplication/2-digit-by-1-digit', count: 15 },
          { slug: 'multiplication/3-digit-by-1-digit', count: 15 },
          { slug: 'division/long-division-2-digit-by-1-digit', count: 9 },
        ],
      },
      {
        grade: 5,
        note: 'Starts with facts, fraction and multi-digit review, then decimals and adding fractions with unlike denominators.',
        days: [
          { slug: 'multiplication/facts-0-12', count: 20 },
          { slug: 'fractions/equivalent-fractions', count: 16 },
          { slug: 'fractions/adding-like-denominators', count: 12, name: 'Add Like Fractions' },
          { slug: 'multiplication/2-digit-by-2-digit', count: 9 },
          { slug: 'division/long-division-3-digit-by-1-digit', count: 9 },
          { slug: 'decimals/decimal-place-value', count: 20 },
          { slug: 'decimals/adding-decimals', count: 15 },
          { slug: 'decimals/subtracting-decimals', count: 15 },
          { slug: 'fractions/mixed-numbers-to-improper-fractions-grade-5', count: 16, name: 'Mixed to Improper Fractions' },
          { slug: 'fractions/adding-unlike-denominators', count: 12, name: 'Add Unlike Fractions' },
        ],
      },
      {
        grade: 6,
        note: 'Mostly review of 5th grade skills, ending with dividing fractions.',
        days: [
          { slug: 'fractions/simplifying-fractions', count: 16 },
          { slug: 'decimals/adding-and-subtracting-decimals', count: 15, name: 'Decimals: Add, Subtract' },
          { slug: 'multiplication/3-digit-by-2-digit', count: 9 },
          { slug: 'division/long-division-2-digit-divisors', count: 6, name: 'Dividing by 2 Digits' },
          { slug: 'fractions/adding-unlike-denominators', count: 12, name: 'Add Unlike Fractions' },
          { slug: 'fractions/subtracting-unlike-denominators', count: 12, name: 'Subtract Unlike Fractions' },
          { slug: 'fractions/multiplying-fractions', count: 12 },
          { slug: 'order-of-operations/basic', count: 8 },
          { slug: 'decimals/multiplying-decimals', count: 12 },
          { slug: 'fractions/dividing-fractions', count: 12 },
        ],
      },
    ],
  },
];

// The worksheets, seeds and labels of one grade's pack, worked out the same way by the
// PDF script, the pack page and the tests.
// A day whose page was later folded into another page keeps its own definition (so the
// PDF stays the same) and links to the page and setting that now make that sheet.
export function packDays(pack, g, worksheets) {
  return g.days.map((d, i) => {
    const ws = worksheets.find((w) => w.slug === d.slug && !w.draft) || FOLDED.find((w) => w.slug === d.slug);
    if (!ws) throw new Error(`${pack.slug} grade ${g.grade}: no worksheet ${d.slug}`);
    if (!ws.counts.includes(d.count)) throw new Error(`${pack.slug} grade ${g.grade}: ${d.slug} has no count ${d.count}`);
    const low = Math.min(...ws.grades.map((x) => (x === 'K' ? 0 : x)));
    if (low > g.grade) throw new Error(`${pack.slug} grade ${g.grade}: ${d.slug} is tagged for a later grade`);
    if (low === g.grade && !ws.grades.includes(g.grade)) throw new Error(`${pack.slug} grade ${g.grade}: ${d.slug} is not tagged for this grade`);
    return {
      day: i + 1,
      ws,
      href: ws.foldedInto ? foldTarget(ws) : `/${ws.slug}/`,
      count: d.count,
      name: d.name || ws.sheet,
      review: low < g.grade,
      seed: pack.seed + g.grade * 1000 + i * 37,
    };
  });
}
