# Pinoy Tall-Tale style background sample: eskinita alley with sari-sari store,
# jeepney approaching, tricycle parked, laundry lines, banderitas, utility wires.
# Warm late-afternoon light, sky dome gradient, fog volume, dust motes, DOF.
# Run: bash tools/blender.sh -b --factory-startup -y -P pinoy_bg_sample.py
# Output: bg_library/pinoy_eskinita_sari.jpg (702x1248 @65% for sample review)
import bpy, os, math, random
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "bg_library"); os.makedirs(OUT, exist_ok=True)
RND = random.Random(42)

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 65
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 92
try: sc.eevee.taa_render_samples = 24
except Exception: pass
try: sc.eevee.use_gtao = True
except Exception: pass
try: sc.view_settings.look = "Punchy"
except Exception: pass
sc.world = bpy.data.worlds.new("W"); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.45, 0.62, 0.90, 1); bg.inputs[1].default_value = 0.4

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
    nt.links.new(noise.outputs["Fac"], bumpn.inputs["Height"]); nt.links.new(bumpn.outputs["Normal"], bs.inputs["Normal"])
    return m

def emit_mat(name, rgb, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    em = m.node_tree.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*rgb, 1); em.inputs["Strength"].default_value = strength
    m.node_tree.links.new(em.outputs[0], m.node_tree.nodes["Material Output"].inputs[0])
    return m

def box(name, loc, dims, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

def cyl(name, loc, radius, depth, material, verts=20, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

def cone(name, loc, r1, r2, depth, material, verts=20, rot=(0, 0, 0)):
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

# ---- materials (Pinoy palette, procedural textures) ----
CONCRETE = tex_mat("semento", (0.42, 0.38, 0.33), (0.55, 0.50, 0.44), scale=7, bump=0.35)
WALL_Y = tex_mat("pader_dilaw", (0.72, 0.55, 0.28), (0.82, 0.66, 0.38), scale=4, bump=0.3)
WALL_T = tex_mat("pader_teal", (0.25, 0.48, 0.45), (0.35, 0.58, 0.55), scale=4, bump=0.3)
WALL_P = tex_mat("pader_pink", (0.78, 0.52, 0.48), (0.85, 0.62, 0.56), scale=4, bump=0.3)
ROOF = tex_mat("bubong_yero", (0.45, 0.30, 0.22), (0.58, 0.40, 0.30), scale=8, bump=0.45)
WOOD = tex_mat("kahoy", (0.30, 0.18, 0.09), (0.45, 0.28, 0.13), scale=3, bump=0.3)
WOOD_D = tex_mat("kahoy_dark", (0.20, 0.12, 0.06), (0.32, 0.20, 0.10), scale=3, bump=0.3)
LEAF = tex_mat("dahon", (0.08, 0.30, 0.10), (0.18, 0.44, 0.14), scale=7, bump=0.5)
BLUE = mat("jeep_asul", (0.12, 0.32, 0.65), 0.5); RED = mat("jeep_pula", (0.65, 0.16, 0.14), 0.5)
SILVER = mat("pilak", (0.70, 0.72, 0.75), 0.35); BLACK = mat("itim", (0.05, 0.05, 0.06), 0.8)
GLASS = mat("salamin", (0.10, 0.16, 0.22), 0.15); WHITE = mat("puti", (0.92, 0.90, 0.86))
YEL = mat("dilaw", (0.85, 0.65, 0.18)); GREEN = mat("berde", (0.20, 0.50, 0.28))
DUST = emit_mat("alabok", (1.0, 0.88, 0.66), 0.8)
LAMP = emit_mat("ilaw", (1.0, 0.82, 0.50), 1.3)
SIGN_RED = emit_mat("sign_pula", (0.72, 0.16, 0.14), 0.55)

# ---- sky dome (warm horizon -> blue zenith) + fog volume ----
dome_m = bpy.data.materials.new("kalangitan"); dome_m.use_nodes = True; dome_m.shadow_method = "NONE"
dnt = dome_m.node_tree; dnt.nodes.clear()
dtc = dnt.nodes.new("ShaderNodeTexCoord"); dsep = dnt.nodes.new("ShaderNodeSeparateXYZ")
dramp = dnt.nodes.new("ShaderNodeValToRGB")
dramp.color_ramp.elements[0].position = 0.40; dramp.color_ramp.elements[0].color = (1.0, 0.72, 0.42, 1)
dramp.color_ramp.elements[1].position = 0.62; dramp.color_ramp.elements[1].color = (0.35, 0.58, 0.95, 1)
dem = dnt.nodes.new("ShaderNodeEmission"); dem.inputs["Strength"].default_value = 0.9
dout = dnt.nodes.new("ShaderNodeOutputMaterial")
dnt.links.new(dtc.outputs["Object"], dsep.inputs["Vector"]); dnt.links.new(dsep.outputs["Z"], dramp.inputs["Fac"])
dnt.links.new(dramp.outputs["Color"], dem.inputs["Color"]); dnt.links.new(dem.outputs[0], dout.inputs[0])
dome = ball("kalangitan_dome", (0, 4, 2), (34, 34, 22), dome_m)
try: dome.visible_shadow = False
except Exception: pass
try:
    vol = sc.world.node_tree.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Density"].default_value = 0.004
    vol.inputs["Color"].default_value = (0.88, 0.80, 0.68, 1)
    sc.world.node_tree.links.new(vol.outputs[0], sc.world.node_tree.nodes["World Output"].inputs["Volume"])
except Exception as e: print("fog skip", e)

# ---- ground + alley walls/houses ----
box("eskinita_floor", (0, 4, -0.06), (14, 22, 0.12), CONCRETE)
box("gitna_daan", (0, 3.4, 0.01), (2.6, 15, 0.05), tex_mat("gitna", (0.52, 0.47, 0.40), (0.62, 0.56, 0.48), scale=6, bump=0.3))
# left houses (stepped facades receding)
box("bahay_kaliwa_1", (-3.1, -0.5, 1.7), (2.2, 3.4, 3.4), WALL_Y)
box("bubong_k1", (-3.1, -0.5, 3.55), (2.6, 3.8, 0.12), ROOF, rot=(0.18, 0, 0))
box("bahay_kaliwa_2", (-3.3, 3.2, 1.9), (2.4, 3.2, 3.8), WALL_T)
box("bubong_k2", (-3.3, 3.2, 3.95), (2.8, 3.6, 0.12), ROOF, rot=(-0.15, 0, 0))
box("bahay_kaliwa_3", (-3.4, 6.8, 1.8), (2.4, 3.4, 3.6), WALL_P)
box("bubong_k3", (-3.4, 6.8, 3.75), (2.8, 3.8, 0.12), ROOF, rot=(0.12, 0, 0))
# right houses (behind the store)
box("bahay_kanan_1", (3.4, 5.2, 1.8), (2.6, 3.6, 3.6), WALL_P)
box("bubong_r1", (3.4, 5.2, 3.75), (3.0, 4.0, 0.12), ROOF, rot=(0.14, 0, 0))
box("bahay_kanan_2", (3.5, 8.6, 1.9), (2.6, 3.4, 3.8), WALL_Y)
box("bubong_r2", (3.5, 8.6, 3.95), (3.0, 3.8, 0.12), ROOF, rot=(-0.12, 0, 0))
# windows (glowing panes) on facades facing the alley
for i, (wx, wy, wz) in enumerate([(-1.98, -0.9, 2.0), (-2.08, 2.6, 2.3), (-2.18, 6.4, 2.1), (2.08, 4.6, 2.2), (2.18, 8.2, 2.3)]):
    wm = emit_mat(f"bintana_ilaw{i}", (1.0, 0.85, 0.58), 0.9) if i % 2 else GLASS
    box(f"bintana{i}", (wx, wy, wz), (0.06, 0.85, 1.0), wm)

# ---- sari-sari store (right foreground) ----
SX, SY = 1.95, 1.1
box("tindahan_counter", (SX - 0.55, SY, 0.62), (1.0, 2.2, 1.24), WOOD)
box("tindahan_countertop", (SX - 0.72, SY, 1.28), (0.38, 2.35, 0.08), WOOD_D)
box("tindahan_shelf_back", (SX + 0.35, SY, 1.55), (0.18, 2.2, 1.9), WOOD_D)
goods_mats = [RED, YEL, BLUE, GREEN, mat("paninda_kahel", (0.88, 0.52, 0.16)), mat("paninda_lila", (0.55, 0.40, 0.75))]
for row, (gz, gn) in enumerate([(2.05, 9), (1.65, 9), (1.28, 7)]):
    for j in range(gn):
        gy = SY - 0.95 + j * (1.9 / max(1, gn - 1))
        if row == 1:
            cyl(f"paninda_can_{row}_{j}", (SX + 0.18, gy, gz), 0.075, 0.20, goods_mats[(j + row) % 6], verts=12)
        else:
            box(f"paninda_box_{row}_{j}", (SX + 0.18, gy, gz), (0.16, 0.17, 0.22), goods_mats[(j + row) % 6])
# jars on the counter + hanging plastic bags
for j, gy in enumerate((SY - 0.7, SY - 0.25, SY + 0.35)):
    cyl(f"garapon{j}", (SX - 0.72, gy, 1.50), 0.11, 0.32, goods_mats[j % 6], verts=14)
for j, gy in enumerate((SY - 0.8, SY - 0.2, SY + 0.45, SY + 0.9)):
    ball(f"supot{j}", (SX - 0.78, gy, 2.05), (0.13, 0.13, 0.20), goods_mats[(j + 2) % 6])
# store sign board facing the camera (-Y)
font = bpy.data.fonts.load(os.path.join(HERE, "fonts", "LilitaOne.ttf"))
box("sign_board", (SX - 0.4, SY - 1.18, 2.72), (1.55, 0.08, 0.55), SIGN_RED)
bpy.ops.object.text_add(location=(SX - 0.4, SY - 1.24, 2.72), rotation=(math.radians(90), 0, 0))
sign = bpy.context.active_object; sign.name = "sign_text"; sign.data.body = "SARI-SARI"; sign.data.font = font
sign.data.size = 0.34; sign.data.align_x = "CENTER"; sign.data.extrude = 0.01
sign.data.materials.append(emit_mat("sign_teksto", (1.0, 0.95, 0.85), 0.9))

# ---- jeepney approaching in the distance (front view) ----
JX, JY = 0.15, 7.6
box("jeep_body", (JX, JY, 1.25), (1.95, 3.6, 1.55), BLUE)
box("jeep_stripe", (JX, JY, 0.78), (1.99, 3.64, 0.30), RED)
box("jeep_grille", (JX, JY - 1.83, 0.95), (1.30, 0.08, 0.70), SILVER)
box("jeep_windshield", (JX, JY - 1.82, 1.62), (1.55, 0.06, 0.62), GLASS)
box("jeep_roofsign", (JX, JY - 1.70, 2.18), (1.25, 0.10, 0.34), WHITE)
bpy.ops.object.text_add(location=(JX, JY - 1.78, 2.18), rotation=(math.radians(90), 0, 0))
_q = bpy.context.active_object; _q.name = "jeep_route"; _q.data.body = "QUIAPO"; _q.data.font = font
_q.data.size = 0.24; _q.data.align_x = "CENTER"; _q.data.extrude = 0.008; _q.data.materials.append(BLACK)
for wx in (-0.85, 0.85):
    for wy in (-1.25, 1.25):
        cyl(f"jeep_wheel_{wx}_{wy}", (JX + wx, JY + wy, 0.44), 0.44, 0.24, BLACK, verts=18, rot=(0, 0, math.radians(90)))
for hx in (-0.62, 0.62):
    ball(f"jeep_headlight_{hx}", (JX + hx, JY - 1.88, 1.05), (0.13, 0.08, 0.13), LAMP)

# ---- tricycle parked left foreground (sidecar cabin + motorbike front) ----
TX, TY = -1.45, -0.15
box("tri_floor", (TX - 0.55, TY, 0.42), (0.95, 1.50, 0.12), RED)
box("tri_back", (TX - 0.55, TY + 0.72, 0.98), (0.95, 0.08, 1.05), RED)
box("tri_seat", (TX - 0.55, TY + 0.22, 0.64), (0.80, 0.52, 0.14), BLACK)
box("tri_dash", (TX - 0.55, TY - 0.62, 0.95), (0.95, 0.08, 0.55), RED)
for px in (-0.42, 0.42):
    for py in (-0.68, 0.68):
        cyl(f"tri_post_{px}_{py}", (TX - 0.55 + px, TY + py, 1.35), 0.035, 0.85, WOOD_D)
box("tri_roof", (TX - 0.55, TY, 1.82), (1.12, 1.70, 0.08), YEL)
box("tri_motor", (TX + 0.55, TY - 0.35, 0.60), (0.52, 0.95, 0.68), BLUE)
box("tri_tank", (TX + 0.55, TY - 0.55, 0.98), (0.40, 0.55, 0.22), SILVER)
beam("tri_handlebar", (TX + 0.32, TY - 0.78, 1.12), (TX + 0.78, TY - 0.78, 1.12), 0.03, SILVER)
box("tri_windshield", (TX + 0.55, TY - 0.92, 1.22), (0.52, 0.05, 0.48), GLASS, rot=(-0.35, 0, 0))
cyl("tri_wheel_front", (TX + 0.55, TY - 1.05, 0.32), 0.32, 0.10, BLACK, verts=18, rot=(math.radians(90), 0, 0))
cyl("tri_wheel_side", (TX - 1.08, TY + 0.30, 0.28), 0.28, 0.10, BLACK, verts=18, rot=(math.radians(90), 0, 0))
cyl("tri_wheel_rear", (TX - 0.55, TY + 0.78, 0.30), 0.30, 0.10, BLACK, verts=18, rot=(0, math.radians(90), 0))

# ---- utility poles + sagging wires + laundry line + banderitas ----
for px, py in [(-2.35, 0.8), (2.35, 4.6), (-2.35, 7.6)]:
    cyl(f"poste_{px}_{py}", (px, py, 2.6), 0.09, 5.2, WOOD_D)
    box(f"poste_cross_{px}_{py}", (px, py, 4.9), (1.15, 0.09, 0.09), WOOD_D)
def wire(points, r=0.018):
    for i in range(len(points) - 1):
        beam(f"wire_{points[i]}", points[i], points[i + 1], r, BLACK)
wire([(-2.35, 0.8, 4.95), (-0.6, 2.6, 4.35), (2.35, 4.6, 4.95)])
wire([(-2.35, 0.8, 4.75), (-0.8, 2.7, 4.15), (2.35, 4.6, 4.75)])
wire([(2.35, 4.6, 4.95), (0.4, 6.2, 4.4), (-2.35, 7.6, 4.95)])
# laundry across the alley
beam("sampayan_line", (-2.1, 2.45, 3.15), (2.1, 2.60, 3.05), 0.015, WHITE)
cloth_mats = [mat("damit_pula", (0.75, 0.30, 0.28)), mat("damit_asul", (0.30, 0.45, 0.75)), mat("damit_puti", (0.92, 0.90, 0.85)), mat("damit_berde", (0.30, 0.60, 0.35))]
for j in range(5):
    fx = -1.55 + j * 0.78
    box(f"damit{j}", (fx, 2.48 + j * 0.04, 2.72), (0.60, 0.04, 0.80), cloth_mats[j % 4], rot=(0, 0, RND.uniform(-0.06, 0.06)))
# banderitas span further back
beam("banderitas_line", (-2.2, 6.4, 3.6), (2.2, 6.6, 3.5), 0.012, WHITE)
for j in range(9):
    t = j / 8.0
    fx = -2.2 + t * 4.4; fz = 3.55 - math.sin(t * math.pi) * 0.35
    f = cone(f"banderitas{j}", (fx, 6.4 + t * 0.2, fz - 0.16), 0.17, 0.01, 0.32, cloth_mats[j % 4], verts=3)
    f.scale = (1.0, 0.25, 1.0); f.rotation_euler = (math.radians(180), 0, math.radians(30))

# ---- props: crates, gasul, monobloc chairs, banana plants ----
for i, (cx, cy, cz) in enumerate([(-2.2, 1.9, 0.35), (-2.2, 1.9, 1.05), (-1.55, 2.15, 0.35)]):
    box(f"crate{i}", (cx, cy, cz), (0.62, 0.62, 0.62), WOOD, rot=(0, 0, RND.uniform(-0.12, 0.12)))
cyl("gasul", (2.15, 2.65, 0.42), 0.24, 0.84, BLUE, verts=18)
for i, (cx, cy) in enumerate([(1.85, -1.15), (1.85, -0.35)]):
    box(f"monobloc_seat{i}", (cx, cy, 0.46), (0.52, 0.50, 0.06), WHITE)
    box(f"monobloc_back{i}", (cx, cy + 0.23, 0.85), (0.52, 0.06, 0.75), WHITE, rot=(-0.12, 0, 0))
    for lx in (-0.20, 0.20):
        for ly in (-0.18, 0.18):
            cyl(f"monobloc_leg{i}_{lx}_{ly}", (cx + lx, cy + ly, 0.22), 0.028, 0.44, WHITE, verts=10)
    bx = cx - 0.55 + i * 3.2
    for k in range(5):
        ang = -0.8 + k * 0.4
        ball(f"banana_leaf{i}_{k}", (bx + math.sin(ang) * 0.35, cy + 0.4, 0.95), (0.07, 0.16, 0.55), LEAF, rot=(0.55, 0, ang))
for gx, gy in [(-2.0, 4.4), (2.05, 3.4), (-2.1, 6.2)]:
    cyl(f"paso_{gx}", (gx, gy, 0.24), 0.24, 0.48, mat("paso_lupa", (0.55, 0.32, 0.20)), verts=14)
    ball(f"halaman_{gx}", (gx, gy, 0.72), (0.34, 0.34, 0.36), LEAF)
# grass tufts along walls
for i in range(26):
    gx = RND.choice([-1, 1]) * RND.uniform(1.5, 2.1); gy = RND.uniform(-2.5, 7.5)
    cone(f"tuft{i}", (gx, gy, 0.15), 0.09, 0.01, 0.30, LEAF, verts=6, rot=(RND.uniform(-0.2, 0.2), RND.uniform(-0.2, 0.2), 0))
# dust motes in the light
for i in range(90):
    r = RND.uniform(0.010, 0.030)
    ball(f"alabok{i}", (RND.uniform(-2.6, 2.6), RND.uniform(-2.5, 7.5), RND.uniform(0.3, 3.4)), (r, r, r), DUST)

# ---- golden-hour sun + camera ----
bpy.ops.object.light_add(type="SUN", location=(-5, 3, 7))
sun = bpy.context.active_object; sun.data.energy = 4.2; sun.data.color = (1.0, 0.68, 0.38)
sun.rotation_euler = (math.radians(52), 0, math.radians(-48))
bpy.ops.object.camera_add(location=(0.10, -7.2, 1.65))
cam = bpy.context.active_object; cam.rotation_euler = (1.50, 0, 0); cam.data.lens = 32
sc.camera = cam
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 9.5; cam.data.dof.aperture_fstop = 3.2

sc.render.filepath = os.path.join(OUT, "pinoy_eskinita_sari.jpg")
bpy.ops.render.render(write_still=True)
print("PINOY BG RENDERED", sc.render.filepath)
