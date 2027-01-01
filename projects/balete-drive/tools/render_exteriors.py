"""Balete Drive exterior plates. Run with Blender 4.1.1 from the repository root.
bash tools/blender.sh -b --factory-startup --python-exit-code 1 -P Skill/ricks-clip/projects/balete-drive/tools/render_exteriors.py
Defaults to the storyboard. BG_ONLY=bg_balete_tunnel,bg_waiting_shed selects a subset.
For the approved master use BG_PCT=100 BG_SAMPLES=32.
"""
import os
import random
from pathlib import Path
from collections import defaultdict
from math import sin, cos, pi, tau, radians
import bpy
from mathutils import Vector, Euler

OUT = Path(os.environ.get('BG_OUT', Path(__file__).resolve().parents[1] / 'web/bg'))
OUT.mkdir(parents=True, exist_ok=True)
rng = random.Random()
u, pick = rng.uniform, rng.choice
Z = Vector((0, 0, 1))
AMBER = (1, .41, .095)
CYAN = (.18, .56, 1)
NIGHT = (.036, .13, .20)
BATCHES = defaultdict(lambda: ([], []))
MATS = {}
SC = None
DAWN = False


def setup(name):
    global SC, DAWN
    bpy.ops.wm.read_factory_settings(use_empty=True)
    BATCHES.clear()
    MATS.clear()
    rng.seed('QC-' + name)
    DAWN = 'dawn' in name
    SC = bpy.context.scene
    SC.render.engine = 'BLENDER_EEVEE'
    SC.render.resolution_x, SC.render.resolution_y = 1080, 1920
    SC.render.resolution_percentage = int(os.environ.get('BG_PCT', 65))
    SC.render.image_settings.file_format = 'JPEG'
    SC.render.image_settings.quality = 96
    SC.eevee.taa_render_samples = int(os.environ.get('BG_SAMPLES', 24))
    SC.eevee.use_gtao = True
    SC.eevee.gtao_distance = 1.2
    SC.eevee.use_bloom = True
    SC.eevee.bloom_threshold = .78
    SC.eevee.bloom_intensity = .085
    SC.eevee.bloom_radius = 5.5
    SC.eevee.shadow_cube_size = '512'
    SC.view_settings.view_transform = 'AgX'
    SC.view_settings.look = 'AgX - Medium High Contrast'
    SC.world = bpy.data.worlds.new('Sky')
    SC.world.color = (.56, .47, .6) if DAWN else (.029, .085, .155)
    palette()


def mat(key, color, rough=.62, grain=None, metal=0, emission=0):
    m = MATS[key] = bpy.data.materials.new(key)
    m.use_nodes = True
    tree = m.node_tree
    def add(kind, *links):
        n = tree.nodes.new('ShaderNode' + kind)
        for inp, out in links:
            tree.links.new(out, n.inputs[inp])
        return n
    if emission:
        light = add('Emission')
        light.inputs['Color'].default_value = (*color, 1)
        light.inputs['Strength'].default_value = emission
        tree.links.new(light.outputs[0], tree.nodes['Material Output'].inputs[0])
        return
    surf = tree.nodes['Principled BSDF']
    surf.inputs['Base Color'].default_value = (*color, 1)
    surf.inputs['Roughness'].default_value = rough
    surf.inputs['Metallic'].default_value = metal
    if grain:
        xyz, bump = grain
        noise = add('TexNoise', ('Vector', add('TexCoord').outputs['Object']))
        noise.inputs['Scale'].default_value = xyz
        noise.inputs['Detail'].default_value = 4
        noise.inputs['Roughness'].default_value = .71
        ramp = add('ValToRGB', (0, noise.outputs[0]))
        for pt, factor, pos in zip(ramp.color_ramp.elements, (.18, 1.42), (.30, .72)):
            pt.position = pos
            pt.color = (*[c*factor for c in color], 1)
        tree.links.new(ramp.outputs[0], surf.inputs['Base Color'])
        surface = add('Bump', ('Height', noise.outputs[0]))
        surface.inputs['Strength'].default_value = bump
        surface.inputs['Distance'].default_value = .032
        tree.links.new(surface.outputs[0], surf.inputs['Normal'])
    depth = add('MapRange', (0, add('CameraData').outputs['View Z Depth']))
    depth.inputs[1].default_value = 7
    depth.inputs[2].default_value = 46
    depth.inputs[4].default_value = .83
    fog = add('Emission')
    fog.inputs[0].default_value = (*((1, .59, .4) if DAWN else NIGHT), 1)
    layer = add('MixShader', (0, depth.outputs[0]), (1, surf.outputs[0]), (2, fog.outputs[0]))
    tree.links.new(layer.outputs[0], tree.nodes['Material Output'].inputs[0])


def palette():
    mat('wet', (.03, .044, .061), .235, (3, .24), .15)
    mat('water', (.03, .057, .083), .105, (1.5, .045), .25)
    mat('stone', (.29, .29, .26), .61, (3.6, .5))
    mat('plaster', (.52, .46, .35), .68, (1.9, .41))
    mat('moss', (.052, .087, .036), .65, (9, .34))
    mat('bark', (.085, .065, .051), .74, (5, .66))
    mat('root', (.13, .11, .092), .56, (7, .48))
    mat('iron', (.048, .062, .071), .36, metal=.58)
    mat('tin', (.34, .4, .45), .37, metal=.56)
    mat('bronze', (.46, .24, .054), .4, metal=.57)
    mat('glass', (.014, .045, .067), .15, metal=.4)
    mat('ink', (.012, .015, .018))
    mat('red', (.52, .027, .022), .4)
    mat('traffic', (.96, .14, .019), .42)
    mat('yellow', (.90, .48, .025), .51)
    mat('jade', (.022, .24, .138), .37)
    mat('teal', (.027, .23, .32), .32)
    mat('paint', (.72, .70, .63), .48)
    mat('lane', (.61, .59, .51), .46, (7, .55))
    mat('leaf', (.02, .114, .053), .43)
    mat('fern', (.105, .23, .056), .49)
    mat('forest', (.013, .048, .032), .52)
    mat('bloom', (.63, .047, .20))
    mat('orange', AMBER, emission=12)
    mat('neon', (.57, .88, 1), emission=6)
    mat('tail', (1, .018, .003), emission=8)
    mat('letter', (.89, .98, 1), emission=.89)
    mat('street', (.013, .19, .143), emission=.78)
    mat('window', (1, .52, .19), emission=1.68)
    mat('dim', (.25, .56, .74), emission=.72)


def mesh(m, vertices, faces):
    pts, fs = BATCHES[m]
    idx = len(pts)
    pts.extend(vertices)
    fs.extend(tuple(idx + j for j in f) for f in faces)


def box(m, x, y, z, a, b, c, rot=None):
    pts = [(i*a/2, j*b/2, k*c/2) for k in (-1, 1) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    if rot:
        q = Euler(rot).to_matrix()
        pts = [q @ Vector(p) for p in pts]
    mesh(m, [(x+i, y+j, z+k) for i, j, k in pts],
         [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])


def tube(m, points, radii=.018, n=6):
    pts = list(map(Vector, points))
    if isinstance(radii, (float, int)):
        radii = [radii] * len(pts)
    verts, faces = [], []
    axis = (pts[1]-pts[0]).orthogonal().normalized()
    for k, (p, r) in enumerate(zip(pts, radii)):
        tangent = (pts[min(k+1, len(pts)-1)]-pts[max(0, k-1)]).normalized()
        other = tangent.cross(axis).normalized()
        axis = other.cross(tangent).normalized()
        for i in range(n):
            a = tau*i/n
            verts.append(p + r*(axis*cos(a) + other*sin(a)))
            if k:
                j, h = (k-1)*n+i, (k-1)*n+(i+1)%n
                faces.append((j, h, h+n, j+n))
    faces.extend([tuple(reversed(range(n))), tuple(range(len(verts)-n, len(verts)))])
    mesh(m, verts, faces)


def pole(m, x, y, low, high, radius):
    tube(m, [(x, y, low), (x, y, high)], radius, 12)


def text(body, x, y, z, size, m='letter', rot=0):
    data = bpy.data.curves.new(body, 'FONT')
    data.body = body
    data.align_x = data.align_y = 'CENTER'
    data.size = size
    data.offset = .004
    data.materials.append(MATS[m])
    ob = bpy.data.objects.new(body, data)
    SC.collection.objects.link(ob)
    ob.location = (x, y, z)
    ob.rotation_euler = (pi/2, 0, rot)


def light(pos, color, power, size, target=None, shadow=False):
    data = bpy.data.lights.new('practical', 'AREA' if target else 'POINT')
    data.energy, data.color, data.use_shadow = power, color, shadow
    ob = bpy.data.objects.new('practical', data)
    SC.collection.objects.link(ob)
    ob.location = pos
    if target:
        data.size = size
        ob.rotation_euler = (Vector(target)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    else:
        data.shadow_soft_size = size


def camera(pos, target, lens=24):
    cam = bpy.data.cameras.new('9:16')
    cam.lens = lens
    ob = bpy.data.objects.new('camera', cam)
    SC.collection.objects.link(ob)
    ob.location = pos
    ob.rotation_euler = (Vector(target)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    SC.camera = ob


def asphalt():
    box('wet', 0, 16, -.11, 64, 66, .22)
    for i in range(102):
        x, y = u(-6, 6), u(.5, 17)
        w, d = u(.06, .88), u(.035, .4)
        verts = []
        for j in range(23):
            a, r = tau*j/23, u(.76, 1.21)
            verts.append((x+w*cos(a)*r, y+d*sin(a)*r, .001+i*.00001))
        mesh('water', verts, [range(len(verts))])
    for i in range(87):
        x, y, a = u(-5, 5), u(.5, 11), u(0, tau)
        box(pick(['leaf', 'forest', 'bronze']), x, y, .005, u(.02, .06), u(.05, .13), .006, (0, 0, a))


def avenue():
    asphalt()
    for s in (-1, 1):
        box('stone', s*5.24, 21, .065, 2.3, 50, .13)
        for i in range(44):
            box('stone', s*4, i, .078, .18, .994, .156)
        box('lane', s*3.72, 20, .003, .074, 42, .005)
        for i in range(3, 32, 4):
            for j in range(8):
                box('ink', 3.882*s, i+j*.037, .006, .16, .02, .007)


def clouds():
    # A distant cyclorama gives the urban skyline a cool storm gradient or a
    # pink sunrise without a separate texture asset or volumetric render.
    mat('sky', (1, 1, 1), emission=1)
    tree = MATS['sky'].node_tree
    def add(kind, *links):
        node = tree.nodes.new('ShaderNode'+kind)
        for key, out in links:
            tree.links.new(out, node.inputs[key])
        return node
    uv = add('TexCoord').outputs['Generated']
    np = add('VectorMath', (0, uv))
    np.operation = 'MULTIPLY'
    np.inputs[1].default_value = (1.2, 1, 2.6)
    noise = add('TexNoise', (0, np.outputs[0]))
    noise.inputs['Scale'].default_value = 4.8
    noise.inputs['Detail'].default_value = 5.7
    height = add('SeparateXYZ', (0, uv))
    sky = add('Math', (0, height.outputs['Z']), (1, noise.outputs[0]))
    sky.operation = 'ADD'
    sky.use_clamp = False
    divide = add('Math', (0, sky.outputs[0]))
    divide.operation = 'MULTIPLY'
    divide.inputs[1].default_value = .61
    ramp = add('ValToRGB', (0, divide.outputs[0]))
    colors = ((2.1, .71, .32), (1.32, .56, .55), (.25, .44, .73), (.104, .22, .46)) if DAWN else (
        (.055, .161, .21), (.035, .092, .169), (.014, .037, .094), (.004, .012, .032))
    gradient = ramp.color_ramp.elements
    gradient[0].position, gradient[1].position = .29, .94
    gradient[0].color, gradient[1].color = (*colors[0], 1), (*colors[3], 1)
    gradient.new(.59).color = (*colors[1], 1)
    gradient.new(.75).color = (*colors[2], 1)
    tree.links.new(ramp.outputs[0], tree.nodes['Emission'].inputs[0])
    mesh('sky', [(-97, 70, -4), (97, 70, -4), (97, 70, 98), (-97, 70, 98)], [(0, 1, 2, 3)])


def city(y=32, gap=False):
    for i in range(-4, 5):
        x, h = i*5.8, u(6, 17)
        d = y+u(0, 7) + (27 if gap and i == 0 else 0)
        box('stone', x, d, h*.5, 5.4, 4, h)
        box('iron', x-.8, d, h+.36, 1.7, 1, .72)
        pole('iron', x, d, h, h+2.25, .059)
        pole('tail', x, d, h+2.25, h+2.33, .066)
        for z in range(1, int(h-1), 2):
            for dx in (-1.8, -.6, .6, 1.8):
                m = pick(["window", "glass", "glass", "glass", "dim", "glass", "stone", "stone", "glass"])
                box(m, x+dx, d-2.012, z, .75, .024, .94)
                box('iron', x+dx, d-2.04, z, .048, .04, .96)


def wires(x0, y0, x1, y1, h, count=11):
    for i in range(count):
        z, k = h+u(-.65, .39), u(.26, 1.25)
        dx = u(-.61, .61)
        tube('ink', [(x0+dx+(x1-x0)*j/15, y0+(y1-y0)*j/15, z-k*sin(pi*j/15)) for j in range(16)], u(.008, .026), 4)


def utility(x, y):
    pole('stone', x, y, 0, 8, [.18, .09])
    for z in (5.1, 5.26, 6.4, 7.67):
        box('iron', x, y, z, 1.68, .104, .09)
        for q in (-.7, -.5, .5, .7):
            pole('glass', x+q, y, z, z+.19, .054)
    pole('tin', x+.18, y-.39, 5.4, 6.21, .32)
    for z in (5.43, 6.16):
        pole('iron', x+.18, y-.39, z, z+.075, .34)
    for r in (.3, .32, .34):
        tube('ink', [(x+.22+r*cos(i*tau/18), y-.16, 4.8+r*sin(i*tau/18)) for i in range(19)], .022)


def lamp(x, y, height=5.45, side=1, cool=False):
    end = x+side*1.48
    pole('iron', x, y, .08, .49, [.20, .12])
    tube('tin', [(x, y, .12), (x, y, height-.69), (x+.18*side, y, height-.21),
                 (x+.58*side, y, height), (end, y, height)], [.09, .075, .055, .049, .046], 10)
    box('iron', end, y, height, .66, .33, .118)
    box('neon' if cool else 'orange', end, y, height-.078, .51, .29, .074)
    light((end, y, height-.22), CYAN if cool else AMBER, 870, .31)
    light((end, y, height-.26), CYAN if cool else AMBER, 438, .64, (end, y, 0), True)


def frond(start, end, width, m=None):
    p, q = Vector(start), Vector(end)
    v = (q-p).cross(Z).normalized() * width
    mid = (p+q)*.5
    mid.z += width*1.45
    mesh(m or pick(['leaf', 'forest', 'fern']), [p, mid-v, mid+Z*(width*.45), mid+v, q],
         [(0, 1, 2), (0, 2, 3), (1, 4, 2), (2, 4, 3)])


def brush(x, y, z, width, n=28):
    for _ in range(n):
        a, d = u(0, tau), u(.19, .94)*width
        frond((x, y, z), (x+d*cos(a), y+d*sin(a), z+u(.12, 1.22)*width), width*u(.05, .135))


def vine(x, y, z, drop, leaves=True):
    drift = u(-.26, .26)
    pts = [(x+drift*j/12+.044*sin(8*j+z), y+.042*cos(j), z-drop*j/12) for j in range(13)]
    tube('root', pts, [u(.012, .025)*(1-j/14) for j in range(13)], 5)
    if leaves:
        for j in range(2, 13):
            a, b, c = pts[j]
            frond(pts[j], (a+u(.09, .25)*(-1)**j, b+u(-.24, .24), c-u(.16, .31)), u(.042, .104))


def balete(x, y, side, height=6.6):
    # Strangler roots wrap the trunk, then flare into buttresses at the curb.
    k = height/6.6
    for i in range(17):
        a = tau*i/17
        pts = []
        for j in range(16):
            b = a+sin(j*.71+a)*.58
            r = (.47+.65*max(0, 1-j/4)**2+.24*cos(j*.32))*k
            pts.append((x+r*cos(b)+side*.19*sin(j*.51), y+r*sin(b), j*height/15))
        tube(pick(['root', 'bark', 'bark']), pts, [k*max(.063, .34-j*.019) for j in range(16)], 7)
    tube('bark', [(x, y, 0), (x, y, .75*height), (x, y, height*1.11)], [.72, .39, .24], 9)
    for i in range(7):
        length = u(3.6, 7.6)
        b = (i-3)*.76
        step, ridge = u(.36, .69), u(-.52, .57)
        pts = []
        for j in range(11):
            t = j/10
            h = height*(.56+.36*t**step+.13*t*t + .045*sin(j*step+i)) + i*.16 + ridge
            pts.append((x+side*(t*length+.23*sin(j)), y+b*2*t+.31*sin(j*.79), h))
        tube('bark', pts, [.48*(1.08-j/11)*k for j in range(11)], 7)
        for p in pts[2::2]:
            for _ in range(6):
                brush(p[0]+u(-.4, .4), p[1]+u(-.4, .4), p[2]+u(-.1, .4), u(.69, 1.6), 12)
            for _ in range(3):
                vine(*p, min(p[2]-2.75, u(.38, 2.9)), rng.random() < .28)
    for _ in range(12):
        brush(x+u(-1, 1), y+u(-1, 1), .14, u(.29, .87))


def near_vines():
    for i in range(24):
        x = pick([-1, 1])*u(.63, 1.47)
        vine(x, 3.25+u(-.23, .23), 5.83, u(1.15, 2.32), i%4 == 0)


def tunnel():
    avenue()
    city(39)
    for side in (-1, 1):
        box('stone', side*5.98, 22, 1.34, .3, 44, 2.68)
        for i in range(6, 42, 4):
            box('plaster', side*5.89, i, 1.48, .5, .5, 2.96)
        for i in range(4, 41):
            brush(side*u(4.5, 5.8), i, .14, u(.46, 1.28))
        for y in (9.4, 19, 32):
            balete(side*5.32, y+u(-1, 1.5), -side, u(6.1, 7.8))
    wires(4.7, 4, 4.7, 38, 5)
    for i, y in enumerate((10.8, 18, 25, 32)):
        s = (-1)**i
        lamp(4.14*s, y, 4.96, -s, i%2 == 1)
    for i in range(-5, 6):
        box('lane', i*.61, 9.8, .005, .32, .73, .009)
    for i in range(3):
        for j in range(4-i):
            x = -4.34
            y = 11+j*.48+i*.12
            box('stone', x, y, .27+i*.23, .31, .46, .224)
            for dy in (-.105, .105):
                box('ink', x, y+dy, .379+i*.23, .17, .145, .011)
    for y in (11.4, 13.1):
        box('ink', -3.59, y, .044, .375, .375, .088)
        pole('traffic', -3.59, y, .088, .68, [.169, .033])
        pole('letter', -3.59, y, .34, .421, [.115, .097])
    near_vines()
    light((0, 21, 3), (.14, .68, .85), 715, 1.6)
    light((0, 3, 7.3), CYAN, 1740, 5, (0, 10, 3), True)
    camera((-.24, 0, 1.57), (.33, 19, 3.39), 23)


def render(name):
    for m, (points, faces) in BATCHES.items():
        data = bpy.data.meshes.new(m)
        data.from_pydata(points, [], faces)
        data.materials.append(MATS[m])
        if m in ('bark', 'root', 'leaf', 'forest', 'fern'):
            data.polygons.foreach_set('use_smooth', [True]*len(data.polygons))
        data.update()
        ob = bpy.data.objects.new(m, data)
        SC.collection.objects.link(ob)
        if m in ('tin', 'plaster', 'stone', 'bronze'):
            bevel = ob.modifiers.new('edge', 'BEVEL')
            bevel.width, bevel.segments = .013, 1
    SC.render.filepath = str(OUT / (name+'.jpg'))
    bpy.ops.render.render(write_still=True)
    print('Plate ready:', name, flush=True)


def gutter():
    box('stone', 0, 9.4, .073, 26, 4.9, .146)
    for j in range(-9, 10):
        box('stone', j*.89, 6.91, .072, .876, .21, .177)
        for i in range(3):
            brush(j*.89+u(-.4, .4), u(6.67, 6.77), 0, u(.04, .18), 8)
    for i in range(21):
        box('ink', -2.3+i*.043, 6.51, .006, .02, .32, .008)
    for x in (-3.47, -2.62, 2.9, 3.8):
        box('lane', x, 6.907, .071, .439, .221, .134)


def mansion():
    gutter()
    for s in (-1, 1):
        px = s*2.12
        box('stone', s*6.14, 8, 1.33, 8, .58, 2.66)
        box('plaster', s*6.14, 8, 2.69, 8, .7, .14)
        for j in range(6):
            for i in range(6):
                box(pick(['stone', 'stone', 'plaster']), s*(2.58+.64*i+.22*(j%2)), 7.666, .41+.398*j, .626, .16, .384)
        for k in range(46):
            x = s*u(2.4, 5.7)
            box('glass', x, 8, 2.82, .041, .081, .23, (u(-.5, .5), u(-.8, .7), 0))
        box('plaster', px, 7.87, 1.72, .58, .87, 3.44)
        for z in (.21, .63, 2.89, 3.19, 3.39):
            box('stone', px, 7.87, z, .78, 1.04, .144)
        for i in range(4):
            box('stone', px, 7.87, 3.54+i*.1, .66-.12*i, .77-.12*i, .096)
        box('iron', px, 7.26, 2.25, .23, .29, .24)
        pole('orange', px, 7.124, 2.29, 2.6, [.105, .147])
        pole('iron', px, 7.124, 2.6, 2.79, [.213, .016])
        for i in range(6):
            a = i*tau/6
            tube('iron', [(px+r*cos(a), 7.124+r*sin(a), z) for r, z in ((.106, 2.28), (.154, 2.6))], .012)
        light((px, 6.887, 2.51), AMBER, 93, .31)
        for i in range(32):
            x, z = s*u(2.45, 5.6), u(2.54, 3.16)
            brush(x, 7.63, z, u(.18, .51), 11)
            vine(x, 7.44, z, u(.29, 1.85))
            for _ in range(12):
                box('bloom', x+u(-.16, .16), 7.49+u(-.13, .01), z+u(-.11, .16),
                    .083, .06, .058, (u(0, 3), u(0, 3), u(0, 3)))
        for i in range(36):
            brush(s*u(2.4, 4.9), 7.38, .15, u(.12, .79))
        for z in (.34, 1.04, 1.19, 2.05):
            box('iron', s*.928, 7.84, z, 1.85, .077, .065)
        for i in range(12):
            x = s*(i*.154+.049)
            h = 2.54+.52*(1-abs(x)/1.87)**2
            pole('iron', x, 7.84, .29, h, .029)
            pole('bronze', x, 7.84, h-.039, h+.041, [.028, .073])
            pole('iron', x, 7.84, h+.039, h+.238, [.073, .003])
            for z in (.46, .72, .96, 2.167):
                pole('bronze', x, 7.84, z, z+.082, [.052, .025])
            for z in (.644, 1.48, h-.262):
                tube('iron', [(x+s*(.077-.066*cos(tau*j/14)), 7.84, z+.19*sin(tau*j/14))
                              for j in range(15)], .014)
        tube('iron', [(s*i*.154, 7.84, 2.50+.52*(1-i/12)**2) for i in range(13)], .043)
    box('bronze', -2.12, 7.365, 1.29, .49, .19, .38)
    box('ink', -2.12, 7.251, 1.33, .317, .07, .046)
    text('42', -2.12, 7.26, 1.18, .106)
    for i in range(9):
        box('stone', 0, 8.33+.62*i, .148, 2.42, .586, .022)
    # Ancestral home with a double-height colonnade and capiz glazing.
    box('stone', 0, 15, 3.52, 10, 3.3, 7.04)
    for z in (3.14, 6.86):
        box('iron', 0, 12.8, z, 10.3, 2.7, .31)
        box('stone', 0, 12.78, z-.17, 10.04, 2.6, .15)
    for s in (-1, 1):
        box('bark', s*2.6, 12.88, 7.86, 5.76, 3.95, .29, (0, s*.318, 0))
        for x in (.98, 2.94, 4.71):
            pole('plaster', x*s, 11.88, 0, 6.8, .181)
            for z in (.29, .62, 2.79, 3.54, 6.45):
                pole('stone', x*s, 11.88, z, z+.16, .242)
        for x in (.91, 2.73, 4.28):
            for z in (1.83, 4.86):
                box('bark', s*x, 13.18, z, 1.6, .26, 2.13)
                box('window' if z > 4 and x < 2 else 'glass', s*x, 13.023, z, 1.37, .06, 1.85)
                for j in range(-3, 4):
                    box('iron', s*x+j*.17, 12.976, z, .036, .046, 1.86)
                    box('iron', s*x, 12.976, z+.236*j, 1.36, .046, .036)
        for j in range(15):
            pole('iron', s*(j+.5)*.32, 11.8, 3.08, 4.18, .043)
        box('bark', 0, 11.78, 4.136, 9.9, .14, .15)
    light((0, 10.4, 3.49), CYAN, 795, 1.19)
    balete(-5.22, 8.96, 1, 8.1)
    wires(-7, 6.8, 7, 6.8, 6.75, 6)


def shed():
    gutter()
    box('stone', -.92, 8.96, 1.54, 4.54, .23, 3.08)
    box('jade', -.92, 8.74, .73, 4.54, .21, 1.18)
    for x in (-3.14, 1.27):
        box('jade', x, 7.23, 1.57, .149, .16, 2.93)
        for dz in (-.22, .22):
            box('paint', x, 7.23, .72+dz, .151, .166, .149)
        box('iron', x, 8.09, 3, .136, 2.23, .134)
    box('teal', -.92, 8.16, 3.11, 5.1, 2.55, .09, (-.091, 0, 0))
    for i in range(64):
        box('tin', -3.44+i*.08, 8.16, 3.157, .047, 2.54, .031, (-.091, 0, 0))
    box('jade', -.92, 6.893, 3.083, 5.09, .111, .417)
    box('paint', -.92, 6.893, 2.881, 5.09, .136, .044)
    text('NEW MANILA', -.92, 6.825, 3.083, .277)
    for x in (-2.34, -.48):
        box('stone', x, 8.22, .393, .31, .58, .57)
    box('plaster', -1.43, 8.22, .69, 3.01, .657, .2)
    for i in range(3):
        box('plaster', -1.43, 8.62, .94+i*.158, 3.01, .09, .143)
    box('paint', -2.21, 8.791, 2.06, .903, .096, .72)
    box('red', -2.21, 8.723, 2.275, .892, .07, .171)
    text('BABALA', -2.21, 8.68, 2.28, .132)
    text('BAWAL', -2.21, 8.71, 2.07, .146, 'ink')
    text('PUMARADA', -2.21, 8.706, 1.898, .131, 'ink')
    for i in range(3):
        x, z = -.53+.42*i, 1.89+u(-.19, .27)
        box('lane', x, 8.761, z, .34, .071, .51)
        for j in range(6):
            box(pick(['red', 'teal', 'iron']), x, 8.714, z+.144-.063*j, u(.14, .28), .05, .028)
    box('neon', -1.52, 7.68, 2.943, 1.97, .135, .06)
    light((-1.48, 7.6, 2.77), (.38, .66, 1), 113, .89, (-1.38, 8.68, .51), True)
    pole('teal', .69, 7.83, .146, .94, [.217, .296])
    pole('ink', .69, 7.83, .942, 1.05, .317)
    pole('red', -3.64, 7.27, .16, .91, .133)
    pole('red', -3.64, 7.27, .91, 1.07, [.176, .078])
    tube('red', [(-3.88, 7.27, .74), (-3.4, 7.27, .74)], .083)
    for x in (-2.82, -2.33, 2.98):
        pole('stone', x, 7, .12, .76, .087)
        pole('yellow', x, 7, .55, .674, .091)
    lamp(2.69, 7.74, 4.75, -1)
    balete(3.66, 8.46, -1, 7)
    for i in range(9):
        brush(3.3+u(-.74, .97), 7.5, .17, .69)
    wires(-8, 8.32, 11, 8.32, 5.3)
    for s in (-1, 1):
        box('stone', 2+s*2.08, 15, 2.6, 2.53, 9, 5.2)
        box('iron', 2+s*2.08, 15, 5.27, 2.98, 9.3, .22)
    box('orange', 1.974, 15, 2.68, .48, .23, .17)
    light((2.1, 13, 2.6), AMBER, 261, .39)


def across(kind):
    asphalt()
    city()
    if kind == mansion:
        camera((2.1, 0, 1.49), (-.27, 7.92, 2.23), 24)
    else:
        camera((-1.57, 0, 1.38), (.3, 7.8, 2.45), 23.7)
    kind()
    near_vines()
    light((1, 3, 6.22), CYAN, 970, 4.27, (0, 8, 2.4), True)


def storefront(x, y, sign, color='red', bakery=False):
    box('plaster', x, y+2, 3.09, 5.7, 4, 6.18)
    box('iron', x, y+1.7, 6.2, 6.07, 4.8, .26)
    for dx in (-1.6, 0, 1.6):
        box('bark', x+dx, y-.074, 4.76, 1.29, .24, 1.63)
        box('window' if dx == -1.6 else 'glass', x+dx, y-.186, 4.76, 1.13, .058, 1.46)
        for i in range(-2, 3):
            box('iron', x+dx+.21*i, y-.23, 4.76, .026, .08, 1.5)
        for z in (4.52, 4.98):
            box('iron', x+dx, y-.23, z, 1.17, .08, .026)
    box('iron', x, y-.25, 3.73, 5.9, .78, .19)
    box(color, x, y-.184, 3.27, 5.63, .47, .86)
    offset = {'BOTIKA': 1.24, 'PANADERYA': -.59, 'ALING TESS': -.95}.get(sign, 0)
    text(sign, x+offset, y-.436, 3.27, .404)
    for j in range(24):
        box('paint' if j%2 else color, x+(j-11.5)*.243, y-.74, 2.53, .242, 1.47, .108, (.266, 0, 0))
        box('paint' if j%2 else color, x+(j-11.5)*.243, y-1.432, 2.29, .241, .049, .18)
    for s in (-1, 1):
        pole('iron', x+s*2.63, y-1.29, 0, 2.37, .04)
        box('stone', x+s*2.52, y-.11, 1.23, .32, .24, 2.46)
    if bakery:
        box('window', x, y-.074, 1.24, 4.74, .23, 2.48)
        for j in range(-3, 4):
            box('bark', x+j*.655, y-.25, 1.23, .047, .11, 2.46)
        for j in range(4):
            box('bronze', x, y-.27, .25+j*.452, 4.76, .39, .058)
            for i in range(-8, 9):
                box('yellow', x+i*.243, y-.364, .37+j*.452, .207, .169, .151)
    else:
        box('iron', x, y-.15, 1.41, 4.81, .28, 2.82)
        for i in range(31):
            box('tin', x, y-.29, .214+i*.077, 4.73, .077, .05)
        box('red', x-1.7, y-.37, 1.44, .85, .054, .483)
        text('SARADO', x-1.7, y-.41, 1.44, .142)
    box('orange', x, y-.86, 2.308, .64, .17, .05)
    light((x, y-.94, 2.21), AMBER, 134, .33)
    for i in range(3):
        for j in range(i+1):
            cx, cz = x+1.84-i*.54, .297+j*.317
            box(color, cx, y-.733, cz, .49, .437, .3)
            for k in range(6):
                box('ink', cx-.193+k*.078, y-.957, cz, .046, .023, .181)


def motorcycle(x, y, trike=False):
    # Parked bike facing the camera, front fork and separate sidecar wheel.
    for yy in (y-.65, y+.65):
        for r, w, m in ((.282, .048, 'ink'), (.228, .021, 'tin')):
            tube(m, [(x, yy+r*cos(j*pi/12), .457+r*sin(j*pi/12)) for j in range(25)], w)
        for j in range(10):
            a = j*tau/10
            tube('tin', [(x, yy, .457), (x, yy+.217*cos(a), .457+.217*sin(a))], .009)
    for s in (-1, 1):
        tube('tin', [(x+.09*s, y-.65, .457), (x+.09*s, y-.35, 1.295), (x+.32*s, y-.35, 1.295)], .026)
        tube('ink', [(x+.26*s, y-.35, 1.3), (x+.39*s, y-.35, 1.55)], .017)
        box('tin', x+.39*s, y-.35, 1.55, .141, .08, .088)
    box('iron', x, y, .681, .34, .67, .31)
    box('red', x, y, .928, .36, .51, .33)
    box('ink', x, y+.451, .979, .31, .711, .106)
    tube('tin', [(x, y-.58, 1.167), (x, y-.33, 1.167)], .157, 12)
    tube('paint', [(x, y-.6, 1.167), (x, y-.58, 1.167)], .13, 12)
    if trike:
        box('teal', x+.82, y, .738, .918, 1.56, .66)
        box('tin', x+.82, y-.87, .52, .98, .123, .086)
        box('yellow', x+.82, y-.799, .766, .475, .054, .19)
        text('022', x+.82, y-.844, .767, .156, 'ink')
        tube('ink', [(x+1.23, y+.19, .423), (x+1.39, y+.19, .423)], .276, 16)
        for q in (-.32, .32, 1.29):
            for r in (-.68, .73):
                pole('tin', x+q, y+r, 1, 1.91, .029)
        box('glass', x+.805, y-.64, 1.412, .87, .078, .793, (-.13, 0, 0))
        box('teal', x+.5, y, 1.887, 1.82, 1.72, .141)
        box('iron', x+.5, y-.838, 1.79, 1.87, .159, .149)
    else:
        box('jade', x, y+.577, 1.301, .587, .523, .54)
        box('paint', x, y+.577, 1.52, .616, .542, .071)


def marker(x, y, z, title, subtitle):
    pole('tin', x, y, 0, z+.54, .053)
    x += .49
    box('letter', x, y-.079, z, 2.05, .09, .692)
    box('street', x, y-.128, z, 2, .05, .629)
    text(title, x, y-.167, z+.077, .231)
    text(subtitle, x, y-.167, z-.149, .114)


def entry():
    avenue()
    clouds()
    city(34, True)
    storefront(6.61, 14.5, 'ALING TESS')
    motorcycle(3.94, 12.33, True)
    marker(-3.93, 8.7, 3.69, 'BALETE DRIVE', 'NEW MANILA   /   Q.C.')
    utility(-4.61, 10)
    utility(5.31, 18.35)
    wires(-5, -1, -4.61, 10, 7.49)
    wires(-4.61, 10, 5.31, 18.35, 6.8)
    wires(-4.61, 10, -4.8, 31, 7.14)
    wires(5.31, 18.35, 5.68, 2, 6.57)
    lamp(4.12, 11.32, 5.41, -1)
    lamp(-4.22, 20, 5.77, 1, True)
    lamp(4.21, 26, 5.08, -1)
    for y in range(8, 32):
        brush(-4.97, y, .14, u(.48, 1.14))
    box('stone', -6.12, 20, 1.29, .66, 32, 2.57)
    balete(-5.16, 13.21, 1, 8.53)
    balete(5.26, 23.16, -1, 7.4)
    near_vines()
    light((-3.22, 7.55, 4.45), CYAN, 388, .39)
    light((1.44, 5.81, 7.64), CYAN, 1349, 4, (0, 12, 1), True)
    camera((-3.18, .04, 1.64), (.43, 15, 3.7), 21.8)


def exit_street():
    avenue()
    clouds()
    city(33, True)
    storefront(-6.83, 14.16, 'BOTIKA', 'jade')
    storefront(6.79, 15.48, 'PANADERYA')
    # An elevated walkway beyond the crossing.
    box('stone', 0, 23, 5.86, 29, 3.2, .72)
    for s in (-1, 1):
        box('stone', s*5.43, 22.74, 2.71, 1.05, 1.24, 5.58)
        for z in (6.54, 7.14, 7.46):
            box('tin', 0, 21.5, z, 22, .129, .087)
        for i in range(44):
            pole('iron', s*i*.28, 21.49, 6.2, 7.45, .029)
        utility(s*4.45, 11.36)
        wires(s*4.44, 2, s*4.45, 28, 7.5)
        lamp(s*4.14, 17.65, 5.32, -s, s < 0)
        for y in range(5, 12):
            box('iron', s*3.92, y, .427, .079, .122, .854)
            box('tin', s*3.84, y, .638, .142, 1.037, .316)
            box('yellow', s*3.744, y-.27, .642, .079, .154, .212)
    wires(-4.45, 11.36, 4.45, 11.36, 7.63)
    for i in range(-5, 6):
        box('lane', i*.652, 10.83, .004, .427, 2.73, .008)
    box('lane', 0, 8.49, .004, 7.5, .205, .008)
    tube('iron', [(3.79, 11, .01), (3.79, 11, 5.43), (-1.68, 11, 5.43)], .082)
    for x in (-1.37, 2.16):
        box('ink', x, 11, 4.75, .624, .38, 1.55)
        for i in range(3):
            z = 5.21-i*.483
            tube('orange' if i == 1 else 'glass', [(x, 10.65, z), (x, 10.88, z)], .184, 16)
        light((x, 10.51, 4.73), AMBER, 233, .24)
    box('street', .397, 10.829, 4.95, 2.55, .126, .553)
    text('N. DOMINGO ST.', .397, 10.741, 4.95, .232)
    # Jeepney pulling away under the overpass.
    box('tin', 1.69, 21, 1.024, 2.11, 5.77, 1.46)
    box('yellow', 1.69, 21, 2.132, 2.21, 5.9, .213)
    box('ink', 1.69, 18.1, 1.29, .785, .17, 1.48)
    box('iron', 1.69, 17.84, .347, 2.11, .48, .183)
    for x in (1.24, 2.14):
        pole('tin', x, 17.86, .54, 2.08, .031)
    box('yellow', 1.69, 17.59, .34, .48, .04, .169)
    text('CUBAO', 1.69, 18.007, 2.13, .159, 'iron')
    for x in (1, 2.38):
        box('glass', x, 18.08, 1.654, .44, .203, .716)
        box('tail', x, 18, .811, .243, .174, .096)
        box('ink', x, 18.64, .331, .33, .517, .659)
        light((x, 17.56, .711), (1, .023, .007), 62, .32)
    for y in (26, 36, 44):
        lamp(-3.95, y, 4.79, 1, y == 26)
    light((-3, 8.6, 3.27), CYAN, 842, .29)
    light((3.26, 13.56, 2.95), (1, .091, .037), 610, .38)
    camera((1.68, 0, .88), (-.88, 16, 2.36), 22.73)


def station():
    asphalt()
    city(28)
    storefront(3.88, 15.71, 'PANADERYA', 'red', True)
    motorcycle(3.28, 11)
    box('paint', -3.08, 10, 4.72, 10.76, 6.9, .51)
    box('red', -3.08, 10, 5.038, 10.88, 7.03, .293)
    box('orange', -3.08, 10, 4.84, 10.89, 7.04, .052)
    box('red', -3.08, 10, 4.49, 10.85, 7.02, .113)
    for x in (-3.68, .376):
        box('paint', x, 9.61, 2.21, .546, .733, 4.48)
        box('red', x, 9.61, 1.04, .57, .754, 1.81)
        box('stone', x, 9, .11, 2.178, 4.241, .23)
        box('red', x, 8, .683, 1.026, .697, .935)
        box('paint', x, 8, 1.535, 1.067, .796, .81)
        box('ink', x, 7.586, 1.643, .768, .056, .318)
        for k, color in enumerate(('yellow', 'red', 'jade')):
            box(color, x-.234+.221*k, 7.587, 1.315, .173, .046, .129)
        box('iron', x, 7.629, .628, .74, .109, .356)
        for i in range(5):
            box('tin', x, 7.56, .511+.054*i, .674, .033, .021)
        text('0.00', x, 7.545, 1.639, .153, 'neon')
        for s in (-1, 1):
            tube('ink', [(x+s*r, 7.79, z) for r, z in ((.47, 1.82), (.69, 1.48), (.77, .53), (.65, .47), (.53, 1.26))], .027)
            box('jade', x+s*.541, 7.75, 1.37, .131, .156, .372)
            pole('red', x+s*.87, 7.14, .23, 1.07, .071)
            pole('paint', x+s*.87, 7.14, .77, .98, .076)
        box('neon', x, 7.321, 4.44, 1.46, .351, .059)
        light((x, 7.319, 4.239), (.68, .87, 1), 233, .66, (x, 7.78, .5), True)
    pole('iron', 1.78, 8.19, 0, .949, .27)
    pole('tin', 1.78, 8.19, .938, 1.03, .284)
    wires(4.68, 1, 4.68, 13, 7.42)
    wires(4.68, 13, 4.68, 32, 7.42)
    utility(4.68, 13)
    wires(-6, 8, 4.68, 13, 7.63, 4)
    clouds()
    world = SC.world
    world.use_nodes = True
    tree = world.node_tree
    sky = tree.nodes.new('ShaderNodeTexSky')
    sky.sky_type = 'NISHITA'
    sky.sun_elevation = radians(3.15)
    sky.sun_rotation = radians(335)
    sky.dust_density = 3.26
    tree.links.new(sky.outputs[0], tree.nodes['Background'].inputs[0])
    tree.nodes['Background'].inputs[1].default_value = .17
    light((4.71, 15, 5.75), (1, .39, .14), 1824, .65)
    light((-2, 4, 7), (.81, .74, 1), 1212, 4.35, (1, 9, 1), True)
    camera((3.12, 0, 1.54), (.24, 10.61, 2.8), 21.21)


if __name__ == '__main__':
    plates = {'bg_balete_tunnel': tunnel, 'bg_mansion_gate': lambda: across(mansion), 'bg_waiting_shed': lambda: across(shed),
              'bg_balete_entry': entry, 'bg_n_domingo_exit': exit_street, 'bg_dawn_gas_station': station}
    for name in (os.environ.get('BG_ONLY') or ','.join(plates)).split(','):
        setup(name)
        plates[name]()
        render(name)
