# Animated preview v2 (character animation pass): kwartho set, 7 shots retimed to the REAL
# narration phrase timings (words-refined.json), feet-pivot cards with idle breathing/sway,
# talking nods, stepped Josh wave (10 poses), walk-cycle bob, bubble pop, curtain sway,
# dust drift, stronger camera moves + handheld jitter. 12fps, 540x960, frames 1..800 (66.7s).
# Run: bash tools/blender.sh -b --factory-startup -y -P anim_preview.py   (ANIM_SETUP_TEST=1 = setup only)
import bpy, os, math, random

HERE = os.path.dirname(os.path.abspath(__file__))
MIX = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(HERE, "renders"); os.makedirs(OUT, exist_ok=True)
FPS = 12; END = 800
RND = random.Random(23)

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"
sc.render.fps = FPS; sc.render.fps_base = 1.0
sc.frame_start = 1; sc.frame_end = END
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 50
sc.render.image_settings.file_format = "FFMPEG"
try:
    sc.render.ffmpeg.format = "MPEG4"; sc.render.ffmpeg.codec = "H264"
    sc.render.ffmpeg.constant_rate_factor = "MEDIUM"
except Exception as e: print("ffmpeg settings skip", e)
try: sc.eevee.taa_render_samples = 16
except Exception: pass
sc.world = bpy.data.worlds.new("W"); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.10, 0.07, 0.09, 1); bg.inputs[1].default_value = 0.35

def mat(name, rgb, rough=0.9):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*rgb, 1); bs.inputs["Roughness"].default_value = rough
    return m

def emit_mat(name, rgb, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    em = m.node_tree.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*rgb, 1); em.inputs["Strength"].default_value = strength
    m.node_tree.links.new(em.outputs[0], m.node_tree.nodes["Material Output"].inputs[0])
    return m

def box(name, loc, dims, material, rotz=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.name = name; o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler = (0, 0, rotz)
    if material: o.data.materials.append(material)
    return o

WOOD = mat("kahoy", (0.42, 0.24, 0.11)); WALL = mat("pader", (0.93, 0.74, 0.55))
FLOOR = mat("sahig", (0.48, 0.32, 0.18)); TEAL = mat("wainscot", (0.24, 0.44, 0.41))
BLANKET = mat("kumot", (0.14, 0.34, 0.64)); PILLOW = mat("unan", (0.95, 0.93, 0.88))
CURTAIN = mat("kurtina", (0.72, 0.28, 0.24)); RUG = mat("alpombra", (0.62, 0.30, 0.20))
BUBBLE = mat("chat_bubble", (0.72, 0.84, 1.0), 0.5); SCREEN = mat("phone_screen", (0.75, 0.87, 1.0), 0.35)
DUST = emit_mat("alabok", (1.0, 0.88, 0.66), 0.8)
INKM = bpy.data.materials.new("ink_unlit"); INKM.use_nodes = True; INKM.shadow_method = "NONE"
_nt = INKM.node_tree; _nt.nodes.clear()
_em = _nt.nodes.new("ShaderNodeEmission"); _em.inputs["Color"].default_value = (0.015, 0.015, 0.02, 1); _em.inputs["Strength"].default_value = 1.0
_out = _nt.nodes.new("ShaderNodeOutputMaterial"); _nt.links.new(_em.outputs[0], _out.inputs[0])

box("sahig", (0, -1.0, -0.05), (8, 8.0, 0.1), FLOOR)
box("pader_likod", (0, 2.6, 2.6), (8, 0.15, 6.0), WALL)
box("wainscot", (0, 2.51, 0.52), (8, 0.06, 1.04), TEAL)
box("bintana", (-1.55, 2.52, 2.15), (1.25, 0.06, 1.25), WOOD)
box("bintana_glow", (-1.55, 2.54, 2.15), (1.08, 0.04, 1.08), mat("glow", (0.85, 0.88, 0.95)))
cur_l = box("kurtina_k", (-2.05, 2.44, 2.1), (0.26, 0.06, 1.2), CURTAIN)
cur_r = box("kurtina_r", (-1.05, 2.44, 2.1), (0.26, 0.06, 1.2), CURTAIN)
box("kama_frame", (1.55, 1.75, 0.38), (1.9, 1.3, 0.5), WOOD)
box("kama_kumot", (1.55, 1.75, 0.70), (1.8, 1.2, 0.18), BLANKET)
box("kama_unan", (2.15, 1.95, 0.84), (0.45, 0.7, 0.18), PILLOW)
box("kabinet", (-2.15, 1.45, 0.52), (0.95, 0.62, 1.04), WOOD)
box("alpombra", (0, 1.1, 0.02), (3.6, 2.2, 0.04), RUG)
phone = box("phone", (0, 0, -5), (0.17, 0.05, 0.32), SCREEN)
bubble = box("chat_bubble", (0, 0, -5), (1.90, 0.06, 0.50), BUBBLE)
# drifting dust motes in the room air (background life)
dusts = []
for i in range(50):
    bpy.ops.mesh.primitive_uv_sphere_add(location=(RND.uniform(-3, 3), RND.uniform(-1, 2), RND.uniform(0.3, 3.0)))
    d = bpy.context.active_object; d.name = f"alabok{i}"; r = RND.uniform(0.008, 0.022); d.scale = (r, r, r)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    d.data.materials.append(DUST); dusts.append(d)

font = bpy.data.fonts.load(os.path.join(MIX, "fonts", "LilitaOne.ttf"))
def label(text, loc, size=0.17):
    bpy.ops.object.text_add(location=loc, rotation=(math.radians(90), 0, 0))
    t = bpy.context.active_object; t.data.body = text; t.data.font = font
    t.data.size = size; t.data.align_x = "CENTER"; t.data.extrude = 0.006
    t.data.materials.append(INKM)
    try: t.visible_shadow = False
    except Exception: pass
    return t

def card(name, png_rel, dims_wh):
    """Plane with pivot at its BOTTOM edge (feet), so sway/bob rotations pivot at the floor."""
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
    for v in c.data.vertices: v.co.y += 0.5   # pivot -> bottom edge (feet)
    c.rotation_euler = (1.5708, 0, 0)
    c.dimensions = (dims_wh[0], dims_wh[1], 0)
    return c

WZ = 0.025   # walk-card feet loc z (rug top 0.04 minus ~1.5% texture bottom margin)
JZ = -0.07   # Josh card feet loc z (5.4% texture bottom margin)
josh_wave = [card(f"josh_wave{i}", f"projects/ikaw-ang-emotionally-unavailable/cards/josh_wave_{i}.png", (1.48, 2.14)) for i in range(10)]
paolo = card("paolo", "walk_layers/sheets_office/layers/itguy_walk3.png", (0.93, 1.94))
krista = card("krista", "walk_layers/sheets_office/layers/hr_walk3.png", (0.93, 1.94))
walk_cards = [card(f"paolo_walk{i}", f"walk_layers/sheets_office/layers/itguy_walk{i}.png", (0.93, 1.94)) for i in range(8)]
hook_txt = label("Sabi mo, cold siya.\nPero ikaw ang unang lumalayo?", (0.05, 2.28, 2.98), size=0.19)
chat_txt = label("Kamusta ka? Miss na kita.", (0.55, 1.50, 2.18), size=0.12)
outro_txt = label("Ikaw rin ba ang unang lumalayo?\nFollow ka.", (0.0, 2.28, 2.85), size=0.17)

bpy.ops.object.light_add(type="AREA", location=(-1.2, 1.2, 2.3))
win = bpy.context.active_object; win.data.energy = 420; win.data.shape = "RECTANGLE"
win.data.size, win.data.size_y = 1.4, 1.2; win.rotation_euler = (1.35, 0, -0.3)
bpy.ops.object.light_add(type="POINT", location=(0.2, -1.2, 2.4))
fill = bpy.context.active_object; fill.data.energy = 40; fill.data.color = (1.0, 0.9, 0.8)
bpy.ops.object.camera_add(location=(0.0, -3.6, 1.6))
cam = bpy.context.active_object; cam.rotation_euler = (1.50, 0, 0); sc.camera = cam

def vis(obj, frame, visible):
    obj.hide_render = not visible
    obj.keyframe_insert("hide_render", frame=frame)

def loc_at(obj, frame, v):
    obj.location = v; obj.keyframe_insert("location", frame=frame)

def idle(obj, f1, f2, a, b, phase=0.0, bob=0.018, sway=0.022, nod=0.0, nod_period=18):
    """Feet-pivot breathing bob + side sway (+ optional talking nod) along path a->b."""
    f = f1
    while f <= f2:
        u = (f - f1) / max(1, f2 - f1)
        x = a[0] + (b[0] - a[0]) * u; y = a[1] + (b[1] - a[1]) * u
        z = a[2] + (b[2] - a[2]) * u + math.sin((f - f1) / 24.0 * math.tau + phase) * bob
        obj.location = (x, y, z); obj.keyframe_insert("location", frame=f)
        rz = math.sin((f - f1) / 24.0 * math.tau + phase) * sway
        rx = 1.5708 + (math.sin((f - f1) / nod_period * math.tau + phase) * nod if nod else 0.0)
        obj.rotation_euler = (rx, 0, rz); obj.keyframe_insert("rotation_euler", frame=f)
        f += 4

def cam_path(f1, f2, a, b, lens_a, lens_b, jitter=0.028):
    f = f1
    while f < f2:
        u = (f - f1) / max(1, f2 - f1)
        cam.location = (a[0] + (b[0] - a[0]) * u + math.sin(f * 0.7) * jitter,
                        a[1] + (b[1] - a[1]) * u + math.cos(f * 0.55) * jitter * 0.6,
                        a[2] + (b[2] - a[2]) * u + math.sin(f * 0.9) * jitter * 0.5)
        cam.rotation_euler = (1.50 + math.sin(f * 0.8) * 0.004, 0, math.sin(f * 0.45) * 0.007)
        cam.data.lens = lens_a + (lens_b - lens_a) * u
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)
        cam.data.keyframe_insert("lens", frame=f)
        f += 8
    cam.location = b; cam.rotation_euler = (1.50, 0, 0); cam.data.lens = lens_b
    cam.keyframe_insert("location", frame=f2); cam.keyframe_insert("rotation_euler", frame=f2)
    cam.data.keyframe_insert("lens", frame=f2)

def wave_cycle(cards, f1, f2, a, b):
    for j, c in enumerate(cards):
        idle(c, f1, f2, a, b, phase=j * 0.0, bob=0.016, sway=0.018)
    prev = None
    for f in range(f1, f2 + 1):
        cur = (f - f1) % len(cards)
        if cur != prev:
            vis(cards[cur], f, True)
            if prev is not None: vis(cards[prev], f, False)
            prev = cur

ALL = josh_wave + [paolo, krista, hook_txt, chat_txt, outro_txt, phone, bubble] + walk_cards
for o in ALL: vis(o, 1, False)

# S1 f1-132 (0-11.0s) Josh wave hook, push-in
vis(hook_txt, 1, True)
wave_cycle(josh_wave, 1, 132, (0, 1.3, JZ), (0.08, 1.18, JZ))
for c in josh_wave: vis(c, 133, False)
cam_path(1, 132, (0.0, -3.6, 1.6), (0.0, -2.85, 1.50), 36, 44)
# S2 f133-176 (11.1-14.7s) Krista + bubble pop
vis(hook_txt, 133, False); vis(krista, 133, True); vis(bubble, 133, True); vis(chat_txt, 133, True)
idle(krista, 133, 176, (0.55, 1.35, WZ), (0.45, 1.30, WZ), nod=0.035)
loc_at(bubble, 133, (0.55, 1.55, 2.18)); loc_at(bubble, 176, (0.45, 1.55, 2.18))
loc_at(chat_txt, 133, (0.55, 1.50, 2.18)); loc_at(chat_txt, 176, (0.45, 1.50, 2.18))
for o in (bubble, chat_txt):
    o.scale = (0.55, 0.55, 0.55); o.keyframe_insert("scale", frame=133)
    o.scale = (1.08, 1.08, 1.08); o.keyframe_insert("scale", frame=141)
    o.scale = (1.0, 1.0, 1.0); o.keyframe_insert("scale", frame=149)
cam_path(133, 176, (0.6, -3.9, 1.65), (0.35, -3.3, 1.55), 36, 38)
# S3 f177-244 (14.8-20.3s) Paolo sees + deletes (phone lowers at f202-237)
vis(krista, 177, False); vis(bubble, 177, False); vis(chat_txt, 177, False)
vis(paolo, 177, True); vis(phone, 177, True)
idle(paolo, 177, 244, (-0.2, 1.1, WZ), (-0.15, 1.08, WZ), nod=0.03)
loc_at(phone, 177, (-0.58, 0.78, 1.02)); loc_at(phone, 202, (-0.58, 0.78, 1.02))
loc_at(phone, 237, (-0.60, 0.78, 0.58)); loc_at(phone, 244, (-0.60, 0.78, 0.58))
phone.rotation_euler = (0, 0, 0.12); phone.keyframe_insert("rotation_euler", frame=177)
phone.rotation_euler = (0.5, 0, 0.25); phone.keyframe_insert("rotation_euler", frame=237)
cam_path(177, 244, (-0.2, -2.8, 1.45), (-0.15, -2.55, 1.42), 40, 43)
# S4 f245-382 (20.4-31.8s) "Busy lang" lie + shareable line push-in (phone stays down)
vis(phone, 245, True)
idle(paolo, 245, 382, (-0.15, 1.08, WZ), (-0.12, 1.05, WZ), nod=0.045, nod_period=14)
loc_at(phone, 245, (-0.60, 0.78, 0.58)); loc_at(phone, 382, (-0.60, 0.78, 0.55))
cam_path(245, 382, (-0.15, -2.55, 1.42), (-0.15, -2.25, 1.38), 43, 47)
# S5 f383-540 (31.9-45.0s) signs: walk-cycle away with bob
vis(paolo, 383, False); vis(phone, 383, False)
for wc in walk_cards:
    f = 383; step = 0
    while f <= 540:
        u = (f - 383) / 157.0
        x = -1.2 + (1.35 + 1.2) * u; y = 0.75 + 0.20 * u
        bobz = abs(math.sin(step / 8.0 * math.tau)) * 0.035
        wc.location = (x, y, WZ + bobz); wc.keyframe_insert("location", frame=f)
        wc.rotation_euler = (1.5708, 0, math.sin(step / 8.0 * math.tau) * 0.03)
        wc.keyframe_insert("rotation_euler", frame=f)
        f += 3; step += 1
prev = None; step = 0; f = 383
while f <= 540:
    cur = step % 8
    if cur != prev:
        vis(walk_cards[cur], f, True)
        if prev is not None: vis(walk_cards[prev], f, False)
        prev = cur
    step += 1; f += 3
for wc in walk_cards: vis(wc, 541, False)
cam_path(383, 540, (0.0, -4.1, 1.62), (0.75, -3.9, 1.58), 36, 36)
# S6 f541-714 (45.1-59.5s) payoff two-shot, alternating nods
vis(paolo, 541, True); vis(krista, 541, True)
idle(paolo, 541, 714, (-0.75, 1.0, WZ), (-0.62, 1.0, WZ), nod=0.04, nod_period=16)
idle(krista, 541, 714, (0.75, 1.0, WZ), (0.62, 1.0, WZ), nod=0.04, nod_period=16, phase=2.0)
cam_path(541, 714, (0.05, -4.5, 1.62), (0.0, -4.15, 1.58), 34, 36)
# S7 f715-800 (59.6-66.7s) Josh outro
vis(paolo, 715, False); vis(krista, 715, False)
vis(outro_txt, 715, True)
wave_cycle(josh_wave, 715, 800, (0.15, 1.2, JZ), (0.15, 1.12, JZ))
cam_path(715, 800, (0.0, -3.1, 1.55), (0.0, -2.7, 1.50), 40, 44)

# curtain sway (background life) + dust drift
for cur in (cur_l, cur_r):
    f = 1
    while f <= END:
        cur.rotation_euler = (0, 0, math.sin(f / 30.0 * math.tau) * 0.02)
        cur.keyframe_insert("rotation_euler", frame=f)
        f += 12
for d in dusts:
    a = tuple(d.location); b = (a[0] + 0.30, a[1] + 0.10, a[2] - 0.18)
    loc_at(d, 1, a); loc_at(d, END, b)

for o in ALL:
    if o.animation_data and o.animation_data.action:
        for fc in o.animation_data.action.fcurves:
            if fc.data_path == "hide_render":
                for kp in fc.keyframe_points: kp.interpolation = "CONSTANT"

sc.render.filepath = os.path.join(OUT, "preview_anim")
print("ANIM SETUP OK frames", sc.frame_start, sc.frame_end, "objects", len(bpy.data.objects))
if os.environ.get("ANIM_SETUP_TEST"):
    print("ANIM SETUP TEST ONLY - skipping render")
else:
    print("ANIM RENDER START")
    bpy.ops.render.render(animation=True)
    print("ANIM RENDER DONE")
