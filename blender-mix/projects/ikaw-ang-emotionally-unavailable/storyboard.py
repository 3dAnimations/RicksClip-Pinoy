# Stage 2 storyboard stills: kwartho set, one mid-shot still per beat (camera moves per shot).
# Rendered headless in one Blender run -> renders/s1..s6.jpg
import bpy, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
MIX = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(HERE, "renders"); os.makedirs(OUT, exist_ok=True)

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 40
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 88
try: sc.eevee.taa_render_samples = 24
except Exception: pass
sc.world = bpy.data.worlds.new("W"); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.10, 0.07, 0.09, 1); bg.inputs[1].default_value = 0.35

def mat(name, rgb, rough=0.9):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1); bs.inputs["Roughness"].default_value = rough
    return m

def box(name, loc, dims, material, rotz=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.rotation_euler = (0, 0, rotz)
    if material: o.data.materials.append(material)
    return o

def cyl(name, loc, r, d, material):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r, depth=d, location=loc)
    o = bpy.context.active_object; o.name = name
    if material: o.data.materials.append(material)
    return o

WOOD = mat("kahoy", (0.42, 0.24, 0.11)); WALL = mat("pader", (0.93, 0.74, 0.55))
FLOOR = mat("sahig", (0.48, 0.32, 0.18)); TEAL = mat("wainscot", (0.24, 0.44, 0.41))
BLANKET = mat("kumot", (0.14, 0.34, 0.64)); PILLOW = mat("unan", (0.95, 0.93, 0.88))
CURTAIN = mat("kurtina", (0.72, 0.28, 0.24)); RUG = mat("alpombra", (0.62, 0.30, 0.20))
WHITE = mat("puti", (0.95, 0.95, 0.93))
BUBBLE = mat("chat_bubble", (0.72, 0.84, 1.0), 0.5); SCREEN = mat("phone_screen", (0.75, 0.87, 1.0), 0.35)
# unlit pure-emission ink: text stays constant near-black regardless of scene lighting (no washout)
INKM = bpy.data.materials.new("ink_unlit"); INKM.use_nodes = True; INKM.shadow_method = "NONE"
_nt = INKM.node_tree; _nt.nodes.clear()
_em = _nt.nodes.new("ShaderNodeEmission"); _em.inputs["Color"].default_value = (0.015, 0.015, 0.02, 1); _em.inputs["Strength"].default_value = 1.0
_out = _nt.nodes.new("ShaderNodeOutputMaterial"); _nt.links.new(_em.outputs[0], _out.inputs[0])

box("sahig", (0, -1.0, -0.05), (8, 8.0, 0.1), FLOOR)
box("pader_likod", (0, 2.6, 2.6), (8, 0.15, 6.0), WALL)
box("wainscot", (0, 2.51, 0.52), (8, 0.06, 1.04), TEAL)
box("bintana", (-1.55, 2.52, 2.15), (1.25, 0.06, 1.25), WOOD)
box("bintana_glow", (-1.55, 2.54, 2.15), (1.08, 0.04, 1.08), mat("glow", (0.85, 0.88, 0.95)))
box("kurtina_k", (-2.05, 2.44, 2.1), (0.26, 0.06, 1.2), CURTAIN)
box("kurtina_r", (-1.05, 2.44, 2.1), (0.26, 0.06, 1.2), CURTAIN)
box("kama_frame", (1.55, 1.75, 0.38), (1.9, 1.3, 0.5), WOOD)
box("kama_kumot", (1.55, 1.75, 0.70), (1.8, 1.2, 0.18), BLANKET)
box("kama_unan", (2.15, 1.95, 0.84), (0.45, 0.7, 0.18), PILLOW)
box("kabinet", (-2.15, 1.45, 0.52), (0.95, 0.62, 1.04), WOOD)
box("alpombra", (0, 1.1, 0.02), (3.6, 2.2, 0.04), RUG)
# phone prop (dark slab) held near Paolo in close shots
phone = box("phone", (0, 0, -5), (0.17, 0.05, 0.32), SCREEN)
# chat bubble (pale-blue box, visible against the cream wall) for Krista's text
bubble = box("chat_bubble", (0, 0, -5), (1.90, 0.06, 0.50), BUBBLE)

font = bpy.data.fonts.load(os.path.join(MIX, "fonts", "LilitaOne.ttf"))  # brand display font (matches captions/thumbnail)
def label(text, loc, size=0.17):
    bpy.ops.object.text_add(location=loc, rotation=(math.radians(90), 0, 0))
    t = bpy.context.active_object; t.data.body = text; t.data.font = font
    t.data.size = size; t.data.align_x = "CENTER"; t.data.extrude = 0.006
    t.data.materials.append(INKM)
    try: t.visible_shadow = False
    except Exception: pass
    return t

def card(name, png_rel):
    img = bpy.data.images.load(os.path.join(MIX, png_rel))
    m = bpy.data.materials.new(name + "_card"); m.use_nodes = True
    m.blend_method = "BLEND"; m.shadow_method = "CLIP"
    try: m.alpha_threshold = 0.45
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; tex.interpolation = "Linear"
    emit = nt.nodes.new("ShaderNodeEmission"); emit.inputs["Strength"].default_value = 1.15
    transp = nt.nodes.new("ShaderNodeBsdfTransparent"); mix_ = nt.nodes.new("ShaderNodeMixShader")
    out_ = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tex.outputs["Color"], emit.inputs["Color"]); nt.links.new(tex.outputs["Alpha"], mix_.inputs["Fac"])
    nt.links.new(transp.outputs[0], mix_.inputs[1]); nt.links.new(emit.outputs[0], mix_.inputs[2])
    nt.links.new(mix_.outputs[0], out_.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -5))
    c = bpy.context.active_object; c.name = name; c.data.materials.append(m)
    c.rotation_euler = (1.5708, 0, 0)
    return c

def place(obj, loc, dims_wh):
    obj.location = loc; obj.dimensions = (dims_wh[0], dims_wh[1], 0); obj.hide_render = False

josh = card("josh", "cards/josh_wave_card.png")
paolo = card("paolo", "walk_layers/sheets_office/layers/itguy_walk3.png")
paolo2 = card("paolo_walk", "walk_layers/sheets_office/layers/itguy_walk5.png")
krista = card("krista", "walk_layers/sheets_office/layers/hr_walk3.png")
hook_txt = label("Sabi mo, cold siya.\nPero ikaw ang unang lumalayo?", (0.05, 2.28, 2.98), size=0.19)
chat_txt = label("Kamusta ka? Miss na kita.", (0, 0, -5), size=0.12)

bpy.ops.object.light_add(type="AREA", location=(-1.2, 1.2, 2.3))
win = bpy.context.active_object; win.data.energy = 420; win.data.shape = "RECTANGLE"
win.data.size, win.data.size_y = 1.4, 1.2; win.rotation_euler = (1.35, 0, -0.3)
bpy.ops.object.light_add(type="POINT", location=(0.2, -1.2, 2.4))
fill = bpy.context.active_object; fill.data.energy = 40; fill.data.color = (1.0, 0.9, 0.8)
bpy.ops.object.camera_add()
cam = bpy.context.active_object; sc.camera = cam
cam.data.lens = 36

def shot(fname, cam_loc, cam_rot_x=1.50, lens=36):
    cam.location = cam_loc; cam.rotation_euler = (cam_rot_x, 0, 0); cam.data.lens = lens
    sc.render.filepath = os.path.join(OUT, fname)
    bpy.ops.render.render(write_still=True)
    print("SHOT", fname)

def hide_all():
    for o in (josh, paolo, paolo2, krista, hook_txt, chat_txt, phone, bubble): o.hide_render = True

# S1 HOOK: Josh wave center, hook text on wall
hide_all(); place(josh, (0, 1.3, 1.00), (1.48, 2.14)); hook_txt.hide_render = False
shot("s1_hook_josh.jpg", (0.0, -2.9, 1.55), 1.50, 40)
# S2 KRISTA reaches out (chat bubble)
hide_all(); place(krista, (0.55, 1.35, 0.98), (0.93, 1.94))
bubble.location = (0.55, 1.55, 2.18); bubble.hide_render = False
chat_txt.location = (0.55, 1.50, 2.18); chat_txt.hide_render = False
shot("s2_krista_text.jpg", (0.3, -3.6, 1.6), 1.50, 36)
# S3 PAOLO seen the text (close)
hide_all(); place(paolo, (-0.2, 1.1, 0.98), (0.93, 1.94))
phone.location = (-0.58, 0.78, 1.02); phone.rotation_euler = (0, 0, 0.12); phone.hide_render = False
shot("s3_paolo_seen.jpg", (-0.2, -2.7, 1.45), 1.50, 40)
# S4 PAOLO deletes / "Busy lang." (closer, phone lowered)
hide_all(); place(paolo, (-0.2, 1.1, 0.98), (0.93, 1.94))
phone.location = (-0.60, 0.78, 0.68); phone.rotation_euler = (0.5, 0, 0.25); phone.hide_render = False
shot("s4_paolo_delete.jpg", (-0.2, -2.3, 1.40), 1.52, 44)
# S5 SIGNS: Paolo walks away to the right (walk frame 5)
hide_all(); place(paolo2, (1.15, 0.95, 0.98), (0.93, 1.94))
shot("s5_paolo_away.jpg", (0.5, -3.9, 1.6), 1.50, 36)
# S6 PAYOFF two-shot: Paolo + Krista facing camera in the room
hide_all(); place(paolo, (-0.75, 1.0, 0.98), (0.93, 1.94)); place(krista, (0.75, 1.0, 0.98), (0.93, 1.94))
shot("s6_payoff_two.jpg", (0.05, -4.4, 1.62), 1.51, 34)
print("STORYBOARD DONE")
