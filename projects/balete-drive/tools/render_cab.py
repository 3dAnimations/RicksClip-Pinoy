"""UL-001 cab set. Transparent windows allow street plates and moving reflections.
bash tools/blender.sh -b --factory-startup -P Skill/ricks-clip/projects/balete-drive/tools/render_cab.py
Set BG_PCT=100 BG_SAMPLES=32 for delivery.
"""
import math
import os
from pathlib import Path
import bpy
from mathutils import Vector

OUT = Path(os.environ.get('BG_OUT', Path(__file__).resolve().parents[1] / 'web/bg'))
OUT.mkdir(parents=True, exist_ok=True)


def pos(x, y, z):
    return ((x-270)/100, (480-y)/100, z/100)


def material(name, rgb, rough=.5, metal=0, glow=0, grain=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    bs = tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*rgb, 1)
    bs.inputs['Metallic'].default_value = metal
    bs.inputs['Roughness'].default_value = rough
    if glow:
        bs.inputs['Emission Color'].default_value = (*rgb, 1)
        bs.inputs['Emission Strength'].default_value = glow
    if grain:
        tex = tree.nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value = 180
        tex.inputs['Detail'].default_value = 2
        bump = tree.nodes.new('ShaderNodeBump')
        bump.inputs['Distance'].default_value = .006
        bump.inputs['Strength'].default_value = .58
        tree.links.new(tex.outputs[0], bump.inputs['Height'])
        tree.links.new(bump.outputs[0], bs.inputs['Normal'])
    return m


def finish(obj, mat, radius, rot):
    obj.data.materials.append(mat)
    obj.rotation_euler = tuple(math.radians(v) for v in rot)
    if radius:
        b = obj.modifiers.new('Rounded edges', 'BEVEL')
        b.width = radius/100
        b.segments = 5
        b.harden_normals = True
        obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    return obj


def box(x, y, z, w, h, d, mat, radius=2, angle=0, tilt=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos(x, y, z))
    obj = bpy.context.object
    for v in obj.data.vertices:
        v.co.x *= w/100
        v.co.y *= h/100
        v.co.z *= d/100
    return finish(obj, mat, min(w/2, h/2, d/2, radius), (tilt, 0, -angle))


def disc(x, y, z, r, d, mat, bevel=.6):
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=r/100, depth=d/100, location=pos(x,y,z))
    return finish(bpy.context.object, mat, bevel, (0,0,0))


def cord(points, diameter, mat):
    data = bpy.data.curves.new('Piping', 'CURVE')
    data.dimensions = '3D'
    data.bevel_depth = diameter/200
    data.bevel_resolution = 2
    spline = data.splines.new('BEZIER')
    spline.bezier_points.add(len(points)-1)
    for pt, p in zip(spline.bezier_points,points):
        pt.co = pos(*p)
        pt.handle_left_type = pt.handle_right_type = 'AUTO'
    obj = bpy.data.objects.new('Seam',data)
    sc.collection.objects.link(obj)
    obj.data.materials.append(mat)


def light(x, y, z, aim, col, power, size):
    data = bpy.data.lights.new('Pool', 'AREA')
    data.energy, data.color, data.shape, data.size = power, col, 'DISK', size/100
    ob = bpy.data.objects.new('Pool',data)
    sc.collection.objects.link(ob)
    ob.location = pos(x,y,z)
    ob.rotation_euler=(Vector(pos(*aim))-ob.location).to_track_quat('-Z','Y').to_euler()


def badge(x,y,z,w,h):
    box(x,y,z,w,h,4,coal,1.5)
    box(x,y,z+2,w*.92,h*.84,2,pearl,1)
    disc(x-w*.32,y,z+4,h*.34,1,red)
    disc(x-w*.32,y,z+5,h*.255,1,pearl)
    box(x-w*.32,y,z+6,h*.63,h*.08,1,red,.1,45)
    for i,width in enumerate([.49,.36,.43]):
        box(x-w*.12+w*width/2,y+(i-1)*h*.19,z+4,w*width,h*.075,1,coal,.15)


def vent(x,y,z,w,h):
    box(x,y,z,w+10,h+10,22,steel,8)
    box(x,y,z+7,w+7,h+7,14,plastic,6)
    box(x,y,z+13,w,h,7,black,3)
    for i in range(6):
        box(x,y+h*(i-2.5)/6,z+18,w-5,3,10,coal,1,0,19)
    box(x+2,y,z+23,19,9,8,steel,2)
    box(x+2,y+1,z+27,17,4,3,plastic)


def dial(x,y,z,r,a):
    disc(x,y,z,r+7,19,coal)
    disc(x,y,z+12,r+3,7,steel)
    disc(x,y,z+17,r,8,black)
    for i in range(24):
        angle = 145+i*11
        ax = math.radians(angle)
        box(x+r*.83*math.cos(ax),y+r*.83*math.sin(ax),z+22,
            r*(.18 if i%3==0 else .105),1.6,1,ruby if i>19 else lcd,.2,angle)
    box(x+r*.31*math.cos(math.radians(a)), y+r*.31*math.sin(math.radians(a)),z+26,
        r*.92,2.1,1.8,ruby,.6,a)
    disc(x,y,z+29,r*.12,5,plastic)
    disc(x,y,z+32,r*.07,3,steel)


def roof():
    box(270,24,8,740,213,78,liner,38)
    for x in (55,480):
        box(x,50,48,272,123,38,plastic,14)
        box(x,50,62,259,111,22,liner,9)
        box(x,100,75,39,9,7,coal)
    box(270,68,70,104,63,22,coal,10)
    box(270,64,83,76,27,8,lamp,4)
    for x in (247,270,293):
        box(x,90,85,15,6,8,plastic)


def windshield():
    roof()
    for x,angle in [(1,8),(539,-8)]:
        box(x,346,-7,41,551,71,coal,14,angle)
        box(x,346,20,28,551,42,liner,12,angle)
    box(270,806,10,730,499,164,plastic,55,0,-6)
    box(270,811,93,730,331,65,coal,29)
    for x in (109,285,463):
        for y in (574,579,584):
            box(x,y,78,134,3.2,7,black,1)
    box(226,694,103,339,188,115,coal,57)
    box(226,695,146,302,156,74,black,36)
    dial(156,699,188,58,214)
    dial(291,698,188,62,233)
    box(222,742,212,49,14,6,lcd)
    vent(470,682,120,91,72)
    badge(455,618,105,91,31)
    box(476,812,135,109,129,41,plastic,12)
    for i in range(6):
        box(477,768+16*i,162,83,11,12,coal)
        box(468,766+16*i,169,32,2,2,lcd)
    for x in (441,510):
        disc(x,873,175,21,15,steel)
        disc(x,873,184,17,8,coal)
    box(270,975,150,660,172,98,coal,22)


def passenger():
    box(270,-17,-40,840,294,125,liner,38,5)
    box(511,254,0,95,562,80,coal,17,-6)
    box(516,264,40,58,573,40,liner,18,-6)
    box(30,253,-37,37,528,91,plastic,12,-19)
    box(335,704,2,680,633,104,plastic,32,-6)
    box(313,424,60,622,19,17,coal,7,-6)
    box(330,619,49,592,222,80,vinyl,35,-6)
    # Recessed pull with brushed-metal latch.
    box(438,523,90,166,80,37,steel,16,-6)
    box(438,523,107,160,74,27,black,13,-6)
    box(474,519,126,42,38,19,coal,6,-6)
    box(422,521,128,105,16,18,chrome,7,-8)
    box(490,519,138,8,19,3,red)
    disc(436,399,98,13,10,coal)
    disc(436,399,105,8,6,black)
    box(419,716,88,323,104,91,plastic,27,-8)
    box(433,701,134,86,36,16,coal,6,-8)
    box(446,696,144,33,18,9,steel,4,-8)
    for i in range(11):
        box(441,787+i*8,91,155-i*2,3,6,black,1,-8)
    # Meter mounting arm, rubber feet, case and smoked screen.
    box(101,759,107,415,592,132,plastic,56,8)
    box(194,467,168,76,193,58,black,16)
    disc(191,430,200,26,26,steel)
    box(182,455,211,302,163,78,black,20)
    box(182,456,249,294,151,17,coal,8)
    box(182,441,260,266,84,12,black,5)
    box(182,440,266,251,67,6,glass,3)
    for i in range(5):
        box(86+i*48,502,264,37,19,16,ruby if i==0 else plastic,4)
        if i:
            box(86+i*48,501,273,15,3,2,pearl,.5)
    for x in (47,318):
        for y in (388,520):
            disc(x,y,262,3.2,3,steel)
            box(x,y,264,4,1,2,black,.2,34)
    vent(181,618,179,195,91)
    box(151,773,173,285,119,61,black,17)
    for x in (72,172,270):
        disc(x,764,209,38,31,steel)
        disc(x,764,226,35,20,coal)
        disc(x,764,237,26,6,plastic)
        box(x,744,241,3,12,3,lcd,.9)
    box(172,901,163,306,119,82,black,12)
    for x,y in [(74,872),(114,886),(242,903),(90,896),(215,881)]:
        disc(x,y,211,16,4,chrome)
        disc(x,y,214,13,3,steel)


def rear():
    roof()
    for x,angle in [(3,12),(537,-12)]:
        box(x,352,-25,90,596,101,liner,18,angle)
        box(x,357,18,47,586,52,plastic,14,angle)
    box(270,577,-51,634,122,100,coal,19)
    box(270,765,32,640,464,172,vinyl,72)
    for x in (84,456):
        for offset in (-37,37):
            box(x+offset,546,35,8,118,13,chrome,3)
        box(x,484,96,175,151,109,vinyl,43)
        box(x,484,144,132,119,37,vinyl,18)
        cord([(x-68,524,149),(x-64,429,149),(x,421,150),(x+64,429,149),(x+68,524,149)],1.5,stitch)
    for x in (84,270,456):
        box(x,709,130,182,304,74,vinyl,36)
        box(x,713,160,141,257,41,liner,20)
        for k in range(-2,3):
            box(x+22*k,706,178,19,228,19,liner,9)
        for edge in (-71,71):
            cord([(x+edge,601,174),(x+edge,705,179),(x+edge,815,177)],1.3,stitch)
        box(x,910,173,194,159,120,vinyl,47)
    for x,s in ((72,-1),(468,1)):
        box(x,703,206,24,343,11,coal,4,24*s)
        box(x-s*41,797,220,33,51,17,steel,5,24*s)
        box(x-s*39,801,228,22,19,7,black,2,24*s)
        box(x-s*90,864,224,36,86,50,black,11,10*s)
        box(x-s*90,834,248,23,15,8,red,2,10*s)


for name, model in [('fpv_windshield',windshield),('meter_door',passenger),('rearview',rear),('dawn',rear)]:
    if os.getenv('CAB_ONLY') and os.getenv('CAB_ONLY') != name:
        continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.engine='BLENDER_EEVEE'
    sc.render.resolution_x,sc.render.resolution_y=1080,1920
    sc.render.resolution_percentage=int(os.environ.get('BG_PCT','65'))
    sc.render.film_transparent=True
    sc.render.image_settings.file_format='PNG'
    sc.render.image_settings.color_mode='RGBA'
    sc.eevee.taa_render_samples=int(os.environ.get('BG_SAMPLES','24'))
    sc.eevee.use_gtao=True
    sc.eevee.gtao_distance=.6
    sc.view_settings.view_transform='AgX'
    sc.world=bpy.data.worlds.new('Street bounce')
    sc.world.color=(.035,.06,.092)
    bpy.ops.object.camera_add(location=(0,0,17))
    sc.camera=bpy.context.object
    sc.camera.data.type='ORTHO'
    sc.camera.data.ortho_scale=9.6
    coal=material('Carbon',(.012,.018,.027),.44,.12,grain=True)
    black=material('Matte',(.004,.007,.012),.68)
    vinyl=material('Navy leather',(.036,.047,.066),.39,.1,grain=True)
    stitch=material('Piping',(.24,.29,.32))
    liner=material('Woven trim',(.075,.095,.118),.79,grain=True)
    plastic=material('ABS',(.045,.066,.09),.36,.25,grain=True)
    steel=material('Gunmetal',(.17,.19,.21),.27,.61)
    chrome=material('Chrome',(.44,.53,.56),.21,.75)
    pearl=material('Enamel',(.81,.77,.66))
    red=material('Safety',(.61,.038,.017))
    glass=material('Smoked glass',(.046,.004,.002),.57,.15)
    lcd=material('Electroluminescent',(.043,.68,.84),glow=3)
    ruby=material('LED',(.94,.042,.009),glow=2)
    lamp=material('Courtesy lamp',(.91,.59,.31),glow=1.4)
    model()
    dawn=name=='dawn'
    light(41,230,380,(300,615,20),(.99,.72,.53) if dawn else (.33,.73,1),224 if dawn else 97,341)
    light(592,334,201,(194,612,100),(1,.48,.21),116 if dawn else 51,116)
    light(136,956,330,(188,640,100),(.21,.61,1),53,157)
    if name=='meter_door':
        light(235,443,311,(210,510,209),(1,.032,.01),10,57)
    sc.render.filepath=str(OUT / ('bg_taxi_'+name+'.png'))
    bpy.ops.render.render(write_still=True)

