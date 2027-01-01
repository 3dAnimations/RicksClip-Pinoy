# Fresh BG sample for "Gulay Naka-Wheelchair": two cottages side by side —
# modest bahay on the left (sa amin), bigger gated painted house on the right (kabilang cottage).
# Warm morning light, sky dome, light fog, dust motes, DOF. Single still @65% for style review.
# Run: bash tools/blender.sh -b --factory-startup -y -P Skill/ricks-clip/projects/gulay-naka-wheelchair/tools/render_bg_sample.py
import bpy, os, math, random
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "review"); os.makedirs(OUT, exist_ok=True)
RND = random.Random(7)

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
try: sc.render.engine = "BLENDER_EEVEE_NEXT"
except Exception: sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 65
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 92
try: sc.eevee.taa_render_samples = 24
except Exception: pass
try: sc.eevee.use_gtao = True
except Exception: pass
try: sc.eevee.use_raytracing = True
except Exception: pass
try: sc.view_settings.look = "Punchy"
except Exception: pass
sc.world = bpy.data.worlds.new("W"); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.45, 0.62, 0.90, 1); bg.inputs[1].default_value = 0.25

def mat(name, rgb, rough=0.9):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1); bs.inputs["Roughness"].default_value = rough
    return m

def tex_mat(name, c1, c2, scale=6.0, bump=0.25):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bs = nt.nodes["Principled BSDF"]; bs.inputs["Roughness"].default_value = 0.95
    tc = nt.nodes.new("ShaderNodeTexCoord"); noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale; noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.8
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
    bumpn = nt.nodes.new("ShaderNodeBump"); bumpn.inputs["Strength"].default_value = bump; bumpn.inputs["Distance"].default_value = 0.06
    nt.links.new(tc.outputs["Generated"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bs.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bumpn.inputs["Height"])
    nt.links.new(bumpn.outputs["Normal"], bs.inputs["Normal"])
    return m

def emit_mat(name, rgb, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*rgb, 1)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], nt.nodes["Material Output"].inputs[0])
    return m

def box(name, loc, dims, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

def cyl(name, loc, radius, depth, material, verts=16, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

def cone(name, loc, r1, r2, depth, material, verts=14, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

def ball(name, loc, scale, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale; o.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if material: o.data.materials.append(material)
    return o

def beam(name, p1, p2, r, material):
    a, b = Vector(p1), Vector(p2)
    mid = (a + b) / 2; d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=r, depth=d.length, location=mid)
    o = bpy.context.active_object; o.name = name
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = d.normalized().to_track_quat("Z", "Y")
    if material: o.data.materials.append(material)
    return o

# ---- materials ----
DIRT = tex_mat("lupa", (0.42, 0.32, 0.20), (0.55, 0.44, 0.30), scale=7, bump=0.35)
PATHM = tex_mat("daan", (0.50, 0.43, 0.34), (0.61, 0.54, 0.43), scale=6, bump=0.25)
WOOD = tex_mat("kahoy_liit", (0.30, 0.18, 0.09), (0.44, 0.28, 0.14), scale=3, bump=0.3)
WOOD_D = tex_mat("kahoy_dark", (0.22, 0.13, 0.07), (0.34, 0.21, 0.11), scale=3, bump=0.3)
NIPA = tex_mat("nipa_bubong", (0.36, 0.25, 0.10), (0.48, 0.35, 0.15), scale=8, bump=0.5)
CREAM = tex_mat("pader_kulay", (0.78, 0.68, 0.50), (0.88, 0.79, 0.62), scale=4, bump=0.25)
TEAL = tex_mat("pader_teal", (0.22, 0.50, 0.48), (0.32, 0.60, 0.57), scale=4, bump=0.25)
TERRA = tex_mat("bubong_lupa", (0.55, 0.24, 0.14), (0.68, 0.36, 0.20), scale=8, bump=0.45)
LEAF = tex_mat("dahon", (0.05, 0.22, 0.07), (0.11, 0.34, 0.10), scale=7, bump=0.5)
WHITE = mat("puti", (0.92, 0.90, 0.85)); GLASS = mat("salamin", (0.12, 0.20, 0.28), 0.15)
BLACK = mat("itim", (0.06, 0.05, 0.06), 0.8)
PINK = mat("rosas", (0.90, 0.45, 0.60)); REDF = mat("pula_bulaklak", (0.85, 0.22, 0.20)); YELF = mat("dilaw_bulaklak", (0.95, 0.75, 0.20))
CLOTH1 = mat("damit1", (0.85, 0.40, 0.30)); CLOTH2 = mat("damit2", (0.30, 0.55, 0.80)); CLOTH3 = mat("damit3", (0.95, 0.85, 0.55))
DUST = emit_mat("alabok", (1.0, 0.88, 0.66), 0.8)

# ---- sky dome + fog ----
dome_m = bpy.data.materials.new("kalangitan"); dome_m.use_nodes = True; dome_m.shadow_method = "NONE"
dnt = dome_m.node_tree; dnt.nodes.clear()
dtc = dnt.nodes.new("ShaderNodeTexCoord"); dsep = dnt.nodes.new("ShaderNodeSeparateXYZ")
dramp = dnt.nodes.new("ShaderNodeValToRGB")
dramp.color_ramp.elements[0].position = 0.40; dramp.color_ramp.elements[0].color = (1.0, 0.78, 0.50, 1)
dramp.color_ramp.elements[1].position = 0.62; dramp.color_ramp.elements[1].color = (0.40, 0.62, 0.95, 1)
dem = dnt.nodes.new("ShaderNodeEmission"); dem.inputs["Strength"].default_value = 0.9
dout = dnt.nodes.new("ShaderNodeOutputMaterial")
dnt.links.new(dtc.outputs["Object"], dsep.inputs["Vector"]); dnt.links.new(dsep.outputs["Z"], dramp.inputs["Fac"])
dnt.links.new(dramp.outputs["Color"], dem.inputs["Color"]); dnt.links.new(dem.outputs[0], dout.inputs[0])
dome = ball("kalangitan_dome", (0, 4, 2), (34, 34, 22), dome_m)
try: dome.visible_shadow = False
except Exception: pass
try:
    vol = sc.world.node_tree.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Density"].default_value = 0.0012
    vol.inputs["Color"].default_value = (0.90, 0.82, 0.66, 1)
    sc.world.node_tree.links.new(vol.outputs[0], sc.world.node_tree.nodes["World Output"].inputs["Volume"])
except Exception as e: print("fog skip", e)

# ---- ground + center path ----
box("lupa_ground", (0, 3.0, -0.06), (15, 17, 0.12), DIRT)
box("daan_path", (0, 1.2, 0.015), (1.45, 13, 0.03), PATHM)

def cottage(prefix, cx, cy, w, d, h, wall_m, roof_m, trim_m, richer=False):
    box(prefix+"_bahay", (cx, cy, h/2), (w, d, h), wall_m)
    # pyramid hip roof (reads as a cottage roof from the front)
    roof = cone(prefix+"_bubong", (cx, cy, h + 0.55), (w*0.78), 0.12, 1.1, roof_m, verts=4, rot=(0, 0, math.radians(45)))
    roof.scale = (1.18, 0.92, 1.0)
    fy = cy - d/2 - 0.03
    # door + window on front face (camera side)
    box(prefix+"_pinto", (cx - w*0.22, fy, 0.85), (0.62, 0.08, 1.7), WOOD_D)
    box(prefix+"_bintana_frame", (cx + w*0.26, fy, 1.35), (0.85, 0.08, 0.8), trim_m)
    box(prefix+"_bintana_glass", (cx + w*0.26, fy-0.03, 1.35), (0.70, 0.06, 0.65), GLASS)
    box(prefix+"_bintana_cross_v", (cx + w*0.26, fy-0.05, 1.35), (0.07, 0.05, 0.65), trim_m)
    box(prefix+"_bintana_cross_h", (cx + w*0.26, fy-0.05, 1.35), (0.70, 0.05, 0.07), trim_m)
    # porch posts + step
    for px in (cx - w/2 + 0.15, cx + w/2 - 0.15):
        cyl(prefix+"_poste", (px, fy - 0.55, h*0.33), 0.05, h*0.66, WOOD_D, verts=10)
    box(prefix+"_porch_roof", (cx, fy - 0.35, h*0.72), (w+0.3, 0.9, 0.07), roof_m, rot=(math.radians(14), 0, 0))
    box(prefix+"_hagdan", (cx - w*0.22, fy - 0.45, 0.09), (0.95, 0.7, 0.18), WOOD)

cottage("liit", -1.95, 2.9, 2.3, 1.8, 1.95, WOOD, NIPA, WOOD_D, richer=False)
cottage("yaman", 2.0, 3.1, 2.6, 2.0, 2.35, CREAM, TERRA, TEAL, richer=True)
# teal accent band + white trim on rich house
box("yaman_band", (2.0, 2.07, 1.85), (2.64, 0.06, 0.35), TEAL)
box("yaman_trim", (2.0, 2.07, 2.06), (2.64, 0.06, 0.08), WHITE)

# ---- rich side: picket fence + gate gap + hedge with flowers ----
for i in range(9):
    fx = 1.05 + i*0.38
    if 2.1 < fx < 2.9: continue  # gate opening
    cyl(f"bakod{i}", (fx, 1.55, 0.42), 0.045, 0.84, WHITE, verts=8)
    ball(f"bakod_tuktok{i}", (fx, 1.55, 0.88), (0.06, 0.06, 0.06), WHITE)
box("bakod_rail1", (1.75, 1.55, 0.62), (1.5, 0.05, 0.09), WHITE)
box("bakod_rail2", (3.6, 1.55, 0.62), (1.1, 0.05, 0.09), WHITE)
box("hedge", (3.35, 1.95, 0.32), (1.7, 0.45, 0.64), LEAF)
for i in range(14):
    fm = [PINK, REDF, YELF][i % 3]
    ball(f"bulaklak{i}", (2.65 + RND.uniform(0, 1.4), 1.78, 0.55 + RND.uniform(0, 0.25)), (0.055, 0.055, 0.055), fm)

# ---- poor side: sampayan + bench + pots ----
cyl("samp_post1", (-3.9, 1.3, 0.85), 0.045, 1.7, WOOD_D, verts=10)
cyl("samp_post2", (-1.5, 1.3, 0.85), 0.045, 1.7, WOOD_D, verts=10)
beam("samp_lubid", (-3.9, 1.3, 1.66), (-1.5, 1.3, 1.66), 0.012, BLACK)
for i, cm in enumerate([CLOTH1, CLOTH2, CLOTH3, CLOTH1]):
    box(f"sampay{i}", (-3.55 + i*0.55, 1.3, 1.32), (0.42, 0.04, 0.55), cm, rot=(0, 0, RND.uniform(-0.04, 0.04)))
box("bench_top", (-2.2, 0.55, 0.48), (1.7, 0.5, 0.07), WOOD)
for lx in (-0.7, 0.7):
    box("bench_paa", (-2.2 + lx, 0.55, 0.24), (0.09, 0.42, 0.48), WOOD_D)
for gx, gy in [(-3.4, 2.1), (-1.35, 2.0), (-3.55, 0.9)]:
    cyl(f"paso_{gx}", (gx, gy, 0.22), 0.22, 0.44, mat(f"paso{gx}", (0.62, 0.34, 0.20)), verts=14)
    ball(f"halaman_{gx}", (gx, gy, 0.62), (0.32, 0.32, 0.34), LEAF)

# ---- trees: banana left/back, mango right/back ----
for i, (tx, ty) in enumerate([(-4.3, 5.2), (4.5, 5.6), (-4.6, 2.6)]):
    cyl(f"saging_puno{i}", (tx, ty, 1.1), 0.09, 2.2, LEAF, verts=10)
    for k in range(5):
        ang = -0.9 + k*0.45
        ball(f"saging_dahon{i}_{k}", (tx + math.sin(ang)*0.5, ty, 2.45), (0.08, 0.18, 0.6), LEAF, rot=(0.5, 0, ang))
cyl("mango_puno", (4.2, 6.8, 1.5), 0.16, 3.0, WOOD_D, verts=12)
for i, (mx, mz) in enumerate([(3.6, 3.4), (4.4, 3.8), (4.1, 4.3)]):
    ball(f"mango_dahon{i}", (mx, 6.8, mz), (1.0, 0.9, 0.75), LEAF)

# backdrop tree line + fence so the gap between cottages is not a blank band
for i in range(7):
    ball(f"likod_puno{i}", (-3.3 + i*1.1, 8.6, 1.5), (0.95, 0.75, 0.95), LEAF)
    cyl(f"likod_trunk{i}", (-3.3 + i*1.1, 8.6, 0.55), 0.07, 1.1, WOOD_D, verts=8)
for i in range(11):
    cyl(f"likod_bakod{i}", (-3.4 + i*0.68, 7.3, 0.4), 0.04, 0.8, WOOD, verts=8)
box("likod_bakod_rail", (0, 7.3, 0.58), (7.0, 0.05, 0.08), WOOD)

# grass tufts + stones + dust
for i in range(30):
    gx = RND.uniform(-4.6, 4.6); gy = RND.uniform(-2.2, 7.0)
    if abs(gx) < 1.2 and gy < 5.5: continue
    cone(f"tuft{i}", (gx, gy, 0.13), 0.08, 0.01, 0.26, LEAF, verts=6, rot=(RND.uniform(-0.2, 0.2), RND.uniform(-0.2, 0.2), 0))
for i in range(10):
    ball(f"bato{i}", (RND.uniform(-4.2, 4.2), RND.uniform(-1.8, 5.5), 0.06), (RND.uniform(0.08, 0.2), RND.uniform(0.08, 0.16), 0.07), PATHM)
for i in range(70):
    r = RND.uniform(0.010, 0.028)
    ball(f"alabok{i}", (RND.uniform(-3.2, 3.2), RND.uniform(-2.0, 6.5), RND.uniform(0.3, 3.2)), (r, r, r), DUST)

# ---- morning sun + camera ----
bpy.ops.object.light_add(type="SUN", location=(-5, 2, 7))
sun = bpy.context.active_object; sun.data.energy = 3.4; sun.data.color = (1.0, 0.72, 0.42)
sun.rotation_euler = (math.radians(52), 0, math.radians(-45))
bpy.ops.object.camera_add(location=(0.10, -7.1, 1.55))
cam = bpy.context.active_object; cam.rotation_euler = (1.50, 0, 0); cam.data.lens = 30
sc.camera = cam
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 8.5; cam.data.dof.aperture_fstop = 4.0

sc.render.filepath = os.path.join(OUT, "bg_cottages_sample.jpg")
bpy.ops.render.render(write_still=True)
print("COTTAGE BG RENDERED", sc.render.filepath)
