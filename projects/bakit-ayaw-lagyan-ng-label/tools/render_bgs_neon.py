# BRAND-NEW "Neon Midnight Manila" Pinoy Blender Eevee 3D Background Plates (v2 — high-contrast polish)
# for "Bakit Ayaw Nating Lagyan Ng Label?" (Situationship)
# ZERO reuse of Avoidant GF / Ikaw / Assurance / Mahal rooms, cafes, or park benches!
import bpy, os, math, random
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.path.join(HERE, ".."))
OUT = os.path.join(PROJ, "web", "bg")
os.makedirs(OUT, exist_ok=True)
FONT_PATH = os.path.abspath(os.path.join(PROJ, "web", "fonts", "LilitaOne.ttf"))

PCT = int(os.environ.get("BG_PCT", "65"))
SAMPLES = int(os.environ.get("BG_SAMPLES", "24"))
ONLY = set(x.strip() for x in os.environ.get("BG_ONLY", "").split(",") if x.strip())

def want(name):
    return (not ONLY) or (name in ONLY) or any(name.startswith(o) for o in ONLY)

def clear_scene():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m, do_unlink=True)
    for mat_ in list(bpy.data.materials): bpy.data.materials.remove(mat_, do_unlink=True)
    for w in list(bpy.data.worlds): bpy.data.worlds.remove(w, do_unlink=True)
    for c in list(bpy.data.curves): bpy.data.curves.remove(c, do_unlink=True)

def setup_render(sc, exposure=-0.28, bloom=0.14):
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x = 1080
    sc.render.resolution_y = 1920
    sc.render.resolution_percentage = PCT
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 93
    try: sc.eevee.taa_render_samples = SAMPLES
    except Exception: pass
    try:
        sc.eevee.use_gtao = True
        sc.eevee.gtao_distance = 0.70
        sc.eevee.use_bloom = True
        sc.eevee.bloom_threshold = 0.90
        sc.eevee.bloom_intensity = bloom
        sc.eevee.bloom_radius = 5.5
        sc.eevee.use_ssr = True
        sc.eevee.use_ssr_refraction = False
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
        bpy.context.view_layer.use_freestyle = False
    except Exception: pass

def set_world(sc, col, strength=0.18, fog_density=0.0, fog_col=(0.08, 0.12, 0.25), aniso=0.55):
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

def mat(name, rgb, rough=0.72, spec=0.45, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1)
    bs.inputs["Roughness"].default_value = rough
    bs.inputs["Metallic"].default_value = metal
    try: bs.inputs["Specular IOR Level"].default_value = spec
    except Exception: pass
    return m

def wet_mat(name, c1, c2, scale=8.0, rough_lo=0.05, rough_hi=0.28, bump=0.10, metal=0.08):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
    bs.inputs["Metallic"].default_value = metal
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale; noise.inputs["Detail"].default_value = 6.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*c1, 1)
    ramp.color_ramp.elements[1].color = (*c2, 1)
    rr = nt.nodes.new("ShaderNodeMapRange")
    rr.inputs["From Min"].default_value = 0.28; rr.inputs["From Max"].default_value = 0.72
    rr.inputs["To Min"].default_value = rough_lo; rr.inputs["To Max"].default_value = rough_hi
    bn = nt.nodes.new("ShaderNodeBump"); bn.inputs["Strength"].default_value = bump; bn.inputs["Distance"].default_value = 0.02
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bs.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], rr.inputs["Value"])
    nt.links.new(rr.outputs["Result"], bs.inputs["Roughness"])
    nt.links.new(noise.outputs["Fac"], bn.inputs["Height"])
    nt.links.new(bn.outputs["Normal"], bs.inputs["Normal"])
    return m

def tile_mat(name, c_tile, c_grout, scale=3.2, rough=0.22):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
    bs.inputs["Roughness"].default_value = rough
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Scale"].default_value = scale
    br.inputs["Mortar Size"].default_value = 0.025
    br.inputs["Color1"].default_value = (*c_tile, 1)
    br.inputs["Color2"].default_value = (*(v * 0.80 for v in c_tile), 1)
    br.inputs["Mortar"].default_value = (*c_grout, 1)
    br.inputs["Row Height"].default_value = 0.5
    br.inputs["Brick Width"].default_value = 0.5
    bn = nt.nodes.new("ShaderNodeBump"); bn.inputs["Strength"].default_value = 0.14; bn.inputs["Distance"].default_value = 0.015
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], bs.inputs["Base Color"])
    nt.links.new(br.outputs["Fac"], bn.inputs["Height"])
    nt.links.new(bn.outputs["Normal"], bs.inputs["Normal"])
    return m

def emit_mat(name, rgb, strength=1.8):
    m = bpy.data.materials.new(name); m.use_nodes = True
    try: m.shadow_method = "NONE"
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*rgb, 1)
    em.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m

def sky_plane_grad(name, loc, size_xy, stops, strength=1.15):
    """Tall gradient backdrop plane so top frame NEVER clips into empty void."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=(math.pi / 2, 0, 0))
    o = bpy.context.active_object; o.name = name; o.scale = (size_xy[0], size_xy[1], 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    m = bpy.data.materials.new(name + "_m"); m.use_nodes = True
    try: m.shadow_method = "NONE"
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = stops[0][0], (*stops[0][1], 1)
    els[1].position, els[1].color = stops[-1][0], (*stops[-1][1], 1)
    for pos, col in stops[1:-1]:
        e = els.new(pos); e.color = (*col, 1)
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Y"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    o.data.materials.append(m)
    o.visible_shadow = False
    return o

def glass_mat(name, rgb=(0.20, 0.55, 0.78), alpha=0.22):
    m = bpy.data.materials.new(name); m.use_nodes = True
    m.blend_method = "BLEND"
    try: m.shadow_method = "NONE"
    except Exception: pass
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1)
    bs.inputs["Roughness"].default_value = 0.08
    bs.inputs["Alpha"].default_value = alpha
    return m

def box(name, loc, dims, m, rot=(0, 0, 0), bev=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev > 0:
        mod = o.modifiers.new("b", "BEVEL"); mod.width = bev; mod.segments = 2
    o.data.materials.append(m)
    return o

def cyl(name, loc, r, h, m, rot=(0, 0, 0), verts=16):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(m)
    return o

def sphere(name, loc, r, m, scale=(1, 1, 1), segs=18):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=12, radius=r, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(m)
    return o

def text3d(name, body, loc, size, m, rot=(math.pi / 2, 0, 0), align="CENTER", extrude=0.015):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    o.data.body = body; o.data.size = size; o.data.align_x = align; o.data.align_y = "CENTER"
    o.data.extrude = extrude
    if os.path.exists(FONT_PATH):
        try: o.data.font = bpy.data.fonts.load(FONT_PATH, check_existing=True)
        except Exception: pass
    o.data.materials.append(m)
    o.visible_shadow = False
    return o

def area_light(name, loc, rot, color, energy, size=1.5):
    bpy.ops.object.light_add(type="AREA", location=loc, rotation=rot)
    l = bpy.context.active_object; l.name = name
    l.data.color = color; l.data.energy = energy; l.data.size = size
    return l

def point_light(name, loc, color, energy, radius=0.25):
    bpy.ops.object.light_add(type="POINT", location=loc)
    l = bpy.context.active_object; l.name = name
    l.data.color = color; l.data.energy = energy; l.data.shadow_soft_size = radius
    return l

def cam(loc, target, lens=31, dof_dist=None, fstop=2.8):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.active_object
    d = Vector(target) - Vector(loc)
    c.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    c.data.lens = lens
    c.data.clip_end = 250
    if dof_dist:
        c.data.dof.use_dof = True
        c.data.dof.focus_distance = dof_dist
        c.data.dof.aperture_fstop = fstop
    bpy.context.scene.camera = c
    return c

def render(sc, fname):
    sc.render.filepath = os.path.join(OUT, fname)
    bpy.ops.render.render(write_still=True)
    print("RENDERED", fname)

def string_bulbs(prefix, p0, p1, sag, n, glow_m, cord_m):
    pts = []
    for i in range(n):
        t = i / (n - 1)
        x = p0[0] + (p1[0] - p0[0]) * t
        y = p0[1] + (p1[1] - p0[1]) * t
        z = p0[2] + (p1[2] - p0[2]) * t - math.sin(t * math.pi) * sag
        pts.append((x, y, z))
        sphere(f"{prefix}_b{i}", (x, y, z - 0.045), 0.050, glow_m, segs=12)
    curve_data = bpy.data.curves.new(prefix + "_c", "CURVE")
    curve_data.dimensions = "3D"; curve_data.bevel_depth = 0.011
    sp = curve_data.splines.new("POLY"); sp.points.add(len(pts) - 1)
    for i, (x, y, z) in enumerate(pts): sp.points[i].co = (x, y, z, 1)
    ob = bpy.data.objects.new(prefix + "_wire", curve_data)
    bpy.context.collection.objects.link(ob); ob.data.materials.append(cord_m)

def palm_pot(prefix, x, y, z, scale=1.0):
    """Crisp tropical balcony palm/monstera fronds (not mint balls!)."""
    pot_m = mat(prefix + "_pot", (0.12, 0.14, 0.20), rough=0.42)
    stem_m = mat(prefix + "_st", (0.04, 0.20, 0.11), rough=0.55)
    leaf_m = mat(prefix + "_lf", (0.03, 0.26, 0.14), rough=0.38)
    cyl(prefix + "_p", (x, y, z + 0.24 * scale), 0.23 * scale, 0.48 * scale, pot_m)
    for i in range(9):
        a = i * math.pi * 2 / 9
        tilt = 0.35 + (i % 3) * 0.20
        lx = x + math.cos(a) * 0.24 * scale
        ly = y + math.sin(a) * 0.20 * scale
        lz = z + (0.68 + (i % 3) * 0.16) * scale
        box(f"{prefix}_stm{i}", (x + math.cos(a) * 0.10 * scale, y + math.sin(a) * 0.08 * scale, z + 0.52 * scale),
            (0.025 * scale, 0.025 * scale, 0.36 * scale), stem_m, rot=(math.sin(a) * 0.4, -math.cos(a) * 0.4, 0))
        sphere(f"{prefix}_fr{i}", (lx, ly, lz), 0.12 * scale, leaf_m,
               scale=(0.7, 2.2, 0.18), segs=10).rotation_euler = (tilt, 0, a - math.pi / 2)

def add_skyline(prefix, y_min=11.5, y_max=22.0, n=17, x_span=9.8, seed=101, h_min=4.8, h_max=12.4):
    rng = random.Random(seed)
    win_cols = [
        emit_mat(f"{prefix}_wc1", (1.0, 0.72, 0.28), 2.4),   # rich amber
        emit_mat(f"{prefix}_wc2", (0.14, 0.88, 1.0), 2.6),   # electric cyan
        emit_mat(f"{prefix}_wc3", (1.0, 0.20, 0.52), 2.4),   # hot coral-magenta
    ]
    tw_m1 = mat(f"{prefix}_tw1", (0.03, 0.04, 0.11), rough=0.45)
    tw_m2 = mat(f"{prefix}_tw2", (0.05, 0.06, 0.16), rough=0.40)
    beacon_m = emit_mat(f"{prefix}_bc", (1.0, 0.14, 0.24), 4.0)
    for i in range(n):
        bx = -x_span + i * (2 * x_span / max(1, n - 1)) + rng.uniform(-0.2, 0.2)
        by = rng.uniform(y_min, y_max)
        bw = rng.uniform(1.1, 2.2)
        bh = rng.uniform(h_min, h_max)
        box(f"{prefix}_tw_{i}", (bx, by, bh / 2 - 1.2), (bw, 1.4, bh), tw_m1 if i % 2 else tw_m2)
        if i % 3 == 0:
            box(f"{prefix}_cr_{i}", (bx, by - 0.72, bh - 1.45), (bw * 0.9, 0.06, 0.14), win_cols[i % 3])
        if i % 4 == 1:
            sphere(f"{prefix}_bcn_{i}", (bx, by, bh - 1.05), 0.10, beacon_m, segs=8)
        for wy in range(int((bh - 1.8) / 0.72)):
            for wx in (-0.32, 0.0, 0.32):
                if rng.random() < 0.52:
                    box(f"{prefix}_w_{i}_{wy}_{wx}", (bx + wx * bw, by - 0.72, 0.8 + wy * 0.68),
                        (0.16 * bw, 0.04, 0.22), rng.choice(win_cols))

# ==============================================================================
# 1. bg_s1_rooftop_city.jpg — Manila Condo Rooftop Deck at Blue-Hour Neon Skyline
# ==============================================================================
def build_s1_rooftop():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=-0.22, bloom=0.14)
    set_world(sc, (0.03, 0.05, 0.18), strength=0.20, fog_density=0.0025, fog_col=(0.24, 0.12, 0.42))

    # Tall vivid cobalt -> violet -> hot magenta -> sunset coral backdrop (NO top black gap!)
    sky_plane_grad("sky", (0, 28, 12.0), (72, 46), [
        (0.00, (0.98, 0.24, 0.36)),
        (0.18, (0.64, 0.14, 0.52)),
        (0.42, (0.10, 0.16, 0.52)),
        (0.75, (0.02, 0.04, 0.18)),
        (1.00, (0.01, 0.02, 0.10)),
    ], strength=1.25)

    floor_m = tile_mat("slate", (0.07, 0.09, 0.15), (0.02, 0.03, 0.06), scale=2.2, rough=0.18)
    box("deck", (0, 0.5, -0.10), (14, 12, 0.2), floor_m)
    par_m = mat("par", (0.12, 0.14, 0.22), rough=0.52)
    steel_m = mat("st", (0.52, 0.58, 0.68), rough=0.26, metal=0.88)
    box("parapet", (0, 3.6, 0.24), (12, 0.34, 0.48), par_m)
    box("toprail", (0, 3.6, 1.32), (12, 0.09, 0.06), steel_m)
    box("glass", (0, 3.6, 0.88), (11.6, 0.03, 0.78), glass_mat("gl", (0.18, 0.62, 0.88), 0.18))
    for px in [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5]:
        box(f"rp{px}", (px, 3.6, 0.88), (0.07, 0.07, 0.88), steel_m)

    add_skyline("rf")

    pole_m = mat("pole", (0.06, 0.08, 0.12), rough=0.35, metal=0.75)
    bulb_m = emit_mat("eb", (1.0, 0.76, 0.36), 3.6)
    cyl("pl_l", (-2.65, 2.4, 2.2), 0.045, 4.4, pole_m)
    cyl("pl_r", (2.65, 2.4, 2.2), 0.045, 4.4, pole_m)
    string_bulbs("rf1", (-2.65, 2.4, 3.85), (2.65, 2.4, 3.85), 0.42, 9, bulb_m, pole_m)
    string_bulbs("rf2", (-2.65, 2.4, 3.30), (2.65, 2.4, 3.30), 0.34, 7, bulb_m, pole_m)

    box("rseat", (-1.85, 1.35, 0.46), (1.15, 0.46, 0.08), mat("wd", (0.34, 0.18, 0.11), rough=0.45))
    box("rleg1", (-2.28, 1.35, 0.22), (0.08, 0.38, 0.44), pole_m)
    box("rleg2", (-1.42, 1.35, 0.22), (0.08, 0.38, 0.44), pole_m)
    palm_pot("plt_l", -1.95, 2.85, 0.0, 0.92)
    palm_pot("plt_r", 1.95, 2.85, 0.0, 1.00)

    box("neon_rail", (0, 3.42, 0.50), (10.5, 0.04, 0.04), emit_mat("nr", (0.10, 0.90, 1.0), 3.0))

    area_light("key_warm", (3.2, -1.8, 3.8), (math.radians(52), 0, math.radians(38)), (1.0, 0.42, 0.48), 240, 2.8)
    area_light("rim_cyan", (-3.5, 1.2, 3.2), (math.radians(60), 0, math.radians(-52)), (0.16, 0.86, 1.0), 260, 2.8)
    point_light("bulb_glow", (0, 2.1, 3.3), (1.0, 0.74, 0.34), 120, 0.6)

    cam((0, -4.6, 1.48), (0, 4.0, 1.85), lens=31, dof_dist=8.0, fstop=2.8)
    render(sc, "bg_s1_rooftop_city.jpg")

# ==============================================================================
# 2. bg_s2_mrt_overpass.jpg — EDSA / Manila Steel Footbridge Overpass at Night
# ==============================================================================
def build_s2_overpass():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=-0.26, bloom=0.14)
    set_world(sc, (0.02, 0.05, 0.14), strength=0.18, fog_density=0.003, fog_col=(0.08, 0.20, 0.38))

    sky_plane_grad("sky", (0, 34, 13.0), (76, 48), [
        (0.00, (0.10, 0.28, 0.52)),
        (0.28, (0.04, 0.12, 0.34)),
        (0.60, (0.02, 0.05, 0.18)),
        (1.00, (0.01, 0.02, 0.08)),
    ], strength=1.15)

    sphere("moon", (4.0, 28, 10.6), 1.30, emit_mat("mn", (0.86, 0.94, 1.0), 2.4), segs=24)
    # Distant Manila night skyline behind highway!
    add_skyline("ov", y_min=20.0, y_max=29.0, n=14, x_span=11.0, seed=202, h_min=4.2, h_max=10.2)

    walk_m = wet_mat("wlk", (0.07, 0.09, 0.14), (0.11, 0.13, 0.20), scale=7.0, rough_lo=0.12, rough_hi=0.38)
    box("walkway", (0, 4.0, -0.1), (4.6, 20, 0.2), walk_m)
    yell_m = emit_mat("yl", (1.0, 0.72, 0.12), 1.4)
    for sx in (-1.92, 1.92):
        box(f"st_{sx}", (sx, 4.0, 0.01), (0.10, 20, 0.02), yell_m)

    # Start truss ribs further down the bridge so top frame stays wide open & crisp!
    truss_m = mat("tr", (0.07, 0.24, 0.32), rough=0.36, metal=0.76)
    rail_m = mat("rl", (0.24, 0.32, 0.42), rough=0.30, metal=0.82)
    cyan_led = emit_mat("cl", (0.20, 0.92, 1.0), 3.0)
    warm_led = emit_mat("wl", (1.0, 0.72, 0.36), 2.8)
    for i in range(5):
        y = 1.6 + i * 2.55
        for sx in (-2.25, 2.25):
            box(f"col_{i}_{sx}", (sx, y, 1.85), (0.15, 0.15, 3.7), truss_m)
        box(f"beam_{i}", (0, y, 3.65), (4.65, 0.16, 0.18), truss_m)
        box(f"led_{i}", (0, y, 3.50), (2.2, 0.08, 0.06), cyan_led if i % 2 else warm_led)
    for sx in (-2.18, 2.18):
        for hz in (0.55, 0.95, 1.28):
            box(f"hr_{sx}_{hz}", (sx, 4.0, hz), (0.06, 20, 0.06), rail_m)

    road_m = wet_mat("rd", (0.02, 0.03, 0.05), (0.04, 0.05, 0.08), scale=5.0, rough_lo=0.05, rough_hi=0.20)
    box("road", (0, 12, -2.5), (28, 42, 0.2), road_m)
    rng = random.Random(202)
    red_m = emit_mat("tr_r", (1.0, 0.10, 0.22), 4.5)
    gold_m = emit_mat("tr_g", (1.0, 0.80, 0.32), 4.5)
    for k in range(18):
        box(f"rt_{k}", (rng.uniform(-7.2, -1.6), rng.uniform(4, 24), -2.32), (0.11, rng.uniform(2.2, 5.2), 0.06), red_m)
        box(f"gt_{k}", (rng.uniform(1.6, 7.2), rng.uniform(4, 24), -2.32), (0.11, rng.uniform(2.2, 5.2), 0.06), gold_m)

    # Clear unobstructed neon billboards above the overpass roofline!
    box("bb_l", (-3.8, 17.0, 6.2), (3.1, 0.25, 1.45), mat("bbf1", (0.06, 0.04, 0.10)))
    box("bb_l_gl", (-3.8, 16.85, 6.2), (2.88, 0.04, 1.24), emit_mat("bb1", (0.98, 0.16, 0.44), 1.9))
    text3d("bb_lt", "INGAT", (-3.8, 16.78, 6.2), 0.62, emit_mat("wt1", (1, 1, 1), 1.8))

    box("bb_r", (3.8, 18.2, 7.65), (3.2, 0.25, 1.50), mat("bbf2", (0.03, 0.08, 0.14)))
    box("bb_r_gl", (3.8, 18.05, 7.65), (2.98, 0.04, 1.28), emit_mat("bb2", (0.08, 0.82, 1.0), 1.9))
    text3d("bb_rt", "BYAHE", (3.8, 17.98, 7.65), 0.58, emit_mat("wt2", (0.02, 0.04, 0.10), 0.5))

    area_light("ov_c", (-2.6, 1.8, 3.2), (math.radians(55), 0, math.radians(-40)), (0.18, 0.88, 1.0), 260, 2.4)
    area_light("ov_p", (2.8, 1.4, 3.2), (math.radians(55), 0, math.radians(40)), (1.0, 0.24, 0.50), 240, 2.4)
    point_light("ov_w", (0, -0.4, 3.2), (1.0, 0.78, 0.42), 120, 0.5)

    cam((0, -4.4, 1.55), (0, 6.0, 1.80), lens=30, dof_dist=7.5, fstop=2.8)
    render(sc, "bg_s2_mrt_overpass.jpg")

# ==============================================================================
# 3. bg_s3_convenience_night.jpg — Rainy 24/7 Pinoy Convenience Store ("7-TWENTY")
# ==============================================================================
def build_s3_convenience():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=-0.38, bloom=0.14)
    set_world(sc, (0.02, 0.04, 0.10), strength=0.14, fog_density=0.002, fog_col=(0.06, 0.14, 0.24))

    sky_plane_grad("sky", (0, 18, 11.0), (48, 38), [
        (0.00, (0.06, 0.18, 0.34)),
        (0.35, (0.03, 0.07, 0.18)),
        (1.00, (0.01, 0.02, 0.07)),
    ], strength=1.05)

    asph_m = wet_mat("asph", (0.02, 0.03, 0.05), (0.05, 0.07, 0.11), scale=9.0, rough_lo=0.04, rough_hi=0.16)
    walk_m = wet_mat("swlk", (0.08, 0.10, 0.14), (0.14, 0.17, 0.23), scale=5.5, rough_lo=0.06, rough_hi=0.22)
    box("road", (0, -2.5, -0.16), (22, 10, 0.2), asph_m)
    box("sidewalk", (0, 2.2, -0.02), (18, 6.2, 0.24), walk_m)
    box("curb", (0, -0.88, 0.02), (18, 0.22, 0.18), mat("cb", (0.86, 0.62, 0.08), rough=0.45))

    # Store shell + darker night upper brick fascia
    wall_m = mat("cw", (0.07, 0.09, 0.14), rough=0.65)
    box("bldg", (0, 5.2, 2.8), (12, 3.0, 5.6), wall_m)
    # Crisp fluorescent mint interior (controlled emit so shelves pop vividly!)
    box("int_glow", (0, 4.10, 1.55), (6.4, 0.08, 2.6), emit_mat("ig", (0.48, 0.88, 0.80), 1.15))
    rng = random.Random(303)
    sh_cols = [(0.92, 0.18, 0.20), (0.98, 0.68, 0.08), (0.10, 0.62, 0.90), (0.14, 0.78, 0.34), (0.92, 0.28, 0.68)]
    for sy in (0.95, 1.45, 1.95):
        box(f"sh_{sy}", (0, 3.88, sy), (5.8, 0.26, 0.06), mat(f"shm_{sy}", (0.12, 0.16, 0.22)))
        for sx in range(13):
            c = rng.choice(sh_cols)
            box(f"pr_{sy}_{sx}", (-2.55 + sx * 0.42, 3.78, sy + 0.14), (0.28, 0.16, 0.24), emit_mat(f"pm_{sy}_{sx}", c, 0.85))

    alum_m = mat("al", (0.40, 0.46, 0.54), rough=0.25, metal=0.82)
    for mx in (-3.1, -1.55, 0.0, 1.55, 3.1):
        box(f"mul_{mx}", (mx, 3.68, 1.55), (0.08, 0.10, 2.65), alum_m)
    box("mul_bot", (0, 3.68, 0.28), (6.4, 0.14, 0.56), mat("kick", (0.08, 0.11, 0.16)))

    # Bold high-contrast iconic 3-stripe convenience store fascia sign!
    box("awn_top", (0, 3.30, 3.35), (8.2, 0.92, 0.22), emit_mat("s_org", (0.98, 0.30, 0.04), 2.0))
    box("awn_mid", (0, 3.28, 3.06), (8.2, 0.92, 0.38), emit_mat("s_wht", (0.96, 0.98, 1.0), 1.6))
    box("awn_bot", (0, 3.30, 2.77), (8.2, 0.92, 0.20), emit_mat("s_grn", (0.02, 0.52, 0.24), 2.0))
    text3d("st_name", "7-TWENTY", (-0.52, 2.80, 3.07), 0.36, emit_mat("tn", (0.02, 0.24, 0.12), 0.35), align="CENTER")
    text3d("st_24", "24/7", (1.28, 2.80, 3.07), 0.30, emit_mat("t24", (0.78, 0.10, 0.04), 0.45), align="CENTER")

    # Side props brought clearly inside the 9:16 portrait frame!
    cyl("bin", (-1.45, 2.55, 0.42), 0.21, 0.84, mat("bn", (0.68, 0.10, 0.12), rough=0.35))
    box("stool_t", (1.38, 2.45, 0.46), (0.48, 0.44, 0.08), mat("stl", (0.06, 0.48, 0.62), rough=0.4))
    for lx in (-0.18, 0.18):
        for ly in (-0.16, 0.16):
            box(f"sl_{lx}_{ly}", (1.38 + lx, 2.45 + ly, 0.22), (0.05, 0.05, 0.44), mat("stll", (0.04, 0.38, 0.52)))
    # Glowing cyan ATM box visible right beside storefront
    box("atm", (1.92, 3.55, 1.35), (0.65, 0.45, 1.65), mat("atmb", (0.04, 0.16, 0.32), rough=0.3))
    box("atm_sc", (1.92, 3.31, 1.45), (0.44, 0.04, 0.36), emit_mat("atms", (0.14, 0.88, 1.0), 2.6))

    # Colored bounce lights reflecting NATURALLY off wet glossy sidewalk (NO fake flat rectangles!)
    area_light("store_fill", (0, 2.6, 2.5), (math.radians(78), 0, 0), (0.62, 1.0, 0.86), 190, 4.4)
    area_light("neon_o", (-1.6, 1.6, 2.8), (math.radians(52), 0, math.radians(-22)), (1.0, 0.36, 0.06), 240, 2.0)
    area_light("rim_b", (2.4, -1.2, 2.8), (math.radians(50), 0, math.radians(32)), (0.12, 0.72, 1.0), 220, 2.2)

    cam((0, -4.3, 1.44), (0, 3.5, 1.68), lens=30, dof_dist=7.6, fstop=2.8)
    render(sc, "bg_s3_convenience_night.jpg")

# ==============================================================================
# 4. bg_s4_streetfood_neon.jpg — Vibrant Pinoy Night Street-Food / Ihawan Alley
# ==============================================================================
def build_s4_streetfood():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=-0.24, bloom=0.14)
    set_world(sc, (0.03, 0.03, 0.12), strength=0.18, fog_density=0.0025, fog_col=(0.24, 0.08, 0.28))

    sky_plane_grad("sky", (0, 20, 11.5), (54, 42), [
        (0.00, (0.48, 0.08, 0.30)),
        (0.32, (0.14, 0.06, 0.28)),
        (1.00, (0.02, 0.02, 0.10)),
    ], strength=1.18)

    fl_m = wet_mat("alfl", (0.05, 0.04, 0.09), (0.11, 0.09, 0.15), scale=7.5, rough_lo=0.06, rough_hi=0.26)
    box("alley_fl", (0, 3.0, -0.10), (14, 22, 0.2), fl_m)

    box("wl_l", (-3.8, 5.0, 2.8), (1.0, 14, 5.6), mat("wll", (0.06, 0.24, 0.30), rough=0.72))
    box("wl_r", (3.8, 5.0, 2.8), (1.0, 14, 5.6), mat("wlr", (0.26, 0.08, 0.20), rough=0.72))
    tw_m = mat("atw", (0.03, 0.04, 0.11))
    box("dtw1", (-1.8, 13.5, 4.0), (2.4, 2.0, 8.0), tw_m)
    box("dtw2", (1.6, 14.5, 4.8), (2.6, 2.0, 9.6), tw_m)
    rng = random.Random(404)
    for k in range(16):
        col = rng.choice([(1.0, 0.68, 0.20), (1.0, 0.18, 0.48), (0.14, 0.88, 1.0)])
        sphere(f"bk_{k}", (rng.uniform(-2.6, 2.6), rng.uniform(11.8, 13.2), rng.uniform(1.6, 5.8)),
               rng.uniform(0.05, 0.11), emit_mat(f"bkm_{k}", col, 3.0), segs=10)

    cart_m = mat("crt", (0.56, 0.60, 0.68), rough=0.22, metal=0.86)
    box("cart_body", (0, 2.55, 0.55), (2.55, 0.95, 1.10), cart_m, bev=0.03)
    box("cart_trim", (0, 2.06, 0.52), (2.58, 0.06, 0.20), emit_mat("ct", (0.98, 0.14, 0.36), 2.2))
    # Rich crimson & golden striped canopy
    red_c = mat("can_r", (0.72, 0.05, 0.08), rough=0.52)
    yel_c = mat("can_y", (0.96, 0.58, 0.04), rough=0.52)
    for i in range(7):
        box(f"can_{i}", (-1.20 + i * 0.40, 2.45, 2.75), (0.40, 1.55, 0.10), red_c if i % 2 == 0 else yel_c, rot=(0.24, 0, 0))
    for sx in (-1.18, 1.18):
        cyl(f"cp_{sx}", (sx, 2.15, 1.88), 0.035, 1.65, mat("cpm", (0.22, 0.24, 0.28), metal=0.8))

    # Crisp dark-backed neon "IHAWAN" signboard with bright coral border & gold text!
    box("sf_rim", (0, 1.74, 3.00), (2.32, 0.10, 0.56), emit_mat("sfr", (1.0, 0.16, 0.42), 2.4))
    box("sf_in", (0, 1.69, 3.00), (2.16, 0.06, 0.44), mat("sfin", (0.04, 0.02, 0.08), rough=0.4))
    text3d("sf_tx", "IHAWAN", (0, 1.63, 3.01), 0.34, emit_mat("sft", (1.0, 0.88, 0.30), 2.2))

    # Sauce jars & warm grill glow
    for jx, jc in [(-0.70, (0.95, 0.52, 0.06)), (-0.40, (0.48, 0.14, 0.06)), (-0.10, (0.92, 0.12, 0.10))]:
        cyl(f"jar_{jx}", (jx, 2.38, 1.24), 0.085, 0.24, emit_mat(f"jm_{jx}", jc, 0.95))
    box("grill", (0.55, 2.35, 1.18), (0.85, 0.50, 0.14), emit_mat("gr", (1.0, 0.34, 0.04), 2.8))

    # Crates & monobloc stools pulled neatly inside portrait frame
    box("crate_l", (-1.62, 2.25, 0.32), (0.48, 0.40, 0.64), mat("cr_m", (0.78, 0.10, 0.12), rough=0.45))
    box("stool_r", (1.62, 2.15, 0.42), (0.46, 0.44, 0.08), mat("sr_m", (0.08, 0.64, 0.72), rough=0.4))
    for lx in (-0.16, 0.16):
        for ly in (-0.16, 0.16):
            box(f"srl_{lx}_{ly}", (1.62 + lx, 2.15 + ly, 0.21), (0.05, 0.05, 0.42), mat("srlm", (0.06, 0.50, 0.58)))

    bulb_m = emit_mat("sb", (1.0, 0.74, 0.28), 3.6)
    cord_m = mat("cd", (0.06, 0.06, 0.09))
    string_bulbs("sf1", (-3.1, 1.0, 3.65), (3.1, 1.0, 3.65), 0.38, 9, bulb_m, cord_m)
    string_bulbs("sf2", (-3.1, 4.4, 3.90), (3.1, 4.4, 3.90), 0.45, 9, bulb_m, cord_m)

    area_light("warm_cart", (0, 1.8, 2.55), (math.radians(72), 0, 0), (1.0, 0.62, 0.20), 250, 2.4)
    area_light("mag_rim", (2.8, -1.0, 3.2), (math.radians(52), 0, math.radians(38)), (1.0, 0.18, 0.52), 240, 2.5)
    area_light("cya_rim", (-2.8, -0.8, 3.0), (math.radians(55), 0, math.radians(-38)), (0.12, 0.86, 1.0), 210, 2.4)

    cam((0, -4.3, 1.44), (0, 2.8, 1.65), lens=30, dof_dist=7.0, fstop=2.8)
    render(sc, "bg_s4_streetfood_neon.jpg")

# ==============================================================================
# 5. bg_s5_jeep_stop_rain.jpg — Rain-Soaked Manila Waiting Shed / Jeepney Stop
# ==============================================================================
def build_s5_jeep_stop():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=-0.42, bloom=0.14)
    set_world(sc, (0.02, 0.03, 0.10), strength=0.14, fog_density=0.0025, fog_col=(0.06, 0.12, 0.26))

    sky_plane_grad("sky", (0, 24, 12.0), (62, 44), [
        (0.00, (0.14, 0.10, 0.36)),
        (0.32, (0.03, 0.08, 0.24)),
        (1.00, (0.01, 0.02, 0.08)),
    ], strength=1.10)

    # Dark distant city skyline silhouettes behind highway
    add_skyline("jp", y_min=16.5, y_max=22.5, n=12, x_span=9.0, seed=505, h_min=3.8, h_max=9.5)

    rd_m = wet_mat("jrd", (0.02, 0.03, 0.05), (0.05, 0.06, 0.11), scale=8.5, rough_lo=0.04, rough_hi=0.16)
    sw_m = wet_mat("jsw", (0.08, 0.10, 0.15), (0.14, 0.17, 0.24), scale=5.5, rough_lo=0.06, rough_hi=0.22)
    box("road", (0, 6.2, -0.14), (24, 24, 0.2), rd_m)
    box("sidewalk", (0, -0.6, -0.02), (16, 4.6, 0.24), sw_m)
    box("curb", (0, 1.65, 0.02), (16, 0.22, 0.18), mat("jcb", (0.88, 0.64, 0.08), rough=0.45))

    st_m = mat("jst", (0.10, 0.14, 0.22), rough=0.35, metal=0.80)
    # Canopy roof cleanly above the route sign!
    box("shed_roof", (0, 0.45, 3.45), (4.6, 2.2, 0.16), st_m, rot=(0.06, 0, 0))
    box("shed_led", (0, 0.45, 3.35), (3.4, 0.18, 0.05), emit_mat("jled", (0.72, 0.96, 1.0), 3.0))
    for sx in (-1.98, 1.98):
        box(f"sp_{sx}", (sx, 0.95, 1.72), (0.14, 0.14, 3.44), st_m)
    box("shed_back", (0, 1.02, 1.62), (3.95, 0.06, 2.35), glass_mat("jg", (0.14, 0.34, 0.56), 0.24))

    # Backlit electric-cyan lightbox on left shelter wall
    box("ad_frame", (-1.38, 0.96, 1.55), (0.86, 0.12, 1.65), st_m)
    box("ad_gl", (-1.38, 0.89, 1.55), (0.74, 0.04, 1.52), emit_mat("adg", (0.08, 0.82, 1.0), 2.0))

    # Glowing yellow route board CLEANLY hanging below roof edge (100% readable!)
    box("rt_bg", (0, -0.58, 2.86), (2.30, 0.10, 0.46), mat("rtbm", (0.05, 0.06, 0.10)))
    box("rt_gl", (0, -0.64, 2.86), (2.20, 0.04, 0.38), emit_mat("rtg", (1.0, 0.72, 0.06), 1.9))
    text3d("rt_tx", "CUBAO · TAFT", (0, -0.69, 2.86), 0.23, emit_mat("rtt", (0.02, 0.02, 0.04), 0.2))

    # Grounded steel bench with legs
    box("jbench", (0.28, 0.55, 0.46), (2.05, 0.44, 0.08), mat("jbm", (0.16, 0.20, 0.28), metal=0.6))
    for lx in (-0.65, 1.20):
        box(f"jbl_{lx}", (lx, 0.55, 0.23), (0.09, 0.38, 0.46), st_m)

    # Recognizable approaching Pinoy Jeepney (extended hood, roof rack, windshield, glowing route sign, chrome bumper!)
    jp_m = mat("jpb", (0.08, 0.16, 0.38), rough=0.30, metal=0.4)
    box("jeep_cab", (1.15, 11.4, 1.32), (1.82, 2.9, 1.55), jp_m)
    box("jeep_hood", (1.15, 9.55, 0.90), (1.42, 1.0, 0.72), mat("jph", (0.76, 0.14, 0.24), rough=0.3))
    box("jeep_ws", (1.15, 9.93, 1.58), (1.60, 0.06, 0.52), emit_mat("jpw", (0.62, 0.88, 1.0), 1.0))
    box("jeep_roof", (1.15, 11.2, 2.16), (1.92, 3.2, 0.12), mat("jpr", (0.85, 0.88, 0.92), metal=0.7))
    box("jeep_sign", (1.15, 9.88, 2.02), (1.15, 0.08, 0.22), emit_mat("jpt", (1.0, 0.22, 0.48), 2.8))
    box("jeep_bump", (1.15, 9.02, 0.54), (1.64, 0.12, 0.20), mat("jpbp", (0.72, 0.76, 0.84), metal=0.9))
    for hx in (0.64, 1.66):
        sphere(f"jh_{hx}", (hx, 9.02, 0.94), 0.16, emit_mat(f"jhm_{hx}", (1.0, 0.84, 0.38), 6.5), segs=12)

    # Rich wet bounce lighting (zero fake flat rectangles!)
    area_light("shed_top", (0, 0.2, 3.15), (0, 0, 0), (0.58, 0.90, 1.0), 180, 3.0)
    area_light("jp_key", (1.8, 4.8, 1.4), (math.radians(-78), 0, math.radians(15)), (1.0, 0.74, 0.30), 280, 2.4)
    area_light("ad_rim", (-2.2, 0.4, 1.8), (math.radians(78), 0, math.radians(-58)), (0.10, 0.84, 1.0), 220, 2.0)

    cam((0, -4.4, 1.45), (0, 3.0, 1.62), lens=30, dof_dist=7.5, fstop=2.8)
    render(sc, "bg_s5_jeep_stop_rain.jpg")

# ==============================================================================
# 6. bg_s6_baywalk_dawn.jpg — Manila Bay Seawall at Fresh Coral-Teal Dawn
# ==============================================================================
def build_s6_baywalk_dawn():
    clear_scene(); sc = bpy.context.scene; setup_render(sc, exposure=-0.22, bloom=0.14)
    set_world(sc, (0.20, 0.36, 0.62), strength=0.32, fog_density=0.002, fog_col=(0.94, 0.56, 0.58))

    # Vivid tall coral -> hot peach -> lavender -> deep cerulean dawn sky (NO top bar!)
    sky_plane_grad("sky", (0, 34, 13.5), (92, 52), [
        (0.00, (1.00, 0.40, 0.22)),
        (0.14, (0.98, 0.36, 0.52)),
        (0.32, (0.44, 0.48, 0.84)),
        (0.62, (0.08, 0.32, 0.74)),
        (1.00, (0.03, 0.14, 0.42)),
    ], strength=1.22)

    sphere("sun_d", (0.0, 31.5, 2.95), 1.90, emit_mat("sd", (1.0, 0.80, 0.38), 3.0), segs=28)
    cld_m = emit_mat("clm", (1.0, 0.64, 0.58), 1.05)
    for cx, cy, cz, sx in [(-4.8, 28, 6.2, 3.4), (5.2, 29, 7.2, 3.8), (-1.8, 30, 8.9, 2.8), (2.2, 27, 5.2, 2.3)]:
        sphere(f"cl_{cx}", (cx, cy, cz), 0.72, cld_m, scale=(sx, 0.45, 0.38), segs=12)

    # Deep rich teal-blue bay water so peach-gold reflections sparkle dramatically!
    water_m = wet_mat("sea", (0.04, 0.18, 0.34), (0.08, 0.30, 0.48), scale=16.0, rough_lo=0.04, rough_hi=0.14, bump=0.12, metal=0.25)
    box("bay", (0, 17.5, -0.45), (56, 30, 0.2), water_m)
    for k in range(10):
        box(f"sh_{k}", (0, 5.2 + k * 2.2, -0.34), (0.65 + k * 0.28, 0.36, 0.01),
            emit_mat(f"shm_{k}", (1.0, 0.72, 0.36), 1.8 - k * 0.07))

    sil_m = mat("sil", (0.10, 0.14, 0.26), rough=0.8)
    box("breakwater", (0, 24.5, 0.14), (38, 0.9, 0.60), sil_m)
    for px in (-6.2, -4.6):
        box(f"crp_{px}", (px, 24.6, 2.1), (0.24, 0.24, 4.2), sil_m)
        box(f"crb_{px}", (px + 1.0, 24.6, 3.65), (2.7, 0.18, 0.18), sil_m, rot=(0, -0.22, 0))
    cyl("lh", (6.2, 24.5, 1.55), 0.25, 2.9, mat("lhm", (0.86, 0.88, 0.94)))
    sphere("lht", (6.2, 24.5, 3.15), 0.18, emit_mat("lhg", (1.0, 0.88, 0.44), 4.5), segs=10)

    prom_m = tile_mat("prom", (0.14, 0.28, 0.34), (0.08, 0.16, 0.22), scale=2.0, rough=0.28)
    box("promenade", (0, -0.8, -0.10), (16, 9.6, 0.2), prom_m)
    box("seawall", (0, 3.85, 0.36), (16, 0.56, 0.72), mat("swl", (0.50, 0.56, 0.64), rough=0.62), bev=0.05)

    lp_m = mat("lpm", (0.10, 0.14, 0.22), rough=0.28, metal=0.85)
    for sx in (-2.55, 2.55):
        cyl(f"lpp_{sx}", (sx, 3.55, 2.15), 0.052, 4.3, lp_m)
        box(f"lpa_{sx}", (sx * 0.86, 3.55, 4.22), (0.82, 0.07, 0.07), lp_m)
        sphere(f"lpb_{sx}", (sx * 0.70, 3.55, 4.10), 0.12, emit_mat(f"lpg_{sx}", (1.0, 0.82, 0.46), 3.4), segs=12)

    area_light("dawn_sun", (0, 6.0, 3.4), (math.radians(-68), 0, 0), (1.0, 0.62, 0.42), 290, 4.8)
    area_light("sky_fill", (-3.5, -2.5, 4.2), (math.radians(52), 0, math.radians(-30)), (0.36, 0.72, 1.0), 210, 4.0)

    cam((0, -4.6, 1.48), (0, 5.5, 1.68), lens=31, dof_dist=8.2, fstop=3.2)
    render(sc, "bg_s6_baywalk_dawn.jpg")

if want("bg_s1") or want("s1"): build_s1_rooftop()
if want("bg_s2") or want("s2"): build_s2_overpass()
if want("bg_s3") or want("s3"): build_s3_convenience()
if want("bg_s4") or want("s4"): build_s4_streetfood()
if want("bg_s5") or want("s5"): build_s5_jeep_stop()
if want("bg_s6") or want("s6"): build_s6_baywalk_dawn()
print("ALL NEON MANILA PLATES V2 DONE ->", OUT)
