// Decorative page borders a visitor can put behind a worksheet (the "Background"
// option). `inset` is the empty middle of each picture, as fractions of its width
// (l, r) and height (t, b), measured from the image; the problems stay inside it.
// The picture only goes on the worksheet pages, never on the answer key.
export const BACKGROUNDS = {
  'christmas-coloring': {
    label: 'Christmas border to color in',
    src: '/backgrounds/christmas-coloring.webp',
    inset: { t: 0.15, b: 0.156, l: 0.192, r: 0.2 },
  },
  'christmas-watercolor': {
    label: 'Christmas holly (watercolor)',
    src: '/backgrounds/christmas-watercolor.webp',
    inset: { t: 0.106, b: 0.125, l: 0.133, r: 0.133 },
  },
  'christmas-lights': {
    label: 'Christmas lights and trees',
    src: '/backgrounds/christmas-lights.webp',
    inset: { t: 0.087, b: 0.188, l: 0.075, r: 0.092 },
  },
};
