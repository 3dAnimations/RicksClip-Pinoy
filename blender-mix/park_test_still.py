# Park mix test v3: Luneta-style park in Blender Eevee headless.
# Improvements over v2: procedural noise textures + bump, Freestyle ink outlines,
# clustered tree canopies, fountain water jets, gazebo railing/lanterns, slatted
# benches, banderitas, path edge stones, grass tufts, clouds.
# Run: blender -b --factory-startup -y -P park_test_still.py [-- JOSH]
#   PARK_JOSH=1 env also adds the locked Josh brand card. Default output still_park.jpg.
import bpy, os, math, random

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "park_render"); os.makedirs(OUT, exist_ok=True)
LOG = open(os.path.join(OUT, "park.log"), "w")
def log(*a): LOG.write(" ".join(str(x) for x in a) + "\n"); LOG.flush()
RND = random.Random(11)

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 50
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 90
try: sc.eevee.taa_render_samples = 32
except Exception as e: log("samples skip", e)
try: sc.eevee.use_gtao = True
except Exception: pass
try: sc.view_settings.look = "Punchy"
except Exception: pass
sc.world = bpy.data.worlds.new("W"); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.30, 0.55, 0.90, 1); bg.inputs[1].default_value = 0.55

def mat(name, rgb, rough=0.9):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1); bs.inputs["Roughness"].default_value = rough
    return m

def tex_mat(name, c1, c2, scale=6.0, bump=0.25, rough=0.95):
    """Procedural two-tone material: noise -> color mix + bump."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
    bs.inputs["Roughness"].default_value = rough
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.8
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
    bumpn = nt.nodes.new("ShaderNodeBump")
    bumpn.inputs["Strength"].default_value = bump; bumpn.inputs["Distance"].default_value = 0.06
    nt.links.new(tc.outputs["Generated"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bs.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bumpn.inputs["Height"])
    nt.links.new(bumpn.outputs["Normal"], bs.inputs["Normal"])
    return m

def brick_mat(name, c1, c2, mortar=(0.75, 0.72, 0.68), scale=3.0):
    """Procedural brick material (fountain basin, obelisk shaft)."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.inputs["Color1"].default_value = (*c1, 1)
    brick.inputs["Color2"].default_value = (*c2, 1)
    brick.inputs["Mortar"].default_value = (*mortar, 1)
    try:
        brick.inputs["Scale"].default_value = scale
        brick.inputs["MortarSize"].default_value = 0.012
        brick.inputs["BrickWidth"].default_value = 0.55
        brick.inputs["RowHeight"].default_value = 0.28
    except Exception: pass
    bumpn = nt.nodes.new("ShaderNodeBump")
    bumpn.inputs["Strength"].default_value = 0.35; bumpn.inputs["Distance"].default_value = 0.05
    nt.links.new(tc.outputs["Generated"], brick.inputs["Vector"])
    nt.links.new(brick.outputs["Color"], bs.inputs["Base Color"])
    nt.links.new(brick.outputs["Fac"], bumpn.inputs["Height"])
    nt.links.new(bumpn.outputs["Normal"], bs.inputs["Normal"])
    return m

def emit_mat(name, rgb, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    em = m.node_tree.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*rgb, 1); em.inputs["Strength"].default_value = strength
    m.node_tree.links.new(em.outputs[0], m.node_tree.nodes["Material Output"].inputs[0])
    return m

def box(name, loc, dims, material, rotz=0.0, rotx=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.dimensions = dims
    bpy.ops.object.transform_apply(scale=True)
    o.rotation_euler = (rotx, 0, rotz)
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

def ball(name, loc, scale, material):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    if material: o.data.materials.append(material)
    return o

def torus(name, loc, major, minor, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=36, minor_segments=10, location=loc)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = rot
    if material: o.data.materials.append(material)
    return o

GRASS = tex_mat("damo", (0.07, 0.26, 0.05), (0.16, 0.42, 0.10), scale=9, bump=0.3)
PATH = tex_mat("daan", (0.55, 0.45, 0.30), (0.68, 0.58, 0.40), scale=5, bump=0.35)
STONE = tex_mat("bato", (0.38, 0.37, 0.34), (0.52, 0.50, 0.45), scale=4, bump=0.4)
WATER = emit_mat("tubig", (0.30, 0.62, 0.95), 0.8)
SPLASH = emit_mat("ambon", (0.55, 0.80, 1.0), 0.45)
WOOD = tex_mat("kahoy", (0.26, 0.13, 0.05), (0.42, 0.24, 0.10), scale=3, bump=0.25)
LEAF = tex_mat("dahon", (0.05, 0.22, 0.06), (0.13, 0.36, 0.09), scale=8, bump=0.5)
LEAF2 = tex_mat("dahon2", (0.10, 0.32, 0.07), (0.20, 0.45, 0.12), scale=8, bump=0.5)
TRUNK = tex_mat("puno", (0.18, 0.10, 0.05), (0.30, 0.19, 0.09), scale=5, bump=0.5)
ROOF = tex_mat("bubong", (0.48, 0.16, 0.08), (0.62, 0.26, 0.13), scale=6, bump=0.35)
GOLD = mat("ginto", (0.70, 0.48, 0.14), 0.35)
WHITE = tex_mat("puti", (0.78, 0.76, 0.70), (0.88, 0.86, 0.80), scale=4, bump=0.15)
SOIL = tex_mat("lupa", (0.14, 0.09, 0.04), (0.24, 0.15, 0.08), scale=7, bump=0.4)
LAMP = emit_mat("ilaw", (1.0, 0.80, 0.45), 1.4); IRON = mat("bakal", (0.08, 0.16, 0.12), 0.6)
RED = mat("bulaklak_pula", (0.65, 0.08, 0.12)); YEL = mat("bulaklak_dilaw", (0.80, 0.58, 0.08))
PINK = mat("bulaklak_pink", (0.80, 0.40, 0.50)); BLUE = mat("bandera_bughaw", (0.15, 0.35, 0.75))
CLOUD = emit_mat("ulap", (0.95, 0.97, 1.0), 0.5)
DUST = emit_mat("alabok", (1.0, 0.88, 0.66), 0.8)
BRICK = brick_mat("ladrillo", (0.52, 0.24, 0.16), (0.62, 0.32, 0.20), scale=3.0)
BRICK2 = brick_mat("bato_ladrillo", (0.48, 0.44, 0.40), (0.58, 0.54, 0.48), scale=1.6)

# sky dome: warm horizon -> blue zenith gradient (emission, casts no shadow)
dome_m = bpy.data.materials.new("kalangitan"); dome_m.use_nodes = True; dome_m.shadow_method = "NONE"
dnt = dome_m.node_tree; dnt.nodes.clear()
dtc = dnt.nodes.new("ShaderNodeTexCoord"); dsep = dnt.nodes.new("ShaderNodeSeparateXYZ")
dramp = dnt.nodes.new("ShaderNodeValToRGB")
dramp.color_ramp.elements[0].position = 0.40; dramp.color_ramp.elements[0].color = (1.0, 0.76, 0.48, 1)
dramp.color_ramp.elements[1].position = 0.62; dramp.color_ramp.elements[1].color = (0.28, 0.52, 0.95, 1)
dem = dnt.nodes.new("ShaderNodeEmission"); dem.inputs["Strength"].default_value = 0.85
dout = dnt.nodes.new("ShaderNodeOutputMaterial")
dnt.links.new(dtc.outputs["Object"], dsep.inputs["Vector"])
dnt.links.new(dsep.outputs["Z"], dramp.inputs["Fac"])
dnt.links.new(dramp.outputs["Color"], dem.inputs["Color"])
dnt.links.new(dem.outputs[0], dout.inputs[0])
dome = ball("kalangitan_dome", (0, 4, 2), (34, 34, 22), dome_m)
try: dome.visible_shadow = False
except Exception: pass
# distance fog: world volume scatter (Eevee)
try:
    vol = sc.world.node_tree.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Density"].default_value = 0.012
    vol.inputs["Color"].default_value = (0.85, 0.80, 0.70, 1)
    try: vol.inputs["Anisotropy"].default_value = 0.45
    except Exception: pass
    sc.world.node_tree.links.new(vol.outputs[0], sc.world.node_tree.nodes["World Output"].inputs["Volume"])
    log("fog volume on")
except Exception as e:
    log("fog skip", e)

box("lupa_damo", (0, 3.5, -0.06), (22, 20, 0.12), GRASS)
box("pathway", (0, 0.4, 0.02), (2.3, 10.5, 0.06), PATH)
cyl("plaza_rim", (0, 4.3, 0.03), 3.55, 0.07, STONE, verts=40)
cyl("plaza", (0, 4.3, 0.07), 3.35, 0.08, PATH, verts=40)
torus("plaza_ring", (0, 4.3, 0.12), 2.75, 0.05, STONE)
# path edge stones
for i in range(13):
    yy = -3.4 + i * 0.62
    for sx in (-1.28, 1.28):
        box(f"edge_{sx}_{i}", (sx, yy, 0.07), (0.24, 0.34, 0.13), STONE, rotz=RND.uniform(-0.15, 0.15))

# fountain: basin + rim torus + water + pillar + bowl + frozen water jets + splash balls
torus("fountain_rim", (0, 4.3, 0.86), 1.95, 0.13, STONE)
cyl("fountain_basin", (0, 4.3, 0.42), 1.95, 0.84, BRICK, verts=28)
cyl("fountain_tubig", (0, 4.3, 0.82), 1.72, 0.08, WATER, verts=28)
cyl("fountain_pillar", (0, 4.3, 1.45), 0.22, 1.6, STONE)
cyl("fountain_bowl", (0, 4.3, 2.22), 0.85, 0.18, STONE, verts=24)
ball("fountain_top", (0, 4.3, 2.52), (0.20, 0.20, 0.26), STONE)
for i in range(8):
    a = i * math.tau / 8
    dx, dy = math.cos(a), math.sin(a)
    # two-segment arcs: up-out from the bowl, then down-out to the basin (thin, translucent-looking)
    cyl(f"jet_up_{i}", (dx * 0.62, 4.3 + dy * 0.62, 2.28), 0.032, 0.85, SPLASH, verts=8,
        rot=(math.radians(46) * dy, -math.radians(46) * dx, 0))
    cyl(f"jet_dn_{i}", (dx * 1.32, 4.3 + dy * 1.32, 1.78), 0.026, 0.95, SPLASH, verts=8,
        rot=(math.radians(118) * dy, -math.radians(118) * dx, 0))
    ball(f"splash_{i}", (dx * 1.62, 4.3 + dy * 1.62, 0.94), (0.09, 0.09, 0.07), SPLASH)

# gazebo: floor, columns, railing ring, hanging lanterns, roof, finial
GX, GY = -3.15, 5.0
cyl("gazebo_floor", (GX, GY, 0.14), 1.6, 0.28, STONE, verts=24)
for i in range(6):
    a = i * math.tau / 6
    cyl(f"gazebo_col{i}", (GX + 1.32 * math.cos(a), GY + 1.32 * math.sin(a), 1.25), 0.07, 1.95, WHITE)
    if i % 2 == 0:
        ball(f"gazebo_lantern{i}", (GX + 1.15 * math.cos(a), GY + 1.15 * math.sin(a), 2.05), (0.11, 0.11, 0.14), LAMP)
torus("gazebo_rail", (GX, GY, 1.05), 1.32, 0.035, WHITE)
torus("gazebo_beam", (GX, GY, 2.18), 1.34, 0.06, WOOD)
cone("gazebo_roof", (GX, GY, 2.78), 2.15, 0.12, 1.1, ROOF, verts=24)
ball("gazebo_finial", (GX, GY, 3.46), (0.12, 0.12, 0.16), GOLD)

# obelisk
box("obelisk_base", (3.05, 5.2, 0.40), (1.25, 1.25, 0.8), STONE)
box("obelisk_base2", (3.05, 5.2, 0.95), (0.95, 0.95, 0.35), STONE)
shaft = cone("obelisk_shaft", (3.05, 5.2, 2.65), 0.56, 0.32, 3.1, BRICK2, verts=4)
shaft.rotation_euler = (0, 0, math.radians(45))
tip = cone("obelisk_tip", (3.05, 5.2, 4.45), 0.36, 0.02, 0.6, GOLD, verts=4)
tip.rotation_euler = (0, 0, math.radians(45))

def acacia(x, y, s=1.0):
    cyl(f"puno_tangkay_{x}_{y}", (x, y, 0.95 * s), 0.14 * s, 1.9 * s, TRUNK)
    cyl(f"puno_sanga1_{x}_{y}", (x - 0.45 * s, y, 1.85 * s), 0.07 * s, 1.1 * s, TRUNK, rot=(0, math.radians(38), 0))
    cyl(f"puno_sanga2_{x}_{y}", (x + 0.45 * s, y, 1.85 * s), 0.07 * s, 1.1 * s, TRUNK, rot=(0, math.radians(-38), 0))
    blobs = [(0, 0, 2.45, 0.95), (-0.8, 0.15, 2.1, 0.62), (0.8, -0.1, 2.15, 0.58), (-0.4, -0.45, 2.3, 0.6),
             (0.45, 0.5, 2.35, 0.6), (0, 0.55, 2.0, 0.55), (-0.15, -0.6, 2.05, 0.5)]
    for j, (ox, oy, oz, r) in enumerate(blobs):
        ball(f"puno_canopy_{x}_{y}_{j}", (x + ox * s, y + oy * s, oz * s), (r * s, r * s, r * 0.72 * s), LEAF if j % 2 else LEAF2)

acacia(-3.3, 1.9, 0.95); acacia(3.4, 2.1, 1.05); acacia(-4.6, 6.2, 1.2); acacia(4.8, 4.2, 0.9)
for i, x in enumerate([-6.0, -4.2, -2.2, 2.4, 4.4, 6.2]):
    ball(f"layo_puno{i}", (x, 10.5, 1.6), (1.6, 1.3, 1.5), LEAF2)
    cyl(f"layo_trunk{i}", (x, 10.5, 0.55), 0.14, 1.1, TRUNK)

# flower beds: soil + foliage mounds + denser flowers + grass tufts on lawn
for sx in (-1.80, 1.80):
    box(f"flowerbed_{sx}", (sx, 1.2, 0.14), (0.85, 4.2, 0.28), SOIL)
    fm = [RED, YEL, PINK]
    for j in range(14):
        yy = -0.6 + j * 0.28
        ball(f"foliage_{sx}_{j}", (sx, yy, 0.34), (0.30, 0.20, 0.14), LEAF2)
        ball(f"flower_{sx}_{j}", (sx + (0.20 if j % 2 else -0.20), yy + 0.08, 0.46), (0.085, 0.085, 0.085), fm[j % 3])
for i in range(46):
    gx, gy = RND.uniform(-4.2, 4.2), RND.uniform(-3.2, 6.5)
    if abs(gx) < 1.5 and gy < 5.5: continue
    cone(f"tuft{i}", (gx, gy, 0.14), 0.09, 0.01, 0.28, LEAF2, verts=6, rot=(RND.uniform(-0.2, 0.2), RND.uniform(-0.2, 0.2), 0))

# slatted benches facing the fountain + lamp posts with hanging lantern boxes
def bench(bx, rz, tag):
    for k in range(3):
        box(f"bench_seat{tag}_{k}", (bx, 2.52 + k * 0.14, 0.48), (1.35, 0.11, 0.07), WOOD, rotz=rz)
        box(f"bench_back{tag}_{k}", (bx, 2.84, 0.72 + k * 0.18), (1.35, 0.07, 0.12), WOOD, rotz=rz, rotx=-0.18)
    for lx in (-0.52, 0.52):
        box(f"bench_leg{tag}_{lx}", (bx + lx, 2.6, 0.24), (0.09, 0.40, 0.48), IRON, rotz=rz)
bench(-2.0, 0.18, "L"); bench(2.0, -0.18, "R")
for lx in (-1.60, 1.60):
    cyl(f"lamp_post_{lx}", (lx, 3.1, 1.15), 0.05, 2.3, IRON)
    cyl(f"lamp_arm_{lx}", (lx, 2.95, 2.38), 0.035, 0.4, IRON, rot=(math.radians(65), 0, 0))
    box(f"lamp_box_{lx}", (lx, 2.78, 2.22), (0.26, 0.26, 0.34), LAMP)

# banderitas across the path between two poles (sagging string of triangle flags)
for px in (-1.95, 1.95):
    cyl(f"flagpole_{px}", (px, 0.3, 1.6), 0.05, 3.2, WOOD)
flag_mats = [RED, YEL, BLUE, PINK]
for j in range(13):
    t = j / 12.0
    fx = -1.95 + t * 3.9
    fy = 0.3
    fz = 3.05 - math.sin(t * math.pi) * 0.45
    f = cone(f"banderitas{j}", (fx, fy, fz - 0.14), 0.17, 0.01, 0.30, flag_mats[j % 4], verts=3)
    f.scale = (1.0, 0.25, 1.0); f.rotation_euler = (math.radians(180), 0, math.radians(30))

# clouds
for cx, cz, cs in [(-2.5, 7.5, 1.4), (1.8, 8.4, 1.8), (4.2, 7.2, 1.2)]:
    ball(f"ulap_a_{cx}", (cx, 13.5, cz), (cs, cs * 0.5, cs * 0.38), CLOUD)
    ball(f"ulap_b_{cx}", (cx + cs * 0.7, 13.5, cz + 0.15), (cs * 0.7, cs * 0.4, cs * 0.3), CLOUD)

# foreground tall grass (near-camera framing layer, softened by DOF) + floating dust motes
for i in range(38):
    gx = RND.uniform(-3.4, 3.4)
    if abs(gx) < 1.25: continue
    gy = RND.uniform(-5.2, -3.4)
    cone(f"fg_grass{i}", (gx, gy, 0.30), 0.16, 0.01, 0.62, LEAF2, verts=6,
         rot=(RND.uniform(-0.22, 0.22), RND.uniform(-0.22, 0.22), 0))
    if i % 5 == 0:
        ball(f"fg_flower{i}", (gx, gy, 0.42), (0.07, 0.07, 0.07), PINK if i % 10 else YEL)
for i in range(130):
    r = RND.uniform(0.008, 0.026)
    ball(f"alabok{i}", (RND.uniform(-3.5, 3.5), RND.uniform(-2.0, 6.5), RND.uniform(0.3, 3.2)), (r, r, r), DUST)

def card_actor(name, png_rel, loc, dims_wh, surf_z=0.0):
    img = bpy.data.images.load(os.path.join(HERE, png_rel))
    m = bpy.data.materials.new(name + "_card"); m.use_nodes = True; m.blend_method = "BLEND"; m.shadow_method = "CLIP"
    try: m.alpha_threshold = 0.45
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; tex.interpolation = "Linear"
    emit = nt.nodes.new("ShaderNodeEmission"); emit.inputs["Strength"].default_value = 1.15
    transp = nt.nodes.new("ShaderNodeBsdfTransparent"); mix = nt.nodes.new("ShaderNodeMixShader")
    out_ = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tex.outputs["Color"], emit.inputs["Color"]); nt.links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
    nt.links.new(transp.outputs[0], mix.inputs[1]); nt.links.new(emit.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out_.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    c = bpy.context.active_object; c.name = name; c.dimensions = (dims_wh[0], dims_wh[1], 0)
    c.rotation_euler = (1.5708, 0, 0); c.data.materials.append(m)
    log("card", name, img.size[:])
    # soft contact shadow blob exactly on the surface the feet stand on (collision grounding)
    sm = bpy.data.materials.new(name + "_contact"); sm.use_nodes = True; sm.blend_method = "BLEND"; sm.shadow_method = "NONE"
    sbs = sm.node_tree.nodes["Principled BSDF"]
    sbs.inputs["Base Color"].default_value = (0.01, 0.01, 0.01, 1); sbs.inputs["Alpha"].default_value = 0.35
    sbs.inputs["Roughness"].default_value = 1.0
    bpy.ops.mesh.primitive_circle_add(vertices=24, radius=1.0, fill_type="NGON", location=(loc[0], loc[1], surf_z + 0.012))
    blob = bpy.context.active_object; blob.name = name + "_contact"
    blob.scale = (dims_wh[0] * 0.38, dims_wh[0] * 0.20, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    blob.data.materials.append(sm)
    return c

# feet collision: jogger planted foot at 1582/1600px (1.1% above card bottom) on pathway top z=0.05
# -> center z = 0.05 - 0.011*1.70 + 1.70/2 = 0.88. Josh feet at 1230/1300 (5.4% above card bottom)
# on plaza disc top z=0.11 -> center z = 0.11 - 0.054*2.14 + 2.14/2 = 1.07.
card_actor("jogger", "cards/jogger_happy.png", (-0.85, 0.1, 0.88), (0.80, 1.70), surf_z=0.05)
if os.environ.get("PARK_JOSH"):
    card_actor("josh", "cards/josh_wave_card.png", (0.55, 1.15, 1.07), (1.48, 2.14), surf_z=0.11)

bpy.ops.object.light_add(type="SUN", location=(5, 2, 9))
sun = bpy.context.active_object; sun.data.energy = 3.4; sun.data.color = (1.0, 0.72, 0.45)
sun.rotation_euler = (math.radians(55), 0, math.radians(-52))  # low golden-hour sun: long shadows across the path
bpy.ops.object.camera_add(location=(0.2, -8.3, 2.35))
cam = bpy.context.active_object; cam.rotation_euler = (1.50, 0, 0); cam.data.lens = 36
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = 9.6   # focus on the actors; foreground grass + far treeline soften
cam.data.dof.aperture_fstop = 3.4
sc.camera = cam

# ink outlines (Freestyle) — the toon look the kit uses
try:
    vl = bpy.context.view_layer
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new("ink")
    ls.linestyle.color = (0.07, 0.05, 0.08)
    ls.linestyle.thickness = 1.3
    log("freestyle on")
except Exception as e:
    log("freestyle skip", e)

sc.frame_set(1)
fname = "still_park_josh.jpg" if os.environ.get("PARK_JOSH") else "still_park.jpg"
sc.render.filepath = os.path.join(OUT, fname)
bpy.ops.render.render(write_still=True)
log("rendered", sc.render.filepath); print("PARK RENDERED", sc.render.filepath)
