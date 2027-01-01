"""Assemble unlit animated cards on Eevee plates. All ranges are 0-based and end-exclusive."""
import bpy
import json
import math
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
work = root / 'renders'
cards = work / 'cards'
room = root / 'web' / 'room-final'
out = work / 'picture'
out.mkdir(parents=True, exist_ok=True)
start, end = map(int, sys.argv[sys.argv.index('--')+1:])
shots = json.loads((work / 'shots.json').read_text())
assert 0 <= start < end <= 792

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.render.use_sequencer = True
scene.render.use_compositing = False
scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.resolution_percentage = 100
scene.render.fps = 30
scene.render.fps_base = 1
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.compression = 8
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.frame_start = start + 1
scene.frame_end = end
scene.render.filepath = str(out / 'f####')
seq = scene.sequence_editor_create().sequences

def ease(u):
    u = max(0, min(1, u))
    return u * u * (3-2*u)

def hit(t, time, d=.29):
    return 0 if t < time else math.exp((time-t)/d)

def key(obj, name, value, f):
    setattr(obj, name, value)
    obj.keyframe_insert(data_path=name,frame=f+1)

def move(strip, z, x, y, roll, frame):
    tr = strip.transform
    key(tr, 'scale_x', z, frame)
    key(tr, 'scale_y', z, frame)
    key(tr, 'offset_x', 2*x, frame)
    key(tr, 'offset_y', -2*y, frame)
    key(tr, 'rotation', -roll, frame)

# Approach the speaker, pull out to the room for a response, then hold on Kit.
# Start zoom, end zoom, horizontal lead, initial rise, end rise. Offsets in 540x960.
framing = [
 (1.125,1.055,  8,-6,10), (1.067,1.138, 11, 4,12), (1.095,1.197, 21,38, 3),
 (1.117,1.061,-12,17, 6), (1.054,1.100,-14, 3,28), (1.148,1.075, 13,34,-9),
 (1.055,1.155, -6, 5,40), (1.134,1.048,-10,39, 3), (1.084,1.197, 14,20,35),
 (1.061,1.115,-15, 5,22), (1.134,1.053,  7,30, 8), (1.050,1.087, -8,19,14),
 (1.077,1.200, -9,11,32), (1.092,1.051,-10,15, 3), (1.051,1.110, 13, 5,25),
 (1.064,1.163,-12,12,45), (1.067,1.048,  5,16, 0),
]

for i,s in enumerate(shots):
    a,b,lo,hi = (s[k] for k in ['a','b','start','end'])
    if start >= hi or end <= lo:
        continue
    plate = seq.new_image(s['id']+'-room',str(room/(s['room']+'.jpg')),2*i+1,lo+1)
    plate.frame_final_duration = hi-lo
    def image_name(f):
        return f"{s['id']}-{f:04}.png"
    card = seq.new_image(s['id']+'-actors',str(cards / image_name(lo)),2*i+2,lo+1)
    for frame in range(lo+1,hi):
        card.elements.append(image_name(frame))
    card.frame_final_duration = hi-lo
    for layer in (plate,card):
        layer.blend_type = 'ALPHA_OVER'
        layer.transform.filter = 'BILINEAR'
        layer.alpha_mode = 'STRAIGHT'
        if lo < a:
            for f in range(lo,a+4):
                key(layer,'blend_alpha',ease((f-lo)/6),f)
    z0,z1,lead,y0,y1 = framing[i]
    for f in range(lo,hi):
        t = f/30
        u = (f-a)/(b-a)
        e = ease(u)
        shake = hit(t,15.33,.31)+hit(t,16.05,.26)*.69
        impact = hit(t,14.82,.23)+hit(t,24.29,.25)
        roll = .012*math.sin(3.48*t+i*.19) + .029*shake*math.sin(41*t)
        z = z0+(z1-z0)*e + .041*shake + .028*impact
        x = lead*(2*e-1) + 2.8*math.sin(3.7*t) + 7*shake*math.sin(t*44)
        y = y0+(y1-y0)*e+3.4*math.cos(3.2*t) + 8*shake*math.cos(38*t)
        # Protect the four corners from overscan gaps on rolling moves.
        margin_x = max(0,(z-1)*270 - 490*abs(roll) - 2)
        margin_y = max(0,(z-1)*480 - 290*abs(roll) - 2)
        x=max(-margin_x,min(margin_x,x))
        y=max(-margin_y,min(margin_y,y))
        # Track the speaker across the sofa. The far wall slides behind them
        # during an arc, while the seat or floor remains at the same height.
        # The table and the in-front cutout share one transform.
        depth = 0 if s['room']=='table' else 1
        direction = 1 if lead>0 else -1
        travel = direction * (1-2*e) * min(33, (b-a)*.56)
        extra = .104*depth
        anchor = 165 if s['room']=='sofa' else 280
        move(plate,z+extra,.62*x+depth*travel if depth else x,y-extra*anchor,roll,f)
        move(card,z+.009*depth, x*(1+.14*depth),y*(1+.06*depth),roll,f)

for curve in scene.animation_data.action.fcurves:
    for point in curve.keyframe_points:
        point.interpolation='LINEAR'
bpy.ops.render.render(animation=True)
