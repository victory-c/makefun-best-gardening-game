// SPDX-License-Identifier: MIT
// Tiny original tool glyphs; inline SVG, not external images or an icon font.
const strokes={
  water:'<path d="M5 12h12v10H5zM6 12V9a4 4 0 0 1 8 0v3m3 3 7-7 2 3-9 8M5 14C-1 12-1 20 5 20M23 13l1 2m2-4 1 2"/>',
  plant:'<path d="M14 24V12m0 5C5 18 3 11 5 8c6 0 10 3 9 9Zm0-4c-1-7 4-10 10-9 0 6-4 11-10 9ZM3 25h23"/>',
  harvest:'<path d="m5 13 3 12h15l3-12H5Zm4 1 5-10h3l5 10M10 17v5m5-5v5m5-5v5M3 13h25"/>',
  compost:'<path d="M5 24h22M8 22c-5-8 0-13 7-11 6 2 7 7 7 11M13 17c0-7 0-11 7-14 3 7-1 12-7 14Zm-8 7 3-2h15l4 2"/>'
};
export function toolGlyph(id){return `<svg viewBox="0 0 30 30" width="27" height="27" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${strokes[id]||''}</svg>`;}
