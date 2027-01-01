"""Philippine Simbang Gabi plates, rendered for the vertical Ricks Clip camera.
Run with Blender 4.1 in background mode. Select a single plate via CHURCH_ONLY.
Geometry utilities adapted from torotot-new-year/tools/partyroom.py.
"""
import bpy, bmesh, os, random
from math import pi, tau, cos, sin
from pathlib import Path
from mathutils import Vector
base = Path(__file__).resolve().parents[1]
out = base/'renders'/'sets' if os.getenv('FINAL_SETS') else base/'web'/'bg'
out.mkdir(parents=True,exist_ok=True)
rng=random.Random()
pick,rand=rng.choice,rng.uniform
mats,shapes={},{}
wall,plaster,stone,trim='CC986D','FFE0A2','788CA6','8C573C'
wood,deep,ink='9E552E','361F33','13132D'
red,gold,coral,cream='BE243B','FFC24E','FF533B','FFF2BB'
warm,white='FF9C24!','FFE89B!'
def linear(s):
    return tuple((n/255)**2.2 for n in bytes.fromhex(s[:6]))

def material(s):
    if s not in mats:
        m=mats[s]=bpy.data.materials.new(s)
        m.use_nodes=True
        nt=m.node_tree
        bs=nt.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=(*linear(s),1)
        bs.inputs['Roughness'].default_value=.38
        if s[-1] in '!*':
            em=nt.nodes.new('ShaderNodeEmission')
            em.inputs[0].default_value=(*linear(s),1)
            em.inputs[1].default_value=8.5 if s.endswith('!') else 1.07
            nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0])
        elif s in [wall,plaster,stone,trim,red,wood,'637489','72859A']:
            tc=nt.nodes.new('ShaderNodeTexCoord')
            noise=nt.nodes.new('ShaderNodeTexNoise')
            noise.inputs['Scale'].default_value=38 if s==red else 4
            noise.inputs['Detail'].default_value=6
            ramp=nt.nodes.new('ShaderNodeValToRGB')
            for elem,q in zip(ramp.color_ramp.elements,[.57,1.33]):
                elem.color=tuple(q*k for k in linear(s))+(1,)
            nt.links.new(tc.outputs['Object'],noise.inputs[0])
            nt.links.new(noise.outputs[0],ramp.inputs[0])
            nt.links.new(ramp.outputs[0],bs.inputs['Base Color'])
    return mats[s]

def place(mesh,loc,color,rot=(0,0,0),scale=(1,1,1)):
    obj=bpy.data.objects.new(mesh.name,mesh)
    sc.collection.objects.link(obj)
    obj.location=loc
    obj.scale=scale
    obj.rotation_euler=rot
    if not mesh.materials:mesh.materials.append(material(color))
    obj.material_slots[0].link='OBJECT'
    obj.material_slots[0].material=material(color)
    return obj

def shape(key):
    if key in shapes:return shapes[key]
    m=shapes[key]=bpy.data.meshes.new(key)
    bm=bmesh.new()
    if key=='block':bmesh.ops.create_cube(bm,size=1)
    if key=='round':bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=1)
    if key=='pole':bmesh.ops.create_cone(bm,cap_ends=True,segments=28,radius1=1,radius2=1,depth=1)
    bm.to_mesh(m)
    bm.free()
    if key=='round':
        for p in m.polygons:p.use_smooth=True
    return m

def cube(x,y,z,a,b,c,col,bev=0,rot=(0,0,0)):
    if not bev:return place(shape('block'),(x,y,z),col,rot,(a,b,c))
    key=(a,b,c,bev)
    if key not in shapes:
        m=shapes[key]=bpy.data.meshes.new("carved")
        bm=bmesh.new()
        bmesh.ops.create_cube(bm,size=1)
        bmesh.ops.scale(bm,vec=Vector((a,b,c)),verts=list(bm.verts))
        bm.normal_update()
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bev,min(a,b,c)*.499),profile=.5,segments=7,affect='EDGES')
        bm.to_mesh(m)
        bm.free()
    return place(shapes[key],(x,y,z),col,rot)

def ball(x,y,z,a,b,c,col,rot=(0,0,0)):
    return place(shape('round'),(x,y,z),col,rot,(a,b,c))

def rod(p,q,r,col):
    p,q=Vector(p),Vector(q)
    return place(shape('pole'),(p+q)*.5,col,(q-p).to_track_quat('Z','Y').to_euler(),(r,r,(q-p).length))

def cyl(x,y,z,r,h,col):
    return rod((x,y,z-h*.5),(x,y,z+h*.5),r,col)

def wire(pts,r,col,loop=False):
    data=bpy.data.curves.new('strand',type='CURVE')
    data.dimensions='3D'
    data.bevel_depth=r
    data.bevel_resolution=1
    spl=data.splines.new('POLY')
    spl.points.add(len(pts)-1)
    for p,src in zip(spl.points,pts):p.co=(*src,1)
    spl.use_cyclic_u=loop
    place(data,(0,0,0),col)

def tri(v,col):
    mesh=bpy.data.meshes.new("facet")
    mesh.from_pydata(v,[],[(0,1,2)])
    place(mesh,(0,0,0),col)

def label(s,x,y,z,size,col):
    f=bpy.data.curves.new(s,type='FONT')
    f.font=font
    f.align_x=f.align_y='CENTER'
    f.size=size
    f.body=s
    f.extrude=.001
    place(f,(x,y,z),col,(pi/2,0,0))

def light(x,y,z,energy,col,size,aim=None):
    lt=bpy.data.lights.new('lamp','AREA' if aim else 'POINT')
    lt.energy=energy
    lt.color=linear(col)
    obj=bpy.data.objects.new('light',lt)
    obj.location=(x,y,z)
    sc.collection.objects.link(obj)
    if aim:
        lt.size=size
        obj.rotation_euler=(Vector(aim)-obj.location).to_track_quat('-Z','Y').to_euler()
    else:
        lt.shadow_soft_size=size
        lt.use_shadow=False


def facet(v,col):
    m=bpy.data.meshes.new('cut')
    m.from_pydata(v,[],[tuple(range(len(v)))])
    place(m,(0,0,0),col)

def parol(x,y,z,r,col='FF4512*'):
    def pt(i,q=1):return x+r*q*sin(i),y,z+r*q*cos(i)
    for q,color,w in [(1.1,col,.041),(1.017,white,.019)]:
        wire([pt(i*tau/60,q) for i in range(60)],r*w,color,True)
    pts=[pt(i*pi/5,1 if i%2==0 else .39) for i in range(10)]
    for i,p in enumerate(pts):
        q=pts[(i+1)%10]
        star=x,y-r*.21,z
        tri([p,q,star],(col,warm)[i%2])
        wire([p,q,star],r*.014,'FFF6AA*')
        if i in (4,6):
            for j,c in enumerate([col,'FF9B1B*',cream]):
                a,b,d=p
                wire([(a+r*((j-1)*k*.015+.047*sin(k*.61)+(-1 if i==6 else 1)*.028*k),b-.008*j,d-k*r*.11)
                    for k in range(12)],r*.031,c)
    ball(x,y-r*.23,z,r*.13,r*.064,r*.13,white)
    light(x,y+.06,z,115*r*r,'FF921C',.42*r)

def garland(a,b,dip,step=.23,fat=.031,festive=False):
    def pos(t):
        k=Vector(a).lerp(Vector(b),t)
        k.z-=dip*sin(pi*t)
        return k
    wire([pos(i/44) for i in range(45)],fat*.25,ink)
    n=int((Vector(a)-Vector(b)).length/step)
    for i in range(n):
        x,y,z=pos((i+.5)/n)
        col=(white,warm,'FF3215!','42E5AC!')[i%4] if festive else pick([white,white,warm])
        ball(x,y,z-fat*1.36,fat,fat,fat*1.45,col)

def arch(x,y,z,r,h,col,band=None):
    top=z+h-r
    pts=[(x+r*cos(i*pi/32),y,top+r*sin(i*pi/32)) for i in range(33)]
    pts=[(x+r,y,z)]+pts+[(x-r,y,z)]
    if band:wire(pts,band,col)
    else:facet(pts,col)

def cross(x,y,z,r):
    for w,dy,c in [(.093,0,trim),(.033,-.128,white)]:
        cube(x,y+dy,z+r,r*w,.126,2*r,c)
        cube(x,y+dy-.004,z+1.27*r,r*1.14,.13,r*w,c)

def column(x,y,z,h,r):
    cyl(x,y,z+h/2,r,h,plaster)
    for u,v,q,col in [(0,.14,1.38,wall),(.14,.023,1.54,plaster),(.18,.014,1.18,trim),
                      (.88,.022,1.11,trim),(.91,.042,1.31,plaster),(.955,.045,1.52,wall)]:
        cube(x,y,z+h*(u+v/2),r*q*2,r*q*2,h*v,col)
    for i in range(9):
        a=i*pi/8
        cyl(x+r*cos(a),y-r*sin(a),z+h*.537,r*.076,h*.68,wall)

def bands(x,y,z,w):
    for dz,h,d,c in [(0,.14,.23,trim),(.15,.19,.36,plaster),(.31,.085,.48,wall)]:
        cube(x,y,z+dz,w+d,d,h,c)
    for i in range(int(w/.34)):
        cube(x-w*.5+.18+.34*i,y-.11,z-.132,.13,.18,.19,plaster)

def church(x,y,close):
    # Carved sandstone, pilasters, a deep vaulted portal and rose window.
    cube(x,y+3,4.68,11.8,6,9.36,wall)
    for z in (1.25,5.96,9.22):bands(x,y,z,11.93)
    for j in (-1,1):
        for dx in (2.16,4.93):
            for u in (-.31,.31):
                column(x+j*dx+u,y-.31,.68,5.3,.21)
                column(x+j*dx+u,y-.31,6.31,2.9,.172)
        a=x+j*3.56
        for z in (2.2,6.68):
            arch(a,y-.06,z,.65,2.06,plaster,.136)
            arch(a,y-.092,z,.62,2.04,deep)
            arch(a,y-.098,z+.1,.48,1.81,warm)
            for k in (-1,0,1):cube(a+.231*k,y-.143,z+.845,.029,.055,1.59,deep)
            cube(a,y-.21,z,1.59,.49,.16,plaster)
            cube(a,y-.164,z+1.33,1.12,.055,.067,trim)
        for dx in (3.56,5.51):
            light(x+j*dx,y-.93,1.72,137,'FFB04A',.57)
        parol(a,y-.88,5.22,.57, 'FF2911*' if j<0 else '15CD96*')
    for dy,r,h,c,w in [(-.2,1.64,4.83,trim,.158),(-.28,1.48,4.64,plaster,.148),(-.35,1.31,4.45,deep,None),(-.38,1.21,4.34,warm,None)]:
        arch(x,y+dy,.78,r,h,c,w)
    for j in (-1,1):
        cube(x+j*1.14,y-.44,2.18,.29,.09,2.78,wood)
        cube(x+j*.926,y-.481,2.18,.118,.075,2.78,trim)
        for z in (1.04,2.6,3.43):
            cube(x+j*.67,y-.49,z,.43,.099,.112,plaster)
        for dx in (.27,.515,.741):
            cyl(x+j*dx,y-.46,1.14,.025,.76,trim)
            ball(x+j*dx,y-.483,1.56,.053,.053,.1,white)
    cross(x,y-.472,2.15,.834)
    cube(x,y-.32,5.345,.41,.52,.573,plaster)
    light(x,y-.93,2.1,425,'FFAD33',1.42)
    light(x,y-1.34,4.72,179,'FFAA41',1.2)
    for i in range(6):
        cube(x,y-1.95+i*.291,.068+i*.136,12.7-i*.159,3.72-i*.578,.136,stone,.024)
        cube(x,y-3.815+i*.58,.128+i*.136,12.7-i*.159,.083,.044,plaster)
    for r,c,w in [(1.24,trim,.087),(1.146,plaster,.071),(.999,warm,.032)]:
        wire([(x+r*cos(t*tau/60),y-.275,7.77+r*sin(t*tau/60)) for t in range(60)],w,c,True)
    ball(x,y-.17,7.77,1.078,.088,1.078,deep)
    for i in range(12):
        t=i*pi/6
        ball(x+.638*sin(t),y-.251,7.77+.638*cos(t),.144,.051,.297,[white,'FF630C!','49DBDA!'][i%3],(0,t,0))
    ball(x,y-.264,7.77,.286,.058,.286,white)
    # Double cornice on the pediment.
    tri([(x-6,y,9.49),(x+6,y,9.49),(x,y,12.96)],wall)
    for j in (-1,1):
        for dz,r,c in [(0,.19,trim),(-.22,.106,plaster),(-.6,.049,trim)]:
            rod((x+j*6.1,y-.1,9.49+dz),(x,y-.1,13+dz),r,c)
        for dx in (2.56,5.81):
            a=x+j*dx
            cyl(a,y-.23,10.14,.145,1.5,plaster)
            ball(a,y-.23,10.92,.223,.223,.31,wall)
            ball(a,y-.23,11.23,.083,.083,.11,warm)
        garland((x+j*5.95,y-.757,9.59),(x,y-.757,13.03),.037)
        garland((x+j*5.95,y-.781,9.48),(x,y-.781,9.55),.658)
        garland((x+j*5.95,y-.781,6.33),(x,y-.781,6.33),.642)
    parol(x,y-.514,10.94,.861)
    cross(x,y-.12,13.04,.951)
    # Campanario, bronze bell, pyramidal tiled cap.
    a=x-7.62
    cube(a,y+1.86,5.21,3.67,3.82,10.42,wall)
    for z in (1.24,5.96,9.22,10.14):bands(a,y-.071,z,3.77)
    for z,h in ((2.28,2.85),(6.79,2.15)):
        arch(a,y-.18,z,.71,h,deep)
        arch(a,y-.22,z,.78,h+.09,plaster,.109)
        for i in range(6):cube(a,y-.257,z+.145+i*.23,1.39,.07,.08,trim)
    for j in (-1,1):
        column(a+j*1.29,y-.3,1.58,4.36,.218)
        column(a+j*1.29,y-.3,6.32,2.94,.218)
        for k in (0,2.62):column(a+j*1.22,y+k,10.42,3.77,.307)
    for z,w in [(10.48,3.89),(14.05,3.53),(14.41,3.9)]:
        cube(a,y+1.29,z,w,3.67,.285,plaster)
    arch(a,y-.11,10.52,1.01,3.46,wall,.21)
    cyl(a,y+1.24,13.54,.111,1.23,deep)
    ball(a,y+1.24,12.29,.601,.62,.87,wood)
    cyl(a,y+1.24,11.88,.71,.179,trim)
    ball(a,y+1.24,11.64,.181,.18,.25,wood)
    light(a,y+.62,11.38,384,'FF9225',.61)
    rim=[(a+2.04*u,y+1.28+2.04*v,14.6) for u,v in [(-1,-1),(-1,1),(1,1),(1,-1)]]
    for i,p in enumerate(rim):
        apex=(a,y+1.28,17.49)
        tri([p,rim[(i+1)%4],apex],'377078')
        rod(p,apex,.083,plaster)
    cross(a,y+1.28,17.48,.612)
    for a,z in [(a,8.4),(x,8.3),(x,12.2)]:light(a,y-1.72,z,229,'FFAD51',1.42)
    light(x+3,y-7,10,2050,'FFE2AC',8,(x,y,6))
    light(x-7,y-4,14,1340,'FFA368',6,(x-6,y,7))

def sky():
    # Graduated pre-dawn sky from peach at the horizon to deep cobalt.
    panel=cube(0,64,44,122,.1,117,'131638*')
    nt=panel.material_slots[0].material.node_tree
    tex=nt.nodes.new('ShaderNodeTexCoord')
    sep=nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp=nt.nodes.new('ShaderNodeValToRGB').color_ramp
    ramp.elements[0].position=.15
    ramp.elements[0].color=(*linear('F89B75'),1)
    ramp.elements[1].color=(*linear('090C2D'),1)
    for z,c in [(.215,'7D7199'),(.31,'42497C'),(.47,'192458'),(.64,'0F133C')]:
        ramp.elements.new(z).color=(*linear(c),1)
    nt.links.new(tex.outputs['Generated'],sep.inputs[0])
    nt.links.new(sep.outputs[2],nt.nodes['Color Ramp'].inputs[0])
    nt.links.new(nt.nodes['Color Ramp'].outputs[0],nt.nodes['Emission'].inputs[0])
    for j in range(177):
        r=rand(.016,.082)
        ball(rand(-38,38),61,rand(9,86),r,r,r,pick(['94B3EB*','FFF8CD*','ADCAF2*']))

def plaza():
    for j in range(36):
        for i in range(-7,8):
            x=(i+.5*(j%2))*1.69
            y=-18+.592*j
            if abs(x)>(y+20)*.54+1:continue
            cube(x,y,-.032,1.681,.58,.062,pick([stone,'637489','72859A']))
    for i in (-1,1):
        for d in (2.94,6.29):
            x=i*d
            y=-20+d*2.94
            cyl(x,y,1.954,.064,3.99,ink)
            cyl(x,y,.51,.155,1,deep)
            for z,r in [(.18,.279),(.88,.199),(3.64,.182),(4.33,.296)]:cyl(x,y,z,r,.09,trim)
            ball(x,y,4,.231,.231,.41,white)
            ball(x,y,4.45,.105,.105,.183,ink)
            light(x,y-.25,3.97,342,'FFAC45',.632)
            for k in range(21):
                a=x+i*rand(.12,2.1)
                b=y+rand(-.41,1.7)
                r=rand(.23,.54)
                ball(a,b,rand(.2,.75),r,r,r,pick(['145352','398253','457943']))
        if i==1:
            garland((-4.31,-11.86,9.38),(4.31,-11.86,9.23),1.19,.21,.042)
            garland((-4.31,-11.84,10.88),(4.31,-11.84,9.31),.98,.256,.037,True)
        rod((i*3.175,-11.86,8.84),(i*3.175,-11.86,8.22),.018,ink)
        parol(i*3.175,-11.86,7.69,.47,'FF2615*' if i==1 else '40DFCA*')
    light(0,-13,6,685,'82BCFF',8,(0,-13,0))
    light(0,-2.94,.942,127,'FFB452',1.82)


def stall(x,y):
    # A small roadside bibingka cart, hot coals and cakes in banana leaves.
    cube(x,y,.624,2.36,1,.95,wood)
    for k in range(16):cube(x+(k-7.5)*.147,y-.512,.618,.14,.046,.903,wall if k%3 else trim)
    cube(x,y,1.12,2.62,1.18,.092,cream)
    for i in (-1,1):
        for j in (-1,1):
            cyl(x+i*1.107,y+j*.465,1.41,.046,2.65,trim)
        rod((x+i*.88,y-.578,.362),(x+i*.88,y-.745,.362),.347,ink)
        rod((x+i*.88,y-.714,.362),(x+i*.88,y-.762,.362),.22,wall)
        ball(x+i*.913,y-.324,2.26,.079,.079,.125,white)
        cyl(x+i*.913,y-.324,2.486,.018,.358,ink)
        light(x+i*.913,y-.497,2.205,64,'FFAE45',.25)
    for i in range(14):
        a=x+(i-6.5)*.2
        col=red if i%2 else cream
        cube(a,y,2.746,.202,1.74,.071,col,0,(.163,0,0))
        cube(a,y-.857,2.547,.202,.027,.183,col)
        ball(a,y-.86,2.47,.102,.021,.091,col)
    cube(x-.34,y-.877,2.363,1.626,.084,.482,trim,.033)
    cube(x-.34,y-.924,2.363,1.547,.018,.419,red)
    label('BIBINGKA',x-.34,y-.962,2.37,.301,'FFDA7E*')
    for i in (-1,0,1):
        a=x+.742*i
        cyl(a,y,1.326,.294,.278,'72362A')
        cyl(a,y,1.474,.275,.044,'E52D13!')
        cyl(a,y,1.51,.322,.054,deep)
        for k in range(5):
            t=k*tau/5
            ball(a+.162*cos(t),y+.162*sin(t),1.556,.201,.123,.047,'527931',(0,-.152,t))
        ball(a,y,1.599,.247,.232,.093,'F5B94C')
        for k in range(5):cube(a+rand(-.107,.107),y+rand(-.088,.088),1.69,.071,.035,.012,cream)
    light(x,y-1.12,2.74,95,'FFD291',.465)
    light(x-.887,y-.72,1.04,109,'FF851D',.72)

def shop(sign,y,i):
    x=sign*3.48
    h=rand(4.65,6.17)
    tint=pick(['277671','D7AD74','564044','5E617E','659F9E'])
    cube(x+sign*1.9,y,h*.5,3.81,4.84,h,tint)
    cube(x+sign*1.62,y,h,4.68,5.31,.205,trim)
    cube(x+sign*1.62,y,h-.215,4.51,5.15,.231,wall)
    for k in range(10):
        cube(x+sign*.1,y+(k-4.5)*.484,h-.429,.961,.119,.12,wood)
    cube(x+sign*1.41,y,2.87,4.911,5.094,.13,deep)
    for j in (-1,1):
        b=y+j*1.138
        for z in (1.625,h-1.256):
            a=x-sign*.083
            cube(a,b,z,.126,1.957,1.483,trim)
            c=pick(['FF9137*','FEBC6E*','313451*','FFB935!'])
            cube(a-sign*.083,b,z,.063,1.811,1.31,c)
            for k in range(7):
                cube(a-sign*.149,b+(k-3)*.298,z,.041,.029,1.31,deep)
            for k in range(5):
                cube(a-sign*.152,b,z+(k-2)*.32,.041,1.818,.034,deep)
            cube(a-sign*.126,b,z-.741,.357,2.035,.102,wood)
        for z in (.289,2.641,3.661):
            cube(x-sign*.624,b,z,.086,2.462,.107,trim)
        for k in range(11):
            cube(x-sign*.624,b+(k-5)*.215,3.286,.068,.068,.738,wood)
        cyl(x-sign*.621,y+j*2.27,1.543,.072,2.896,wall)
    if i<5:
        light(x-sign*.67,y-.81,2.02,146,'FF993B',1.12)
        garland((x-sign*.892,y-2.42,2.874),(x-sign*.892,y+2.42,2.874),.53,.229,.036)
        for j in (-1,1):
            a=x-sign*.943
            b=y+1.975*j
            cyl(a,b,.336,.28,.523,trim)
            for k in range(9):
                ball(a+rand(-.26,.26),b+rand(-.27,.27),.77,.082,.155,rand(.24,.625),
                     pick(['43862C','31824F','7A872C']),(rand(-.76,.76),rand(-.58,.58),rand(0,tau)))

def street():
    cube(0,3,-.041,14,55,.079,'637489')
    for j in (-1,1):
        for i in range(8):
            shop(j,-15+5.07*i,i)
        for i in range(30):
            cube(j*3.4,-18+1.496*i,.043,1.501,1.469,.158,stone)
            cube(j*2.62,-18+1.496*i,.086,.156,1.466,.18,wall)
    for i in range(5):
        b=-13.1+8.61*i
        a=-2.799
        cyl(a,b,3.51,.089,7.02,deep)
        for h in (5.94,6.9):
            cube(a,b,h,1.737,.112,.127,wood)
            for k in (-1,0,1):
                p=a+k*.674
                cyl(p,b,h+.162,.066,.22,ink)
                wire([(p,b+8.61*j/24,h+.218-.38*sin(pi*j/24)) for j in range(25)],.014,ink)
        wire([(a+5.94*j/24,b+j*.189,6.38-.844*sin(pi*j/24)) for j in range(25)],.014,ink)
        wire([(a,b,3.83),(a+.94,b,4.76),(a+1.163,b,4.76)],.048,deep)
        ball(a+1.167,b,4.671,.21,.148,.065,white)
        light(a+1.167,b,4.47,281,'FFB350',.516)
    for i in range(6):
        y=-15.17+5.16*i
        h=5.32+i*.151
        garland((-3.234,y,h),(3.234,y,h+.12),.997,.231,.039,i%2==1)
        for j in (-1,1):
            x=j*(1.31 if not i else 2.195)
            z=h-(1.442 if not i else 1.196)
            rod((x,y,h-.91 if not i else h-.36),(x,y,z),.009,ink)
            parol(x,y,z,.447 if not i else .557,['FF2E0D*','16E897*','FF7328*'][(i+j)%3])
    stall(2.317,-11.13)
    light(.3,-13.44,7,397,'89B3FF',6,(0,-13,0))
    light(-2.64,-15.67,2.24,124,'FF9F43',.728)
    light(2.87,-15.08,2.52,162,'FF973C',.93)
    light(1,-7.77,6,823,'8CB7FF',9,(1,-8,1))

def mist(y,h):
    # A low, translucent layer behind the actors, feathered up into the sky.
    sheet=cube(0,y,h*.5,32,.007,h,'A79EDC*')
    mat=sheet.material_slots[0].material
    mat.blend_method='BLEND'
    mat.shadow_method='NONE'
    mat.use_backface_culling=True
    nt=mat.node_tree
    tex=nt.nodes.new('ShaderNodeTexCoord')
    sep=nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color=(.23,.23,.23,1)
    ramp.color_ramp.elements[1].color=(0,0,0,1)
    fade=nt.nodes.new('ShaderNodeMixShader')
    clear=nt.nodes.new('ShaderNodeBsdfTransparent')
    nt.links.new(tex.outputs['Generated'],sep.inputs[0])
    nt.links.new(sep.outputs[2],ramp.inputs[0])
    nt.links.new(ramp.outputs[0],fade.inputs[0])
    nt.links.new(clear.outputs[0],fade.inputs[1])
    nt.links.new(nt.nodes['Emission'].outputs[0],fade.inputs[2])
    nt.links.new(fade.outputs[0],nt.nodes['Material Output'].inputs[0])

def _add_glare(sc,bloom):
    """Eevee Next bloom replacement: Compositor Glare (Fog Glow)."""
    thr,inten,radius=bloom
    ng=getattr(sc,'compositing_node_group',None)
    if ng is None:
        ng=bpy.data.node_groups.new('Comp','CompositorNodeTree')
        sc.compositing_node_group=ng
    outs=[n for n in ng.nodes if n.bl_idname=='NodeGroupOutput']
    if not outs:
        ng.interface.new_socket(name='Image',in_out='INPUT',socket_type='NodeSocketColor')
        ng.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
        out=ng.nodes.new('NodeGroupOutput'); out.location=(320,0)
    else:
        out=outs[0]
    gl=next((n for n in ng.nodes if n.bl_idname=='CompositorNodeGlare'),None)
    if gl is None:
        rl=ng.nodes.new('CompositorNodeRLayers'); rl.location=(-320,0)
        gl=ng.nodes.new('CompositorNodeGlare'); gl.location=(0,0)
        ng.links.new(rl.outputs['Image'],gl.inputs['Image'])
        ng.links.new(gl.outputs['Image'],out.inputs['Image'])
    gl.inputs['Type'].default_value='Fog Glow'
    gl.inputs['Threshold'].default_value=thr
    gl.inputs['Strength'].default_value=max(0.0,min(1.0,inten*10.0))
    gl.inputs['Size'].default_value=max(0.05,min(1.0,radius/8.0))
    try: gl.inputs['Quality'].default_value='HIGH'
    except Exception: pass

def _setup_eevee(sc,samples=16,bloom=None,gtao_distance=None):
    """Eevee setup for Blender 4.1 (legacy) and >=4.2/5.x (Eevee Next)."""
    for _eng in ('BLENDER_EEVEE_NEXT','BLENDER_EEVEE'):
        try: sc.render.engine=_eng; break
        except Exception: pass
    ee=sc.eevee
    def _set(k,v):
        try: setattr(ee,k,v)
        except Exception: pass
    _set('taa_render_samples',samples)
    if hasattr(ee,'use_bloom'):  # legacy Eevee (4.1)
        _set('use_gtao',True)
        if gtao_distance is not None: _set('gtao_distance',gtao_distance)
        _set('use_soft_shadows',True); _set('shadow_cascade_size','2048'); _set('shadow_cube_size','1024')
        _set('use_ssr',True); _set('use_ssr_refraction',False)
        if bloom:
            ee.use_bloom=True
            ee.bloom_threshold,ee.bloom_intensity,ee.bloom_radius=bloom
    else:  # Eevee Next: raytraced shadows/reflections, glare for bloom
        _set('use_raytracing',True); _set('use_shadows',True)
        _set('shadow_ray_count',2); _set('shadow_step_count',6)
        if bloom: _add_glare(sc,bloom)

def build(name,capture=None):
    global sc,font
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats.clear()
    shapes.clear()
    rng.seed(87344)
    sc=bpy.context.scene
    sc.render.resolution_x,sc.render.resolution_y=1080,1920
    sc.render.resolution_percentage=150 if os.getenv('FINAL_SETS') else 100
    sc.render.image_settings.file_format='JPEG'
    sc.render.image_settings.quality=95
    _setup_eevee(sc,int(os.getenv('CHURCH_SAMPLES',12)),bloom=(.91,.066,5),gtao_distance=1.04)
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.world=bpy.data.worlds.new('advent')
    sc.world.color=(.064,.093,.265)
    font=bpy.data.fonts.load(str(Path(__file__).resolve().parents[3]/'tools/fonts/LilitaOne.ttf'))
    camera=bpy.data.cameras.new(name)
    ob=bpy.data.objects.new(name,camera)
    sc.collection.objects.link(ob)
    sc.camera=ob
    close=name=='simbahan'
    camera.sensor_fit='VERTICAL'
    camera.sensor_height=24
    camera.lens=15.15
    camera.clip_end=200
    ob.location=(0,-20,1.66)
    ob.rotation_euler=(pi/2+(.116 if close else .083),0,0)
    sky()
    cube(0,3,-.151,70,66,.149,'475275')
    church(1.49 if close else 1,0 if close else 29,close)
    if close:plaza()
    else:street()
    mist(-3.51 if close else 3.28,3 if close else 8)
    sc.view_settings.exposure=-.72
    if capture:
        return capture(sc,name)
    sc.render.filepath=str(out/(name+'.jpg'))
    bpy.ops.render.render(write_still=True)

for name in os.getenv('CHURCH_ONLY','simbahan,eskinita').split(','):
    if name:build(name)
