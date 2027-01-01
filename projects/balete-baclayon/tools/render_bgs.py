"""Haunted Balete Tree of Baclayon — 5 high-detail Bohol, Philippines Blender 4.1.1 Eevee plates.

Crafted to match Project Zero's hybrid 2D-over-3D look (modeled after El Silbón's render_bgs.py):
  - Rich woodgrain & ashlar coral-stone beveled shaders
  - Organic curved coconut palms with real pinnate drooping leaflets (zero triangle sticks)
  - Dense tropical grass/cogon tufts lining the road, wall, and balete base
  - Natural strangler-fig balete arch hollow (NO blocky black rectangle!) + hanging baging vines
  - Detailed Spanish-Boholano bahay-na-bato with sliding capiz shell grids & ventanillas
  - Authentic Baclayon coral-stone church facade with arched doorway, scroll volutes & belfry bell

Usage (from project root):
  bash ../../../../tools/blender.sh -b --factory-startup -y -P tools/render_bgs.py
Env overrides:
  BG_ONLY=bg_balete_wide,bg_coral_wall  BG_PCT=100  BG_SAMPLES=32
"""
from collections import defaultdict
from math import cos, pi, radians, sin
import os
from pathlib import Path
import random

import bpy
from mathutils import Euler, Vector

OUT = Path(__file__).resolve().parents[1] / 'web/bg'
OUT.mkdir(parents=True, exist_ok=True)
NAMES = (
    'bg_baclayon_road',
    'bg_balete_wide',
    'bg_balete_roots',
    'bg_coral_wall',
    'bg_baclayon_church_dawn',
)
ONLY = set(filter(None, os.environ.get('BG_ONLY', '').split(',')))
if ONLY.difference(NAMES):
    raise ValueError(f'Unknown BG_ONLY entries: {ONLY.difference(NAMES)}')

R = random.Random()
uniform = R.uniform
tau = 2 * pi
Z = Vector((0, 0, 1))
sc = None
DAWN = False
batches = None
materials = None


def build_scene(name):
    global sc, DAWN, batches, materials
    bpy.ops.wm.read_factory_settings(use_empty=True)
    R.seed(804217 + NAMES.index(name) * 131)
    batches = defaultdict(lambda: ([], []))
    materials = {}
    DAWN = name == 'bg_baclayon_church_dawn'
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x = 1080
    sc.render.resolution_y = 1920
    sc.render.resolution_percentage = int(os.environ.get('BG_PCT', '65'))
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 95
    sc.eevee.taa_render_samples = int(os.environ.get('BG_SAMPLES', '24'))
    sc.eevee.use_gtao = True
    sc.eevee.gtao_distance = 2.4
    sc.eevee.use_bloom = True
    sc.eevee.bloom_threshold = 0.62
    sc.eevee.bloom_intensity = 0.105
    sc.eevee.bloom_radius = 6.0
    sc.eevee.use_soft_shadows = True
    sc.eevee.shadow_cube_size = '1024'
    sc.view_settings.view_transform = 'AgX'
    sc.world = bpy.data.worlds.new('World')
    sc.world.color = (0.30, 0.19, 0.12) if DAWN else (0.022, 0.062, 0.12)
    palette()


def node(tree, kind, *links):
    obj = tree.nodes.new('ShaderNode' + kind)
    for inp, source in links:
        tree.links.new(source, obj.inputs[inp])
    return obj


def shader(key, col_a, col_b=None, scale=6.0, metal=0.0, rough=0.70, emit=0.0, fog_max=0.74, bump_s=0.48):
    m = bpy.data.materials.new(key)
    materials[key] = m
    m.use_nodes = True
    tree = m.node_tree
    bs = tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*col_a, 1)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    if emit:
        bs.inputs['Emission Color'].default_value = (*col_a, 1)
        bs.inputs['Emission Strength'].default_value = emit
    if col_b is not None:
        tex = node(tree, 'TexNoise')
        tex.inputs['Scale'].default_value = scale
        tex.inputs['Detail'].default_value = 6.5
        tex.inputs['Roughness'].default_value = 0.68
        ramp = node(tree, 'ValToRGB', (0, tex.outputs['Fac']))
        for el, c, p in zip(ramp.color_ramp.elements, (col_a, col_b), (0.24, 0.76)):
            el.position = p
            el.color = (*c, 1)
        tree.links.new(ramp.outputs[0], bs.inputs['Base Color'])
        bump = node(tree, 'Bump', ('Height', tex.outputs[0]))
        bump.inputs['Strength'].default_value = bump_s
        bump.inputs['Distance'].default_value = 0.025
        tree.links.new(bump.outputs[0], bs.inputs['Normal'])
    if not emit and fog_max > 0:
        depth = node(tree, 'CameraData')
        fog = node(tree, 'MapRange', ('Value', depth.outputs['View Z Depth']))
        fog.inputs['From Min'].default_value = 7.0
        fog.inputs['From Max'].default_value = 40.0
        fog.inputs['To Max'].default_value = fog_max
        mist = node(tree, 'Emission')
        mist.inputs[0].default_value = (0.86, 0.50, 0.24, 1) if DAWN else (0.055, 0.175, 0.245, 1)
        mix = node(tree, 'MixShader', (0, fog.outputs[0]), (1, bs.outputs[0]), (2, mist.outputs[0]))
        tree.links.new(mix.outputs[0], tree.nodes['Material Output'].inputs[0])


def wood(key, lo, hi, xyz, rough=0.64, scale=5.5):
    shader(key, lo, hi, scale=scale, rough=rough)
    tree = materials[key].node_tree
    uv = node(tree, 'TexCoord')
    grain = node(tree, 'VectorMath', (0, uv.outputs['Object']))
    grain.operation = 'MULTIPLY'
    grain.inputs[1].default_value = xyz
    noise_node = next(n for n in tree.nodes if n.type == 'TEX_NOISE')
    tree.links.new(grain.outputs[0], noise_node.inputs[0])


def palette():
    # Ground & wet provincial road
    wood('asphalt', (0.012, 0.018, 0.028), (0.042, 0.058, 0.082), (0.7, 0.35, 0.7), rough=0.38, scale=14.0)
    shader('wet_puddle', (0.010, 0.032, 0.056), (0.035, 0.095, 0.145), scale=8.0, rough=0.14, fog_max=0.66, bump_s=0.12)
    shader('dirt', (0.026, 0.018, 0.012), (0.092, 0.064, 0.038), scale=26.0, rough=0.82)
    shader('grass_ground', (0.010, 0.028, 0.016), (0.038, 0.088, 0.042), scale=22.0, rough=0.78)
    shader('stripe', (0.28, 0.21, 0.055), (0.48, 0.36, 0.085), scale=12.0, rough=0.56)
    # Tropical grasses (warm-olive tips & deep emerald bases like El Silbón plains)
    shader('rush', (0.032, 0.062, 0.030), (0.082, 0.115, 0.048), scale=10.0, rough=0.68)
    shader('sedge', (0.018, 0.046, 0.028), (0.052, 0.095, 0.048), scale=10.0, rough=0.66)
    shader('cogon', (0.095, 0.088, 0.036), (0.185, 0.145, 0.056), scale=12.0, rough=0.72)
    shader('cogon_plume', (0.36, 0.32, 0.24), rough=0.80, fog_max=0.68)
    # Flora: balete strangler fig, coconut, bamboo
    wood('bark', (0.008, 0.011, 0.014), (0.064, 0.052, 0.038), (1.4, 1.4, 0.22), rough=0.84, scale=7.0)
    wood('moss_bark', (0.007, 0.020, 0.018), (0.048, 0.088, 0.068), (1.2, 1.2, 0.28), rough=0.80, scale=6.5)
    wood('root', (0.010, 0.016, 0.016), (0.058, 0.068, 0.052), (2.2, 2.2, 0.20), rough=0.74, scale=8.0)
    wood('palm_trunk', (0.020, 0.015, 0.012), (0.095, 0.068, 0.046), (0.8, 0.8, 3.2), rough=0.80, scale=5.0)
    shader('coconut', (0.048, 0.046, 0.018), (0.115, 0.085, 0.032), scale=12.0, rough=0.58)
    shader('leaf_dk', (0.008, 0.024, 0.018), (0.028, 0.066, 0.038), scale=10.0, rough=0.64)
    shader('leaf_hi', (0.018, 0.050, 0.036), (0.058, 0.132, 0.078), scale=9.0, rough=0.56)
    wood('bamboo', (0.056, 0.048, 0.020), (0.195, 0.158, 0.064), (1.6, 1.6, 0.22), rough=0.46, scale=7.0)
    # Bohol coral stone, nipa thatch, hardwood & capiz
    if DAWN:
        shader('coral', (0.24, 0.20, 0.155), (0.58, 0.49, 0.37), scale=26.0, rough=0.84, fog_max=0.40, bump_s=0.60)
        shader('coral_trim', (0.18, 0.15, 0.12), (0.42, 0.36, 0.28), scale=22.0, rough=0.82, fog_max=0.38, bump_s=0.52)
        shader('coral_moss', (0.14, 0.16, 0.105), (0.34, 0.31, 0.22), scale=18.0, rough=0.86, fog_max=0.40, bump_s=0.58)
        shader('paver', (0.16, 0.13, 0.10), (0.38, 0.32, 0.24), scale=20.0, rough=0.62, fog_max=0.36, bump_s=0.38)
    else:
        shader('coral', (0.068, 0.060, 0.050), (0.23, 0.195, 0.15), scale=24.0, rough=0.85, fog_max=0.48, bump_s=0.60)
        shader('coral_trim', (0.048, 0.044, 0.038), (0.155, 0.138, 0.11), scale=20.0, rough=0.82, fog_max=0.46, bump_s=0.52)
        shader('coral_moss', (0.032, 0.052, 0.036), (0.12, 0.132, 0.088), scale=17.0, rough=0.88, fog_max=0.48, bump_s=0.58)
        shader('paver', (0.04, 0.04, 0.045), (0.12, 0.11, 0.095), scale=18.0, rough=0.68, fog_max=0.46)
    wood('nipa', (0.042, 0.028, 0.015), (0.16, 0.108, 0.048), (1.8, 0.6, 2.8), rough=0.92, scale=14.0)
    wood('wood_dk', (0.020, 0.012, 0.008), (0.082, 0.046, 0.026), (2.4, 1.8, 0.18), rough=0.66, scale=6.5)
    wood('wood_mid', (0.038, 0.022, 0.014), (0.155, 0.088, 0.044), (2.2, 1.6, 0.20), rough=0.60, scale=6.0)
    wood('plank', (0.016, 0.010, 0.007), (0.068, 0.042, 0.024), (2.8, 2.2, 0.16), rough=0.54, scale=7.0)
    shader('yero', (0.062, 0.074, 0.086), (0.18, 0.165, 0.145), scale=14.0, metal=0.58, rough=0.42)
    shader('tile_clay', (0.16, 0.046, 0.020), (0.48, 0.165, 0.058), scale=18.0, rough=0.68, fog_max=0.36)
    shader('iron', (0.055, 0.058, 0.064), metal=0.76, rough=0.36)
    shader('bronze', (0.16, 0.08, 0.02), (0.52, 0.34, 0.12), scale=8.0, metal=0.72, rough=0.32)
    shader('mortar', (0.016, 0.018, 0.018) if not DAWN else (0.10, 0.088, 0.072), rough=0.92, fog_max=0.44)
    shader('cavity_deep', (0.002, 0.006, 0.010), rough=0.96, fog_max=0.0)
    # Practical & atmospheric emissions
    shader('bulb', (1.0, 0.56, 0.16), emit=14.0, fog_max=0.0)
    shader('capiz', (1.0, 0.54, 0.22), emit=2.45, fog_max=0.0)
    shader('capiz_dim', (0.95, 0.48, 0.18), emit=1.15, fog_max=0.0)
    shader('plaza_lamp', (1.0, 0.72, 0.34), emit=7.0, fog_max=0.0)
    shader('star', (0.48, 0.80, 1.0), emit=2.2, fog_max=0.0)
    shader('glint', (0.65, 0.92, 1.0), emit=3.6, fog_max=0.0)
    shader('shine', (0.18, 0.55, 0.78), emit=0.95, fog_max=0.0)


def mesh(key, pts, faces):
    verts, polys = batches[key]
    base = len(verts)
    verts.extend(pts)
    polys.extend(tuple(base + i for i in f) for f in faces)


def box(key, x, y, z, w, d, h):
    hx, hy, hz = w * 0.5, d * 0.5, h * 0.5
    pts = [
        (x - hx, y - hy, z - hz), (x + hx, y - hy, z - hz),
        (x + hx, y + hy, z - hz), (x - hx, y + hy, z - hz),
        (x - hx, y - hy, z + hz), (x + hx, y - hy, z + hz),
        (x + hx, y + hy, z + hz), (x - hx, y + hy, z + hz),
    ]
    mesh(key, pts, [
        (0, 3, 2, 1), (4, 5, 6, 7),
        (0, 1, 5, 4), (2, 3, 7, 6),
        (1, 2, 6, 5), (3, 0, 4, 7),
    ])


def slab(key, outline, y, depth):
    n = len(outline)
    mesh(key, [(x, off, z) for off in (y - depth * 0.5, y + depth * 0.5) for x, z in outline],
         [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] +
         [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)])


def spindle(key, center, rings, n=12, rot=None, cap=True):
    c = Vector(center)
    pts = []
    for zz, rr in rings:
        for i in range(n):
            a = tau * i / n
            p = Vector((rr * cos(a), rr * sin(a), zz))
            pts.append(tuple(c + (rot @ p if rot else p)))
    end = len(pts) - n
    ends = [tuple(reversed(range(n))), tuple(range(end, end + n))] if cap else []
    mesh(key, pts, ends + [
        (lo + i, lo + (i + 1) % n, lo + n + (i + 1) % n, lo + n + i)
        for lo in range(0, end, n) for i in range(n)
    ])


def stem(key, a, b, ra, rb=None, n=8):
    v = Vector(b) - Vector(a)
    if v.length > 1e-5:
        spindle(key, a, [(0, ra), (v.length, rb if rb is not None else ra)], n, Z.rotation_difference(v))


def rope(key, pts, r0, r1=None, n=8):
    total = max(1, len(pts) - 1)
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        u0 = i / total
        u1 = (i + 1) / total
        ra = r0 if r1 is None else r0 + (r1 - r0) * u0
        rb = r0 if r1 is None else r0 + (r1 - r0) * u1
        stem(key, a, b, ra, rb, n)


def light(kind, loc, col, energy, size=1.0, target=None, shadow=True):
    data = bpy.data.lights.new(kind, kind)
    obj = bpy.data.objects.new(kind, data)
    sc.collection.objects.link(obj)
    obj.location = loc
    data.energy = energy
    data.color = col
    data.use_shadow = shadow
    if kind == 'AREA':
        data.shape = 'DISK'
        data.size = size
    elif kind == 'SUN':
        data.angle = radians(size)
    else:
        data.shadow_soft_size = size
    if target:
        obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return obj


def camera(loc, target, lens=28, tilt=0):
    data = bpy.data.cameras.new('Camera')
    obj = bpy.data.objects.new('Camera', data)
    sc.collection.objects.link(obj)
    obj.location = loc
    q = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y')
    obj.rotation_euler = (q @ Euler((0, 0, radians(tilt))).to_quaternion()).to_euler()
    data.lens = lens
    sc.camera = obj


def sky(moon_xy=(0.72, 0.20), radius=0.056):
    tree = sc.world
    tree.use_nodes = True
    t = tree.node_tree
    bg = t.nodes['Background']
    bg.inputs[0].default_value = (0.30, 0.19, 0.12, 1) if DAWN else (0.032, 0.088, 0.15, 1)
    skybg = node(t, 'Background')
    skybg.inputs[1].default_value = 1.0
    tc = node(t, 'TexCoord')
    uv = tc.outputs['Window']
    y = node(t, 'SeparateXYZ', (0, uv)).outputs['Y']
    ramp = node(t, 'ValToRGB', (0, y))
    stops = (
        [(0.34, (1.85, 0.62, 0.22)), (0.48, (1.65, 0.92, 0.34)), (0.64, (0.72, 0.44, 0.42)), (0.84, (0.16, 0.22, 0.38)), (1.0, (0.06, 0.10, 0.24))]
        if DAWN else
        [(0.35, (0.20, 0.56, 0.78)), (0.49, (0.09, 0.32, 0.52)), (0.68, (0.018, 0.085, 0.18)), (0.89, (0.006, 0.024, 0.070)), (1.0, (0.003, 0.010, 0.032))]
    )
    ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1])
    for i, (pos, c) in enumerate(stops):
        el = ramp.color_ramp.elements.new(pos) if i else ramp.color_ramp.elements[0]
        el.position = pos
        el.color = (*c, 1)

    def scaled(sx, sy):
        s = node(t, 'VectorMath', (0, uv))
        s.operation = 'MULTIPLY'
        s.inputs[1].default_value = (sx, sy, 0)
        return s.outputs[0]

    def blend(a, b, op, fac):
        k = node(t, 'MixRGB', (1, a), (2, b))
        k.blend_type = op
        k.inputs[0].default_value = fac
        return k.outputs[0]

    mx, my = moon_xy
    dist = node(t, 'VectorMath', (0, scaled(0.5625, 1)))
    dist.operation = 'DISTANCE'
    dist.inputs[1].default_value = (mx * 0.5625, 1 - my, 0)
    lunar = node(t, 'ValToRGB', (0, dist.outputs['Value']))
    lunar.color_ramp.elements.remove(lunar.color_ramp.elements[1])
    for i, (lev, val) in enumerate([(0, 7.6), (radius * 0.96, 5.8), (radius * 1.04, 1.1), (radius * 1.85, 0.34), (radius * 3.8, 0.07), (radius * 6.0, 0.0)]):
        el = lunar.color_ramp.elements.new(lev) if i else lunar.color_ramp.elements[0]
        el.position = lev
        el.color = (val, 0.68 * val, 0.34 * val, 1) if DAWN else (0.52 * val, 0.86 * val, val, 1)

    clouds = node(t, 'TexNoise', ('Vector', scaled(2.0, 9.0)))
    clouds.inputs['Scale'].default_value = 3.4
    clouds.inputs['Detail'].default_value = 8.0
    veil = node(t, 'ValToRGB', (0, clouds.outputs[0]))
    for el, lev, c in zip(veil.color_ramp.elements, (0.26, 0.70), (0.22 if DAWN else 0.14, 1.0)):
        el.position = lev
        el.color = (c, c, c, 1)

    color = blend(ramp.outputs[0], lunar.outputs[0], 'ADD', 1.0)
    t.links.new(blend(color, veil.outputs[0], 'MULTIPLY', 0.74 if DAWN else 0.84), skybg.inputs['Color'])
    ray = node(t, 'LightPath')
    mix = node(t, 'MixShader', (0, ray.outputs['Is Camera Ray']), (1, bg.outputs[0]), (2, skybg.outputs[0]))
    t.links.new(mix.outputs[0], t.nodes['World Output'].inputs['Surface'])

    # Crisp twinkling night stars across upper sky dome
    if not DAWN:
        for i in range(160):
            sx = uniform(-14, 14)
            sz = uniform(6.5, 22.0)
            sy = 38.0
            r = uniform(0.014, 0.042)
            mesh('glint' if i % 6 == 0 else 'star', [(sx - r, sy, sz), (sx, sy, sz - r), (sx + r, sy, sz), (sx, sy, sz + r)], [(0, 1, 2, 3)])


def tropical_grass(x0, x1, y0, y1, count, exclude=None):
    for _ in range(count):
        y = uniform(y0, y1)
        x = uniform(x0, x1)
        if exclude and exclude(x, y):
            continue
        h = uniform(0.22, 0.78)
        key = R.choice(('rush', 'sedge', 'sedge', 'cogon'))
        for _ in range(7):
            blade = h * uniform(0.55, 1.38)
            a = x + uniform(-0.14, 0.14)
            b = y + uniform(-0.12, 0.12)
            dx = blade * uniform(-0.46, 0.64)
            dy = uniform(-0.20, 0.20)
            w = uniform(0.010, 0.022)
            mesh(key, [
                (a - w, b, 0), (a + w, b, 0),
                (a + dx * 0.3 + w * 0.45, b + dy * 0.4, 0.58 * blade),
                (a + dx * 0.3 - w * 0.45, b + dy * 0.4, 0.58 * blade),
                (a + dx, b + dy, blade),
            ], [(0, 1, 2, 3), (3, 2, 4)])
        if key == 'cogon' and R.random() < 0.35:
            tip = (x + 0.14 * h, y, 1.48 * h)
            stem('cogon', (x, y, 0.01), tip, 0.008, 0.005, 3)
            stem('cogon_plume', tip, (x + 0.22 * h, y, 1.72 * h), 0.012, 0.002, 4)


def coconut_palm(x, y, h=9.5, lean_x=1.5, lean_y=0.25):
    # Curved ring-ribbed coconut trunk (flared root collar + natural arc)
    segs = 14
    pts = []
    for i in range(segs + 1):
        u = i / segs
        px = x + lean_x * (u ** 1.55)
        py = y + lean_y * u
        pz = h * u
        pts.append((px, py, pz))
    for i in range(segs):
        a, b = Vector(pts[i]), Vector(pts[i + 1])
        u0, u1 = i / segs, (i + 1) / segs
        r0 = 0.26 * (1 - 0.52 * u0) + (0.09 if i == 0 else 0)
        r1 = 0.26 * (1 - 0.52 * u1)
        # Subtle coconut ring bulge at base of each segment
        stem('palm_trunk', a, b, r0 * 1.07, r1 * 0.96, n=10)
    tx, ty, tz = pts[-1]
    # Cluster of coconuts nestled beneath fronds
    for c in range(5):
        ca = tau * c / 5 + 0.3
        spindle('coconut', (tx + cos(ca) * 0.22, ty + sin(ca) * 0.22, tz - 0.34),
                [(0, 0.06), (0.09, 0.13), (0.19, 0.12), (0.24, 0.04)], 8)
    # 13 lush arching pinnate fronds with curving slender drooping leaflets!
    for k in range(13):
        ang = tau * k / 13 + uniform(-0.14, 0.14)
        tier_up = 0.45 if k % 3 == 0 else (0.15 if k % 3 == 1 else -0.15)
        flen = uniform(2.9, 4.1)
        ca, sa = cos(ang), sin(ang)
        side = (-sa, ca)
        spine = []
        n_sp = 10
        for j in range(n_sp + 1):
            u = j / n_sp
            dist = flen * u
            dz = (0.95 + tier_up) * sin(u * pi * 0.72) - 1.35 * (u ** 2.15)
            spine.append((tx + ca * dist, ty + sa * dist, tz + dz))
        key = 'leaf_hi' if k % 3 == 0 else 'leaf_dk'
        rope(key, spine, 0.046, 0.012, n=5)
        # Dense drooping slender curved blades along both sides of midrib
        for j in range(1, n_sp):
            px, py, pz = spine[j]
            u = j / n_sp
            llen = 0.88 * (1.0 - 0.65 * abs(u - 0.42))
            for s in (-1, 1):
                # Sweep leaflet slightly forward along frond and gracefully downward
                mx = px + side[0] * s * llen * 0.56 + ca * 0.12
                my = py + side[1] * s * llen * 0.56 + sa * 0.12
                mz = pz - llen * 0.14
                ex = px + side[0] * s * llen + ca * 0.24
                ey = py + side[1] * s * llen + sa * 0.24
                ez = pz - llen * 0.78
                bw = 0.078
                mesh(key, [
                    (px - ca * bw, py - sa * bw, pz + 0.02),
                    (px + ca * bw, py + sa * bw, pz + 0.02),
                    (mx + ca * bw * 0.75, my + sa * bw * 0.75, mz),
                    (mx - ca * bw * 0.75, my - sa * bw * 0.75, mz),
                    (ex, ey, ez),
                ], [(0, 1, 2, 3), (3, 2, 4)])


def kawayan_fence(x0, y0, dx, dy, count=9, h=1.18):
    for i in range(count):
        px = x0 + dx * i
        py = y0 + dy * i
        lean = uniform(-0.05, 0.05)
        top = h * uniform(0.93, 1.12)
        stem('bamboo', (px, py, -0.04), (px + lean, py, top), 0.048, 0.042, n=8)
        for rz in (0.34, 0.68, 0.98):
            spindle('wood_dk', (px + lean * (rz / top), py, rz), [(0, 0.056), (0.045, 0.056)], 8)
    ex = x0 + dx * (count - 1)
    ey = y0 + dy * (count - 1)
    for rz in (0.36, 0.72, 1.02):
        stem('bamboo', (x0, y0, rz), (ex, ey, rz), 0.036, 0.036, n=7)


def bahay_kubo(x, y, scale=1.0, glow_win=True):
    w, d, z0, wh = 3.3 * scale, 2.8 * scale, 1.12 * scale, 2.15 * scale
    for sx in (-1, 1):
        for sy in (-1, 1):
            stem('bamboo', (x + sx * (w * 0.45), y + sy * (d * 0.45), -0.04),
                 (x + sx * (w * 0.45), y + sy * (d * 0.45), z0 + 0.1), 0.095 * scale, n=8)
    box('wood_dk', x, y, z0, w + 0.45 * scale, d + 0.45 * scale, 0.13 * scale)
    # Textured split bamboo wall slats
    for i in range(11):
        sx = x + (i - 5) * (w / 10.5)
        box('bamboo', sx, y - d * 0.50, z0 + wh * 0.5, (w / 11.2), 0.06 * scale, wh)
    box('bamboo', x, y, z0 + wh * 0.5, w * 0.96, d * 0.96, wh * 0.98)
    if glow_win:
        wx, wy, wz = x - 0.15 * scale, y - d * 0.53, z0 + wh * 0.58
        box('wood_dk', wx, wy, wz, 1.05 * scale, 0.10 * scale, 0.88 * scale)
        box('capiz', wx, wy - 0.02 * scale, wz, 0.86 * scale, 0.05 * scale, 0.72 * scale)
        # Window grid mullions + raised bamboo tukod shutter awning
        box('wood_dk', wx, wy - 0.05 * scale, wz, 0.88 * scale, 0.04 * scale, 0.05 * scale)
        box('wood_dk', wx, wy - 0.05 * scale, wz, 0.05 * scale, 0.04 * scale, 0.74 * scale)
        slab('nipa', [(wx - 0.52 * scale, wz + 0.42 * scale), (wx + 0.52 * scale, wz + 0.42 * scale),
                      (wx + 0.52 * scale, wz + 0.50 * scale), (wx - 0.52 * scale, wz + 0.50 * scale)], wy - 0.35 * scale, 0.78 * scale)
        light('POINT', (wx, wy - 0.55 * scale, wz), (1.0, 0.52, 0.16), 85 * scale, 0.4, shadow=False)
    # Steep overhanging thatched nipa hip roof + bamboo ridge pole
    ez = z0 + wh - 0.24 * scale
    peak = z0 + wh + 2.05 * scale
    rw, rd = w * 0.78, d * 0.78
    pts = [
        (x - rw, y - rd, ez), (x + rw, y - rd, ez),
        (x + rw, y + rd, ez), (x - rw, y + rd, ez),
        (x - rw * 0.30, y, peak), (x + rw * 0.30, y, peak),
    ]
    mesh('nipa', pts, [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)])
    stem('bamboo', (x - rw * 0.34, y, peak + 0.04 * scale), (x + rw * 0.34, y, peak + 0.04 * scale), 0.07 * scale, n=7)


def crown_clump(x, y, z, w, d, h, key='leaf_dk'):
    # Irregular layered foliage clump + tiny silhouette leaf flecks (El Silbón craft!)
    n = 10
    pts = []
    for row, r in [(-1, 0.22), (-0.45, 0.90), (0.20, 1.0), (0.68, 0.72), (0.95, 0.22)]:
        for j in range(n):
            a = tau * j / n
            pts.append((
                x + cos(a) * r * w * uniform(0.74, 1.18),
                y + sin(a) * r * d * uniform(0.78, 1.15),
                z + (row + uniform(-0.12, 0.12)) * h,
            ))
    mesh(key, pts, [tuple(reversed(range(n))), tuple(range(n * 4, n * 5))] + [
        (k + j, k + (j + 1) % n, k + n + (j + 1) % n, k + n + j)
        for k in range(0, 4 * n, n) for j in range(n)
    ])
    for _ in range(28):
        u = uniform(-1, 1)
        v = uniform(-1, 1) * max(0.0, 1 - u * u) ** 0.5
        a = x + u * w * 1.18
        b = y + uniform(-1, 1) * d
        c = z + v * h * 1.24
        lw = uniform(0.07, 0.20)
        rise = uniform(-0.14, 0.14)
        mesh(key, [(a - lw, b, c), (a, b, c - 0.07), (a + lw, b, c + rise), (a, b, c + 0.07)], [(0, 1, 2, 3)])


def giant_balete(cx, cy, scale=1.0, close=False):
    # NO FLAT BLACK RECTANGULAR BOX! Instead: natural curved mossy strangler-fig buttress arch
    # embracing a rounded shadowed hollow backed by dark curved tree bark!
    n_arch = 12
    # Canopy clumps & smooth shading support
    for i in range(7):
        ang = pi * (0.10 + 0.80 * (i / 6.0))
        bx = cx + cos(ang) * 1.90 * scale
        by = cy + 0.90 * scale + sin(ang) * 0.72 * scale
        rope('cavity_deep', [
            (bx, by, -0.08),
            (bx * 0.94 + cx * 0.06, by - 0.12, 1.8 * scale),
            (bx * 0.82 + cx * 0.18, by - 0.22, 3.6 * scale),
            (cx + cos(ang) * 0.90 * scale, cy + 0.55 * scale, 5.2 * scale),
        ], 0.82 * scale, 0.56 * scale, n=10)

    # Organic twisting buttress roots flaring outward like a real century-old Bohol dakit!
    for i in range(n_arch):
        ang = tau * i / n_arch
        # Leave graceful arched front opening clear so 2D Encanto silhouette reads cleanly!
        if sin(ang) < -0.42 and abs(cos(ang)) < 0.56:
            continue
        bx = cx + cos(ang) * (2.65 if abs(sin(ang)) < 0.4 else 2.25) * scale
        by = cy + sin(ang) * 1.50 * scale
        m1 = (cx + cos(ang) * 1.65 * scale + uniform(-0.18, 0.18), cy + sin(ang) * 1.05 * scale, 1.8 * scale)
        m2 = (cx + cos(ang) * 1.15 * scale + uniform(-0.14, 0.14), cy + sin(ang) * 0.72 * scale, 3.6 * scale)
        top = (cx + cos(ang) * 0.85 * scale, cy + sin(ang) * 0.52 * scale, 5.5 * scale)
        key = 'moss_bark' if i % 2 == 0 else 'bark'
        rope(key, [(bx, by, -0.08), m1, m2, top], 0.42 * scale, 0.24 * scale, n=9)

    # Two massive braided archway pillar roots framing the hollow entrance naturally
    for s in (-1, 1):
        rope('moss_bark', [
            (cx + s * 2.05 * scale, cy - 0.85 * scale, -0.06),
            (cx + s * 1.52 * scale, cy - 0.72 * scale, 1.65 * scale),
            (cx + s * 1.10 * scale, cy - 0.56 * scale, 3.25 * scale),
            (cx + s * 0.48 * scale, cy - 0.35 * scale, 4.35 * scale),
            (cx - s * 0.08 * scale, cy - 0.18 * scale, 4.95 * scale),
        ], 0.38 * scale, 0.26 * scale, n=10)
        # Secondary thin strangling vine hugging each arch pillar
        rope('root', [
            (cx + s * 1.72 * scale, cy - 1.08 * scale, -0.04),
            (cx + s * 1.38 * scale, cy - 0.90 * scale, 1.8 * scale),
            (cx + s * 0.78 * scale, cy - 0.76 * scale, 3.6 * scale),
            (cx + s * 0.20 * scale, cy - 0.62 * scale, 4.8 * scale),
        ], 0.11 * scale, 0.08 * scale, n=7)

    # Upper braided core trunks weaving smoothly into sprawling boughs
    for ox, oy, tx in [(-0.85, 0.18, -0.45), (0.85, 0.14, 0.48), (-0.18, 0.48, 0.08), (0.28, -0.08, 0.22)]:
        rope('moss_bark' if ox < 0 else 'bark', [
            (cx + ox * scale, cy + oy * scale, 3.2 * scale),
            (cx + (ox + tx * 0.45) * scale, cy + oy * 0.75 * scale, 5.6 * scale),
            (cx + (ox + tx * 1.15) * scale, cy + oy * 0.45 * scale, 8.2 * scale),
        ], 0.56 * scale, 0.30 * scale, n=9)

    boughs = [
        [(-0.7, 0.1, 5.2), (-2.6, -0.3, 6.4), (-4.9, -0.6, 5.8), (-7.0, -0.4, 4.8)],
        [(0.7, 0.1, 5.1), (2.7, -0.3, 6.5), (5.0, -0.5, 5.7), (7.1, -0.3, 4.6)],
        [(-0.2, 0.2, 5.8), (-1.4, -0.9, 7.6), (-3.2, -1.5, 7.8)],
        [(0.3, 0.2, 5.8), (1.8, -0.9, 7.8), (3.6, -1.3, 7.5)],
    ]
    for b in boughs:
        pts = [(cx + px * scale, cy + py * scale, pz * scale) for px, py, pz in b]
        rope('bark', pts, 0.36 * scale, 0.14 * scale, n=8)
        ex, ey, ez = pts[-1]
        crown_clump(ex, ey, ez + 0.55 * scale, 2.3 * scale, 1.6 * scale, 1.05 * scale, 'leaf_dk')
        if len(pts) > 2:
            mx, my, mz = pts[-2]
            crown_clump(mx, my, mz + 0.90 * scale, 2.5 * scale, 1.7 * scale, 1.2 * scale, 'leaf_hi' if ex > cx else 'leaf_dk')
    for ox, oz, rx, k in [(-2.0, 8.2, 2.9, 'leaf_dk'), (0.2, 9.0, 3.5, 'leaf_dk'), (2.4, 8.1, 2.8, 'leaf_hi')]:
        crown_clump(cx + ox * scale, cy - 0.3 * scale, oz * scale, rx * scale, 2.0 * scale, 1.5 * scale, k)

    # Graceful multi-segment curved aerial baging root curtains (with tiny leaf sprigs!)
    n_roots = 42 if close else 34
    for i in range(n_roots):
        rx = cx + uniform(-5.6 if not close else -3.8, 5.6 if not close else 3.8) * scale
        ry = cy + uniform(-1.8, 0.7) * scale
        # Keep dead center hollow window clearer in wide shot so 2D Encanto reads cleanly!
        if not close and abs(rx - cx) < 1.05 * scale and ry < cy:
            continue
        top_z = uniform(4.8, 7.4) * scale
        bot_z = uniform(-0.04, 1.8 if not close else 0.7) * scale
        amp = uniform(-0.26, 0.26) * scale
        ph = uniform(0, tau)
        rad = uniform(0.024, 0.062) * scale
        pts = []
        for s_i in range(7):
            u = s_i / 6.0
            pts.append((rx + sin(u * pi * 1.3 + ph) * amp, ry + sin(u * pi) * 0.06, top_z * (1 - u) + bot_z * u))
        rope('root', pts, rad, rad * 0.68, n=6)
        if R.random() < 0.55:
            lx, ly, lz = pts[4]
            for s in (-1, 1):
                mesh('leaf_hi' if R.random() < 0.4 else 'leaf_dk', [
                    (lx, ly, lz), (lx + s * 0.16, ly, lz - 0.08),
                    (lx + s * 0.24, ly, lz - 0.26), (lx + s * 0.06, ly, lz - 0.18),
                ], [(0, 1, 2, 3)])

    # Organic eerie cyan-mint mist glow softly illuminating the hollow interior (NO hard glowing box!)
    light('POINT', (cx, cy - 0.3, 1.25 * scale), (0.30, 0.94, 0.84), 85 if close else 115, 1.15, shadow=False)


def bg_baclayon_road():
    sky((0.72, 0.19), 0.056)
    light('SUN', (6, 18, 9), (0.42, 0.76, 1.0), 2.5, 5.0, (0, 6, 0))
    light('AREA', (-5, 5, 5), (0.24, 0.56, 0.80), 310, 6.5, (0, 8, 1), False)
    box('grass_ground', 0, 22, -0.09, 54, 48, 0.14)
    box('asphalt', 0, 22, -0.03, 5.4, 48, 0.08)
    box('dirt', -3.2, 22, -0.04, 1.4, 48, 0.08)
    box('dirt', 3.2, 22, -0.04, 1.4, 48, 0.08)
    for y in range(2, 34, 4):
        box('stripe', 0, y, 0.015, 0.13, 1.55, 0.01)
    # Dense lush tropical grasses hugging road shoulders
    tropical_grass(-5.8, -2.55, 2.2, 20.0, 950)
    tropical_grass(2.55, 5.8, 2.2, 20.0, 950)
    kawayan_fence(-3.75, 3.0, -0.04, 1.55, 12, 1.16)
    kawayan_fence(3.75, 4.2, 0.04, 1.60, 11, 1.14)
    # Mossy low coral-stone wall along far right curve
    for row in range(3):
        for i in range(6):
            box('coral_moss' if (row + i) % 2 else 'coral', 4.4, 15.8 + i * 1.42 + (row % 2) * 0.3, 0.22 + row * 0.34, 0.56, 1.38, 0.32)
    coconut_palm(-5.6, 8.8, 9.2, 1.9, -0.25)
    coconut_palm(-7.1, 16.5, 10.6, 2.2, 0.2)
    coconut_palm(5.5, 11.0, 8.9, -1.7, 0.35)
    coconut_palm(6.9, 19.2, 10.3, -1.9, -0.25)
    coconut_palm(-4.2, 26.5, 11.4, 1.4, 0.0)
    bahay_kubo(6.8, 17.6, 0.92, glow_win=True)
    giant_balete(-1.4, 28.5, 1.08, close=False)
    camera((0.35, 0.0, 1.62), (0.0, 18.0, 2.25), lens=26)


def bg_balete_wide():
    sky((0.76, 0.16), 0.056)
    light('SUN', (7, 16, 10), (0.42, 0.78, 1.0), 2.7, 5.0, (0, 10, 1))
    light('AREA', (-6, 4, 6), (0.20, 0.55, 0.76), 320, 6.5, (0, 11, 2.5), False)
    light('AREA', (4, 2, 4), (0.18, 0.48, 0.62), 190, 5.0, (0, 11, 1.8), False)
    box('grass_ground', 0, 20, -0.09, 54, 46, 0.14)
    box('asphalt', 0, 20, -0.03, 5.2, 46, 0.08)
    box('dirt', 0, 12.2, -0.02, 11.0, 6.0, 0.06)
    tropical_grass(-6.2, -2.5, 2.4, 16.0, 750)
    tropical_grass(2.5, 6.2, 2.4, 16.0, 750)
    kawayan_fence(-5.2, 3.8, -0.18, 1.4, 6, 1.12)
    kawayan_fence(5.2, 4.2, 0.18, 1.4, 6, 1.12)
    coconut_palm(-6.6, 15.0, 10.2, 1.6, 0.2)
    coconut_palm(6.6, 16.0, 9.8, -1.7, -0.2)
    giant_balete(0.0, 12.2, 1.12, close=False)
    camera((0.0, 0.2, 1.62), (0.0, 12.2, 3.3), lens=24)


def bg_balete_roots():
    sky((0.52, 0.16), 0.048)
    light('SUN', (3, 12, 8), (0.34, 0.78, 0.96), 2.2, 5.0, (0, 7, 1.5))
    light('AREA', (-4.2, 1.5, 4.5), (0.18, 0.62, 0.72), 260, 4.5, (0, 7.2, 1.8), False)
    box('dirt', 0, 12, -0.05, 36, 32, 0.1)
    box('grass_ground', -5.5, 9, -0.03, 8, 18, 0.08)
    box('grass_ground', 5.5, 9, -0.03, 8, 18, 0.08)
    tropical_grass(-5.5, -1.8, 2.4, 10.5, 600)
    tropical_grass(1.8, 5.5, 2.4, 10.5, 600)
    giant_balete(0.0, 7.8, 1.24, close=True)
    # Framing foreground curving baging vines
    for rx, ry, rad in [(-2.3, 4.0, 0.055), (-1.8, 4.4, 0.038), (2.2, 3.8, 0.052), (1.78, 4.5, 0.036)]:
        rope('root', [(rx, ry, 6.2), (rx + 0.16, ry, 3.8), (rx - 0.10, ry, 1.8), (rx + 0.04, ry, -0.05)], rad, rad * 0.78, n=7)
    camera((0.0, 0.2, 1.58), (0.0, 7.8, 2.25), lens=26)


def capiz_window(cx, y, cz, w=1.40, h=1.50):
    # Beveled hardwood frame + proud 4x4 glowing translucent capiz shell grid + ventanilla balusters!
    box('wood_dk', cx, y - 0.04, cz, w + 0.22, 0.12, h + 0.18)
    box('capiz', cx, y - 0.115, cz, w, 0.04, h)
    for i in range(-2, 3):
        box('wood_dk', cx + i * (w / 4.0), y - 0.145, cz, 0.045, 0.05, h + 0.04)
    for k in range(-2, 3):
        box('wood_dk', cx, y - 0.145, cz + k * (h / 4.0), w + 0.04, 0.05, 0.045)
    # Molded sill & header
    box('wood_mid', cx, y - 0.14, cz - h * 0.5 - 0.09, w + 0.30, 0.24, 0.10)
    box('wood_mid', cx, y - 0.12, cz + h * 0.5 + 0.08, w + 0.26, 0.20, 0.09)
    # Ventanilla carved wood balusters beneath sill
    vz = cz - h * 0.5 - 0.42
    box('cavity_deep', cx, y - 0.04, vz, w, 0.08, 0.50)
    for i in range(-3, 4):
        box('wood_mid', cx + i * (w / 7.0), y - 0.11, vz, 0.055, 0.08, 0.48)
    box('wood_mid', cx, y - 0.11, vz - 0.28, w + 0.16, 0.16, 0.08)
    light('POINT', (cx, y - 0.48, cz), (1.0, 0.52, 0.16), 48, 0.45, shadow=False)


def bg_coral_wall():
    sky((0.26, 0.18), 0.054)
    light('SUN', (-5, 16, 8), (0.36, 0.70, 1.0), 2.1, 5.0, (0, 8, 1))
    light('AREA', (2.6, 5.5, 4.8), (1.0, 0.56, 0.20), 280, 2.8, (0.2, 7.2, 0.4), False)
    box('grass_ground', 0, 18, -0.09, 44, 40, 0.14)
    box('asphalt', 0.4, 18, -0.03, 5.2, 40, 0.08)
    box('dirt', -2.4, 18, -0.04, 1.2, 40, 0.08)
    tropical_grass(-3.5, -1.9, 3.0, 15.0, 480)
    # Spanish-era mossy Bohol coral-stone ashlar wall corner + mortar backing + coping cap
    box('mortar', -2.85, 10.2, 1.08, 0.54, 13.0, 2.16)
    for row in range(6):
        z = 0.22 + row * 0.34
        for i in range(9):
            y = 4.2 + i * 1.44 + (row % 2) * 0.32
            box('coral_moss' if (row + i) % 3 == 0 else 'coral', -2.85, y, z, 0.64, 1.38, 0.31)
    box('coral_moss', -2.85, 10.2, 2.22, 0.82, 13.6, 0.18)
    # Wooden barangay utility pole + bracketed warm bulb lamp + smooth sagging overhead power wire
    stem('wood_dk', (2.95, 7.2, 0), (2.85, 7.2, 5.7), 0.14, 0.10, n=10)
    stem('iron', (2.85, 7.2, 4.90), (1.60, 7.2, 5.18), 0.045, 0.035, n=8)
    stem('iron', (1.60, 7.2, 5.18), (1.60, 7.2, 4.84), 0.025, 0.025, n=8)
    spindle('iron', (1.60, 7.2, 4.80), [(0, 0.24), (0.08, 0.14), (0.14, 0.05)], 14)
    spindle('bulb', (1.60, 7.2, 4.66), [(0, 0.10), (0.12, 0.15), (0.20, 0.05)], 12)
    wire_pts = []
    for wi in range(11):
        u = wi / 10.0
        wx = 2.85 * (1 - u) + (-6.5) * u
        wy = 7.2 * (1 - u) + 12.2 * u
        wz = 5.42 - 0.65 * sin(u * pi)
        wire_pts.append((wx, wy, wz))
    rope('iron', wire_pts, 0.014, 0.014, n=5)
    light('POINT', (1.60, 7.2, 4.50), (1.0, 0.56, 0.18), 235, 0.38, shadow=True)
    # Authentic Spanish-Boholano Bahay-na-Bato ancestral house!
    hx, hy = 3.6, 15.6
    # Ground floor: coursed ashlar coral stone + dark timber arched door
    box('mortar', hx, hy, 1.4, 6.2, 4.6, 2.8)
    for row in range(7):
        z = 0.22 + row * 0.38
        for col in range(6):
            bx = hx - 2.5 + col * 1.02 + (row % 2) * 0.25
            box('coral_moss' if (row + col) % 4 == 0 else 'coral', bx, hy - 2.28, z, 0.98, 0.20, 0.35)
    # Moulded timber belt cornice separating stone & upper hardwood floor
    box('wood_mid', hx, hy - 2.34, 2.84, 6.6, 0.30, 0.16)
    # Upper floor: dark vertical plank walls + carved capiz windows w/ ventanillas
    box('wood_dk', hx, hy, 4.25, 6.5, 4.9, 2.8)
    for i in range(18):
        px = hx - 3.1 + i * 0.36
        box('plank', px, hy - 2.46, 4.25, 0.32, 0.06, 2.75)
    for wx in (1.75, 3.6, 5.45):
        capiz_window(wx, hy - 2.46, 4.52, w=1.22, h=1.28)
    # Steep corrugated yero hip roof + eaves brackets + ridge cap
    box('wood_mid', hx, hy - 2.54, 5.56, 7.0, 0.26, 0.14)
    for bx in range(7):
        stem('wood_dk', (hx - 2.8 + bx * 0.93, hy - 2.45, 5.15), (hx - 2.8 + bx * 0.93, hy - 2.76, 5.58), 0.055, n=6)
    pts = [(hx - 3.65, hy - 2.95, 5.6), (hx + 3.65, hy - 2.95, 5.6),
           (hx + 3.65, hy + 2.95, 5.6), (hx - 3.65, hy + 2.95, 5.6),
           (hx - 1.0, hy, 7.75), (hx + 1.0, hy, 7.75)]
    mesh('yero', pts, [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)])
    coconut_palm(-5.2, 13.0, 9.8, 1.7, 0.0)
    coconut_palm(7.0, 11.2, 8.8, -1.5, 0.28)
    camera((0.4, 0.4, 1.6), (-0.35, 12.5, 2.3), lens=26)


def arch_ring(key, cx, y, cz, inner_r, width, depth, n=12):
    for i in range(n):
        a0 = pi * (i / n)
        a1 = pi * ((i + 1) / n)
        am = (a0 + a1) * 0.5
        r_mid = inner_r + width * 0.5
        vx = cx + cos(am) * r_mid
        vz = cz + sin(am) * r_mid
        stem(key, (vx - sin(am) * 0.2, y, vz + cos(am) * 0.2),
             (vx + sin(am) * 0.2, y, vz - cos(am) * 0.2), width * 0.52, width * 0.52, n=6)


def bg_baclayon_church_dawn():
    sky((0.52, 0.38), 0.070)
    light('SUN', (8, 22, 6), (1.0, 0.72, 0.42), 4.4, 6.0, (0, 12, 2))
    light('AREA', (-6, 3, 7), (0.48, 0.66, 0.96), 440, 7.0, (0, 16, 4), False)
    # Detailed coral-stone paved plaza slabs
    box('mortar', 0, 16, -0.07, 42, 36, 0.12)
    for row in range(-4, 10):
        for col in range(-6, 7):
            px = col * 1.45 + (row % 2) * 0.72
            py = 6.0 + row * 1.38
            box('paver', px, py, -0.01, 1.40, 1.33, 0.08)

    cy = 18.8
    fcx = -0.5
    # Authentic Spanish-colonial Baclayon coral-stone church facade (coursed ashlar blocks!)
    box('mortar', fcx, cy, 3.8, 9.6, 2.4, 7.6)
    for row in range(14):
        z = 0.28 + row * 0.54
        for col in range(10):
            bx = fcx - 4.35 + col * 0.96 + (row % 2) * 0.28
            box('coral_moss' if (row + col) % 7 == 0 else 'coral', bx, cy - 1.18, z, 0.92, 0.20, 0.50)
    # Moulded stone base plinth + mid-height cornice + upper entablature
    box('coral_trim', fcx, cy - 1.25, 0.46, 10.2, 0.46, 0.92)
    box('coral_trim', fcx, cy - 1.28, 4.35, 10.1, 0.34, 0.26)
    box('coral_trim', fcx, cy - 1.30, 7.55, 10.3, 0.44, 0.32)
    # Triangular pediment w/ scroll volute buttress wings & stone cross finial
    mesh('coral', [
        (fcx - 4.9, cy - 1.20, 7.65), (fcx + 4.9, cy - 1.20, 7.65), (fcx, cy - 1.20, 11.45),
        (fcx - 4.9, cy + 1.20, 7.65), (fcx + 4.9, cy + 1.20, 7.65), (fcx, cy + 1.20, 11.45),
    ], [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (2, 1, 4, 5)])
    for s in (-1, 1):
        # Classical scrolled pediment flank moldings
        stem('coral_trim', (fcx + s * 5.05, cy - 1.28, 7.65), (fcx, cy - 1.28, 11.55), 0.22, 0.22, n=6)
        spindle('coral_trim', (fcx + s * 4.5, cy - 1.26, 7.95), [(0, 0.34), (0.35, 0.26)], 10)
    box('coral_trim', fcx, cy - 1.20, 12.25, 0.24, 0.24, 1.5)
    box('coral_trim', fcx, cy - 1.20, 12.48, 0.92, 0.22, 0.22)
    # Twin classical vertical pilasters flanking portal & corners
    for px in (fcx - 4.4, fcx - 2.35, fcx + 2.35, fcx + 4.4):
        box('coral_trim', px, cy - 1.28, 4.0, 0.64, 0.30, 7.1)
        box('coral_trim', px, cy - 1.32, 7.35, 0.78, 0.38, 0.28)
    # Recessed semicircular arched timber main portal + warm candle light seam! (PROUD of ashlar cy-1.28!)
    box('cavity_deep', fcx, cy - 1.29, 1.85, 2.38, 0.14, 2.68)
    # Panelled double hardwood doors slightly parted with warm glow seam inside
    for s in (-1, 1):
        box('wood_dk', fcx + s * 0.62, cy - 1.36, 1.80, 1.08, 0.10, 2.55)
        for rz in (1.05, 1.82, 2.56):
            box('wood_mid', fcx + s * 0.62, cy - 1.41, rz, 0.78, 0.04, 0.50)
    box('capiz', fcx, cy - 1.37, 1.80, 0.16, 0.06, 2.52)
    # Stone horizontal transom beam separating double doors from semicircular arch fanlight
    box('coral_trim', fcx, cy - 1.39, 3.06, 2.40, 0.16, 0.18)
    arch_ring('coral_trim', fcx, cy - 1.38, 3.05, 1.08, 0.34, 0.34, n=14)
    # Semi-circular arched transom glow window (recessed behind doors at cy - 1.33!)
    spindle('capiz_dim', (fcx, cy - 1.33, 3.06), [(0, 1.05), (0.04, 1.05)], 16, rot=Euler((pi / 2, 0, 0)).to_matrix())
    light('POINT', (fcx, cy - 2.0, 1.9), (1.0, 0.65, 0.26), 125, 0.9, shadow=False)
    # Upper arched choir window w/ stone voussoir arch & delicate lattice mullions
    box('wood_dk', fcx, cy - 1.31, 5.75, 1.52, 0.12, 1.72)
    box('capiz', fcx, cy - 1.36, 5.75, 1.22, 0.05, 1.42)
    box('wood_dk', fcx, cy - 1.40, 5.75, 0.06, 0.05, 1.48)
    box('wood_dk', fcx, cy - 1.40, 5.75, 1.26, 0.05, 0.06)
    arch_ring('coral_trim', fcx, cy - 1.37, 6.45, 0.64, 0.24, 0.24, n=12)
    # Two flanked stone niches (proud of ashlar wall!)
    for nx in (fcx - 3.38, fcx + 3.38):
        box('coral_trim', nx, cy - 1.31, 5.65, 0.88, 0.14, 1.32)
        box('cavity_deep', nx, cy - 1.37, 5.62, 0.56, 0.08, 0.96)
    # Multi-tiered square Baclayon coral-stone bell tower (belfry) w/ bronze bell!
    tx = 6.2
    box('coral', tx, cy + 0.3, 4.6, 3.6, 3.4, 9.2)
    box('coral_trim', tx, cy + 0.3, 9.25, 3.92, 3.72, 0.42)
    box('coral', tx, cy + 0.3, 11.0, 3.05, 2.95, 3.2)
    box('cavity_deep', tx, cy - 1.21, 11.1, 1.22, 0.18, 1.62)
    arch_ring('coral_trim', tx, cy - 1.24, 11.82, 0.58, 0.20, 0.22, n=10)
    # Visible hanging bronze bell silhouette inside belfry arch
    spindle('bronze', (tx, cy - 1.25, 10.72), [(0, 0.42), (0.28, 0.27), (0.72, 0.20), (0.86, 0.08)], 12)
    mesh('tile_clay', [
        (tx - 1.82, cy - 1.48, 12.6), (tx + 1.82, cy - 1.48, 12.6),
        (tx + 1.82, cy + 2.08, 12.6), (tx - 1.82, cy + 2.08, 12.6),
        (tx, cy + 0.3, 14.65),
    ], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])
    # Ornate wrought-iron plaza lamps glowing warmly against dawn
    for lx in (-4.6, 4.0):
        stem('iron', (lx, 9.2, 0), (lx, 9.2, 3.15), 0.065, 0.045, n=8)
        spindle('iron', (lx, 9.2, 0.0), [(0, 0.22), (0.25, 0.14), (0.38, 0.07)], 10)
        spindle('plaza_lamp', (lx, 9.2, 3.22), [(0, 0.15), (0.20, 0.18), (0.34, 0.05)], 10)
        light('POINT', (lx, 9.2, 3.25), (1.0, 0.72, 0.34), 85, 0.42, shadow=False)
    coconut_palm(-7.2, 12.0, 9.8, 1.35, 0.0)
    coconut_palm(9.2, 11.0, 9.2, -1.6, 0.22)
    camera((0.0, 1.0, 1.65), (0.4, 18.0, 4.6), lens=24)


def finish(name):
    for key, (pts, faces) in batches.items():
        if not pts or not faces:
            continue
        data = bpy.data.meshes.new(key)
        data.from_pydata(pts, [], faces)
        data.materials.append(materials[key])
        if key in ('leaf_dk', 'leaf_hi', 'bark', 'moss_bark', 'root', 'palm_trunk', 'coconut', 'cavity_deep', 'bronze'):
            for poly in data.polygons:
                poly.use_smooth = True
        data.update()
        obj = bpy.data.objects.new(key, data)
        sc.collection.objects.link(obj)
        if key in ('coral', 'coral_trim', 'coral_moss', 'wood_dk', 'wood_mid', 'plank', 'paver', 'bamboo'):
            b = obj.modifiers.new('Worn edges', 'BEVEL')
            b.width = 0.012
            b.segments = 1
    sc.render.filepath = str(OUT / (name + '.jpg'))
    bpy.ops.render.render(write_still=True)
    print('Rendered', name, flush=True)


if __name__ == '__main__':
    for name in NAMES:
        if not ONLY or name in ONLY:
            build_scene(name)
            globals()[name]()
            finish(name)
