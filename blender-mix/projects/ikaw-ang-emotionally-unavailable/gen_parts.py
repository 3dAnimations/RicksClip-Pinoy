#!/usr/bin/env python3
"""Generate part layers (body/heads/arms/legs) for Paolo + Krista using the new kit's
gen.py + cast.py split/arms/legs system (copied functions; rasterized via headless Chrome
instead of rsvg-convert). Output: parts/{paolo,krista,shared}/*.png (740x1600, aligned)."""
import os, re, subprocess, sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
MIX = HERE.parents[1]
KIT = MIX / "kit-src" / "ricks-clips-kit" / "kit"
sys.path.insert(0, str(KIT))
import gen

INK = "#2B1F2D"
def SO(sw=12): return f'stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"'
L = f'fill="none" stroke="{INK}" stroke-linecap="round" stroke-linejoin="round"'
HDR = '<svg xmlns="http://www.w3.org/2000/svg" width="740" height="1600" viewBox="0 -120 740 1720">'
SH = f'<ellipse cx="240" cy="682" rx="38" ry="50" fill="{INK}"/>'
def hand(x, y): return f'<circle cx="{x}" cy="{y}" r="31" fill="{INK}"/>'
LA = dict(hang=('M232,660 C160,716 84,820 78,910 C74,990 92,1056 112,1104', (118, 1132)),
          hip=('M232,660 C150,700 52,790 46,860 C52,930 120,985 178,1004', (184, 1006)),
          up=('M232,660 C150,720 60,700 48,610 C44,560 54,520 68,486', (70, 474)),
          cheek=('M232,660 C140,740 70,700 110,600 C120,580 134,566 150,556', (156, 548)),
          point=('M232,660 C170,650 100,610 40,566', (36, 562)),
          fwd=('M232,660 C170,720 120,800 110,880', (108, 892)))
RA = dict(hang=('M560,650 C612,730 646,830 650,910 C654,990 632,1050 606,1100', (600, 1128)),
          hip=('M536,612 C554,648 574,690 600,716 C640,742 692,790 700,830 C704,880 650,950 566,1005', (562, 1008)),
          up=('M560,650 C640,700 708,690 712,610 C714,570 708,530 700,496', (698, 484)),
          cheek=('M560,650 C650,740 700,690 650,600 C636,580 620,566 604,556', (598, 548)),
          out=('M560,650 C620,700 670,760 700,840', (702, 850)),
          fwd=('M560,650 C620,720 660,800 668,880', (670, 892)))
def arms(l, r, prop='', rot=0):
    lp, lh = LA[l]; rp, rh = RA[r]
    return HDR + SH + f'<path d="{lp}" {L} stroke-width="38"/>' + hand(*lh) + f'<g transform="rotate({rot} 560 650)">' + prop + f'<path d="{rp}" {L} stroke-width="38"/>' + hand(*rh) + '</g></svg>'
def legs(kind):
    P = dict(stand=('M290,1110 C282,1250 266,1400 252,1560 l-44,4', 'M442,1110 C464,1200 500,1340 527,1560 l44,4'),
             a=('M300,1110 C250,1230 190,1380 150,1540 l-46,-8', 'M440,1110 C500,1220 520,1320 500,1420 C490,1470 520,1520 566,1548 l40,-18'),
             b=('M300,1110 C330,1240 330,1340 300,1430 C280,1480 240,1520 190,1540 l-40,-22', 'M440,1110 C500,1230 560,1380 590,1560 l46,-6'),
             wide=('M290,1110 C250,1250 200,1400 170,1560 l-46,2', 'M442,1110 C500,1220 560,1380 590,1560 l46,2'))[kind]
    return HDR + ''.join(f'<path d="{p}" {L} stroke-width="32"/>' for p in P) + '</svg>'
LEGS_RE = r'<path d="M290,1110 C282,1250.*?stroke-width="32"/><path d="M442,1110.*?stroke-width="32"/>'
def split(svg):
    head = re.search(r'<!--H0-->(.*?)<!--H1-->', svg, re.S).group(1)
    pre = svg[:svg.index('<g filter="url(#glow)">') + len('<g filter="url(#glow)">')]
    body = re.sub(r'<!--H0-->.*?<!--H1-->', '', svg, flags=re.S)
    body = re.sub(r'<!--A0-->.*?<!--A1-->', '', body, flags=re.S)
    body, n = re.subn(r'<ellipse cx="240" cy="682".*?<circle cx="118" cy="1132" r="30" fill="[^"]+"/>', '', body, flags=re.S); assert n == 1
    body, n = re.subn(LEGS_RE, '', body, flags=re.S); assert n == 1
    return body, pre + head + '</g></svg>'

CHROME = str(pathlib.Path.cwd() / "chrome-headless.sh")
TMP = pathlib.Path("/tmp/opencode/genparts"); TMP.mkdir(parents=True, exist_ok=True)
def raster(svg, out_png):
    svg = svg.replace('<g filter="url(#glow)">', '<g>')
    (TMP / "part.svg").write_text(svg, encoding="utf-8")
    (TMP / "page.html").write_text(
        '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:transparent}img{display:block}</style></head>'
        '<body><img src="part.svg" width="740" height="1600"></body></html>', encoding="utf-8")
    subprocess.run([CHROME, "--headless", "--disable-gpu", "--no-sandbox",
                    "--default-background-color=00000000", "--window-size=740,1600",
                    f"--screenshot={out_png}", f"file://{TMP}/page.html"],
                   capture_output=True, check=True)

HAIR = '#1C1A24'
PAOLO = dict(
    bounce='#D8DEEA', body=('#3A4152', '#2E3444', '#232833', '#1A1F2A', '#141922'),
    clothes=('<path d="M300,600 L372,760 L452,600Z" fill="#454E63" ' + SO(8) + '/>'
             '<path d="M352,640 L352,790 M398,640 L398,790" stroke="#E8E4DA" stroke-width="9" stroke-linecap="round"/>'
             '<path d="M270,890 L482,890 L500,1045 L252,1045Z" fill="#1E2430" ' + SO(8) + '/>'),
    behind='',
    inhead=(f'<path d="M100,200 L650,200 L650,285 C520,240 240,240 100,300Z" fill="{HAIR}"/>'
            f'<path d="M100,260 L165,245 L165,360 L105,380Z" fill="{HAIR}"/><path d="M585,245 L650,260 L645,380 L585,360Z" fill="{HAIR}"/>'),
    hat=('<path d="M150,310 C150,140 590,140 590,310" fill="none" stroke="#14161C" stroke-width="34"/>'
         '<rect x="112" y="275" width="54" height="100" rx="24" fill="#14161C"/>'
         '<rect x="574" y="275" width="54" height="100" rx="24" fill="#14161C"/>'
         '<path d="M605,365 C565,435 505,478 432,486" fill="none" stroke="#14161C" stroke-width="16"/>'
         '<circle cx="424" cy="488" r="17" fill="#14161C"/>'),
    glasses=True)
KRISTA = dict(
    bounce='#F6E3E8', body=('#2FA8A0', '#269488', '#1C7A70', '#155F58', '#0F4C46'),
    clothes=('<path d="M302,600 L372,715 L450,600Z" fill="#F2EFE6" ' + SO(8) + '/>'
             '<path d="M600,930 L600,964 L150,964 L150,930 Z" fill="none"/>'
             + ''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="#D8B45A"/>' for x, y in ((330, 668), (372, 688), (414, 668)))
             + '<path d="M150,928 h452 v36 h-452Z" fill="#D8B45A"/>'),
    behind=(f'<path d="M140,240 C100,420 120,560 175,650 L575,650 C630,560 650,420 610,240 '
            f'C540,120 210,120 140,240Z" fill="{HAIR}"/>'),
    inhead=(f'<path d="M100,200 L650,200 L650,330 C540,268 220,268 100,340Z" fill="{HAIR}"/>'
            f'<path d="M98,300 L168,285 L168,560 L102,590Z" fill="{HAIR}"/><path d="M582,285 L652,300 L648,590 L582,560Z" fill="{HAIR}"/>'),
    hat='',
    face=('<ellipse cx="252" cy="432" rx="34" ry="18" fill="#F2A7B8" opacity="0.85"/>'
          '<ellipse cx="500" cy="428" rx="34" ry="18" fill="#F2A7B8" opacity="0.85"/>'))
HEADS = dict(deadpan={}, blink=dict(blink=True), sus=dict(expr='sus'), smug=dict(expr='smug'),
             shock=dict(expr='shock'), happy=dict(expr='happy'))
POSES = dict(hang=('hang', 'hang'), hip=('hip', 'hip'), hip1=('hip', 'hang'), up=('up', 'up'),
             cheek=('cheek', 'cheek'), point=('point', 'hip'), walkA=('fwd', 'hang'), walkB=('hang', 'fwd'))

def make(tag, sp):
    outdir = HERE / "parts" / tag; outdir.mkdir(parents=True, exist_ok=True)
    import copy
    base = dict(sp, pose='none')
    raster(split(gen.char(base))[0], str(outdir / f"{tag}_body.png"))
    for hn, ov in HEADS.items():
        c = copy.deepcopy(base); c.update(ov)
        raster(split(gen.char(c))[1], str(outdir / f"{tag}_h_{hn}.png"))
    for pn, a in POSES.items():
        raster(arms(*a), str(outdir / f"{tag}_a_{pn}.png"))
    print("made", tag, len(list(outdir.glob("*.png"))), "parts")

make("paolo", PAOLO)
make("krista", KRISTA)
shared = HERE / "parts" / "shared"; shared.mkdir(parents=True, exist_ok=True)
for k in ('stand', 'a', 'b', 'wide'):
    raster(legs(k), str(shared / f"legs_{k}.png"))
print("legs done", len(list(shared.glob('*.png'))))
