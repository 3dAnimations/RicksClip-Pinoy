"""Haunted Balete Tree of Baclayon — TRUE 3D Blender 4.1.1 Eevee Scene Studio.

Every story character (Jun-Jun, Encanto ng Baclayon, Dazed Victim) and object (Pinoy Tricycle,
flashlight, key + fresh balete leaf, Baclayon environments) is a real 3D stylized model inside
Blender Eevee with crisp cel/toon ink outlines, real contact shadows, and real light beams.

Usage:
  bash ../../../../tools/blender.sh -b --factory-startup -y -P blender/scene_3d.py -- --mode proof
  bash ../../../../tools/blender.sh -b --factory-startup -y -P blender/scene_3d.py -- --mode heroes
  bash ../../../../tools/blender.sh -b --factory-startup -y -P blender/scene_3d.py -- --mode storyboard
  Env: PCT=65 SAMPLES=24 ONLY=shot_03,shot_17
"""
from collections import defaultdict
from math import atan2, cos, pi, radians, sin
import os
from pathlib import Path
import random
import sys

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
TEX = ROOT / 'blender' / 'textures'
REVIEW = ROOT / 'review'
OUT_PROOF = REVIEW / '3d_proofs'
OUT_HERO = REVIEW / '3d_heroes'
OUT_SB = REVIEW / 'storyboard_3d'

R = random.Random()
TAU = 2 * pi
Z_AXIS = Vector((0, 0, 1))
sc = None
DAWN = False
mats = {}


def parse_args():
    argv = sys.argv
    if '--' in argv:
        argv = argv[argv.index('--') + 1:]
    else:
        argv = []
    mode = 'proof'
    for i, a in enumerate(argv):
        if a == '--mode' and i + 1 < len(argv):
            mode = argv[i + 1]
    return mode


# ---------------------------------------------------------------------------
# Scene & Materials
# ---------------------------------------------------------------------------
def reset_scene(seed=804217, dawn=False, pct=None, samples=None, res=(1080, 1920)):
    global sc, DAWN, mats
    bpy.ops.wm.read_factory_settings(use_empty=True)
    R.seed(seed)
    DAWN = dawn
    mats = {}
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = int(pct or os.environ.get('PCT', '65'))
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 94
    sc.eevee.taa_render_samples = int(samples or os.environ.get('SAMPLES', '24'))
    sc.eevee.use_gtao = True
    sc.eevee.gtao_distance = 1.6
    sc.eevee.use_bloom = True
    sc.eevee.bloom_threshold = 0.65
    sc.eevee.bloom_intensity = 0.12
    sc.eevee.bloom_radius = 6.0
    sc.eevee.use_soft_shadows = True
    sc.eevee.shadow_cube_size = '1024'
    sc.eevee.use_volumetric_lights = False
    sc.view_settings.view_transform = 'AgX'
    sc.world = bpy.data.worlds.new('World')
    build_materials()


def node(tree, kind, *links):
    n = tree.nodes.new('ShaderNode' + kind)
    for inp, src in links:
        tree.links.new(src, n.inputs[inp])
    return n


def mat_pbr(name, col_a, col_b=None, rough=0.65, metal=0.0, scale=8.0, emit=0.0,
            alpha=1.0, fog_max=0.0, bump_str=0.32):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    if alpha < 1.0:
        m.blend_method = 'BLEND'
    tree = m.node_tree
    bs = tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*col_a, 1)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    bs.inputs['Alpha'].default_value = alpha
    if emit > 0:
        bs.inputs['Emission Color'].default_value = (*col_a, 1)
        bs.inputs['Emission Strength'].default_value = emit
    if col_b is not None:
        tex = node(tree, 'TexNoise')
        tex.inputs['Scale'].default_value = scale
        tex.inputs['Detail'].default_value = 5.0
        tex.inputs['Roughness'].default_value = 0.66
        ramp = node(tree, 'ValToRGB', (0, tex.outputs['Fac']))
        ramp.color_ramp.elements[0].position = 0.22
        ramp.color_ramp.elements[0].color = (*col_a, 1)
        ramp.color_ramp.elements[1].position = 0.78
        ramp.color_ramp.elements[1].color = (*col_b, 1)
        tree.links.new(ramp.outputs[0], bs.inputs['Base Color'])
        if bump_str > 0:
            bump = node(tree, 'Bump', ('Height', tex.outputs[0]))
            bump.inputs['Strength'].default_value = bump_str
            bump.inputs['Distance'].default_value = 0.025
            tree.links.new(bump.outputs[0], bs.inputs['Normal'])
    if fog_max > 0 and emit == 0:
        depth = node(tree, 'CameraData')
        fog = node(tree, 'MapRange', ('Value', depth.outputs['View Z Depth']))
        fog.inputs['From Min'].default_value = 8.0
        fog.inputs['From Max'].default_value = 46.0
        fog.inputs['To Max'].default_value = fog_max
        mist = node(tree, 'Emission')
        mist.inputs[0].default_value = (0.86, 0.58, 0.36, 1) if DAWN else (0.048, 0.148, 0.195, 1)
        mix = node(tree, 'MixShader', (0, fog.outputs[0]), (1, bs.outputs[0]), (2, mist.outputs[0]))
        tree.links.new(mix.outputs[0], tree.nodes['Material Output'].inputs[0])
    mats[name] = m
    return m


def mat_image(name, png_name, emit=0.0, alpha_blend=True, rough=0.55, unlit=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    if alpha_blend:
        m.blend_method = 'BLEND'
        m.shadow_method = 'NONE'
    tree = m.node_tree
    img_node = tree.nodes.new('ShaderNodeTexImage')
    img_path = str(TEX / png_name)
    img_node.image = bpy.data.images.load(img_path, check_existing=True)
    img_node.extension = 'CLIP'
    out = tree.nodes['Material Output']
    if unlit:
        em = tree.nodes.new('ShaderNodeEmission')
        em.inputs['Strength'].default_value = max(1.0, emit)
        tree.links.new(img_node.outputs['Color'], em.inputs['Color'])
        if alpha_blend:
            tr = tree.nodes.new('ShaderNodeBsdfTransparent')
            mix = node(tree, 'MixShader', (0, img_node.outputs['Alpha']), (1, tr.outputs[0]), (2, em.outputs[0]))
            tree.links.new(mix.outputs[0], out.inputs[0])
        else:
            tree.links.new(em.outputs[0], out.inputs[0])
    else:
        bs = tree.nodes['Principled BSDF']
        bs.inputs['Roughness'].default_value = rough
        tree.links.new(img_node.outputs['Color'], bs.inputs['Base Color'])
        if alpha_blend:
            tree.links.new(img_node.outputs['Alpha'], bs.inputs['Alpha'])
        if emit > 0:
            bs.inputs['Emission Strength'].default_value = emit
            tree.links.new(img_node.outputs['Color'], bs.inputs['Emission Color'])
    mats[name] = m
    return m


def mat_ink():
    # Ricks Clips signature thick near-black brown brush outline (#2e211d)!
    m = bpy.data.materials.new('ink_outline')
    m.use_nodes = True
    m.use_backface_culling = True
    tree = m.node_tree
    out = tree.nodes['Material Output']
    em = tree.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (0.028, 0.015, 0.012, 1)
    em.inputs['Strength'].default_value = 1.0
    tree.links.new(em.outputs[0], out.inputs[0])
    mats['ink_outline'] = m
    return m


def mat_unlit(name, col):
    """Pure unlit Ricks-style flat color (e.g., pure crisp white round head unaffected by shadows!)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    out = tree.nodes['Material Output']
    tree.nodes.remove(tree.nodes['Principled BSDF'])
    em = tree.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*col, 1)
    em.inputs['Strength'].default_value = 0.96
    tree.links.new(em.outputs[0], out.inputs[0])
    mats[name] = m
    return m


def mat_toon(name, lit_col, shadow_col=None, cut=0.28, emit_floor=0.14):
    """Crisp 2-band Ricks Clips cel/toon shader responding to real Eevee lights & shadows."""
    if shadow_col is None:
        shadow_col = tuple(c * 0.56 for c in lit_col)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    out = tree.nodes['Material Output']
    bs = tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = (1.0, 1.0, 1.0, 1.0)
    bs.inputs['Roughness'].default_value = 0.95
    s2r = node(tree, 'ShaderToRGB', (0, bs.outputs['BSDF']))
    ramp = node(tree, 'ValToRGB', (0, s2r.outputs['Color']))
    ramp.color_ramp.interpolation = 'CONSTANT'
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*shadow_col, 1)
    ramp.color_ramp.elements[1].position = cut
    ramp.color_ramp.elements[1].color = (*lit_col, 1)
    em = node(tree, 'Emission', ('Color', ramp.outputs['Color']))
    em.inputs['Strength'].default_value = 1.0 + emit_floor
    tree.links.new(em.outputs[0], out.inputs[0])
    mats[name] = m
    return m


def build_materials():
    mat_ink()
    # Environment
    mat_pbr('asphalt', (0.022, 0.028, 0.036), (0.058, 0.068, 0.082), rough=0.42, scale=14.0, fog_max=0.68)
    mat_pbr('dirt', (0.042, 0.030, 0.020), (0.11, 0.08, 0.05), rough=0.86, scale=16.0, fog_max=0.65)
    mat_pbr('grass', (0.016, 0.040, 0.020), (0.048, 0.105, 0.046), rough=0.82, scale=16.0, fog_max=0.70)
    mat_pbr('stripe', (0.42, 0.32, 0.08), (0.62, 0.48, 0.12), rough=0.55, scale=8.0, fog_max=0.50)
    mat_pbr('bark', (0.020, 0.019, 0.017), (0.072, 0.060, 0.044), rough=0.88, scale=10.0, fog_max=0.55)
    mat_pbr('moss_bark', (0.018, 0.038, 0.028), (0.058, 0.108, 0.078), rough=0.84, scale=12.0, fog_max=0.55)
    mat_pbr('root', (0.024, 0.030, 0.026), (0.075, 0.078, 0.062), rough=0.78, scale=12.0, fog_max=0.55)
    mat_pbr('hollow_dark', (0.004, 0.008, 0.009), rough=0.95, bump_str=0.0)
    mat_pbr('palm_trunk', (0.036, 0.028, 0.020), (0.105, 0.082, 0.058), rough=0.84, scale=15.0, fog_max=0.62)
    mat_pbr('leaf_dk', (0.012, 0.036, 0.020), (0.036, 0.082, 0.044), rough=0.62, scale=10.0, fog_max=0.62)
    mat_pbr('leaf_hi', (0.024, 0.068, 0.040), (0.075, 0.155, 0.084), rough=0.54, scale=8.0, fog_max=0.58)
    mat_pbr('bamboo', (0.085, 0.078, 0.034), (0.205, 0.180, 0.086), rough=0.54, scale=10.0, fog_max=0.58)
    mat_pbr('coral', (0.12, 0.105, 0.085) if not DAWN else (0.34, 0.29, 0.23),
            (0.26, 0.23, 0.18) if not DAWN else (0.62, 0.54, 0.42), rough=0.88, scale=16.0, fog_max=0.38)
    mat_pbr('coral_moss', (0.058, 0.082, 0.054) if not DAWN else (0.20, 0.22, 0.15),
            (0.16, 0.17, 0.12) if not DAWN else (0.42, 0.40, 0.29), rough=0.90, scale=14.0, fog_max=0.38)
    mat_pbr('paver', (0.22, 0.19, 0.16), (0.42, 0.36, 0.28), rough=0.72, scale=14.0, fog_max=0.30)
    mat_pbr('nipa', (0.078, 0.052, 0.026), (0.18, 0.125, 0.058), rough=0.92, scale=20.0, fog_max=0.58)
    mat_pbr('wood', (0.048, 0.030, 0.018), (0.135, 0.086, 0.048), rough=0.72, scale=10.0, fog_max=0.35)
    mat_pbr('church_door', (0.065, 0.034, 0.018), (0.145, 0.076, 0.036), rough=0.62, scale=12.0)
    mat_pbr('yero', (0.18, 0.21, 0.24), (0.34, 0.36, 0.38), rough=0.38, metal=0.65, scale=14.0)
    mat_pbr('chrome', (0.76, 0.80, 0.84), rough=0.22, metal=0.92, bump_str=0.0)
    mat_pbr('iron', (0.08, 0.09, 0.10), rough=0.38, metal=0.78, bump_str=0.0)
    mat_pbr('rubber', (0.035, 0.038, 0.042), rough=0.86, bump_str=0.0)
    mat_pbr('glass', (0.65, 0.86, 0.94), rough=0.06, alpha=0.11, bump_str=0.0)
    mat_pbr('bulb', (1.0, 0.68, 0.26), emit=14.0)
    mat_pbr('headlight', (1.0, 0.90, 0.64), emit=20.0)
    mat_pbr('taillight', (0.95, 0.12, 0.10), emit=6.0)
    mat_pbr('encanto_mist', (0.20, 0.86, 0.76), rough=0.95, emit=0.42, alpha=0.18, bump_str=0.0)
    mat_pbr('torch_lens', (1.0, 0.96, 0.78), emit=18.0)
    mat_pbr('brass', (0.82, 0.60, 0.18), rough=0.28, metal=0.85, bump_str=0.0)
    mat_pbr('steel_key', (0.74, 0.80, 0.86), rough=0.25, metal=0.90, bump_str=0.0)
    mat_pbr('fresh_leaf', (0.08, 0.42, 0.18), (0.20, 0.64, 0.30), rough=0.36, scale=10.0, emit=0.08)
    mat_pbr('dew', (0.86, 1.0, 0.96), rough=0.05, emit=1.6)
    # Tricycle paints (crisp Ricks toon-cel colors!)
    mat_toon('trike_blue', (0.14, 0.42, 0.72), (0.05, 0.16, 0.30), cut=0.22, emit_floor=0.05)
    mat_toon('trike_yellow', (0.94, 0.66, 0.10), (0.48, 0.30, 0.04), cut=0.20, emit_floor=0.08)
    mat_toon('trike_seat', (0.16, 0.11, 0.09), (0.07, 0.05, 0.04), cut=0.24, emit_floor=0.0)
    mat_toon('trike_dark', (0.09, 0.10, 0.13), (0.03, 0.04, 0.06), cut=0.24, emit_floor=0.0)
    # Jun-Jun — PURE RICKS CLIPS STYLE: unlit crisp white round head + cel-shaded clothes + chunky brown-tan limbs!
    mat_unlit('jj_head', (0.96, 0.94, 0.91))
    mat_toon('jj_hair', (0.11, 0.072, 0.058), (0.045, 0.028, 0.022), cut=0.26, emit_floor=0.06)
    mat_toon('jj_shirt', (0.92, 0.60, 0.12), (0.54, 0.32, 0.05), cut=0.22, emit_floor=0.14)
    mat_toon('jj_sleeve', (0.16, 0.27, 0.40), (0.07, 0.13, 0.22), cut=0.24, emit_floor=0.10)
    mat_toon('jj_shorts', (0.14, 0.20, 0.26), (0.06, 0.09, 0.13), cut=0.24, emit_floor=0.08)
    mat_toon('jj_skin', (0.80, 0.52, 0.34), (0.48, 0.29, 0.18), cut=0.22, emit_floor=0.16)
    mat_unlit('jj_bimpo', (0.94, 0.92, 0.88))
    mat_toon('jj_bimpo_red', (0.82, 0.16, 0.16), (0.45, 0.08, 0.08), cut=0.24, emit_floor=0.08)
    mat_unlit('jj_tsinelas_sole', (0.88, 0.93, 0.96))
    mat_toon('jj_tsinelas_strap', (0.12, 0.48, 0.86), (0.06, 0.24, 0.46), cut=0.24, emit_floor=0.08)
    # Encanto stylized 3D toon materials
    mat_toon('en_bark', (0.08, 0.14, 0.15), (0.025, 0.045, 0.052), cut=0.22, emit_floor=0.08)
    mat_toon('en_shroud', (0.06, 0.12, 0.115), (0.018, 0.036, 0.040), cut=0.22, emit_floor=0.06)
    mat_toon('en_sash', (0.12, 0.44, 0.30), (0.045, 0.18, 0.12), cut=0.22, emit_floor=0.10)
    mat_unlit('en_claw', (0.80, 0.92, 0.88))
    mat_pbr('en_glow', (0.28, 0.98, 0.86), emit=4.5)
    mat_toon('victim_coat', (0.10, 0.12, 0.16), (0.035, 0.042, 0.062), cut=0.24, emit_floor=0.05)
    mat_unlit('victim_head', (0.82, 0.86, 0.88))
    # Image decals
    for expr in ('neutral', 'focus', 'nervous', 'shock', 'relief', 'dazed'):
        mat_image(f'face_{expr}', f'face_{expr}.png', emit=1.0, alpha_blend=True, unlit=True)
    mat_image('en_mask_idle', 'encanto_mask_idle.png', emit=0.35, alpha_blend=False, rough=0.45)
    mat_image('en_mask_glow', 'encanto_mask_glow.png', emit=0.65, alpha_blend=False, rough=0.45)
    mat_image('sidecar_decal', 'sidecar_decal.png', emit=0.14, alpha_blend=False, rough=0.40)
    mat_image('capiz_grid', 'capiz_grid.png', emit=2.6, alpha_blend=False, rough=0.35)
    mat_image('road_sign', 'road_sign.png', emit=0.16, alpha_blend=False, rough=0.55)


# ---------------------------------------------------------------------------
# Geometry Helpers (with optional cartoon Solidify ink outline!)
# ---------------------------------------------------------------------------
def add_obj(name, mesh, mat_name, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), ink=0.0):
    obj = bpy.data.objects.new(name, mesh)
    sc.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    if isinstance(mat_name, str):
        obj.data.materials.append(mats[mat_name])
    if parent:
        obj.parent = parent
    if ink > 0:
        obj.data.materials.append(mats['ink_outline'])
        sol = obj.modifiers.new('Ink', 'SOLIDIFY')
        sol.thickness = ink
        sol.offset = 1.0
        sol.use_flip_normals = True
        sol.material_offset = 1
        sol.use_rim = False
    return obj


def make_empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    sc.collection.objects.link(e)
    e.location = loc
    e.rotation_euler = rot
    if parent:
        e.parent = parent
    return e


def make_box(name, size, mat_name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, bevel=0.0, ink=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((size[0], size[1], size[2], 1.0)))
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=2, affect='EDGES', clamp_overlap=True)
    m = bpy.data.meshes.new(name)
    bm.to_mesh(m)
    bm.free()
    for p in m.polygons:
        p.use_smooth = bevel > 0
    return add_obj(name, m, mat_name, parent, loc, rot, ink=ink)


def make_sphere(name, r, scale_xyz, mat_name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, seg=24, ink=0.0):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(12, seg // 2), radius=r)
    bmesh.ops.scale(bm, vec=scale_xyz, verts=bm.verts)
    m = bpy.data.meshes.new(name)
    bm.to_mesh(m)
    bm.free()
    for p in m.polygons:
        p.use_smooth = True
    return add_obj(name, m, mat_name, parent, loc, rot, ink=ink)


def make_cyl_between(name, a, b, ra, rb=None, mat_name='iron', parent=None, seg=14, caps=True, ink=0.0):
    va, vb = Vector(a), Vector(b)
    v = vb - va
    length = v.length
    if length < 1e-4:
        return None
    rb = ra if rb is None else rb
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=ra, radius2=rb, depth=length)
    m = bpy.data.meshes.new(name)
    bm.to_mesh(m)
    bm.free()
    for p in m.polygons:
        p.use_smooth = True
    mid = (va + vb) * 0.5
    q = Z_AXIS.rotation_difference(v.normalized())
    return add_obj(name, m, mat_name, parent, mid, q.to_euler(), ink=ink)


def make_torus(name, R_maj, r_min, mat_name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, seg_maj=28, seg_min=14, ink=0.0):
    bm = bmesh.new()
    rings = []
    for i in range(seg_maj):
        a = TAU * i / seg_maj
        ca, sa = cos(a), sin(a)
        ring = []
        for j in range(seg_min):
            b = TAU * j / seg_min
            rr = R_maj + r_min * cos(b)
            ring.append(bm.verts.new((rr * ca, rr * sa, r_min * sin(b))))
        rings.append(ring)
    for i in range(seg_maj):
        r0, r1 = rings[i], rings[(i + 1) % seg_maj]
        for j in range(seg_min):
            bm.faces.new((r0[j], r1[j], r1[(j + 1) % seg_min], r0[(j + 1) % seg_min]))
    m = bpy.data.meshes.new(name)
    bm.to_mesh(m)
    bm.free()
    for p in m.polygons:
        p.use_smooth = True
    return add_obj(name, m, mat_name, parent, loc, rot, ink=ink)


def make_tube(name, pts, r0, r1=None, mat_name='root', parent=None, seg=8, ink=0.0):
    r1 = r0 if r1 is None else r1
    bm = bmesh.new()
    n = len(pts)
    rings = []
    for i, p in enumerate(pts):
        vp = Vector(p)
        prev = Vector(pts[max(0, i - 1)])
        nxt = Vector(pts[min(n - 1, i + 1)])
        tan = (nxt - prev).normalized()
        if tan.length < 1e-4:
            tan = Z_AXIS
        q = Z_AXIS.rotation_difference(tan)
        u = i / max(1, n - 1)
        rr = r0 + (r1 - r0) * u
        ring = []
        for j in range(seg):
            a = TAU * j / seg
            ring.append(bm.verts.new(vp + q @ Vector((rr * cos(a), rr * sin(a), 0))))
        rings.append(ring)
    for i in range(n - 1):
        a, b = rings[i], rings[i + 1]
        for j in range(seg):
            bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    m = bpy.data.meshes.new(name)
    bm.to_mesh(m)
    bm.free()
    for p in m.polygons:
        p.use_smooth = True
    return add_obj(name, m, mat_name, parent, ink=ink)


def make_decal_quad(name, w, h, mat_name, loc, rot, parent=None):
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    v0 = bm.verts.new((-w * 0.5, 0, -h * 0.5))
    v1 = bm.verts.new((w * 0.5, 0, -h * 0.5))
    v2 = bm.verts.new((w * 0.5, 0, h * 0.5))
    v3 = bm.verts.new((-w * 0.5, 0, h * 0.5))
    f = bm.faces.new((v0, v1, v2, v3))
    for loop, coord in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop[uv].uv = coord
    m = bpy.data.meshes.new(name)
    bm.to_mesh(m)
    bm.free()
    return add_obj(name, m, mat_name, parent, loc, rot)


def make_curved_face_decal(name, radius, scale_xyz, mat_name, parent, theta_span=1.18, z_span=0.88):
    """Wraps a transparent PNG decal smoothly over the +Y front hemisphere of the head sphere."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('UVMap')
    nx, nz = 12, 10
    verts = []
    for iz in range(nz + 1):
        vz = iz / nz
        phi = (vz - 0.5) * z_span * (pi * 0.5)  # -angle..+angle
        row = []
        for ix in range(nx + 1):
            ux = ix / nx
            th = (ux - 0.5) * theta_span
            # Center points toward +Y
            x = -sin(th) * cos(phi) * radius * scale_xyz[0]
            y = cos(th) * cos(phi) * radius * scale_xyz[1]
            z = sin(phi) * radius * scale_xyz[2]
            row.append(bm.verts.new((x, y, z)))
        verts.append(row)
    for iz in range(nz):
        for ix in range(nx):
            f = bm.faces.new((verts[iz][ix], verts[iz][ix + 1], verts[iz + 1][ix + 1], verts[iz + 1][ix]))
            coords = [
                (1 - ix / nx, iz / nz),
                (1 - (ix + 1) / nx, iz / nz),
                (1 - (ix + 1) / nx, (iz + 1) / nz),
                (1 - ix / nx, (iz + 1) / nz),
            ]
            for loop, c in zip(f.loops, coords):
                loop[uv].uv = c
    m = bpy.data.meshes.new(name)
    bm.to_mesh(m)
    bm.free()
    for p in m.polygons:
        p.use_smooth = True
    return add_obj(name, m, mat_name, parent)


def add_light(kind, loc, col, energy, size=0.6, target=None, shadow=True, spot_deg=48, spot_blend=0.45):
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
    elif kind == 'SPOT':
        data.spot_size = radians(spot_deg)
        data.spot_blend = spot_blend
        data.shadow_soft_size = size
    else:
        data.shadow_soft_size = size
    if target is not None:
        obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return obj


def set_camera(loc, target, lens=28, tilt=0):
    data = bpy.data.cameras.new('Camera')
    obj = bpy.data.objects.new('Camera', data)
    sc.collection.objects.link(obj)
    obj.location = loc
    q = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y')
    obj.rotation_euler = (q @ Euler((0, 0, radians(tilt))).to_quaternion()).to_euler()
    data.lens = lens
    sc.camera = obj
    return obj


def build_sky(moon_xy=(0.74, 0.20), radius=0.052):
    tree = sc.world
    tree.use_nodes = True
    t = tree.node_tree
    bg = t.nodes['Background']
    bg.inputs[0].default_value = (0.34, 0.22, 0.14, 1) if DAWN else (0.028, 0.072, 0.118, 1)
    skybg = node(t, 'Background')
    skybg.inputs[1].default_value = 1.0
    tc = node(t, 'TexCoord')
    uv = tc.outputs['Window']
    y = node(t, 'SeparateXYZ', (0, uv)).outputs['Y']
    ramp = node(t, 'ValToRGB', (0, y))
    stops = (
        [(0.34, (1.58, 0.65, 0.26)), (0.48, (1.38, 0.80, 0.36)), (0.64, (0.60, 0.44, 0.42)), (0.86, (0.14, 0.20, 0.36)), (1.0, (0.07, 0.12, 0.26))]
        if DAWN else
        [(0.34, (0.13, 0.36, 0.46)), (0.50, (0.055, 0.18, 0.30)), (0.70, (0.016, 0.062, 0.13)), (0.90, (0.005, 0.019, 0.056)), (1.0, (0.003, 0.010, 0.030))]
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
    for i, (lev, val) in enumerate([(0, 6.2), (radius * 0.92, 5.0), (radius * 1.2, 1.0), (radius * 2.2, 0.28), (radius * 4.5, 0.05), (radius * 6.5, 0.0)]):
        el = lunar.color_ramp.elements.new(lev) if i else lunar.color_ramp.elements[0]
        el.position = lev
        el.color = (val, 0.72 * val, 0.36 * val, 1) if DAWN else (0.62 * val, 0.92 * val, val, 1)

    clouds = node(t, 'TexNoise', ('Vector', scaled(2.1, 8.2)))
    clouds.inputs['Scale'].default_value = 3.2
    clouds.inputs['Detail'].default_value = 7.0
    veil = node(t, 'ValToRGB', (0, clouds.outputs[0]))
    for el, lev, c in zip(veil.color_ramp.elements, (0.28, 0.72), (0.26 if DAWN else 0.18, 1.0)):
        el.position = lev
        el.color = (c, c, c, 1)

    color = blend(ramp.outputs[0], lunar.outputs[0], 'ADD', 1.0)
    t.links.new(blend(color, veil.outputs[0], 'MULTIPLY', 0.72 if DAWN else 0.80), skybg.inputs['Color'])
    ray = node(t, 'LightPath')
    mix = node(t, 'MixShader', (0, ray.outputs['Is Camera Ray']), (1, bg.outputs[0]), (2, skybg.outputs[0]))
    t.links.new(mix.outputs[0], t.nodes['World Output'].inputs['Surface'])


# ---------------------------------------------------------------------------
# TRUE 3D PINOY TRICYCLE (motorcycle + attached sidecar, facing +Y, z=0 ground)
# ---------------------------------------------------------------------------
def build_wheel(name, loc, radius, width, parent):
    w = make_empty(name, loc, parent=parent)
    make_torus(name + '_tire', radius - width * 0.45, width * 0.46, 'rubber', (0, 0, 0), (0, pi / 2, 0), w, 28, 12, ink=0.006)
    make_cyl_between(name + '_rim', (-width * 0.22, 0, 0), (width * 0.22, 0, 0), radius * 0.56, radius * 0.56, 'chrome', w, 18)
    make_cyl_between(name + '_hub', (-width * 0.36, 0, 0), (width * 0.36, 0, 0), radius * 0.18, radius * 0.18, 'iron', w, 12)
    return w


def build_tricycle_3d(loc=(0, 0, 0), rot_z=0.0, headlight=1.0, key_present=True):
    root = make_empty('Tricycle', loc, (0, 0, rot_z))
    # 3 real wheels flush on z = 0.0!
    build_wheel('wheel_rear', (0.0, -0.68, 0.30), 0.30, 0.10, root)
    build_wheel('wheel_front', (0.0, 0.68, 0.30), 0.30, 0.10, root)
    build_wheel('wheel_sidecar', (1.30, -0.24, 0.28), 0.28, 0.09, root)

    # Motorcycle chassis, engine, rear fender & exhaust
    make_box('moto_engine', (0.20, 0.44, 0.26), 'iron', (0.0, 0.08, 0.39), parent=root, bevel=0.03, ink=0.006)
    make_cyl_between('moto_exhaust', (0.14, 0.08, 0.24), (0.16, -0.82, 0.26), 0.032, 0.042, 'chrome', root, 12)
    make_box('moto_fender_r', (0.14, 0.52, 0.06), 'trike_blue', (0.0, -0.66, 0.62), (radians(-14), 0, 0), root, bevel=0.015, ink=0.006)
    make_box('moto_fender_f', (0.13, 0.44, 0.05), 'trike_blue', (0.0, 0.68, 0.61), (radians(18), 0, 0), root, bevel=0.015, ink=0.006)

    # Fuel tank & saddle seat (top of seat = z 0.69 exact!)
    make_sphere('moto_tank', 0.16, (0.85, 1.55, 0.72), 'trike_blue', (0.0, 0.22, 0.68), parent=root, ink=0.007)
    make_box('moto_seat', (0.22, 0.56, 0.11), 'trike_seat', (0.0, -0.24, 0.635), parent=root, bevel=0.04, ink=0.007)

    # Footpegs (exact contact points for Jun-Jun's tsinelas in ride pose!)
    make_cyl_between('peg_L', (-0.11, -0.02, 0.27), (-0.30, -0.02, 0.27), 0.022, 0.022, 'rubber', root, 10)
    make_cyl_between('peg_R', (0.11, -0.02, 0.27), (0.30, -0.02, 0.27), 0.022, 0.022, 'rubber', root, 10)

    # Front telescoping forks + triple clamp
    for sx in (-0.09, 0.09):
        make_cyl_between(f'fork_{sx}', (sx, 0.68, 0.30), (sx, 0.44, 0.90), 0.024, 0.026, 'chrome', root, 10)
    make_box('triple_clamp', (0.24, 0.10, 0.06), 'iron', (0.0, 0.44, 0.90), parent=root, bevel=0.01)

    # Handlebars + rubber grips exact at (±0.34, 0.34, 0.99)!
    make_tube('handlebar', [(-0.34, 0.34, 0.99), (-0.20, 0.42, 0.99), (0.0, 0.44, 0.92), (0.20, 0.42, 0.99), (0.34, 0.34, 0.99)], 0.016, 0.016, 'chrome', root, 10)
    make_cyl_between('grip_L', (-0.24, 0.40, 0.99), (-0.36, 0.33, 0.99), 0.024, 0.024, 'rubber', root, 10)
    make_cyl_between('grip_R', (0.24, 0.40, 0.99), (0.36, 0.33, 0.99), 0.024, 0.024, 'rubber', root, 10)
    # Side mirrors
    for s in (-1, 1):
        make_cyl_between(f'mirror_s_{s}', (s * 0.26, 0.38, 1.00), (s * 0.31, 0.39, 1.18), 0.008, 0.008, 'chrome', root, 8)
        make_box(f'mirror_{s}', (0.09, 0.025, 0.055), 'iron', (s * 0.32, 0.39, 1.19), parent=root, bevel=0.01)
    # Ignition switch + brass key
    make_cyl_between('ign', (0.0, 0.44, 0.94), (0.0, 0.41, 0.98), 0.026, 0.026, 'iron', root, 12)
    if key_present:
        make_box('ign_key', (0.008, 0.04, 0.025), 'brass', (0.0, 0.39, 1.01), parent=root)

    # Round chrome headlight + glowing lens + real Eevee SPOT beam!
    make_cyl_between('hl_body', (0.0, 0.48, 0.85), (0.0, 0.62, 0.85), 0.082, 0.105, 'chrome', root, 18, ink=0.006)
    hl_mat = 'headlight' if headlight > 0.05 else 'glass'
    make_cyl_between('hl_lens', (0.0, 0.615, 0.85), (0.0, 0.635, 0.85), 0.096, 0.092, hl_mat, root, 18)
    # Rear red taillight
    make_box('taillight', (0.09, 0.04, 0.06), 'taillight' if headlight > 0.05 else 'iron', (0.0, -0.92, 0.60), parent=root, bevel=0.01)

    if headlight > 0.05:
        local_l = Vector((0.0, 0.72, 0.85))
        local_t = Vector((0.0, 10.5, 0.15))
        rot_m = Euler((0, 0, rot_z)).to_matrix()
        w_loc = Vector(loc) + rot_m @ local_l
        w_tgt = Vector(loc) + rot_m @ local_t
        add_light('SPOT', w_loc, (1.0, 0.86, 0.56), 950 * headlight, 0.25, w_tgt, True, spot_deg=44, spot_blend=0.55)
        add_light('POINT', w_loc, (1.0, 0.84, 0.48), 55 * headlight, 0.22, shadow=False)

    # Steel connector struts welded from motorcycle frame to sidecar!
    for sy, sz in [(-0.34, 0.36), (0.28, 0.36), (-0.34, 0.58), (0.22, 0.58)]:
        make_cyl_between(f'strut_{sy}_{sz}', (0.09, sy, sz), (0.45, sy, sz), 0.022, 0.022, 'iron', root, 10)

    # Attached Bohol Sidecar Cab (+X side)
    make_box('sc_floor', (0.84, 1.18, 0.06), 'iron', (0.84, -0.02, 0.28), parent=root, bevel=0.015, ink=0.006)
    # Lower sidecar shell
    make_box('sc_body', (0.82, 1.16, 0.56), 'trike_blue', (0.84, -0.02, 0.57), parent=root, bevel=0.04, ink=0.009)
    # Yellow stripe accent around front/back
    make_box('sc_stripe_f', (0.835, 1.175, 0.13), 'trike_yellow', (0.84, -0.02, 0.58), parent=root, bevel=0.01)
    # Painted "BACLAYON · 047" right outer panel decal
    make_decal_quad('sc_decal_R', 1.06, 0.50, 'sidecar_decal', (1.258, -0.02, 0.57), (0, 0, pi / 2), root)
    # Interior bench cushion + backrest
    make_box('sc_interior', (0.70, 0.62, 0.10), 'trike_seat', (0.84, -0.26, 0.87), parent=root, bevel=0.02)
    make_box('sc_backrest', (0.72, 0.10, 0.42), 'trike_seat', (0.84, -0.52, 1.06), parent=root, bevel=0.02)
    # Slanted glass windshield frame
    make_box('sc_windshield', (0.78, 0.03, 0.52), 'glass', (0.84, 0.44, 1.12), (radians(-16), 0, 0), root)
    # 4 chrome tubular roof canopy posts
    for px, py in [(0.46, -0.52), (1.20, -0.52), (0.46, 0.36), (1.20, 0.36)]:
        make_cyl_between(f'sc_post_{px}_{py}', (px, py, 0.82), (px, py, 1.48), 0.020, 0.020, 'chrome', root, 10)
    # Arched galvanized yero sidecar roof (clear of Jun-Jun's head!)
    make_box('sc_roof', (0.94, 1.24, 0.06), 'yero', (0.84, -0.06, 1.50), parent=root, bevel=0.025, ink=0.008)
    make_box('sc_roof_trim', (0.96, 1.26, 0.035), 'trike_yellow', (0.84, -0.06, 1.465), parent=root, bevel=0.01)

    return root


# ---------------------------------------------------------------------------
# TRUE 3D JUN-JUN (Ricks-style cartoon model — physically rides tricycle!)
# ---------------------------------------------------------------------------
def build_limb(name, p0, p1, p2, r_top, r_mid, r_end, mat_top, mat_bot, parent, ink=0.006, cuff_mat=None):
    make_cyl_between(name + '_a', p0, p1, r_top, r_mid, mat_top, parent, 14, ink=ink)
    make_sphere(name + '_j', r_mid * 1.06, (1, 1, 1), mat_bot, p1, parent=parent, seg=12)
    if cuff_mat:
        va, vb = Vector(p0), Vector(p1)
        d = (vb - va).normalized()
        q = Z_AXIS.rotation_difference(d)
        make_torus(name + '_cuff', r_mid * 1.02, r_mid * 0.22, cuff_mat, vb - d * 0.015, q.to_euler(), parent, 16, 8)
    make_cyl_between(name + '_b', p1, p2, r_mid, r_end, mat_bot, parent, 14, ink=ink)


def build_tsinelas(name, loc, rot, parent):
    foot = make_empty(name, loc, rot, parent)
    make_box(name + '_sole', (0.095, 0.21, 0.022), 'jj_tsinelas_sole', (0, 0.03, 0.0), parent=foot, bevel=0.01, ink=0.004)
    make_cyl_between(name + '_stL', (0, 0.10, 0.012), (-0.042, 0.01, 0.018), 0.009, 0.009, 'jj_tsinelas_strap', foot, 8)
    make_cyl_between(name + '_stR', (0, 0.10, 0.012), (0.042, 0.01, 0.018), 0.009, 0.009, 'jj_tsinelas_strap', foot, 8)
    return foot


def build_junjun_3d(loc=(0, 0, 0), rot_z=0.0, pose='ride', expr='nervous',
                    parent=None, torch_on=False, world_torch_target=None, barefoot=False):
    """Build stylized 3D Jun-Jun. When pose='ride', parent to Tricycle root at (0,0,0) — he sits
    directly on the saddle with hands physically on grips (±0.34, 0.34, 0.99) and feet on footpegs!"""
    root = make_empty('JunJun', loc, (0, 0, rot_z), parent)

    if pose == 'ride':
        pelvis = Vector((0.0, -0.22, 0.75))
        torso_pitch = radians(-15)  # lean forward toward +Y handlebars!
        head_pos = Vector((0.0, -0.02, 1.38))
        head_rot = (radians(4), 0, radians(6))
        sh_L = Vector((-0.18, -0.10, 1.13))
        sh_R = Vector((0.18, -0.10, 1.13))
        el_L = Vector((-0.29, 0.12, 1.04))
        el_R = Vector((0.29, 0.12, 1.04))
        hd_L = Vector((-0.34, 0.34, 0.99))  # EXACT left handlebar grip!
        hd_R = Vector((0.34, 0.34, 0.99))   # EXACT right handlebar grip!
        hp_L = Vector((-0.12, -0.18, 0.74))
        hp_R = Vector((0.12, -0.18, 0.74))
        kn_L = Vector((-0.22, 0.18, 0.62))
        kn_R = Vector((0.22, 0.18, 0.62))
        an_L = Vector((-0.24, -0.02, 0.31))  # EXACT left footpeg!
        an_R = Vector((0.24, -0.02, 0.31))   # EXACT right footpeg!
        foot_rot = (radians(-10), 0, 0)
    elif pose == 'tabi':
        pelvis = Vector((0, 0, 0.76))
        torso_pitch = radians(-20)
        head_pos = Vector((0, 0.16, 1.38))
        head_rot = (radians(-8), 0, 0)
        sh_L, sh_R = Vector((-0.18, 0.08, 1.14)), Vector((0.18, 0.08, 1.14))
        el_L, el_R = Vector((-0.24, 0.24, 0.96)), Vector((0.24, 0.24, 0.96))
        hd_L, hd_R = Vector((-0.05, 0.36, 1.06)), Vector((0.05, 0.36, 1.06))
        hp_L, hp_R = Vector((-0.11, 0, 0.72)), Vector((0.11, 0, 0.72))
        kn_L, kn_R = Vector((-0.12, 0.14, 0.40)), Vector((0.12, 0.14, 0.40))
        an_L, an_R = Vector((-0.12, 0.0, 0.04)), Vector((0.12, 0.0, 0.04))
        foot_rot = (0, 0, 0)
    elif pose == 'sprint':
        pelvis = Vector((0, 0, 0.80))
        torso_pitch = radians(-22)
        head_pos = Vector((0, 0.20, 1.42))
        head_rot = (radians(8), 0, radians(-8))
        sh_L, sh_R = Vector((-0.18, 0.10, 1.18)), Vector((0.18, 0.10, 1.18))
        el_L, el_R = Vector((-0.28, -0.05, 1.02)), Vector((0.26, 0.28, 1.08))
        hd_L, hd_R = Vector((-0.28, 0.18, 0.98)), Vector((0.24, 0.46, 1.24))
        hp_L, hp_R = Vector((-0.11, 0, 0.74)), Vector((0.11, 0, 0.74))
        kn_L, kn_R = Vector((-0.13, -0.18, 0.48)), Vector((0.13, 0.26, 0.56))
        an_L, an_R = Vector((-0.13, -0.44, 0.26)), Vector((0.13, 0.16, 0.06))
        foot_rot = (radians(20), 0, 0)
    elif pose == 'relief':
        pelvis = Vector((0, 0, 0.82))
        torso_pitch = radians(3)
        head_pos = Vector((0, 0.0, 1.47))
        head_rot = (radians(4), 0, 0)
        sh_L, sh_R = Vector((-0.18, 0, 1.20)), Vector((0.18, 0, 1.20))
        el_L, el_R = Vector((-0.24, 0.06, 0.98)), Vector((0.25, 0.14, 1.02))
        hd_L, hd_R = Vector((-0.20, 0.10, 0.76)), Vector((0.20, 0.34, 1.08))
        hp_L, hp_R = Vector((-0.11, 0, 0.76)), Vector((0.11, 0, 0.76))
        kn_L, kn_R = Vector((-0.12, 0.02, 0.40)), Vector((0.12, 0.02, 0.40))
        an_L, an_R = Vector((-0.12, 0.0, 0.04)), Vector((0.12, 0.0, 0.04))
        foot_rot = (0, 0, 0)
    else:  # 'stand_torch' / default
        pelvis = Vector((0, 0, 0.82))
        torso_pitch = radians(-4)
        head_pos = Vector((0, 0.03, 1.47))
        head_rot = (radians(2), 0, 0)
        sh_L, sh_R = Vector((-0.18, 0, 1.20)), Vector((0.18, 0, 1.20))
        el_L, el_R = Vector((-0.25, 0.02, 0.96)), Vector((0.25, 0.18, 1.06))
        hd_L, hd_R = Vector((-0.22, 0.06, 0.76)), Vector((0.24, 0.42, 1.12))
        hp_L, hp_R = Vector((-0.11, 0, 0.76)), Vector((0.11, 0, 0.76))
        kn_L, kn_R = Vector((-0.12, 0.02, 0.40)), Vector((0.12, 0.02, 0.40))
        an_L, an_R = Vector((-0.12, 0.0, 0.04)), Vector((0.12, 0.0, 0.04))
        foot_rot = (0, 0, 0)

    # Rounded pear-shaped torso (mustard shirt + navy shorts waist) — thick Ricks ink outline!
    torso_center = (pelvis + (sh_L + sh_R) * 0.5) * 0.5 + Vector((0, 0, 0.02))
    make_sphere('jj_torso', 0.21, (0.94, 0.68, 1.15), 'jj_shirt', torso_center, (torso_pitch, 0, 0), root, 24, ink=0.015)
    make_sphere('jj_shorts_pelvis', 0.19, (0.98, 0.78, 0.58), 'jj_shorts', pelvis + Vector((0, 0, 0.02)), (torso_pitch * 0.5, 0, 0), root, 20, ink=0.013)
    # Navy raglan collar trim
    make_torus('jj_collar', 0.11, 0.028, 'jj_sleeve', (sh_L + sh_R) * 0.5 + Vector((0, 0.01, 0.07)), (torso_pitch, 0, 0), root, 20, 8)
    # White folded "bimpo" towel draped over left shoulder!
    make_box('jj_bimpo_top', (0.09, 0.26, 0.036), 'jj_bimpo', sh_L + Vector((0.06, -0.01, 0.085)), (torso_pitch, 0, 0), root, bevel=0.012, ink=0.005)
    make_box('jj_bimpo_front', (0.09, 0.032, 0.22), 'jj_bimpo', sh_L + Vector((0.06, 0.11, -0.03)), (torso_pitch, 0, 0), root, bevel=0.008, ink=0.005)
    make_box('jj_bimpo_stripe', (0.094, 0.036, 0.025), 'jj_bimpo_red', sh_L + Vector((0.06, 0.11, -0.10)), (torso_pitch, 0, 0), root)

    # Arms (navy short raglan sleeve w/ cuff -> bare tan forearm -> rounded hand!) — chunky Ricks ink!
    build_limb('arm_L', sh_L, el_L, hd_L, 0.058, 0.046, 0.038, 'jj_sleeve', 'jj_skin', root, ink=0.010, cuff_mat='jj_shirt')
    build_limb('arm_R', sh_R, el_R, hd_R, 0.058, 0.046, 0.038, 'jj_sleeve', 'jj_skin', root, ink=0.010, cuff_mat='jj_shirt')
    make_sphere('hand_L', 0.045, (1, 1, 1), 'jj_skin', hd_L, parent=root, seg=14, ink=0.009)
    make_sphere('hand_R', 0.045, (1, 1, 1), 'jj_skin', hd_R, parent=root, seg=14, ink=0.009)

    # Legs (navy shorts thigh w/ hem cuff -> tan lower leg -> foot + blue-strap tsinelas!)
    build_limb('leg_L', hp_L, kn_L, an_L, 0.068, 0.050, 0.040, 'jj_shorts', 'jj_skin', root, ink=0.010, cuff_mat='jj_shorts')
    build_limb('leg_R', hp_R, kn_R, an_R, 0.068, 0.050, 0.040, 'jj_shorts', 'jj_skin', root, ink=0.010, cuff_mat='jj_shorts')
    for tag, an in (('L', an_L), ('R', an_R)):
        if barefoot:
            make_box(f'foot_{tag}', (0.08, 0.17, 0.045), 'jj_skin', an + Vector((0, 0.035, -0.02)), foot_rot, root, bevel=0.015, ink=0.004)
        else:
            make_box(f'foot_{tag}', (0.08, 0.16, 0.045), 'jj_skin', an + Vector((0, 0.035, -0.008)), foot_rot, root, bevel=0.015, ink=0.004)
            build_tsinelas(f'tsinelas_{tag}', an + Vector((0, 0, -0.03)), foot_rot, root)

    # If sprinting barefoot, clutch the blue tsinelas pair in left hand!
    if barefoot and pose == 'sprint':
        build_tsinelas('held_tsin_1', hd_L + Vector((-0.03, 0.05, 0.04)), (radians(75), 0, radians(25)), root)
        build_tsinelas('held_tsin_2', hd_L + Vector((0.02, 0.07, 0.01)), (radians(75), radians(15), radians(-15)), root)

    # Neck + PURE UNLIT WHITE RICKS HEAD (slightly wider than tall, THICK #2e211d ink outline!)
    make_cyl_between('jj_neck', (sh_L + sh_R) * 0.5 + Vector((0, 0, 0.03)), head_pos + Vector((0, 0, -0.14)), 0.045, 0.045, 'jj_skin', root, 12, ink=0.008)
    h_empty = make_empty('jj_head_pivot', head_pos, head_rot, root)
    make_sphere('jj_head', 0.218, (1.14, 0.96, 0.98), 'jj_head', (0, 0, 0), parent=h_empty, seg=28, ink=0.017)
    make_curved_face_decal('jj_face', 0.223, (1.14, 0.96, 0.98), f'face_{expr}', h_empty, theta_span=1.34, z_span=1.00)
    # Sculpted brushed short dark-brown hair cap sitting cleanly on crown (brows 100% readable!)
    make_sphere('jj_hair_crown', 0.232, (1.14, 1.02, 0.70), 'jj_hair', (0, -0.025, 0.105), (radians(-14), 0, 0), h_empty, 24, ink=0.014)
    make_sphere('jj_hair_back', 0.226, (1.12, 0.88, 0.86), 'jj_hair', (0, -0.08, -0.005), parent=h_empty, seg=20, ink=0.010)
    make_sphere('jj_hair_fringe', 0.196, (1.18, 0.72, 0.30), 'jj_hair', (0.0, 0.072, 0.144), (radians(18), 0, 0), h_empty, 18)

    # 3D pocket flashlight in right hand (with real Eevee SPOT beam emerging straight from lens!)
    if torch_on:
        torch_dir = Vector((0.0, 1.0, -0.18)).normalized()
        if world_torch_target is not None:
            mw = root.matrix_world if root.parent is None else root.parent.matrix_world @ root.matrix_world
            w_hand = Vector(loc) + Euler((0, 0, rot_z)).to_matrix() @ hd_R
            torch_dir = (Vector(world_torch_target) - w_hand).normalized()
            local_dir = Euler((0, 0, -rot_z)).to_matrix() @ torch_dir
        else:
            local_dir = torch_dir
        tip = hd_R + local_dir * 0.16
        make_cyl_between('torch_body', hd_R - local_dir * 0.05, tip, 0.028, 0.036, 'iron', root, 14, ink=0.004)
        make_cyl_between('torch_lens', tip, tip + local_dir * 0.015, 0.034, 0.034, 'torch_lens', root, 14)
        w_tip = Vector(loc) + Euler((0, 0, rot_z)).to_matrix() @ (tip + local_dir * 0.04)
        w_tgt = w_tip + torch_dir * 8.0
        add_light('SPOT', w_tip, (1.0, 0.90, 0.66), 1100, 0.16, w_tgt, True, spot_deg=38, spot_blend=0.45)
        add_light('POINT', w_tip, (1.0, 0.88, 0.62), 38, 0.15, shadow=False)

    return root


# ---------------------------------------------------------------------------
# TRUE 3D ENCANTO NG BACLAYON (tall gaunt balete spirit — ~2.65m!)
# ---------------------------------------------------------------------------
def build_encanto_3d(loc=(0, 0, 0), rot_z=pi, pose='idle', glow_eyes=True):
    root = make_empty('Encanto', loc, (0, 0, rot_z))
    # Fluted tattered root-shroud skirt hovering above gnarled bark legs
    make_cyl_between('en_leg_L', (-0.16, 0, 0.02), (-0.14, 0, 0.95), 0.045, 0.068, 'en_bark', root, 10, ink=0.007)
    make_cyl_between('en_leg_R', (0.16, 0, 0.02), (0.14, 0, 0.95), 0.045, 0.068, 'en_bark', root, 10, ink=0.007)
    make_box('en_foot_L', (0.10, 0.22, 0.04), 'en_bark', (-0.16, 0.06, 0.02), parent=root, bevel=0.01)
    make_box('en_foot_R', (0.10, 0.22, 0.04), 'en_bark', (0.16, 0.06, 0.02), parent=root, bevel=0.01)
    # Tattered flowing bark shroud cone
    make_cyl_between('en_skirt', (0, 0, 0.56), (0, 0, 1.32), 0.38, 0.16, 'en_shroud', root, 14, caps=False, ink=0.008)
    for i in range(8):
        a = TAU * i / 8
        bx, by = cos(a) * 0.35, sin(a) * 0.35
        make_cyl_between(f'shred_{i}', (bx, by, 0.58), (bx * 1.12, by * 1.12, 0.40 - (i % 2) * 0.10), 0.055, 0.008, 'en_shroud', root, 6)
    # Narrow gaunt upper torso + glowing chest heart-root fissure + moss sash
    make_cyl_between('en_torso', (0, 0, 1.24), (0, 0, 1.88), 0.15, 0.25, 'en_bark', root, 12, ink=0.008)
    make_sphere('en_heart_glow', 0.042, (0.65, 0.45, 2.2), 'en_glow', (0, 0.19, 1.66), parent=root, seg=12)
    make_cyl_between('en_sash', (-0.23, 0.18, 1.86), (0.18, 0.16, 1.44), 0.058, 0.052, 'en_sash', root, 8, ink=0.005)
    # Elongated porcelain-bark faceless mask head!
    make_cyl_between('en_neck', (0, 0, 1.84), (0, 0.02, 2.04), 0.068, 0.058, 'en_bark', root, 10)
    mask_mat = 'en_mask_glow' if glow_eyes else 'en_mask_idle'
    make_sphere('en_head_back', 0.165, (0.86, 0.86, 1.28), 'en_bark', (0, -0.02, 2.18), parent=root, seg=20, ink=0.008)
    make_curved_face_decal('en_mask', 0.172, (0.86, 0.86, 1.28), mask_mat, make_empty('en_mask_p', (0, 0.01, 2.18), parent=root), theta_span=1.75, z_span=1.45)
    # Sweeping gnarled root-antler crown + hanging vines!
    for s in (-1, 1):
        make_tube(f'antler_main_{s}', [(s * 0.08, 0, 2.34), (s * 0.24, -0.04, 2.58), (s * 0.36, 0.02, 2.86), (s * 0.28, 0.05, 3.06)], 0.040, 0.009, 'en_bark', root, 8)
        make_tube(f'antler_out_{s}', [(s * 0.20, -0.02, 2.50), (s * 0.38, 0.0, 2.58), (s * 0.50, 0.04, 2.74)], 0.026, 0.008, 'en_bark', root, 6)
        make_tube(f'crown_vine_{s}', [(s * 0.34, 0.02, 2.56), (s * 0.37, 0.03, 2.28), (s * 0.33, 0.01, 1.98)], 0.008, 0.006, 'en_sash', root, 5)
    # Long drooping back baging tendrils
    for s in (-1, 1):
        for idx, (ox, reach, drop) in enumerate([(0.12, 0.42, 0.92), (0.10, 0.34, 0.64), (0.08, 0.26, 0.36)]):
            make_tube(f'tendril_{s}_{idx}', [
                (s * ox, -0.14, 1.82 - idx * 0.08),
                (s * (ox + reach * 0.6), -0.22, 1.72 - idx * 0.14),
                (s * (ox + reach), -0.18, 1.28 - idx * 0.14),
                (s * (ox + reach * 0.85), -0.10, drop),
            ], 0.034 - idx * 0.005, 0.008, 'en_bark', root, 6)
    # Long slender arms + pale claw hands
    if pose == 'loom':
        arms = [
            ((-0.24, 0, 1.82), (-0.48, 0.12, 2.02), (-0.42, 0.22, 2.52)),
            ((0.24, 0, 1.82), (0.48, 0.12, 2.02), (0.42, 0.22, 2.52)),
        ]
    elif pose == 'reach':
        arms = [
            ((-0.24, 0, 1.82), (-0.36, 0.08, 1.40), (-0.32, 0.24, 1.02)),
            ((0.24, 0, 1.82), (0.42, 0.32, 1.78), (0.36, 0.72, 1.66)),
        ]
    else:
        arms = [
            ((-0.24, 0, 1.82), (-0.38, 0.02, 1.40), (-0.32, 0.08, 0.94)),
            ((0.24, 0, 1.82), (0.38, 0.02, 1.40), (0.32, 0.08, 0.94)),
        ]
    for i, (sh, el, hd) in enumerate(arms):
        make_cyl_between(f'en_arm_{i}a', sh, el, 0.044, 0.034, 'en_bark', root, 10, ink=0.005)
        make_cyl_between(f'en_arm_{i}b', el, hd, 0.034, 0.024, 'en_bark', root, 10, ink=0.005)
        make_sphere(f'en_palm_{i}', 0.036, (0.9, 0.55, 1.25), 'en_claw', hd, parent=root, seg=10)
        for f in range(4):
            fx = (f - 1.5) * 0.022
            make_cyl_between(f'en_claw_{i}_{f}', Vector(hd) + Vector((fx, 0, -0.02)), Vector(hd) + Vector((fx * 1.4, 0.04, -0.14)), 0.008, 0.002, 'en_claw', root, 5)
    # Subtle spirit aura glow point light
    w_aura = Vector(loc) + Vector((0, 0.0, 1.65))
    add_light('POINT', w_aura, (0.32, 0.96, 0.84), 65 if glow_eyes else 28, 0.6, shadow=False)
    return root


def build_dazed_victim(loc=(0, 0, 0), rot_z=0.0):
    root = make_empty('Victim', loc, (0, 0, rot_z))
    make_sphere('v_body', 0.24, (0.95, 0.82, 1.12), 'victim_coat', (0, 0, 0.28), parent=root, seg=16, ink=0.007)
    make_cyl_between('v_legL', (-0.12, 0.08, 0.22), (-0.14, 0.34, 0.14), 0.06, 0.05, 'victim_coat', root, 10)
    make_cyl_between('v_legR', (0.12, 0.08, 0.22), (0.14, 0.34, 0.14), 0.06, 0.05, 'victim_coat', root, 10)
    h = make_empty('v_head_p', (0, 0.06, 0.62), (radians(18), 0, 0), root)
    make_sphere('v_head', 0.18, (1.02, 0.96, 1.00), 'victim_head', (0, 0, 0), parent=h, seg=20, ink=0.007)
    make_curved_face_decal('v_face', 0.185, (1.02, 0.96, 1.00), 'face_dazed', h, theta_span=1.32, z_span=0.98)
    return root


def build_key_leaf_closeup():
    """True 3D close-up open hand holding brass tricycle key + glowing fresh green balete leaf!"""
    root = make_empty('KeyLeafHero', (0, 0, 0))
    # Forearm sleeve + wrist + palm + 4 smooth rounded fingers + thumb
    make_cyl_between('kl_arm', (-0.36, -0.24, -0.18), (-0.06, -0.06, -0.03), 0.088, 0.072, 'jj_sleeve', root, 18, ink=0.004)
    make_sphere('kl_palm', 0.125, (1.02, 1.08, 0.28), 'jj_skin', (0.02, 0.02, 0.0), (radians(14), radians(-6), radians(-12)), root, seg=24, ink=0.004)
    for idx, (fx, flen) in enumerate([(-0.082, 0.165), (-0.026, 0.195), (0.030, 0.188), (0.086, 0.152)]):
        p0 = (0.03 + fx, 0.11, 0.018)
        p1 = (0.045 + fx * 1.12, 0.11 + flen, 0.055)
        make_cyl_between(f'kl_f_{idx}', p0, p1, 0.026, 0.022, 'jj_skin', root, 14, ink=0.003)
        make_sphere(f'kl_ft_{idx}', 0.023, (1, 1, 1), 'jj_skin', p1, parent=root, seg=12, ink=0.003)
    make_cyl_between('kl_thumb', (-0.07, 0.0, 0.018), (-0.17, 0.11, 0.082), 0.030, 0.024, 'jj_skin', root, 14, ink=0.003)
    make_sphere('kl_thumb_t', 0.025, (1, 1, 1), 'jj_skin', (-0.17, 0.11, 0.082), parent=root, seg=12, ink=0.003)
    # Brass keychain ring + dark steel tricycle key lying cleanly on palm!
    make_torus('kl_ring', 0.042, 0.0085, 'brass', (-0.035, 0.03, 0.046), (radians(14), 0, 0), root, 24, 10)
    make_box('kl_bow', (0.055, 0.046, 0.013), 'iron', (0.018, 0.022, 0.050), (radians(14), 0, radians(-20)), root, bevel=0.005, ink=0.002)
    make_box('kl_blade', (0.145, 0.018, 0.009), 'iron', (0.100, -0.008, 0.046), (radians(14), 0, radians(-20)), root, bevel=0.002)
    make_box('kl_tooth1', (0.016, 0.026, 0.009), 'iron', (0.135, -0.030, 0.044), (radians(14), 0, radians(-20)), root)
    make_box('kl_tooth2', (0.014, 0.022, 0.009), 'iron', (0.160, -0.040, 0.044), (radians(14), 0, radians(-20)), root)
    # Fresh emerald-green pointed balete leaf tucked over key + crisp midrib + morning dewdrop!
    leaf_empty = make_empty('kl_leaf', (0.04, 0.035, 0.072), (radians(18), radians(-10), radians(22)), root)
    bm = bmesh.new()
    pts_l = [(-0.085, 0.0, 0.0), (-0.04, 0.058, 0.012), (0.035, 0.068, 0.016), (0.115, 0.032, 0.008),
             (0.165, 0.0, -0.006),
             (0.115, -0.032, 0.008), (0.035, -0.068, 0.016), (-0.04, -0.058, 0.012)]
    vts = [bm.verts.new(p) for p in pts_l]
    center = bm.verts.new((0.03, 0.0, 0.020))
    for i in range(len(vts)):
        bm.faces.new((center, vts[i], vts[(i + 1) % len(vts)]))
    lm = bpy.data.meshes.new('kl_leaf_mesh')
    bm.to_mesh(lm)
    bm.free()
    for p in lm.polygons:
        p.use_smooth = True
    add_obj('kl_leaf_body', lm, 'fresh_leaf', leaf_empty, ink=0.003)
    make_cyl_between('kl_stem', (-0.095, 0, 0.002), (0.155, 0, 0.002), 0.0045, 0.002, 'dew', leaf_empty, 6)
    make_sphere('kl_dew', 0.013, (1, 1, 0.72), 'dew', (0.065, 0.024, 0.026), parent=leaf_empty, seg=12)
    return root


# ---------------------------------------------------------------------------
# Upgraded Authentic Baclayon, Bohol 3D Environments (NO black void box!)
# ---------------------------------------------------------------------------
def build_coconut_palm(x, y, h=9.5, lean_x=1.4, lean_y=0.3):
    pts = [(x + lean_x * (i / 8) ** 1.45, y + lean_y * (i / 8), h * (i / 8)) for i in range(9)]
    make_tube('palm', pts, 0.22, 0.10, 'palm_trunk', seg=8)
    tx, ty, tz = pts[-1]
    for k in range(12):
        ang = TAU * k / 12 + R.uniform(-0.18, 0.18)
        flen = R.uniform(2.8, 3.8)
        mid = Vector((tx + cos(ang) * flen * 0.52, ty + sin(ang) * flen * 0.52, tz + R.uniform(0.35, 1.05)))
        tip = Vector((tx + cos(ang) * flen, ty + sin(ang) * flen, tz - R.uniform(0.75, 1.55)))
        make_tube('frond', [(tx, ty, tz), mid, tip], 0.045, 0.014, 'leaf_dk', seg=4)
        # Lush broad curved palm blade ribbon (no spiky triangles!)
        key = 'leaf_hi' if k % 3 == 0 else 'leaf_dk'
        side = Vector((-sin(ang), cos(ang), 0))
        bm = bmesh.new()
        prev_l = prev_r = None
        for j in range(7):
            u = j / 6.0
            c = (1 - u) ** 2 * Vector((tx, ty, tz)) + 2 * (1 - u) * u * mid + u * u * tip
            w = 0.55 * sin(u * pi) + 0.06
            vl = bm.verts.new(c + side * w + Vector((0, 0, -0.18 * w)))
            vr = bm.verts.new(c - side * w + Vector((0, 0, -0.18 * w)))
            if prev_l is not None:
                bm.faces.new((prev_l, prev_r, vr, vl))
            prev_l, prev_r = vl, vr
        m = bpy.data.meshes.new('palm_blade')
        bm.to_mesh(m)
        bm.free()
        for p in m.polygons:
            p.use_smooth = True
        add_obj('palm_blade', m, key)


def build_kawayan_fence(x0, y0, dx, dy, count=10, h=1.12):
    for i in range(count):
        px, py = x0 + dx * i, y0 + dy * i
        make_cyl_between(f'b_post_{i}', (px, py, -0.04), (px + R.uniform(-0.05, 0.05), py, h * R.uniform(0.92, 1.12)), 0.042, 0.036, 'bamboo', seg=6)
    ex, ey = x0 + dx * (count - 1), y0 + dy * (count - 1)
    for rz in (0.34, 0.72, 1.02):
        make_cyl_between(f'b_rail_{rz}', (x0, y0, rz), (ex, ey, rz), 0.034, 0.034, 'bamboo', seg=6)


def build_bahay_kubo(x, y, scale=1.0):
    w, d, z0, wh = 3.2 * scale, 2.8 * scale, 1.05 * scale, 2.1 * scale
    for sx in (-1, 1):
        for sy in (-1, 1):
            make_cyl_between('bk_stilt', (x + sx * w * 0.46, y + sy * d * 0.46, 0), (x + sx * w * 0.46, y + sy * d * 0.46, z0 + 0.1), 0.09 * scale, seg=6, mat_name='bamboo')
    make_box('bk_deck', (w + 0.35 * scale, d + 0.35 * scale, 0.12 * scale), 'wood', (x, y, z0))
    make_box('bk_wall', (w, d, wh), 'bamboo', (x, y, z0 + wh * 0.5))
    make_decal_quad('bk_win', 0.90 * scale, 0.78 * scale, 'capiz_grid', (x - 0.1 * scale, y - d * 0.515, z0 + wh * 0.58), (0, 0, 0))
    add_light('POINT', (x - 0.1 * scale, y - d * 0.95, z0 + wh * 0.58), (1.0, 0.58, 0.22), 90 * scale, 0.45, shadow=False)
    # Hip roof
    bm = bmesh.new()
    ez, pk = z0 + wh - 0.18 * scale, z0 + wh + 1.85 * scale
    rw, rd = w * 0.72, d * 0.72
    vs = [bm.verts.new(p) for p in [
        (x - rw, y - rd, ez), (x + rw, y - rd, ez), (x + rw, y + rd, ez), (x - rw, y + rd, ez),
        (x - rw * 0.30, y, pk), (x + rw * 0.30, y, pk),
    ]]
    for f in ((0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)):
        bm.faces.new([vs[i] for i in f])
    m = bpy.data.meshes.new('bk_roof')
    bm.to_mesh(m)
    bm.free()
    add_obj('bk_roof', m, 'nipa')


def build_giant_balete(cx, cy, scale=1.0, close=False, wind_t=0.0):
    # Organic curved dark inner bark recess (NO rectangular black box!)
    make_sphere('balete_hollow', 1.25 * scale, (1.05, 0.78, 1.55), 'hollow_dark', (cx, cy + 0.55 * scale, 1.65 * scale), seg=18)
    # Fluted strangler-fig buttress roots arching smoothly out onto the ground (open front arch!)
    for i in range(13):
        ang = TAU * i / 13
        if sin(ang) < (-0.18 if close else -0.45):
            continue  # wide clear archway so the Encanto & dark hollow read unmistakably!
        bx, by = cx + cos(ang) * 2.55 * scale, cy + sin(ang) * 1.45 * scale
        mid = (cx + cos(ang) * 1.45 * scale, cy + sin(ang) * 0.85 * scale, 2.2 * scale)
        top = (cx + cos(ang) * 0.90 * scale, cy + sin(ang) * 0.50 * scale, 5.1 * scale)
        make_tube('buttress', [(bx, by, -0.08), mid, top], 0.36 * scale, 0.22 * scale, 'moss_bark' if i % 2 == 0 else 'bark', seg=8)
    # Intertwining upper core trunks
    for ox, oy, tx in [(-0.85, 0.2, -0.45), (0.85, 0.18, 0.50), (-0.20, 0.55, 0.08), (0.28, -0.10, 0.25)]:
        make_tube('core', [
            (cx + ox * scale, cy + oy * scale, 2.4 * scale),
            (cx + (ox + tx * 0.5) * scale, cy + oy * 0.7 * scale, 5.4 * scale),
            (cx + (ox + tx * 1.15) * scale, cy + oy * 0.4 * scale, 8.2 * scale),
        ], 0.58 * scale, 0.32 * scale, 'moss_bark' if ox < 0 else 'bark', seg=9)
    # Arching boughs + lush smooth organic canopy clusters (subdivided spheres!)
    boughs = [
        [(-0.7, 0.2, 5.0), (-2.7, -0.3, 6.2), (-4.9, -0.5, 5.7), (-6.8, -0.3, 4.9)],
        [(0.7, 0.2, 4.9), (2.8, -0.4, 6.4), (5.0, -0.4, 5.6), (6.9, -0.2, 4.7)],
        [(-0.2, 0.3, 5.8), (-1.4, -0.8, 7.6), (-3.1, -1.2, 7.8)],
        [(0.3, 0.3, 5.8), (1.8, -0.8, 7.7), (3.5, -1.1, 7.5)],
    ]
    for b in boughs:
        pts = [(cx + px * scale, cy + py * scale, pz * scale) for px, py, pz in b]
        make_tube('bough', pts, 0.34 * scale, 0.14 * scale, 'bark', seg=8)
        for j, (px, py, pz) in enumerate(pts[1:]):
            make_sphere('canopy', 1.85 * scale, (1.45, 1.05, 0.68), 'leaf_hi' if (j + int(px > 0)) % 2 == 0 else 'leaf_dk',
                        (px, py, pz + 0.9 * scale), seg=14)
    for ox, oz, rx, k in [(-2.0, 8.2, 2.7, 'leaf_dk'), (0.2, 9.0, 3.4, 'leaf_dk'), (2.4, 8.1, 2.7, 'leaf_hi')]:
        make_sphere('canopy_top', rx * scale, (1.18, 0.85, 0.56), k, (cx + ox * scale, cy - 0.2 * scale, oz * scale), seg=16)
    # Smooth curved hanging aerial baging root curtains (5-point curves, gentle wind sway!)
    n_roots = 34 if close else 28
    for i in range(n_roots):
        rx = cx + R.uniform(-5.2 if not close else -3.5, 5.2 if not close else 3.5) * scale
        ry = cy + R.uniform(-1.5, 0.7) * scale
        top_z = R.uniform(5.2, 7.2) * scale
        bot_z = R.uniform(-0.05, 1.8 if not close else 0.65) * scale
        ph = i * 0.73 + wind_t * 1.4
        amp = R.uniform(0.10, 0.30) * scale
        pts = []
        for s in range(5):
            u = s / 4.0
            pz = top_z + (bot_z - top_z) * u
            px = rx + sin(ph + u * 2.8) * amp
            pts.append((px, ry, pz))
        rad = R.uniform(0.024, 0.064) * scale
        make_tube('aerial_root', pts, rad, rad * 0.70, 'root', seg=6)
    # Subtle eerie cyan-mint spirit bounce light inside hollow (NO solid glowing disc!)
    add_light('POINT', (cx, cy - 0.55 * scale, 1.25 * scale), (0.30, 0.94, 0.84), 105 if close else 135, 0.95, shadow=False)


def build_env_road():
    build_sky((0.72, 0.19), 0.052)
    add_light('SUN', (6, 18, 9), (0.50, 0.78, 1.0), 2.5, 5.0, (0, 6, 0))
    add_light('AREA', (-5, 4, 6), (0.28, 0.62, 0.82), 340, 6.0, (0, 9, 1), False)
    make_box('grass', (56, 56, 0.14), 'grass', (0, 22, -0.09))
    make_box('asphalt', (5.6, 56, 0.08), 'asphalt', (0, 22, -0.03))
    make_box('dirtL', (1.4, 56, 0.08), 'dirt', (-3.4, 22, -0.04))
    make_box('dirtR', (1.4, 56, 0.08), 'dirt', (3.4, 22, -0.04))
    for y in range(0, 36, 4):
        make_box('stripe', (0.14, 1.6, 0.015), 'stripe', (0, y, 0.012))
    build_kawayan_fence(-3.8, 1.5, -0.05, 1.5, 14, 1.15)
    build_kawayan_fence(3.8, 2.5, 0.04, 1.6, 13, 1.12)
    make_box('coral_low', (0.65, 9.0, 1.05), 'coral_moss', (4.6, 20.0, 0.52), bevel=0.04)
    build_coconut_palm(-5.8, 9.0, 9.2, 1.9, -0.3)
    build_coconut_palm(-7.0, 16.5, 10.6, 2.2, 0.2)
    build_coconut_palm(5.6, 11.2, 8.8, -1.6, 0.4)
    build_coconut_palm(7.0, 19.0, 10.2, -1.8, -0.3)
    # In-world Pinoy road sign (Ricks §4a!)
    make_cyl_between('sign_post', (3.15, 10.6, 0), (3.15, 10.6, 2.05), 0.055, 0.05, 'wood', seg=8, ink=0.008)
    make_box('sign_board', (1.28, 0.08, 0.50), 'wood', (3.15, 10.55, 1.85), (0, 0, radians(-16)), bevel=0.01, ink=0.010)
    make_decal_quad('sign_face', 1.22, 0.45, 'road_sign', (3.15, 10.49, 1.85), (0, 0, radians(-16)))
    build_bahay_kubo(6.8, 17.5, 0.94)
    build_giant_balete(-1.4, 26.5, 1.08, close=False)


def build_env_balete(close=False, wind_t=0.0):
    build_sky((0.76, 0.17), 0.056)
    add_light('SUN', (7, 16, 10), (0.48, 0.80, 1.0), 2.6, 5.0, (0, 10, 1))
    add_light('AREA', (-6, 3, 6), (0.24, 0.58, 0.78), 360, 6.0, (0, 10, 2), False)
    add_light('AREA', (4, 1.5, 4.5), (0.22, 0.52, 0.62), 210, 5.0, (0, 10, 1.5), False)
    make_box('grass', (56, 52, 0.14), 'grass', (0, 18, -0.09))
    make_box('asphalt', (5.4, 52, 0.08), 'asphalt', (0, 18, -0.03))
    make_box('dirt', (11.5, 6.5, 0.06), 'dirt', (0, 11.2, -0.02))
    build_kawayan_fence(-5.4, 3.0, -0.2, 1.4, 6, 1.1)
    build_kawayan_fence(5.2, 3.4, 0.18, 1.4, 6, 1.1)
    build_coconut_palm(-6.8, 14.5, 10.2, 1.6, 0.2)
    build_coconut_palm(6.8, 15.5, 9.8, -1.7, -0.2)
    build_giant_balete(0.0, 10.2 if not close else 8.2, 1.14 if not close else 1.24, close=close, wind_t=wind_t)


def build_env_coral_wall():
    build_sky((0.26, 0.18), 0.05)
    add_light('SUN', (-5, 16, 8), (0.38, 0.70, 1.0), 2.0, 5.0, (0, 8, 1))
    add_light('AREA', (2.6, 5.5, 4.8), (1.0, 0.58, 0.22), 280, 2.8, (0.2, 7.2, 0.4), False)
    make_box('grass', (44, 44, 0.14), 'grass', (0, 18, -0.09))
    make_box('asphalt', (5.2, 44, 0.08), 'asphalt', (0.4, 18, -0.03))
    make_box('dirt', (1.2, 44, 0.08), 'dirt', (-2.4, 18, -0.04))
    for row in range(6):
        z = 0.20 + row * 0.34
        for i in range(9):
            y = 4.0 + i * 1.45 + (row % 2) * 0.30
            make_box('coral_block', (0.62, 1.38, 0.31), 'coral_moss' if (row + i) % 3 == 0 else 'coral', (-2.85, y, z), bevel=0.025)
    make_box('coral_cap', (0.78, 13.5, 0.18), 'coral_moss', (-2.85, 10.0, 2.16), bevel=0.03)
    # Wooden barangay pole + hanging warm tungsten lamp
    make_cyl_between('pole', (2.95, 7.2, 0), (2.85, 7.2, 5.5), 0.13, 0.09, 'wood', seg=8)
    make_cyl_between('arm', (2.85, 7.2, 4.85), (1.55, 7.2, 5.10), 0.042, 0.032, 'iron', seg=6)
    make_sphere('lamp_bulb', 0.15, (1, 1, 1.15), 'bulb', (1.55, 7.2, 4.78), seg=12)
    add_light('POINT', (1.55, 7.2, 4.58), (1.0, 0.62, 0.22), 260, 0.38, shadow=True)
    # Ancestral bahay-na-bato house w/ authentic 4x4 capiz lattice windows!
    make_box('house_base', (6.2, 4.6, 2.8), 'coral', (3.4, 15.8, 1.4), bevel=0.03)
    make_box('house_top', (6.6, 5.0, 2.8), 'wood', (3.4, 15.6, 4.1), bevel=0.03)
    for wx in (1.4, 3.4, 5.4):
        make_decal_quad(f'capiz_{wx}', 1.25, 1.42, 'capiz_grid', (wx, 13.06, 4.12), (0, 0, 0))
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in [(0.0, 12.6, 5.5), (6.8, 12.6, 5.5), (6.8, 18.6, 5.5), (0.0, 18.6, 5.5), (3.4, 15.6, 7.6)]]
    for f in ((0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)):
        bm.faces.new([vs[i] for i in f])
    m = bpy.data.meshes.new('house_roof')
    bm.to_mesh(m)
    bm.free()
    add_obj('house_roof', m, 'yero')
    build_coconut_palm(-5.2, 13.0, 9.8, 1.7, 0.0)
    build_coconut_palm(6.8, 11.0, 8.6, -1.5, 0.3)


def build_env_church_dawn():
    build_sky((0.52, 0.38), 0.068)
    add_light('SUN', (8, 22, 6), (1.0, 0.74, 0.46), 4.6, 5.0, (0, 12, 2))
    add_light('AREA', (-6, 3, 7), (0.50, 0.68, 0.98), 440, 7.0, (0, 16, 4), False)
    make_box('plaza', (42, 38, 0.12), 'paver', (0, 16, -0.05))
    cy = 18.5
    make_box('ch_main', (9.8, 2.4, 7.6), 'coral', (-0.4, cy, 3.8), bevel=0.05)
    make_box('ch_plinth', (10.2, 0.5, 0.9), 'coral_moss', (-0.4, cy - 1.22, 0.45), bevel=0.03)
    # Triangular pediment
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in [
        (-5.4, cy - 1.2, 7.5), (4.6, cy - 1.2, 7.5), (-0.4, cy - 1.2, 11.2),
        (-5.4, cy + 1.2, 7.5), (4.6, cy + 1.2, 7.5), (-0.4, cy + 1.2, 11.2),
    ]]
    for f in ((0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (2, 1, 4, 5)):
        bm.faces.new([vs[i] for i in f])
    m = bpy.data.meshes.new('pediment')
    bm.to_mesh(m)
    bm.free()
    add_obj('pediment', m, 'coral')
    make_box('cross_v', (0.24, 0.24, 1.45), 'coral_moss', (-0.4, cy - 1.15, 11.9))
    make_box('cross_h', (0.85, 0.22, 0.22), 'coral_moss', (-0.4, cy - 1.15, 12.18))
    # Authentic arched carved timber doorway standing proud in front of coral stone wall!
    make_box('door_frame', (2.75, 0.34, 2.85), 'coral_moss', (-0.4, cy - 1.16, 1.42), bevel=0.04)
    make_cyl_between('door_arch', (-0.4, cy - 1.34, 2.85), (-0.4, cy - 1.00, 2.85), 1.38, 1.38, 'coral_moss', seg=20)
    make_box('door_wood', (1.98, 0.22, 2.52), 'church_door', (-0.4, cy - 1.30, 1.26))
    make_cyl_between('door_top', (-0.4, cy - 1.42, 2.52), (-0.4, cy - 1.18, 2.52), 0.99, 0.99, 'church_door', seg=20)
    # Dark vertical wooden double-door seam + iron rings
    make_box('door_seam', (0.06, 0.04, 3.40), 'hollow_dark', (-0.4, cy - 1.42, 1.72))
    # Warm capiz rose/choir arched window
    make_decal_quad('ch_win', 1.45, 1.55, 'capiz_grid', (-0.4, cy - 1.22, 5.75), (0, 0, 0))
    for px in (-4.4, -2.4, 1.6, 3.6):
        make_box('pilaster', (0.62, 0.28, 7.4), 'coral_moss', (px, cy - 1.22, 3.8), bevel=0.03)
    # Square Baclayon coral-stone bell tower (belfry) with arched openings
    tx = 6.2
    make_box('bell_base', (3.6, 3.4, 9.2), 'coral', (tx, cy + 0.3, 4.6), bevel=0.05)
    make_box('bell_cornice', (3.85, 3.65, 0.4), 'coral_moss', (tx, cy + 0.3, 9.3), bevel=0.03)
    make_box('bell_top', (3.0, 2.9, 3.2), 'coral', (tx, cy + 0.3, 11.0), bevel=0.04)
    make_cyl_between('bell_arch', (tx, cy - 1.22, 11.1), (tx, cy - 0.98, 11.1), 0.56, 0.56, 'hollow_dark', seg=16)
    make_box('bell_slot', (1.12, 0.26, 1.10), 'hollow_dark', (tx, cy - 1.10, 10.55))
    bm2 = bmesh.new()
    v2 = [bm2.verts.new(p) for p in [
        (tx - 1.75, cy - 1.4, 12.6), (tx + 1.75, cy - 1.4, 12.6),
        (tx + 1.75, cy + 2.0, 12.6), (tx - 1.75, cy + 2.0, 12.6),
        (tx, cy + 0.3, 14.5),
    ]]
    for f in ((0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)):
        bm2.faces.new([v2[i] for i in f])
    m2 = bpy.data.meshes.new('bell_roof')
    bm2.to_mesh(m2)
    bm2.free()
    add_obj('bell_roof', m2, 'yero')
    # Antique plaza lamp posts glowing softly
    for lx in (-4.4, 4.0):
        make_cyl_between('pl_post', (lx, 10.4, 0), (lx, 10.4, 3.2), 0.06, 0.045, 'iron', seg=8)
        make_sphere('pl_bulb', 0.16, (1, 1, 1.2), 'bulb', (lx, 10.4, 3.35), seg=12)
        add_light('POINT', (lx, 10.4, 3.35), (1.0, 0.72, 0.36), 110, 0.4, shadow=False)
    build_coconut_palm(-7.2, 12.0, 9.8, 1.3, 0.0)
    build_coconut_palm(9.0, 11.0, 9.2, -1.6, 0.2)


# ---------------------------------------------------------------------------
# Render Runners (proof / heroes / full 24-shot storyboard)
# ---------------------------------------------------------------------------
def render_to(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    sc.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    print('WROTE', path, flush=True)


def run_proofs():
    """4 camera angles proving Jun-Jun is physically seated/riding inside the true 3D tricycle!"""
    views = [
        ('proof_3quarter_front', (2.35, 3.20, 1.55), (0.35, 0.15, 0.85), 34),
        ('proof_driver_side', (-3.10, 0.10, 1.30), (0.20, 0.05, 0.88), 35),
        ('proof_closeup_grips', (-1.05, 1.55, 1.48), (-0.05, 0.20, 1.02), 38),
        ('proof_rear_3quarter', (-2.45, -2.90, 1.68), (0.35, 0.05, 0.86), 32),
    ]
    for name, cam_loc, cam_tgt, lens in views:
        reset_scene(804217, dawn=False, pct=70, samples=24, res=(1080, 1080))
        build_env_road()
        tk = build_tricycle_3d((0.0, 0.0, 0.0), rot_z=0.0, headlight=1.0)
        build_junjun_3d((0, 0, 0), pose='ride', expr='nervous', parent=tk)
        add_light('AREA', (-2.4, 2.2, 2.8), (0.78, 0.88, 1.0), 190, 2.8, (0, 0.1, 0.9), False)
        add_light('AREA', (3.0, 2.8, 2.4), (1.0, 0.80, 0.56), 140, 2.4, (0.3, 0.1, 0.85), False)
        set_camera(cam_loc, cam_tgt, lens=lens)
        render_to(OUT_PROOF / f'{name}.jpg')


def run_heroes():
    # 1. Hero riding shot: front-left 3/4 so Jun-Jun's nervous face + hands on handlebars shine!
    reset_scene(804217, dawn=False)
    build_env_road()
    tk = build_tricycle_3d((-0.25, 6.2, 0.0), rot_z=radians(-12), headlight=1.0)
    build_junjun_3d((0, 0, 0), pose='ride', expr='nervous', parent=tk)
    add_light('AREA', (-2.4, 8.8, 2.5), (0.86, 0.92, 1.0), 190, 2.4, (-0.1, 6.2, 1.1), False)
    add_light('AREA', (2.0, 9.0, 2.1), (1.0, 0.80, 0.56), 110, 2.0, (-0.1, 6.2, 1.0), False)
    set_camera((-2.2, 9.6, 1.55), (0.15, 5.9, 1.12), lens=28)
    render_to(OUT_HERO / 'hero_01_ride_road.jpg')

    # 2. Giant balete wide (organic hollow + subtle mist!)
    reset_scene(804218, dawn=False)
    build_env_balete(close=False)
    set_camera((0.0, -0.4, 1.65), (0.0, 10.2, 3.0), lens=24)
    render_to(OUT_HERO / 'hero_02_balete_wide.jpg')

    # 3. Jun-Jun saying "Tabi-tabi po..." beside parked tricycle facing the balete hollow
    reset_scene(804219, dawn=False)
    build_env_balete(close=False)
    tk = build_tricycle_3d((-1.45, 5.0, 0.0), rot_z=radians(12), headlight=0.45)
    build_junjun_3d((0.65, 5.6, 0.0), rot_z=radians(-18), pose='tabi', expr='nervous', torch_on=False)
    add_light('AREA', (2.6, 3.4, 2.8), (0.72, 0.88, 1.0), 160, 2.5, (0.5, 5.6, 1.0), False)
    set_camera((0.2, 0.6, 1.55), (0.0, 8.8, 1.55), lens=26)
    render_to(OUT_HERO / 'hero_03_tabi_roots.jpg')

    # 4. 3D Encanto clearly framed inside open balete archway, lit by Jun-Jun's flashlight!
    reset_scene(804220, dawn=False)
    build_env_balete(close=True)
    build_encanto_3d((0.12, 7.6, 0.0), rot_z=radians(174), pose='reach', glow_eyes=True)
    build_junjun_3d((-0.95, 3.6, 0.0), rot_z=radians(-24), pose='stand_torch', expr='shock',
                    torch_on=True, world_torch_target=(0.12, 7.6, 1.75))
    add_light('AREA', (-2.4, 2.0, 2.5), (0.68, 0.86, 1.0), 150, 2.2, (-0.5, 4.8, 1.2), False)
    add_light('AREA', (0.6, 5.2, 3.2), (0.45, 0.95, 0.86), 90, 2.0, (0.12, 7.6, 1.8), False)
    set_camera((-0.45, 0.2, 1.55), (0.05, 7.6, 1.65), lens=25)
    render_to(OUT_HERO / 'hero_04_encanto_reveal.jpg')

    # 5. Baclayon church dawn w/ visible dark arched wooden door + relieved 3D Jun-Jun!
    reset_scene(804221, dawn=True)
    build_env_church_dawn()
    build_junjun_3d((-0.3, 5.2, 0.0), rot_z=radians(165), pose='relief', expr='relief')
    add_light('AREA', (1.8, 3.0, 2.6), (1.0, 0.82, 0.56), 170, 2.5, (-0.3, 5.2, 1.0), False)
    set_camera((0.0, 0.6, 1.58), (-0.1, 14.5, 3.2), lens=24)
    render_to(OUT_HERO / 'hero_05_church_dawn.jpg')

    # 6. Dawn hero close-up: crisp balanced exposure 3D hand + dark key + emerald balete leaf!
    reset_scene(804222, dawn=True)
    # Dark warm shaded church plaza stone beneath the open palm for gorgeous contrast!
    build_sky((0.52, 0.38), 0.068)
    make_box('bg_stone', (12, 12, 0.2), 'coral_moss', (0, 0.5, -1.35))
    build_key_leaf_closeup()
    add_light('AREA', (0.55, -0.75, 1.05), (1.0, 0.88, 0.66), 24, 1.2, (0.04, 0.04, 0.03), False)
    add_light('AREA', (-0.65, 0.45, 0.85), (0.55, 0.78, 1.0), 12, 1.0, (0.04, 0.04, 0.03), False)
    set_camera((0.04, -0.56, 0.68), (0.03, 0.04, 0.03), lens=40)
    render_to(OUT_HERO / 'hero_06_key_leaf.jpg')


def run_storyboard():
    """Renders all 24 ordered TRUE 3D shots aligned to phrases.json (114.91s Kuya Pedro take)."""
    only = set(filter(None, os.environ.get('ONLY', '').split(',')))

    def want(sid):
        return (not only) or (sid in only)

    def shoot(sid, fn):
        if not want(sid):
            return
        fn()
        render_to(OUT_SB / f'{sid}.jpg')

    # 01–02: Live 3D moonlit Baclayon balete (Josh Option A composited in Canvas2D over front!)
    def s01():
        reset_scene(804301)
        build_env_balete(close=False)
        tk = build_tricycle_3d((-1.35, 6.2, 0.0), rot_z=radians(16), headlight=0.85)
        build_junjun_3d((0, 0, 0), pose='ride', expr='neutral', parent=tk)
        set_camera((0.0, -0.8, 1.68), (0.0, 10.2, 2.8), lens=24)

    def s02():
        reset_scene(804302)
        build_env_balete(close=False)
        tk = build_tricycle_3d((-1.25, 6.6, 0.0), rot_z=radians(14), headlight=0.70)
        build_junjun_3d((0, 0, 0), pose='ride', expr='nervous', parent=tk)
        build_encanto_3d((0.0, 10.4, 0.0), rot_z=pi, pose='idle', glow_eyes=False)
        set_camera((0.25, 1.6, 1.62), (0.0, 10.2, 2.4), lens=26)

    # 03: Cold dread hook — 3D Jun-Jun riding tricycle on dark Baclayon road (front-left 3/4)
    def s03():
        reset_scene(804303)
        build_env_road()
        tk = build_tricycle_3d((-0.25, 6.2, 0.0), rot_z=radians(-12), headlight=1.0)
        build_junjun_3d((0, 0, 0), pose='ride', expr='nervous', parent=tk)
        add_light('AREA', (-2.4, 8.8, 2.5), (0.86, 0.92, 1.0), 190, 2.4, (-0.1, 6.2, 1.1), False)
        set_camera((-2.2, 9.6, 1.55), (0.15, 5.9, 1.12), lens=28)

    # 04: Peek inside balete hollow — faint glowing Encanto clearly visible!
    def s04():
        reset_scene(804304)
        build_env_balete(close=True)
        build_encanto_3d((0.0, 7.2, 0.0), rot_z=pi, pose='idle', glow_eyes=True)
        add_light('AREA', (0.3, 4.4, 2.6), (0.38, 0.94, 0.86), 130, 2.0, (0.0, 7.2, 1.8), False)
        set_camera((0.0, 1.6, 1.58), (0.0, 7.2, 1.72), lens=26)

    # 05: 11:52 PM — wide Bohol road, Jun-Jun riding toward giant balete
    def s05():
        reset_scene(804305)
        build_env_road()
        tk = build_tricycle_3d((-0.3, 7.6, 0.0), rot_z=radians(-4), headlight=1.0)
        build_junjun_3d((0, 0, 0), pose='ride', expr='neutral', parent=tk)
        add_light('AREA', (-2.2, 5.0, 2.6), (0.72, 0.88, 1.0), 140, 2.6, (-0.2, 7.6, 1.0), False)
        set_camera((1.8, 1.2, 1.95), (-0.2, 16.0, 2.2), lens=24)

    # 06: Setting — coral-stone wall, barangay lamp & capiz ancestral house
    def s06():
        reset_scene(804306)
        build_env_coral_wall()
        tk = build_tricycle_3d((0.5, 9.2, 0.0), rot_z=radians(4), headlight=0.9)
        build_junjun_3d((0, 0, 0), pose='ride', expr='focus', parent=tk)
        set_camera((0.6, 0.4, 1.62), (-0.2, 12.2, 2.2), lens=26)

    # 07: Low dramatic tilt up giant balete (dakit) WITH Jun-Jun + trike for scale (no empty shot!)
    def s07():
        reset_scene(804307)
        build_env_balete(close=False)
        tk = build_tricycle_3d((-1.45, 4.9, 0.0), rot_z=radians(14), headlight=0.65)
        build_junjun_3d((0, 0, 0), pose='ride', expr='nervous', parent=tk)
        set_camera((1.15, 0.6, 1.15), (-0.2, 10.2, 3.8), lens=21)

    # 08: Rule 1 — Tabi-tabi po at the balete roots
    def s08():
        reset_scene(804308)
        build_env_balete(close=False)
        tk = build_tricycle_3d((-1.45, 5.0, 0.0), rot_z=radians(12), headlight=0.45)
        build_junjun_3d((0.65, 5.6, 0.0), rot_z=radians(-18), pose='tabi', expr='nervous')
        add_light('AREA', (2.6, 3.4, 2.8), (0.72, 0.88, 1.0), 160, 2.5, (0.5, 5.6, 1.0), False)
        set_camera((0.2, 0.6, 1.55), (0.0, 8.8, 1.55), lens=26)

    # 09: Rule 2 — Jun-Jun centered cleanly on left third aiming torch SAFELY DOWN!
    def s09():
        reset_scene(804309)
        build_env_balete(close=True)
        build_junjun_3d((-0.25, 4.3, 0.0), rot_z=radians(-16), pose='stand_torch', expr='focus',
                        torch_on=True, world_torch_target=(0.55, 6.4, 0.0))
        add_light('AREA', (-2.0, 2.2, 2.6), (0.76, 0.90, 1.0), 170, 2.4, (-0.2, 4.3, 1.1), False)
        set_camera((0.85, 0.6, 1.50), (-0.15, 5.4, 1.15), lens=26)

    # 10: Rule 3 — don't stop! Riding swiftly past coral-stone wall
    def s10():
        reset_scene(804310)
        build_env_coral_wall()
        tk = build_tricycle_3d((0.25, 6.2, 0.0), rot_z=radians(-14), headlight=1.0)
        build_junjun_3d((0, 0, 0), pose='ride', expr='focus', parent=tk)
        add_light('AREA', (-1.8, 9.2, 2.2), (1.0, 0.82, 0.56), 160, 2.4, (0.2, 6.2, 1.0), False)
        set_camera((-1.9, 9.8, 1.45), (0.2, 6.0, 1.1), lens=28)

    # 11: Stakes — Dazed previous victim facing toward streetlamp & camera!
    def s11():
        reset_scene(804311)
        build_env_coral_wall()
        build_dazed_victim((-1.65, 7.6, 0.0), rot_z=radians(-145))
        add_light('AREA', (-0.1, 5.2, 2.4), (1.0, 0.78, 0.44), 130, 2.0, (-1.65, 7.6, 0.5), False)
        set_camera((0.65, 3.4, 1.18), (-1.45, 7.6, 0.65), lens=32)

    # 12: 12:18 AM — tricycle stalls right before giant balete (headlight sputter dim!)
    def s12():
        reset_scene(804312)
        build_env_balete(close=False)
        tk = build_tricycle_3d((-0.25, 5.8, 0.0), rot_z=radians(8), headlight=0.22)
        build_junjun_3d((0, 0, 0), pose='ride', expr='shock', parent=tk)
        add_light('AREA', (-2.4, 8.2, 2.6), (0.72, 0.88, 1.0), 170, 2.4, (-0.1, 5.8, 1.0), False)
        set_camera((-2.2, 9.2, 1.48), (0.1, 5.8, 1.08), lens=28)

    # 13: Close-mid Jun-Jun whispering "Tabi-tabi po..."
    def s13():
        reset_scene(804313)
        build_env_balete(close=True)
        build_junjun_3d((0.0, 4.4, 0.0), rot_z=radians(150), pose='tabi', expr='nervous')
        add_light('AREA', (1.2, 1.8, 2.2), (0.76, 0.90, 1.0), 170, 2.0, (0.0, 4.4, 1.1), False)
        set_camera((0.65, 1.8, 1.48), (0.0, 4.4, 1.15), lens=34)

    # 14: Dead silence — wide still balete + dying tricycle headlight
    def s14():
        reset_scene(804314)
        build_env_balete(close=False)
        tk = build_tricycle_3d((-1.45, 5.6, 0.0), rot_z=radians(16), headlight=0.14)
        build_junjun_3d((0.85, 5.8, 0.0), rot_z=radians(-12), pose='stand_torch', expr='nervous', torch_on=False)
        set_camera((2.6, 0.4, 1.72), (-0.2, 9.5, 2.1), lens=24)

    # 15: Muffled music echoing straight out of the mossy balete cavity (subtle Encanto shadow!)
    def s15():
        reset_scene(804315)
        build_env_balete(close=True)
        build_encanto_3d((0.0, 7.8, 0.0), rot_z=pi, pose='idle', glow_eyes=False)
        add_light('POINT', (0.0, 7.4, 1.6), (0.36, 0.96, 0.86), 120, 0.8, shadow=False)
        set_camera((0.0, 2.2, 1.50), (0.0, 7.8, 1.80), lens=28)

    # 16: 12:31 AM — crisp 3/4 view Jun-Jun twisting ignition key on stalled tricycle!
    def s16():
        reset_scene(804316)
        build_env_balete(close=False)
        tk = build_tricycle_3d((0.0, 5.6, 0.0), rot_z=radians(12), headlight=0.25)
        build_junjun_3d((0, 0, 0), pose='ride', expr='shock', parent=tk)
        add_light('AREA', (-1.6, 8.2, 2.2), (0.88, 0.92, 1.0), 150, 2.0, (0.0, 5.8, 1.1), False)
        set_camera((-1.45, 7.75, 1.52), (0.0, 5.75, 1.05), lens=34)

    # 17: FIRST REVEAL — 3D Encanto clearly framed inside balete hollow caught in torch beam!
    def s17():
        reset_scene(804317)
        build_env_balete(close=True)
        build_encanto_3d((0.12, 7.6, 0.0), rot_z=radians(174), pose='reach', glow_eyes=True)
        build_junjun_3d((-0.95, 3.6, 0.0), rot_z=radians(-24), pose='stand_torch', expr='shock',
                        torch_on=True, world_torch_target=(0.12, 7.6, 1.75))
        add_light('AREA', (-2.4, 2.0, 2.5), (0.68, 0.86, 1.0), 150, 2.2, (-0.5, 4.8, 1.2), False)
        add_light('AREA', (0.6, 5.2, 3.2), (0.45, 0.95, 0.86), 90, 2.0, (0.12, 7.6, 1.8), False)
        set_camera((-0.45, 0.2, 1.55), (0.05, 7.6, 1.65), lens=25)

    # 18: "Jun-Jun..." whisper — tight front-ish shock close-up, Encanto looming behind!
    def s18():
        reset_scene(804318)
        build_env_balete(close=True)
        build_encanto_3d((0.42, 7.1, 0.0), rot_z=radians(172), pose='loom', glow_eyes=True)
        build_junjun_3d((-0.18, 4.2, 0.0), rot_z=radians(168), pose='stand_torch', expr='shock', torch_on=False)
        add_light('AREA', (1.1, 2.4, 2.2), (0.85, 0.92, 1.0), 150, 1.8, (-0.18, 4.2, 1.3), False)
        add_light('AREA', (0.4, 5.4, 3.0), (0.36, 0.96, 0.86), 95, 1.8, (0.42, 7.1, 2.0), False)
        set_camera((-0.25, 2.1, 1.48), (0.1, 5.8, 1.55), lens=32)

    # 19: 12:41 AM — roots whip violently WITH Jun-Jun & tricycle silhouette below (no empty shot!)
    def s19():
        reset_scene(804319)
        build_env_balete(close=True, wind_t=2.4)
        tk = build_tricycle_3d((-1.15, 4.4, 0.0), rot_z=radians(14), headlight=0.35)
        build_junjun_3d((0, 0, 0), pose='ride', expr='shock', parent=tk)
        set_camera((1.15, 0.8, 1.25), (-0.1, 8.2, 2.6), lens=22, tilt=-5)

    # 20: Scare cut — TWO towering 3D Encantos stepping out from the balete!
    def s20():
        reset_scene(804320)
        build_env_balete(close=True)
        build_encanto_3d((-0.65, 6.9, 0.0), rot_z=radians(164), pose='loom', glow_eyes=True)
        build_encanto_3d((0.72, 6.4, 0.0), rot_z=radians(196), pose='reach', glow_eyes=True)
        add_light('AREA', (0.0, 3.8, 3.0), (0.36, 0.98, 0.86), 140, 3.0, (0.0, 6.6, 1.9), False)
        set_camera((0.0, 1.0, 1.38), (0.0, 6.8, 1.85), lens=24)

    # 21: Sprint! 3D Jun-Jun running barefoot clutching blue tsinelas, Encanto pursuing!
    def s21():
        reset_scene(804321)
        build_env_road()
        build_junjun_3d((0.15, 5.8, 0.0), rot_z=radians(176), pose='sprint', expr='shock', barefoot=True)
        build_encanto_3d((-0.65, 10.6, 0.0), rot_z=radians(170), pose='reach', glow_eyes=True)
        add_light('AREA', (2.2, 3.4, 2.4), (0.86, 0.92, 1.0), 175, 2.4, (0.1, 5.8, 1.1), False)
        set_camera((1.65, 2.2, 1.32), (0.0, 6.8, 1.25), lens=26, tilt=4)

    # 22: 5:14 AM dawn — Baclayon coral-stone church plaza & relieved 3D Jun-Jun!
    def s22():
        reset_scene(804322, dawn=True)
        build_env_church_dawn()
        build_junjun_3d((-0.3, 5.2, 0.0), rot_z=radians(165), pose='relief', expr='relief')
        add_light('AREA', (1.8, 3.0, 2.6), (1.0, 0.82, 0.56), 170, 2.5, (-0.3, 5.2, 1.0), False)
        set_camera((0.0, 0.6, 1.58), (-0.1, 14.5, 3.2), lens=24)

    # 23: Payoff twist — crisp 3D close-up open hand + key + fresh emerald balete leaf!
    def s23():
        reset_scene(804323, dawn=True)
        build_sky((0.52, 0.38), 0.068)
        make_box('bg_stone', (12, 12, 0.2), 'coral_moss', (0, 0.5, -1.35))
        build_key_leaf_closeup()
        add_light('AREA', (0.55, -0.75, 1.05), (1.0, 0.88, 0.66), 24, 1.2, (0.04, 0.04, 0.03), False)
        add_light('AREA', (-0.65, 0.45, 0.85), (0.55, 0.78, 1.0), 12, 1.0, (0.04, 0.04, 0.03), False)
        set_camera((0.04, -0.56, 0.68), (0.03, 0.04, 0.03), lens=40)

    # 24: Seamless loop seam — stalled tricycle + Encanto clearly glowing inside hollow!
    def s24():
        reset_scene(804324)
        build_env_balete(close=True)
        tk = build_tricycle_3d((-1.35, 4.8, 0.0), rot_z=radians(16), headlight=0.35)
        build_encanto_3d((0.20, 7.2, 0.0), rot_z=pi, pose='idle', glow_eyes=True)
        add_light('AREA', (0.35, 4.4, 2.6), (0.38, 0.94, 0.86), 130, 2.0, (0.20, 7.2, 1.8), False)
        set_camera((0.0, 0.4, 1.56), (-0.05, 7.2, 1.72), lens=26)

    for i in range(1, 25):
        shoot(f'shot_{i:02d}', locals()[f's{i:02d}'])


if __name__ == '__main__':
    mode = parse_args()
    if mode == 'proof':
        run_proofs()
    elif mode == 'heroes':
        run_heroes()
    elif mode == 'storyboard':
        run_storyboard()
    else:
        raise ValueError(f'Unknown mode: {mode}')
