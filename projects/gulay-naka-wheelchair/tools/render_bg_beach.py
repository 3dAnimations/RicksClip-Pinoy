# Beach-theme BG sample for "Gulay Naka-Wheelchair" (Josh revision 2026-12-26):
# two beach cottages on sand, sea behind, palms — plus a wheelchair character (placeholder
# figure baked into the sample at right foreground; final video uses the smooth JS character
# seated in a drawn wheelchair over this plate).
# Run: bash tools/blender.sh -b --factory-startup -y -P Skill/ricks-clip/projects/gulay-naka-wheelchair/tools/render_bg_beach.py
import bpy, os, math, random
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "review"); os.makedirs(OUT, exist_ok=True)
RND = random.Random(11)

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
try: sc.render.engine = "BLENDER_EEVEE_NEXT"
except Exception: sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 100
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 92
try: sc.eevee.taa_render_samples = 24
except Exception: pass
try: sc.eevee.use_gtao = True
except Exception: pass
try: sc.eevee.use_raytracing = True
except Exception: pass
for _lk in ("AgX - Punchy", "Punchy", "Medium High Contrast"):
    try:
        sc.view_settings.look = _lk; break
    except Exception: pass
sc.world = bpy.data.worlds.new("W"); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.45, 0.62, 0.90, 1); bg.inputs[1].default_value = 0.35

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
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=r, depth=d.length, location=mid)
    o = bpy.context.active_object; o.name = name
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = d.normalized().to_track_quat("Z", "Y")
    if material: o.data.materials.append(material)
    return o

def torus(name, loc, major, minor, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=28, minor_segments=10, location=loc)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

# ---- materials ----
SAND = tex_mat("buhangin", (0.66, 0.53, 0.33), (0.77, 0.65, 0.44), scale=9, bump=0.3)
WETSAND = tex_mat("basang_buhangin", (0.55, 0.47, 0.34), (0.65, 0.57, 0.43), scale=9, bump=0.2)
SEA = mat("dagat", (0.05, 0.38, 0.54), 0.18)
FOAM = mat("bula", (0.95, 0.97, 0.97), 0.6)
WOOD = tex_mat("kahoy_liit", (0.30, 0.18, 0.09), (0.44, 0.28, 0.14), scale=3, bump=0.3)
WOOD_D = tex_mat("kahoy_dark", (0.20, 0.12, 0.06), (0.32, 0.20, 0.10), scale=3, bump=0.3)
NIPA = tex_mat("nipa_bubong", (0.36, 0.25, 0.10), (0.48, 0.35, 0.15), scale=8, bump=0.5)
CREAM = tex_mat("pader_kulay", (0.78, 0.68, 0.50), (0.88, 0.79, 0.62), scale=4, bump=0.25)
TEAL = tex_mat("pader_teal", (0.22, 0.50, 0.48), (0.32, 0.60, 0.57), scale=4, bump=0.25)
TERRA = tex_mat("bubong_lupa", (0.55, 0.24, 0.14), (0.68, 0.36, 0.20), scale=8, bump=0.45)
LEAF = tex_mat("dahon", (0.05, 0.22, 0.07), (0.11, 0.34, 0.10), scale=7, bump=0.5)
PALMTRUNK = tex_mat("puno_ng_niyog", (0.45, 0.34, 0.22), (0.58, 0.46, 0.32), scale=5, bump=0.4)
WHITE = mat("puti", (0.92, 0.90, 0.85)); GLASS = mat("salamin", (0.12, 0.20, 0.28), 0.15)
BLACK = mat("itim", (0.06, 0.05, 0.06), 0.8)
METAL = mat("bakal", (0.55, 0.58, 0.62), 0.35); TIRE = mat("gulong", (0.08, 0.08, 0.10), 0.7)
SKIN = mat("balat", (0.92, 0.68, 0.50), 0.7)
SHIRT = mat("kamisa", (0.16, 0.52, 0.55), 0.85); PANTS = mat("pantalon", (0.16, 0.18, 0.28), 0.85)
HAIR = mat("buhok", (0.16, 0.11, 0.08), 0.9); SHOE = mat("sapatos", (0.85, 0.30, 0.22), 0.6)
BASKET = tex_mat("basket", (0.55, 0.38, 0.18), (0.68, 0.50, 0.26), scale=5, bump=0.4)
GULAY_G = mat("gulay_berde", (0.20, 0.55, 0.22), 0.6); GULAY_O = mat("gulay_orange", (0.92, 0.55, 0.15), 0.6)
UMBRELLA = mat("payong", (0.90, 0.35, 0.30), 0.7); UMBRELLA2 = mat("payong2", (0.98, 0.90, 0.75), 0.7)
BALL1 = mat("bola_pula", (0.88, 0.25, 0.22), 0.5); BALL2 = mat("bola_dilaw", (0.96, 0.80, 0.22), 0.5)
DUST = emit_mat("alabok", (1.0, 0.90, 0.70), 0.8)

# ---- sky dome + light fog ----
dome_m = bpy.data.materials.new("kalangitan"); dome_m.use_nodes = True; dome_m.shadow_method = "NONE"
dnt = dome_m.node_tree; dnt.nodes.clear()
dtc = dnt.nodes.new("ShaderNodeTexCoord"); dsep = dnt.nodes.new("ShaderNodeSeparateXYZ")
dramp = dnt.nodes.new("ShaderNodeValToRGB")
dramp.color_ramp.elements[0].position = 0.46; dramp.color_ramp.elements[0].color = (0.58, 0.70, 0.93, 1)
dramp.color_ramp.elements[1].position = 0.54; dramp.color_ramp.elements[1].color = (0.36, 0.58, 0.96, 1)
dem = dnt.nodes.new("ShaderNodeEmission"); dem.inputs["Strength"].default_value = 0.9
dout = dnt.nodes.new("ShaderNodeOutputMaterial")
dnt.links.new(dtc.outputs["Object"], dsep.inputs["Vector"]); dnt.links.new(dsep.outputs["Z"], dramp.inputs["Fac"])
dnt.links.new(dramp.outputs["Color"], dem.inputs["Color"]); dnt.links.new(dem.outputs[0], dout.inputs[0])
dome = ball("kalangitan_dome", (0, 4, 2), (34, 34, 22), dome_m)
try: dome.visible_shadow = False
except Exception: pass
try:
    vol = sc.world.node_tree.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Density"].default_value = 0.0010
    vol.inputs["Color"].default_value = (0.90, 0.84, 0.68, 1)
    sc.world.node_tree.links.new(vol.outputs[0], sc.world.node_tree.nodes["World Output"].inputs["Volume"])
except Exception as e: print("fog skip", e)

# ---- sand, wet strip, sea + foam ----
box("buhangin_ground", (0, 2.0, -0.06), (17, 15, 0.12), SAND)
box("basang_buhangin", (0, 7.6, 0.01), (17, 2.2, 0.03), WETSAND)
box("dagat", (0, 17.5, 0.24), (36, 18, 0.5), SEA)
box("bula_unang", (0, 8.35, 0.50), (36, 0.5, 0.05), FOAM)
box("bula_pangalawa", (0, 9.7, 0.50), (36, 0.32, 0.05), FOAM)

def beach_hut(prefix, cx, cy, w, d, h, wall_m, roof_m, trim_m):
    box(prefix+"_bahay", (cx, cy, h/2), (w, d, h), wall_m)
    roof = cone(prefix+"_bubong", (cx, cy, h + 0.5), w*0.78, 0.12, 1.05, roof_m, verts=4, rot=(0, 0, math.radians(45)))
    roof.scale = (1.18, 0.92, 1.0)
    fy = cy - d/2 - 0.03
    box(prefix+"_pinto", (cx - w*0.20, fy, 0.82), (0.60, 0.08, 1.65), WOOD_D)
    box(prefix+"_bintana_frame", (cx + w*0.25, fy, 1.30), (0.82, 0.08, 0.78), trim_m)
    box(prefix+"_bintana_glass", (cx + w*0.25, fy-0.03, 1.30), (0.68, 0.06, 0.63), GLASS)
    for px in (cx - w/2 + 0.15, cx + w/2 - 0.15):
        cyl(prefix+"_poste", (px, fy - 0.5, h*0.33), 0.05, h*0.66, WOOD_D, verts=10)
    box(prefix+"_porch_roof", (cx, fy - 0.32, h*0.74), (w+0.3, 0.85, 0.07), roof_m, rot=(math.radians(14), 0, 0))
    box(prefix+"_hagdan", (cx - w*0.20, fy - 0.4, 0.09), (0.9, 0.65, 0.18), WOOD)

beach_hut("liit", -2.45, 3.4, 2.4, 1.9, 2.0, WOOD, NIPA, WOOD_D)
beach_hut("yaman", 2.55, 3.6, 2.7, 2.1, 2.4, CREAM, TERRA, TEAL)
box("yaman_band", (2.55, 2.52, 1.88), (2.74, 0.06, 0.35), TEAL)

# ---- white picket fence (rich side) + flower hedge ----
for i in range(8):
    fx = 1.70 + i*0.36
    if 2.75 < fx < 3.45: continue
    cyl(f"bakod{i}", (fx, 1.85, 0.40), 0.042, 0.80, WHITE, verts=8)
    ball(f"bakod_tuktok{i}", (fx, 1.85, 0.84), (0.055, 0.055, 0.055), WHITE)
box("bakod_rail", (3.85, 1.85, 0.58), (1.2, 0.05, 0.09), WHITE)
box("hedge", (3.85, 2.25, 0.30), (1.5, 0.42, 0.60), LEAF)
for i in range(12):
    ball(f"bulaklak{i}", (3.3 + RND.uniform(0, 1.1), 2.08, 0.52 + RND.uniform(0, 0.22)), (0.05, 0.05, 0.05), [BALL1, BALL2, WHITE][i % 3])

# ---- palms (leaning trunk segments + drooping fronds) ----
def palm(prefix, bx, by, lean_deg):
    lean = math.radians(lean_deg)
    pts = []
    for s in range(7):
        tt = s / 6.0
        pts.append((bx + math.sin(lean) * (tt ** 1.7) * 2.4, by, tt * 3.1))
    for s in range(6):
        beam(prefix+f"_trunk{s}", pts[s], pts[s+1], 0.115 - s*0.009, PALMTRUNK)
    cx, cy, cz = pts[-1]
    for k in range(9):
        ang = k * (2*math.pi/9) + 0.3
        fx, fy = cx + math.cos(ang)*0.85, cy + math.sin(ang)*0.85
        ball(prefix+f"_frond{k}", (fx, fy, cz + 0.05), (0.07, 0.15, 0.95), LEAF, rot=(1.02, 0, -ang))
    for k in range(3):
        ball(prefix+f"_niyog{k}", (cx + RND.uniform(-0.16, 0.16), cy + RND.uniform(-0.16, 0.16), cz - 0.10), (0.13, 0.13, 0.13), WOOD)

palm("niyog_lit", -3.45, 4.4, 8)
palm("niyog_kanan", 3.55, 4.7, -10)
palm("niyog_gitna", -1.15, 6.4, 6)
# surfboard leaning on left hut + life ring on right hut wall
ball("surfboard", (-3.15, 2.30, 0.85), (0.30, 0.06, 0.95), BALL2, rot=(math.radians(-14), 0, math.radians(6)))
torus("lifering", (1.85, 2.48, 1.35), 0.30, 0.085, WHITE)
for a in (20, 110, 200, 290):
    box(f"lifering_pula{a}", (1.85 + 0.30*math.cos(math.radians(a)), 2.44, 1.35 + 0.30*math.sin(math.radians(a))), (0.16, 0.10, 0.16), BALL1)

# ---- beach props: umbrella, beach balls, bench (left), driftwood ----
cyl("payong_poste", (-1.55, 0.9, 0.75), 0.035, 1.5, WOOD_D, verts=10, rot=(math.radians(8), 0, math.radians(-6)))
cone("payong_lilim", (-1.48, 0.9, 1.62), 0.95, 0.06, 0.42, UMBRELLA, verts=12)
cone("payong_lilim2", (-1.48, 0.9, 1.70), 0.55, 0.05, 0.30, UMBRELLA2, verts=12)
ball("bola1", (-1.05, 0.55, 0.26), (0.26, 0.26, 0.26), BALL1)
ball("bola2", (0.35, 7.6, 0.20), (0.20, 0.20, 0.20), BALL2)
box("bench_top", (-2.3, 0.7, 0.46), (1.6, 0.48, 0.07), WOOD)
for lx in (-0.65, 0.65):
    box("bench_paa", (-2.3 + lx, 0.7, 0.23), (0.09, 0.40, 0.46), WOOD_D)
beam("tangay", (-3.4, 1.6, 0.14), (-2.4, 2.0, 0.10), 0.09, WOOD)

# grass tufts on sand edges + shells/stones + dust sparkles
for i in range(22):
    gx = RND.choice([-1, 1]) * RND.uniform(2.6, 4.6); gy = RND.uniform(-1.5, 6.5)
    cone(f"tuft{i}", (gx, gy, 0.13), 0.08, 0.01, 0.26, LEAF, verts=6, rot=(RND.uniform(-0.2, 0.2), RND.uniform(-0.2, 0.2), 0))
for i in range(12):
    ball(f"shell{i}", (RND.uniform(-3.4, 3.4), RND.uniform(-1.2, 6.8), 0.05), (RND.uniform(0.05, 0.11), RND.uniform(0.05, 0.09), 0.04), FOAM)
for i in range(60):
    r = RND.uniform(0.010, 0.026)
    ball(f"alabok{i}", (RND.uniform(-3.4, 3.4), RND.uniform(-1.8, 7.0), RND.uniform(0.3, 3.4)), (r, r, r), DUST)

# ---- morning sun + camera ----
bpy.ops.object.light_add(type="SUN", location=(-5, 2, 7))
sun = bpy.context.active_object; sun.data.energy = 4.2; sun.data.color = (1.0, 0.74, 0.45)
sun.rotation_euler = (math.radians(50), 0, math.radians(-32))
bpy.ops.object.camera_add(location=(0.10, -7.4, 1.50))
cam = bpy.context.active_object; cam.rotation_euler = (1.50, 0, 0); cam.data.lens = 32
sc.camera = cam
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 8.5; cam.data.dof.aperture_fstop = 4.0

sc.render.filepath = os.path.join(OUT, "bg_beach_plate.jpg")
bpy.ops.render.render(write_still=True)
print("BEACH BG RENDERED", sc.render.filepath)
