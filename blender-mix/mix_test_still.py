# Mix proof v1: portable walk_layers character card + simple Pinoy kwartho set, Blender Eevee headless.
# Run: blender -b --factory-startup -y -P mix_test_still.py
# Output: mix_test_render/still_mix.jpg (540x960, 50% for speed)
import bpy, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "mix_test_render"); os.makedirs(OUT, exist_ok=True)
LOG = open(os.path.join(OUT, "mix_test.log"), "w")
def log(*a): LOG.write(" ".join(str(x) for x in a) + "\n"); LOG.flush()

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 50
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 90
try: sc.eevee.taa_render_samples = 32
except Exception as e: log("samples skip", e)
sc.world = bpy.data.worlds.new("W"); sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs[0].default_value = (0.10, 0.07, 0.09, 1)
sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.35

def mat(name, rgb, rough=0.9):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1); bs.inputs["Roughness"].default_value = rough
    return m

def box(name, loc, dims, material):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.dimensions = dims
    bpy.ops.object.transform_apply(scale=True)
    if material: o.data.materials.append(material)
    return o

def cyl(name, loc, radius, depth, material, verts=20):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    o = bpy.context.active_object; o.name = name
    if material: o.data.materials.append(material)
    return o

def ball(name, loc, scale, material):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    if material: o.data.materials.append(material)
    return o

WOOD = mat("kahoy", (0.42, 0.24, 0.11)); WALL = mat("pader", (0.93, 0.74, 0.55))
FLOOR = mat("sahig", (0.48, 0.32, 0.18)); BLANKET = mat("kumot", (0.14, 0.34, 0.64))
PILLOW = mat("unan", (0.95, 0.93, 0.88)); CURTAIN = mat("kurtina", (0.72, 0.28, 0.24))
TEAL = mat("wainscot", (0.24, 0.44, 0.41)); RUG = mat("alpombra", (0.62, 0.30, 0.20))
RUG_IN = mat("alpombra_gitna", (0.80, 0.58, 0.36)); LEAF = mat("dahon", (0.20, 0.45, 0.22))
POT = mat("paso", (0.65, 0.32, 0.18)); POSTER = mat("poster", (0.20, 0.50, 0.55))
POSTER2 = mat("poster_dilaw", (0.95, 0.75, 0.25))

box("sahig", (0, -1.0, -0.05), (8, 8.0, 0.1), FLOOR)                 # floor (extends past camera)
box("pader_likod", (0, 2.6, 2.6), (8, 0.15, 6.0), WALL)             # back wall
box("pader_gilid", (-3.2, 0.4, 2.6), (0.15, 5.0, 6.0), WALL)        # side wall
box("wainscot", (0, 2.51, 0.52), (8, 0.06, 1.04), TEAL)             # lower wall panel
box("wainscot_trim", (0, 2.50, 1.06), (8, 0.08, 0.07), WOOD)
# window fully inside frame: border frame + sky glow + capiz-style cross bars + curtains
WX, WZ = -0.95, 2.05
box("bintana_frame_itaas", (WX, 2.50, WZ + 0.68), (1.35, 0.08, 0.10), WOOD)
box("bintana_frame_ibaba", (WX, 2.50, WZ - 0.68), (1.35, 0.08, 0.10), WOOD)
box("bintana_frame_kaliwa", (WX - 0.63, 2.50, WZ), (0.10, 0.08, 1.45), WOOD)
box("bintana_frame_kanan", (WX + 0.63, 2.50, WZ), (0.10, 0.08, 1.45), WOOD)
glow = box("bintana_langit", (WX, 2.57, WZ), (1.18, 0.04, 1.28), None)
gm = bpy.data.materials.new("langit"); gm.use_nodes = True
em = gm.node_tree.nodes.new("ShaderNodeEmission")
em.inputs["Color"].default_value = (0.35, 0.65, 1.0, 1); em.inputs["Strength"].default_value = 0.55
gm.node_tree.links.new(em.outputs[0], gm.node_tree.nodes["Material Output"].inputs[0])
glow.data.materials.append(gm)
box("bintana_bar_ulat", (WX, 2.49, WZ), (1.20, 0.05, 0.06), WOOD)
box("bintana_bar_tayo", (WX, 2.49, WZ), (0.06, 0.05, 1.28), WOOD)
box("kurtina_kaliwa", (WX - 0.48, 2.44, WZ), (0.28, 0.06, 1.30), CURTAIN)
box("kurtina_kanan", (WX + 0.48, 2.44, WZ), (0.28, 0.06, 1.30), CURTAIN)
# poster above the bed + bed fully in frame (headboard against right wall side)
box("poster_frame", (1.05, 2.52, 2.45), (1.15, 0.06, 0.90), WOOD)
box("poster_art", (1.05, 2.49, 2.45), (1.02, 0.04, 0.77), POSTER)
box("poster_araw", (0.82, 2.46, 2.58), (0.34, 0.03, 0.30), POSTER2)
box("kama_frame", (1.05, 1.70, 0.38), (1.70, 1.30, 0.5), WOOD)          # bed
box("kama_ulo", (1.88, 1.70, 0.85), (0.10, 1.30, 1.15), WOOD)           # headboard
box("kama_kumot", (1.02, 1.70, 0.70), (1.62, 1.20, 0.18), BLANKET)
box("kama_unan", (1.62, 1.78, 0.84), (0.45, 0.75, 0.18), PILLOW)
# cabinet + drawers + lamp (left), rug, plant (right corner), slippers by the bed
box("kabinet", (-1.42, 1.35, 0.52), (0.95, 0.62, 1.04), WOOD)
box("kabinet_drawer1", (-1.42, 1.02, 0.78), (0.82, 0.04, 0.36), TEAL)
box("kabinet_drawer2", (-1.42, 1.02, 0.34), (0.82, 0.04, 0.36), TEAL)
cyl("lampara_tungkod", (-1.42, 1.35, 1.22), 0.035, 0.38, POT)
bpy.ops.mesh.primitive_cone_add(radius1=0.22, radius2=0.10, depth=0.26, location=(-1.42, 1.35, 1.50))
shade = bpy.context.active_object; shade.name = "lampara_shade"; shade.data.materials.append(POSTER2)
box("alpombra", (0.1, 0.85, 0.02), (2.7, 2.0, 0.04), RUG)
box("alpombra_gitna", (0.1, 0.85, 0.045), (2.3, 1.6, 0.02), RUG_IN)
cyl("paso", (-1.95, 2.30, 0.28), 0.24, 0.56, POT)
ball("halaman1", (-1.95, 2.30, 0.92), (0.34, 0.34, 0.38), LEAF)
ball("halaman2", (-2.14, 2.24, 1.16), (0.23, 0.23, 0.25), LEAF)
ball("halaman3", (-1.74, 2.34, 1.12), (0.21, 0.21, 0.23), LEAF)
box("tsinelas1", (0.85, 0.80, 0.06), (0.28, 0.12, 0.07), CURTAIN)
box("tsinelas2", (1.18, 0.80, 0.06), (0.28, 0.12, 0.07), CURTAIN)

# portable character card (walk_layers sprite, emission+alpha like the kit's card materials)
img_path = os.path.join(HERE, "walk_layers", "sheets_office", "layers", "boss_walk3.png")
img = bpy.data.images.load(img_path)
cm = bpy.data.materials.new("boss_card"); cm.use_nodes = True; cm.blend_method = "BLEND"; cm.shadow_method = "NONE"
nt = cm.node_tree; nt.nodes.clear()
tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; tex.interpolation = "Linear"
emit = nt.nodes.new("ShaderNodeEmission"); emit.inputs["Strength"].default_value = 1.15
transp = nt.nodes.new("ShaderNodeBsdfTransparent")
mix = nt.nodes.new("ShaderNodeMixShader")
out_ = nt.nodes.new("ShaderNodeOutputMaterial")
nt.links.new(tex.outputs["Color"], emit.inputs["Color"])
nt.links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
nt.links.new(transp.outputs[0], mix.inputs[1]); nt.links.new(emit.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], out_.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0.0, 0.5, 0.95))
card = bpy.context.active_object; card.name = "boss_card"
card.dimensions = (0.88, 1.9, 0)
card.rotation_euler = (1.5708, 0, 0)  # stand the XY plane upright, facing the camera (-Y)
card.data.materials.append(cm)
log("card", img_path, img.size[:])

# lights + camera (continuous-flight style framing, static for the test still)
bpy.ops.object.light_add(type="AREA", location=(-0.95, 1.5, 2.2))
win = bpy.context.active_object; win.data.energy = 380; win.data.shape = "RECTANGLE"
win.data.size, win.data.size_y = 1.4, 1.2
win.rotation_euler = (1.35, 0, -0.35)
bpy.ops.object.light_add(type="POINT", location=(0.4, -0.8, 2.4))
fill = bpy.context.active_object; fill.data.energy = 35; fill.data.color = (1.0, 0.9, 0.8)
bpy.ops.object.camera_add(location=(0.0, -4.7, 1.58))
cam = bpy.context.active_object; cam.rotation_euler = (1.52, 0, 0)
cam.data.lens = 34; sc.camera = cam

if os.environ.get("BG_ONLY"): card.hide_render = True
sc.frame_set(1); sc.render.filepath = os.path.join(OUT, "still_bg.jpg" if os.environ.get("BG_ONLY") else "still_mix.jpg")
bpy.ops.render.render(write_still=True)
log("rendered", sc.render.filepath); print("MIX TEST RENDERED", sc.render.filepath)
