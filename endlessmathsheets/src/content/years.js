// UK year groups (National Curriculum for England). Year hubs list every
// worksheet tagged with that year.
// curriculum: [area, statutory requirement quoted word for word, worksheets that practise it, cut short?,
//   what the worksheets cover when it is only part of the requirement]
// from 'Mathematics programmes of study: key stages 1 and 2' (Department for Education, 2013),
// https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study
// Open Government Licence v3.0. Checked against the gov.uk page on 2026-12-02.
export const YEARS = [
  {
    key: 1, slug: 'year-1-maths-worksheets', name: 'Year 1', title: 'Year 1 Maths Worksheets',
    intro: 'In Year 1, children count, read and write numbers to 100, learn number bonds within 20, and add and subtract one-digit and two-digit numbers to 20. They also learn to tell the time to the hour and half past the hour.',
    curriculum: [
      ['Number and place value', 'count to and across 100, forwards and backwards, beginning with 0 or 1, or from any given number', []],
      ['Addition and subtraction', 'represent and use number bonds and related subtraction facts within 20', ['maths/number-bonds-to-10', 'maths/number-bonds-to-20']],
      ['Measurement', 'tell the time to the hour and half past the hour and draw the hands on a clock face to show these times', ['maths/telling-the-time-oclock-and-half-past']],
    ],
  },
  {
    key: 2, slug: 'year-2-maths-worksheets', name: 'Year 2', title: 'Year 2 Maths Worksheets',
    intro: 'Year 2 children recall addition and subtraction facts to 20 fluently and use them to work with numbers up to 100. They learn the 2, 5 and 10 times tables and tell the time to five minutes, including quarter past and quarter to.',
    curriculum: [
      ['Addition and subtraction', 'recall and use addition and subtraction facts to 20 fluently, and derive and use related facts up to 100', ['maths/number-bonds-to-20', 'maths/number-bonds-to-100'], false, 'Practise facts to 20 and bonds to 100'],
      ['Multiplication and division', 'recall and use multiplication and division facts for the 2, 5 and 10 multiplication tables, including recognising odd and even numbers', ['maths/times-tables'], false, 'Practise the multiplication facts (tick the 2, 5 and 10 times tables)'],
      ['Measurement', 'tell and write the time to five minutes, including quarter past/to the hour and draw the hands on a clock face to show these times', ['maths/telling-the-time-quarter-past-and-quarter-to', 'maths/telling-the-time-5-minutes']],
    ],
  },
  {
    key: 3, slug: 'year-3-maths-worksheets', name: 'Year 3', title: 'Year 3 Maths Worksheets',
    intro: 'Year 3 introduces the formal written methods of column addition and column subtraction with numbers up to three digits. Children learn the 3, 4 and 8 times tables and tell the time to the nearest minute.',
    curriculum: [
      ['Addition and subtraction', 'add and subtract numbers with up to 3 digits, using formal written methods of columnar addition and subtraction', ['maths/column-addition-3-digit', 'maths/column-subtraction-3-digit']],
      ['Multiplication and division', 'recall and use multiplication and division facts for the 3, 4 and 8 multiplication tables', ['maths/times-tables'], false, 'Practise the multiplication facts (tick the 3, 4 and 8 times tables)'],
      ['Measurement', 'estimate and read time with increasing accuracy to the nearest minute', ['maths/telling-the-time-to-the-minute'], true],
    ],
  },
  {
    key: 4, slug: 'year-4-maths-worksheets', name: 'Year 4', title: 'Year 4 Maths Worksheets',
    intro: 'By the end of Year 4, children should know all multiplication tables up to 12 × 12, and pupils in England take the multiplication tables check in June. They use column methods with four-digit numbers and short multiplication.',
    curriculum: [
      ['Addition and subtraction', 'add and subtract numbers with up to 4 digits using the formal written methods of columnar addition and subtraction where appropriate', ['maths/column-addition-4-digit', 'maths/column-subtraction-4-digit']],
      ['Multiplication and division', 'recall multiplication and division facts for multiplication tables up to 12 × 12', ['maths/times-tables', 'maths/multiplication-tables-check'], false, 'Practise the multiplication facts'],
      ['Multiplication and division', 'multiply two-digit and three-digit numbers by a one-digit number using formal written layout', ['maths/short-multiplication']],
    ],
  },
  {
    key: 5, slug: 'year-5-maths-worksheets', name: 'Year 5', title: 'Year 5 Maths Worksheets',
    intro: 'Year 5 brings long multiplication for two-digit numbers and short division (the bus stop method) for numbers up to four digits divided by a one-digit number, including interpreting remainders.',
    curriculum: [
      ['Multiplication and division', 'multiply numbers up to 4 digits by a one- or two-digit number using a formal written method, including long multiplication for two-digit numbers', ['maths/short-multiplication', 'maths/long-multiplication']],
      ['Multiplication and division', 'divide numbers up to 4 digits by a one-digit number using the formal written method of short division and interpret remainders appropriately for the context', ['maths/short-division'], false, 'Practise the written method'],
    ],
  },
  {
    key: 6, slug: 'year-6-maths-worksheets', name: 'Year 6', title: 'Year 6 Maths Worksheets',
    intro: 'In Year 6, children use long multiplication with numbers up to four digits and long division by two-digit numbers, choosing how to express remainders. These skills are part of the end of Key Stage 2 assessments.',
    curriculum: [
      ['Multiplication and division', 'multiply multi-digit numbers up to 4 digits by a two-digit whole number using the formal written method of long multiplication', ['maths/long-multiplication']],
      ['Multiplication and division', 'divide numbers up to 4 digits by a two-digit whole number using the formal written method of long division, and interpret remainders as whole number remainders, fractions, or by rounding, as appropriate for the context', ['maths/long-division'], false, 'Practise the written method'],
    ],
  },
];
