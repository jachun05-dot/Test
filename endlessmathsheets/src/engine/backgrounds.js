// Decorative page borders a visitor can put behind a worksheet (the "Background"
// option). `inset` is the empty middle of each picture, as fractions of its width
// (l, r) and height (t, b), measured from the image; the problems stay inside it.
// The picture only goes on the worksheet pages, never on the answer key.
// `season` groups the options in the menu, in the order they first appear here.
export const BACKGROUNDS = {
  'christmas-coloring': {
    season: 'Christmas',
    label: 'Christmas border to color in',
    src: '/backgrounds/christmas-coloring.webp',
    inset: { t: 0.15, b: 0.156, l: 0.192, r: 0.2 },
  },
  'christmas-watercolor': {
    season: 'Christmas',
    label: 'Christmas holly (watercolor)',
    src: '/backgrounds/christmas-watercolor.webp',
    inset: { t: 0.106, b: 0.125, l: 0.133, r: 0.133 },
  },
  'christmas-lights': {
    season: 'Christmas',
    label: 'Christmas lights and trees',
    src: '/backgrounds/christmas-lights.webp',
    inset: { t: 0.087, b: 0.188, l: 0.075, r: 0.092 },
  },
  'winter-coloring': {
    season: 'Winter',
    label: 'Snowmen and mittens to color in',
    src: '/backgrounds/winter-coloring.webp',
    inset: { t: 0.181, b: 0.2, l: 0.192, r: 0.2 },
  },
  'winter-watercolor': {
    season: 'Winter',
    label: 'Snowflakes (watercolor)',
    src: '/backgrounds/winter-watercolor.webp',
    inset: { t: 0.075, b: 0.081, l: 0.1, r: 0.1 },
  },
  'valentine-coloring': {
    season: "Valentine's Day",
    label: 'Hearts and cupcakes to color in',
    src: '/backgrounds/valentine-coloring.webp',
    inset: { t: 0.125, b: 0.156, l: 0.183, r: 0.183 },
  },
  'valentine-hearts': {
    season: "Valentine's Day",
    label: 'Heart garland',
    src: '/backgrounds/valentine-hearts.webp',
    inset: { t: 0.113, b: 0.175, l: 0.092, r: 0.092 },
  },
  '100th-day-coloring': {
    season: '100th Day of School',
    label: 'Balloons and party hats to color in',
    src: '/backgrounds/100th-day-coloring.webp',
    inset: { t: 0.175, b: 0.15, l: 0.192, r: 0.192 },
  },
  '100th-day-balloons': {
    season: '100th Day of School',
    label: 'Balloons and bunting',
    src: '/backgrounds/100th-day-balloons.webp',
    inset: { t: 0.113, b: 0.05, l: 0.217, r: 0.217 },
  },
};
