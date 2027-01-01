# Hybrid Blender Eevee 3D Background Plate Generator
# for "Paano Kung Ikaw Pala Ang Emotionally Unavailable?"
# Renders 7 rich, atmospheric, NO-CHARACTER 3D background plates for JS procedural
# character compositing (smooth rick.js + locked josh_brand.js drawn on top).
#
# Usage:
#   bash tools/blender.sh -b --factory-startup -y -P \
#     Skill/ricks-clip/projects/ikaw-ang-emotionally-unavailable/tools/render_bgs.py
# Env:
#   BG_PCT=70      (resolution % of 1080x1920; default 70 for crisp fast samples, 100 for final)
#   BG_SAMPLES=24  (Eevee TAA samples; default 24, 32+ for final)
#   BG_ONLY=s1,s2  (optional comma list to re-render specific plates)
import bpy, os, math, random

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.path.join(HERE, ".."))
OUT = os.path.join(PROJ, "web", "bg")
os.makedirs(OUT, exist_ok=True)
FONT_PATH = os.path.abspath(os.path.join(PROJ, "..", "..", "blender-mix", "fonts", "LilitaOne.ttf"))

PCT = int(os.environ.get("BG_PCT", "70"))
SAMPLES = int(os.environ.get("BG_SAMPLES", "24"))
ONLY = set(x.strip() for x in os.environ.get("BG_ONLY", "").split(",") if x.strip())

def want(name):
    return (not ONLY) or (name in ONLY) or any(name.startswith(o) for o in ONLY)

def clear_scene():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m, do_unlink=True)
    for mat_ in list(bpy.data.materials): bpy.data.materials.remove(mat_, do_unlink=True)
    for w in list(bpy.data.worlds): bpy.data.worlds.remove(w, do_unlink=True)

def _add_glare(sc,bloom):
    """Eevee Next bloom replacement: Compositor Glare (Fog Glow)."""
    thr,inten,radius=bloom
    ng=getattr(sc,'compositing_node_group',None)
    if ng is None:
        ng=bpy.data.node_groups.new('Comp','CompositorNodeTree')
        sc.compositing_node_group=ng
    outs=[n for n in ng.nodes if n.bl_idname=='NodeGroupOutput']
    if not outs:
        ng.interface.new_socket(name='Image',in_out='INPUT',socket_type='NodeSocketColor')
        ng.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
        out=ng.nodes.new('NodeGroupOutput'); out.location=(320,0)
    else:
        out=outs[0]
    gl=next((n for n in ng.nodes if n.bl_idname=='CompositorNodeGlare'),None)
    if gl is None:
        rl=ng.nodes.new('CompositorNodeRLayers'); rl.location=(-320,0)
        gl=ng.nodes.new('CompositorNodeGlare'); gl.location=(0,0)
        ng.links.new(rl.outputs['Image'],gl.inputs['Image'])
        ng.links.new(gl.outputs['Image'],out.inputs['Image'])
    gl.inputs['Type'].default_value='Fog Glow'
    gl.inputs['Threshold'].default_value=thr
    gl.inputs['Strength'].default_value=max(0.0,min(1.0,inten*10.0))
    gl.inputs['Size'].default_value=max(0.05,min(1.0,radius/8.0))
    try: gl.inputs['Quality'].default_value='HIGH'
    except Exception: pass

def _setup_eevee(sc,samples=16,bloom=None,gtao_distance=None):
    """Eevee setup for Blender 4.1 (legacy) and >=4.2/5.x (Eevee Next)."""
    for _eng in ('BLENDER_EEVEE_NEXT','BLENDER_EEVEE'):
        try: sc.render.engine=_eng; break
        except Exception: pass
    ee=sc.eevee
    def _set(k,v):
        try: setattr(ee,k,v)
        except Exception: pass
    _set('taa_render_samples',samples)
    if hasattr(ee,'use_bloom'):  # legacy Eevee (4.1)
        _set('use_gtao',True)
        if gtao_distance is not None: _set('gtao_distance',gtao_distance)
        _set('use_soft_shadows',True); _set('shadow_cascade_size','2048'); _set('shadow_cube_size','1024')
        _set('use_ssr',True); _set('use_ssr_refraction',False)
        if bloom:
            ee.use_bloom=True
            ee.bloom_threshold,ee.bloom_intensity,ee.bloom_radius=bloom
    else:  # Eevee Next: raytraced shadows/reflections, glare for bloom
        _set('use_raytracing',True); _set('use_shadows',True)
        _set('shadow_ray_count',2); _set('shadow_step_count',6)
        if bloom: _add_glare(sc,bloom)

def setup_render(sc, look="Punchy", exposure=0.0):
    sc.render.resolution_x = 1080
    sc.render.resolution_y = 1920
    sc.render.resolution_percentage = PCT
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 92
    _setup_eevee(sc, SAMPLES, bloom=(0.9, 0.08, 6.5), gtao_distance=0.65)
    try:
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = look
        sc.view_settings.exposure = exposure
    except Exception:
        try: sc.view_settings.look = look
        except Exception: pass
    try:
        vl = bpy.context.view_layer
        vl.use_freestyle = True
        fs = vl.freestyle_settings
        ls = fs.linesets[0] if fs.linesets else fs.linesets.new("ink")
        ls.linestyle.color = (0.06, 0.04, 0.07)
        ls.linestyle.thickness = 1.15
    except Exception: pass

def set_world(sc, col, strength=0.35, fog_density=0.0, fog_col=(0.85, 0.80, 0.72), aniso=0.5):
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
        except Exception as e:
            print("fog skip:", e)

def mat(name, rgb, rough=0.88, spec=0.35):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1)
    bs.inputs["Roughness"].default_value = rough
    try: bs.inputs["Specular IOR Level"].default_value = spec
    except Exception: pass
    return m

def tex_mat(name, c1, c2, scale=6.0, bump=0.25, rough=0.9, stretch=(1.0, 1.0, 1.0), coord="Object"):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
    bs.inputs["Roughness"].default_value = rough
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = stretch
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.72
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*c1, 1)
    ramp.color_ramp.elements[1].color = (*c2, 1)
    bumpn = nt.nodes.new("ShaderNodeBump")
    bumpn.inputs["Strength"].default_value = bump
    bumpn.inputs["Distance"].default_value = 0.04
    nt.links.new(tc.outputs[coord], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bs.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bumpn.inputs["Height"])
    nt.links.new(bumpn.outputs["Normal"], bs.inputs["Normal"])
    return m

def stone_mat(name, c1, c2, scale=3.5, bump=0.35):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
    bs.inputs["Roughness"].default_value = 0.92
    tc = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    vor.inputs["Scale"].default_value = scale
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale * 2.2
    noise.inputs["Detail"].default_value = 5.0
    mixv = nt.nodes.new("ShaderNodeMix")
    mixv.data_type = "FLOAT"
    mixv.inputs["Factor"].default_value = 0.45
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.04
    ramp.color_ramp.elements[0].color = (c1[0]*0.65, c1[1]*0.65, c1[2]*0.65, 1)
    e1 = ramp.color_ramp.elements.new(0.22)
    e1.color = (*c1, 1)
    ramp.color_ramp.elements[-1].position = 0.85
    ramp.color_ramp.elements[-1].color = (*c2, 1)
    bumpn = nt.nodes.new("ShaderNodeBump")
    bumpn.inputs["Strength"].default_value = bump; bumpn.inputs["Distance"].default_value = 0.045
    nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(vor.outputs["Distance"], mixv.inputs["A"])
    nt.links.new(noise.outputs["Fac"], mixv.inputs["B"])
    nt.links.new(mixv.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bs.inputs["Base Color"])
    nt.links.new(mixv.outputs["Result"], bumpn.inputs["Height"])
    nt.links.new(bumpn.outputs["Normal"], bs.inputs["Normal"])
    return m

def emit_mat(name, rgb, strength=1.0, no_shadow=True):
    m = bpy.data.materials.new(name); m.use_nodes = True
    if no_shadow:
        try: m.shadow_method = "NONE"
        except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*rgb, 1)
    em.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(em.outputs[0], out.inputs[0])
    return m

def water_mat(name, rgb=(0.28, 0.65, 0.96), alpha=0.58):
    m = bpy.data.materials.new(name); m.use_nodes = True
    m.blend_method = "BLEND"
    try: m.shadow_method = "NONE"
    except Exception: pass
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1)
    bs.inputs["Roughness"].default_value = 0.12
    bs.inputs["Alpha"].default_value = alpha
    try:
        bs.inputs["Emission Color"].default_value = (*rgb, 1)
        bs.inputs["Emission Strength"].default_value = 0.35
    except Exception: pass
    return m

def box(name, loc, dims, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

def cyl(name, loc, radius, depth, material, verts=24, rot=(0, 0, 0), smooth=False):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = rot
    if smooth:
        try: bpy.ops.object.shade_smooth()
        except Exception: pass
    if material: o.data.materials.append(material)
    return o

def cone(name, loc, r1, r2, depth, material, verts=20, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

def ball(name, loc, scale, material, segs=24, rings=16, smooth=True):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if smooth:
        try: bpy.ops.object.shade_smooth()
        except Exception: pass
    if material: o.data.materials.append(material)
    return o

def torus(name, loc, major, minor, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=40, minor_segments=12, location=loc)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

def make_sky_dome(hor_col, top_col, mid_col=None, strength=0.95, loc=(0, 6, 2), scale=(42, 42, 26)):
    m = bpy.data.materials.new("sky_dome"); m.use_nodes = True
    try: m.shadow_method = "NONE"
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*hor_col, 1)
    if mid_col:
        emid = ramp.color_ramp.elements.new(0.24)
        emid.color = (*mid_col, 1)
    ramp.color_ramp.elements[-1].position = 0.62
    ramp.color_ramp.elements[-1].color = (*top_col, 1)
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs[0], out.inputs[0])
    d = ball("sky_dome", loc, scale, m, segs=32, rings=20)
    # flip normals inward so back-face/normal shading works nicely
    bpy.context.view_layer.objects.active = d
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.flip_normals()
    bpy.ops.object.mode_set(mode="OBJECT")
    try: d.visible_shadow = False
    except Exception: pass
    return d

def text_obj(text, loc, size, color_rgb=(0.03, 0.03, 0.04), rot=(math.radians(90), 0, 0), align="CENTER"):
    font = bpy.data.fonts.load(FONT_PATH)
    bpy.ops.object.text_add(location=loc, rotation=rot)
    t = bpy.context.active_object
    t.data.body = text; t.data.font = font
    t.data.size = size; t.data.align_x = align; t.data.align_y = "CENTER"; t.data.extrude = 0.004
    t.data.materials.append(emit_mat("txt_ink_" + text[:6], color_rgb, 1.0, no_shadow=True))
    try: t.visible_shadow = False
    except Exception: pass
    return t

def point_camera_at(cam, loc, target, lens=35, fstop=4.0, use_dof=True):
    from mathutils import Vector
    cam.location = loc
    direction = Vector(target) - Vector(loc)
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens
    if use_dof:
        cam.data.dof.use_dof = True
        cam.data.dof.focus_distance = max(1.0, direction.length)
        cam.data.dof.aperture_fstop = fstop
    else:
        cam.data.dof.use_dof = False

def cloud_cluster(name, x, y, z, s, col_mat):
    puffs = [
        (0.0, 0.0, 0.0, 1.0, 0.45, 0.36),
        (-0.8, 0.1, -0.08, 0.72, 0.42, 0.30),
        (0.85, -0.05, -0.06, 0.78, 0.42, 0.32),
        (-0.35, -0.08, 0.22, 0.62, 0.38, 0.28),
        (0.32, 0.06, 0.26, 0.58, 0.38, 0.28),
    ]
    for i, (ox, oy, oz, sx, sy, sz) in enumerate(puffs):
        b = ball(f"{name}_{i}", (x + ox * s, y + oy * s, z + oz * s), (sx * s, sy * s, sz * s), col_mat, segs=16, rings=10)
        try: b.visible_shadow = False
        except Exception: pass

def dust_motes(rnd, count, x_rng, y_rng, z_rng, col_rgb=(1.0, 0.88, 0.64), strength=1.2):
    dm = emit_mat("dust_mote", col_rgb, strength, no_shadow=True)
    for i in range(count):
        r = rnd.uniform(0.004, 0.011)
        d = ball(f"dust_{i}", (rnd.uniform(*x_rng), rnd.uniform(*y_rng), rnd.uniform(*z_rng)), (r, r, r), dm, segs=8, rings=6)
        try: d.visible_shadow = False
        except Exception: pass

def plant_pot(name, x, y, z=0.0, s=1.0, pot_col=(0.56, 0.24, 0.12), leaf_col=(0.08, 0.28, 0.08), flower_col=None):
    POT = tex_mat(name + "_pot", pot_col, (pot_col[0]*1.25, pot_col[1]*1.2, pot_col[2]*1.2), scale=5, bump=0.25)
    LF = tex_mat(name + "_lf", leaf_col, (leaf_col[0]*1.5, leaf_col[1]*1.4, leaf_col[2]*1.3), scale=7, bump=0.35)
    cyl(name + "_p", (x, y, z + 0.19 * s), 0.19 * s, 0.38 * s, POT, verts=16)
    torus(name + "_rim", (x, y, z + 0.37 * s), 0.19 * s, 0.025 * s, POT)
    rnd = random.Random(int(x * 100 + y * 37))
    for i in range(7):
        ox = rnd.uniform(-0.14, 0.14) * s
        oy = rnd.uniform(-0.14, 0.14) * s
        oz = rnd.uniform(0.42, 0.72) * s
        ball(f"{name}_l{i}", (x + ox, y + oy, z + oz), (0.14 * s, 0.11 * s, 0.18 * s), LF, segs=12, rings=8)
    if flower_col:
        FL = mat(name + "_fl", flower_col, rough=0.7)
        for i in range(5):
            ball(f"{name}_f{i}", (x + rnd.uniform(-0.18, 0.18) * s, y + rnd.uniform(-0.16, 0.16) * s, z + rnd.uniform(0.50, 0.80) * s), (0.045 * s, 0.045 * s, 0.045 * s), FL, segs=10, rings=8)

def render_to(sc, fname):
    fp = os.path.join(OUT, fname)
    sc.render.filepath = fp
    bpy.ops.render.render(write_still=True)
    print("RENDERED", fp)

# ==============================================================================
# SET 1: PINOY KWARTHO (Cozy Golden-Dusk for S1/S2 & Moody Blue-Night for S3/S4)
# ==============================================================================
def build_kwartho(mood="cozy"):
    clear_scene()
    sc = bpy.context.scene
    rnd = random.Random(101 if mood == "cozy" else 202)
    is_night = (mood == "night")
    setup_render(sc, look="Punchy", exposure=(-0.05 if is_night else 0.08))
    if is_night:
        set_world(sc, (0.03, 0.05, 0.12), strength=0.35, fog_density=0.014, fog_col=(0.24, 0.36, 0.62), aniso=0.55)
    else:
        set_world(sc, (0.18, 0.13, 0.10), strength=0.38, fog_density=0.010, fog_col=(0.95, 0.80, 0.60), aniso=0.50)

    FLOOR = tex_mat("narra", (0.20, 0.11, 0.055), (0.34, 0.20, 0.10), scale=4.0, bump=0.28, rough=0.58, stretch=(1.0, 5.5, 1.0))
    WALL_C = (0.76, 0.62, 0.48) if not is_night else (0.34, 0.40, 0.54)
    WALL_C2 = (0.86, 0.72, 0.56) if not is_night else (0.44, 0.50, 0.64)
    WALL = tex_mat("pader", WALL_C, WALL_C2, scale=4.5, bump=0.14, rough=0.92)
    WAIN = tex_mat("wainscot", (0.13, 0.30, 0.31) if not is_night else (0.10, 0.19, 0.28),
                   (0.18, 0.38, 0.39) if not is_night else (0.14, 0.24, 0.34), scale=4.0, bump=0.18, rough=0.78)
    WOOD = tex_mat("kahoy", (0.18, 0.095, 0.045), (0.30, 0.17, 0.08), scale=5.0, bump=0.25, rough=0.65, stretch=(3.0, 1.0, 1.0))
    TRIM = mat("trim", (0.22, 0.12, 0.06), rough=0.62)
    CURT = tex_mat("kurtina", (0.58, 0.18, 0.16) if not is_night else (0.22, 0.28, 0.44),
                   (0.70, 0.26, 0.21) if not is_night else (0.28, 0.35, 0.52), scale=7.0, bump=0.22, rough=0.95, stretch=(5.0, 1.0, 0.5))
    MATTRESS = tex_mat("kutson", (0.82, 0.79, 0.72), (0.90, 0.87, 0.81), scale=8.0, bump=0.14, rough=0.96)
    KUMOT = tex_mat("kumot", (0.11, 0.25, 0.48) if not is_night else (0.10, 0.20, 0.40),
                    (0.17, 0.34, 0.58) if not is_night else (0.16, 0.28, 0.52), scale=6.0, bump=0.26, rough=0.94)
    PILLOW = tex_mat("unan", (0.88, 0.84, 0.76), (0.95, 0.92, 0.86), scale=8.0, bump=0.16, rough=0.95)
    RUG = tex_mat("alpombra", (0.48, 0.18, 0.14) if not is_night else (0.22, 0.20, 0.30),
                  (0.62, 0.28, 0.20) if not is_night else (0.30, 0.26, 0.38), scale=12.0, bump=0.30, rough=0.98)
    RUG_B = mat("alpombra_border", (0.76, 0.55, 0.24) if not is_night else (0.34, 0.42, 0.56), rough=0.95)
    LAMP_SHADE = emit_mat("shade", (1.0, 0.82, 0.50), 2.4 if not is_night else 3.2)
    WIN_SKY = emit_mat("win_sky", (1.0, 0.76, 0.46) if not is_night else (0.18, 0.34, 0.66), 2.2 if not is_night else 1.8)
    METAL = mat("metal", (0.16, 0.18, 0.22), rough=0.45, spec=0.6)
    PAPER = mat("paper", (0.93, 0.89, 0.80), rough=0.95)
    POSTER_BG = mat("poster_bg", (0.94, 0.88, 0.76), rough=0.9)
    TSINELAS = mat("tsinelas", (0.62, 0.24, 0.24), rough=0.85)
    CEIL = mat("kisame", (0.86, 0.80, 0.72) if not is_night else (0.26, 0.32, 0.44), rough=0.95)

    # Room shell (floor z=0)
    box("sahig", (0.2, 0.0, -0.06), (11.0, 9.0, 0.12), FLOOR)
    box("pader_likod", (0.2, 2.75, 2.3), (11.0, 0.18, 4.8), WALL)
    box("pader_kaliwa", (-4.8, 0.0, 2.3), (0.18, 9.0, 4.8), WALL)
    box("pader_kanan", (5.2, 0.0, 2.3), (0.18, 9.0, 4.8), WALL)
    box("kisame", (0.2, 0.0, 4.65), (11.0, 9.0, 0.18), CEIL)
    # Wainscot + chair rail + baseboard
    box("wainscot_b", (0.2, 2.64, 0.50), (10.8, 0.05, 1.00), WAIN)
    box("wainscot_rail", (0.2, 2.61, 1.01), (10.8, 0.08, 0.07), TRIM)
    box("baseboard", (0.2, 2.61, 0.07), (10.8, 0.09, 0.14), TRIM)
    # Rug (centered in room)
    box("alpombra_border", (0.0, 0.35, 0.01), (3.8, 2.7, 0.02), RUG_B)
    box("alpombra", (0.0, 0.35, 0.018), (3.45, 2.35, 0.022), RUG)

    # Window (left-center of back wall) with deep recessed frame, mullions, curtains on rod
    WX = -1.25
    box("win_sky", (WX, 2.68, 2.25), (1.70, 0.04, 1.55), WIN_SKY)
    # Distant silhouette bars/leaves outside window for 3D depth
    if is_night:
        ball("moon", (WX + 0.35, 2.66, 2.62), (0.14, 0.02, 0.14), emit_mat("moon_em", (0.95, 0.97, 1.0), 3.6))
    box("win_frame_t", (WX, 2.60, 3.06), (1.92, 0.14, 0.12), TRIM)
    box("win_frame_b", (WX, 2.57, 1.44), (1.98, 0.20, 0.10), TRIM)
    box("win_frame_l", (WX - 0.88, 2.60, 2.25), (0.12, 0.14, 1.65), TRIM)
    box("win_frame_r", (WX + 0.88, 2.60, 2.25), (0.12, 0.14, 1.65), TRIM)
    box("win_mull_v", (WX, 2.63, 2.25), (0.06, 0.08, 1.55), TRIM)
    box("win_mull_h", (WX, 2.63, 2.25), (1.70, 0.08, 0.06), TRIM)
    # Curtain rod + pleated curtains
    cyl("curt_rod", (WX, 2.48, 3.16), 0.028, 2.55, METAL, verts=12, rot=(0, math.radians(90), 0))
    for s in (-1, 1):
        for k in range(3):
            box(f"curt_{s}_{k}", (WX + s * (0.86 + k * 0.11), 2.49 + (k % 2) * 0.03, 2.15), (0.16, 0.07, 2.02), CURT)
        ball(f"curt_fin_{s}", (WX + s * 1.29, 2.48, 3.16), (0.055, 0.055, 0.055), METAL)

    # Framed poster right of window (keeps visual balance)
    PX = 0.85
    box("poster_frame", (PX, 2.62, 2.38), (1.18, 0.06, 0.72), TRIM)
    box("poster_bg", (PX, 2.58, 2.38), (1.06, 0.03, 0.60), POSTER_BG)
    text_obj("PAHINGA", (PX, 2.555, 2.47), size=0.19, color_rgb=(0.14, 0.10, 0.09))
    text_obj("MUNA.", (PX, 2.555, 2.24), size=0.17, color_rgb=(0.72, 0.22, 0.20))

    # Wall clock (right of poster)
    CX, CZ = 2.45, 2.55
    cyl("clock_rim", (CX, 2.61, CZ), 0.30, 0.08, TRIM, verts=28, rot=(math.radians(90), 0, 0))
    cyl("clock_face", (CX, 2.58, CZ), 0.25, 0.04, PAPER, verts=28, rot=(math.radians(90), 0, 0))
    box("clock_h", (CX + 0.05, 2.54, CZ + 0.04), (0.14, 0.02, 0.025), METAL, rot=(0, -0.5, 0))
    box("clock_m", (CX - 0.02, 2.53, CZ + 0.08), (0.02, 0.02, 0.18), METAL, rot=(0, 0.25, 0))

    # Bed (right-center against back wall, low profile so seated Paolo's torso/head read clearly)
    BX, BY = 1.65, 1.55
    box("bed_base", (BX, BY, 0.22), (2.25, 1.48, 0.44), WOOD)
    box("bed_headboard", (BX + 1.10, BY, 0.68), (0.11, 1.54, 1.10), WOOD)
    for z_slat in (0.58, 0.80, 1.02):
        box(f"bed_slat_{z_slat}", (BX + 1.03, BY, z_slat), (0.05, 1.38, 0.11), TRIM)
    box("bed_mattress", (BX - 0.02, BY, 0.52), (2.14, 1.36, 0.20), MATTRESS)
    box("bed_kumot", (BX + 0.28, BY, 0.58), (1.46, 1.40, 0.20), KUMOT)
    box("bed_unan1", (BX + 0.72, BY - 0.30, 0.70), (0.48, 0.58, 0.16), PILLOW, rot=(0, -0.15, 0.08))
    box("bed_unan2", (BX + 0.70, BY + 0.32, 0.72), (0.46, 0.54, 0.15), PILLOW, rot=(0, -0.18, -0.06))
    # Tsinelas neatly beside bed
    for dx in (0.0, 0.17):
        box(f"tsinelas_{dx}", (BX - 0.55 + dx, BY - 0.92, 0.03), (0.11, 0.24, 0.05), TSINELAS, rot=(0, 0, 0.12 if dx else -0.08))

    # Bedside cabinet + warm table lamp (between window & bed, or left of room)
    NX, NY = -0.35, 2.05
    box("nightstand", (NX, NY, 0.34), (0.68, 0.52, 0.68), WOOD)
    for dz in (0.20, 0.46):
        box(f"ns_drawer_{dz}", (NX, NY - 0.26, dz), (0.58, 0.03, 0.20), WAIN)
        ball(f"ns_knob_{dz}", (NX, NY - 0.29, dz), (0.025, 0.025, 0.025), METAL)
    cyl("lamp_base", (NX, NY, 0.72), 0.09, 0.06, METAL, verts=16)
    cyl("lamp_stem", (NX, NY, 0.88), 0.025, 0.30, METAL, verts=12)
    cone("lamp_shade", (NX, NY, 1.07), 0.21, 0.13, 0.26, LAMP_SHADE, verts=20)

    # Study Desk (left side of room — for S2 Krista desk text & S4 Paolo desk "Busy lang")
    DX, DY = -2.45, 1.35
    box("desk_top", (DX, DY, 0.78), (1.75, 0.88, 0.06), WOOD)
    for sx in (-0.78, 0.78):
        for sy in (-0.34, 0.34):
            box(f"desk_leg_{sx}_{sy}", (DX + sx, DY + sy, 0.39), (0.07, 0.07, 0.78), TRIM)
    # Desk props: glowing laptop/monitor + mug + notebook + desk lamp + small shelf on wall
    box("lap_base", (DX - 0.18, DY + 0.05, 0.825), (0.44, 0.30, 0.025), METAL)
    box("lap_lid", (DX - 0.18, DY + 0.20, 0.96), (0.44, 0.025, 0.28), METAL, rot=(-0.22, 0, 0))
    lap_em = emit_mat("lap_screen", (0.45, 0.72, 1.0) if is_night else (0.95, 0.90, 0.80), 2.0 if is_night else 1.2)
    box("lap_scr", (DX - 0.18, DY + 0.185, 0.96), (0.39, 0.012, 0.23), lap_em, rot=(-0.22, 0, 0))
    cyl("mug", (DX + 0.45, DY - 0.05, 0.865), 0.055, 0.11, mat("mug_c", (0.86, 0.38, 0.28), 0.4), verts=16)
    box("notebook", (DX + 0.28, DY + 0.16, 0.822), (0.28, 0.22, 0.024), PAPER, rot=(0, 0, 0.18))
    # Wall shelf above desk (moved cleanly left of window curtain!)
    box("shelf", (DX - 0.58, 2.48, 1.98), (0.98, 0.24, 0.05), WOOD)
    book_cols = [(0.62, 0.18, 0.16), (0.18, 0.38, 0.56), (0.72, 0.52, 0.18), (0.24, 0.46, 0.30), (0.46, 0.24, 0.48)]
    for i, bc in enumerate(book_cols):
        box(f"book_{i}", (DX - 0.90 + i * 0.10, 2.46, 2.13 + (i % 2) * 0.015), (0.075, 0.18, 0.26 + (i % 2) * 0.04), mat(f"bk{i}", bc, 0.85))
    # Plants for cozy life
    plant_pot("pl_left", -3.85, 1.95, 0.0, s=1.25, flower_col=(0.86, 0.34, 0.48) if not is_night else None)
    plant_pot("pl_right", 3.55, 2.05, 0.0, s=1.15)
    # Subtle warm string lights tucked neatly along upper back wall molding
    BULB = emit_mat("bulb", (1.0, 0.82, 0.48), 2.2 if not is_night else 3.4)
    for i in range(9):
        t = i / 8.0
        lx = -2.8 + t * 5.6
        lz = 3.28 - math.sin(t * math.pi) * 0.24
        ball(f"sbulb_{i}", (lx, 2.55, lz), (0.032, 0.032, 0.042), BULB, segs=10, rings=8)

    # Subtle ambient dust motes (JS adds animated foreground motes too)
    dust_motes(rnd, 28, (-3.2, 3.2), (0.2, 2.2), (0.5, 2.9),
               col_rgb=(1.0, 0.86, 0.60) if not is_night else (0.68, 0.82, 1.0),
               strength=0.95 if not is_night else 0.55)

    # Lighting
    if not is_night:
        # Warm golden sun pouring through the window + soft room bounce + lamp pool
        bpy.ops.object.light_add(type="AREA", location=(WX - 0.15, 2.15, 2.35))
        win_l = bpy.context.active_object
        win_l.data.energy = 310; win_l.data.color = (1.0, 0.82, 0.56)
        win_l.data.shape = "RECTANGLE"; win_l.data.size = 1.5; win_l.data.size_y = 1.4
        win_l.rotation_euler = (math.radians(66), 0, math.radians(-18))

        bpy.ops.object.light_add(type="POINT", location=(NX, NY - 0.18, 1.15))
        lp = bpy.context.active_object; lp.data.energy = 95; lp.data.color = (1.0, 0.72, 0.38)
        lp.data.shadow_soft_size = 0.25

        bpy.ops.object.light_add(type="AREA", location=(0.2, -3.2, 2.8))
        fill = bpy.context.active_object; fill.data.energy = 75; fill.data.color = (0.85, 0.90, 1.0)
        fill.data.size = 3.5; fill.rotation_euler = (math.radians(62), 0, 0)
    else:
        # Cool moonlight shaft through window + warm cozy bedside lamp contrast + laptop glow
        bpy.ops.object.light_add(type="AREA", location=(WX - 0.10, 2.15, 2.40))
        moon_l = bpy.context.active_object
        moon_l.data.energy = 190; moon_l.data.color = (0.42, 0.65, 1.0)
        moon_l.data.shape = "RECTANGLE"; moon_l.data.size = 1.5; moon_l.data.size_y = 1.4
        moon_l.rotation_euler = (math.radians(66), 0, math.radians(-16))

        bpy.ops.object.light_add(type="POINT", location=(NX, NY - 0.18, 1.15))
        lp = bpy.context.active_object; lp.data.energy = 130; lp.data.color = (1.0, 0.66, 0.30)
        lp.data.shadow_soft_size = 0.25

        bpy.ops.object.light_add(type="POINT", location=(DX - 0.18, DY - 0.08, 1.05))
        lap_l = bpy.context.active_object; lap_l.data.energy = 42; lap_l.data.color = (0.45, 0.72, 1.0)
        lap_l.data.shadow_soft_size = 0.22

        bpy.ops.object.light_add(type="AREA", location=(0.0, -3.4, 2.6))
        fill = bpy.context.active_object; fill.data.energy = 32; fill.data.color = (0.50, 0.64, 0.95)
        fill.data.size = 3.5; fill.rotation_euler = (math.radians(62), 0, 0)

    bpy.ops.object.camera_add()
    cam = bpy.context.active_object; sc.camera = cam

    if mood == "cozy":
        if want("bg_s1_kwartho_cozy"):
            # S1 Josh hook: wide golden-hour kwartho, open center rug space for Josh
            point_camera_at(cam, (0.05, -3.85, 1.52), (0.05, 1.55, 1.40), lens=31, fstop=5.0)
            render_to(sc, "bg_s1_kwartho_cozy.jpg")
        if want("bg_s2_krista_desk"):
            # S2 Krista desk text: cozy desk angle with window light behind
            point_camera_at(cam, (-1.85, -2.55, 1.55), (-2.10, 1.55, 1.38), lens=34, fstop=4.2)
            render_to(sc, "bg_s2_krista_desk.jpg")
    else:
        if want("bg_s3_paolo_bed"):
            # S3 Paolo seen/delete on bed edge: moody blue night + warm bedside lamp
            point_camera_at(cam, (0.75, -2.25, 1.42), (1.05, 1.55, 1.15), lens=34, fstop=3.8)
            render_to(sc, "bg_s3_paolo_bed.jpg")
        if want("bg_s4_paolo_desk"):
            # S4 Paolo desk "Busy lang": cool laptop glow + moody night room
            point_camera_at(cam, (-1.75, -2.40, 1.50), (-2.15, 1.45, 1.30), lens=35, fstop=4.0)
            render_to(sc, "bg_s4_paolo_desk.jpg")


# ==============================================================================
# SET 2: SUNSET DAAN / PROMENADE (S5 walk-away signs)
# ==============================================================================
def build_daan_sunset():
    if not want("bg_s5_daan_sunset"): return
    clear_scene()
    sc = bpy.context.scene
    rnd = random.Random(303)
    setup_render(sc, look="Punchy", exposure=0.05)
    set_world(sc, (0.28, 0.16, 0.18), strength=0.35, fog_density=0.016, fog_col=(0.95, 0.62, 0.38), aniso=0.60)
    make_sky_dome((1.0, 0.56, 0.28), (0.18, 0.22, 0.48), mid_col=(0.94, 0.46, 0.40), strength=1.0, loc=(0, 8, 2), scale=(46, 46, 28))

    GRASS = tex_mat("damo", (0.14, 0.26, 0.06), (0.24, 0.36, 0.10), scale=8, bump=0.3)
    PATH = stone_mat("daan_bato", (0.48, 0.38, 0.28), (0.64, 0.50, 0.36), scale=2.2, bump=0.35)
    CURB = stone_mat("curb", (0.36, 0.32, 0.28), (0.48, 0.43, 0.38), scale=3.0, bump=0.35)
    WOOD = tex_mat("kahoy", (0.22, 0.11, 0.05), (0.36, 0.19, 0.09), scale=4, bump=0.3)
    IRON = mat("iron", (0.09, 0.11, 0.14), rough=0.55)
    LAMP = emit_mat("lamp_glow", (1.0, 0.78, 0.38), 2.8)
    LEAF = tex_mat("dahon", (0.08, 0.20, 0.05), (0.18, 0.34, 0.08), scale=7, bump=0.45)
    TRUNK = tex_mat("tangkay", (0.18, 0.10, 0.05), (0.28, 0.17, 0.08), scale=5, bump=0.45)
    CLOUD = emit_mat("ulap_s", (1.0, 0.80, 0.62), 0.85, no_shadow=True)
    ARCH_SIGN = mat("arch_sign", (0.66, 0.20, 0.22), rough=0.8)
    SILH = mat("silh", (0.20, 0.14, 0.22), rough=0.95)
    SUN_DISC = emit_mat("sun_disc", (1.0, 0.88, 0.60), 4.0, no_shadow=True)

    # Low glowing sun disc on the horizon behind the arch
    sd = ball("sun_disc", (0.0, 28.0, 3.6), (2.2, 0.4, 2.2), SUN_DISC, segs=24, rings=16)
    try: sd.visible_shadow = False
    except Exception: pass

    box("ground", (0, 8, -0.06), (36, 44, 0.12), GRASS)
    box("path", (0, 8, 0.02), (3.4, 42, 0.08), PATH)
    for sx in (-1.82, 1.82):
        for i in range(18):
            box(f"curb_{sx}_{i}", (sx, -4.0 + i * 1.4, 0.08), (0.26, 1.25, 0.14), CURB, rot=(0, 0, rnd.uniform(-0.02, 0.02)))

    # Wooden arch framing the promenade
    for sx in (-2.6, 2.6):
        cyl(f"arch_post_{sx}", (sx, 5.8, 2.0), 0.13, 4.0, WOOD, verts=16)
    box("arch_beam", (0, 5.8, 3.95), (5.8, 0.24, 0.26), WOOD)
    box("arch_sign_box", (0, 5.66, 3.45), (3.1, 0.10, 0.78), ARCH_SIGN)
    text_obj("IPARAMDAM", (0, 5.58, 3.55), size=0.34, color_rgb=(1.0, 0.96, 0.86))
    text_obj("MAHAL KITA", (0, 5.58, 3.24), size=0.19, color_rgb=(1.0, 0.85, 0.34))

    # Banderitas placed cleanly ABOVE the arch sign sightline (no overlap with IPARAMDAM!)
    fcols = [mat("fr", (0.82, 0.20, 0.20)), mat("fy", (0.94, 0.72, 0.16)), mat("ft", (0.16, 0.56, 0.52)), mat("fp", (0.86, 0.42, 0.54))]
    for yy, zz in [(1.4, 4.35), (9.4, 4.05)]:
        for px in (-2.45, 2.45):
            cyl(f"bpole_{yy}_{px}", (px, yy, zz * 0.5 + 0.1), 0.05, zz + 0.2, WOOD, verts=10)
        for j in range(13):
            t = j / 12.0
            fx = -2.45 + t * 4.9
            fz = zz - math.sin(t * math.pi) * 0.36
            f = cone(f"bflag_{yy}_{j}", (fx, yy, fz - 0.13), 0.15, 0.01, 0.26, fcols[j % 4], verts=3, rot=(math.radians(180), 0, math.radians(30)))
            f.scale = (1.0, 0.22, 1.0)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    # Lamp posts & lush acacia trees lining both sides
    for y in (-0.8, 4.0, 8.8, 13.6):
        for sx in (-2.25, 2.25):
            cyl(f"lp_{y}_{sx}", (sx, y, 1.35), 0.055, 2.7, IRON, verts=12)
            box(f"la_{y}_{sx}", (sx * 0.88, y, 2.65), (0.55, 0.06, 0.06), IRON)
            box(f"lg_{y}_{sx}", (sx * 0.79, y, 2.48), (0.24, 0.24, 0.30), LAMP)
            # soft warm light only on near lamps to keep Eevee snappy
            if y < 6.0:
                bpy.ops.object.light_add(type="POINT", location=(sx * 0.79, y, 2.38))
                pl = bpy.context.active_object; pl.data.energy = 65; pl.data.color = (1.0, 0.72, 0.35)
                pl.data.shadow_soft_size = 0.25
        for sx in (-4.4, 4.6):
            tx = sx + rnd.uniform(-0.3, 0.3)
            cyl(f"tr_{y}_{sx}", (tx, y + 0.4, 1.4), 0.18, 2.8, TRUNK, verts=12)
            for j, (ox, oy, oz, r) in enumerate([(0, 0, 2.95, 1.4), (-1.1, 0.2, 2.7, 0.9), (1.1, -0.2, 2.75, 0.95), (0.2, 0.8, 2.65, 0.85)]):
                ball(f"can_{y}_{sx}_{j}", (tx + ox, y + 0.4 + oy, oz), (r, r, r * 0.55), LEAF, segs=14, rings=10)

    # Distant Pinoy barangay/city silhouette rooftops framing (NOT blocking) the central sunset disc
    for i in range(12):
        bx = -14 + i * 2.5
        if abs(bx) < 2.9: continue
        bh = rnd.uniform(2.2, 5.2)
        box(f"sil_{i}", (bx, 20.5 + rnd.uniform(-1.5, 2.0), bh / 2 - 0.1), (rnd.uniform(1.8, 2.6), 2.2, bh), SILH)

    # Clouds
    cloud_cluster("cl1", -4.5, 22, 9.2, 2.1, CLOUD)
    cloud_cluster("cl2", 4.2, 24, 10.6, 2.4, CLOUD)
    cloud_cluster("cl3", 0.2, 25, 7.6, 1.6, CLOUD)

    # Foreground framing tall grass (softened by DOF)
    for i in range(30):
        gx = rnd.uniform(-3.6, 3.6)
        if abs(gx) < 1.55: continue
        gy = rnd.uniform(-5.2, -3.2)
        cone(f"fgg_{i}", (gx, gy, 0.34), 0.13, 0.01, 0.72, LEAF, verts=6, rot=(rnd.uniform(-0.22, 0.22), rnd.uniform(-0.22, 0.22), 0))

    dust_motes(rnd, 95, (-3.5, 3.5), (-2.0, 9.0), (0.4, 3.8), col_rgb=(1.0, 0.82, 0.48), strength=1.4)

    # Low golden-hour sun casting long dramatic shadows across the walkway
    bpy.ops.object.light_add(type="SUN", location=(6, 10, 5))
    sun = bpy.context.active_object; sun.data.energy = 3.8; sun.data.color = (1.0, 0.64, 0.34)
    sun.rotation_euler = (math.radians(74), 0, math.radians(-148))

    bpy.ops.object.camera_add()
    cam = bpy.context.active_object; sc.camera = cam
    point_camera_at(cam, (0.25, -5.85, 1.78), (0.0, 3.8, 1.48), lens=32, fstop=3.8)
    render_to(sc, "bg_s5_daan_sunset.jpg")


# ==============================================================================
# SET 3: LUNETA-STYLE GRAND PARK (S6 payoff two-shot + S7 Josh outro)
# ==============================================================================
def build_park():
    if not (want("bg_s6_park_day") or want("bg_s7_park_outro")): return
    clear_scene()
    sc = bpy.context.scene
    rnd = random.Random(404)
    setup_render(sc, look="Punchy", exposure=0.05)
    set_world(sc, (0.26, 0.48, 0.82), strength=0.45, fog_density=0.011, fog_col=(0.86, 0.84, 0.78), aniso=0.48)
    make_sky_dome((1.0, 0.82, 0.56), (0.22, 0.48, 0.92), mid_col=(0.56, 0.76, 0.96), strength=0.95, loc=(0, 6, 2), scale=(44, 44, 28))

    GRASS = tex_mat("damo", (0.08, 0.27, 0.06), (0.17, 0.42, 0.11), scale=8, bump=0.28)
    PATH = stone_mat("daan", (0.56, 0.48, 0.36), (0.70, 0.60, 0.45), scale=2.5, bump=0.30)
    STONE = stone_mat("bato", (0.44, 0.42, 0.38), (0.58, 0.55, 0.49), scale=2.8, bump=0.36)
    BASIN = stone_mat("basin_stone", (0.54, 0.32, 0.22), (0.68, 0.42, 0.30), scale=3.2, bump=0.38)
    WATER = water_mat("tubig", (0.22, 0.62, 0.96), alpha=0.72)
    SPRAY = water_mat("spray", (0.68, 0.88, 1.0), alpha=0.44)
    WOOD = tex_mat("kahoy", (0.26, 0.13, 0.05), (0.42, 0.24, 0.10), scale=4, bump=0.25)
    LEAF = tex_mat("dahon", (0.06, 0.22, 0.06), (0.14, 0.36, 0.09), scale=8, bump=0.45)
    LEAF2 = tex_mat("dahon2", (0.10, 0.32, 0.07), (0.22, 0.45, 0.12), scale=8, bump=0.45)
    TRUNK = tex_mat("puno", (0.18, 0.10, 0.05), (0.30, 0.19, 0.09), scale=5, bump=0.45)
    ROOF = tex_mat("bubong", (0.50, 0.16, 0.09), (0.66, 0.26, 0.14), scale=6, bump=0.32)
    GOLD = mat("ginto", (0.78, 0.54, 0.14), rough=0.30, spec=0.7)
    WHITE = tex_mat("puti", (0.80, 0.78, 0.72), (0.90, 0.88, 0.82), scale=4, bump=0.14)
    SOIL = tex_mat("lupa", (0.16, 0.10, 0.05), (0.26, 0.16, 0.08), scale=7, bump=0.38)
    LAMP = emit_mat("ilaw", (1.0, 0.80, 0.42), 2.2)
    IRON = mat("bakal", (0.09, 0.15, 0.12), rough=0.55)
    RED = mat("bp", (0.70, 0.12, 0.14)); YEL = mat("bd", (0.88, 0.64, 0.10))
    PINK = mat("bpk", (0.86, 0.42, 0.54)); BLUE = mat("bb", (0.16, 0.42, 0.78))
    CLOUD = emit_mat("ulap", (1.0, 0.98, 0.94), 0.78, no_shadow=True)

    box("lawn", (0, 4.5, -0.06), (34, 30, 0.12), GRASS)
    box("pathway", (0, 0.5, 0.02), (2.7, 13.0, 0.06), PATH)
    cyl("plaza_rim", (0, 4.6, 0.03), 3.85, 0.07, STONE, verts=44)
    cyl("plaza", (0, 4.6, 0.07), 3.60, 0.08, PATH, verts=44)
    torus("plaza_ring", (0, 4.6, 0.12), 2.95, 0.055, STONE)

    for i in range(15):
        yy = -4.2 + i * 0.64
        for sx in (-1.48, 1.48):
            box(f"edg_{sx}_{i}", (sx, yy, 0.07), (0.24, 0.36, 0.13), STONE, rot=(0, 0, rnd.uniform(-0.12, 0.12)))

    # Fountain with smooth curved water arcs (soft translucent shader, not white sticks)
    FY = 4.8
    torus("f_rim", (0, FY, 0.88), 1.98, 0.14, STONE)
    cyl("f_basin", (0, FY, 0.42), 1.98, 0.84, BASIN, verts=48, smooth=True)
    cyl("f_water", (0, FY, 0.82), 1.76, 0.08, WATER, verts=48, smooth=True)
    cyl("f_pillar", (0, FY, 1.48), 0.23, 1.65, STONE, verts=28, smooth=True)
    cyl("f_bowl", (0, FY, 2.26), 0.88, 0.18, STONE, verts=36, smooth=True)
    ball("f_top", (0, FY, 2.58), (0.20, 0.20, 0.26), STONE, segs=16, rings=12)
    for i in range(8):
        a = i * math.tau / 8
        pts = [(math.cos(a) * (0.35 + t * 1.25), FY + math.sin(a) * (0.35 + t * 1.25), 2.38 + math.sin(t * math.pi) * 0.55 - t * 1.45) for t in [k / 6.0 for k in range(7)]]
        for k in range(len(pts) - 1):
            p0, p1 = pts[k], pts[k + 1]
            mx, my, mz = (p0[0]+p1[0])/2, (p0[1]+p1[1])/2, (p0[2]+p1[2])/2
            dx, dy, dz = p1[0]-p0[0], p1[1]-p0[1], p1[2]-p0[2]
            seg_len = math.sqrt(dx*dx + dy*dy + dz*dz)
            from mathutils import Vector
            rot_e = Vector((dx, dy, dz)).to_track_quat("Z", "Y").to_euler()
            j = cyl(f"jet_{i}_{k}", (mx, my, mz), 0.024 * (1 - k * 0.08), seg_len * 1.05, SPRAY, verts=8, rot=rot_e)
            try: j.visible_shadow = False
            except Exception: pass
        sp = ball(f"spl_{i}", (math.cos(a) * 1.60, FY + math.sin(a) * 1.60, 0.89), (0.11, 0.11, 0.05), SPRAY, segs=10, rings=8)
        try: sp.visible_shadow = False
        except Exception: pass

    # Gazebo (positioned slightly inward so full roof reads nicely)
    GX, GY = -3.45, 5.8
    cyl("gz_fl", (GX, GY, 0.14), 1.6, 0.28, STONE, verts=24)
    for i in range(6):
        a = i * math.tau / 6
        cyl(f"gz_c{i}", (GX + 1.32 * math.cos(a), GY + 1.32 * math.sin(a), 1.25), 0.07, 1.95, WHITE, verts=12)
        if i % 2 == 0:
            ball(f"gz_l{i}", (GX + 1.15 * math.cos(a), GY + 1.15 * math.sin(a), 2.05), (0.10, 0.10, 0.13), LAMP, segs=12, rings=8)
    torus("gz_rail", (GX, GY, 1.05), 1.32, 0.035, WHITE)
    torus("gz_beam", (GX, GY, 2.18), 1.34, 0.06, WOOD)
    cone("gz_roof", (GX, GY, 2.78), 2.15, 0.12, 1.1, ROOF, verts=24)
    ball("gz_fin", (GX, GY, 3.46), (0.12, 0.12, 0.16), GOLD, segs=12, rings=8)

    # Obelisk
    OX, OY = 3.35, 6.2
    box("ob_b1", (OX, OY, 0.40), (1.25, 1.25, 0.8), STONE)
    box("ob_b2", (OX, OY, 0.95), (0.95, 0.95, 0.35), STONE)
    cone("ob_sh", (OX, OY, 2.75), 0.56, 0.32, 3.3, STONE, verts=4, rot=(0, 0, math.radians(45)))
    cone("ob_tip", (OX, OY, 4.65), 0.36, 0.02, 0.6, GOLD, verts=4, rot=(0, 0, math.radians(45)))

    def acacia(x, y, s=1.0):
        cyl(f"at_{x}_{y}", (x, y, 0.95 * s), 0.14 * s, 1.9 * s, TRUNK, verts=12)
        cyl(f"as1_{x}_{y}", (x - 0.45 * s, y, 1.85 * s), 0.07 * s, 1.1 * s, TRUNK, verts=8, rot=(0, math.radians(38), 0))
        cyl(f"as2_{x}_{y}", (x + 0.45 * s, y, 1.85 * s), 0.07 * s, 1.1 * s, TRUNK, verts=8, rot=(0, math.radians(-38), 0))
        blobs = [(0, 0, 2.45, 0.95), (-0.82, 0.15, 2.12, 0.62), (0.82, -0.1, 2.15, 0.58), (-0.4, -0.45, 2.3, 0.6),
                 (0.45, 0.5, 2.35, 0.6), (0, 0.55, 2.0, 0.55), (-0.15, -0.6, 2.05, 0.5)]
        for j, (ox, oy, oz, r) in enumerate(blobs):
            ball(f"ac_{x}_{y}_{j}", (x + ox * s, y + oy * s, oz * s), (r * s, r * s, r * 0.72 * s), LEAF if j % 2 else LEAF2, segs=14, rings=10)

    acacia(-4.2, 2.2, 1.0); acacia(4.4, 2.4, 1.08); acacia(-5.4, 7.2, 1.25); acacia(5.5, 5.8, 0.95)
    for i, x in enumerate([-7.2, -5.0, -2.5, 2.6, 5.0, 7.2]):
        ball(f"bg_tr_{i}", (x, 12.2, 1.75), (1.75, 1.4, 1.6), LEAF2, segs=14, rings=10)
        cyl(f"bg_tk_{i}", (x, 12.2, 0.55), 0.15, 1.1, TRUNK, verts=8)

    # Flower beds & benches
    for sx in (-2.05, 2.05):
        box(f"fb_{sx}", (sx, 1.3, 0.14), (0.85, 4.4, 0.28), SOIL)
        fm = [RED, YEL, PINK]
        for j in range(14):
            yy = -0.65 + j * 0.30
            ball(f"flf_{sx}_{j}", (sx, yy, 0.34), (0.30, 0.20, 0.14), LEAF2, segs=10, rings=8)
            ball(f"flw_{sx}_{j}", (sx + (0.20 if j % 2 else -0.20), yy + 0.08, 0.46), (0.085, 0.085, 0.085), fm[j % 3], segs=8, rings=6)

    def bench(bx, rz, tag):
        for k in range(3):
            box(f"bs{tag}_{k}", (bx, 2.75 + k * 0.14, 0.48), (1.35, 0.11, 0.07), WOOD, rot=(0, 0, rz))
            box(f"bb{tag}_{k}", (bx, 3.07, 0.72 + k * 0.18), (1.35, 0.07, 0.12), WOOD, rot=(-0.18, 0, rz))
        for lx in (-0.52, 0.52):
            box(f"bl{tag}_{lx}", (bx + lx, 2.83, 0.24), (0.09, 0.40, 0.48), IRON, rot=(0, 0, rz))
    bench(-2.3, 0.18, "L"); bench(2.3, -0.18, "R")

    for lx in (-1.85, 1.85):
        cyl(f"lpost_{lx}", (lx, 3.2, 1.2), 0.05, 2.4, IRON, verts=10)
        cyl(f"larm_{lx}", (lx, 3.05, 2.48), 0.035, 0.4, IRON, verts=8, rot=(math.radians(65), 0, 0))
        box(f"lbox_{lx}", (lx, 2.88, 2.32), (0.26, 0.26, 0.34), LAMP)

    # Banderitas spanning nicely across the plaza
    for px in (-2.15, 2.15):
        cyl(f"fp_{px}", (px, 0.45, 1.7), 0.05, 3.4, WOOD, verts=10)
    fms = [RED, YEL, BLUE, PINK]
    for j in range(13):
        t = j / 12.0
        fx = -2.15 + t * 4.3
        fz = 3.25 - math.sin(t * math.pi) * 0.45
        f = cone(f"bnd_{j}", (fx, 0.45, fz - 0.14), 0.16, 0.01, 0.30, fms[j % 4], verts=3, rot=(math.radians(180), 0, math.radians(30)))
        f.scale = (1.0, 0.22, 1.0)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    # Fluffy multi-puff sunlit clouds
    cloud_cluster("pc1", -3.2, 16.5, 8.8, 1.6, CLOUD)
    cloud_cluster("pc2", 2.8, 17.5, 10.1, 1.8, CLOUD)
    cloud_cluster("pc3", 5.8, 16.0, 8.2, 1.2, CLOUD)

    # Foreground framing tall grass
    for i in range(34):
        gx = rnd.uniform(-3.6, 3.6)
        if abs(gx) < 1.45: continue
        gy = rnd.uniform(-5.4, -3.5)
        cone(f"pfg_{i}", (gx, gy, 0.32), 0.15, 0.01, 0.64, LEAF2, verts=6, rot=(rnd.uniform(-0.22, 0.22), rnd.uniform(-0.22, 0.22), 0))
        if i % 4 == 0:
            ball(f"pff_{i}", (gx, gy, 0.45), (0.065, 0.065, 0.065), PINK if i % 8 else YEL, segs=8, rings=6)

    dust_motes(rnd, 110, (-3.6, 3.6), (-2.0, 6.5), (0.35, 3.4), col_rgb=(1.0, 0.88, 0.62), strength=1.25)

    bpy.ops.object.light_add(type="SUN", location=(5, 2, 9))
    sun = bpy.context.active_object; sun.data.energy = 3.5; sun.data.color = (1.0, 0.78, 0.50)
    sun.rotation_euler = (math.radians(56), 0, math.radians(-50))

    bpy.ops.object.camera_add()
    cam = bpy.context.active_object; sc.camera = cam

    if want("bg_s6_park_day"):
        point_camera_at(cam, (0.05, -7.8, 2.15), (0.0, 4.2, 1.65), lens=32, fstop=4.2)
        render_to(sc, "bg_s6_park_day.jpg")
    if want("bg_s7_park_outro"):
        point_camera_at(cam, (0.35, -4.4, 1.78), (-0.15, 4.6, 1.70), lens=35, fstop=3.2)
        render_to(sc, "bg_s7_park_outro.jpg")


# ==============================================================================
build_kwartho("cozy")
build_kwartho("night")
build_daan_sunset()
build_park()
print("ALL HYBRID BG PLATES DONE ->", OUT)
