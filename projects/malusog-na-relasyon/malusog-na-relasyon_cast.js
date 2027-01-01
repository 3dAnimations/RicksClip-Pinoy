// NEW cast for "Bakit Parang Nakababagot ang Malusog na Relasyon?" — designed 2026-12-22, never reused from other videos.
// Outfit objects are passed to rick(ctx, outfit, opts) from characters/rick.js (+ rick_ext.js additions).
// `export const CAST` below is cut off by tools/build_toon.py (design-sheet use only).

export const CAST = {
  // Presenter (hook wave + ending sign-off). Must read as Josh at a glance: glasses + spiky hair + mustard hoodie.
  josh:     { outfit: "hoodie", top: "#e8a33d", pants: "#33415e", hairStyle: "spiky", hair: "#241d1a", glasses: "round" },
  // Lead woman — the "ikaw" of the script: waiting by the phone (toxic past) -> calm with Ben (healthy present).
  ana:      { outfit: "dress",  top: "#b8502f", hairStyle: "long", hair: "#17120f" },
  // Healthy boyfriend: calm, present, respectful. Green tee keeps him visually opposite Rico's maroon.
  ben:      { outfit: "tee",    top: "#5d8a4a", pants: "#7a5c3e", hairStyle: "curly", hair: "#2b211c" },
  // Toxic ex (flashback contrast in Scene 2): flatcap + beard + maroon = cold/uncertain.
  rico:     { outfit: "tee",    top: "#6e2b3a", pants: "#2e2a33", hat: "flatcap", hatCol: "#4a4038", moustache: "#3a2a20" },
  // Extra / reactor in the healthy-present scenes (cousin at the mini-gathering, walks with the couple).
  pinsan:   { outfit: "dress",  top: "#3f7f8c", hairStyle: "bun", hair: "#4a2f1d" },
  // Extra / reactor (friend, laughs/cooks along in Scene 4 montage).
  kaibigan: { outfit: "hoodie", top: "#2f7f7a", pants: "#3b3f52", hairStyle: "hair", hair: "#241a14", beard: "#241a14" },
};
