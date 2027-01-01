# Animated preview v3 (part-rigged characters): Paolo/Krista built from kit part layers
# (legs/body/arms/heads with feet+neck pivots, expression & pose swaps per beat, talking
# head nods, walk cycle synced legs+arms+bob). Josh = pose cards (wave cycle + mic).
# Shots retimed to real narration phrases. 12fps, 540x960, frames 1..800.
# Run: bash tools/blender.sh -b --factory-startup -y -P anim_preview.py  (ANIM_SETUP_TEST=1 = setup only)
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

def part_plane(name, png_rel, dims_wh, dy=0.0, pivot="feet"):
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
    if pivot == "feet":
        for v in c.data.vertices: v.co.y += 0.5
    else:  # neck pivot: neck point local y = +0.07 of plane height fraction
        for v in c.data.vertices: v.co.y -= 0.07
    c.rotation_euler = (1.5708, 0, 0)
    c.dimensions = (dims_wh[0], dims_wh[1], 0)
    return c

NECK_H = 0.57 * 1.94  # neck height above feet for part planes (1.94m tall texture)
def rig(tag):
    P = "projects/ikaw-ang-emotionally-unavailable/parts"
    parts = []  # (obj, offset(dx,dy,dz), kind)
    legs = {}
    for k in ("stand", "a", "b", "wide"):
        o = part_plane(f"{tag}_legs_{k}", f"{P}/shared/legs_{k}.png", (0.93, 1.94), pivot="feet")
        legs[k] = o; parts.append((o, (0, 0.012, 0), "legs"))
    body = part_plane(f"{tag}_body", f"{P}/{tag}/{tag}_body.png", (0.93, 1.94), pivot="feet")
    parts.append((body, (0, 0.0, 0), "body"))
    arms = {}
    for pn in ("hang", "hip", "hip1", "up", "cheek", "point", "walkA", "walkB"):
        o = part_plane(f"{tag}_a_{pn}", f"{P}/{tag}/{tag}_a_{pn}.png", (0.93, 1.94), pivot="feet")
        arms[pn] = o; parts.append((o, (0, -0.018, 0), "arms"))
    heads = {}
    for hn in ("deadpan", "blink", "sus", "smug", "shock", "happy"):
        o = part_plane(f"{tag}_h_{hn}", f"{P}/{tag}/{tag}_h_{hn}.png", (0.93, 1.94), pivot="neck")
        heads[hn] = o; parts.append((o, (0, -0.03, NECK_H), "head"))
    return dict(legs=legs, body=body, arms=arms, heads=heads, parts=parts)

paolo_r = rig("paolo"); krista_r = rig("krista")
josh_wave = [part_plane(f"josh_wave{i}", f"projects/ikaw-ang-emotionally-unavailable/cards/josh_wave_{i}.png", (1.48, 2.14), pivot="feet") for i in range(10)]
josh_mic = part_plane("josh_mic", "projects/ikaw-ang-emotionally-unavailable/cards/josh_mic.png", (1.48, 2.14), pivot="feet")
hook_txt = label("Sabi mo, cold siya.\nPero ikaw ang unang lumalayo?", (0.05, 2.28, 2.98), size=0.19)
chat_txt = label("Kamusta ka? Miss na kita.", (0.55, 1.50, 2.18), size=0.12)
outro_txt = label("Ikaw rin ba ang unang lumalayo?\nFollow ka.", (0.0, 2.28, 2.85), size=0.17)

ALL = [o for r in (paolo_r, krista_r) for o, _, _ in r["parts"]] + josh_wave + [josh_mic, hook_txt, chat_txt, outro_txt, phone, bubble]

def vis(obj, frame, visible):
    obj.hide_render = not visible
    obj.keyframe_insert("hide_render", frame=frame)

def show(obj, f1, f2):
    vis(obj, f1, True); vis(obj, min(f2 + 1, END + 1), False)

def group_anim(parts, f1, f2, a, b, phase=0.0, bob=0.018, sway=0.022, nod=0.0, nod_period=18):
    """Animate a rig's parts along feet path a->b with idle bob/sway; heads get extra nod."""
    for obj, off, kind in parts:
        f = f1
        while f <= f2:
            u = (f - f1) / max(1, f2 - f1)
            x = a[0] + (b[0] - a[0]) * u + off[0]
            y = a[1] + (b[1] - a[1]) * u + off[1]
            z = a[2] + (b[2] - a[2]) * u + off[2] + math.sin((f - f1) / 24.0 * math.tau + phase) * bob
            obj.location = (x, y, z); obj.keyframe_insert("location", frame=f)
            rz = math.sin((f - f1) / 24.0 * math.tau + phase) * sway
            rx = 1.5708 + (math.sin((f - f1) / nod_period * math.tau + phase) * nod if (kind == "head" and nod) else 0.0)
            obj.rotation_euler = (rx, 0, rz); obj.keyframe_insert("rotation_euler", frame=f)
            f += 4

def loc_at(obj, frame, v):
    obj.location = v; obj.keyframe_insert("location", frame=frame)

WZ = 0.025; JZ = -0.07
for o in ALL: vis(o, 1, False)

# ---- S1 f1-132 Josh wave cycle (1-90) then mic (91-132), hook text ----
vis(hook_txt, 1, True); show(hook_txt, 1, 132)
josh_parts = [(c, (0, 0, 0), "body") for c in josh_wave] + [(josh_mic, (0, 0, 0), "body")]
group_anim(josh_parts, 1, 132, (0, 1.3, JZ), (0.08, 1.18, JZ), bob=0.016, sway=0.018)
prev = None
for f in range(1, 91):
    cur = (f - 1) % 10
    if cur != prev:
        vis(josh_wave[cur], f, True)
        if prev is not None: vis(josh_wave[prev], f, False)
        prev = cur
for c in josh_wave: vis(c, 91, False)
show(josh_mic, 91, 132)
# ---- S2 f133-176 Krista (arms up, happy) + bubble pop ----
show(krista_r["legs"]["stand"], 133, 176); show(krista_r["body"], 133, 176)
show(krista_r["arms"]["up"], 133, 176); show(krista_r["heads"]["happy"], 133, 176)
group_anim(krista_r["parts"], 133, 176, (0.55, 1.35, WZ), (0.45, 1.30, WZ), nod=0.04)
vis(bubble, 133, True); vis(chat_txt, 133, True); vis(bubble, 177, False); vis(chat_txt, 177, False)
loc_at(bubble, 133, (0.55, 1.55, 2.18)); loc_at(bubble, 176, (0.45, 1.55, 2.18))
loc_at(chat_txt, 133, (0.55, 1.50, 2.18)); loc_at(chat_txt, 176, (0.45, 1.50, 2.18))
for o in (bubble, chat_txt):
    o.scale = (0.55, 0.55, 0.55); o.keyframe_insert("scale", frame=133)
    o.scale = (1.08, 1.08, 1.08); o.keyframe_insert("scale", frame=141)
    o.scale = (1.0, 1.0, 1.0); o.keyframe_insert("scale", frame=149)
# ---- S3 f177-244 Paolo sees/deletes: shock->deadpan->sus, arms hang, phone lowers ----
show(paolo_r["legs"]["stand"], 177, 244); show(paolo_r["body"], 177, 244); show(paolo_r["arms"]["hang"], 177, 244)
show(paolo_r["heads"]["shock"], 177, 201); show(paolo_r["heads"]["deadpan"], 202, 214); show(paolo_r["heads"]["sus"], 215, 244)
group_anim(paolo_r["parts"], 177, 244, (-0.2, 1.1, WZ), (-0.15, 1.08, WZ), nod=0.03)
vis(phone, 177, True)
loc_at(phone, 177, (-0.58, 0.78, 1.02)); loc_at(phone, 202, (-0.58, 0.78, 1.02))
loc_at(phone, 237, (-0.60, 0.78, 0.58)); loc_at(phone, 244, (-0.60, 0.78, 0.58))
phone.rotation_euler = (0, 0, 0.12); phone.keyframe_insert("rotation_euler", frame=177)
phone.rotation_euler = (0.5, 0, 0.25); phone.keyframe_insert("rotation_euler", frame=237)
# ---- S4 f245-382 Paolo "Busy lang" lie: hip1->cheek, deadpan->smug->sus->deadpan, phone down ----
show(paolo_r["legs"]["stand"], 245, 382); show(paolo_r["body"], 245, 382)
show(paolo_r["arms"]["hip1"], 245, 320); show(paolo_r["arms"]["cheek"], 321, 382)
show(paolo_r["heads"]["deadpan"], 245, 275); show(paolo_r["heads"]["smug"], 276, 320)
show(paolo_r["heads"]["sus"], 321, 360); show(paolo_r["heads"]["deadpan"], 361, 382)
group_anim(paolo_r["parts"], 245, 382, (-0.15, 1.08, WZ), (-0.12, 1.05, WZ), nod=0.045, nod_period=14)
loc_at(phone, 245, (-0.60, 0.78, 0.58)); loc_at(phone, 382, (-0.60, 0.78, 0.55))
# ---- S5 f383-540 walk-away: legs a/stand/b/stand + arms walkA/B synced, group bob ----
vis(phone, 383, False)
show(paolo_r["body"], 383, 540); show(paolo_r["heads"]["deadpan"], 383, 540)
blink_spans = []
f = 383; step = 0
while f <= 540:
    legk = ("a", "stand", "b", "stand")[step % 4]
    armk = "walkA" if step % 2 == 0 else "walkB"
    show(paolo_r["legs"][legk], f, min(f + 5, 540))
    show(paolo_r["arms"][armk], f, min(f + 5, 540))
    if step % 16 == 8: blink_spans.append((f, min(f + 2, 540)))
    step += 1; f += 6
for bs, be in blink_spans:
    show(paolo_r["heads"]["blink"], bs, be)
    vis(paolo_r["heads"]["deadpan"], bs, False); vis(paolo_r["heads"]["deadpan"], be + 1, True)
walk_parts = [(paolo_r["body"], (0, 0, 0), "body")] + [(paolo_r["heads"]["deadpan"], (0, -0.03, NECK_H), "head")] + \
             [(paolo_r["heads"]["blink"], (0, -0.03, NECK_H), "head")] + \
             [(o, off, k) for o, off, k in paolo_r["parts"] if k in ("legs", "arms")]
f = 383; step = 0
while f <= 540:
    u = (f - 383) / 157.0
    bx = -1.2 + 2.55 * u; by = 0.75 + 0.20 * u
    bobz = abs(math.sin(step / 8.0 * math.tau)) * 0.035
    for o, off, kind in walk_parts:
        o.location = (bx + off[0], by + off[1], WZ + bobz + off[2])
        o.keyframe_insert("location", frame=f)
        rz = math.sin(step / 8.0 * math.tau) * 0.03
        rx = 1.5708 + (math.sin(step / 8.0 * math.tau) * 0.02 if kind == "head" else 0.0)
        o.rotation_euler = (rx, 0, rz); o.keyframe_insert("rotation_euler", frame=f)
    step += 1; f += 6
# ---- S6 f541-714 payoff: Paolo hip->cheek / deadpan->sus->shock->deadpan; Krista happy->sus->deadpan ----
show(paolo_r["legs"]["stand"], 541, 714); show(paolo_r["body"], 541, 714)
show(paolo_r["arms"]["hip"], 541, 630); show(paolo_r["arms"]["cheek"], 631, 714)
show(paolo_r["heads"]["deadpan"], 541, 575); show(paolo_r["heads"]["sus"], 576, 637)
show(paolo_r["heads"]["shock"], 638, 677); show(paolo_r["heads"]["deadpan"], 678, 714)
group_anim(paolo_r["parts"], 541, 714, (-0.75, 1.0, WZ), (-0.62, 1.0, WZ), nod=0.04, nod_period=16)
show(krista_r["legs"]["stand"], 541, 714); show(krista_r["body"], 541, 714); show(krista_r["arms"]["hang"], 541, 714)
show(krista_r["heads"]["happy"], 541, 600); show(krista_r["heads"]["sus"], 601, 660); show(krista_r["heads"]["deadpan"], 661, 714)
group_anim(krista_r["parts"], 541, 714, (0.75, 1.0, WZ), (0.62, 1.0, WZ), nod=0.04, nod_period=16, phase=2.0)
# ---- S7 f715-800 Josh outro: wave cycle then mic ----
vis(outro_txt, 715, True)
group_anim(josh_parts, 715, 800, (0.15, 1.2, JZ), (0.15, 1.12, JZ), bob=0.016, sway=0.018)
prev = None
for f in range(715, 761):
    cur = (f - 715) % 10
    if cur != prev:
        vis(josh_wave[cur], f, True)
        if prev is not None: vis(josh_wave[prev], f, False)
        prev = cur
for c in josh_wave: vis(c, 761, False)
show(josh_mic, 761, 800)

bpy.ops.object.light_add(type="AREA", location=(-1.2, 1.2, 2.3))
win = bpy.context.active_object; win.data.energy = 420; win.data.shape = "RECTANGLE"
win.data.size, win.data.size_y = 1.4, 1.2; win.rotation_euler = (1.35, 0, -0.3)
bpy.ops.object.light_add(type="POINT", location=(0.2, -1.2, 2.4))
fill = bpy.context.active_object; fill.data.energy = 40; fill.data.color = (1.0, 0.9, 0.8)
bpy.ops.object.camera_add(location=(0.0, -3.6, 1.6))
cam = bpy.context.active_object; cam.rotation_euler = (1.50, 0, 0); sc.camera = cam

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

cam_path(1, 132, (0.0, -3.6, 1.6), (0.0, -2.85, 1.50), 36, 44)
cam_path(133, 176, (0.6, -3.9, 1.65), (0.35, -3.3, 1.55), 36, 38)
cam_path(177, 244, (-0.2, -2.8, 1.45), (-0.15, -2.55, 1.42), 40, 43)
cam_path(245, 382, (-0.15, -2.55, 1.42), (-0.15, -2.25, 1.38), 43, 47)
cam_path(383, 540, (0.0, -4.1, 1.62), (0.75, -3.9, 1.58), 36, 36)
cam_path(541, 714, (0.05, -4.5, 1.62), (0.0, -4.15, 1.58), 34, 36)
cam_path(715, 800, (0.0, -3.1, 1.55), (0.0, -2.7, 1.50), 40, 44)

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
