// 100% NEW Pinoy story cast for "Assurance vs. Reassurance: Hindi Ka Needy, Gusto Mo Lang Maramdaman Na Mahal Ka."
// Designed 2026-12-22 — ZERO reuse from previous videos.
// STANDING RULE: Josh (T.JOSH_BRAND / T.drawJosh / T.narratorStateAt) is bundled automatically by build_toon.py.
// Josh is PERMANENT for narration & opening "Hi, I'm Josh." ONLY — NEVER copy his hair, glasses, face,
// cream tee, chain, sling strap, shorts, watch/band, earring, or mustache onto ANY story character.
// The cast export below is stripped by tools/build_toon.py (design-sheet & story.js use only).

if (typeof OUTFIT !== "undefined") {
  // Clean Pinoy sage-olive collared polo + slate pants for Rafael (distinct from Josh & previous casts)
  OUTFIT.polo_avr = (g, b, o) => {
    const c = o.top ?? "#4b7a5d", pants = o.pants ?? "#3a414c";
    g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
    // Crisp polo collar flaps + placket buttons
    for (const s of [-1, 1]) {
      P(g, [[b.cx, b.y0 + 10], [b.cx + s * 36, b.y0 - 8], [b.cx + s * 28, b.y0 + 30]]);
      fillLine(g, mulc(c, 1.16), 3);
    }
    P(g, [[b.cx - 8, b.y0 + 12], [b.cx + 8, b.y0 + 12], [b.cx + 8, b.y0 + 78], [b.cx - 8, b.y0 + 78]]);
    fillLine(g, mulc(c, 0.86), 2.5);
    for (const ky of [32, 56]) ell(g, b.cx, b.y0 + ky, 4.2, 4.2, "#f0ebe0", 2);
    // Small breast pocket
    P(g, [[b.cx + 22, b.y0 + 74], [b.cx + 48, b.y0 + 74], [b.cx + 48, b.y0 + 102], [b.cx + 22, b.y0 + 102]]);
    fillLine(g, mulc(c, 0.9), 2.5);
    // Slate trousers bottom
    g.fillStyle = pants; g.fillRect(b.x0 - 20, b.y1 - 48, b.w + 40, 84);
    line(g, [[b.x0 - 20, b.y1 - 48], [b.x1 + 20, b.y1 - 48]], 3.2);
    // Simple leather belt
    g.fillStyle = "#5c3d28"; g.fillRect(b.x0 - 20, b.y1 - 48, b.w + 40, 12);
    P(g, [[b.cx - 9, b.y1 - 50], [b.cx + 9, b.y1 - 50], [b.cx + 9, b.y1 - 34], [b.cx - 9, b.y1 - 34]]);
    fillLine(g, "#d8b45c", 2);
  };
}

export const CAST = {
  // Lead woman (Mica): warm coral-rose dress + chestnut bun (no glasses, distinct from Ana)
  mica:   { name: "Mica",   outfit: "dress",    top: "#c4515c", hairStyle: "bun",      hair: "#3c231c" },
  // Lead man (Rafael): sage-olive polo + slate pants + neat brown hair (no glasses, no beard, no sling/chain)
  rafael: { name: "Rafael", outfit: "polo_avr", top: "#4b7a5d", pants: "#3a414c", hairStyle: "hair", hair: "#3d2b20" },
  // Extra 1 (Ate Tess): neighborhood café owner — teal blouse + white apron + curly dark hair
  tess:   { name: "Ate Tess", outfit: "apron",  top: "#2f7a88", hairStyle: "curly",    hair: "#2a1d17" },
  // Extra 2 (Kuya Jun): plaza/café regular — cobalt-slate tee + khaki pants + flatcap
  jun:    { name: "Kuya Jun", outfit: "tee",    top: "#4e6b9e", pants: "#8c7656", hat: "flatcap", hatCol: "#6d5a48" },
  // Extra 3 (Nika): plaza/café passerby — ochre-gold dress + pigtails
  nika:   { name: "Nika",   outfit: "dress",    top: "#d99d3b", hairStyle: "pigtails", hair: "#241914" },
};
