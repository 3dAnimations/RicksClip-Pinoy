// NEW cast for "Mahal Mo Pa Ba Siya o Nasanay Ka Lang na Nandiyan Siya?" — designed 2026-12-23, never reused from other videos.
// Josh (locked narrator) is NOT here — he comes from characters/josh_brand.js (JOSH_BRAND), narration/branding ONLY.
// Outfit objects are passed to rick(ctx, outfit, opts) from characters/rick.js (+ rick_ext.js additions).
// `export const CAST` below is cut off by tools/build_toon.py (design-sheet use only).

export const CAST = {
  // Lead woman (Bea): mustard-gold dress + dark bun, no glasses (clearly female; distinct from Mica coral/chestnut-bun and Ana rust/black-long). Short-hair v1 read masculine; long-hair v2 rendered as a hood-like mass in close-up — bun final, revised 2026-12-23 per Josh.
  bea:  { name: "Bea",  outfit: "dress", top: "#d9a441", hairStyle: "bun",   hair: "#241a14" },
  // Ex-boyfriend (Ram, flashback): slate tee, clean-shaven younger look — NO beard (Josh revision 2026-12-23: beard made him look old).
  ram:  { name: "Ram",  outfit: "tee",   top: "#4a5a6a", pants: "#3a3428", hairStyle: "hair", hair: "#1e1714" },
  // Best friend (matched ending call): curly dark hair + violet tee (distinct from Ate Tess teal blouse + apron).
  rhea: { name: "Rhea", outfit: "tee",   top: "#7a4a8c", pants: "#33415e", hairStyle: "curly", hair: "#241a14" },
};
