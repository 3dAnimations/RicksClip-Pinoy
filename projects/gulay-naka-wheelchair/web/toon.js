export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const SH_SKIN = [
    0.96,
    0.86,
    0.84
];
const SH_CLOTH = [
    0.64,
    0.66,
    0.74
];
const SH_FELT = [
    0.62,
    0.62,
    0.7
];
const rad = (d)=>d * Math.PI / 180;
const clamp = (x, a, b)=>Math.max(a, Math.min(b, x));
export const mul = (c, m)=>{
    const n = parseInt(c.slice(1), 16);
    const ch = (v, k)=>Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
    return `#${ch(n >> 16 & 255, m[0])}${ch(n >> 8 & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c, k)=>mul(c, [
        k,
        k,
        k
    ]);
export const mix = (a, b, t)=>{
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = (s)=>Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t).toString(16).padStart(2, "0");
    return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed, k)=>{
    const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
};
const rotPts = (pts, a, cx, cy)=>pts.map(([x, y])=>[
            cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
            cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
        ]);
const rotAbout = (q, a, c)=>rotPts([
        q
    ], a, c[0], c[1])[0];
const lerp2 = (a, b, t)=>[
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t
    ];
const curve = (a, k, b, n = 10)=>{
    const c = [
        2 * k[0] - (a[0] + b[0]) / 2,
        2 * k[1] - (a[1] + b[1]) / 2
    ], out = [];
    for(let i = 0; i <= n; i++){
        const t = i / n, s = 1 - t;
        out.push([
            s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
            s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]
        ]);
    }
    return out;
};
export const RIFLEMAN = {
    jacket: "#357650",
    pants: "#3d4440",
    boots: INK,
    hat: "shako",
    belt: "#f1efe6",
    buttons: "#d9dde0",
    rifle: true
};
export const OFFICER = {
    ...RIFLEMAN,
    hat: "shako_tall",
    buttons: "#e8c45a",
    sash: "#c0353a",
    sword: true,
    moustache: "#4a3020",
    rifle: false,
    belt: null,
    build: "stout"
};
export const KID = {
    jacket: "#f08a2c",
    pants: "#3b5b9a",
    boots: "#f4f1ea",
    hat: "cap",
    cap: "#e2453c",
    build: "kid"
};
export const PARENT = {
    jacket: "#7b5ac9",
    pants: "#3b3f52",
    boots: "#5a3b2a",
    hat: "hair",
    hair: "#5a3b2a"
};
export const SKINS = [
    SKIN,
    "#f5c9a0",
    "#ecd0b6",
    "#c99067"
];
export const soldier = (v = 0, extra = {})=>{
    const o = {
        ...RIFLEMAN,
        skin: SKINS[v % 4]
    };
    if (v % 4 === 1) o.moustache = "#4a3426";
    if (v % 4 === 3) o.moustache = "#2a201a";
    return {
        ...o,
        ...extra
    };
};
export const townsfolk = (v = 0)=>{
    const coats = [
        "#3f6fb5",
        "#8c3b4a",
        "#5d7a3a",
        "#b5653f",
        "#2f5f6a",
        "#7b5ac9"
    ];
    const o = {
        jacket: coats[v % 6],
        pants: "#3b3f52",
        boots: "#4a3426",
        skin: SKINS[v % 4]
    };
    return v % 2 ? {
        ...o,
        hat: "bonnet",
        dress: [
            "#d9a441",
            "#c25a7a",
            "#5a8fc2"
        ][v % 3]
    } : {
        ...o,
        hat: "tophat"
    };
};
export class Pen {
    g;
    ol = 12;
    rot = null;
    constructor(g){
        this.g = g;
    }
    P(x, y) {
        if (!this.rot) return [
            x,
            y
        ];
        const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
        return [
            cx + (x - cx) * c - (y - cy) * s + dx,
            cy + (x - cx) * s + (y - cy) * c + dy
        ];
    }
    path(pts, close) {
        const g = this.g;
        g.beginPath();
        pts.forEach((p, i)=>{
            const [x, y] = this.P(p[0], p[1]);
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
        });
        if (close) g.closePath();
    }
    poly(pts, fill, ol) {
        const g = this.g, w = ol ?? this.ol;
        this.path(pts, true);
        if (fill) {
            g.fillStyle = fill;
            g.fill();
        }
        if (w) {
            g.lineWidth = w;
            g.strokeStyle = INK;
            g.lineJoin = "round";
            g.stroke();
        }
    }
    ell(cx, cy, rx, ry, fill, ol, a0 = 0, a1 = 360, rot = 0) {
        this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
    }
    line(pts, fill, w, ink = true) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        if (ink) {
            this.path(pts, false);
            g.strokeStyle = INK;
            g.lineWidth = w + 2 * this.ol * 0.9;
            g.stroke();
        }
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    stroke(pts, w, fill = INK) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    arc(cx, cy, rx, ry, a0, a1, w, fill = INK) {
        const pts = [];
        for(let i = 0; i <= 24; i++)pts.push([
            cx + rx * Math.cos(rad(a0 + (a1 - a0) * i / 24)),
            cy + ry * Math.sin(rad(a0 + (a1 - a0) * i / 24))
        ]);
        this.stroke(pts, w, fill);
    }
    dot(cx, cy, r, fill = INK) {
        const [x, y] = this.P(cx, cy);
        this.g.beginPath();
        this.g.arc(x, y, r, 0, Math.PI * 2);
        this.g.fillStyle = fill;
        this.g.fill();
    }
    clip(pts, fn) {
        const g = this.g;
        g.save();
        this.path(pts, true);
        g.clip();
        fn();
        g.restore();
    }
    shadedFill(pts, base, shadow, light, R, shift = 0.45, r0 = 1.05, r1 = 1.25) {
        const g = this.g, n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
        gr.addColorStop(0, base);
        gr.addColorStop(r0 / r1, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    gradFill(pts, base, shadow, light, flat = 0.22) {
        const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
        let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
            const d = x * dx + y * dy;
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
        }
        const dc = cx * dx + cy * dy;
        const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
        const gr = g.createLinearGradient(ax, ay, bx, by);
        gr.addColorStop(0, base);
        gr.addColorStop(flat, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    inkRing(pts, w0, thick, k = 0.45, col = INK) {
        const n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const out = [], inn = [];
        pts.forEach((q, i)=>{
            const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
            let nx = b[1] - a[1], ny = a[0] - b[0];
            const l = Math.hypot(nx, ny) || 1;
            nx /= l;
            ny /= l;
            const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
            out.push([
                q[0] + nx * h,
                q[1] + ny * h
            ]);
            inn.push([
                q[0] - nx * h,
                q[1] - ny * h
            ]);
        });
        const g = this.g;
        const trace = (r)=>{
            r.forEach(([x0, y0], i)=>{
                const [x, y] = this.P(x0, y0);
                if (i) g.lineTo(x, y);
                else g.moveTo(x, y);
            });
            g.closePath();
        };
        g.beginPath();
        trace(out);
        trace(inn.reverse());
        g.fillStyle = col;
        g.fill("evenodd");
    }
    band(pts, fill, w, rim, cap = "butt") {
        const g = this.g;
        g.lineCap = cap;
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = INK;
        g.lineWidth = w + 2 * rim;
        g.stroke();
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
        g.lineCap = "round";
    }
}
const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, rot = 0, n = 48)=>{
    const r = rad(rot), pts = [];
    for(let i = 0; i <= n; i++){
        const a = rad(a0 + (a1 - a0) * i / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
        pts.push([
            cx + x * Math.cos(r) - y * Math.sin(r),
            cy + x * Math.sin(r) + y * Math.cos(r)
        ]);
    }
    return pts;
};
const rrect = (x0, y0, x1, y1, r, n = 8)=>{
    const pts = [];
    for (const [cx, cy, a] of [
        [
            x1 - r,
            y0 + r,
            -90
        ],
        [
            x1 - r,
            y1 - r,
            0
        ],
        [
            x0 + r,
            y1 - r,
            90
        ],
        [
            x0 + r,
            y0 + r,
            180
        ]
    ])for(let i = 0; i <= n; i++)pts.push([
        cx + r * Math.cos(rad(a + 90 * i / n)),
        cy + r * Math.sin(rad(a + 90 * i / n))
    ]);
    return pts;
};
const taper = (p, a, b, wa, wb, col = INK)=>{
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.poly([
        [
            a[0] + nx * wa / 2,
            a[1] + ny * wa / 2
        ],
        [
            b[0] + nx * wb / 2,
            b[1] + ny * wb / 2
        ],
        [
            b[0] - nx * wb / 2,
            b[1] - ny * wb / 2
        ],
        [
            a[0] - nx * wa / 2,
            a[1] - ny * wa / 2
        ]
    ], col, 0);
    p.dot(a[0], a[1], wa / 2, col);
    p.dot(b[0], b[1], wb / 2, col);
};
export const blobPts = (cx, cy, B, n = 72)=>{
    const ph = [
        rnd(B.seed, 11),
        rnd(B.seed, 12),
        rnd(B.seed, 13)
    ].map((v)=>v * Math.PI * 2);
    const pts = [];
    for(let i = 0; i < n; i++){
        const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
        let X = Math.sign(c) * Math.abs(c) ** e;
        const Y = Math.sign(s) * Math.abs(s) ** e;
        X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
        const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
        const x = B.a * X * r, y = B.b * Y * r;
        pts.push([
            cx + x * Math.cos(B.rot) - y * Math.sin(B.rot),
            cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)
        ]);
    }
    return pts;
};
export const headBlob = (seed, a = 118, facing = 0)=>({
        a,
        b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
        nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5),
        nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
        egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
        asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
        rot: rad(8 * (rnd(seed, 7) - 0.5)),
        noise: 0.008,
        seed
    });
export const thickAngle = (light)=>Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);
const FACE = {
    neutral: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "dash"
    },
    stern: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            3,
            -2
        ],
        mouth: "frown"
    },
    grin: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -3,
            -3
        ],
        mouth: "grin"
    },
    laugh: {
        eye: [
            "squeeze",
            "squeeze"
        ],
        brow: [
            -4,
            -4
        ],
        mouth: "laugh"
    },
    whistle: {
        eye: [
            "dash",
            "dash"
        ],
        brow: [
            -2,
            -4
        ],
        mouth: "o"
    },
    nervous: {
        eye: [
            "small",
            "small"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    shock: {
        eye: [
            "shock",
            "shock"
        ],
        brow: [
            -7,
            -6
        ],
        mouth: "O"
    },
    relief: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "smileWide"
    },
    relief_open: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "grin"
    },
    dazed: {
        eye: [
            "spiral",
            "spiral"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    pained: {
        eye: [
            "squeeze",
            "lid"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "teeth"
    },
    smile: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smirk"
    },
    smile_closed: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smile"
    },
    lick: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "lick"
    }
};
const halfLid = (k)=>k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k;
const eyeKind = (k, lid)=>lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b)=>b === true ? 1 : Number(b) || 0;
const eye = (p, kind, x, ey, u, side, look, skin)=>{
    const lx = x + look * 3 * u, lw = 3.8 * u;
    switch(kind){
        case "dot":
            p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0);
            break;
        case "small":
            p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0);
            break;
        case "lid":
            p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey - u
                ],
                [
                    x + 9 * u,
                    ey - u
                ]
            ], lw);
            break;
        case "slit":
            p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey
                ],
                [
                    x + 9 * u,
                    ey
                ]
            ], lw);
            break;
        case "happy":
            p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
            break;
        case "dash":
            p.stroke([
                [
                    x - 8.5 * u,
                    ey
                ],
                [
                    x + 8.5 * u,
                    ey
                ]
            ], lw);
            break;
        case "squeeze":
            p.stroke([
                [
                    x + 6 * u * side,
                    ey - 5 * u
                ],
                [
                    x - 6 * u * side,
                    ey
                ],
                [
                    x + 6 * u * side,
                    ey + 5 * u
                ]
            ], lw);
            break;
        case "shock":
        case "shockHalf":
            p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
            p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
            if (kind === "shockHalf") {
                p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
                p.stroke([
                    [
                        x - 11 * u,
                        ey
                    ],
                    [
                        x + 11 * u,
                        ey
                    ]
                ], 2.6 * u);
            }
            break;
        default:
            {
                const s = [];
                for(let t = 1; t < 15; t++)s.push([
                    x + Math.cos(t * 0.9) * t * 0.55 * u,
                    ey + Math.sin(t * 0.9) * t * 0.55 * u
                ]);
                p.stroke(s, 2.4 * u);
            }
    }
};
const dmouth = (p, mx, y, rx, ry, u, tongue = false)=>{
    p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
    p.clip([
        [
            mx - rx,
            y
        ],
        [
            mx + rx,
            y
        ],
        [
            mx + rx,
            y + 3 * u
        ],
        [
            mx - rx,
            y + 3 * u
        ]
    ], ()=>p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
    p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};
const mouth = (p, kind, mx, my, u, k = 1)=>{
    const mw = 4 * u;
    switch(kind){
        case "dash":
            p.stroke([
                [
                    mx - 5.5 * u * k,
                    my
                ],
                [
                    mx + 5.5 * u * k,
                    my - 0.8 * u
                ]
            ], mw);
            break;
        case "frown":
            p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw);
            break;
        case "smirk":
            p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw);
            break;
        case "smile":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            break;
        case "smileWide":
            p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw);
            break;
        case "grin":
            dmouth(p, mx, my - u, 12 * u * k, 8 * u, u);
            break;
        case "laugh":
            dmouth(p, mx, my, 16 * u * k, 11 * u, u, true);
            break;
        case "o":
            p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u);
            break;
        case "O":
            p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u);
            break;
        case "wave":
            {
                const s = [];
                for(let i = 0; i <= 12; i++)s.push([
                    mx - 9 * u * k + i * 1.5 * u * k,
                    my + 1.5 * u * Math.sin(i * 1.3)
                ]);
                p.stroke(s, 3 * u);
                break;
            }
        case "teeth":
            p.poly([
                [
                    mx - 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 12 * u * k,
                    my - 4 * u
                ],
                [
                    mx + 11 * u * k,
                    my + 4 * u
                ],
                [
                    mx - 11 * u * k,
                    my + 4 * u
                ]
            ], WHITE, 3 * u);
            for (const j of [
                -1,
                0,
                1
            ])p.stroke([
                [
                    mx + j * 6 * u * k,
                    my - 4 * u
                ],
                [
                    mx + j * 6 * u * k,
                    my + 4 * u
                ]
            ], 1.5 * u);
            break;
        case "lick":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u);
            break;
    }
};
const faceFront = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
    const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
    for (const side of [
        -1,
        1
    ]){
        const x = fx + side * ex;
        const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
        eye(p, kind, x, ey, u, side, look, skin);
        const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
        if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
        else taper(p, [
            x - side * 8.5 * u,
            by + dI * u
        ], [
            x + side * 8.5 * u,
            by + dO * u
        ], 5 * u, 2.5 * u);
    }
    const mx = cx + 8 * u * facing, my = cy + 20 * u;
    mouth(p, F.mouth, mx, my, u);
    if (moustache) for (const s of [
        -1,
        1
    ])taper(p, [
        mx + s * 1.5 * u,
        cy + 12.5 * u
    ], [
        mx + s * (stout ? 19 : 15) * u,
        cy + (stout ? 10.5 : 15) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const faceSide = (p, hx, hy, W, expr, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
    const kind = eyeKind(F.eye[1], lid);
    eye(p, kind, ex, ey, u, 1, 0.6, skin);
    const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
    if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [
        ex + 8 * u,
        by + dI * u
    ], [
        ex - 7 * u,
        by - u + dO * u
    ], 5 * u, 2.5 * u);
    p.stroke([
        [
            hx + 44 * u,
            hy + 4 * u
        ],
        [
            hx + 47.5 * u,
            hy + 9 * u
        ],
        [
            hx + 43 * u,
            hy + 10 * u
        ]
    ], 3 * u);
    mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
    if (moustache) taper(p, [
        hx + 41 * u,
        hy + 13.5 * u
    ], [
        hx + 25 * u,
        hy + (stout ? 11.5 : 16) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
const hatBehind = (p, o, H, cx, hc, light, thick, ow, side)=>{
    if (o.hat !== "bonnet") return;
    const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, {
        ...H,
        a: H.a * 1.17,
        b: H.b * 1.13,
        asym: 0,
        egg: 0.04,
        seed: H.seed + 3
    });
    p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
    p.inkRing(bb, ow * 0.85, thick);
};
const hatOn = (p, o, hp, H, cx, hc, light, seed, facing, side)=>{
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
    const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
    const R = (pts)=>rotPts(pts, a, cx, hc);
    const sag = (yb, wb)=>{
        const base = [];
        for(let i = 0; i <= 12; i++){
            const t = i / 12;
            base.push([
                cx + wb * (2 * t - 1),
                yb + 3 * u * (1 - (2 * t - 1) ** 2)
            ]);
        }
        return base;
    };
    if (o.hat === "shako" || o.hat === "shako_tall") {
        const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
        if (tall) p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 5 * u,
                    yb - ht + 0.07 * HH
                ],
                [
                    cx + wt + 5 * u,
                    yb - ht + 0.07 * HH
                ]
            ]), "#e8c45a", 0.06 * HH, 1.5 * u));
        p.poly(body, null, ow);
        const deg = a * 180 / Math.PI;
        if (side) {
            p.poly(R([
                [
                    cx + 36 * u,
                    yb - 1 * u
                ],
                [
                    cx + 60 * u,
                    yb + 8 * u
                ],
                [
                    cx + 34 * u,
                    yb + 6 * u
                ]
            ]), "#16171b", 2.5 * u);
            const [tx, ty] = R([
                [
                    cx + 24 * u,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        } else {
            const [px, py] = R([
                [
                    cx + 3 * u * facing,
                    yb + 3 * u
                ]
            ])[0];
            p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg);
            const [bx, by] = R([
                [
                    cx,
                    yb - 0.45 * ht
                ]
            ])[0];
            p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg);
            p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
            const [tx, ty] = R([
                [
                    cx,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        }
    } else if (o.hat === "cap" || o.hat === "hair") {
        const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
        const keep = (x, y)=>y < cut || side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b;
        const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i)=>keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
        const arc = [
            ...hp.slice(startIdx),
            ...hp.slice(0, startIdx)
        ].filter(([x, y])=>keep(x, y)).map(([x, y])=>[
                cx + (x - cx) * 1.03,
                hc + (y - hc) * 1.03
            ]);
        if (arc.length < 3) return;
        if (o.hat === "hair") {
            const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
            for(let i = 1; i < 6; i++)arc.push([
                x0 + (x1 - x0) * i / 6,
                y0 + (y1 - y0) * i / 6 + (i % 2 ? 4 * u : 0)
            ]);
        }
        const col = o.hat === "cap" ? o.cap : o.hair;
        p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
        p.poly(arc, null, ow);
        if (o.hat === "hair") {
            const s = side ? -1 : facing || 1;
            p.stroke([
                [
                    cx + s * 10 * u,
                    cut - 30 * u
                ],
                [
                    cx + s * 2 * u,
                    cut - 12 * u
                ]
            ], 1.2 * u);
        }
        if (o.hat === "cap") {
            const deg = a * 180 / Math.PI;
            if (side) p.poly(R([
                [
                    cx + 40 * u,
                    cut - 2 * u
                ],
                [
                    cx + 74 * u,
                    cut + 4 * u
                ],
                [
                    cx + 40 * u,
                    cut + 6 * u
                ]
            ]), shade(col, 0.8), ow);
            else {
                const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([
                    [
                        cx + s * 4 * u,
                        cut + 1.5 * u
                    ]
                ])[0];
                p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
            }
        }
    } else if (o.hat === "tophat") {
        const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
        p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 4 * u,
                    yb - 0.13 * HH
                ],
                [
                    cx + wt + 4 * u,
                    yb - 0.13 * HH
                ]
            ]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
        p.poly(body, null, ow);
        const [bx, by] = R([
            [
                cx,
                yb + 1 * u
            ]
        ])[0];
        p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, a * 180 / Math.PI);
    } else if (o.hat === "bonnet") {
        const [bx, by] = R([
            [
                cx + (side ? 6 * u : 0),
                crown + 0.16 * HH
            ]
        ])[0];
        p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
        p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
        const cy = hc + H.b * 0.98;
        p.stroke([
            [
                cx - 14 * u,
                cy - 4 * u
            ],
            [
                cx,
                cy + 2 * u
            ],
            [
                cx + 14 * u,
                cy - 4 * u
            ]
        ], 2 * u, BONNET_BRIM);
    }
};
const BUILD = {
    adult: {
        a: 118,
        torso: 1.1,
        legs: 1.4,
        tw: 0.8
    },
    stout: {
        a: 118,
        torso: 1.15,
        legs: 1.32,
        tw: 0.92
    },
    kid: {
        a: 112,
        torso: 0.85,
        legs: 1.0,
        tw: 0.72
    }
};
const footStroke = (p, a, b, w, col)=>{
    if (col !== INK) p.stroke([
        a,
        b
    ], w + 3, INK);
    p.stroke([
        a,
        b
    ], w, col);
};
export const bodyFront = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
    const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
    const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
    const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
    const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
    const thick = thickAngle(light), ow = 5 * u;
    const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
    const legW = 5.8 * u, footW = 7.5 * u;
    p.rot = null;
    if (mode === "sit") {
        for (const side of [
            -1,
            1
        ]){
            const h = [
                300 + side * 15 * u,
                hipY
            ], k = [
                300 + side * 36 * u,
                hipY + 0.2 * HH
            ], f = [
                300 + side * 44 * u,
                sole - 8 * u
            ];
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, [
                f[0] - side * 2 * u,
                f[1]
            ], [
                f[0] + side * 12 * u,
                f[1] - 5 * u
            ], footW, footCol);
        }
    } else if (mode === "fall") {
        const legs = [
            [
                [
                    300 - 15 * u,
                    hipY
                ],
                [
                    300 - 46 * u,
                    hipY + 0.5 * HH
                ],
                [
                    300 - 70 * u,
                    hipY + 0.72 * HH
                ]
            ],
            [
                [
                    300 + 15 * u,
                    hipY
                ],
                [
                    300 + 50 * u,
                    hipY + 0.45 * HH
                ],
                [
                    300 + 76 * u,
                    hipY + 0.22 * HH
                ]
            ]
        ];
        legs.forEach(([h, k, f], i)=>{
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, f, [
                f[0] + (i ? 14 : -14) * u,
                f[1] + (i ? -6 : 4) * u
            ], footW, footCol);
        });
    } else if (o.dress) {
        for (const side of [
            -1,
            1
        ]){
            const fx = 300 + side * 12 * u, fy = sole - 4 * u;
            p.stroke([
                [
                    fx,
                    sole - 0.4 * HH
                ],
                [
                    fx + side * u,
                    fy
                ]
            ], legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 12 * u,
                fy + u
            ], footW, footCol);
        }
    } else {
        const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
        for (const [side, ph] of [
            [
                -1,
                0
            ],
            [
                1,
                0.5
            ]
        ]){
            const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
            const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
            const k = [
                (hx + fx) / 2 + side * (1.5 * u + up * 0.16),
                (hipY + fy) / 2 - up * 0.08
            ];
            p.stroke(curve([
                hx,
                hipY
            ], k, [
                fx,
                fy
            ]), legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 13 * u,
                fy + 0.5 * u
            ], footW, footCol);
        }
    }
    const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
    const A = tilt + sway;
    p.rot = A ? [
        rad(A),
        300,
        hipY
    ] : null;
    const dress = !!o.dress && mode !== "sit" && mode !== "fall";
    const T = {
        a: Bd.tw / 2 * W / 1.06,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.6,
        egg: o.build === "stout" ? 0.17 : 0.12,
        asym: 0.04 * facing,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const sh = (side)=>[
            tcx + side * 0.85 * T.a,
            chin + 0.12 * HH
        ];
    const hang = (side, fwd)=>{
        const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
        const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
        return [
            S,
            [
                ex,
                S[1] + 0.48 * HH
            ],
            [
                hx,
                chin + 1.04 * HH - Math.abs(fwd) * 9 * u
            ]
        ];
    };
    const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
    const R0 = [
        300 + 47 * u,
        torsoBot + 0.12 * HH
    ], R1 = [
        300 + 64 * u,
        crown - 0.32 * HH
    ];
    const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
    const arms = [];
    if (mode === "sit") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.1 * T.a + 6 * u),
                sh(side)[1] + 0.4 * HH
            ],
            [
                tcx + side * (1.2 * T.a + 10 * u),
                torsoBot + 0.04 * HH
            ]
        ],
        front: false
    });
    else if (mode === "fall") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.15 * T.a + 12 * u),
                sh(side)[1] - 0.25 * HH
            ],
            [
                tcx + side * (1.3 * T.a + 24 * u),
                sh(side)[1] - 0.68 * HH
            ]
        ],
        front: false
    });
    else {
        arms.push({
            pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw),
            front: false
        });
        if (rifle) {
            const G = lerp2(R0, R1, 0.1);
            arms.push({
                pts: [
                    sh(1),
                    [
                        tcx + 1.12 * T.a + 5 * u,
                        sh(1)[1] + 0.45 * HH
                    ],
                    G
                ],
                front: false
            });
        } else if (wave !== undefined) {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.1 * T.a + 10 * u + 3 * u * wave,
                        S[1] - 0.22 * HH
                    ],
                    [
                        tcx + 1.18 * T.a + 16 * u + 12 * u * wave,
                        S[1] - 0.6 * HH
                    ]
                ],
                front: false
            });
        } else if (prop === "icecream") {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.05 * T.a + 4 * u,
                        S[1] + 0.45 * HH
                    ],
                    [
                        tcx + 0.5 * T.a,
                        S[1] + 0.4 * HH
                    ]
                ],
                front: true
            });
        } else if (Array.isArray(prop)) {
            const S = sh(1), k = clamp(prop[1], 0, 1);
            const E = lerp2([
                tcx + 1.1 * T.a + 10 * u,
                S[1] - 0.15 * HH
            ], [
                tcx + 1.2 * T.a + 10 * u,
                S[1] + 0.3 * HH
            ], k);
            const Hd = lerp2([
                tcx + 1.15 * T.a + 14 * u,
                S[1] - 0.55 * HH
            ], [
                tcx + 1.45 * T.a + 22 * u,
                S[1] + 0.35 * HH
            ], k);
            arms.push({
                pts: [
                    S,
                    E,
                    Hd
                ],
                front: true
            });
        } else arms.push({
            pts: hang(1, sw),
            front: false
        });
    }
    const drawArm = (a)=>{
        p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
        p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
    };
    if (rifle) {
        p.band([
            R0,
            R1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(R0, R1, 0.6),
            R1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    if (o.sword && mode !== "sit") {
        const s0 = [
            tcx - 0.75 * T.a,
            torsoBot - 0.2 * HH
        ];
        p.band([
            s0,
            [
                s0[0] - Math.sin(rad(25)) * 0.8 * HH,
                s0[1] + Math.cos(rad(25)) * 0.8 * HH
            ]
        ], "#c9ccd2", 3 * u, 1.2 * u, "round");
    }
    for (const a of arms)if (!a.front) drawArm(a);
    if (dress) {
        const D = {
            a: 0.5 * W * 0.98,
            b: 0.5 * (sole - 0.35 * HH - (chin - 0.2 * HH)),
            nTop: 2.0,
            nBot: 3.0,
            egg: 0.35,
            asym: 0.03 * facing,
            rot: 0,
            noise: 0.006,
            seed: seed + 9
        };
        const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
        p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
        p.inkRing(dp, ow, thick);
        const Sw = {
            a: 0.37 * W,
            b: 0.3 * HH,
            nTop: 2.2,
            nBot: 2.4,
            egg: 0.1,
            asym: 0,
            rot: 0,
            noise: 0.006,
            seed: seed + 8
        };
        const sp = blobPts(300, chin + 0.12 * HH, Sw);
        p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.inkRing(sp, ow * 0.9, thick);
    } else {
        p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.clip(tp, ()=>{
            if (o.belt) {
                for (const s of [
                    -1,
                    1
                ])p.band([
                    [
                        tcx - s * 0.75 * T.a,
                        chin - 0.05 * HH
                    ],
                    [
                        tcx + s * 0.8 * T.a,
                        torsoBot - 0.1 * HH
                    ]
                ], o.belt, 5.5 * u, 1.8 * u);
                const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
                p.poly([
                    [
                        xc - 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc + 3.5 * u
                    ],
                    [
                        xc - 3.5 * u,
                        yc + 3.5 * u
                    ]
                ], "#d9dde0", 1.5 * u);
            }
            if (o.sash) p.band([
                [
                    tcx - 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ],
                [
                    tcx + 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ]
            ], o.sash, 0.13 * HH, 1.8 * u);
            for(let i = 0; i < 4; i++){
                const y = chin + 0.12 * HH + i * 0.2 * HH;
                if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
                p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK);
                p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
            }
        });
        if (o.sash) {
            const s = facing || 1;
            p.poly([
                [
                    tcx + s * 0.55 * T.a,
                    torsoBot - 0.3 * HH
                ],
                [
                    tcx + s * 0.75 * T.a,
                    torsoBot + 0.05 * HH
                ],
                [
                    tcx + s * 0.45 * T.a,
                    torsoBot + 0.02 * HH
                ]
            ], o.sash, 1.6 * u);
        }
        p.inkRing(tp, ow, thick);
    }
    for (const a of arms)if (a.front) {
        drawArm(a);
        const [hx, hy] = a.pts[2];
        if (prop === "icecream") {
            p.poly([
                [
                    hx - 8 * u,
                    hy - 12 * u
                ],
                [
                    hx + 8 * u,
                    hy - 12 * u
                ],
                [
                    hx,
                    hy + 7 * u
                ]
            ], "#e0a35a", 1.8 * u);
            p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        } else if (Array.isArray(prop)) {
            const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
            const Rh = (pts)=>rotPts(pts, ang, hx, hy);
            p.band(Rh([
                [
                    hx,
                    hy + 12 * u
                ],
                [
                    hx,
                    hy - 44 * u
                ]
            ]), "#8a5a34", 5 * u, 1.5 * u, "round");
            p.poly(Rh([
                [
                    hx - 12 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 42 * u
                ],
                [
                    hx - 12 * u,
                    hy - 42 * u
                ]
            ]), "#7d848c", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        }
    }
    if (prop === "shako") {
        const [hx, hy] = arms[0].pts[2];
        p.poly([
            [
                hx - 14 * u,
                hy + 3 * u
            ],
            [
                hx + 14 * u,
                hy + 3 * u
            ],
            [
                hx + 16 * u,
                hy + 30 * u
            ],
            [
                hx - 16 * u,
                hy + 30 * u
            ]
        ], "#3a3d47", 2.2 * u);
        p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
        p.dot(hx, hy, 5.5 * u);
    }
    const Ah = A + headTilt, [cpx, cpy] = rotAbout([
        300,
        chin
    ], rad(A), [
        300,
        hipY
    ]);
    p.rot = Ah ? [
        rad(Ah),
        300,
        chin,
        cpx - 300,
        cpy - chin
    ] : null;
    hatBehind(p, o, H, 300, hc, light, thick, ow, false);
    const hp = blobPts(300, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
const ik = (hip, ank, l1, l2)=>{
    const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
    return [
        hip[0] + l1 * Math.cos(k),
        hip[1] + l1 * Math.sin(k)
    ];
};
const SWING_HIP = 733;
export const bodySide = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = {
        ...headBlob(seed, Bd.a, 1),
        asym: 0.12,
        rot: rad(3 + 3 * (rnd(seed, 7) - 0.5))
    };
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
    const thick = thickAngle(light), ow = 5 * u;
    const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
    const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
    const legs = [];
    let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
    if (mode === "march") {
        const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
        const st = (ph)=>{
            const c = ((phase + ph) % 1 + 1) % 1;
            if (c < 0.5) {
                const s = c / 0.5;
                return {
                    x: S / 2 - S * s,
                    h: 0,
                    stance: true,
                    s
                };
            }
            const s = (c - 0.5) / 0.5;
            return {
                x: -S / 2 + S * s - S / Math.PI * Math.sin(2 * Math.PI * s),
                h: liftH * Math.sin(Math.PI * s),
                stance: false,
                s
            };
        };
        const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
        const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
        hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
        for (const [L, near] of [
            [
                fL,
                false
            ],
            [
                nL,
                true
            ]
        ])legs.push({
            ank: [
                300 + L.x,
                ankY - L.h
            ],
            pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)),
            near
        });
        lean = 4 + 3 * Math.cos(2 * two * phase);
        nearFwd = nL.x / (S / 2);
    } else if (mode === "push") {
        hipY = ankY - 0.87 * legLen;
        legs.push({
            ank: [
                300 - 0.5 * legLen,
                ankY
            ],
            pitch: rad(-8),
            near: false
        }, {
            ank: [
                300 + 0.32 * legLen,
                ankY
            ],
            pitch: 0,
            near: true
        });
        lean = 14 * pose;
    } else if (mode === "swing") {
        hipY = SWING_HIP;
        const a = rad(60 * pose);
        for (const [dx, near] of [
            [
                -6,
                false
            ],
            [
                0,
                true
            ]
        ]){
            const knee = [
                300 + l1 * 0.98 + dx * u,
                hipY + 6 * u
            ];
            legs.push({
                ank: [
                    knee[0] + l2 * Math.sin(a),
                    knee[1] + l2 * Math.cos(a)
                ],
                pitch: -a * 0.5,
                near
            });
        }
    } else {
        legs.push({
            ank: [
                300 - 4 * u,
                ankY
            ],
            pitch: 0,
            near: false
        }, {
            ank: [
                300 + 4 * u,
                ankY
            ],
            pitch: 0,
            near: true
        });
    }
    const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip = [
        300,
        hipY
    ];
    p.rot = null;
    for (const L of legs){
        const knee = mode === "swing" ? [
            300 + l1 * 0.98 + (L.near ? 0 : -6 * u),
            hipY + 6 * u
        ] : ik(hip, L.ank, l1, l2);
        const hp0 = [
            300 + (L.near ? 0 : -5 * u),
            hipY
        ];
        p.stroke([
            hp0,
            knee,
            L.ank
        ], 5.8 * u, L.near ? nearCol : farCol);
        const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
        footStroke(p, [
            L.ank[0] - 3 * u * c,
            L.ank[1] - 3 * u * s
        ], [
            L.ank[0] + 13 * u * c,
            L.ank[1] + 13 * u * s + 0.5 * u
        ], 7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
    }
    p.rot = lean ? [
        rad(lean),
        300,
        hipY
    ] : null;
    const T = {
        a: (o.build === "stout" ? 0.36 : 0.31) * W,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.5,
        egg: 0.1,
        asym: 0.06,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
    const S = [
        tcx + 0.05 * T.a,
        chin + 0.14 * HH
    ], aLen = 0.95 * HH;
    const swingArm = (ang)=>{
        const e = [
            S[0] + Math.sin(ang) * aLen * 0.5,
            S[1] + Math.cos(ang) * aLen * 0.5
        ], a2 = ang + rad(16) * Math.sign(ang || 1);
        return [
            S,
            e,
            [
                e[0] + Math.sin(a2) * aLen * 0.5,
                e[1] + Math.cos(a2) * aLen * 0.5
            ]
        ];
    };
    const rifle = !!o.rifle && (mode === "march" || mode === "stand");
    const B0 = [
        tcx + 0.72 * T.a,
        chin + 0.58 * HH
    ], B1 = [
        tcx - 0.95 * T.a - 22 * u,
        crown - 0.4 * HH
    ];
    let near, far;
    if (mode === "swing") {
        near = [
            S,
            [
                S[0] + 12 * u,
                S[1] - 0.16 * HH
            ],
            [
                300 + 6 * u,
                chin - 0.3 * HH
            ]
        ];
        far = [
            S,
            [
                S[0] + 8 * u,
                S[1] - 0.18 * HH
            ],
            [
                300 + 2 * u,
                chin - 0.36 * HH
            ]
        ];
    } else if (mode === "push") {
        const reach = 0.55 * HH + 0.45 * HH * pose;
        let hN = [
            S[0] + reach,
            S[1] + 0.06 * HH
        ];
        if (opts.hand) {
            const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
            const tg = [
                300 + dx * Math.cos(th) - dy * Math.sin(th),
                hipY + dx * Math.sin(th) + dy * Math.cos(th)
            ];
            hN = [
                hN[0] + (tg[0] - hN[0]) * pose,
                hN[1] + (tg[1] - hN[1]) * pose
            ];
        }
        near = [
            S,
            [
                (S[0] + hN[0]) / 2,
                (S[1] + hN[1]) / 2 + 0.06 * HH
            ],
            hN
        ];
        far = [
            S,
            [
                (S[0] + hN[0]) / 2 - 4 * u,
                (S[1] + hN[1]) / 2 - 0.02 * HH
            ],
            [
                hN[0] - 6 * u,
                hN[1] - 0.08 * HH
            ]
        ];
    } else if (rifle) {
        near = [
            S,
            [
                S[0] - 4 * u,
                S[1] + 0.42 * HH
            ],
            B0
        ];
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0);
    } else {
        near = swingArm(rad(-30) * nearFwd);
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : null;
    }
    if (far) {
        p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm);
        p.dot(far[2][0], far[2][1], 5.5 * u);
    }
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, ()=>{
        if (o.belt) p.band([
            [
                tcx - 0.65 * T.a,
                chin - 0.05 * HH
            ],
            [
                tcx + 0.75 * T.a,
                torsoBot - 0.1 * HH
            ]
        ], o.belt, 5.5 * u, 1.8 * u);
        if (o.sash) p.band([
            [
                tcx - 1.3 * T.a,
                torsoBot - 0.32 * HH
            ],
            [
                tcx + 1.3 * T.a,
                torsoBot - 0.32 * HH
            ]
        ], o.sash, 0.13 * HH, 1.8 * u);
        if (!o.dress) for(let i = 0; i < 3; i++){
            const y = chin + 0.16 * HH + i * 0.24 * HH;
            p.dot(tcx + 0.8 * T.a, y, 3 * u, INK);
            p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
    });
    p.inkRing(tp, ow, thick);
    if (rifle) {
        p.band([
            B0,
            B1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(B0, B1, 0.6),
            B1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
    p.dot(near[2][0], near[2][1], 5.5 * u);
    const hx = 300 + 4 * u;
    hatBehind(p, o, H, hx, hc, light, thick, ow, true);
    const hp = blobPts(hx, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
export const swingKid = (p, o, kick, expr, light = DEF_LIGHT, blink = 0)=>{
    const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
    const seat = rope + 18, x0 = 150, x1 = 550;
    p.line([
        [
            350,
            20
        ],
        [
            x0 + 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
    p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
    const g = p.g;
    g.save();
    g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
    g.scale(k, k);
    bodySide(new Pen(g), o, {
        expr,
        mode: "swing",
        pose: kick,
        light,
        seed: 5,
        blink
    });
    g.restore();
    p.line([
        [
            350,
            20
        ],
        [
            x1 - 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
};
export const fxNote = (p, kind, col = "#1f2a44")=>{
    p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
    p.stroke([
        [
            110,
            190
        ],
        [
            110,
            40
        ]
    ], 14);
    if (kind === 0) p.poly([
        [
            110,
            40
        ],
        [
            170,
            70
        ],
        [
            170,
            110
        ],
        [
            110,
            82
        ]
    ], col, 8);
    else {
        p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
        p.stroke([
            [
                186,
                160
            ],
            [
                186,
                20
            ]
        ], 14);
        p.poly([
            [
                110,
                40
            ],
            [
                186,
                20
            ],
            [
                186,
                50
            ],
            [
                110,
                70
            ]
        ], col, 8);
    }
};
export const fxBurst = (p, t, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230)=>{
    const c = 250, e = 1 - (1 - t) ** 3;
    for(let i = 0; i < rays; i++){
        const a = rad(i * 360 / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
        p.poly([
            [
                c + r0 * 0.5 * Math.cos(a + 0.18),
                c + r0 * 0.5 * Math.sin(a + 0.18)
            ],
            [
                c + ra * Math.cos(a),
                c + ra * Math.sin(a)
            ],
            [
                c + r0 * 0.5 * Math.cos(a - 0.18),
                c + r0 * 0.5 * Math.sin(a - 0.18)
            ]
        ], col, Math.max(3, 8 * (1 - t)));
    }
    if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};
export const fxSplash = (p, t)=>{
    const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
    const blue = "#bfe8ff", deep = "#6cc0f0";
    if (rise > 0.02) {
        const pts = [];
        for(let i = 0; i < 19; i++){
            const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
            pts.push([
                c - 330 + 660 * i / 18,
                size - 120 - h
            ]);
        }
        p.poly([
            ...pts,
            [
                c + 330,
                size - 90
            ],
            [
                c - 330,
                size - 90
            ]
        ], blue, 10);
        p.ell(c, size - 100, 360, 46, deep, 10);
    }
    for(let i = 0; i < 8; i++){
        const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
        if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
    }
};
export const fxPuff = (p, t)=>{
    for(let i = 0; i < 5; i++){
        const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
        p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
    }
};
export const fxStars = (p, t)=>{
    for(let i = 0; i < 4; i++){
        const a = t * Math.PI * 2 + i * Math.PI / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts = [];
        for(let k = 0; k < 10; k++){
            const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90);
            pts.push([
                x + r * Math.cos(b),
                y + r * Math.sin(b)
            ]);
        }
        p.poly(pts, "#ffd84a", 6);
    }
};
export const fxCreak = (p, t)=>{
    const j = 6 * Math.sin(t * 40);
    for (const a of [
        -30,
        0,
        30
    ]){
        const b = rad(a - 90);
        p.stroke([
            [
                150 + 70 * Math.cos(b) + j,
                230 + 70 * Math.sin(b)
            ],
            [
                150 + 100 * Math.cos(b) + 10 + j,
                230 + 100 * Math.sin(b)
            ],
            [
                150 + 130 * Math.cos(b) + j,
                230 + 130 * Math.sin(b)
            ]
        ], 10);
    }
};
export const fxRing = (p, t)=>{
    const g = p.g;
    for(let k = 0; k < 3; k++){
        const u = t - k * 0.22;
        if (u <= 0 || u >= 1) continue;
        g.beginPath();
        g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
        g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa";
        g.lineWidth = 9 * (1 - u) + 3;
        g.stroke();
    }
};
export const fxSign = (p)=>{
    const g = p.g, RED = "#d42f2f";
    p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
    p.poly(rrect(14, 14, 686, 506, 40), null, 14);
    p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
    g.beginPath();
    g.moveTo(112, 470);
    g.quadraticCurveTo(350, 300, 588, 470);
    g.strokeStyle = INK;
    g.lineWidth = 16;
    g.lineCap = "round";
    g.stroke();
    for (const x of [
        88,
        612
    ])p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
    for (const x of [
        150,
        278,
        406,
        534
    ]){
        p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);
        p.stroke([
            [
                x - 8,
                210
            ],
            [
                x + 34,
                262
            ],
            [
                x + 46,
                338
            ]
        ], 15, INK);
        p.stroke([
            [
                x + 6,
                210
            ],
            [
                x - 12,
                274
            ],
            [
                x - 36,
                336
            ]
        ], 15, INK);
        p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);
        p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
    }
    for (const [a, b] of [
        [
            [
                96,
                70
            ],
            [
                604,
                452
            ]
        ],
        [
            [
                604,
                70
            ],
            [
                96,
                452
            ]
        ]
    ]){
        p.stroke([
            a,
            b
        ], 58, "#ffffff");
        p.stroke([
            a,
            b
        ], 42, RED);
    }
};
export const fxCloud = (p, seed)=>{
    const blobs = [
        [
            150,
            190,
            80
        ],
        [
            250,
            150,
            105
        ],
        [
            360,
            160,
            95
        ],
        [
            450,
            195,
            70
        ],
        [
            300,
            210,
            90
        ]
    ];
    for (const [x, y, r] of blobs)p.ell(x + seed * 37 % 20 - 10, y, r, r * 0.8, "#ffffff", 0);
    p.ell(300, 235, 230, 40, "#ffffff", 0);
};
export const fxShadow = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 256);
    g.save();
    g.filter = "blur(9px)";
    const lg = g.createLinearGradient(0, 205, 0, 22);
    lg.addColorStop(0, mix(col, WHITE, 0.08));
    lg.addColorStop(0.55, mix(col, WHITE, 0.3));
    lg.addColorStop(1, mix(col, WHITE, 0.85));
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(40, 205);
    g.bezierCurveTo(36, 120, 46, 50, 64, 30);
    g.bezierCurveTo(82, 50, 92, 120, 88, 205);
    g.closePath();
    g.fill();
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
};
export const fxContact = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.32,
            0.02
        ],
        [
            0.5,
            0.22
        ],
        [
            0.66,
            0.58
        ],
        [
            0.82,
            0.88
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
export const fxPlank = (p)=>{
    p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
    p.line([
        [
            40,
            46
        ],
        [
            150,
            44
        ],
        [
            270,
            50
        ]
    ], "#7d5234", 4);
    p.line([
        [
            60,
            62
        ],
        [
            200,
            64
        ],
        [
            284,
            60
        ]
    ], "#7d5234", 4);
    p.dot(36, 54, 5, INK);
    p.dot(284, 54, 5, INK);
};
export const fxDrum = (p)=>{
    p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
    p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
    p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
    p.line([
        [
            52,
            88
        ],
        [
            82,
            172
        ],
        [
            112,
            88
        ],
        [
            142,
            172
        ],
        [
            172,
            88
        ],
        [
            202,
            172
        ]
    ], INK, 6);
    p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};
export const fxBlob = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.5,
            0.04
        ],
        [
            0.64,
            0.18
        ],
        [
            0.76,
            0.42
        ],
        [
            0.87,
            0.72
        ],
        [
            0.95,
            0.92
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};

// ---------------- Ricks Clips style character renderer — LOCKED STYLE (matched to Ricks Clips frames) ----------------
// White round head (slightly wider than tall), THICK near-black brown brush outline heavier at the bottom (~6% of head width),
// pear-shaped pill body with clothes painted on, chunky brown limbs with small dark hands, small dark shoe ovals,
// big expressive face: dark oval / dash / ring / half-lid / >< eyes, thick arched brows high on the forehead,
// wide dark D-grin with a white tooth row, heavy frowns. Hats sit on the crown so the brows always show.
// Units: head radius = 100. Origin = between the feet on the ground (0, 0); pose "sit" origin = the seat. Up is negative y.
// Usage: rick(ctx2d, outfitObject, { pose, expr, look, L, R, propL, propR, headTilt }) after ctx.translate(x, y) + ctx.scale(s, s).

const LINE = "#2e211d", HEAD = "#f8f6f2", HEAD_SH = "#d8d1c8", LW = 6;
const D2R = Math.PI / 180;
const mulc = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => Math.max(0, Math.min(255, Math.round(v * (Array.isArray(k) ? k[i] : k))))); return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); };

// path helpers
const P = (g, pts, close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fillLine = (g, fill, lw = LW, col = LINE) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); } };
const ell = (g, x, y, rx, ry, fill, lw = LW, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); fillLine(g, fill, lw); };
const line = (g, pts, lw = LW, col = LINE) => { P(g, pts, false); g.lineWidth = lw; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };
const qc = (a, c, b, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); } return o; };
const sup = (cx, cy, rx, ry, nT = 2.6, nB = 2.6, n = 64) => { const o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? nT : nB); o.push([cx + rx * Math.sign(c) * Math.abs(c) ** e, cy + ry * Math.sign(s) * Math.abs(s) ** e]); } return o; };
const clip = (g, pts, fn) => { g.save(); P(g, pts); g.clip(); fn(); g.restore(); };
const softShade = (g, pts, cx, cy, r, base, sh) => { const gr = g.createRadialGradient(cx - 0.35 * r, cy - 0.4 * r, 0.1 * r, cx, cy, 1.25 * r); gr.addColorStop(0, base); gr.addColorStop(0.62, base); gr.addColorStop(1, sh); P(g, pts); g.fillStyle = gr; g.fill(); };


const inkRing = (g, pts, w0 = 7, k = 0.6, ang = Math.PI * 0.32, col = LINE) => {
  const n = pts.length; let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x / n; cy += y / n; }
  const out = [], inn = [];
  pts.forEach((q, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - ang)) * (1 + 0.08 * Math.sin(i * 1.7));
    out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]); });
  g.beginPath(); out.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); inn.reverse().forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = col; g.fill("evenodd");
};
// tapered brush stroke for limbs
const limbStroke = (g, pts, w0, w1, col = LINE) => { const n = pts.length; for (let i = 0; i < n - 1; i++) { const t = i / (n - 1); line(g, [pts[i], pts[i + 1]], w0 + (w1 - w0) * t, col); } };

// ---------- faces (measured from his close-ups; units: head radius 100) ----------
const FC = "#2b1f1c";
const EYES = {
  dot: (g, x, y) => ell(g, x, y, 8, 12.5, FC, 0),
  dash: (g, x, y) => line(g, [[x - 15, y], [x + 15, y]], 8, FC),
  ring: (g, x, y) => { ell(g, x, y, 18, 18, "#fff", 6); ell(g, x, y, 5, 5, FC, 0); },
  half: (g, x, y, s) => { g.save(); g.beginPath(); g.rect(x - 20, y - 2, 40, 30); g.clip(); ell(g, x, y - 1, 10, 11, FC, 0); g.restore(); line(g, [[x - 13, y - 2], [x + 13, y - 2]], 6, FC); },
  smug: (g, x, y, s) => { g.save(); g.beginPath(); g.rect(x - 20, y, 40, 30); g.clip(); ell(g, x + 2, y + 1, 10, 9, FC, 0); g.restore(); line(g, qc([x - 14, y + 2], [x, y - 3], [x + 14, y + 1]), 6, FC); },
  happy: (g, x, y) => line(g, qc([x - 15, y + 5], [x, y - 11], [x + 15, y + 5]), 7.5, FC),
  wink: (g, x, y) => line(g, qc([x - 14, y - 2], [x, y + 8], [x + 14, y - 2]), 7.5, FC),
  chev: (g, x, y, s) => line(g, [[x + 13 * s, y - 10], [x - 11 * s, y], [x + 13 * s, y + 10]], 7.5, FC),
};
// brow: [innerDy, outerDy, arch] ; arched thick strokes well above the eyes
const FACES = {
  neutral:   { eyes: ["dot", "dot"],   brows: [[0, 0, 6], [0, 0, 6]],       mouth: "small" },
  grin:      { eyes: ["dot", "dot"],   brows: [[-4, -2, 9], [-4, -2, 9]],   mouth: "grin" },
  beam:      { eyes: ["dash", "dash"], brows: [[-6, -4, 9], [-6, -4, 9]],   mouth: "grin" },
  smile:     { eyes: ["dot", "dot"],   brows: [[-3, -1, 7], [-3, -1, 7]],   mouth: "smile" },
  smugsmile: { eyes: ["happy", "happy"], brows: [[-4, -2, 7], [-4, -2, 7]], mouth: "smile" },
  smirk:     { eyes: ["smug", "smug"], brows: [[3, -1, 4], [-6, -10, 8]],   mouth: "smirk" },
  sly:       { eyes: ["smug", "dot"],  brows: [[6, 0, 3], [-8, -12, 9]],    mouth: "smirk" },
  bored:     { eyes: ["dash", "dash"], brows: [[-2, 0, 7], [-2, 0, 7]],     mouth: "flat" },
  sleepy:    { eyes: ["dash", "dash"], brows: [[2, 4, 3], [2, 4, 3]],       mouth: "tiny" },
  stern:     { eyes: ["half", "half"], brows: [[8, -3, 2], [8, -3, 2]],     mouth: "frown" },
  angry:     { eyes: ["half", "half"], brows: [[12, -6, 0], [12, -6, 0]],   mouth: "tinyfrown" },
  shock:     { eyes: ["ring", "ring"], brows: [[-10, -8, 8], [-10, -8, 8]], mouth: "o" },
  nervous:   { eyes: ["ring", "ring"], brows: [[-12, 2, 4], [-12, 2, 4]],   mouth: "squiggle", sweat: true },
  think:     { eyes: ["dot", "dot"],   brows: [[-8, 0, 6], [4, -6, 6]],     mouth: "tinyfrown" },
  laugh:     { eyes: ["chev", "chev"], brows: [[-6, -4, 8], [-6, -4, 8]],   mouth: "open" },
  wink:      { eyes: ["wink", "dot"],  brows: [[0, -2, 7], [-6, -8, 9]],    mouth: "grin" },
};
const RMOUTH = {
  small: (g, x, y) => line(g, [[x - 9, y + 2], [x + 9, y + 2]], 6.5, FC),
  tiny: (g, x, y) => line(g, [[x - 5, y + 4], [x + 6, y + 2]], 6, FC),
  flat: (g, x, y) => line(g, [[x - 14, y + 4], [x + 14, y + 3]], 6.5, FC),
  smile: (g, x, y) => line(g, qc([x - 30, y - 6], [x, y + 18], [x + 30, y - 6]), 7, FC),
  smirk: (g, x, y) => line(g, qc([x - 22, y + 6], [x + 4, y + 12], [x + 26, y - 6]), 7, FC),
  frown: (g, x, y) => line(g, qc([x - 30, y + 18], [x, y - 12], [x + 30, y + 18]), 7.5, FC),
  tinyfrown: (g, x, y) => { P(g, [...qc([x - 12, y + 8], [x, y - 2], [x + 12, y + 8]), ...qc([x + 12, y + 8], [x, y + 4], [x - 12, y + 8])]); fillLine(g, FC, 5, FC); },
  o: (g, x, y) => ell(g, x, y + 8, 11, 13, FC, 0),
  squiggle: (g, x, y) => { const p = []; for (let i = 0; i <= 10; i++) p.push([x - 10 + i * 2, y + 6 + 2.6 * Math.sin(i * 1.6)]); line(g, p, 4.5, FC); },
  grin: (g, x, y) => { const top = qc([x - 50, y - 8], [x, y + 4], [x + 50, y - 8], 18), bot = qc([x + 50, y - 8], [x, y + 60], [x - 50, y - 8], 18);
    P(g, [...top, ...bot]); fillLine(g, FC, 0);
    g.save(); P(g, [...top, ...bot]); g.clip(); g.fillStyle = "#ffffff"; for (let i = -3; i <= 3; i++) { const tx = x + i * 13; g.fillRect(tx - 5, y - 10, 10, 14); } g.restore();
    P(g, [...top, ...bot]); fillLine(g, null, 6, FC); },
  open: (g, x, y) => { const top = qc([x - 42, y - 6], [x, y + 2], [x + 42, y - 6], 18), bot = qc([x + 42, y - 6], [x, y + 80], [x - 42, y - 6], 18);
    P(g, [...top, ...bot]); fillLine(g, FC, 0); g.save(); P(g, [...top, ...bot]); g.clip(); g.fillStyle = "#fff"; for (let i = -2; i <= 2; i++) g.fillRect(x + i * 12 - 5, y - 10, 10, 13); ell(g, x + 4, y + 34, 18, 10, "#d8566a", 0); g.restore(); P(g, [...top, ...bot]); fillLine(g, null, 6, FC); },
};
const face = (g, cx, cy, expr, look = 0, o = {}) => {
  const F = FACES[expr] ?? FACES.neutral, ey = cy - 10, ex = 27, lx = look * 8;
  // Smooth expression transitions (hybrid compositor passes exprBlend {from,t} for ~10 frames
  // after a switch): brows lerp continuously, eyes/mouth/sweat swap at the midpoint.
  const bl = o.exprBlend && o.exprBlend.from && o.exprBlend.from !== expr ? o.exprBlend : null;
  const bu = bl ? Math.max(0, Math.min(1, bl.t)) : 1;
  const F0 = bl ? (FACES[bl.from] ?? F) : F;
  const pickF = bu < 0.5 ? F0 : F;
  [-1, 1].forEach((s, i) => {
    const ek = o.blink && !['dash', 'happy', 'chev', 'wink'].includes(pickF.eyes[i]) ? 'dash' : pickF.eyes[i];
    EYES[ek](g, cx + s * ex + lx, ey, s);
    if (!o.noBrows) { const bA = F0.brows[i], bB = F.brows[i]; const [di, dout, arch] = [bA[0] + (bB[0] - bA[0]) * bu, bA[1] + (bB[1] - bA[1]) * bu, bA[2] + (bB[2] - bA[2]) * bu], by = ey - 38, a = [cx + s * 12 + lx, by + di], b = [cx + s * 46 + lx, by + dout];
      line(g, qc(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - arch], b), 7.5, o.browCol ?? FC); }
  });
  if (pickF.sweat) { P(g, [[cx + 62, cy - 52], [cx + 54, cy - 36], [cx + 62, cy - 28], [cx + 70, cy - 36]]); fillLine(g, "#8fd0f5", 3.5, FC); }
  const mx = cx + lx * 0.6, my = cy + 28;
  const mouthKey = o.talk ? (o.talk > 0.5 ? 'o' : 'small') : pickF.mouth;
  const mShift = (mouthKey === 'open' || mouthKey === 'grin') ? -7 : 0;
  if (o.moustache) { for (const s of [-1, 1]) { P(g, [...qc([mx + s * 2, my - 12 + mShift], [mx + s * 22, my - 18 + mShift], [mx + s * 34, my - 2 + mShift]), ...qc([mx + s * 34, my - 2 + mShift], [mx + s * 38, my - 14 + mShift], [mx + s * 30, my - 16 + mShift]), [mx + s * 36, my - 12 + mShift], ...qc([mx + s * 30, my - 6 + mShift], [mx + s * 16, my - 4 + mShift], [mx + s * 2, my - 4 + mShift])]); fillLine(g, o.moustache, 3, FC); } }
  RMOUTH[mouthKey](g, mx, my + (o.moustache ? 6 : 0));
  if (o.goatee) { P(g, [[mx - 9, my + 18], [mx + 9, my + 18], [mx + 5, my + 38], [mx, my + 44], [mx - 5, my + 38]]); fillLine(g, o.goatee, 3, FC); }
};

// ---------- hats & hair ----------
const HATS = {
  cap: (g, cx, cy, o) => { const c = o.hatCol ?? "#d9433a"; g.save(); g.translate(cx, cy); g.rotate(-7 * D2R);
    const dome = [[-80, -60], ...qc([-80, -60], [-88, -132], [0, -132]), ...qc([0, -132], [88, -132], [80, -60]), ...qc([80, -60], [0, -78], [-80, -60])];
    softShade(g, dome, 0, -100, 90, c, mulc(c, 0.7)); clip(g, dome, () => { for (const dx of [-38, 0, 38]) { g.setLineDash([6, 5]); line(g, qc([dx * 0.15, -128], [dx * 1.05, -112], [dx * 1.5, -66]), 2.6, mulc(c, 1.35)); g.setLineDash([]); line(g, qc([dx * 0.15, -128], [dx * 1.05, -112], [dx * 1.5, -66]), 2, mulc(c, 0.62)); } });
    inkRing(g, dome, 9, 0.3, Math.PI * 0.5, FC); ell(g, 0, -131, 9, 6, mulc(c, 0.85), 4);
    const vis = [...qc([-70, -70], [0, -82], [78, -70]), ...qc([78, -70], [10, -40], [-70, -70])];
    softShade(g, vis, 0, -64, 70, mulc(c, 0.9), mulc(c, 0.65)); g.setLineDash([6, 5]); line(g, qc([-56, -66], [8, -52], [64, -66]), 2.4, mulc(c, 1.35)); g.setLineDash([]); inkRing(g, vis, 8, 0.3, Math.PI * 0.5, FC); g.restore(); },
  hair: (g, cx, cy, o) => { const c = o.hair ?? "#3a2a22"; const pts = [...qc([cx - 99, cy - 10], [cx - 112, cy - 120], [cx - 10, cy - 116]), ...qc([cx - 10, cy - 116], [cx + 108, cy - 118], [cx + 99, cy - 20]), ...qc([cx + 99, cy - 20], [cx + 70, cy - 64], [cx + 20, cy - 66]), ...qc([cx + 20, cy - 66], [cx - 40, cy - 48], [cx - 58, cy - 74]), ...qc([cx - 58, cy - 74], [cx - 80, cy - 40], [cx - 99, cy - 10])]; softShade(g, pts, cx, cy - 70, 100, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null); line(g, qc([cx - 30, cy - 100], [cx + 20, cy - 108], [cx + 60, cy - 90]), 4, mulc(c, 1.5)); },
  fedora: (g, cx, cy, o) => { const c = o.hatCol ?? "#3e3943", b = o.band ?? "#7c2630"; g.save(); g.translate(cx, cy - 18); g.rotate(-6 * D2R); const cr = [[-92, -48], ...qc([-92, -48], [-96, -150], [-60, -150]), ...qc([-60, -150], [0, -134], [60, -150]), ...qc([60, -150], [96, -150], [92, -48])]; softShade(g, cr, 0, -100, 100, c, mulc(c, 0.7)); clip(g, cr, () => { g.fillStyle = b; g.fillRect(-120, -82, 240, 30); line(g, [[-120, -82], [120, -82]], 2.5); }); P(g, cr); fillLine(g, null); line(g, qc([-40, -136], [0, -124], [40, -136]), 3, mulc(c, 0.6)); const br = [...qc([-150, -44], [0, -70], [150, -50]), ...qc([150, -50], [0, -14], [-150, -44])]; softShade(g, br, 0, -40, 150, mulc(c, 1.05), mulc(c, 0.72)); P(g, br); fillLine(g, null); g.restore(); },
  hardhat: (g, cx, cy, o) => { const c = o.hatCol ?? "#f5c02e"; const d = [[cx - 102, cy - 30], ...qc([cx - 102, cy - 30], [cx - 104, cy - 140], [cx, cy - 138]), ...qc([cx, cy - 138], [cx + 104, cy - 140], [cx + 102, cy - 30])]; softShade(g, d, cx, cy - 90, 100, c, mulc(c, [0.8, 0.7, 0.55])); clip(g, d, () => { g.fillStyle = mulc(c, [1.04, 1.02, 0.86]); g.fillRect(cx - 14, cy - 150, 28, 130); }); P(g, d); fillLine(g, null); P(g, [[cx - 122, cy - 32], [cx + 122, cy - 32], [cx + 116, cy - 16], [cx - 116, cy - 16]]); fillLine(g, mulc(c, 0.9)); },
  straw: (g, cx, cy, o) => { const c = "#e9c86f"; const br = sup(cx, cy - 40, 172, 30, 2, 2); softShade(g, br, cx, cy - 40, 170, c, mulc(c, [0.8, 0.72, 0.6])); clip(g, br, () => { for (let i = -10; i <= 10; i++) line(g, [[cx + i * 18, cy - 70], [cx + i * 22, cy - 10]], 1.6, "#c99b42"); }); P(g, br); fillLine(g, null); const cr = [[cx - 82, cy - 46], ...qc([cx - 82, cy - 46], [cx - 84, cy - 132], [cx, cy - 130]), ...qc([cx, cy - 130], [cx + 84, cy - 132], [cx + 82, cy - 46])]; softShade(g, cr, cx, cy - 90, 90, c, mulc(c, [0.8, 0.72, 0.6])); clip(g, cr, () => { g.fillStyle = "#c0392b"; g.fillRect(cx - 100, cy - 78, 200, 22); }); P(g, cr); fillLine(g, null); },
  pilot: (g, cx, cy, o) => { const c = "#28324f"; const top = [[cx - 92, cy - 40], [cx - 118, cy - 112], ...qc([cx - 118, cy - 112], [cx, cy - 140], [cx + 118, cy - 112]), [cx + 92, cy - 40]]; softShade(g, top, cx, cy - 90, 110, c, mulc(c, 0.7)); P(g, top); fillLine(g, null); P(g, [[cx - 94, cy - 64], [cx + 94, cy - 64], [cx + 92, cy - 40], [cx - 92, cy - 40]]); fillLine(g, "#1a2238"); line(g, [[cx - 90, cy - 58], [cx + 90, cy - 58]], 3.5, "#e5c158"); P(g, [...qc([cx - 80, cy - 42], [cx, cy - 52], [cx + 80, cy - 42]), ...qc([cx + 80, cy - 42], [cx, cy - 14], [cx - 80, cy - 42])]); fillLine(g, "#14182a"); ell(g, cx, cy - 92, 10, 10, "#e5c158", 3); for (const s of [-1, 1]) { P(g, [[cx + s * 8, cy - 96], [cx + s * 40, cy - 104], [cx + s * 34, cy - 88], [cx + s * 8, cy - 86]]); fillLine(g, "#e5c158", 2.5); } },
  beanie: (g, cx, cy, o) => { const c = o.hatCol ?? "#c0392b"; const d = [[cx - 101, cy - 34], ...qc([cx - 101, cy - 34], [cx - 104, cy - 150], [cx, cy - 146]), ...qc([cx, cy - 146], [cx + 104, cy - 150], [cx + 101, cy - 34])]; softShade(g, d, cx, cy - 90, 100, c, mulc(c, 0.7)); clip(g, d, () => { for (let i = -6; i <= 6; i++) line(g, [[cx + i * 16, cy - 40], [cx + i * 13, cy - 150]], 2, mulc(c, 0.8)); }); P(g, d); fillLine(g, null); P(g, sup(cx, cy - 40, 106, 20, 2.2, 2.2)); fillLine(g, mulc(c, 0.88)); ell(g, cx, cy - 152, 18, 16, mulc(c, 1.15)); },
  tophat: (g, cx, cy, o) => { const c = "#24222a"; P(g, [[cx - 68, cy - 70], [cx - 74, cy - 230], [cx + 74, cy - 230], [cx + 68, cy - 70]]); fillLine(g, c); g.fillStyle = "#7c2630"; g.fillRect(cx - 69, cy - 104, 138, 26); line(g, [[cx - 69, cy - 104], [cx + 69, cy - 104]], 2.5); line(g, [[cx - 69, cy - 78], [cx + 69, cy - 78]], 2.5); P(g, sup(cx, cy - 70, 112, 16, 2, 2)); fillLine(g, c); line(g, [[cx - 50, cy - 210], [cx - 46, cy - 120]], 5, "#4a4752"); },
  laurel: (g, cx, cy) => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = (205 + i * 20) * D2R, x = cx + s * -Math.cos(a) * 98, y = cy - 20 + Math.sin(a) * 92; ell(g, x, y, 15, 7, i % 2 ? "#79a53e" : "#5f8a30", 2.6, s * (0.7 + i * 0.3)); } },
  bald: (g, cx, cy, o) => { for (const s of [-1, 1]) ell(g, cx + s * 94, cy - 6, 20, 30, o.hair ?? "#f2f0ea", 3.5); },
  bun: (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); },
  long: (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); },
  pigtails: (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); },
  curly: (g, cx, cy, o) => { const c = o.hair ?? "#1e1714"; for (let i = 0; i < 9; i++) { const a = (195 + i * 19) * D2R; ell(g, cx + Math.cos(a) * 92, cy - 30 + Math.sin(a) * 86, 30, 28, i % 2 ? c : mulc(c, 1.2), 3.5); } },
  spiky: (g, cx, cy, o) => { const c = o.hair ?? "#f2f0ea", pts = []; for (let i = 0; i <= 12; i++) { const a = (188 + i * 164 / 12) * D2R, r = i % 2 ? 100 : 140; pts.push([cx + Math.cos(a) * r, cy - 22 + Math.sin(a) * r * 0.95]); } softShade(g, pts, cx, cy - 80, 120, c, mulc(c, 0.8)); P(g, pts); fillLine(g, null); },
};
const HAIR_BEHIND = {
  bun: (g, cx, cy, o) => ell(g, cx + 10, cy - 116, 40, 34, o.hair ?? "#2b211c"),
  long: (g, cx, cy, o) => { const c = o.hair ?? "#6b4226", pts = sup(cx, cy + 40, 110, 128, 2.2, 3); softShade(g, pts, cx, cy, 130, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null); },
  pigtails: (g, cx, cy, o) => { for (const s of [-1, 1]) { ell(g, cx + s * 118, cy + 6, 30, 46, o.hair ?? "#5a3b2a", LW, s * -0.4); ell(g, cx + s * 96, cy - 30, 9, 9, "#e2453c", 3); } },
  curly: (g, cx, cy, o) => { const c = o.hair ?? "#1e1714"; for (let i = 0; i < 12; i++) { const a = (150 + i * 22) * D2R; ell(g, cx + Math.cos(a) * 108, cy - 10 + Math.sin(a) * 100, 36, 34, c, 3.5); } },
};

// ---------- clothes painted on the pill body ----------
const OUTFIT = {
  overalls: (g, b, o) => { const sl = o.top ?? "#f2b733"; for (const sd of [-1, 1]) { P(g, sup(b.cx + sd * (b.w / 2 - 6), b.y0 + 44, 26, 40, 2, 2)); fillLine(g, mulc(sl, 0.92), 3); }
    OUTFIT._overalls(g, b, o);
    g.setLineDash([7, 6]); line(g, [[b.cx - 30, b.y0 + 72], [b.cx + 30, b.y0 + 72], [b.cx + 30, b.y0 + 116], [b.cx - 30, b.y0 + 116], [b.cx - 30, b.y0 + 72]], 2.2, "#f2c14e"); line(g, [[b.x0 - 10, b.y0 + 124], [b.x1 + 10, b.y0 + 128]], 2.2, "#f2c14e"); g.setLineDash([]);
    for (let i = 0; i < 3; i++) line(g, qc([b.cx - 40 + i * 30, b.y1 - 70], [b.cx - 36 + i * 30, b.y1 - 40], [b.cx - 42 + i * 30, b.y1 - 12]), 2.2, mulc(o.pants ?? "#5d86b8", 0.75)); },
  _overalls: (g, b, o) => { g.fillStyle = o.top ?? "#f2b733"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); const den = o.pants ?? "#5d86b8"; P(g, [[b.cx - 46, b.y0 + 62], [b.cx + 46, b.y0 + 62], [b.cx + 50, b.y0 + 116], [b.x1 + 20, b.y0 + 120], [b.x1 + 20, b.y1 + 20], [b.x0 - 20, b.y1 + 20], [b.x0 - 20, b.y0 + 120], [b.cx - 50, b.y0 + 116]]); fillLine(g, den, 3); for (const s of [-1, 1]) { line(g, [[b.cx + s * 40, b.y0 + 64], [b.cx + s * 52, b.y0 - 5]], 14, LINE); line(g, [[b.cx + s * 40, b.y0 + 64], [b.cx + s * 52, b.y0 - 5]], 9, den); ell(g, b.cx + s * 38, b.y0 + 70, 6, 6, "#e5c158", 2.5); } P(g, [[b.cx - 26, b.y0 + 80], [b.cx + 26, b.y0 + 80], [b.cx + 26, b.y0 + 112], [b.cx - 26, b.y0 + 112]]); fillLine(g, mulc(den, 0.92), 2.5); g.setLineDash([5, 5]); line(g, [[b.cx - 22, b.y0 + 84], [b.cx + 22, b.y0 + 84]], 1.6, "#e5c158"); g.setLineDash([]); if (o.patch) { P(g, [[b.cx - 12, b.y0 + 88], [b.cx + 12, b.y0 + 88], [b.cx + 12, b.y0 + 108], [b.cx - 12, b.y0 + 108]]); fillLine(g, o.patch, 2); } },
  suit: (g, b, o) => { const c = o.top ?? "#2b2f3d"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); P(g, [[b.cx - 30, b.y0 - 10], [b.cx + 30, b.y0 - 10], [b.cx, b.y0 + 96]]); fillLine(g, o.shirt ?? "#f6f3ee", 3); if (o.tie) { P(g, [[b.cx - 7, b.y0 + 8], [b.cx + 7, b.y0 + 8], [b.cx + 12, b.y0 + 74], [b.cx, b.y0 + 90], [b.cx - 12, b.y0 + 74]]); fillLine(g, o.tie, 3); } for (const s of [-1, 1]) { P(g, [[b.cx + s * 30, b.y0 - 10], [b.cx + s * 60, b.y0 + 4], [b.cx + s * 38, b.y0 + 44], [b.cx + s * 6, b.y0 + 110]]); fillLine(g, mulc(c, 1.15), 3); } if (o.trim) for (const s of [-1, 1]) line(g, [[b.cx + s * 31, b.y0 - 6], [b.cx + s * 5, b.y0 + 108]], 3, o.trim); ell(g, b.cx, b.y0 + 132, 4.5, 4.5, LINE, 0); ell(g, b.cx, b.y0 + 168, 4.5, 4.5, LINE, 0); },
  trench: (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: o.top ?? "#c09257" }); g.fillStyle = mulc(o.top ?? "#c09257", 0.75); g.fillRect(b.x0 - 20, b.y0 + 150, b.w + 40, 16); line(g, [[b.x0 - 20, b.y0 + 150], [b.x1 + 20, b.y0 + 150]], 2.5); line(g, [[b.x0 - 20, b.y0 + 166], [b.x1 + 20, b.y0 + 166]], 2.5); for (const s of [-1, 1]) for (const k of [118, 186]) ell(g, b.cx + s * 26, b.y0 + k, 5, 5, "#4a3222", 2); },
  lab: (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: "#f4f6f8", shirt: o.shirt ?? "#8dbbe4" }); P(g, [[b.cx + 22, b.y0 + 96], [b.cx + 52, b.y0 + 96], [b.cx + 52, b.y0 + 120], [b.cx + 22, b.y0 + 120]]); fillLine(g, "#e9edf1", 2.5); line(g, [[b.cx + 30, b.y0 + 86], [b.cx + 30, b.y0 + 104]], 4, "#3d6fb5"); line(g, [[b.cx + 41, b.y0 + 84], [b.cx + 41, b.y0 + 104]], 4, "#c0392b"); },
  toga: (g, b, o) => { g.fillStyle = "#f3eee2"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); P(g, [[b.x0 - 20, b.y0 + 4], [b.x0 + 10, b.y0 - 20], [b.x1 + 20, b.y1 - 40], [b.x1 + 20, b.y1 + 10]]); fillLine(g, o.sash ?? "#6b3c8f", 3); for (let i = 0; i < 3; i++) line(g, qc([b.x0, b.y0 + 70 + i * 40], [b.cx - 10, b.y0 + 84 + i * 40], [b.cx + 30, b.y0 + 110 + i * 40]), 2.2, "#cfc6b2"); },
  hoodie: (g, b, o) => { const c = o.top ?? "#3f8f6f"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); P(g, sup(b.cx, b.y0 + 4, 52, 20, 2, 2)); fillLine(g, mulc(c, 0.86), 3); for (const s of [-1, 1]) line(g, [[b.cx + s * 12, b.y0 + 18], [b.cx + s * 14, b.y0 + 62]], 3, "#f4f1ea"); P(g, [[b.cx - 44, b.y0 + 140], [b.cx + 44, b.y0 + 140], [b.cx + 52, b.y0 + 186], [b.cx - 52, b.y0 + 186]]); fillLine(g, mulc(c, 0.92), 3); if (o.print) ell(g, b.cx, b.y0 + 96, 20, 20, o.print, 3); },
  vest: (g, b, o) => { g.fillStyle = o.top ?? "#5c6b7a"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (const s of [-1, 1]) { P(g, [[b.cx + s * 12, b.y0 - 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y1 + 20], [b.cx + s * 10, b.y1 + 20]]); fillLine(g, "#ff8a1f", 3); } for (const y of [b.y0 + 100, b.y0 + 140]) { g.fillStyle = "#eef3f5"; g.fillRect(b.x0 - 20, y, b.w + 40, 12); line(g, [[b.x0 - 20, y], [b.x1 + 20, y]], 2); line(g, [[b.x0 - 20, y + 12], [b.x1 + 20, y + 12]], 2); } },
  pilot: (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: "#28324f", tie: "#1a2238", trim: "#e5c158" }); for (const s of [-1, 1]) { P(g, [[b.cx + s * 40, b.y0 - 2], [b.cx + s * 74, b.y0 + 4], [b.cx + s * 72, b.y0 + 16], [b.cx + s * 40, b.y0 + 12]]); fillLine(g, "#e5c158", 2.5); } },
  school: (g, b, o) => { g.fillStyle = o.top ?? "#ffffff"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 4], [b.cx + s * 34, b.y0 - 6], [b.cx + s * 24, b.y0 + 22]]); fillLine(g, "#ffffff", 2.5); } if (o.tie) { P(g, [[b.cx - 7, b.y0 + 8], [b.cx + 7, b.y0 + 8], [b.cx + 11, b.y0 + 70], [b.cx, b.y0 + 84], [b.cx - 11, b.y0 + 70]]); fillLine(g, o.tie, 3); } g.fillStyle = o.pants ?? "#3b5b9a"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3); if (o.backpack) for (const s of [-1, 1]) line(g, [[b.cx + s * 50, b.y0 - 10], [b.cx + s * 56, b.y1 - 50]], 12, o.backpack); },
  tee: (g, b, o) => { g.fillStyle = o.top ?? "#4f7fb8"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); line(g, qc([b.cx - 26, b.y0 - 4], [b.cx, b.y0 + 20], [b.cx + 26, b.y0 - 4]), 3); g.fillStyle = o.pants ?? "#3b3f52"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3); },
};

// ---------- props (thin outline style) ----------
const PROPS = {
  pipe: (g, x, y) => { line(g, qc([x, y], [x + 22, y + 14], [x + 40, y + 14]), 9); line(g, qc([x, y], [x + 22, y + 14], [x + 40, y + 14]), 5, "#3a271c"); P(g, [[x + 34, y - 10], [x + 60, y - 10], [x + 57, y + 20], [x + 46, y + 26], [x + 37, y + 20]]); fillLine(g, "#6a3f22", 3.5); ell(g, x + 47, y - 10, 13, 4, "#ff8a3d", 3); },
  clipboard: (g, x, y) => { P(g, [[x - 28, y - 40], [x + 28, y - 40], [x + 28, y + 34], [x - 28, y + 34]]); fillLine(g, "#b07a45", 3.5); P(g, [[x - 21, y - 30], [x + 21, y - 30], [x + 21, y + 27], [x - 21, y + 27]]); fillLine(g, "#fff", 2); for (let i = 0; i < 4; i++) line(g, [[x - 14, y - 18 + i * 11], [x + 14, y - 18 + i * 11]], 2, "#8a8a9a"); },
  flask: (g, x, y) => { const f = [[x - 7, y - 40], [x + 7, y - 40], [x + 7, y - 18], [x + 26, y + 18], [x - 26, y + 18], [x - 7, y - 18]]; P(g, f); fillLine(g, "#e9f6ff", 0); clip(g, f, () => { g.fillStyle = "#55e08a"; g.fillRect(x - 30, y - 2, 60, 24); }); P(g, f); fillLine(g, null, 3.5); ell(g, x + 6, y - 54, 6, 6, "#9cf0b8", 2.5); ell(g, x - 4, y - 70, 4, 4, "#9cf0b8", 2.5); },
  pitchfork: (g, x, y) => { line(g, [[x, y + 150], [x, y - 140]], 9); line(g, [[x, y + 150], [x, y - 140]], 5, "#a8743f"); line(g, [[x - 22, y - 140], [x + 22, y - 140]], 6); for (const dx of [-22, 0, 22]) line(g, [[x + dx, y - 140], [x + dx, y - 186]], 4.5); },
  wrench: (g, x, y) => { line(g, [[x, y], [x + 10, y - 60]], 13); line(g, [[x, y], [x + 10, y - 60]], 8, "#b6bec7"); ell(g, x + 12, y - 70, 17, 17, "#b6bec7", 3.5); ell(g, x + 12, y - 82, 7, 9, "#7a4a12", 0); },
  briefcase: (g, x, y) => { P(g, [[x - 36, y + 8], [x + 36, y + 8], [x + 36, y + 56], [x - 36, y + 56]]); fillLine(g, "#5a3524", 3.5); line(g, qc([x - 12, y + 8], [x, y - 10], [x + 12, y + 8]), 4); P(g, [[x - 5, y + 20], [x + 5, y + 20], [x + 5, y + 30], [x - 5, y + 30]]); fillLine(g, "#e5c158", 2); },
  scroll: (g, x, y) => { P(g, sup(x, y, 11, 36, 4, 4)); fillLine(g, "#f2e2b8", 3); for (const s of [-1, 1]) ell(g, x, y + s * 36, 15, 6, "#d9c08a", 3); },
  phone: (g, x, y) => { P(g, sup(x, y, 12, 22, 4, 4)); fillLine(g, "#22232b", 3); P(g, sup(x, y - 1, 9, 17, 4, 4)); fillLine(g, "#7cc4ff", 0); },
  book: (g, x, y) => { P(g, [[x - 32, y - 22], [x, y - 16], [x + 32, y - 22], [x + 32, y + 22], [x, y + 28], [x - 32, y + 22]]); fillLine(g, "#fff", 3); line(g, [[x, y - 16], [x, y + 28]], 2.5); },
  magnifier: (g, x, y) => { line(g, [[x, y], [x + 20, y - 24]], 10); line(g, [[x, y], [x + 20, y - 24]], 6, "#5a3524"); ell(g, x + 34, y - 44, 22, 22, "rgba(200,235,255,0.6)", 4.5); },
  coffee: (g, x, y) => { P(g, [[x - 14, y - 20], [x + 14, y - 20], [x + 11, y + 20], [x - 11, y + 20]]); fillLine(g, "#fff", 3); g.fillStyle = "#b0784a"; g.fillRect(x - 12, y - 6, 24, 10); P(g, [[x - 17, y - 27], [x + 17, y - 27], [x + 17, y - 19], [x - 17, y - 19]]); fillLine(g, "#5a3524", 2.5); },
  coin: (g, x, y) => { ell(g, x, y, 22, 22, "#f2c14e", 3.5); ell(g, x, y, 15, 15, null, 2); },
};

// ---------- the character ----------
// o: { kid, top, pants, shoes, outfit, tie, shirt, trim, hat, hatCol, band, hair, hairStyle, glasses, beard, moustache, goatee, backpack, sash, print, patch, laurel }
// opts: { pose: "stand"|"sit", expr, look, L, R, propL, propR, lean, headTilt, flip }
const rickBody = (g, o, opts = {}) => {
  // Permanent narrator Josh (locked Option A, narration ONLY) dispatches directly to drawJosh
  if (o && o.brand === "josh" && typeof drawJosh === "function") return drawJosh(g, opts);
  if (typeof assertNotJoshClone === "function") assertNotJoshClone(o, o?.name ?? "story_cast");
  const { pose = "stand", expr = "neutral", look = 0, L = "hang", R = "hang", propL = null, propR = null, headTilt = 0, weight = 1 } = opts;
  const kid = !!o.kid, BW = kid ? 62 : 66, BH = kid ? 170 : 225, LL = kid ? 175 : 255;
  const bodyBot = pose === "sit" ? 0 : -LL, bodyTop = bodyBot - BH;
  const hcy = bodyTop - 92 + 30, hcx = 0;
  const legCol = FC, limb = 11.5 * weight;
  const b = { cx: 0, x0: -BW, x1: BW, y0: bodyTop, y1: bodyBot, w: 2 * BW, h: BH };
  // legs
  if (pose === "sit") {
    for (const s of [-1, 1]) { const hx = s * 22, kx = s * 30, ky = bodyBot + 8, fy = bodyBot + LL * 0.66; limbStroke(g, qc([hx, bodyBot - 10], [kx + s * 2, ky - 4], [kx, ky + 6], 6), limb, limb, legCol); limbStroke(g, qc([kx, ky + 6], [kx + s * 4, (ky + fy) / 2], [kx + s * 2, fy], 10), limb, limb * 0.92, legCol); ell(g, kx + s * 12, fy + 2, 19 * weight, 9.5 * weight, o.shoes ?? FC, 0); }
  } else {
    for (const s of [-1, 1]) { const ph = opts.walk == null ? 0 : Math.sin(2 * Math.PI * (opts.walk + (s > 0 ? 0.5 : 0))), up = Math.max(0, ph) * 34, sw = ph * 10;
      const hx = s * 24, fx = hx + s * 2 + sw, fy = -6 - up; limbStroke(g, qc([hx, bodyBot - 10], [hx + s * 4 + sw * 0.5 + up * 0.4 * s, bodyBot + LL * 0.5 - up * 0.3], [fx, fy], 12), limb, limb * 0.92, legCol); ell(g, fx + s * 12, fy + 1, 19 * weight, 9.5 * weight, o.shoes ?? FC, 0); }
  }
  // backpack / long hair behind
  if (o.backpack) { P(g, sup(0, bodyTop + BH * 0.42, BW + 20, BH * 0.4, 3, 3)); fillLine(g, o.backpack, LW); }
  // arms (behind-the-body ones first)
  const sh = (s) => [s * (BW - 8), bodyTop + 52];
  const ARM = {
    hang: (s) => [sh(s), [s * (BW + 16), bodyTop + 120], [s * (BW + 12), bodyTop + 190]],
    hip: (s) => [sh(s), [s * (BW + 50), bodyTop + 110], [s * (BW - 2), bodyTop + 150]],
    wave: (s) => [sh(s), [s * (BW + 52), bodyTop + 20], [s * (BW + 62), bodyTop - 70]],
    up: (s) => [sh(s), [s * (BW + 40), bodyTop - 20], [s * (BW + 34), bodyTop - 110]],
    point: (s) => [sh(s), [s * (BW + 60), bodyTop + 50], [s * (BW + 120), bodyTop + 34]],
    hold: (s) => [sh(s), [s * (BW + 26), bodyTop + 130], [s * (BW - 30), bodyTop + 118]],
    holdUp: (s) => [sh(s), [s * (BW + 40), bodyTop + 120], [s * (BW + 34), bodyTop + 50]],
    staff: (s) => [sh(s), [s * (BW + 30), bodyTop + 120], [s * (BW + 34), bodyTop + 96]],
    chin: (s) => [sh(s), [s * (BW + 20), bodyTop + 110], [s * 20, hcy + 92]],
    mouth: (s) => [sh(s), [s * (BW + 34), bodyTop + 90], [s * 44, hcy + 56]],
    cross: (s) => [sh(s), [s * (BW + 10), bodyTop + 110], [-s * 26, bodyTop + 96]],
    thumb: (s) => [sh(s), [s * (BW + 44), bodyTop + 80], [s * (BW + 70), bodyTop + 34]],
  };
  const front = new Set(["hold", "chin", "mouth", "cross"]);
  const armPts = (s, pose) => { if (pose && typeof pose === 'object') { const A = (ARM[pose.a] ?? ARM.hang)(s), B = (ARM[pose.b] ?? ARM.hang)(s), t = pose.t; return A.map((p, i) => [p[0] + (B[i][0] - p[0]) * t, p[1] + (B[i][1] - p[1]) * t]); } return (ARM[pose] ?? ARM.hang)(s); };
  const pname = (p) => (p && typeof p === 'object' ? (p.t < 0.5 ? p.a : p.b) : p);
  const drawArm = (s, pose0, prop) => {
    const [a, k, h] = armPts(s, pose0), pose = pname(pose0);
    limbStroke(g, qc(a, k, h, 10), limb, limb * 0.9);
    if (prop && PROPS[prop] && prop !== "pipe") PROPS[prop](g, h[0], h[1]);
    ell(g, h[0], h[1], 10.5 * weight, 10.5 * weight, FC, 0);
    if (pose === "point") line(g, [[h[0], h[1]], [h[0] + s * 22, h[1] - 3]], 7, FC);
    if (pose === "thumb") line(g, [[h[0], h[1]], [h[0] + s * 4, h[1] - 22]], 7, FC);
  };
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (!front.has(pname(p))) drawArm(s, p, pr); });
  // body pill
  const bcy = (bodyTop + bodyBot) / 2, pill = sup(0, bcy, BW, BH / 2, 2.2, 2.5).map(([x, y]) => [x * (1 + 0.13 * (y - bcy) / (BH / 2)), y]);
  g.save(); P(g, pill); g.clip(); (OUTFIT[o.outfit ?? "tee"])(g, b, o);
  const shg = g.createLinearGradient(-BW, 0, BW, 0); shg.addColorStop(0, "rgba(255,255,255,0.10)"); shg.addColorStop(0.55, "rgba(0,0,0,0)"); shg.addColorStop(1, "rgba(30,15,40,0.22)"); g.fillStyle = shg; g.fillRect(-BW - 10, bodyTop - 10, 2 * BW + 20, BH + 20);
  g.restore();
  inkRing(g, pill, 11 * weight, 0.35, Math.PI * 0.5, FC);
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (front.has(pname(p))) drawArm(s, p, pr); });
  // head
  g.save(); if (headTilt) { g.translate(hcx, hcy + 90); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 90)); }
  if (HAIR_BEHIND[o.hairStyle] && !["hardhat", "pilot"].includes(o.hat)) HAIR_BEHIND[o.hairStyle](g, hcx, hcy, o);
  const hp = sup(hcx, hcy, 102, 95, 2.05, 2.25, 80);
  softShade(g, hp, hcx, hcy, 100, HEAD, HEAD_SH); inkRing(g, hp, 12 * weight, 0.35, Math.PI * 0.5, FC);
  if (o.beard) { const bc = o.beard, top = hcy + 62;
    const bp = [[hcx - 72, top - 18], ...qc([hcx - 72, top - 18], [hcx - 92, top + 70], [hcx - 40, top + 104]), ...qc([hcx - 40, top + 104], [hcx - 20, top + 92], [hcx, top + 118]), ...qc([hcx, top + 118], [hcx + 20, top + 92], [hcx + 40, top + 104]), ...qc([hcx + 40, top + 104], [hcx + 92, top + 70], [hcx + 72, top - 18]), ...qc([hcx + 72, top - 18], [hcx, top + 20], [hcx - 72, top - 18])];
    softShade(g, bp, hcx, top + 40, 90, bc, mulc(bc, 0.82)); inkRing(g, bp, 9 * weight, 0.3, Math.PI * 0.5, FC);
    for (const dx of [-36, -12, 12, 36]) line(g, qc([hcx + dx, top + 34], [hcx + dx * 1.15, top + 62], [hcx + dx * 0.9, top + 88]), 3, mulc(bc, 0.78)); }
  g.save(); g.translate(hcx, hcy - 8); g.scale(1.2, 1.2); g.translate(-hcx, -(hcy - 8));
  face(g, hcx, hcy, expr, look, { blink: opts.blink, talk: opts.talk, exprBlend: opts.exprBlend, moustache: o.moustache, goatee: o.goatee, browCol: o.beard && o.hairStyle === "bald" ? "#9a958c" : LINE });
  g.restore();
  
  if (o.glasses === "goggles") { line(g, [[hcx - 100, hcy + 6], [hcx + 100, hcy + 6]], 9, "#3b3f52"); for (const s of [-1, 1]) ell(g, hcx + s * 30, hcy + 10, 22, 20, "rgba(190,232,255,0.55)", 5); }
  else if (o.glasses === "aviator") { for (const s of [-1, 1]) { P(g, [[hcx + s * 6, hcy - 4], [hcx + s * 54, hcy - 6], [hcx + s * 50, hcy + 20], [hcx + s * 30, hcy + 28], [hcx + s * 10, hcy + 16]]); fillLine(g, "#2a2f3a", 3.5); } line(g, [[hcx - 6, hcy - 2], [hcx + 6, hcy - 2]], 3.5); }
  else if (o.glasses === "round" || o.glasses === true) { const gy = hcy - 12; for (const s of [-1, 1]) { line(g, [[hcx + s * 55, gy - 1], [hcx + s * 95, gy - 5]], 4, FC); ell(g, hcx + s * 32, gy, 24, 22, "rgba(255,255,255,0.22)", 5); } line(g, [[hcx - 8, gy], [hcx + 8, gy]], 5, FC); }
  const hk = o.hat ?? o.hairStyle ?? (o.hair ? "hair" : null);
  const FIT = { cap: [20, 0.98], fedora: [30, 0.9], hardhat: [28, 0.84], straw: [30, 0.95], pilot: [16, 0.86], beanie: [26, 0.84], tophat: [24, 0.95], hair: [10, 1], bun: [10, 1], long: [10, 1], pigtails: [10, 1], spiky: [6, 1], curly: [10, 1] };
  if (hk && HATS[hk]) { const [dy, sx] = FIT[hk] ?? [0, 1]; g.save(); g.translate(hcx, hcy - dy); g.scale(sx, 1); HATS[hk](g, 0, 0, o); g.restore(); }
  if (o.laurel) HATS.laurel(g, hcx, hcy, o);
  if (propL === "pipe" || propR === "pipe") PROPS.pipe(g, hcx + 30, hcy + 30);
  g.restore();
};
export const SIT_LIFT = (kid) => 0; // in pose "sit" the origin is the seat (bottom of the body)

// squash & stretch around the feet; everything else lives in rickBody
export const rick = (g, o, opts = {}) => { const q = opts.squash || 0; if (!q) return rickBody(g, o, opts); g.save(); g.scale(1 + q, 1 - q); rickBody(g, o, opts); g.restore(); };


// ---------- story additions, same locked look (thick FC ink, soft shade, painted detail) ----------
OUTFIT.dress = (g, b, o) => {
  const c = o.top ?? "#8a4f7d"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // white collar, buttons, belt, skirt pleats
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 40, b.y0 - 6], [b.cx + s * 30, b.y0 + 26]]); fillLine(g, "#f6f1e6", 3); }
  for (const k of [50, 80]) ell(g, b.cx, b.y0 + k, 5, 5, "#f6f1e6", 2.5);
  g.fillStyle = mulc(c, 0.7); g.fillRect(b.x0 - 20, b.y0 + 108, b.w + 40, 14); line(g, [[b.x0 - 20, b.y0 + 108], [b.x1 + 20, b.y0 + 108]], 2.5); line(g, [[b.x0 - 20, b.y0 + 122], [b.x1 + 20, b.y0 + 122]], 2.5);
  for (let i = -2; i <= 2; i++) line(g, [[b.cx + i * 22, b.y0 + 130], [b.cx + i * 30, b.y1 + 10]], 2.2, mulc(c, 0.72));
};
HATS.flatcap = (g, cx, cy, o) => { const c = o.hatCol ?? "#6b5a48"; g.save(); g.translate(cx, cy - 12); g.rotate(-5 * D2R);
  const top = [[-84, -62], ...qc([-84, -62], [-92, -128], [10, -126]), ...qc([10, -126], [104, -120], [96, -62]), ...qc([96, -62], [10, -74], [-84, -62])];
  softShade(g, top, 0, -100, 95, c, mulc(c, 0.7)); clip(g, top, () => { for (let i = -5; i <= 5; i++) line(g, [[i * 18, -130], [i * 20, -60]], 1.6, mulc(c, 0.8)); });
  inkRing(g, top, 9, 0.3, Math.PI * 0.5, FC); ell(g, 6, -124, 8, 5, mulc(c, 0.85), 3.5);
  const vis = [...qc([-66, -66], [10, -78], [86, -66]), ...qc([86, -66], [20, -46], [-66, -66])]; softShade(g, vis, 0, -60, 70, mulc(c, 0.9), mulc(c, 0.62)); inkRing(g, vis, 8, 0.3, Math.PI * 0.5, FC); g.restore(); };
HATS.bowler = (g, cx, cy, o) => { const c = o.hatCol ?? "#2a2428"; g.save(); g.translate(cx, cy - 14); g.rotate(-4 * D2R);
  const dome = [[-74, -70], ...qc([-74, -70], [-80, -170], [0, -168]), ...qc([0, -168], [80, -170], [74, -70])];
  softShade(g, dome, 0, -120, 85, c, mulc(c, 0.6)); clip(g, dome, () => { g.fillStyle = "#4a2a2e"; g.fillRect(-90, -96, 180, 22); line(g, [[-30, -150], [-20, -110]], 6, mulc(c, 1.8)); }); inkRing(g, dome, 9, 0.3, Math.PI * 0.5, FC);
  const br = sup(0, -70, 112, 15, 2, 2); softShade(g, br, 0, -70, 110, mulc(c, 1.1), mulc(c, 0.7)); inkRing(g, br, 8, 0.3, Math.PI * 0.5, FC); g.restore(); };
HATS.gendarme = (g, cx, cy, o) => { const c = "#26304d"; g.save(); g.translate(cx, cy - 10);
  const top = [[-82, -62], [-90, -146], ...qc([-90, -146], [0, -158], [90, -146]), [82, -62]]; softShade(g, top, 0, -110, 95, c, mulc(c, 0.65));
  clip(g, top, () => { g.fillStyle = "#b52a32"; g.fillRect(-100, -150, 200, 16); g.fillStyle = "#e5c158"; g.fillRect(-100, -86, 200, 8); }); inkRing(g, top, 9, 0.3, Math.PI * 0.5, FC);
  ell(g, 0, -114, 11, 13, "#e5c158", 4);
  const vis = [...qc([-70, -64], [0, -72], [70, -64]), ...qc([70, -64], [0, -40], [-70, -64])]; softShade(g, vis, 0, -58, 70, "#141826", "#0b0d16"); inkRing(g, vis, 8, 0.3, Math.PI * 0.5, FC); g.restore(); };
OUTFIT.uniform = (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: "#26304d", tie: "#141826", trim: "#e5c158" }); for (const k of [120, 150, 180]) ell(g, b.cx, b.y0 + k, 5, 5, "#e5c158", 2.5); P(g, [[b.cx + 30, b.y0 + 40], [b.cx + 52, b.y0 + 40], [b.cx + 52, b.y0 + 62], [b.cx + 41, b.y0 + 70], [b.cx + 30, b.y0 + 62]]); fillLine(g, "#e5c158", 2.5); };
OUTFIT.apron = (g, b, o) => { OUTFIT.tee(g, b, o); P(g, [[b.cx - 46, b.y0 + 40], [b.cx + 46, b.y0 + 40], [b.cx + 56, b.y1 + 20], [b.cx - 56, b.y1 + 20]]); fillLine(g, "#f1ece0", 3); line(g, [[b.cx - 46, b.y0 + 40], [b.cx - 40, b.y0 - 10]], 3); line(g, [[b.cx + 46, b.y0 + 40], [b.cx + 40, b.y0 - 10]], 3); P(g, [[b.cx - 22, b.y0 + 110], [b.cx + 22, b.y0 + 110], [b.cx + 22, b.y0 + 140], [b.cx - 22, b.y0 + 140]]); fillLine(g, "#e6dfd0", 2.5); };
PROPS.envelope = (g, x, y) => { P(g, [[x - 34, y - 22], [x + 34, y - 22], [x + 34, y + 22], [x - 34, y + 22]]); fillLine(g, "#efe3c4", 4, FC); line(g, [[x - 34, y - 22], [x, y + 4], [x + 34, y - 22]], 3.5, FC); ell(g, x, y + 4, 7, 7, "#b52a32", 2.5); P(g, [[x - 20, y - 30], [x + 18, y - 30], [x + 18, y - 22], [x - 20, y - 22]]); fillLine(g, "#7fae5a", 2.5, FC); };
PROPS.bill = (g, x, y) => { P(g, [[x - 26, y - 30], [x + 26, y - 30], [x + 30, y + 190], [x - 22, y + 196]]); fillLine(g, "#fbf6e8", 4, FC); for (let i = 0; i < 12; i++) line(g, [[x - 16, y - 14 + i * 16], [x + 16 + (i % 3) * 3, y - 14 + i * 16]], 3, "#8a8a9a"); g.fillStyle = "#c0392b"; g.font = "bold 30px sans-serif"; g.fillText("$$$", x - 22, y + 184); ell(g, x, y - 32, 30, 8, "#e8dfc8", 3.5); };
PROPS.cash = (g, x, y) => { for (let i = 0; i < 3; i++) { P(g, [[x - 34, y - 14 + i * 7], [x + 34, y - 18 + i * 7], [x + 36, y + 10 + i * 7], [x - 32, y + 14 + i * 7]]); fillLine(g, "#8fbf6a", 3.5, FC); } ell(g, x, y + 4, 9, 9, "#5f8a3c", 2.5); };
PROPS.cigar = (g, x, y) => { line(g, [[x, y], [x + 34, y + 6]], 11, FC); line(g, [[x, y], [x + 34, y + 6]], 6.5, "#7a4a2a"); ell(g, x + 36, y + 6, 5, 5, "#ff8a3d", 0); };

// GENERATED from characters/walk_layers (40 profession sprites) by /tmp/opencode/gen_walk_cast.py
// Hardcoded walk-cast library for the JS rickslip engine: creators pass WALK_CAST.<tag> as the
// outfit object to rick(g, spec, opts). Expressions are the rick.js face() set per character:
// neutral, grin, beam, smile, smugsmile, smirk, sly, bored, sleepy, stern, angry, shock,
// nervous, think, laugh, wink (+ talk/blink overrides in face()). Pose swaps in story.js
// select expr/arms/walk per beat; sprites in characters/walk_layers/ are the visual reference.
export const WALK_CAST = {
  baker: { name: 'Baker', outfit: 'tee', top: '#e78ba9', pants: '#3a3f52', hairStyle: 'hair', hair: '#2b1f2d', hat: 'cap', hatCol: '#ffffff', moustache: '#5a3b2a' },
  detective: { name: 'Detective', outfit: 'trench', top: '#98663e', pants: '#3a3f52', hairStyle: 'hair', hair: '#2b1f2d', hat: 'fedora', hatCol: '#6b4a2f' },
  dj: { name: 'Dj', outfit: 'hoodie', top: '#7f5ab1', pants: '#33383f', hairStyle: 'spiky', hair: '#2a1e2c', glasses: true },
  doctor: { name: 'Doctor', outfit: 'lab', top: '#e6dfeb', pants: '#3a3f52', hairStyle: 'hair', hair: '#2b1f2d', glasses: true },
  farmer: { name: 'Farmer', outfit: 'overalls', top: '#723b2e', pants: '#4a6b9a', hairStyle: 'hair', hair: '#2b1f2d', hat: 'straw', beard: '#6b4226' },
  fisherman: { name: 'Fisherman', outfit: 'tee', top: '#d3a52e', pants: '#4a5a6a', hairStyle: 'hair', hair: '#2a1e2c', hat: 'beanie', hatCol: '#e8b81e', beard: '#8a8f98' },
  gamer: { name: 'Gamer', outfit: 'hoodie', top: '#5c9058', pants: '#33383f', hairStyle: 'spiky', hair: '#2a1e2c', glasses: true },
  gardener: { name: 'Gardener', outfit: 'overalls', top: '#8b5a32', pants: '#5a7a4a', hairStyle: 'hair', hair: '#2a1e2c', hat: 'straw' },
  grandma: { name: 'Grandma', outfit: 'dress', top: '#f293b2', pants: '#3a3428', hairStyle: 'bun', hair: '#2b1f2d', glasses: true },
  jogger: { name: 'Jogger', outfit: 'tee', top: '#b9d93f', pants: '#8a8f98', hairStyle: 'pigtails', hair: '#35242b' },
  librarian: { name: 'Librarian', outfit: 'vest', top: '#b37d50', pants: '#4a3f34', hairStyle: 'bun', hair: '#2b1f2d', glasses: true },
  mechanic: { name: 'Mechanic', outfit: 'overalls', top: '#30458a', pants: '#4a6b9a', hairStyle: 'hair', hair: '#2b1f2d', hat: 'cap', hatCol: '#d9433a' },
  nurse: { name: 'Nurse', outfit: 'tee', top: '#2f998e', pants: '#7a8a99', hairStyle: 'long', hair: '#2b1f2d' },
  painter: { name: 'Painter', outfit: 'tee', top: '#d8c599', pants: '#5a4a3a', hairStyle: 'hair', hair: '#2a1e2c', hat: 'cap', hatCol: '#d9433a', moustache: '#17141f' },
  punk: { name: 'Punk', outfit: 'tee', top: '#383242', pants: '#232323', hairStyle: 'spiky', hair: '#2a1e2c' },
  rocker: { name: 'Rocker', outfit: 'tee', top: '#48414f', pants: '#232323', hairStyle: 'long', hair: '#2a1f2d' },
  skater: { name: 'Skater', outfit: 'tee', top: '#835ebb', pants: '#8a8f98', hairStyle: 'hair', hair: '#2b1f2d', hat: 'cap', hatCol: '#e8b81e' },
  student: { name: 'Student', outfit: 'hoodie', top: '#e27a2d', pants: '#33383f', hairStyle: 'hair', hair: '#2a1e2c', hat: 'cap', hatCol: '#e8763a', glasses: true },
  surfer: { name: 'Surfer', outfit: 'tee', top: '#73b4e2', pants: '#9a7a52', hairStyle: 'long', hair: '#2a1e2c' },
  tourist: { name: 'Tourist', outfit: 'tee', top: '#d6ac31', pants: '#9a7a52', hairStyle: 'hair', hair: '#2b1f2d', hat: 'cap', hatCol: '#3f8f6f' },
  accountant: { name: 'Accountant', outfit: 'vest', top: '#dfcca3', pants: '#4a3f34', hairStyle: 'hair', hair: '#241a14', glasses: true },
  analyst: { name: 'Analyst', outfit: 'dress', top: '#2f949a', pants: '#1f7a70', hairStyle: 'long', hair: '#2b1f2d' },
  assistant: { name: 'Assistant', outfit: 'tee', top: '#e894b5', pants: '#4a5568', hairStyle: 'bun', hair: '#2c1f2d' },
  barista: { name: 'Barista', outfit: 'vest', top: '#8a5a32', pants: '#5a3b2a', hairStyle: 'curly', hair: '#2a2230', beard: '#241a14' },
  boss: { name: 'Boss', outfit: 'suit', top: '#4b4352', pants: '#23232b', hairStyle: 'hair', hair: '#241a14', tie: '#c0392b' },
  courier: { name: 'Courier', outfit: 'vest', top: '#f5842d', pants: '#3a3f52', hairStyle: 'hair', hair: '#2b1f2d', hat: 'cap', hatCol: '#e8763a' },
  designer: { name: 'Designer', outfit: 'tee', top: '#cb982d', pants: '#33383f', hairStyle: 'bun', hair: '#2a1e2c', hat: 'beanie', hatCol: '#e89bb0' },
  developer: { name: 'Developer', outfit: 'hoodie', top: '#5ca254', pants: '#33383f', hairStyle: 'pigtails', hair: '#241a14', glasses: true },
  engineer: { name: 'Engineer', outfit: 'vest', top: '#e67e2d', pants: '#3a3f52', hairStyle: 'hair', hair: '#241a14', beard: '#241a14' },
  hr: { name: 'Hr', outfit: 'dress', top: '#1f7a70', pants: '#155f58', hairStyle: 'long', hair: '#17141f' },
  intern: { name: 'Intern', outfit: 'tee', top: '#bdd33f', pants: '#4a5568', hairStyle: 'hair', hair: '#241a14', glasses: true },
  itguy: { name: 'Itguy', outfit: 'hoodie', top: '#232833', pants: '#1a1d24', hairStyle: 'hair', hair: '#17141f', glasses: true },
  janitor: { name: 'Janitor', outfit: 'overalls', top: '#5f9cc8', pants: '#4a6b9a', hairStyle: 'hair', hair: '#2b1f2d', hat: 'cap', hatCol: '#c8c8c8' },
  lawyer: { name: 'Lawyer', outfit: 'suit', top: '#393243', pants: '#23232b', hairStyle: 'hair', hair: '#241a14', tie: '#28324f' },
  manager: { name: 'Manager', outfit: 'vest', top: '#b17f52', pants: '#4a3f34', hairStyle: 'long', hair: '#2b1f2d', glasses: true },
  marketing: { name: 'Marketing', outfit: 'dress', top: '#ca4133', pants: '#8a3a3a', hairStyle: 'curly', hair: '#2b1f2d' },
  newhire: { name: 'Newhire', outfit: 'tee', top: '#d7c73a', pants: '#4a5568', hairStyle: 'long', hair: '#2b1f2d' },
  oldtimer: { name: 'Oldtimer', outfit: 'tee', top: '#e4dfe6', pants: '#8a3a3a', hairStyle: 'bald', hair: '#241a14', glasses: true, moustache: '#e8e8e8' },
  reception: { name: 'Reception', outfit: 'dress', top: '#8460c6', pants: '#6a4a8c', hairStyle: 'pigtails', hair: '#2a1e2c' },
  sales: { name: 'Sales', outfit: 'suit', top: '#3a529c', pants: '#28324f', hairStyle: 'hair', hair: '#241a14', tie: '#e5c158' },
};
export const WALK_TAGS = ['baker', 'detective', 'dj', 'doctor', 'farmer', 'fisherman', 'gamer', 'gardener', 'grandma', 'jogger', 'librarian', 'mechanic', 'nurse', 'painter', 'punk', 'rocker', 'skater', 'student', 'surfer', 'tourist', 'accountant', 'analyst', 'assistant', 'barista', 'boss', 'courier', 'designer', 'developer', 'engineer', 'hr', 'intern', 'itguy', 'janitor', 'lawyer', 'manager', 'marketing', 'newhire', 'oldtimer', 'reception', 'sales'];

// =================================================================================================
// CANONICAL PERMANENT NARRATOR & BRAND CHARACTER — "JOSH" (LOCKED OPTION A · CLASSIC CASUAL)
// =================================================================================================
// Approved by Josh on 2026-12-22 from Skill/ricks-clip/characters/refs/josh-approved-option-a-ref.png
//
// EXCLUSIVE STANDING RULES (DO NOT VIOLATE):
//   1. LOCKED APPEARANCE — DO NOT alter Josh's design ("wag mo ibahin kung ano yung nakalarawan"):
//      warm peach skin, fluffy wavy charcoal hair (brows visible), thick rounded-square black glasses,
//      big dark-brown anime eyes w/ highlights, wispy mustache, ears + silver stud earring (left ear),
//      oversized warm cream tee, silver chain necklace, black crossbody sling strap w/ grey buckle &
//      hip pouch, light grey drawstring shorts, silver watch (his right wrist) + black wristband
//      (his left wrist), bare peach legs, dark charcoal sneakers w/ crisp white rubber soles.
//   2. NARRATION / BRANDING ONLY — NEVER reuse ANY part of Josh's look on any other character,
//      story lead, extra, or background person. Story casts stay 100% NEW per video (rulebook D19).
//   3. AUTO-OPEN & AUTO-NARRATE — EVERY video opens with spoken "Hi, I'm Josh." using this exact
//      character (even if omitted from the submitted script). Whenever narration begins, Josh appears
//      immediately with smooth entrance, breathing, natural blinks, lip-sync, and eased pose/expr moves.
//
// Coordinate contract matches rick.js 1:1:
//   - Standing origin (0, 0) = ground between the shoes; head crown ~y = -695 (total height ~695u).
//   - Sitting origin  (0, 0) = seat center (bottom of shorts); legs hang forward/down to y ~ +132.
//   - Up is negative y. Positive x = viewer's right (Josh's left side).
// =================================================================================================

export const JOSH_INTRO_LINE = "Hi, I'm Josh.";
export const JOSH_EXCLUSIVE = true;
export const JOSH_REF_PATH = "Skill/ricks-clip/characters/refs/josh-approved-option-a-ref.png";
export const JOSH_BRAND = Object.freeze({
  brand: "josh",
  name: "Josh",
  outfit: "josh_classic_casual",
  exclusive: true,
  ref: JOSH_REF_PATH,
});

// ---- Palette matched directly to josh-approved-option-a-ref.png ----
const JB_INK = "#291c18";
const JB_SKIN = "#f3c5a1";
const JB_SKIN_HI = "#f9dac0";
const JB_SKIN_SH = "#df9f79";
const JB_BLUSH = "rgba(232, 126, 106, 0.34)";
const JB_HAIR = "#34343a";
const JB_HAIR_DK = "#212127";
const JB_HAIR_SH = "#565664";
const JB_BROW = "#2a201d";
const JB_EYE_DK = "#231209";
const JB_EYE_MID = "#4f2c17";
const JB_EYE_WARM = "#7c4c2a";
const JB_TEE = "#f1e6d2";
const JB_TEE_SH = "#dbccb3";
const JB_TEE_HI = "#faf5ea";
const JB_TEE_RIB = "#dfd2bc";
const JB_SHORTS = "#c2c6ce";
const JB_SHORTS_SH = "#a4aab5";
const JB_SHORTS_HI = "#d6dae1";
const JB_STRAP = "#2f323a";
const JB_STRAP_HI = "#4a4e5a";
const JB_BUCKLE = "#595e6a";
const JB_CHAIN = "#c6ceda";
const JB_CHAIN_HI = "#f5f8fc";
const JB_SHOE = "#3a3c45";
const JB_SHOE_SH = "#292b32";
const JB_SOLE = "#f4f2ee";
const JB_MOUTH_IN = "#5f2029";
const JB_TONGUE = "#e66e7b";
const JB_D2R = Math.PI / 180;

// ---- Self-contained drawing & math helpers (prefixed jb* to avoid collisions) ----
const jbClamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const jbLerp = (a, b, t) => a + (b - a) * t;
const jbSmooth = (t) => { t = jbClamp(t); return t * t * (3 - 2 * t); };
const jbSmoother = (t) => { t = jbClamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const jbEaseOutBack = (t) => {
  t = jbClamp(t);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 1.45, c3 = c1 + 1;
  return Math.max(0, 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2));
};
const jbLerp2 = (a, b, t) => [jbLerp(a[0], b[0], t), jbLerp(a[1], b[1], t)];
const jbQc = (a, c, b, n = 14) => {
  const o = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return o;
};
const jbP = (g, pts, close = true) => {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i) g.lineTo(pts[i][0], pts[i][1]);
    else g.moveTo(pts[i][0], pts[i][1]);
  }
  if (close) g.closePath();
};
const jbFillStroke = (g, fill, lw = 6, col = JB_INK) => {
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); }
};
const jbLine = (g, pts, lw = 6, col = JB_INK) => {
  jbP(g, pts, false);
  g.lineWidth = lw;
  g.strokeStyle = col;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.stroke();
};
const jbEll = (g, x, y, rx, ry, fill, lw = 6, rot = 0, col = JB_INK) => {
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, Math.abs(rx)), Math.max(0.1, Math.abs(ry)), rot, 0, Math.PI * 2);
  jbFillStroke(g, fill, lw, col);
};
const jbClip = (g, pts, fn) => {
  g.save();
  jbP(g, pts, true);
  g.clip();
  fn();
  g.restore();
};
const jbInkRing = (g, pts, w0 = 7, k = 0.25, ang = Math.PI * 0.5, col = JB_INK) => {
  const n = pts.length;
  let cx = 0, cy = 0;
  for (const [x, y] of pts) { cx += x / n; cy += y / n; }
  const out = [], inn = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], q = pts[i], b = pts[(i + 1) % n];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - ang));
    out.push([q[0] + nx * h, q[1] + ny * h]);
    inn.push([q[0] - nx * h, q[1] - ny * h]);
  }
  g.beginPath();
  for (let i = 0; i < n; i++) { if (i) g.lineTo(out[i][0], out[i][1]); else g.moveTo(out[i][0], out[i][1]); }
  g.closePath();
  for (let i = n - 1; i >= 0; i--) { if (i < n - 1) g.lineTo(inn[i][0], inn[i][1]); else g.moveTo(inn[i][0], inn[i][1]); }
  g.closePath();
  g.fillStyle = col;
  g.fill("evenodd");
};

// ---- Continuous expression model (every parameter smoothly interpolates!) ----
// eyeModeL/R: "open" | "happy" | "wink" | "squeeze" | "smug"
// mouthMode: "smile" | "grin" | "neutral" | "smirk" | "frown" | "shock" | "flat" | "laugh"
export const JOSH_EXPRS = Object.freeze({
  neutral:   { browY: 0,   browIn: 1,   browOut: 1,   browArch: 8,  eyeOpen: 1.0,  eyeScaleY: 1.0,  pupilScale: 1.0,  eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 24, smile: 4,   mouthSkew: 0, blush: 0.28, mouthMode: "smile" },
  smile:     { browY: -3,  browIn: -1,  browOut: 0,   browArch: 11, eyeOpen: 1.0,  eyeScaleY: 1.0,  pupilScale: 1.02, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 33, smile: 15,  mouthSkew: 0, blush: 0.36, mouthMode: "smile" },
  grin:      { browY: -7,  browIn: -4,  browOut: -1,  browArch: 14, eyeOpen: 1.02, eyeScaleY: 1.04, pupilScale: 1.06, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.72, mouthW: 44, smile: 18,  mouthSkew: 0, blush: 0.44, mouthMode: "grin" },
  beam:      { browY: -8,  browIn: -5,  browOut: -2,  browArch: 15, eyeOpen: 0.0,  eyeScaleY: 1.0,  pupilScale: 1.0,  eyeModeL: "happy",   eyeModeR: "happy",   mouthOpen: 0.75, mouthW: 46, smile: 20,  mouthSkew: 0, blush: 0.48, mouthMode: "grin" },
  happy:     { browY: -5,  browIn: -3,  browOut: -1,  browArch: 13, eyeOpen: 0.0,  eyeScaleY: 1.0,  pupilScale: 1.0,  eyeModeL: "happy",   eyeModeR: "happy",   mouthOpen: 0.0,  mouthW: 36, smile: 18,  mouthSkew: 0, blush: 0.44, mouthMode: "smile" },
  wink:      { browY: -4,  browIn: -2,  browOut: -3,  browArch: 13, eyeOpen: 1.0,  eyeScaleY: 1.02, pupilScale: 1.04, eyeModeL: "wink",    eyeModeR: "open",    mouthOpen: 0.56, mouthW: 40, smile: 16,  mouthSkew: 4, blush: 0.42, mouthMode: "grin" },
  smirk:     { browY: -2,  browIn: 4,   browOut: -7,  browArch: 9,  eyeOpen: 0.78, eyeScaleY: 0.88, pupilScale: 0.96, eyeModeL: "smug",    eyeModeR: "smug",    mouthOpen: 0.0,  mouthW: 30, smile: 9,   mouthSkew: 10,blush: 0.30, mouthMode: "smirk" },
  sly:       { browY: -3,  browIn: 6,   browOut: -8,  browArch: 8,  eyeOpen: 0.86, eyeScaleY: 0.94, pupilScale: 0.95, eyeModeL: "smug",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 30, smile: 8,   mouthSkew: 11,blush: 0.28, mouthMode: "smirk" },
  think:     { browY: -2,  browIn: 5,   browOut: -3,  browArch: 9,  eyeOpen: 0.88, eyeScaleY: 0.95, pupilScale: 0.95, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 19, smile: -5,  mouthSkew: 5, blush: 0.22, mouthMode: "frown" },
  curious:   { browY: -6,  browIn: -5,  browOut: -2,  browArch: 15, eyeOpen: 1.06, eyeScaleY: 1.05, pupilScale: 1.04, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.22, mouthW: 18, smile: 3,   mouthSkew: 2, blush: 0.28, mouthMode: "shock" },
  bored:     { browY: 4,   browIn: 2,   browOut: 3,   browArch: 4,  eyeOpen: 0.56, eyeScaleY: 0.82, pupilScale: 0.90, eyeModeL: "smug",    eyeModeR: "smug",    mouthOpen: 0.0,  mouthW: 22, smile: -1,  mouthSkew: 0, blush: 0.16, mouthMode: "flat" },
  sleepy:    { browY: 6,   browIn: 3,   browOut: 5,   browArch: 4,  eyeOpen: 0.34, eyeScaleY: 0.78, pupilScale: 0.88, eyeModeL: "smug",    eyeModeR: "smug",    mouthOpen: 0.0,  mouthW: 15, smile: 0,   mouthSkew: 0, blush: 0.18, mouthMode: "flat" },
  stern:     { browY: 5,   browIn: 12,  browOut: -3,  browArch: 3,  eyeOpen: 0.78, eyeScaleY: 0.9,  pupilScale: 0.90, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 24, smile: -10, mouthSkew: 0, blush: 0.16, mouthMode: "frown" },
  concern:   { browY: -3,  browIn: -9,  browOut: 7,   browArch: 7,  eyeOpen: 0.96, eyeScaleY: 1.0,  pupilScale: 0.95, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.0,  mouthW: 22, smile: -9,  mouthSkew: 0, blush: 0.24, mouthMode: "frown" },
  shock:     { browY: -16, browIn: -12, browOut: -9,  browArch: 16, eyeOpen: 1.18, eyeScaleY: 1.16, pupilScale: 0.74, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.96, mouthW: 24, smile: -2,  mouthSkew: 0, blush: 0.20, mouthMode: "shock" },
  nervous:   { browY: -8,  browIn: -12, browOut: 6,   browArch: 9,  eyeOpen: 1.06, eyeScaleY: 1.08, pupilScale: 0.78, eyeModeL: "open",    eyeModeR: "open",    mouthOpen: 0.30, mouthW: 24, smile: -4,  mouthSkew: 2, blush: 0.22, mouthMode: "frown", sweat: true },
  laugh:     { browY: -9,  browIn: -5,  browOut: -2,  browArch: 16, eyeOpen: 0.0,  eyeScaleY: 1.0,  pupilScale: 1.0,  eyeModeL: "squeeze", eyeModeR: "squeeze", mouthOpen: 0.95, mouthW: 48, smile: 22,  mouthSkew: 0, blush: 0.50, mouthMode: "laugh" },
});

const resolveExpr = (expr) => {
  if (!expr) return JOSH_EXPRS.smile;
  if (typeof expr === "string") return JOSH_EXPRS[expr] ?? JOSH_EXPRS.smile;
  if (expr.a && expr.b) {
    const A = JOSH_EXPRS[expr.a] ?? JOSH_EXPRS.smile;
    const B = JOSH_EXPRS[expr.b] ?? JOSH_EXPRS.smile;
    const t = jbSmooth(expr.t ?? 0);
    const pick = t < 0.5 ? A : B;
    return {
      browY: jbLerp(A.browY, B.browY, t),
      browIn: jbLerp(A.browIn, B.browIn, t),
      browOut: jbLerp(A.browOut, B.browOut, t),
      browArch: jbLerp(A.browArch, B.browArch, t),
      eyeOpen: jbLerp(A.eyeOpen, B.eyeOpen, t),
      eyeScaleY: jbLerp(A.eyeScaleY, B.eyeScaleY, t),
      pupilScale: jbLerp(A.pupilScale, B.pupilScale, t),
      mouthOpen: jbLerp(A.mouthOpen, B.mouthOpen, t),
      mouthW: jbLerp(A.mouthW, B.mouthW, t),
      smile: jbLerp(A.smile, B.smile, t),
      mouthSkew: jbLerp(A.mouthSkew, B.mouthSkew, t),
      blush: jbLerp(A.blush, B.blush, t),
      eyeModeL: pick.eyeModeL,
      eyeModeR: pick.eyeModeR,
      mouthMode: pick.mouthMode,
      sweat: B.sweat && t > 0.35,
    };
  }
  return { ...JOSH_EXPRS.smile, ...expr };
};

// ---- Articulated arm poses (relative to torso coords; shoulder = [s*78, -320]) ----
// Each pose returns { elbow: [dx, dy], hand: [dx, dy], handKind, handAng, front, sleeveAng }
// s = -1 (viewer's left / Josh's right arm w/ SILVER WATCH), s = +1 (viewer's right / Josh's left arm w/ BLACK WRISTBAND)
const JB_ARMS = {
  hang:    (s) => ({ e: [s * 18, 62],   h: [s * 20, 128],  kind: "relaxed", ang: s * 0.14, front: false, slv: s * 0.18 }),
  pocket:  (s) => ({ e: [s * 24, 58],   h: [s * 10, 118],  kind: "relaxed", ang: -s * 0.18,front: false, slv: s * 0.22 }),
  hip:     (s) => ({ e: [s * 44, 48],   h: [s * 6, 92],    kind: "fist",    ang: -s * 0.5, front: true,  slv: s * 0.38 }),
  wave:    (s) => ({ e: [s * 68, -14],  h: [s * 108, -108], kind: "open",    ang: -s * 0.22,front: false, slv: -s * 0.62 }),
  up:      (s) => ({ e: [s * 48, -40],  h: [s * 58, -126],  kind: "open",    ang: -s * 0.12,front: false, slv: -s * 0.80 }),
  shrug:   (s) => ({ e: [s * 60, 38],   h: [s * 116, -10],  kind: "openUp",  ang: s * 0.56, front: false, slv: s * 0.04 }),
  point:   (s) => ({ e: [s * 58, 20],   h: [s * 118, -22],  kind: "point",   ang: -s * 0.06,front: false, slv: -s * 0.20 }),
  thumb:   (s) => ({ e: [s * 52, 34],   h: [s * 84, -26],   kind: "thumb",   ang: -s * 0.16,front: false, slv: -s * 0.10 }),
  mic:     (s) => ({ e: [s * 16, 72],   h: [-s * 70, 58],   kind: "grip",    ang: -s * 0.04,front: true,  slv: s * 0.14 }),
  holdUp:  (s) => ({ e: [s * 46, 36],   h: [s * 34, -36],   kind: "grip",    ang: -s * 0.14,front: true,  slv: -s * 0.15 }),
  chin:    (s) => ({ e: [s * 18, 46],   h: [-s * 66, -42],  kind: "chin",    ang: -s * 0.20,front: true,  slv: s * 0.14 }),
  cross:   (s) => ({ e: [s * 18, 70],   h: [-s * 124, 58],  kind: "relaxed", ang: -s * 1.35,front: true,  slv: s * 0.14 }),
  knee:    (s) => ({ e: [s * 22, 84],   h: [-s * 28, 178],  kind: "palm",    ang: -s * 0.10,front: true,  slv: s * 0.22 }),
  hold:    (s) => ({ e: [s * 32, 62],   h: [-s * 18, 66],  kind: "grip",    ang: -s * 0.4, front: true,  slv: s * 0.14 }),
  mouth:   (s) => ({ e: [s * 44, 34],   h: [-s * 26, -26], kind: "open",    ang: -s * 0.3, front: true,  slv: -s * 0.08 }),
};

// Complete named narrator presets matching the approved Option A pose kit
export const JOSH_POSES = Object.freeze({
  idle:      { pose: "stand", L: "pocket", R: "hang",   expr: "smile", headTilt: 0,    lean: 0 },
  wave:      { pose: "stand", L: "wave",   R: "hang",   expr: "grin",  headTilt: -2.2, lean: -1.2 },
  mic:       { pose: "stand", L: "hang",   R: "mic",    expr: "grin",  headTilt: 1.5,  lean: 0.5, propR: "mic" },
  explain:   { pose: "stand", L: "hang",   R: "point",  expr: "smile", headTilt: 2.0,  lean: 2.2 },
  pointLeft: { pose: "stand", L: "point",  R: "hang",   expr: "smile", headTilt: -2.0, lean: -2.2 },
  think:     { pose: "stand", L: "cross",  R: "chin",   expr: "think", headTilt: -3.2, lean: -1.0 },
  shock:     { pose: "stand", L: "shrug",  R: "shrug",  expr: "shock", headTilt: 0,    lean: 0 },
  sit:       { pose: "sit",   L: "knee",   R: "knee",   expr: "smile", headTilt: 0.8,  lean: 0 },
  thumb:     { pose: "stand", L: "hip",    R: "thumb",  expr: "wink",  headTilt: 2.2,  lean: 1.2 },
  shrug:     { pose: "stand", L: "shrug",  R: "shrug",  expr: "curious",headTilt: 2.5, lean: 0 },
  holdUp:    { pose: "stand", L: "hang",   R: "holdUp", expr: "grin",  headTilt: 1.0,  lean: 0.6, propR: "mic" },
  walk:      { pose: "stand", L: "hang",   R: "hang",   expr: "smile", headTilt: 0,    lean: 1.5 },
});

const evalArm = (s, poseSpec) => {
  if (poseSpec && typeof poseSpec === "object" && poseSpec.a && poseSpec.b) {
    const A = (JB_ARMS[poseSpec.a] ?? JB_ARMS.hang)(s);
    const B = (JB_ARMS[poseSpec.b] ?? JB_ARMS.hang)(s);
    const t = jbSmoother(poseSpec.t ?? 0);
    return {
      e: jbLerp2(A.e, B.e, t),
      h: jbLerp2(A.h, B.h, t),
      ang: jbLerp(A.ang, B.ang, t),
      slv: jbLerp(A.slv, B.slv, t),
      kind: t < 0.5 ? A.kind : B.kind,
      front: t < 0.5 ? A.front : B.front,
    };
  }
  return (JB_ARMS[poseSpec] ?? JB_ARMS.hang)(s);
};

// ---- Smooth state blending helper ----
export function lerpJoshState(a, b, t) {
  const e = jbSmoother(t);
  return {
    pose: e < 0.5 ? (a.pose ?? "stand") : (b.pose ?? "stand"),
    L: a.L === b.L ? a.L : { a: a.L ?? "hang", b: b.L ?? "hang", t: e },
    R: a.R === b.R ? a.R : { a: a.R ?? "hang", b: b.R ?? "hang", t: e },
    expr: a.expr === b.expr ? a.expr : { a: a.expr ?? "smile", b: b.expr ?? "smile", t: e },
    propL: e < 0.5 ? (a.propL ?? null) : (b.propL ?? null),
    propR: e < 0.5 ? (a.propR ?? null) : (b.propR ?? null),
    headTilt: jbLerp(a.headTilt ?? 0, b.headTilt ?? 0, e),
    lean: jbLerp(a.lean ?? 0, b.lean ?? 0, e),
    lookX: jbLerp(a.lookX ?? 0, b.lookX ?? 0, e),
    lookY: jbLerp(a.lookY ?? 0, b.lookY ?? 0, e),
    squash: jbLerp(a.squash ?? 0, b.squash ?? 0, e),
  };
}

// ---- Auto-narrator helper: Josh appears immediately when narration plays with smooth life! ----
// Example usage in any story.js:
//   const ns = T.narratorStateAt(t, { spans: [[0, 2.2], [8.0, 14.5]], words, beats: [
//     { t: 0, preset: 'wave' }, { t: 2.0, preset: 'mic' }, { t: 4.0, preset: 'explain' }
//   ]});
//   if (ns.visible) drawJosh(g, ns);
export function narratorStateAt(t, cfg = {}) {
  const spans = cfg.spans ?? null;
  const beats = cfg.beats ?? [{ t: 0, preset: "wave" }];
  const transDur = cfg.transitionSec ?? 0.34;

  // Immediate appearance with smooth overshoot ease-in on narration onset
  let visible = true;
  let enterT = 1;
  let exitT = 1;
  if (spans && spans.length) {
    visible = false;
    for (const [s0, s1] of spans) {
      if (t >= s0 - 0.02 && t <= s1 + 0.25) {
        visible = true;
        enterT = jbEaseOutBack(jbClamp((t - s0) / 0.32));
        exitT = t > s1 ? 1 - jbSmooth((t - s1) / 0.25) : 1;
        break;
      }
    }
  }

  // Active beat + smooth transition from previous beat
  let idx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (beats[i].t <= t) idx = i;
  }
  const cur = { ...(JOSH_POSES[beats[idx].preset] ?? JOSH_POSES.idle), ...beats[idx] };
  const prev = idx > 0 ? { ...(JOSH_POSES[beats[idx - 1].preset] ?? JOSH_POSES.idle), ...beats[idx - 1] } : cur;
  const dt = t - cur.t;
  const blended = idx > 0 && dt < transDur ? lerpJoshState(prev, cur, dt / transDur) : cur;

  // Continuous natural blink (gentle double-blink cadence + subtle blink on beat change)
  const seed = cfg.seed ?? 3;
  const cyc = (t + seed * 0.7) % 3.4;
  let blink = 0;
  if (cyc > 3.12 && cyc < 3.32) blink = Math.sin(((cyc - 3.12) / 0.20) * Math.PI);
  else if (dt > 0 && dt < 0.16 && idx > 0 && prev.expr !== cur.expr) blink = Math.sin((dt / 0.16) * Math.PI) * 0.9;

  // Word-timing lip-sync envelope + vowel viseme
  let talk = 0;
  let viseme = "rest";
  if (cfg.words && cfg.words.length) {
    for (const w of cfg.words) {
      const w0 = w.t0 ?? w.start ?? 0, w1 = w.t1 ?? w.end ?? w0;
      if (t >= w0 && t <= w1) {
        const u = (t - w0) / Math.max(0.05, w1 - w0);
        const syll = 0.5 + 0.5 * Math.sin(u * Math.PI * Math.max(2, Math.min(6, (w.w || w.word || "").length * 0.65)));
        const env = Math.sin(u * Math.PI);
        talk = jbClamp(0.28 + 0.72 * env * (0.55 + 0.45 * syll));
        const tx = (w.w || w.word || "").toLowerCase();
        if (/[ou]/.test(tx)) viseme = "oo";
        else if (/[ei]/.test(tx)) viseme = "ee";
        else viseme = "ah";
        break;
      }
    }
  } else if (typeof cfg.talk === "number") {
    talk = jbClamp(cfg.talk);
    viseme = cfg.viseme ?? "ah";
  }

  // Smooth secondary life: breathing bob, head micro-nod while speaking, subtle wave oscillation
  const breath = Math.sin(t * 2.2) * 0.5 + 0.5;
  const talkNod = talk * Math.sin(t * 9.5) * 1.1;
  const microSway = Math.sin(t * 1.15) * 0.9;
  const wavePhase = Math.sin(t * 7.8) * 0.24;

  // Micro squash & stretch on entrance + slight bounce on beat change
  const enterSq = visible ? (1 - jbClamp(enterT, 0, 1)) * 0.14 : 0;
  const beatBump = idx > 0 && dt >= 0 && dt < 0.26 ? Math.sin((dt / 0.26) * Math.PI) * 0.032 : 0;

  return {
    ...blended,
    visible,
    enterScale: visible ? enterT * exitT : 0,
    blink,
    talk,
    viseme,
    breath,
    bob: -breath * 4.5,
    headTilt: (blended.headTilt ?? 0) + microSway * 0.7 + talkNod,
    lean: (blended.lean ?? 0) + microSway * 0.45,
    lookX: (blended.lookX ?? 0) + Math.sin(t * 0.9) * 0.08,
    lookY: (blended.lookY ?? 0) + Math.cos(t * 0.65) * 0.05,
    squash: (blended.squash ?? 0) + enterSq + beatBump,
    wavePhase,
  };
}

// ---- Prop: Creator Handheld Microphone (matched to MIC HOST on the approved sheet) ----
function jbDrawMic(g, x, y, ang = -0.06) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  // Matte dark tapered handle
  jbP(g, [[-11, -30], [11, -30], [8, 44], [-8, 44]]);
  jbFillStroke(g, "#343740", 5.5, JB_INK);
  jbLine(g, [[-4.5, -20], [-3.2, 34]], 2.8, "#565a66");
  // Subtle red/gold collar accent band near neck
  jbP(g, [[-12, -32], [12, -32], [11, -24], [-11, -24]]);
  jbFillStroke(g, "#9fa7b5", 4, JB_INK);
  // Dark rounded mesh windscreen capsule
  const gr = g.createRadialGradient(-6, -64, 4, 0, -56, 30);
  gr.addColorStop(0, "#666b78");
  gr.addColorStop(0.55, "#42454f");
  gr.addColorStop(1, "#2a2c33");
  g.beginPath();
  g.ellipse(0, -56, 20, 26, 0, 0, Math.PI * 2);
  jbFillStroke(g, gr, 5.8, JB_INK);
  // Cross-hatch grille detail clipped cleanly inside capsule
  g.save();
  g.beginPath();
  g.ellipse(0, -56, 17.5, 23.5, 0, 0, Math.PI * 2);
  g.clip();
  for (let dy = -74; dy <= -38; dy += 7.5) jbLine(g, [[-20, dy], [20, dy]], 1.9, "#24262c");
  for (let dx = -14; dx <= 14; dx += 7) jbLine(g, [[dx, -82], [dx, -30]], 1.8, "#24262c");
  jbLine(g, [[-20, -56], [20, -56]], 3.6, "#9aa2b0");
  g.restore();
  // Re-stroke capsule rim so grid lines never poke out
  jbEll(g, 0, -56, 20, 26, null, 5.6, 0, JB_INK);
  g.restore();
}

// ---- Hand drawing (cute rounded chibi hands with thumb & pose fingers!) ----
function jbDrawHand(g, x, y, s, kind, ang, wristWatch) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);

  if (kind === "open" || kind === "openUp") {
    // Open waving / surprise palm with 4 rounded fingers + thumb
    const up = kind === "openUp" ? -1 : 1;
    // Fingers fan
    const fSpecs = [[-13, -19, -0.34, 15], [-4.5, -24, -0.10, 18], [4.5, -24, 0.10, 17], [13, -18, 0.34, 14]];
    for (const [fx, fy, fr, fh] of fSpecs) {
      g.save(); g.translate(fx, fy * 0.65); g.rotate(fr);
      jbEll(g, 0, -fh * 0.42, 5.2, fh * 0.62, JB_SKIN, 4.8);
      g.restore();
    }
    // Thumb on inner side
    g.save(); g.translate(-s * 17, -2); g.rotate(-s * 0.85 * up);
    jbEll(g, 0, -9, 5.6, 10.5, JB_SKIN, 4.8);
    g.restore();
    // Rounded palm
    jbEll(g, 0, -2, 16, 15, JB_SKIN, 5.2);
    // Clean inner palm cover (no heavy finger base strokes inside palm)
    jbEll(g, 0, -2, 13.5, 12.2, JB_SKIN, 0);
  } else if (kind === "point") {
    // Index finger extended outward along +s direction
    g.save(); g.translate(s * 16, -2); g.rotate(s * 1.48);
    jbEll(g, 0, -13, 5.6, 14.5, JB_SKIN, 4.8);
    g.restore();
    jbEll(g, 0, 0, 14.5, 13, JB_SKIN, 5.2);
    jbEll(g, -s * 4, -9, 5.2, 8.5, JB_SKIN, 4.5, -s * 0.4);
    jbLine(g, [[s * 4, -2], [s * 11, -2]], 2.2, "#c68967");
    jbLine(g, [[s * 4, 4], [s * 10, 4]], 2.2, "#c68967");
  } else if (kind === "thumb") {
    g.save(); g.translate(-s * 3, -15); g.rotate(-s * 0.1);
    jbEll(g, 0, -9, 5.8, 12, JB_SKIN, 4.8);
    g.restore();
    jbEll(g, 0, 2, 14.5, 13.5, JB_SKIN, 5.2);
    jbLine(g, [[s * 4, -3], [s * 11, -3]], 2.2, "#c68967");
    jbLine(g, [[s * 4, 3], [s * 11, 3]], 2.2, "#c68967");
    jbLine(g, [[s * 3, 9], [s * 10, 9]], 2.2, "#c68967");
  } else if (kind === "grip") {
    // Wrapped gripping hand (curled knuckles over mic handle)
    jbEll(g, 0, 0, 16, 14.5, JB_SKIN, 5.2);
    for (const dy of [-5.5, 0.5, 6.5]) jbEll(g, -s * 11, dy, 6.4, 4.2, JB_SKIN, 3.6);
  } else if (kind === "chin") {
    // Thoughtful bent hand cradling chin (fingers grouped neatly!)
    jbEll(g, 0, 2, 14, 12.5, JB_SKIN, 5.0);
    g.save(); g.translate(-s * 3.5, -8.5); g.rotate(-s * 0.10);
    jbEll(g, 0, -7, 5.0, 10.5, JB_SKIN, 4.4);
    g.restore();
    g.save(); g.translate(s * 4.5, -8.5); g.rotate(s * 0.08);
    jbEll(g, 0, -5.5, 4.6, 8.2, JB_SKIN, 4.2);
    g.restore();
  } else if (kind === "palm") {
    // Palm resting gently on knee (sit sign-off)
    jbEll(g, 0, 0, 15.5, 12, JB_SKIN, 5.2);
    for (const dx of [-6, 0, 6]) jbLine(g, [[dx, 4], [dx, 10]], 2.2, "#c68967");
  } else if (kind === "fist") {
    jbEll(g, 0, 0, 14.5, 13.5, JB_SKIN, 5.2);
    jbLine(g, [[-5, 2], [5, 2]], 2.3, "#c68967");
  } else {
    // Relaxed friendly standing hand
    jbEll(g, 0, 2, 13.5, 15, JB_SKIN, 5.2);
    jbEll(g, -s * 9, 1, 5.2, 8.5, JB_SKIN, 4.2, -s * 0.35);
    jbLine(g, [[s * 1, 7], [s * 2, 13]], 2.1, "#c68967");
  }

  g.restore();

  // Signature wrist accessories (always locked to correct wrist!)
  if (wristWatch) wristWatch();
}

// ---- Draw one articulated arm + short cream sleeve + wrist accessory ----
function jbDrawArm(g, s, spec, prop, wavePhase = 0, isWave = false, handOnly = false) {
  const sh = [s * 72, -324];
  let e = [sh[0] + spec.e[0], sh[1] + spec.e[1]];
  let h = [sh[0] + spec.h[0], sh[1] + spec.h[1]];
  let ang = spec.ang;
  if (isWave) {
    // Smooth wrist + forearm oscillation during wave
    const dx = Math.sin(wavePhase) * 14;
    const dy = Math.cos(wavePhase * 2) * 3.5;
    h = [h[0] + dx, h[1] + dy];
    e = [e[0] + dx * 0.35, e[1]];
    ang += Math.sin(wavePhase) * 0.24;
  }

  // Wrist accessory (viewer's LEFT wrist = s === -1 = SILVER WATCH; viewer's RIGHT wrist = s === +1 = BLACK BAND)
  const wx = e[0] * 0.24 + h[0] * 0.76;
  const wy = e[1] * 0.24 + h[1] * 0.76;
  const wAng = Math.atan2(h[1] - e[1], h[0] - e[0]);
  const drawWrist = () => {
    g.save();
    g.translate(wx, wy);
    g.rotate(wAng + Math.PI * 0.5);
    if (s === -1) {
      // Silver wristwatch strap + round steel case + dial face
      g.beginPath(); g.roundRect(-16, -6, 32, 12, 4);
      jbFillStroke(g, "#8f98a6", 4.4, JB_INK);
      jbEll(g, -4, 0, 11, 11, "#cfd6e0", 4.4);
      jbEll(g, -4, 0, 7.2, 7.2, "#eef3f9", 2.2);
      jbLine(g, [[-4, 0], [-4, -4.5]], 1.9, "#3e4654");
      jbLine(g, [[-4, 0], [-0.5, 1.8]], 1.9, "#3e4654");
    } else {
      // Black wristband / hair-tie band
      g.beginPath(); g.roundRect(-14.5, -5.8, 29, 11.6, 5);
      jbFillStroke(g, "#262830", 4.2, JB_INK);
      jbLine(g, [[-8, -2], [8, -2]], 1.6, "#555966");
    }
    g.restore();
  };

  if (handOnly) {
    // Draw thinking hand cleanly OVER chin edge
    jbDrawHand(g, h[0], h[1], s, spec.kind, ang, null);
    return;
  }

  // Softly curved peach arm segment (ink border + cel-shaded fill)
  const armPts = jbQc(sh, e, h, 12);
  jbLine(g, armPts, 34, JB_INK);
  jbLine(g, armPts, 23, JB_SKIN);
  // Subtle underside warm shade on arm
  jbLine(g, armPts.slice(3).map(([x, y]) => [x + s * 2.5, y + 3.5]), 7, "rgba(210, 145, 108, 0.45)");

  // Short oversized cream tee sleeve extending seamlessly from drop-shoulder
  const slDir = Math.atan2(e[1] - sh[1], e[0] - sh[0]);
  g.save();
  g.translate(sh[0] - s * 10, sh[1] - 4);
  g.rotate(slDir - Math.PI * 0.5);
  const slPts = [[-25, -24], ...jbQc([-25, -24], [-29, 22], [-25, 54]), [25, 54], ...jbQc([25, 54], [29, 22], [25, -24])];
  jbP(g, slPts);
  jbFillStroke(g, JB_TEE, 6.2, JB_INK);
  // Sleeve cuff inner shade
  jbLine(g, [[-20, 45], [20, 45]], 3.2, JB_TEE_SH);
  g.restore();

  // Prop behind fingers when holding mic
  if (prop === "mic") {
    jbDrawMic(g, h[0] - s * 4, h[1] + 2, -s * 0.04);
  } else if (prop && typeof PROPS !== "undefined" && PROPS[prop]) {
    PROPS[prop](g, h[0], h[1]);
  }

  jbDrawHand(g, h[0], h[1], s, spec.kind, ang, drawWrist);
}

// ---- Warm Wooden Bench Helper (for sit previews when no 3D bench is present) ----
export function drawJoshBench(g, y = 0) {
  // Back legs
  for (const s of [-1, 1]) {
    g.beginPath(); g.roundRect(s * 96 - 10, y + 18, 20, 126, 4);
    jbFillStroke(g, "#6b4728", 5.5, JB_INK);
  }
  // Cross brace
  g.beginPath(); g.roundRect(-92, y + 76, 184, 16, 4);
  jbFillStroke(g, "#764f2c", 5.5, JB_INK);
  // Front legs
  for (const s of [-1, 1]) {
    g.beginPath(); g.roundRect(s * 108 - 11, y + 14, 22, 134, 4);
    jbFillStroke(g, "#8c6139", 5.5, JB_INK);
  }
  // Seat plank with warm top bevel
  g.beginPath(); g.roundRect(-132, y - 8, 264, 30, 8);
  jbFillStroke(g, "#a97748", 6, JB_INK);
  jbLine(g, [[-118, y + 1], [118, y + 1]], 3, "#c6925e");
  jbLine(g, [[-110, y + 12], [110, y + 12]], 2.2, "#7f5430");
}

// ---- Sneaker drawing (dark charcoal upper + crisp white midsole & toe bumper) ----
function jbDrawShoe(g, cx, cy, s, rot = 0) {
  g.save();
  g.translate(cx, cy);
  g.rotate(rot);
  // Upper dark charcoal rounded shoe body
  const up = [
    [-25, -4],
    ...jbQc([-25, -4], [-28, -32], [-6, -34]),
    ...jbQc([-6, -34], [14, -36], [26, -18]),
    ...jbQc([26, -18], [32, -8], [28, -2]),
    [-25, -4],
  ];
  jbP(g, up);
  jbFillStroke(g, JB_SHOE, 6, JB_INK);
  // Soft darker heel/side shading
  jbClip(g, up, () => {
    jbEll(g, -s * 14, -14, 20, 18, JB_SHOE_SH, 0);
    // White subtle curved collar/toe accent
    jbEll(g, s * 18, -10, 15, 10, "#ecebe7", 3.2);
  });
  jbP(g, up);
  jbFillStroke(g, null, 5.8, JB_INK);
  // Two crisp shoe lace ticks
  jbLine(g, [[-4 + s * 2, -26], [8 + s * 2, -22]], 3.2, "#e5e4df");
  jbLine(g, [[0 + s * 3, -20], [12 + s * 3, -16]], 3.2, "#e5e4df");
  // Crisp white rounded rubber sole
  g.beginPath(); g.roundRect(-27, -11, 57, 13, 6);
  jbFillStroke(g, JB_SOLE, 5.5, JB_INK);
  jbLine(g, [[-21, -2.5], [22, -2.5]], 2.2, "#c8c5be");
  g.restore();
}

// ---- Big expressive warm dark-brown anime eye (supports smooth blink + special modes) ----
function jbDrawEye(g, cx, cy, s, ex, blink, lookX, lookY) {
  const mode = s < 0 ? ex.eyeModeL : ex.eyeModeR;
  const openAmt = jbClamp(ex.eyeOpen * (1 - jbClamp(blink)), 0, 1.25);

  // Cute special modes (check squeeze/happy/wink BEFORE openAmt threshold!)
  if (mode === "squeeze") {
    // Happy laughing "><" chevron eyes
    jbLine(g, [[cx + 18 * s, cy - 16], [cx - 18 * s, cy], [cx + 18 * s, cy + 16]], 7.8, JB_INK);
    return;
  }
  if (mode === "happy" || (mode === "wink" && s < 0)) {
    jbLine(g, jbQc([cx - 26, cy + 8], [cx, cy - 18], [cx + 26, cy + 8]), 7.4, JB_INK);
    jbLine(g, jbQc([cx - 23, cy + 3], [cx, cy - 22], [cx + 23, cy + 3]), 2.6, JB_INK);
    return;
  }
  if (openAmt < 0.08) {
    // Natural closed blink lash curve
    jbLine(g, jbQc([cx - 27, cy + 2], [cx, cy + 12], [cx + 27, cy + 2]), 6.8, JB_INK);
    return;
  }

  const rx = 29;
  const ryFull = 27 * ex.eyeScaleY;
  const ry = Math.max(4, ryFull * Math.min(1.08, openAmt));
  const smugCut = mode === "smug" ? 0.30 : 0;

  // Eye socket rounded sclera
  const eyePts = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx;
    let y = cy + Math.sin(a) * ry;
    if (smugCut && Math.sin(a) < -0.15) y = Math.max(y, cy - ry * (1 - smugCut * 1.4));
    eyePts.push([x, y]);
  }
  jbP(g, eyePts);
  jbFillStroke(g, "#fbfbfa", 0);

  // Inside eye clip: upper lid shadow, warm brown iris, dark pupil, dual sparkles
  jbClip(g, eyePts, () => {
    const lx = cx + lookX * 7.5;
    const ly = cy + 2 + lookY * 5.0;
    const ir = 21.5 * Math.max(0.76, ex.pupilScale);
    // Warm multi-stop brown iris
    const ig = g.createLinearGradient(lx, ly - ir, lx, ly + ir);
    ig.addColorStop(0, JB_EYE_DK);
    ig.addColorStop(0.55, JB_EYE_MID);
    ig.addColorStop(1, JB_EYE_WARM);
    jbEll(g, lx, ly, ir * 0.94, ir * 1.03, ig, 0);
    // Warm lower iris crescent glow
    jbEll(g, lx, ly + ir * 0.42, ir * 0.62, ir * 0.34, "rgba(182, 118, 66, 0.55)", 0);
    // Deep crisp pupil
    jbEll(g, lx, ly, ir * 0.46, ir * 0.52, "#190c06", 0);
    // Crisp dual white sparkles (iconic friendly Josh look!)
    jbEll(g, lx - 7.5, ly - 8.5, 6.2, 6.8, "#ffffff", 0, -0.2);
    jbEll(g, lx + 7.2, ly + 6.5, 3.0, 3.2, "#ffffff", 0);
    // Soft upper sclera shadow directly beneath lash line
    g.fillStyle = "rgba(130, 108, 102, 0.22)";
    g.fillRect(cx - rx - 6, cy - ry - 6, rx * 2 + 12, ry * 0.42 + 6);
  });

  // Lower subtle thin lid arc + thick expressive upper lash rim
  jbLine(g, jbQc([cx - rx + 4, cy + ry * 0.68], [cx, cy + ry + 1], [cx + rx - 4, cy + ry * 0.68]), 2.6, "#7b5a4b");
  const topY = cy - ry * (smugCut ? 0.55 : 0.96);
  jbLine(g, jbQc([cx - rx - 1, cy - ry * 0.12], [cx, topY - 4], [cx + rx + 1, cy - ry * 0.12]), 6.8, JB_INK);
  // Subtle wing lash flick at outer edge
  jbLine(g, [[cx + s * (rx - 2), cy - ry * 0.34], [cx + s * (rx + 4.5), cy - ry * 0.54]], 4.4, JB_INK);
}

// ---- Expressive mouth (continuous blend + audio-driven lip-sync!) ----
function jbDrawMouth(g, cx, cy, ex, talk = 0, viseme = "rest") {
  const open = jbClamp(Math.max(ex.mouthOpen, talk * 0.88), 0, 1);
  const wBase = viseme === "oo" && talk > 0.2 ? 19 : viseme === "ee" && talk > 0.2 ? 36 : ex.mouthW;
  const w = jbLerp(ex.mouthW, wBase, talk > 0.15 ? 0.55 : 0);
  const sk = ex.mouthSkew || 0;

  if (open < 0.14) {
    // Closed expressive curves (smile, smirk, flat, frown)
    const sm = ex.smile;
    jbLine(g, jbQc([cx - w, cy - sm * 0.35 + sk * 0.25], [cx, cy + sm * 1.1], [cx + w, cy - sm * 0.35 - sk * 0.55]), 5.6, JB_INK);
    // Tiny friendly corner creases on wider smiles
    if (sm > 10) {
      jbLine(g, [[cx - w - 3, cy - sm * 0.35 - 2], [cx - w + 1, cy - sm * 0.35 + 4]], 2.6, "#8c5743");
      jbLine(g, [[cx + w + 3, cy - sm * 0.35 - sk * 0.55 - 2], [cx + w - 1, cy - sm * 0.35 - sk * 0.55 + 4]], 2.6, "#8c5743");
    }
    return;
  }

  // Open mouth: D-grin / laugh / talk vowel / shock O
  const isO = ex.mouthMode === "shock" || (viseme === "oo" && talk > 0.35 && ex.mouthMode !== "grin" && ex.mouthMode !== "laugh");
  if (isO) {
    const rw = jbLerp(12, Math.min(24, w * 0.88), open);
    const rh = jbLerp(8, 25, open);
    jbEll(g, cx, cy + 4, rw, rh, JB_MOUTH_IN, 5.2, 0, JB_INK);
    g.save();
    g.beginPath(); g.ellipse(cx, cy + 4, rw - 1.5, rh - 1.5, 0, 0, Math.PI * 2); g.clip();
    // Subtle upper teeth hint & tongue
    g.fillStyle = "#ffffff";
    g.fillRect(cx - rw, cy + 4 - rh, rw * 2, rh * 0.42);
    jbEll(g, cx, cy + 4 + rh * 0.7, rw * 0.72, rh * 0.45, JB_TONGUE, 0);
    g.restore();
    jbEll(g, cx, cy + 4, rw, rh, null, 5.2, 0, JB_INK);
    return;
  }

  const h = jbLerp(10, ex.mouthMode === "laugh" ? 44 : 35, open);
  const top = jbQc([cx - w, cy - 6 + sk * 0.2], [cx, cy + 3], [cx + w, cy - 6 - sk * 0.25], 16);
  const bot = jbQc([cx + w, cy - 6 - sk * 0.25], [cx, cy + h], [cx - w, cy - 6 + sk * 0.2], 16);
  const poly = [...top, ...bot];
  jbP(g, poly);
  jbFillStroke(g, JB_MOUTH_IN, 0);
  jbClip(g, poly, () => {
    // Clean upper tooth strip
    g.fillStyle = "#ffffff";
    g.beginPath(); g.roundRect(cx - w + 1, cy - 10, w * 2 - 2, 16, 4); g.fill();
    jbLine(g, [[cx - w, cy + 6], [cx + w, cy + 6]], 1.8, "#d4d0cc");
    // Soft pink tongue rounded at bottom
    jbEll(g, cx + 2, cy + h * 0.62, w * 0.56, h * 0.34, JB_TONGUE, 0);
  });
  jbP(g, poly);
  jbFillStroke(g, null, 5.4, JB_INK);
}

// ---- Fluffy wavy charcoal hair (EXACT silhouette from approved Option A sheet!) ----
function jbDrawHairFront(g, hcx, hcy) {
  // Sculpted fluffy wavy messy top + tapered silky curls + high fringe locks (brows stay 100% visible!)
  const pts = [
    [hcx - 122, hcy - 34],
    ...jbQc([hcx - 122, hcy - 34], [hcx - 154, hcy - 44], [hcx - 134, hcy - 70]),
    ...jbQc([hcx - 134, hcy - 70], [hcx - 160, hcy - 98], [hcx - 122, hcy - 110]),
    ...jbQc([hcx - 122, hcy - 110], [hcx - 136, hcy - 150], [hcx - 94, hcy - 144]),
    ...jbQc([hcx - 94, hcy - 144], [hcx - 82, hcy - 184], [hcx - 46, hcy - 162]),
    ...jbQc([hcx - 46, hcy - 162], [hcx - 18, hcy - 196], [hcx + 12, hcy - 168]),
    ...jbQc([hcx + 12, hcy - 168], [hcx + 46, hcy - 190], [hcx + 68, hcy - 156]),
    ...jbQc([hcx + 68, hcy - 156], [hcx + 108, hcy - 172], [hcx + 108, hcy - 132]),
    ...jbQc([hcx + 108, hcy - 132], [hcx + 150, hcy - 122], [hcx + 128, hcy - 90]),
    ...jbQc([hcx + 128, hcy - 90], [hcx + 156, hcy - 62], [hcx + 126, hcy - 42]),
    [hcx + 122, hcy - 34],
    // Soft downward-swept wavy fringe locks framing right above eyebrow zone (brows sit around hcy - 54)
    ...jbQc([hcx + 122, hcy - 34], [hcx + 114, hcy - 68], [hcx + 92, hcy - 84]),
    ...jbQc([hcx + 92, hcy - 84], [hcx + 76, hcy - 62], [hcx + 58, hcy - 88]),
    ...jbQc([hcx + 58, hcy - 88], [hcx + 38, hcy - 60], [hcx + 16, hcy - 86]),
    ...jbQc([hcx + 16, hcy - 86], [hcx - 8, hcy - 54], [hcx - 26, hcy - 86]),
    ...jbQc([hcx - 26, hcy - 86], [hcx - 48, hcy - 60], [hcx - 66, hcy - 88]),
    ...jbQc([hcx - 66, hcy - 88], [hcx - 88, hcy - 62], [hcx - 102, hcy - 82]),
    ...jbQc([hcx - 102, hcy - 82], [hcx - 114, hcy - 56], [hcx - 122, hcy - 34]),
  ];

  // Radial soft shade
  const hg = g.createRadialGradient(hcx - 26, hcy - 142, 16, hcx, hcy - 112, 168);
  hg.addColorStop(0, "#46464f");
  hg.addColorStop(0.58, JB_HAIR);
  hg.addColorStop(1, JB_HAIR_DK);
  jbP(g, pts);
  g.fillStyle = hg;
  g.fill();

  // Subtle wavy curl highlights & depth strands inside clip
  jbClip(g, pts, () => {
    const hi = [
      [[-76, -112], [-50, -138], [-22, -116]],
      [[-24, -142], [6, -168], [34, -138]],
      [[30, -124], [58, -148], [84, -118]],
      [[-92, -88], [-70, -104], [-50, -90]],
      [[2, -106], [28, -120], [52, -98]],
    ];
    for (const [a, c, b] of hi) {
      jbLine(g, jbQc([hcx + a[0], hcy + a[1]], [hcx + c[0], hcy + c[1]], [hcx + b[0], hcy + b[1]]), 5.2, JB_HAIR_SH);
    }
    const dk = [
      [[-42, -104], [-18, -120], [0, -102]],
      [[18, -118], [44, -132], [62, -110]],
      [[-8, -136], [10, -150], [26, -134]],
    ];
    for (const [a, c, b] of dk) {
      jbLine(g, jbQc([hcx + a[0], hcy + a[1]], [hcx + c[0], hcy + c[1]], [hcx + b[0], hcy + b[1]]), 3.8, "#1b1b21");
    }
  });

  jbInkRing(g, pts, 7.6, 0.22, Math.PI * 0.5, JB_INK);
}

// =================================================================================================
// MAIN RENDERER: drawJosh(ctx, opts)
// =================================================================================================
export function drawJosh(g, opts = {}) {
  const {
    pose = "stand",
    L = pose === "sit" ? "knee" : "hang",
    R = pose === "sit" ? "knee" : "hang",
    propL = null,
    propR = null,
    expr = "smile",
    blink = 0,
    talk = 0,
    viseme = "rest",
    look = 0,
    lookX = look,
    lookY = 0,
    headTilt = 0,
    lean = 0,
    squash = 0,
    bob = 0,
    walk = null,
    wavePhase = 0,
    flip = false,
    bench = false,
    enterScale = 1,
  } = opts;

  if (enterScale <= 0.005) return;

  const isSit = pose === "sit";
  const ex = resolveExpr(expr);
  const bAmt = blink === true ? 1 : Number(blink) || 0;

  // Compute arm specs
  const specL = evalArm(-1, L);
  const specR = evalArm(1, R);
  const isWaveL = (typeof L === "string" ? L : L?.b) === "wave" && !(typeof L === "object" && L.t < 0.5);
  const isWaveR = (typeof R === "string" ? R : R?.b) === "wave" && !(typeof R === "object" && R.t < 0.5);

  g.save();
  if (flip) g.scale(-1, 1);
  if (enterScale !== 1) g.scale(enterScale, enterScale);
  if (squash) g.scale(1 + squash, 1 - squash);

  // Subtle sit bench (optional; used on design sheets & solo sign-off cards)
  if (isSit && bench) drawJoshBench(g, 0);

  // Walk kinematics (smooth sinusoidal hip bob, knee lift, heel-toe shoe tilt)
  const walking = !isSit && walk != null;
  const wSinL = walking ? Math.sin(2 * Math.PI * walk) : 0;
  const wSinR = walking ? Math.sin(2 * Math.PI * (walk + 0.5)) : 0;
  const wHipBob = walking ? -Math.abs(Math.sin(2 * Math.PI * walk)) * 12 : 0;

  // ---- 1. LEGS & SNEAKERS ----
  if (isSit) {
    // Seated bare peach thighs/calves dangling naturally over bench edge
    for (const s of [-1, 1]) {
      const kx = s * 40, ky = 22, fx = s * 36, fy = 114;
      const legPts = jbQc([s * 34, 4], [kx, ky], [fx, fy], 10);
      jbLine(g, legPts, 36, JB_INK);
      jbLine(g, legPts, 24.5, JB_SKIN);
      jbLine(g, legPts.map(([x, y]) => [x + s * 3, y + 2]), 7, "rgba(210,145,108,0.38)");
      jbDrawShoe(g, fx + s * 6, fy + 16, s, s * 0.14);
    }
  } else {
    for (const [s, ph] of [[-1, wSinL], [1, wSinR]]) {
      const lift = walking ? Math.max(0, ph) * 28 : 0;
      const strideX = walking ? ph * 14 : 0;
      const hipX = s * 38, hipY = -124 + wHipBob;
      const footX = s * 40 + strideX;
      const footY = -20 - lift;
      const kneeX = (hipX + footX) * 0.5 + s * 3;
      const kneeY = (hipY + footY) * 0.5 - lift * 0.25;
      const legPts = jbQc([hipX, hipY], [kneeX, kneeY], [footX, footY], 10);
      jbLine(g, legPts, 36, JB_INK);
      jbLine(g, legPts, 24.5, JB_SKIN);
      // Soft calf shading
      jbLine(g, [[kneeX + s * 3, kneeY + 4], [footX + s * 3, footY - 2]], 7, "rgba(210, 145, 108, 0.35)");
      // Subtle knee contour dimple
      jbLine(g, [[kneeX - 5, kneeY], [kneeX + 5, kneeY + 1]], 2.2, "rgba(182, 118, 86, 0.55)");
      // Grounded dark charcoal sneaker w/ crisp white rubber sole
      jbDrawShoe(g, footX + s * 6, -lift, s, walking ? ph * 0.10 : s * 0.05);
    }
  }

  // ---- Upper body pivot (hips / waistband) for smooth lean & breathing bob ----
  const torsoShiftY = isSit ? 148 + bob : wHipBob + bob;
  g.save();
  g.translate(0, torsoShiftY - 196);
  if (lean) g.rotate(lean * JB_D2R);
  g.translate(0, 196);

  // ---- 2. BLACK CROSSBODY SLING POUCH (peeks behind viewer's right hip!) ----
  g.save();
  g.translate(80, -196);
  g.rotate(0.16);
  g.beginPath(); g.roundRect(-2, -15, 24, 42, 9);
  jbFillStroke(g, "#2a2c34", 5.6, JB_INK);
  jbLine(g, [[10, -8], [10, 20]], 2.5, "#464956");
  g.restore();

  // ---- 3. LIGHT GREY DRAWSTRING SHORTS ----
  const shortsTop = -212;
  const shortsBot = isSit ? -150 : -112;
  const shortsPts = [
    [-70, shortsTop],
    [70, shortsTop],
    ...jbQc([70, shortsTop], [78, (shortsTop + shortsBot) * 0.5], [76, shortsBot]),
    [12, shortsBot],
    [5, shortsBot - (isSit ? 20 : 34)],
    [-5, shortsBot - (isSit ? 20 : 34)],
    [-12, shortsBot],
    [-76, shortsBot],
    ...jbQc([-76, shortsBot], [-78, (shortsTop + shortsBot) * 0.5], [-70, shortsTop]),
  ];
  const sg = g.createLinearGradient(-76, 0, 76, 0);
  sg.addColorStop(0, JB_SHORTS_HI);
  sg.addColorStop(0.58, JB_SHORTS);
  sg.addColorStop(1, JB_SHORTS_SH);
  jbP(g, shortsPts);
  g.fillStyle = sg;
  g.fill();
  jbClip(g, shortsPts, () => {
    // Waistband seam & pocket curves
    jbLine(g, [[-78, shortsTop + 20], [78, shortsTop + 20]], 3.0, "#8f95a1");
    jbLine(g, [[0, shortsTop + 20], [0, shortsBot - 24]], 2.4, "#8f95a1");
    for (const s of [-1, 1]) {
      jbLine(g, jbQc([s * 68, shortsTop + 26], [s * 54, shortsTop + 48], [s * 66, shortsTop + 66]), 2.4, "#8f95a1");
      // Hem stitch crease
      jbLine(g, [[s * 14, shortsBot - 10], [s * 72, shortsBot - 10]], 2.4, "#969ca8");
    }
  });
  jbInkRing(g, shortsPts, 6.2, 0.2, Math.PI * 0.5, JB_INK);

  // Two dangling white/cream drawstrings at center waistband
  const dsSwing = walking ? Math.sin(2 * Math.PI * walk) * 5 : Math.sin(bob * 0.35) * 1.5;
  for (const s of [-1, 1]) {
    const dx0 = s * 9, dy0 = shortsTop + 14;
    const dpts = jbQc([dx0, dy0], [dx0 + s * 4 + dsSwing * 0.5, dy0 + 22], [dx0 + s * 5 + dsSwing, dy0 + 44], 6);
    jbLine(g, dpts, 6.8, JB_INK);
    jbLine(g, dpts, 3.6, "#f4f0e7");
  }

  // ---- 4. REAR ARMS (behind torso) ----
  const walkArmL = walking ? { e: [-18, 60 - wSinR * 8], h: [-24 - wSinR * 12, 126 - Math.max(0, wSinR) * 12], kind: "relaxed", ang: -0.14 - wSinR * 0.22, front: false, slv: -0.18 } : specL;
  const walkArmR = walking ? { e: [18, 60 - wSinL * 8], h: [24 + wSinL * 12, 126 - Math.max(0, wSinL) * 12], kind: "relaxed", ang: 0.14 + wSinL * 0.22, front: false, slv: 0.18 } : specR;
  const finalL = walking && L === "hang" ? walkArmL : specL;
  const finalR = walking && R === "hang" ? walkArmR : specR;

  if (!finalL.front) jbDrawArm(g, -1, finalL, propL, wavePhase, isWaveL);
  if (!finalR.front) jbDrawArm(g, 1, finalR, propR, wavePhase, isWaveR);

  // ---- 5. OVERSIZED WARM CREAM T-SHIRT ----
  const teePts = [
    [-74, -346],
    ...jbQc([-74, -346], [0, -356], [74, -346]),
    ...jbQc([74, -346], [96, -334], [86, -290]),
    ...jbQc([86, -290], [82, -242], [83, -198]),
    ...jbQc([83, -198], [0, -188], [-83, -198]),
    ...jbQc([-83, -198], [-82, -242], [-86, -290]),
    ...jbQc([-86, -290], [-96, -334], [-74, -346]),
  ];
  const tg = g.createLinearGradient(-84, -340, 84, -210);
  tg.addColorStop(0, JB_TEE_HI);
  tg.addColorStop(0.55, JB_TEE);
  tg.addColorStop(1, JB_TEE_SH);
  jbP(g, teePts);
  g.fillStyle = tg;
  g.fill();

  jbClip(g, teePts, () => {
    // Soft draped fabric folds matching the approved sheet
    jbLine(g, jbQc([-44, -258], [-32, -230], [-40, -198]), 3.2, "#d8c9b0");
    jbLine(g, jbQc([38, -248], [26, -222], [36, -196]), 3.2, "#d8c9b0");
    jbLine(g, jbQc([-68, -278], [-58, -242], [-66, -206]), 2.4, "#e0d2ba");
    // Bottom hem double stitch subtle line
    jbLine(g, jbQc([-84, -206], [0, -197], [84, -206]), 2.4, "#d3c3a8");
    // Crewneck ribbed collar
    jbLine(g, jbQc([-36, -348], [0, -318], [36, -348]), 9.5, JB_TEE_RIB);
    jbLine(g, jbQc([-36, -348], [0, -318], [36, -348]), 4.0, JB_INK);
    // Silver chain necklace draped cleanly over collar/upper chest
    jbLine(g, jbQc([-30, -344], [0, -278], [30, -344]), 9.5, JB_INK);
    jbLine(g, jbQc([-30, -344], [0, -278], [30, -344]), 5.2, JB_CHAIN);
    jbLine(g, jbQc([-21, -320], [0, -284], [21, -320]), 2.0, JB_CHAIN_HI);
    // Diagonal BLACK CROSSBODY SLING STRAP (viewer's left shoulder -> right hip)
    const s0 = [-56, -344], s1 = [86, -196];
    jbLine(g, [s0, s1], 20, JB_INK);
    jbLine(g, [s0, s1], 13, JB_STRAP);
    jbLine(g, [[-48, -336], [78, -204]], 2.8, JB_STRAP_HI);
    // Metallic dark-grey rectangular strap buckle
    const bx = jbLerp(s0[0], s1[0], 0.56), by = jbLerp(s0[1], s1[1], 0.56);
    const bAng = Math.atan2(s1[1] - s0[1], s1[0] - s0[0]);
    g.save();
    g.translate(bx, by);
    g.rotate(bAng);
    g.beginPath(); g.roundRect(-11.5, -11.5, 23, 23, 4);
    jbFillStroke(g, JB_BUCKLE, 4.2, JB_INK);
    g.beginPath(); g.roundRect(-5, -5.5, 10, 11, 2);
    jbFillStroke(g, "#262830", 2.4, JB_INK);
    jbLine(g, [[-7.5, -8.5], [4, -8.5]], 1.8, "#8c92a0");
    g.restore();
  });
  jbInkRing(g, teePts, 6.6, 0.22, Math.PI * 0.5, JB_INK);

  // ---- 6. NECK & CHIN SHADOW ----
  const neckPts = [[-20, -372], [20, -372], [20, -342], ...jbQc([20, -342], [0, -327], [-20, -342])];
  jbP(g, neckPts);
  jbFillStroke(g, JB_SKIN, 5.8, JB_INK);
  // Soft shadow crescent directly under chin
  jbClip(g, neckPts, () => {
    jbEll(g, 0, -366, 26, 14, JB_SKIN_SH, 0);
  });

  // ---- 7. FOREGROUND ARMS (mic, chin, cross, knee, hold, mouth, hip) ----
  if (finalL.front) jbDrawArm(g, -1, finalL, propL, wavePhase, isWaveL);
  if (finalR.front) jbDrawArm(g, 1, finalR, propR, wavePhase, isWaveR);

  // ---- 8. HEAD GROUP (pivots smoothly at neck top with headTilt + speech micro-nod) ----
  const hcx = 0, hcy = -478;
  g.save();
  g.translate(hcx, -362);
  if (headTilt) g.rotate(headTilt * JB_D2R);
  g.translate(-hcx, 362);

  // Back hair depth behind temples/ears
  jbEll(g, hcx, hcy - 52, 130, 108, JB_HAIR_DK, 5.8);

  // Ears (warm peach rounded ears w/ inner shell curve)
  for (const s of [-1, 1]) {
    jbEll(g, hcx + s * 124, hcy + 10, 26, 30, JB_SKIN, 6.2);
    jbEll(g, hcx + s * 123, hcy + 12, 15, 18, "#dc9e79", 0);
    jbLine(g, jbQc([hcx + s * 116, hcy - 4], [hcx + s * 131, hcy + 11], [hcx + s * 116, hcy + 25]), 3.5, "#9c6248");
  }

  // Silver stud earring on his LEFT ear (viewer's RIGHT)
  jbEll(g, hcx + 137, hcy + 28, 7.6, 7.6, "#dde5f0", 3.6, 0, JB_INK);
  jbEll(g, hcx + 135, hcy + 26, 2.5, 2.5, "#ffffff", 0);

  // Tapered dark side hair fades hugging temples cleanly above ears
  for (const s of [-1, 1]) {
    const fade = [[hcx + s * 108, hcy - 76], [hcx + s * 126, hcy - 62], [hcx + s * 128, hcy - 18], [hcx + s * 119, hcy - 8], [hcx + s * 113, hcy - 34]];
    jbP(g, fade);
    jbFillStroke(g, JB_HAIR_DK, 4.5, JB_INK);
  }

  // Face oval (warm peach rounded chibi head!)
  const facePts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const c = Math.cos(a), sn = Math.sin(a);
    const e = 2 / (sn < 0 ? 2.15 : 2.02);
    const rx = 123 * (sn > 0 ? 1 + 0.04 * sn : 1);
    const ry = 109;
    facePts.push([hcx + Math.sign(c) * Math.abs(c) ** e * rx, hcy + Math.sign(sn) * Math.abs(sn) ** e * ry]);
  }
  const fg = g.createRadialGradient(hcx - 28, hcy - 38, 12, hcx, hcy + 6, 148);
  fg.addColorStop(0, JB_SKIN_HI);
  fg.addColorStop(0.62, JB_SKIN);
  fg.addColorStop(1, JB_SKIN_SH);
  jbP(g, facePts);
  g.fillStyle = fg;
  g.fill();

  // Warm soft rosy cheek blushes inside face clip
  jbClip(g, facePts, () => {
    for (const s of [-1, 1]) {
      const bg = g.createRadialGradient(hcx + s * 68, hcy + 30, 4, hcx + s * 68, hcy + 30, 32);
      bg.addColorStop(0, `rgba(232, 126, 106, ${ex.blush})`);
      bg.addColorStop(1, "rgba(232, 126, 106, 0)");
      g.fillStyle = bg;
      g.beginPath(); g.ellipse(hcx + s * 68, hcy + 30, 32, 19, 0, 0, Math.PI * 2); g.fill();
    }
    // Optional nervous sweat drop
    if (ex.sweat) {
      jbP(g, [[hcx + 96, hcy - 34], [hcx + 87, hcy - 14], [hcx + 96, hcy - 4], [hcx + 105, hcy - 14]]);
      jbFillStroke(g, "#8ad1f7", 3.6, JB_INK);
    }
  });
  jbInkRing(g, facePts, 7.6, 0.25, Math.PI * 0.5, JB_INK);

  // Big warm expressive brown anime eyes (drawn under glasses!)
  jbDrawEye(g, hcx - 48, hcy - 2, -1, ex, bAmt, lookX, lookY);
  jbDrawEye(g, hcx + 48, hcy - 2, 1, ex, bAmt, lookX, lookY);

  // Cute small rounded nose
  jbLine(g, jbQc([hcx - 5, hcy + 26], [hcx, hcy + 30], [hcx + 6, hcy + 25]), 3.6, "#b87958");
  jbEll(g, hcx + 2, hcy + 21, 3.2, 2.0, "rgba(255,244,230,0.65)", 0);

  // Light wispy mustache (signature detail between nose & mouth!)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x0 = hcx + s * (7 + i * 6.8);
      const y0 = hcy + 38 + i * 1.4;
      jbLine(g, [[x0, y0], [x0 + s * 5.8, y0 + 7.2 + (i % 2) * 1.5]], 2.6, "#2d2421");
    }
  }

  // Expressive mouth (with continuous audio lip-sync & morphing!)
  jbDrawMouth(g, hcx, hcy + 58, ex, talk, viseme);

  // Thick rounded-square black eyeglasses (with temples + subtle lens sheen!)
  const gy = hcy - 2;
  for (const s of [-1, 1]) {
    // Temple arms extending cleanly back toward ears
    jbLine(g, [[hcx + s * 94, gy - 12], [hcx + s * 124, gy - 18]], 7.2, "#232329");
    // Rounded-square lens frame
    const lx = hcx + s * 49;
    g.beginPath(); g.roundRect(lx - 44, gy - 34, 88, 68, 20);
    g.fillStyle = "rgba(255, 255, 255, 0.08)";
    g.fill();
    g.lineWidth = 9.0; g.strokeStyle = "#222228"; g.stroke();
    // Crisp subtle top-left glass reflection glint
    jbLine(g, [[lx - 26, gy - 21], [lx - 8, gy - 21]], 3.0, "rgba(255, 255, 255, 0.45)");
  }
  // Curved nose bridge
  jbLine(g, jbQc([hcx - 7, gy - 12], [hcx, gy - 20], [hcx + 7, gy - 12]), 9.0, "#222228");

  // Thick arched dark eyebrows (100% VISIBLE above glasses top edge!)
  const by = hcy - 54 + ex.browY;
  for (const s of [-1, 1]) {
    const pIn = [hcx + s * 18, by + ex.browIn];
    const pOut = [hcx + s * 78, by + ex.browOut];
    const mid = [(pIn[0] + pOut[0]) * 0.5, (pIn[1] + pOut[1]) * 0.5 - ex.browArch];
    jbLine(g, jbQc(pIn, mid, pOut), 11.5, JB_BROW);
  }

  // Fluffy wavy charcoal hair (crown + lifted forehead curls so brows stay crystal clear!)
  jbDrawHairFront(g, hcx, hcy);

  g.restore(); // end head

  // Draw thinking chin hand cleanly on top of chin contour!
  if (finalL.front && finalL.kind === "chin") jbDrawArm(g, -1, finalL, null, wavePhase, false, true);
  if (finalR.front && finalR.kind === "chin") jbDrawArm(g, 1, finalR, null, wavePhase, false, true);

  g.restore(); // end upper body lean/bob
  g.restore(); // end root transform
}

// Guard helper for story casts — warns if anyone mistakenly reuses Josh's exclusive look
export function assertNotJoshClone(o, name = "character") {
  if (!o || o.brand === "josh") return;
  const bad = ["josh_tee", "josh_classic_casual", "josh_hair", "josh_square", "wispyStache", "joshEars", "joshWrist"];
  for (const k of bad) {
    if (o[k] || o.outfit === k || o.hairStyle === k || o.glasses === k) {
      console.warn(`[JOSH_EXCLUSIVE] ${name} tried to reuse permanent narrator trait "${k}" — Josh is strictly for narration ONLY.`);
    }
  }
}

// NEW cast for "Gulay Naka-Wheelchair" (joke short) — designed 2026-12-26, never reused.
// Josh (locked narrator) is NOT here — he comes from characters/josh_brand.js, narration/branding ONLY.
