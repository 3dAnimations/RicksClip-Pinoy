# Hybrid Blender Eevee 3D Background Plate Generator (v2 — polished framing & sunset shader)
# for "Avoidant GF and Anxious BF"
# Renders 5 rich, atmospheric, NO-CHARACTER Pinoy 3D background plates for JS procedural
# character compositing (smooth rick.js + locked Josh Option A narrator on top).
#
# Usage:
#   BG_PCT=60 BG_SAMPLES=20 bash tools/blender.sh -b --factory-startup -y -P \
#     Skill/ricks-clip/projects/avoidant-gf-anxious-bf/tools/render_bgs.py
# Final:
#   BG_PCT=100 BG_SAMPLES=32 bash tools/blender.sh ...
import bpy, os, math, random
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.path.join(HERE, ".."))
OUT = os.path.join(PROJ, "web", "bg")
os.makedirs(OUT, exist_ok=True)
FONT_PATH = os.path.abspath(os.path.join(PROJ, "web", "fonts", "LilitaOne.ttf"))

PCT = int(os.environ.get("BG_PCT", "60"))
SAMPLES = int(os.environ.get("BG_SAMPLES", "20"))
ONLY = set(x.strip() for x in os.environ.get("BG_ONLY", "").split(",") if x.strip())

def want(name):
    return (not ONLY) or (name in ONLY) or any(name.startswith(o) for o in ONLY)

def clear_scene():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m, do_unlink=True)
    for mat_ in list(bpy.data.materials): bpy.data.materials.remove(mat_, do_unlink=True)
    for w in list(bpy.data.worlds): bpy.data.worlds.remove(w, do_unlink=True)

def setup_render(sc, exposure=0.1):
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x = 1080
    sc.render.resolution_y = 1920
    sc.render.resolution_percentage = PCT
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 92
    try: sc.eevee.taa_render_samples = SAMPLES
    except Exception: pass
    try:
        sc.eevee.use_gtao = True
        sc.eevee.gtao_distance = 0.70
        sc.eevee.use_bloom = True
        sc.eevee.bloom_threshold = 0.85
        sc.eevee.bloom_intensity = 0.12
        sc.eevee.use_soft_shadows = True
        sc.eevee.shadow_cascade_size = "2048"
        sc.eevee.shadow_cube_size = "1024"
    except Exception: pass
    try:
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = "Punchy"
        sc.view_settings.exposure = exposure
    except Exception:
        try: sc.view_settings.exposure = exposure
        except Exception: pass
    try:
        vl = bpy.context.view_layer
        vl.use_freestyle = True
        fs = vl.freestyle_settings
        ls = fs.linesets[0] if fs.linesets else fs.linesets.new("ink")
        ls.linestyle.color = (0.06, 0.04, 0.07)
        ls.linestyle.thickness = 1.05
    except Exception: pass

def set_world(sc, col, strength=0.35, fog_density=0.0, fog_col=(0.8, 0.78, 0.85), aniso=0.55):
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    bg.inputs[0].default_value = (*col, 1)
    bg.inputs[1].default_value = strength
    if fog_density > 0:
        try:
            vol = nt.nodes.new("ShaderNodeVolumePrincipled")
            vol.inputs["Density"].default_value = fog_density
            vol.inputs["Color"].default_value = (*fog_col, 1)
            vol.inputs["Anisotropy"].default_value = aniso
            nt.links.new(vol.outputs[0], nt.nodes["World Output"].inputs["Volume"])
        except Exception: pass

def mat(name, rgb, rough=0.86, spec=0.35):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1)
    bs.inputs["Roughness"].default_value = rough
    try: bs.inputs["Specular IOR Level"].default_value = spec
    except Exception: pass
    return m

def tex_mat(name, c1, c2, scale=6.0, bump=0.22, rough=0.88, stretch=(1,1,1)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
    bs.inputs["Roughness"].default_value = rough
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = stretch
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale; noise.inputs["Detail"].default_value = 5.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*c1, 1)
    ramp.color_ramp.elements[1].color = (*c2, 1)
    bumpn = nt.nodes.new("ShaderNodeBump")
    bumpn.inputs["Strength"].default_value = bump; bumpn.inputs["Distance"].default_value = 0.03
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bs.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bumpn.inputs["Height"])
    nt.links.new(bumpn.outputs["Normal"], bs.inputs["Normal"])
    return m

def emit_mat(name, rgb, strength=1.2):
    m = bpy.data.materials.new(name); m.use_nodes = True
    try: m.shadow_method = "NONE"
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*rgb, 1)
    em.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(em.outputs[0], out.inputs[0])
    return m

def box(name, loc, dims, m, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler = rot
    if m: o.data.materials.append(m)
    return o

def cyl(name, loc, r, d, m, verts=24, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
    if m: o.data.materials.append(m)
    return o

def cone(name, loc, r1, r2, d, m, verts=16, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=d, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    if m: o.data.materials.append(m)
    return o

def ball(name, loc, scale, m, segs=22, rings=14):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
    if m: o.data.materials.append(m)
    return o

def torus(name, loc, major, minor, m, rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=32, minor_segments=10, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
    if m: o.data.materials.append(m)
    return o

def add_light(ltype, loc, energy, color, rot=(0,0,0), size=1.2):
    bpy.ops.object.light_add(type=ltype, location=loc, rotation=rot)
    l = bpy.context.active_object; l.data.energy = energy; l.data.color = color
    if ltype == "AREA": l.data.size = size
    elif ltype == "POINT": l.data.shadow_soft_size = size
    return l

def add_cam(loc, target, lens=28, fstop=4.2):
    bpy.ops.object.camera_add(location=loc)
    cam = bpy.context.active_object
    d = Vector(target) - Vector(loc)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = max(1.0, d.length)
    cam.data.dof.aperture_fstop = fstop
    bpy.context.scene.camera = cam
    return cam

def sky_plane_backdrop(hor, mid, top, y=28.0, w=56.0, z0=-2.0, z1=24.0, strength=1.15):
    """Exact height-mapped vertical gradient backdrop (guarantees rich horizon-to-zenith sunset!)."""
    m = bpy.data.materials.new("sky_grad"); m.use_nodes = True
    try: m.shadow_method = "NONE"
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.0
    mr.inputs["From Max"].default_value = 1.0
    mr.inputs["To Min"].default_value = 0.0
    mr.inputs["To Max"].default_value = 1.0
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = 0.05; r.color_ramp.elements[0].color = (*hor, 1)
    em_m = r.color_ramp.elements.new(0.42); em_m.color = (*mid, 1)
    r.color_ramp.elements[-1].position = 0.88; r.color_ramp.elements[-1].color = (*top, 1)
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], r.inputs["Fac"])
    nt.links.new(r.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs[0], out.inputs[0])
    p = box("sky_backdrop", (0, y, (z0 + z1) / 2), (w, 0.1, z1 - z0), m)
    try: p.visible_shadow = False
    except Exception: pass
    return p

def cloud_cluster(name, x, y, z, s, col_mat):
    for i, (ox, oy, oz, sx, sy, sz) in enumerate([
        (0.0, 0.0, 0.0, 1.0, 0.35, 0.34),
        (-0.82, 0.0, -0.08, 0.72, 0.32, 0.26),
        (0.84, 0.0, -0.06, 0.78, 0.32, 0.28),
        (-0.30, 0.0, 0.24, 0.58, 0.30, 0.24),
        (0.32, 0.0, 0.26, 0.54, 0.30, 0.24),
    ]):
        b = ball(f"{name}_{i}", (x + ox*s, y + oy*s, z + oz*s), (sx*s, sy*s, sz*s), col_mat, 14, 10)
        try: b.visible_shadow = False
        except Exception: pass

def plant(name, x, y, z=0.0, s=1.0, pot_c=(0.56, 0.27, 0.14), leaf_c=(0.09, 0.29, 0.10)):
    pm = tex_mat(name+"_p", pot_c, (pot_c[0]*1.25, pot_c[1]*1.2, pot_c[2]*1.2), 5, 0.2)
    lm = tex_mat(name+"_l", leaf_c, (leaf_c[0]*1.45, leaf_c[1]*1.35, leaf_c[2]*1.25), 7, 0.32)
    cyl(name+"_pot", (x, y, z + 0.18*s), 0.18*s, 0.36*s, pm, 16)
    torus(name+"_rim", (x, y, z + 0.35*s), 0.18*s, 0.022*s, pm)
    rnd = random.Random(int(x*50 + y*91))
    for i in range(7):
        ball(f"{name}_lf{i}", (x+rnd.uniform(-0.14,0.14)*s, y+rnd.uniform(-0.12,0.12)*s, z+rnd.uniform(0.40,0.72)*s),
             (0.14*s, 0.11*s, 0.18*s), lm, 12, 8)

def curtain_panel(name, x_center, y, z_center, height, m):
    for k in range(3):
        box(f"{name}_{k}", (x_center + (k - 1) * 0.13, y + (k % 2) * 0.03, z_center), (0.16, 0.06, height), m)

def sign_text(text, loc, size, rgb=(0.98, 0.94, 0.85)):
    try: font = bpy.data.fonts.load(FONT_PATH)
    except Exception: font = None
    bpy.ops.object.text_add(location=loc, rotation=(math.radians(90), 0, 0))
    t = bpy.context.active_object
    t.data.body = text
    if font: t.data.font = font
    t.data.size = size; t.data.align_x = "CENTER"; t.data.align_y = "CENTER"; t.data.extrude = 0.004
    t.data.materials.append(emit_mat("txt_"+text[:6], rgb, 1.0))
    try: t.visible_shadow = False
    except Exception: pass
    return t

def dust_motes(seed, count, xr, yr, zr, rgb=(1.0, 0.86, 0.62), strength=0.9):
    rnd = random.Random(seed)
    dm = emit_mat(f"dust_{seed}", rgb, strength)
    for i in range(count):
        r = rnd.uniform(0.004, 0.011)
        b = ball(f"dm_{seed}_{i}", (rnd.uniform(*xr), rnd.uniform(*yr), rnd.uniform(*zr)), (r, r, r), dm, 8, 6)
        try: b.visible_shadow = False
        except Exception: pass

def render_out(filename):
    bpy.context.scene.render.filepath = os.path.join(OUT, filename)
    bpy.ops.render.render(write_still=True)
    print("RENDERED", filename)

# ---------- PLATE 1: Cozy Pinoy sala dusk (Josh intro + Hook Option 2) ----------
def plate_s1():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=0.14)
    set_world(sc, (0.16, 0.14, 0.22), 0.35, 0.008, (0.95, 0.72, 0.56))
    floor = tex_mat("floor", (0.24, 0.13, 0.07), (0.36, 0.21, 0.12), 5, 0.24, stretch=(3, 1, 1))
    wall = tex_mat("wall", (0.64, 0.55, 0.45), (0.76, 0.66, 0.54), 3.5, 0.14)
    wain = tex_mat("wain", (0.16, 0.32, 0.33), (0.22, 0.40, 0.41), 4, 0.16)
    wood = tex_mat("wood", (0.20, 0.11, 0.055), (0.32, 0.18, 0.09), 5, 0.20)
    teal = tex_mat("sofa_teal", (0.11, 0.34, 0.35), (0.16, 0.42, 0.42), 7, 0.22)
    rug = tex_mat("rug", (0.52, 0.21, 0.16), (0.66, 0.30, 0.22), 10, 0.26)
    cur_m = tex_mat("curt", (0.74, 0.56, 0.42), (0.86, 0.68, 0.52), 7, 0.2, stretch=(5,1,0.5))
    metal = mat("metal", (0.16, 0.16, 0.20), 0.45, 0.6)
    ceil = mat("ceil", (0.78, 0.72, 0.64), 0.95)

    # Full room shell incl. ceiling (no blue sky strip!)
    box("floor", (0, 0, -0.05), (10, 8, 0.1), floor)
    box("ceil", (0, 0, 5.2), (10, 8, 0.2), ceil)
    box("rug_b", (0, -0.1, 0.008), (3.8, 2.5, 0.016), mat("rb", (0.78, 0.58, 0.30)))
    box("rug", (0, -0.1, 0.018), (3.4, 2.15, 0.020), rug)
    box("back_L", (-2.9, 2.6, 2.6), (3.6, 0.22, 5.3), wall)
    box("back_R", (2.9, 2.6, 2.6), (3.6, 0.22, 5.3), wall)
    box("back_top", (0, 2.6, 4.15), (2.2, 0.22, 2.3), wall)
    box("back_bot", (0, 2.6, 0.48), (2.2, 0.22, 0.96), wall)
    box("wain_L", (-2.9, 2.48, 0.48), (3.6, 0.04, 0.96), wain)
    box("wain_R", (2.9, 2.48, 0.48), (3.6, 0.04, 0.96), wain)
    box("rail_L", (-2.9, 2.45, 0.98), (3.6, 0.07, 0.06), wood)
    box("rail_R", (2.9, 2.45, 0.98), (3.6, 0.07, 0.06), wood)

    # Window + dusk sunset backdrop + skyline
    sky_plane_backdrop((1.0, 0.58, 0.34), (0.62, 0.40, 0.54), (0.14, 0.18, 0.40), y=16.0, w=20.0, z0=-1.0, z1=9.0, strength=1.2)
    for lx in (-1.08, 0, 1.08): box(f"wf_{lx}", (lx, 2.52, 1.96), (0.09, 0.16, 2.04), wood)
    for lz in (0.96, 1.96, 2.98): box(f"wh_{lz}", (0, 2.52, lz), (2.26, 0.16, 0.09), wood)
    cyl("crod", (0, 2.38, 3.12), 0.025, 2.85, metal, 12, (0, math.radians(90), 0))
    curtain_panel("curL", -1.16, 2.40, 2.02, 2.16, cur_m)
    curtain_panel("curR", 1.16, 2.40, 2.02, 2.16, cur_m)
    city_m = mat("city", (0.12, 0.12, 0.22), 0.9)
    glow_m = emit_mat("win_g", (1.0, 0.80, 0.44), 2.8)
    for i, (cx, ch) in enumerate([(-2.6, 3.8), (-1.2, 5.0), (0.1, 4.2), (1.3, 5.4), (2.7, 3.9)]):
        box(f"bld{i}", (cx, 12.2, ch/2 - 1.0), (1.15, 1.0, ch), city_m)
        for wz in (1.2, 1.85, 2.55):
            box(f"bw{i}_{wz}", (cx + (i%2-0.5)*0.28, 11.68, wz), (0.14, 0.05, 0.20), glow_m)

    # Grounded sofa WITH 4 wooden legs + cushions
    for sx in (-0.1, 1.8):
        for sy in (1.22, 1.82):
            box(f"sleg_{sx}_{sy}", (sx, sy, 0.12), (0.09, 0.09, 0.24), wood)
    box("sofa_base", (0.85, 1.52, 0.30), (2.15, 0.82, 0.14), wood)
    box("sofa_seat", (0.85, 1.50, 0.46), (2.10, 0.78, 0.22), teal)
    box("sofa_back", (0.85, 1.84, 0.86), (2.10, 0.18, 0.68), teal)
    for ax in (-0.16, 1.86):
        box(f"sarm_{ax}", (ax, 1.52, 0.62), (0.14, 0.82, 0.42), teal)
    box("pil_s1", (0.18, 1.66, 0.68), (0.38, 0.14, 0.32), mat("ps1", (0.90, 0.66, 0.30)), (0.18, 0, -0.14))

    # Open bookshelf (side panels + back + shelves + colorful books — NOT a solid box!)
    SX = -1.92
    box("sh_back", (SX, 2.46, 1.30), (0.96, 0.04, 1.90), wood)
    box("sh_L", (SX - 0.47, 2.30, 1.30), (0.05, 0.34, 1.90), wood)
    box("sh_R", (SX + 0.47, 2.30, 1.30), (0.05, 0.34, 1.90), wood)
    for sz in (0.36, 0.86, 1.34, 1.82, 2.24):
        box(f"shb_{sz}", (SX, 2.30, sz), (0.96, 0.34, 0.05), wood)
    bcols = [(0.74,0.24,0.20),(0.20,0.44,0.62),(0.86,0.62,0.18),(0.22,0.50,0.34),(0.56,0.26,0.52)]
    for row_z in (0.86, 1.34, 1.82):
        for bi in range(5):
            box(f"bk_{row_z}_{bi}", (SX - 0.34 + bi*0.11, 2.28, row_z + 0.16), (0.08, 0.22, 0.26 + (bi%2)*0.04), mat(f"bkm_{row_z}_{bi}", bcols[(bi + int(row_z))%5]))

    # Framed wall sign cleanly centered above bookshelf (clear of curtain!)
    box("frame_bg", (SX, 2.46, 2.86), (1.06, 0.05, 0.44), wood)
    box("frame_in", (SX, 2.43, 2.86), (0.96, 0.03, 0.34), mat("fr_bg", (0.95, 0.90, 0.80)))
    sign_text("KWENTO NI JOSH", (SX, 2.40, 2.86), 0.105, (0.18, 0.12, 0.09))

    # Warm floor lamp (right edge inside frame)
    cyl("l_base", (1.92, 1.65, 0.04), 0.18, 0.08, metal, 18)
    cyl("l_pole", (1.92, 1.65, 0.95), 0.026, 1.82, metal, 12)
    cone("l_shade", (1.92, 1.65, 1.88), 0.24, 0.15, 0.32, emit_mat("l_glow", (1.0, 0.78, 0.42), 3.4), 20)
    plant("p1", -1.45, 0.85, 0, 0.92)
    dust_motes(11, 24, (-2.0, 2.0), (0.0, 2.0), (0.6, 3.0), (1.0, 0.86, 0.60), 0.8)

    add_light("AREA", (0.0, -2.5, 3.0), 175, (1.0, 0.86, 0.70), (math.radians(56), 0, 0), 3.2)
    add_light("POINT", (1.92, 1.45, 1.85), 115, (1.0, 0.72, 0.36), size=0.35)
    add_light("AREA", (0, 2.1, 2.3), 130, (1.0, 0.68, 0.46), (math.radians(68), 0, 0), 2.4)
    add_cam((0.05, -3.55, 1.50), (0.0, 1.6, 1.40), lens=26, fstop=5.0)
    render_out("bg_s1_josh_dusk.jpg")

# ---------- PLATE 2: Rafael 11pm blue-night Pinoy bedroom ----------
def plate_s2():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=0.40)
    set_world(sc, (0.04, 0.08, 0.18), 0.28, 0.010, (0.18, 0.30, 0.56))
    floor = tex_mat("floor", (0.16, 0.11, 0.09), (0.25, 0.17, 0.13), 6, 0.22, stretch=(3,1,1))
    wall = tex_mat("wall", (0.20, 0.28, 0.42), (0.28, 0.38, 0.54), 3.5, 0.15)
    wain = tex_mat("wain", (0.12, 0.19, 0.30), (0.16, 0.25, 0.38), 4, 0.16)
    wood = tex_mat("wood", (0.18, 0.11, 0.07), (0.28, 0.17, 0.11), 5, 0.20)
    bed_m = tex_mat("bed", (0.18, 0.28, 0.48), (0.24, 0.36, 0.56), 6, 0.24)
    rug = tex_mat("rug", (0.20, 0.22, 0.34), (0.28, 0.30, 0.44), 10, 0.25)

    box("floor", (0, 0, -0.05), (10, 8, 0.1), floor)
    box("ceil", (0, 0, 5.2), (10, 8, 0.2), mat("cl", (0.12, 0.17, 0.28)))
    box("rug", (0.1, 0.0, 0.01), (3.4, 2.2, 0.02), rug)
    box("back", (0, 2.5, 2.6), (9, 0.2, 5.4), wall)
    box("wain", (0, 2.38, 0.48), (9, 0.04, 0.96), wain)
    box("rail", (0, 2.35, 0.98), (9, 0.07, 0.06), wood)

    # Bed frame + blanket + pillows
    box("bed_base", (-1.1, 1.35, 0.26), (2.0, 1.35, 0.48), wood)
    box("matt", (-1.1, 1.35, 0.60), (1.92, 1.28, 0.24), bed_m)
    box("pillow", (-1.65, 1.55, 0.78), (0.60, 0.44, 0.14), mat("pil", (0.76, 0.82, 0.92)), (0, -0.14, 0.05))
    # Study desk + amber lamp + night laptop glow
    box("desk", (1.35, 1.85, 0.78), (1.55, 0.75, 0.07), wood)
    for lx in (0.70, 2.00): box(f"dl_{lx}", (lx, 1.85, 0.39), (0.08, 0.68, 0.78), wood)
    cyl("lamp_base", (1.76, 1.92, 0.84), 0.10, 0.05, mat("mb", (0.2,0.2,0.24), 0.4))
    cyl("lamp_stem", (1.76, 1.92, 1.06), 0.025, 0.42, mat("metal", (0.2,0.2,0.24), 0.4))
    cone("lamp_top", (1.76, 1.92, 1.34), 0.20, 0.13, 0.26, emit_mat("amber", (1.0, 0.72, 0.34), 4.0), 20)
    box("lap_base", (1.16, 1.82, 0.825), (0.48, 0.30, 0.025), mat("lb", (0.16,0.18,0.22), 0.4))
    box("laptop", (1.16, 1.95, 0.97), (0.48, 0.03, 0.31), emit_mat("lap_g", (0.45, 0.72, 1.0), 2.6))
    # Wall clock reading ~11:00 PM
    cyl("clk_rim", (0.1, 2.38, 2.65), 0.40, 0.08, wood, 32, (math.radians(90), 0, 0))
    cyl("clk_face", (0.1, 2.34, 2.65), 0.34, 0.04, emit_mat("clk_w", (0.86, 0.90, 0.96), 0.9), 32, (math.radians(90), 0, 0))
    box("h_hr", (-0.02, 2.30, 2.75), (0.04, 0.02, 0.22), mat("blk",(0.05,0.05,0.08)), (0, math.radians(-30), 0))
    box("h_mn", (0.10, 2.30, 2.79), (0.03, 0.02, 0.28), mat("blk2",(0.05,0.05,0.08)))
    sign_text("11:00 PM", (0.1, 2.30, 2.06), 0.14, (0.72, 0.85, 1.0))

    # Moonlight window + pleated curtains
    box("win_glow", (-1.35, 2.39, 1.95), (1.35, 0.04, 1.35), emit_mat("moon_w", (0.24, 0.42, 0.78), 1.8))
    ball("moon", (-1.05, 2.36, 2.28), (0.12, 0.02, 0.12), emit_mat("mn_d", (0.94, 0.96, 1.0), 3.4))
    for mx in (-2.02, -1.35, -0.68): box(f"wm_{mx}", (mx, 2.34, 1.95), (0.07, 0.09, 1.44), wood)
    for mz in (1.28, 1.95, 2.62): box(f"wmz_{mz}", (-1.35, 2.34, mz), (1.44, 0.09, 0.07), wood)
    cur_n = tex_mat("cur_n", (0.18, 0.24, 0.38), (0.24, 0.32, 0.48), 7, 0.2)
    curtain_panel("cnL", -2.18, 2.28, 1.95, 1.85, cur_n)
    curtain_panel("cnR", -0.52, 2.28, 1.95, 1.85, cur_n)
    plant("p_bed", -2.25, 1.75, 0, 0.92, leaf_c=(0.08, 0.22, 0.16))
    dust_motes(22, 22, (-2.0, 2.0), (0.0, 2.0), (0.5, 2.9), (0.68, 0.84, 1.0), 0.65)

    add_light("POINT", (1.72, 1.70, 1.36), 120, (1.0, 0.68, 0.34), size=0.32)
    add_light("POINT", (1.16, 1.65, 1.02), 38, (0.45, 0.72, 1.0), size=0.22)
    add_light("AREA", (-1.35, 1.55, 2.3), 105, (0.42, 0.66, 1.0), (math.radians(-48), 0, 0), 2.2)
    add_light("AREA", (0, -2.6, 2.9), 70, (0.42, 0.56, 0.88), (math.radians(52), 0, 0), 3.4)
    add_cam((0.0, -3.45, 1.48), (0.05, 1.8, 1.35), lens=26, fstop=4.6)
    render_out("bg_s2_rafael_night.jpg")

# ---------- PLATE 3: Camille quiet rainy window alcove ----------
def plate_s3():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=0.30)
    set_world(sc, (0.10, 0.10, 0.20), 0.32, 0.011, (0.42, 0.38, 0.62))
    floor = tex_mat("floor", (0.20, 0.14, 0.13), (0.29, 0.21, 0.18), 6, 0.22, stretch=(3,1,1))
    wall = tex_mat("wall", (0.34, 0.29, 0.42), (0.44, 0.38, 0.52), 3.5, 0.14)
    wood = tex_mat("wood", (0.24, 0.15, 0.11), (0.34, 0.22, 0.16), 5, 0.20)
    cur_m = tex_mat("curt", (0.58, 0.52, 0.68), (0.70, 0.64, 0.78), 7, 0.22, stretch=(5,1,0.5))

    box("floor", (0, 0, -0.05), (10, 8, 0.1), floor)
    box("ceil", (0, 0, 5.2), (10, 8, 0.2), mat("cl", (0.22, 0.20, 0.30)))
    box("backL", (-2.7, 2.5, 2.6), (2.8, 0.22, 5.4), wall)
    box("backR", (2.7, 2.5, 2.6), (2.8, 0.22, 5.4), wall)
    box("backT", (0, 2.5, 4.10), (2.8, 0.22, 2.4), wall)
    box("backB", (0, 2.5, 0.45), (2.8, 0.22, 0.9), wall)
    # Rainy evening sky + distant soft buildings + mullions + delicate rain streaks
    sky_plane_backdrop((0.40, 0.36, 0.62), (0.22, 0.21, 0.42), (0.08, 0.09, 0.24), y=12.0, w=16.0, z0=-1.0, z1=8.0, strength=1.15)
    for i, (cx, ch) in enumerate([(-1.8, 3.2), (-0.7, 4.0), (0.5, 3.5), (1.7, 3.9)]):
        box(f"rbld{i}", (cx, 8.8, ch/2 - 1.2), (0.9, 0.8, ch), mat(f"rbs{i}", (0.14, 0.14, 0.24)))
    for mx in (-1.28, 0.0, 1.28): box(f"wm_{mx}", (mx, 2.42, 1.92), (0.07, 0.10, 2.02), wood)
    box("wmh", (0, 2.42, 1.92), (2.64, 0.10, 0.06), wood)
    rain_m = emit_mat("rain", (0.72, 0.80, 1.0), 1.0)
    rnd = random.Random(17)
    for i in range(28):
        box(f"rs{i}", (rnd.uniform(-1.18, 1.18), 2.78, rnd.uniform(1.0, 2.85)), (0.008, 0.008, rnd.uniform(0.28, 0.56)), rain_m, (0, 0.08, 0))
    cyl("crod", (0, 2.28, 3.06), 0.024, 3.3, mat("mt", (0.2,0.2,0.24), 0.4), 12, (0, math.radians(90), 0))
    curtain_panel("cL", -1.36, 2.30, 1.96, 2.24, cur_m)
    curtain_panel("cR", 1.36, 2.30, 1.96, 2.24, cur_m)

    # Window sill seat + cushion + side table + warm mug lamp
    box("sill", (0, 2.24, 0.88), (2.7, 0.46, 0.10), wood)
    box("scush", (0, 2.24, 0.96), (2.4, 0.40, 0.08), mat("scu", (0.58, 0.34, 0.42)))
    cyl("tbl_top", (1.42, 1.40, 0.66), 0.36, 0.06, wood)
    cyl("tbl_leg", (1.42, 1.40, 0.33), 0.04, 0.66, wood)
    cyl("t_lamp", (1.44, 1.42, 0.88), 0.16, 0.24, emit_mat("soft_rose", (1.0, 0.74, 0.54), 3.2))
    plant("p_cam1", -1.52, 1.48, 0, 1.12, pot_c=(0.45, 0.32, 0.38), leaf_c=(0.10, 0.28, 0.18))
    dust_motes(33, 18, (-1.8, 1.8), (0.0, 2.0), (0.6, 2.8), (0.76, 0.78, 1.0), 0.6)

    add_light("POINT", (1.38, 1.30, 0.98), 95, (1.0, 0.70, 0.50), size=0.35)
    add_light("AREA", (0, 3.2, 2.4), 135, (0.58, 0.62, 1.0), (math.radians(-62), 0, 0), 2.8)
    add_light("AREA", (-0.5, -2.5, 2.8), 75, (0.68, 0.62, 0.86), (math.radians(52), 0, 0), 3.2)
    add_cam((-0.05, -3.45, 1.50), (0.0, 1.8, 1.38), lens=26, fstop=4.4)
    render_out("bg_s3_camille_quiet.jpg")

# ---------- PLATE 4: Warm amber Pinoy cafe corner at dusk ----------
def plate_s4():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=0.20)
    set_world(sc, (0.20, 0.14, 0.14), 0.35, 0.008, (0.95, 0.66, 0.42))
    floor = tex_mat("floor", (0.22, 0.16, 0.13), (0.33, 0.24, 0.19), 5, 0.25)
    wall = tex_mat("wall", (0.54, 0.37, 0.25), (0.66, 0.47, 0.32), 4, 0.20)
    wood = tex_mat("wood", (0.24, 0.13, 0.07), (0.36, 0.20, 0.11), 5, 0.22)
    ceil = tex_mat("ceil", (0.26, 0.17, 0.12), (0.34, 0.22, 0.15), 4, 0.18)
    metal = mat("metal", (0.14, 0.14, 0.17), 0.4, 0.7)

    # Full interior cafe shell (no blue sky strip!)
    box("floor", (0, 0, -0.05), (12, 10, 0.1), floor)
    box("ceil", (0, 0, 4.9), (12, 10, 0.2), ceil)
    for by in (-0.8, 0.8, 2.2):
        box(f"beam_{by}", (0, by, 4.55), (10, 0.22, 0.24), wood)
    box("back_w", (0, 2.75, 2.45), (10.5, 0.25, 5.1), wall)
    # Warm wood counter + espresso machine + pastry dome
    box("counter", (0, 1.92, 0.55), (5.2, 0.72, 1.1), wood)
    box("ctop", (0, 1.90, 1.12), (5.38, 0.86, 0.08), mat("cream", (0.90, 0.82, 0.68)))
    box("esp_body", (-0.85, 1.90, 1.38), (0.58, 0.42, 0.44), metal)
    cyl("esp_cup", (-0.85, 1.66, 1.23), 0.05, 0.10, mat("ec", (0.96,0.92,0.86)))
    cyl("p_plate", (0.85, 1.88, 1.18), 0.22, 0.04, mat("pl", (0.94,0.90,0.82)))
    ball("p_dome", (0.85, 1.88, 1.25), (0.14, 0.14, 0.10), mat("pd", (0.80,0.52,0.24)))

    # Awning mounted neatly ABOVE menu sign, string lights hanging BELOW it!
    box("awning", (0, 2.15, 3.22), (7.6, 1.15, 0.14), mat("awn", (0.54, 0.17, 0.18)), (math.radians(18), 0, 0))
    box("menu_fr", (0, 2.60, 2.15), (2.26, 0.08, 0.94), wood)
    box("menu", (0, 2.57, 2.15), (2.10, 0.06, 0.80), mat("slate", (0.10, 0.13, 0.14)))
    sign_text("KAPE & KWENTO", (0, 2.52, 2.28), 0.19, (0.98, 0.86, 0.54))
    sign_text("OPEN GABI-GABI", (0, 2.52, 1.98), 0.105, (0.88, 0.90, 0.92))
    bulb_m = emit_mat("bulb", (1.0, 0.80, 0.42), 4.2)
    pts = []
    for i in range(9):
        t = i / 8.0
        bx = -2.4 + t * 4.8
        bz = 2.90 - math.sin(t * math.pi) * 0.22
        ball(f"blb{i}", (bx, 1.35, bz), (0.055, 0.055, 0.072), bulb_m, 10, 8)
        if i > 0:
            p0 = pts[-1]; p1 = (bx, 1.35, bz)
            mid = ((p0[0]+p1[0])/2, 1.35, (p0[2]+p1[2])/2 + 0.05)
            dvec = Vector(p1) - Vector(p0)
            cyl(f"w_{i}", mid, 0.008, dvec.length, metal, 6, dvec.to_track_quat("Z","Y").to_euler())
        pts.append((bx, 1.35, bz))

    # Visible round cafe tables INSIDE portrait frame + mugs
    for tx in (-1.32, 1.32):
        cyl(f"ct_{tx}", (tx, 0.92, 0.72), 0.36, 0.055, wood)
        cyl(f"cl_{tx}", (tx, 0.92, 0.36), 0.04, 0.72, metal)
        cyl(f"cb_{tx}", (tx, 0.92, 0.025), 0.20, 0.05, metal)
        cyl(f"cup_{tx}", (tx + (0.10 if tx < 0 else -0.10), 0.90, 0.80), 0.055, 0.11, mat("cup",(0.94,0.90,0.84)))
    plant("pc1", -1.98, 1.72, 0, 0.98)
    plant("pc2", 1.98, 1.72, 0, 0.98)
    dust_motes(44, 24, (-2.2, 2.2), (0.0, 2.0), (0.6, 2.9), (1.0, 0.84, 0.56), 0.8)

    add_light("AREA", (0, -2.5, 3.2), 165, (1.0, 0.78, 0.56), (math.radians(52), 0, 0), 3.6)
    add_light("POINT", (-1.1, 1.15, 2.68), 95, (1.0, 0.74, 0.40), size=0.4)
    add_light("POINT", (1.1, 1.15, 2.68), 95, (1.0, 0.74, 0.40), size=0.4)
    add_cam((0.0, -3.75, 1.56), (0.0, 1.8, 1.44), lens=26, fstop=4.8)
    render_out("bg_s4_cafe_dusk.jpg")

# ---------- PLATE 5: Golden-hour Pinoy baywalk / sunset bench ----------
def plate_s5():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=0.05)
    set_world(sc, (0.45, 0.24, 0.18), 0.28, 0.009, (1.0, 0.68, 0.40), aniso=0.6)
    # Rich height-mapped golden sunset gradient backdrop!
    sky_plane_backdrop((1.0, 0.50, 0.22), (0.94, 0.44, 0.36), (0.20, 0.22, 0.48), y=26.0, w=48.0, z0=0.0, z1=20.0, strength=1.18)

    stone = tex_mat("stone", (0.50, 0.36, 0.26), (0.64, 0.48, 0.34), 5, 0.26)
    wood = tex_mat("wood", (0.28, 0.14, 0.07), (0.42, 0.23, 0.11), 5, 0.22)
    sea_m = mat("sea", (0.34, 0.28, 0.40), 0.18, 0.85)
    grass = tex_mat("grass", (0.14, 0.26, 0.10), (0.24, 0.38, 0.14), 8, 0.25)
    iron = mat("iron", (0.12, 0.12, 0.15), 0.5)
    cloud_m = emit_mat("cloud_s", (1.0, 0.78, 0.56), 0.90)

    # Stone promenade + bay water + distant city silhouette across the bay
    box("prom", (0, -0.5, -0.05), (16, 7.5, 0.1), stone)
    box("grassL", (-3.8, 2.2, 0.02), (3.8, 2.4, 0.14), grass)
    box("grassR", (3.8, 2.2, 0.02), (3.8, 2.4, 0.14), grass)
    box("sea", (0, 14, -0.35), (42, 24, 0.1), sea_m)
    # Warm golden sun reflection path on the baywater
    refl = box("sun_refl", (0.0, 10.5, -0.28), (1.8, 12.0, 0.04), emit_mat("srf", (1.0, 0.70, 0.34), 0.95))
    try: refl.visible_shadow = False
    except Exception: pass
    # Low seawall railing
    box("rail", (0, 3.1, 0.44), (16, 0.30, 0.88), tex_mat("rw",(0.44,0.36,0.30),(0.58,0.48,0.39),4,0.22))
    box("rail_top", (0, 3.1, 0.90), (16, 0.38, 0.07), tex_mat("rwt",(0.54,0.45,0.38),(0.66,0.56,0.46),4,0.16))
    # Glowing low golden sunset disc cleanly above seawall
    sun_d = ball("sun_disc", (0.0, 23.0, 3.3), (2.5, 0.6, 2.5), emit_mat("sun_em", (1.0, 0.84, 0.46), 4.6), 28, 18)
    try: sun_d.visible_shadow = False
    except Exception: pass
    # Soft sunset clouds
    cloud_cluster("sc1", -3.4, 21.0, 8.2, 1.8, cloud_m)
    cloud_cluster("sc2", 3.6, 22.0, 9.6, 2.0, cloud_m)

    # Distant Manila bay silhouette far left/right (keeps sun unblocked!)
    for i, (bx, bh) in enumerate([(-6.5, 2.8), (-4.8, 3.6), (-3.6, 2.1), (3.8, 2.4), (5.2, 3.8), (6.8, 2.6)]):
        box(f"bsil_{i}", (bx, 21.5, bh/2 - 0.3), (1.3, 1.2, bh), mat(f"bsm{i}", (0.24, 0.16, 0.24)))

    # Proper grounded baywalk bench WITH vertical backrest support posts!
    box("b_seat", (0, 1.45, 0.48), (2.3, 0.55, 0.08), wood)
    box("b_back", (0, 1.72, 0.92), (2.3, 0.08, 0.44), wood, (-0.12, 0, 0))
    for lx in (-0.98, 0.98):
        box(f"bl_{lx}", (lx, 1.45, 0.24), (0.10, 0.50, 0.48), iron)
        box(f"bsup_{lx}", (lx, 1.70, 0.72), (0.09, 0.09, 0.56), iron, (-0.12, 0, 0))

    # Park lamp posts & lush flanking trees pulled INSIDE portrait frame!
    for lx in (-1.68, 1.68):
        cyl(f"lp_{lx}", (lx, 2.45, 1.55), 0.05, 3.1, iron)
        ball(f"lg_{lx}", (lx, 2.45, 3.18), (0.19, 0.19, 0.21), emit_mat("glw",(1.0,0.80,0.42),3.8), 14, 10)
    for tx in (-2.42, 2.42):
        cyl(f"tr_{tx}", (tx, 2.25, 1.15), 0.14, 2.3, wood)
        lm = tex_mat(f"tlf_{tx}", (0.08, 0.22, 0.08), (0.16, 0.34, 0.10), 7, 0.35)
        for j, (ox, oz, r) in enumerate([(0, 2.55, 0.92), (-0.55, 2.35, 0.62), (0.55, 2.38, 0.62), (0, 2.88, 0.64)]):
            ball(f"cn_{tx}_{j}", (tx + ox, 2.25, oz), (r, r*0.8, r*0.72), lm, 14, 10)

    # Foreground grass tufts softly framing corners
    rnd = random.Random(55)
    glm = tex_mat("fgg", (0.12, 0.28, 0.09), (0.20, 0.38, 0.12), 7, 0.3)
    for i in range(18):
        gx = rnd.uniform(-2.6, 2.6)
        if abs(gx) < 1.25: continue
        cone(f"fg_{i}", (gx, rnd.uniform(-2.4, -1.6), 0.22), 0.10, 0.01, 0.44, glm, 6, (rnd.uniform(-0.2,0.2), rnd.uniform(-0.2,0.2), 0))

    dust_motes(55, 36, (-2.6, 2.6), (-1.2, 3.0), (0.4, 3.2), (1.0, 0.84, 0.48), 1.0)
    add_light("SUN", (0, 10, 5), 3.4, (1.0, 0.68, 0.36), (math.radians(72), 0, 0))
    add_light("AREA", (0, -3.5, 3.2), 125, (1.0, 0.82, 0.58), (math.radians(52), 0, 0), 4.0)
    add_cam((0.0, -4.15, 1.56), (0.0, 1.6, 1.48), lens=26, fstop=4.6)
    render_out("bg_s5_sunset_bench.jpg")

for name, fn in [("s1", plate_s1), ("s2", plate_s2), ("s3", plate_s3), ("s4", plate_s4), ("s5", plate_s5)]:
    if want(name):
        fn()
print("ALL REQUESTED PLATES DONE")
