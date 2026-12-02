// One-page printable summaries of our guides, for teachers to hand out or pin up.
// Every line is taken word for word from the guide it names (tests/packs.test.js checks
// this), so a handout never says anything the guide does not. Section headings are the
// only new words. A line given as a list is several pieces of the guide shown together;
// a line given as { ask, say } puts the problem (ask, not checked) in front of the guide's words (say).
// The PDFs are made by scripts/packs.js into src/static/packs/.
import { f, mx } from '../site/work.js';

// Keeps an equation on one line.
const n = (s) => `<span class="nw">${s}</span>`;

export const HANDOUTS = [
  {
    file: 'fraction-rules',
    title: 'Fraction Rules',
    size: 14,
    guides: ['adding-fractions-unlike-denominators', 'multiplying-and-dividing-fractions'],
    sections: [
      {
        h: 'Adding and subtracting: match the denominators first',
        lines: [
          'The denominator names the size of the pieces.',
          `Add the numerators and keep the denominator: ${n(`${f(8, 12)} + ${f(3, 12)} = ${f(11, 12)}`)}.`,
          { ask: n(`${f(3, 4)} − ${f(1, 6)}`), say: `${n(`${f(3, 4)} = ${f(9, 12)}`)} and ${n(`${f(1, 6)} = ${f(2, 12)}`)}, so ${n(`${f(9, 12)} − ${f(2, 12)} = ${f(7, 12)}`)}.` },
        ],
      },
      {
        h: 'Finding a common denominator',
        lines: [
          `<b>If one denominator is a multiple of the other, use the bigger one.</b> For ${n(`${f(1, 3)} + ${f(1, 6)}`)}, use sixths: ${n(`${f(2, 6)} + ${f(1, 6)} = ${f(3, 6)} = ${f(1, 2)}`)}.`,
          '<b>Otherwise, list multiples of the larger denominator</b> until you reach one the smaller denominator divides into. For eighths and sixths: 8, 16, 24. 24 works.',
          '<b>Multiplying the denominators always works,</b> though it may not give the least one.',
        ],
      },
      {
        h: 'Adding mixed numbers',
        ask: `${mx(2, 1, 3)} + ${mx(1, 3, 4)}`,
        lines: [
          `Add the whole numbers and the fractions separately. 2 + 1 = 3. For the fractions, ${n(`${f(1, 3)} + ${f(3, 4)} = ${f(4, 12)} + ${f(9, 12)} = ${f(13, 12)} = ${mx(1, 1, 12)}`)}. Then ${n(`3 + ${mx(1, 1, 12)} = ${mx(4, 1, 12)}`)}.`,
        ],
      },
      {
        h: 'Multiplying',
        lines: [
          `Multiply the numerators and multiply the denominators: ${n(`${f(2, 3)} × ${f(3, 4)} = ${f(6, 12)} = ${f(1, 2)}`)}.`,
          `3 × ${f(2, 5)} means three groups of ${f(2, 5)}: ${n(`${f(2, 5)} + ${f(2, 5)} + ${f(2, 5)} = ${f(6, 5)}`)}, which is ${mx(1, 1, 5)}. So multiply the numerator by the whole number and keep the denominator.`,
          `In ${n(`${f(4, 9)} × ${f(3, 8)}`)}, divide 4 and 8 by 4, and 3 and 9 by 3: the problem becomes ${n(`${f(1, 3)} × ${f(1, 2)} = ${f(1, 6)}`)}.`,
          `Change mixed numbers to improper fractions before multiplying: ${n(`${mx(1, 1, 2)} × ${mx(2, 2, 3)} = ${f(3, 2)} × ${f(8, 3)} = ${f(24, 6)} = 4`)}.`,
        ],
      },
      {
        h: 'Dividing',
        lines: [
          `To divide by a fraction, multiply by its reciprocal (flip the second fraction). It's often taught as "keep, change, flip".`,
          `${n(`${f(3, 4)} ÷ ${f(1, 8)} = ${f(3, 4)} × ${f(8, 1)} = ${f(24, 4)} = 6`)}. Check: there are 6 eighths in three quarters.`,
          `${n(`${f(2, 3)} ÷ ${f(4, 5)} = ${f(2, 3)} × ${f(5, 4)} = ${f(10, 12)} = ${f(5, 6)}`)}.`,
        ],
      },
      {
        h: 'Watch for',
        lines: [
          [`<b>Adding the denominators:</b> <span class="wrong">${n(`${f(1, 2)} + ${f(1, 3)} = ${f(2, 5)}`)}</span>.`, `The correct answer is <span class="right">${f(5, 6)}</span>.`],
          '<b>Flipping the wrong fraction.</b> Only the divisor, the second fraction, is flipped.',
          "<b>Finding a common denominator to multiply.</b> It isn't needed, and it makes the numbers bigger.",
          '<b>Multiplying mixed numbers part by part</b> instead of converting to improper fractions.',
        ],
      },
    ],
  },
  {
    file: 'integer-sign-rules',
    title: 'Integer Sign Rules',
    size: 15,
    guides: ['integers'],
    sections: [
      {
        h: 'Integers',
        lines: [
          'Integers are the whole numbers and their opposites: … −3, −2, −1, 0, 1, 2, 3 … On a number line, negative numbers sit to the left of zero.',
          `The distance from zero is called the absolute value, so ${n('|−6| = 6')}.`,
        ],
      },
      {
        h: 'Adding',
        lines: [
          'On the number line, adding a positive number moves right and adding a negative number moves left.',
          `A number and its opposite add to zero: ${n('−8 + 8 = 0')}.`,
          `<b>Same signs:</b> add the absolute values and keep the sign. ${n('−7 + (−5) = −12')}.`,
          `<b>Different signs:</b> subtract the smaller absolute value from the larger, and use the sign of the number with the larger absolute value. ${n('−7 + 5 = −2')}, and ${n('7 + (−5) = 2')}.`,
        ],
      },
      {
        h: 'Subtracting',
        lines: [
          'Subtracting a number is the same as adding its opposite.',
          '3 − 8 = 3 + (−8) = −5',
          '−4 − (−9) = −4 + 9 = 5',
          '−6 − 2 = −6 + (−2) = −8',
        ],
      },
      {
        h: 'Multiplying and dividing',
        lines: [
          'Multiply or divide the absolute values, then decide the sign. If the two numbers have the same sign, the answer is positive; if they have different signs, the answer is negative.',
          '−6 × 4 = −24',
          '−6 × (−4) = 24',
          '−24 ÷ 3 = −8',
          '−24 ÷ (−3) = 8',
          `Any integer times 0 is 0: ${n('−7 × 0 = 0')}. Zero divided by any nonzero integer is 0: ${n('0 ÷ (−4) = 0')}. You cannot divide by 0, so an expression like ${n('−12 ÷ 0')} is undefined.`,
        ],
      },
      {
        h: 'Why a negative times a negative is positive',
        lines: [
          '−3 × 2 = −6, −3 × 1 = −3, −3 × 0 = 0, −3 × (−1) = ?',
          'Each answer goes up by 3, so the next answer is 3.',
        ],
      },
      {
        h: 'Watch for',
        lines: [
          `<b>Using the multiplication rule for addition:</b> saying ${n('−3 + (−5) = 8')} because "two negatives make a positive". The rule about two negatives is only for multiplying and dividing.`,
          '<b>−3 − 5 = −2.</b> The correct answer is −8: starting at −3 and moving 5 further left.',
          '<b>Dropping a sign</b> when rewriting, especially the negative inside parentheses.',
        ],
      },
    ],
  },
];

// The guide's words in a line (see above), for the renderer and the word-for-word test.
export const lineParts = (l) => (l && typeof l === 'object' && !Array.isArray(l) ? [].concat(l.say) : [].concat(l));
