// Decorative page borders a visitor can put behind a worksheet (the "Background"
// option). `inset` is the empty middle of each picture, as fractions of its width
// (l, r) and height (t, b), measured from the image; the problems stay inside it.
// The picture only goes on the worksheet pages, never on the answer key.
// `season` groups the options in the menu, in the order they first appear here.
export const BACKGROUNDS = {
  'thanksgiving-coloring': {
    season: 'Thanksgiving',
    label: 'Turkeys and pumpkins to color in',
    src: '/backgrounds/thanksgiving-coloring.webp',
    inset: { t: 0.231, b: 0.238, l: 0.175, r: 0.175 },
  },
  'thanksgiving-leaves': {
    season: 'Thanksgiving',
    label: 'Autumn leaves and pumpkins',
    src: '/backgrounds/thanksgiving-leaves.webp',
    inset: { t: 0.131, b: 0.244, l: 0.108, r: 0.108 },
  },
  'christmas-gingerbread': {
    season: 'Christmas',
    label: 'Gingerbread and candy canes',
    src: '/backgrounds/christmas-gingerbread.webp',
    inset: { t: 0.087, b: 0.094, l: 0.092, r: 0.092 },
  },
  'christmas-ornaments-coloring': {
    season: 'Christmas',
    label: 'Ornaments and bells to color in',
    src: '/backgrounds/christmas-ornaments-coloring.webp',
    inset: { t: 0.081, b: 0.094, l: 0.1, r: 0.1 },
  },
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
  'winter-penguins': {
    season: 'Winter',
    label: 'Penguins and igloos',
    src: '/backgrounds/winter-penguins.webp',
    inset: { t: 0.062, b: 0.081, l: 0.108, r: 0.108 },
  },
  'winter-cocoa-coloring': {
    season: 'Winter',
    label: 'Hot cocoa and mittens to color in',
    src: '/backgrounds/winter-cocoa-coloring.webp',
    inset: { t: 0.075, b: 0.081, l: 0.117, r: 0.117 },
  },
  'winter-watercolor': {
    season: 'Winter',
    label: 'Snowflakes (watercolor)',
    src: '/backgrounds/winter-watercolor.webp',
    inset: { t: 0.075, b: 0.081, l: 0.1, r: 0.1 },
  },
  'new-year-confetti': {
    season: 'New Year',
    label: 'Confetti and balloons',
    src: '/backgrounds/new-year-confetti.webp',
    inset: { t: 0.113, b: 0.156, l: 0.125, r: 0.125 },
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
