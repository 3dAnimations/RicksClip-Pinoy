// Project Zero · Minotaur. Articulated Canvas paths, drawn in the coordinate
// system of references/minotaur_turnaround_ref.png. The model sheet has its
// centerline at x=0, ground at y=675. At rig scale the crown is 890u above
// (0,0), the horn tips ~1000u. All poses use the same joint-local artwork.
import { D2R, clamp, solveIK2, drawContactShadow, drawDustPuff } from './rig_kit.js';

const INK = '#1b1010';
const SHADE = '#30161277';
const SUN = '#ffe3ad57';
const HAIR = '#2a2120';
const FIBRE = '#c8ae894d';
const SCALE = 890 / 503;
const outlines = new Map();

// Cache only the fixed contours. Dynamic effects like the tail use live paths.
function path(d) {
  if (!outlines.has(d)) outlines.set(d, new Path2D(d));
  return outlines.get(d);
}

function paint(g, d, fill, width = 0, ink = INK) {
  const p = path(d);
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (width) {
    g.strokeStyle = ink;
    g.lineWidth = width;
    g.stroke(p);
  }
}

function line(g, d, width = 1, ink = INK) {
  paint(g, d, null, width, ink);
}

function stops(gradient, colors) {
  colors.forEach((c, i) => gradient.addColorStop(i / (colors.length - 1), c));
  return gradient;
}

function grad(g, x, y, x2, y2, ...colors) {
  return stops(g.createLinearGradient(x, y, x2, y2), colors);
}

function spot(g, x, y, r, ...colors) {
  return stops(g.createRadialGradient(x, y, 0, x, y, r), colors);
}

function disc(g, x, y, r, color) {
  g.beginPath();
  g.arc(x, y, r, 0, 2 * Math.PI);
  g.fillStyle = color;
  g.fill();
}

function mirror(g, draw) {
  for (const sign of [-1, 1]) {
    g.save();
    g.scale(sign, 1);
    draw(sign);
    g.restore();
  }
}

// Curved growth rings wrap around the ivory, with the brightest edge on
// the inside of the sweep. The profile reuses the same horn, foreshortened.
function horn(g) {
  const d = 'M25 184C67 181 85 149 72 111C82 116 91 145 84 166Q76 195 32 208Q20 201 25 184Z';
  paint(g, d, grad(g, 29, 196, 84, 125, '#856847', '#d6bd92', '#f9e9bf', '#c7ac82', '#64513e'), 1.6);
  paint(g, 'M30 201Q88 190 84 139C92 176 65 198 32 207Z', '#5b3d28a8');
  paint(g, 'M35 186Q82 174 77 133Q89 170 40 195Z', '#fff7d48a');
  const rings = 'M34 182Q43 188 44 202M40 181Q50 188 50 200M47 178Q56 184 57 196M54 175Q62 180 64 192M60 170Q69 175 70 187M65 165Q73 169 76 181M69 159Q77 162 81 173M73 153Q80 155 84 165M75 146Q82 148 86 156M76 139Q81 139 85 145M76 132L83 134';
  g.save();
  g.clip(path(d));
  g.translate(1.3, 0);
  line(g, rings, .85, '#fff6ce8c');
  g.translate(-1.3, 0);
  line(g, rings, .95, '#452f2399');
  line(g, 'M36 187Q82 172 77 134M52 181Q64 175 69 169', .9, '#fffde0ae');
  g.restore();
  line(g, d, 1.25);
}

function ear(g) {
  paint(g, 'M30 206Q42 211 51 209C58 209 69 221 78 225Q66 232 57 232L57 229L54 233Q40 232 32 220Z',
    grad(g, 55, 209, 52, 232, '#a47554', '#5b3326', '#9f6d4c'), 1.6);
  paint(g, 'M36 212Q46 215 55 213Q63 215 72 223Q62 218 55 219Q47 224 41 219Z', '#341c18');
  paint(g, 'M40 216L48 218L45 216L59 217Q67 218 74 225Q62 214 53 213Q49 215 40 214Z', SUN);
  line(g, 'M39 221Q49 230 50 225M69 222L65 226', .9, SHADE);
}

function eye(g, glow) {
  paint(g, 'M14 226Q21 213 32 214Q28 232 14 226', '#260f0c', 1.5);
  paint(g, 'M16 226Q20 221 28 218Q27 229 16 226', '#ff8d2b', .75, '#b1390e');
  disc(g, 22.7, 223.4, 2.7, '#fff2ac');
  const size = 12 + 10 * glow;
  disc(g, 23, 223, size, spot(g, 23, 223, size, '#ffae34aa', '#ff480153', '#fc2b0000'));
  if (glow > 0) {
    g.save();
    g.globalAlpha *= glow;
    disc(g, 23, 223, 9, spot(g, 23, 223, 9, '#fff782', '#ff6b05b8', '#ff330000'));
    g.restore();
  }
}

function ring(g, d) {
  line(g, d, 5.6);
  line(g, d, 3.4, grad(g, -12, 273, 11, 284, '#7f562d', '#ffd881', '#9f6b31', '#ffdf8a'));
  g.save();
  g.translate(-.35, -.7);
  line(g, d, .7, '#fff2b5bd');
  g.restore();
}

const fringe = 'M-41 214Q-38 189 -30 188L-34 189Q-28 182 -23 182L-29 181Q-16 175 -8 178L-14 172Q-6 172 0 177Q7 172 14 172L8 178Q22 176 28 182L22 182Q34 185 37 197L34 195L41 215';
function crown(g, back) {
  paint(g, fringe + (back ?
    'L40 241L-41 241Z' :
    'L32 206C30 189 18 184 0 202C-15 184 -32 188 -33 205L-41 216Z'),
    spot(g, -3, 183, 40, '#554b41', '#332b28', '#1c1719'), 1.3);
  mirror(g, () => {
    paint(g, 'M1 194Q7 181 18 181L13 183Q25 183 30 191Q18 184 11 187L14 185Z', FIBRE);
    line(g, 'M4 182L8 177M1 190Q10 176 20 181M24 189L32 196', .75, '#211918');
    if (back) paint(g, 'M1 205L7 192L8 201L11 195L16 199L14 194L28 201L22 199L29 205L15 201L17 207L10 200L7 206L6 200Z', '#d4c3a635');
  });
}

// The frontal beard moves with the jaw, independent of the neck ruff.
function face(g, { glow, noseRing, roar, turn }) {
  mirror(g, sign => {
    if (turn) g.scale(sign === 1 ? .76 : 1.12, 1);
    horn(g);
    ear(g);
  });
  paint(g, 'M-37 211Q-30 181 0 190Q30 181 37 211L40 222L38 236L40 248L34 244L34 257L30 253Q27 266 20 273L-20 273Q-27 266 -30 253L-34 257L-34 244L-40 248L-38 236L-40 222Z',
    spot(g, 0, 200, 64, '#bb885f', '#916244', '#4a3025', '#2d2221'), 1.4);
  crown(g, false);
  if (turn) {
    g.translate(6, 0);
    g.scale(.88, 1);
  }
  mirror(g, () => {
    paint(g, 'M2 207Q16 188 27 192C33 195 34 202 36 208Q23 201 11 218L4 215Z',
      grad(g, 13, 193, 20, 215, '#784935', '#b58257', '#815035'));
    paint(g, 'M7 221Q22 210 35 214Q41 232 26 240L23 260Q20 235 6 226Z',
      grad(g, 12, 214, 28, 239, '#36201b', '#502820', '#ac6a40'));
    paint(g, 'M6 211Q18 197 27 201Q13 201 6 211M16 203L25 195L23 198Q29 194 32 202Q28 199 22 202Z', '#e8bb895c');
    paint(g, 'M3 211Q8 225 12 224C21 221 22 211 35 215Q29 200 17 206Q9 209 3 211',
      grad(g, 19, 206, 20, 222, '#a9754f', '#906045', '#502d25'));
    line(g, 'M3 211C5 222 11 228 16 222Q24 212 34 215M9 208L19 203M31 206L36 212M15 232Q33 239 36 219M33 235L27 242L25 255', 1, '#3b211ab0');
    paint(g, 'M18 231Q33 235 35 224Q34 232 30 235L32 233L25 242L26 237Z', '#e3a96c77');
    eye(g, glow);
  });
  if (turn) g.translate(5, 0);
  paint(g, 'M-8 224C-16 227 -14 239 -19 245L-22 266L22 266L19 245C14 239 16 227 8 224Q0 221 -8 224Z',
    spot(g, -4, 244, 26, '#ca9062', '#a4704d', '#855336', '#4f2d21'), 1.1, '#402117');
  paint(g, 'M-12 238Q-10 223 3 226L8 229L0 228L4 230L-6 230Z M-17 246L-15 254L-9 257L-16 256Z', SUN);
  line(g, 'M-11 237L-14 244M9 230L12 235M15 246L15 251M-3 213L-2 220M3 213L2 220', .8, '#442922ac');
  g.save();
  g.translate(0, roar ? 12 : 0);
  paint(g, 'M-21 273Q-24 287 -15 297L-15 293Q-12 304 -6 306L-6 302L0 314L7 302L8 305L15 294L16 298Q24 285 21 273Z',
    grad(g, -20, 287, 19, 290, HAIR, '#615042', HAIR), 1.4);
  paint(g, 'M-12 288L-7 299L-9 291L-2 304L0 293L3 303L8 291L9 296L12 284Z', FIBRE);
  paint(g, 'M-22 272L-21 282Q0 297 21 282L22 272Z', '#795543', 1.5);
  g.restore();
  if (roar) {
    paint(g, 'M-23 270L-19 292Q0 305 19 292L23 270Z', '#230e12', 1.4);
    paint(g, 'M-13 294Q1 282 13 294Q0 300 -13 294', '#9b4240');
    mirror(g, () => paint(g, 'M11 278L15 290Q20 285 20 276Z M6 280L9 286L11 279Z', '#ffebc6', .7));
  }
  paint(g, 'M-21 277C-28 269 -22 254 -13 257Q0 262 13 257C22 254 28 269 21 277Q0 286 -21 277Z',
    grad(g, 0, 256, 0, 281, '#d5a77f', '#9e7057', '#714839'), 1.6);
  mirror(g, () => {
    paint(g, 'M7 270Q15 258 18 264Q21 268 18 275L13 277L14 272Q11 274 7 270Z', '#271312', 1);
    line(g, 'M4 266Q20 253 20 268M3 278L8 277', 1.2, '#f3c59680');
  });
  if (noseRing) ring(g, 'M-10 272C-18 295 18 295 10 272');
}

// Flared silhouette of the collar, pointed guard hairs over a soft undercoat.
function ruff(g, back) {
  const half = 'M-1 224L7 218L5 223Q14 217 22 218L16 221Q24 219 34 223Q42 242 62 239L56 244Q64 247 73 244Q65 256 58 257L69 259L62 263Q73 272 81 272Q74 279 65 280L80 288L66 289L75 302L65 300L70 310Q58 311 48 304L52 326Q42 325 34 318L36 331L31 327L24 343L19 333Q13 349 -1 357Z';
  const hair = back ? '#554a40' : '#483d36';
  mirror(g, () => {
    paint(g, half, spot(g, 20, 255, 98, hair, '#342d2a', '#28201e', '#1c1717'));
    line(g, half.replace('Z', ''), 1.65);
    paint(g, 'M32 231Q39 253 63 253L54 255L60 261L45 255Q54 267 74 274L55 274L63 280L49 273L62 295L52 288L61 301Q45 297 37 275L37 286L27 267L19 282L12 244Z',
      grad(g, 34, 231, 60, 304, '#211b1a', '#50453c', '#312929'));
    paint(g, 'M4 232Q36 239 44 278L39 271L46 297L38 292L47 318Q32 313 31 301L30 312L23 298L21 324L16 317L0 342L-1 282Z',
      spot(g, 15, back ? 256 : 300, 59, back ? '#65584b' : '#55483f', '#392f2a', '#282120'));
    paint(g, 'M27 264L32 283L33 275L38 293L25 277L28 286L18 273L13 292L12 283L6 313L7 300L0 323L0 337L17 314L16 320L25 302L26 310L30 296L38 303Z', '#1d18185c');
    paint(g, 'M34 246Q42 257 54 260L44 258L48 262L41 260L48 273L34 261L36 265L28 257Z M53 277L67 282L60 282L66 286L53 282L57 287Z M24 291L30 303L25 300L22 313L22 304L14 314Z', '#b29a8038');
    line(g, 'M50 267Q59 272 66 273M48 282L56 293M36 302L40 311M27 302L24 313M55 249L63 249', .8, FIBRE);
    line(g, 'M32 283L36 294L36 288L44 302M17 311L13 322M17 330L23 318 M42 258L52 266M61 269L73 274', 1, '#1c171762');
    if (back) {
      paint(g, 'M-1 228Q23 212 43 239L35 236L48 248L37 245L42 255L23 248L29 257L19 254L20 266L15 259L11 274L8 259L-1 275Z',
        spot(g, 11, 240, 36, '#564b43', '#4b4239', '#40362f'));
      paint(g, 'M1 242L17 231L11 237L23 234L16 238L32 238L23 240L35 248L26 245L29 249L11 242L20 249Z M3 253L9 268L8 260L17 275L11 269L10 280Z M18 253L23 264L21 254L31 275L24 265L25 274Z', '#d0b79536');
    }
  });
  paint(g, 'M-7 311L-1 322L6 308L4 323L10 315L1 337L-11 315L-6 319Z', '#9c89703d');
}

function sideRuff(g) {
  paint(g, 'M40 207Q3 194 -8 206L6 208Q-10 216 -22 214L-15 219Q-24 228 -39 228L-29 232Q-40 245 -55 245Q-49 251 -39 251Q-51 269 -63 273L-53 272L-63 295L-54 286Q-64 310 -58 326L-54 313L-48 354L-41 329L-36 343L-24 306L-12 293L4 298L16 292L30 311L29 300L45 331L43 308L52 313L47 286L53 293Q51 265 77 285L66 241Z',
    spot(g, -2, 247, 89, '#5d5044', '#3e342f', '#302926', '#1d1615'), 1.7);
  paint(g, 'M30 223Q-5 208 -36 247L-18 237L-29 249Q-7 235 15 236L-1 246L6 247L-9 264L12 250L11 262L19 254L17 276L23 266L39 297L36 276L43 285L41 260Z', '#241e1c9c');
  paint(g, 'M-35 245L-9 237L-19 243L-9 241L-47 270L-40 260L-49 267L-25 246Z M-19 254Q-43 278 -49 300L-41 287L-42 297L-28 272L-31 281L-2 252L-22 264L-12 253Z M-8 224L3 216L-12 219L9 212L32 217L6 216L12 218Z M10 260L17 289L17 278L23 291Z', '#dec6a036');
  line(g, 'M4 221Q-14 223 -31 243M5 228L-12 235M-17 252Q-42 264 -50 292M-48 323L-39 290M0 258L-22 275M23 275L34 302', 1.1, '#1f141494');
  line(g, 'M-41 276L-33 268M-30 241L-12 228M-8 243L-19 250M6 259L9 276M-45 315L-40 296', 1, FIBRE);
}

function profile(g, { glow, noseRing, roar }) {
  g.save();
  g.translate(69, 10);
  g.scale(1, .95);
  paint(g, 'M-30 198Q-19 158 -45 118Q-8 142 -12 202Z', grad(g, -24, 125, -18, 193, '#5e4932', '#dfc595', '#f1dbb6', '#7f5f43'), 1.5);
  line(g, 'M-27 147L-18 150M-26 155L-16 158M-26 164L-14 167M-26 174L-13 177M-27 183L-13 185', 1, SHADE);
  g.restore();
  g.save();
  g.translate(0, roar ? 13 : 0);
  paint(g, 'M53 256L70 276L73 289L76 284L81 294L82 289L88 298L89 287Q100 285 104 272L86 254Z', '#352720', 1.4);
  paint(g, 'M80 267L104 270Q101 286 88 282L78 276Z', '#94684a', 1.2);
  g.restore();
  if (roar) {
    paint(g, 'M72 257L76 287Q93 300 103 286L104 267Z', '#291313', 1.3);
    paint(g, 'M83 271L90 284L92 272Z M94 273L99 279L101 273Z M80 288L84 281L86 289Z', '#f6dfae', .8);
  }
  paint(g, 'M4 216Q21 178 54 187Q66 191 70 204Q83 214 83 221L85 225Q92 230 103 247L109 252Q112 259 106 265L104 274L90 275L80 273Q72 279 69 269Q55 260 43 272L44 266L38 270L33 257L31 263L26 245L25 250L20 236L14 239L19 224Z',
    spot(g, 66, 211, 57, '#c28960', '#895a3e', '#5b3b2e', '#362824'), 1.5);
  paint(g, 'M0 202L14 202L12 197Q33 187 29 185L40 187L34 182Q57 183 68 201L60 198L63 202L55 198L58 201L39 198L48 200L35 211L39 219L26 214L3 225L13 213Z', '#332723', 1.2);
  paint(g, 'M51 201Q72 207 81 219L76 216L78 221L68 216L62 217L59 214L51 220Z M76 227Q95 238 99 251L82 241L88 247L76 232Z', SUN);
  paint(g, 'M34 223Q42 240 54 244L49 240Q61 246 72 242L67 246Q86 252 92 265Q62 250 56 258L58 254L47 262L45 253L40 258L40 250L32 246Z', '#38221e88');
  paint(g, 'M51 218Q62 214 78 227Q70 226 71 234Q65 232 61 236Q51 231 51 218Z', '#3b211c');
  g.save();
  g.translate(86, 3);
  g.scale(-.96, 1);
  eye(g, glow);
  g.restore();
  line(g, 'M49 218Q61 216 71 225Q81 230 77 217M44 230Q51 247 68 242L77 249M79 229L96 249M27 251L29 237M32 237L37 248M41 264L45 253', 1.25, '#341e19');
  paint(g, 'M15 217Q9 217 -2 230L17 237L18 233L22 235Q36 230 38 215Z',
    grad(g, 14, 216, 22, 236, '#aa7954', '#543126', '#ad744d'), 1.45);
  paint(g, 'M4 229Q13 218 31 222Q26 226 20 226L23 224Q13 222 4 229', '#2f1c18');
  paint(g, 'M76 272Q87 271 92 266Q85 259 92 252Q97 247 105 249C111 253 111 258 106 265L105 273Q101 277 93 274Z',
    grad(g, 102, 250, 95, 273, '#d59e70', '#906445', '#bd8e68'), 1.25, '#583b2b');
  paint(g, 'M95 254C100 250 104 256 103 263Q95 263 94 256Z', '#2f1711', 1.3);
  line(g, 'M92 256Q95 247 103 253M95 265L101 267', 1.1, '#edbb89ba');
  line(g, 'M79 275Q85 273 91 275L102 275', 1.3);
  if (noseRing) ring(g, 'M103 260Q116 277 101 279');
  paint(g, 'M13 203Q30 185 44 200Q50 216 32 217Q18 215 13 203', '#50372c', 1.4);
  g.save();
  g.translate(61, 15);
  g.scale(-.64, .96);
  horn(g);
  g.restore();
}

function chest(g, back) {
  paint(g, 'M-57 281C-61 329 -53 352 -43 375Q-36 391 -38 431L38 431Q36 391 43 375C53 352 61 329 57 281Z',
    grad(g, -56, 352, 56, 352, '#4a2a20', '#875942', '#b07b53', '#82553b', '#4a2a20'), 1.65);
  mirror(g, () => {
    if (back) {
      paint(g, 'M1 336Q22 327 54 302C54 352 39 371 29 382L27 372L21 379L6 359Z', grad(g, 21, 324, 37, 379, '#4a3027', '#a37250', '#704732'));
      line(g, 'M43 351Q23 353 16 344M28 396L22 411M41 358Q37 368 28 370', 1.3, SHADE);
    } else {
      paint(g, 'M-1 356Q24 341 35 365Q28 359 24 361L32 367L21 376Q16 366 5 366L0 368Z', '#40211c6b');
      paint(g, 'M-1 345Q20 324 54 312C59 340 42 361 9 352Z', grad(g, 24, 316, 24, 354, '#5f3828', '#c18b5e', '#986749'), 1.2);
      line(g, 'M36 343Q42 339 39 345L36 345Z M6 353Q26 357 33 369L44 359M36 370L46 362M41 373L31 381', .9, '#49251d');
      paint(g, 'M2 370Q14 365 22 378L20 387Q10 391 2 383Z M2 391Q15 394 20 389L18 400Q13 405 2 405Z', grad(g, 2, 368, 22, 402, '#996649', '#b5815b', '#8f5e42'));
      paint(g, 'M2 385L13 387L22 383L24 378L34 373L28 381L38 376L24 388L19 402L8 407L17 399L20 390L11 391Z', SHADE);
      line(g, 'M19 401L17 410M28 383L25 396M16 373L20 378', 1, SHADE);
    }
    paint(g, 'M-1 367L10 354L14 353L0 361Z M0 379L14 368L10 375L0 386Z M0 400L11 391L8 397L0 405Z', '#f4d2998c');
  });
  line(g, 'M0 356L0 365M0 374L0 386M0 391L0 403M0 409L0 413', 1.4, SHADE);
}

function profileChest(g) {
  paint(g, 'M-33 261C-64 326 -28 359 -26 410Q-29 429 -19 445L23 441L26 425L27 397L29 391L29 381L37 368L38 353Q49 339 46 291L34 266Z',
    grad(g, -29, 385, 37, 384, '#563326', '#724932', '#a6744e', '#bd875b'), 1.8);
  paint(g, 'M4 302C1 332 23 355 37 352Q50 339 38 291Z', grad(g, 36, 295, 33, 354, '#593628', '#a5754d', '#c48e61'), 1.35);
  paint(g, 'M4 328L21 349L37 353L20 356L33 364L20 363L11 354L17 370L26 373L19 375L9 369L20 385L26 387L16 389L7 382L19 404L7 397L-8 364Z', '#48251e83');
  line(g, 'M22 341Q26 347 29 344L25 340Z M37 366L26 371L20 380M29 388L20 389M27 406L21 404', 1, '#3f221a9c');
}

function pelt(g, back) {
  if (back) {
    mirror(g, () => {
      paint(g, 'M-1 446Q8 423 41 408L39 415L43 427L37 425L32 441Q25 466 5 457Z',
        spot(g, 19, 428, 31, '#57483a', '#3d332d', '#241f1e'), 1.4);
      paint(g, 'M1 424L7 434L8 424L14 436L13 427L18 433L21 419L25 427L27 416L33 423L35 415L39 419L36 407L16 408Z',
        grad(g, 5, 419, 39, 420, '#a66f4a', '#87583e', '#573526'));
      line(g, 'M9 435L9 448M14 431L18 442M27 419L25 436M31 418L30 426', .85, FIBRE);
    });
    return;
  }
  paint(g, 'M-43 430L-39 417L-41 409L-30 414L-30 411L-17 420L-19 414L-8 425L-7 422L0 427L8 422L8 425L19 414L17 420L30 411L30 414L41 409L39 417L43 430L37 427L25 447L22 441L17 463L15 457L7 481L5 472L0 489L-5 472L-7 481L-15 457L-17 463L-22 441L-25 447L-37 427Z',
    spot(g, 0, 436, 48, '#4d4036', '#362c26', '#231b19'), 1.5);
  mirror(g, () => {
    paint(g, 'M1 434L6 428L5 437L16 422L15 430L28 419L23 430L32 424L18 439L19 432L10 451L11 440L3 462L5 449L1 454Z', '#b29b7a29');
    line(g, 'M33 418L22 434M15 441L13 454M6 452L4 467', .8, SHADE);
  });
}

// All limbs point down at rest. Segment transforms map the inked ends
// to the calculated joint centers, including foreshortening in front view.
function segment(g, a, b, length, draw) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  g.save();
  g.translate(...a);
  g.rotate(-Math.atan2(dx, dy));
  g.scale(1, Math.hypot(dx, dy) / length);
  draw();
  g.restore();
}

function upperArm(g, back) {
  paint(g, 'M-12 5Q-26 -22 -3 -24Q16 -22 16 -5L13 20Q18 42 12 57L9 75Q0 84 -10 76Q-19 60 -15 30Z',
    grad(g, -16, 31, 15, 31, '#5e3928', '#a3704c', '#805237', '#593626'), 1.5);
  paint(g, 'M-14 21Q-13 38 -12 47L-4 56L-3 69L8 53L9 29L13 42L10 56L2 65L-3 78L-10 71L-14 58Z', SHADE);
  paint(g, back ? 'M-8 45Q-7 20 1 12Q17 24 10 53L8 45L4 56L-4 48Z' :
    'M-14 38Q-10 21 1 12C12 20 10 46 3 59Q-7 53 -14 38Z',
    spot(g, -3, 29, 32, '#bc885b', '#986646', '#643a27'), .95, SHADE);
  paint(g, 'M-21 -2Q-19 -22 0 -24Q21 -18 16 13L14 27Q7 19 2 17Q-11 14 -16 24L-17 15L-21 18Z',
    spot(g, -3, -6, 29, '#cd976b', '#996645', '#633824'), 1, '#412117');
  paint(g, 'M-10 -11L-8 -4L-4 -12L-4 -5L2 -13L2 -8L5 -12L10 0L5 -3L5 2L0 -4L-2 3L-5 -2L-9 6Z M-5 26L-1 30L1 26L3 39L0 35L-1 41L-2 34L-5 38Z', '#ffdfaa54');
  line(g, 'M7 -9L12 3M-5 32L-1 43M4 34L5 45', .8, SUN);
  line(g, 'M11 14L13 19M5 63L2 72M-11 69L-5 76M8 46L7 54', .85, SHADE);
}

function forearm(g) {
  paint(g, 'M-10 -6Q-3 -12 9 -4Q18 5 16 27L10 59L-10 62Q-11 41 -16 30Q-18 15 -10 -6',
    grad(g, -15, 25, 14, 25, '#512e22', '#885539', '#9a6344', '#542f23'), 1.35);
  paint(g, 'M-11 6Q-4 11 -6 26Q-3 14 8 2Q5 12 1 16L5 14Q-1 19 -4 38L-11 30L-8 29L-13 14L-10 16Z', '#f0b87d47');
  paint(g, 'M-6 61L-7 39L-3 44L-1 24L1 32L6 10L8 15L15 -9L17 14L21 7L19 28L23 23Q14 45 12 62Z',
    grad(g, 0, 36, 17, 45, '#76503a', '#4c3429', '#2f231f', '#1f1a18'));
  line(g, 'M7 15L15 -9L17 14L21 7L19 28L23 23Q14 45 12 62', 1.5);
  line(g, 'M4 24L-1 43M7 31L4 47M14 5L11 22M16 21L11 35M8 20L6 28', .95, FIBRE);
  line(g, 'M-10 4Q-5 11 -6 17M-5 25L4 11M12 19L8 33M16 30L12 43', 1, SHADE);
}

function bracer(g) {
  paint(g, 'M-13 -22Q0 -26 13 -22L12 0Q0 4 -12 0Z',
    grad(g, -13, -10, 13, -10, '#342119', '#6a4935', '#50321f', '#33201b'), 1.5);
  for (const offset of [-22, -2]) {
    g.save();
    g.translate(0, offset);
    paint(g, 'M-13 0Q0 -4 13 0L14 3Q0 -1 -14 3Z', '#805b38', 1.35);
    line(g, 'M-10 1L0 0', .65, SUN);
    g.restore();
  }
  for (const x of [-12, 0, 12]) {
    const y = x ? -10 : -12;
    disc(g, x, y, x ? 3.1 : 4.3, INK);
    disc(g, x, y, x ? 2.2 : 3.15, spot(g, x - 1, y - 1, 4, '#ffe1a2', '#ad7842', '#54341e'));
  }
}

function hand(g, back, spread) {
  paint(g, 'M-10 -3L10 -3Q15 10 14 26L8 38L-11 33L-15 23L-19 29L-25 26Q-27 21 -20 17Z',
    grad(g, -17, 16, 14, 14, '#795138', '#996343', '#583328'), 1.55);
  paint(g, 'M-20 23L-18 37L-24 39Q-27 30 -25 25Z', '#845339', 1.2);
  paint(g, 'M-25 37L-18 35Q-18 43 -22 48Q-25 43 -25 37Z', '#261c18', 1.2);
  // Outside digit first. The long middle claws overlap at the knuckles in profile.
  for (let f = 3; f >= 0; f--) {
    g.save();
    g.translate(-10 + f * 7.35, f === 3 ? 19 : 23);
    g.rotate((1.5 - f) * (.09 + spread));
    g.scale(f === 3 ? .87 : 1, [1.04, 1.14, 1.04, .91][f]);
    paint(g, 'M-4 0L-4 11L-7 23Q-4 27 0 25L4 12L4 0Q0 -4 -4 0Z',
      grad(g, -5, 7, 4, 10, '#4b2c23', '#956448', '#603a28'), 1.25);
    paint(g, 'M-7 22L1 23Q-2 34 -13 39Q-8 29 -7 22Z',
      grad(g, -10, 28, 0, 31, '#201717', '#524036', '#1a1415'), 1.25);
    line(g, 'M-4 11Q-1 14 4 12M-3 3L1 4', .9, '#311714b3');
    line(g, 'M-4 14L-5 18M-10 35L-5 26', .7, SUN);
    g.restore();
  }
  if (!back) {
    paint(g, 'M-12 -3L10 -3L15 22L10 19L10 26L5 21L3 27L-2 22L-3 27L-8 20L-9 25L-13 16Z',
      grad(g, -12, 10, 13, 11, '#211915', '#4a3a30', '#251d1b'), 1);
    line(g, 'M-7 10L-5 20M-3 12L0 18M4 9L7 20M8 12L11 19', .8, FIBRE);
  } else line(g, 'M-11 7Q-8 22 9 21M-7 15L-13 21', 1, SHADE);
}

function arm(g, shoulder, elbow, wrist, angle, { back, far, reach }) {
  segment(g, shoulder, elbow, 75, () => upperArm(g, back));
  segment(g, elbow, wrist, 80, () => forearm(g));
  g.save();
  g.translate(...wrist);
  g.save();
  g.rotate(angle);
  if (reach) g.scale(1.11, 1.11);
  hand(g, back || far, reach ? .12 : 0);
  g.restore();
  g.rotate(-Math.atan2(wrist[0] - elbow[0], wrist[1] - elbow[1]));
  bracer(g);
  g.restore();
}

function thigh(g, back) {
  paint(g, 'M-16 -11Q11 -34 17 -4C24 24 14 61 12 93Q6 108 -9 98L-13 74L-20 30Z',
    grad(g, -20, 54, 19, 49, '#502c20', '#8d5b3f', '#a0704f', '#583122'), 1.5);
  paint(g, 'M-6 4Q13 15 10 43L7 46L8 33L2 53L-1 40L-9 65L-9 28Z', '#e2ab7245');
  paint(g, back ? 'M-12 14L-4 48L-1 38L2 64L12 47L7 91L-10 95Z' :
    'M-15 25L-4 65L2 78L-7 87L-10 77L-14 81Z M14 46L7 76L12 92L17 64Z', '#45231d81');
  line(g, 'M9 29L6 48M-8 59L-2 70M4 50L4 59', .9, SUN);
}

function shin(g, back) {
  paint(g, 'M-11 -6Q-2 -12 11 -6L14 15C17 28 6 44 11 69L8 75L-9 75L-11 67Q-7 51 -14 30Q-18 20 -11 -6Z',
    grad(g, 1, 1, 0, 71, '#593727', '#7d5037', '#58392b', '#352724', '#201b1b'), 1.4);
  paint(g, 'M-12 7Q-12 20 -6 39L-6 26L0 41L-2 29L6 38L4 26L9 28L12 14L8 17L4 8Z', '#ad7b514d');
  paint(g, back ? 'M-7 -1L-5 -11Q1 -15 5 -10L7 -1Z' : 'M-6 -1L-5 -9L2 -14L9 -3Q6 4 -6 -1Z',
    back ? '#583525' : '#986444', 1.25, '#341c16b0');
  line(g, 'M-7 3L-2 8L4 4M-9 15L-6 27M8 24L6 38M-3 46L-5 58M7 53L9 62', 1, '#2d1814a1');
  line(g, 'M-3 12L-3 22M2 18L3 25M-8 10L-6 16', .85, FIBRE);
}

function pastern(g) {
  paint(g, 'M-10 2L-7 -6L-5 -4L-3 -8L0 -5L4 -7L5 -4L8 -6L10 3Q6 28 12 43L11 47L14 57L8 54L7 59L2 56L-1 62L-5 56L-10 60L-10 55L-14 58L-11 45Q-7 15 -10 2Z',
    grad(g, -11, 30, 11, 30, '#5a3728', '#976343', '#6d4630', '#43271f'), 1.45);
  line(g, 'M-7 4Q0 6 6 3M-7 46L-4 51L-4 45L0 52L3 46L6 51L7 45', 1, '#41231aa8');
  line(g, 'M-4 10L-4 19M-4 30L-7 41M-7 48L-9 53M-1 48L0 54M6 50L8 53', .8, SUN);
}

function hoof(g, side, back) {
  const d = side ? 'M-11 -19Q-12 -10 -11 -2Q4 2 24 -1Q20 -14 10 -22L2 -27Z' :
    'M-10 -23Q-17 -10 -16 -4Q-12 -1 2 0L5 -3L7 0L16 -3Q16 -13 9 -23Z';
  paint(g, d, grad(g, -15, -12, 15, -14, '#241e1d', '#54483b', '#302928', '#524336', '#211d1b'), 1.65);
  if (!back) line(g, side ? 'M18 -1L9 -20' : 'M5 -2L2 -18', 1.8);
  line(g, side ? 'M11 -16L17 -4M9 -14L13 -7' : 'M-7 -14L-9 -5M-3 -13L-5 -5M8 -14L11 -6', .9, FIBRE);
}

function leg(g, hip, knee, hock, toe, side, back) {
  g.save();
  g.translate(...toe);
  hoof(g, side, back);
  g.restore();
  segment(g, hip, knee, 96, () => thigh(g, back));
  segment(g, knee, hock, 72, () => shin(g, back));
  segment(g, hock, [toe[0], toe[1] - 19], 57, () => pastern(g));
}

function tail(g, x, y, tx, ty, sway, side) {
  const ax = tx + sway;
  const curve = new Path2D();
  curve.moveTo(x, y);
  curve.bezierCurveTo(x + (tx - x) * .89, y + 52, tx - sway * .45, ty - 30, ax, ty);
  for (const [width, color] of [[7.6, INK], [4.8, '#6e442d'], [1.4, '#b67e508c']]) {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke(curve);
  }
  g.save();
  g.translate(ax, ty - 3);
  g.scale(side ? -1 : 1, 1);
  g.rotate((side ? 1 : -1) * sway * .016);
  paint(g, 'M-2 -1Q-11 12 -4 26L-4 19Q1 37 15 42Q10 37 10 21L14 25Q13 7 3 -1Z',
    grad(g, -5, 16, 12, 13, '#211a18', '#504238', '#211a18'), 1.4);
  line(g, 'M2 7Q6 14 7 25M2 25L1 15M9 13L12 19', .85, FIBRE);
  g.restore();
}

// A stance phase runs from forward contact to rear toe-off. Positive
// cosine advances the lifted hoof, while its opposite bears the weight.
function frontPose(g, state) {
  const { back, charge, reach, loom, breath, drop, swing, lift, sway, tilt, dust } = state;
  if (!back) tail(g, 24, 430 + drop, 61, 570, sway, false);
  mirror(g, s => {
    const raised = Math.max(0, s * lift);
    const foot = [33 + swing * s * 4, 675 - raised];
    leg(g, [24, 433 + drop], [32 + swing * s * 6, 529 + drop * .4 - raised * .4],
      [24 + swing * s * 4, 599 - raised], foot, false, back);
    if (dust && !raised) drawDustPuff(g, 33, 673, .48, .96, '216,196,168');
  });
  g.save();
  g.translate(0, drop);
  g.translate(0, 425);
  g.scale(1, 1 + breath * .01);
  g.translate(0, -425);
  chest(g, back);
  pelt(g, back);
  if (back) tail(g, 0, 427, 0, 572, sway * .6, true);
  const arms = () => mirror(g, s => {
    const shoulder = [63, 308];
    let elbow = [86, 383], wrist = [76 + s * swing * 12 + breath, 467];
    let angle = -.08;
    if (loom) {
      elbow = [133, 320];
      wrist = [146, 240];
      angle = -2.93;
    } else if (reach) {
      elbow = [112, 356];
      wrist = [73, 390];
      angle = .42;
    } else if (charge) {
      elbow = [95, 378];
      wrist = [110 + s * swing * 13, 446 - 16 * s * swing];
      angle = -.27;
    }
    arm(g, shoulder, elbow, wrist, angle, state);
  });
  const forward = !back && (reach || loom);
  if (!forward) arms();
  if (!back) ruff(g, false);
  g.save();
  g.translate(0, 250 + (charge ? 35 : loom ? -10 : 0));
  g.rotate(tilt);
  g.translate(0, -250);
  if (back) {
    mirror(g, () => { horn(g); ear(g); });
    crown(g, true);
  } else face(g, state);
  g.restore();
  if (back) ruff(g, true);
  if (forward) arms();
  g.restore();
}

function sidePose(g, state) {
  const { turn, charge, reach, loom, moving, breath, drop, swing, lift, sway, tilt, dust } = state;
  const lean = (charge ? 23 : reach ? 12 : moving ? 8 : loom ? -7 : 0) * D2R;
  const hipY = 436 + drop;
  tail(g, -12, hipY - 22, -60 - (charge ? 60 : 0), 578 - (charge ? 58 : 0), sway, true);

  function step(far) {
    const s = far ? -1 : 1;
    const stride = swing * s * (charge ? 87 : 67);
    const raised = Math.max(0, s * lift);
    const x = turn ? -s * (moving ? 10 : 17) : 0;
    const hip = [x, hipY];
    const toe = [15 + x + stride, 675 - raised];
    const hock = [x - 15 + stride * .82 - raised * .35, 600 - raised * .93];
    const [, knee] = solveIK2(hip, hock, 97, 84, -1);
    leg(g, hip, knee, hock, toe, true, false);
    if (dust && !raised) drawDustPuff(g, toe[0], 673, .58, 1.1, '226,200,178');
  }

  g.save();
  g.translate(0, hipY);
  g.rotate(lean);
  g.scale(1, 1 + breath * .012);
  g.translate(0, -436);
  // The shoulder rotates with the chest, while the forearm swings
  // against the advancing leg. Both arm joints stay attached at full reach.
  function sideArm(far) {
    const s = far ? -1 : 1;
    const ax = turn ? -s * 37 : 0;
    const shoulder = [turn ? -s * 48 : -8, 308];
    let elbow = [turn ? -s * (71 + swing * 19) : -14 - s * swing * 25, 385];
    let wrist = [(turn ? -s * (86 + swing * 26) : 11 - s * swing * 53) + breath, 467 - Math.abs(swing) * 15];
    let angle = -.12 + swing * s * .17;
    if (turn && moving && far) {
      // Keep the far claws clear of the knee as it rises in three-quarter view.
      elbow = [78 + swing * 13, 382];
      wrist = [118 - swing * 10, 444 + swing * 12];
      angle = -.42 + swing * .24;
    }
    if (charge) {
      elbow = [-38 + ax - s * swing * 30, 374];
      wrist = [4 + ax - s * swing * 62, 442 - Math.abs(swing) * 29];
      if (turn) {
        elbow = far ? [73 + swing * 16, 375] : [-107 - swing * 17, 349];
        wrist = far ? [149 + swing * 9, 390 - swing * 16] : [-132 - swing * 55, 414];
      }
      angle = far ? -1.18 : -.32;
    } else if (reach || loom) {
      elbow = [67 + ax, loom ? 327 : 344];
      wrist = [loom ? 129 + ax : 147 + ax, loom ? 268 : 317];
      angle = loom ? -2.23 : -1.67;
    }
    arm(g, shoulder, elbow, wrist, angle, { ...state, far });
  }
  if (turn || moving) sideArm(true);
  g.restore();
  if (turn || moving) step(true);
  step(false);

  g.save();
  g.translate(0, hipY);
  g.rotate(lean);
  g.scale(1, 1 + breath * .012);
  g.translate(0, -436);
  if (turn) {
    g.save();
    g.scale(.85, 1);
    chest(g, false);
    pelt(g, false);
    ruff(g, false);
    g.restore();
  } else {
    profileChest(g);
    paint(g, 'M-27 409L-13 417L-20 410L1 418L-3 412L15 419L12 414L25 421L28 445L24 441L27 455L15 450L9 454L1 445L-8 447Q-33 448 -27 409Z',
      grad(g, -15, 410, 27, 439, '#4b4035', '#332926', '#261e1b'), 1.3);
    sideRuff(g);
  }
  if (!loom && !reach) sideArm(false);
  g.save();
  g.translate(turn ? 21 : 26, 244 + (charge ? 22 : loom ? -7 : 0));
  g.rotate(tilt);
  if (turn) {
    g.scale(.91, 1);
    g.translate(0, -244);
    face(g, state);
  } else {
    g.translate(-26, -244);
    profile(g, state);
  }
  if (moving) {
    const pulse = Math.sin(state.t * 3.1);
    const vapor = charge ? .4 + pulse * .09 : Math.max(0, pulse - .55) * .8;
    drawDustPuff(g, turn ? 40 : 121, 273, vapor, .72, '210,220,235');
    if (charge) drawDustPuff(g, turn ? 59 : 139, 270 + pulse * 4, vapor * .65, 1.1, '197,206,219');
  }
  g.restore();
  if (loom || reach) sideArm(false);
  g.restore();
}

// Public options are shared with the Project Zero scene and sample renderers.
// headTilt is in degrees, walkPhase is one complete stride in [0,1].
export function drawMinotaur(g, opts = {}) {
  const {
    view = 'front', pose = 'idle', t = 0, scale = 1, flip = 1,
    walkPhase = null, headTilt = null, rimGlow = 0, shadow = true,
    dust = false, noseRing = true, lightDir = -1,
  } = opts;
  const charge = pose === 'charge', loom = pose === 'loom', reach = pose === 'reach';
  const moving = charge || pose === 'stalk';
  const side = view === 'side' || view === 'stalk';
  const time = pose === 'freeze' ? 0 : t;
  const phase = 2 * Math.PI * (walkPhase ?? time * (charge ? 1.7 : .85));
  const swing = moving ? Math.sin(phase) : 0;
  const lift = moving ? Math.cos(phase) * (charge ? 40 : 24) : 0;
  const glow = clamp(rimGlow);
  const breath = Math.sin(time * 1.35);
  const state = {
    t: time, back: view === 'back', turn: view === 'stalk', charge, loom, reach, moving,
    roar: charge || reach, noseRing, glow, breath, swing, lift, dust: dust && moving,
    drop: moving ? (charge ? 28 : 10) + 8 * swing * swing : 0,
    sway: Math.sin(time * 2.1) * (moving ? 14 : 5) - swing * 8,
    tilt: (headTilt ?? (charge ? 8 : loom ? -6 : 1.6 * Math.sin(time * .8))) * D2R,
  };

  g.save();
  g.scale(flip * scale * SCALE, scale * SCALE);
  g.lineJoin = g.lineCap = 'round';
  if (shadow) drawContactShadow(g, moving ? 101 : 77, 11, .37);
  g.translate(0, -675);
  if (glow) {
    g.shadowColor = 'rgba(255,124,40,' + (.36 * glow) + ')';
    g.shadowOffsetX = lightDir * glow;
    g.shadowBlur = 3.5 * glow;
  }
  if (side) sidePose(g, state);
  else frontPose(g, state);
  g.restore();
}
