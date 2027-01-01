"""Three matched 9:16 Media Noche backgrounds.
bash tools/blender.sh -b --factory-startup -y --python-exit-code 1 -P studio/ricks-clip/projects/torotot-new-year/tools/partyroom.py
Use ROOM_ONLY=sofa,table,wide and ROOM_SAMPLES=32 for selective renders.
"""
import bpy, bmesh, os, random
from math import pi, tau, cos, sin
from pathlib import Path
from mathutils import Vector

out = Path(__file__).resolve().parents[1]/'web'/os.getenv('ROOM_OUT','room')
out.mkdir(parents=True,exist_ok=True)
rng = random.Random()
pick, rand = rng.choice, rng.uniform
mats, shapes = {}, {}
wall = '228587'
gold, coral, teal, blue, ink = 'F9B94F', 'F4494B', '4AE6C7', '278CCC', '272031'
cream, wood, deep, red = 'FFE7AE','A05535','5A2932','BE243B'
leaves = ['359753','237C62','AFD23E']
ribbons = [coral,gold,teal,'FF6695',blue,cream]
bright = 'FFBD56!'
white = 'FFE29A!'

def linear(s):
    return tuple((n/255)**2.2 for n in bytes.fromhex(s[:6]))

def material(s):
    if s not in mats:
        m=mats[s]=bpy.data.materials.new(s)
        m.use_nodes=True
        nt=m.node_tree
        bs=nt.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=(*linear(s),1)
        bs.inputs['Roughness'].default_value=.46
        if s[-1] in '!*':
            em=nt.nodes.new('ShaderNodeEmission')
            em.inputs[0].default_value=(*linear(s),1)
            em.inputs[1].default_value=5.6 if s.endswith('!') else 1.07
            nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0])
        elif s in [wall,red,wood,'D44343','D48145']:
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

def garland(y,h,span,dip,flags=False,phase=0):
    def xyz(i):
        return (span*(i-.5),y-.094*sin(pi*i),h-dip*sin(pi*i)+phase*(i-.5))
    wire([xyz(i/48) for i in range(49)],.006,ink)
    count=int(span/(.211 if flags else .135))
    for i in range(count):
        u=(i+.5)/count
        x,yy,z=xyz(u)
        if flags:
            a,b=xyz(u-.443/count),xyz(u+.443/count)
            tip=(x+rand(-.038,.038),yy-rand(.006,.066),z-rand(.168,.225))
            tri([a,b,tip],ribbons[i%6])
            wire([a,tip,b],.002,cream)
        else:
            d=rand(.017,.055)
            rod((x,yy,z),(x,yy,z-d),.009,deep)
            ball(x,yy,z-d-.011,.015,.015,.021,white if i%3 else bright)
            if i%5==2:light(x,yy-.03,z-.048,4,'FFAB51',.107)

def parol(x,y,z,r):
    rod((x,y,z+r),(x,y,3.68),.004,deep)
    ring=lambda i,q:(x+r*q*sin(i),y,z+r*q*cos(i))
    wire([ring(i*tau/64,1.033) for i in range(64)],.011,'FFA837*',True)
    pts=[ring(i*pi/5,1 if i%2==0 else .39) for i in range(10)]
    for i,p in enumerate(pts):
        q=pts[(i+1)%10]
        star=(x,y-.064,z)
        tri([p,q,star],('FF6140*',bright)[i%2])
        wire([p,q,star],.005,'FFF6AA*')
        if i in (4,6):
            for j,col in enumerate([gold,coral,cream]):
                a,b,c=p
                wire([(a+(j-1)*k*.026+.011*sin(k*8),b-.008*j,c-k*.145)
                     for k in (i*.1 for i in range(11))],.008,col)
    ball(x,y-.066,z,.038,.016,.038,white)
    light(x,y-.1,z,14,'FF921C',.18)

def window(x,w,z,h):
    # Layered capiz frame with indigo city, strings of distant lights and stars.
    cube(x,.705,z,w+.16,.1,h+.16,deep,.024)
    cube(x,.646,z,w+.082,.034,h+.074,wood,.015)
    cube(x,.618,z,w,.03,h,'372D89*')
    for _ in range(49):
        r=rand(.0014,.006)
        ball(x+rand(-w,w)*.49,.599,z+rand(-h,h)*.48,r,r,r,pick(['9B8DF8*',white,'9ACDE1*']))
    for j in range(10):
        a=x-w*.45+w*j/10
        top=z+rand(-.28,.029)*h
        floor=z-h/2
        cube(a,.577,(top+floor)*.5,w*.103,.025,top-floor,pick(['191946*','242466*','151637*']))
        for i in range(2):
            for k in range(int((top-floor)/.058)):
                if rand(0,1)<.46:
                    cube(a+(2*i-1)*.021,.555,top-.026-.058*k,.018,.008,.022,pick(['FDC67D*','A697E9*','FD8640*']))
    for i in [-1,0,1]:
        cube(x+i*w*.5,.525,z,.038,.057,h+.103,wood,.006)
        cube(x,.523,z+i*h*.5,w+.06,.058,.036,wood,.006)
    cube(x,.490,z-h/2-.054,w+.167,.162,.055,'D48145',.01)
    rod((x-w/2-.128,.436,z+h/2+.12),(x+w/2+.128,.436,z+h/2+.12),.013,gold)
    for sign in (-1,1):
        xx=x+sign*w*.5
        for k in range(6):
            drape=(k-2)*.034
            a,b=xx+sign*drape,xx+sign*.046
            top,mid,bot=z+h/2+.087,z-.2,z-h*.48+rand(-.038,.02)
            color=pick(['F4834D','F6AC57','E7703E'])
            wire([(a-sign*.049,.424,top),(a-sign*.031,.416,top-.16),
                  (b+.33*drape,.421,mid),(a,.436,bot)],.029,color)
            ball(a-sign*.049,.431,top,.011,.018,.046,gold)
        cube(xx+sign*.046,.386,z-.18,.144,.052,.054,'FFCF57',.019)

def calendar(x,z):
    wire([(x-.107,.702,z+.15),(x,.702,z+.23),(x+.107,.702,z+.15)],.003,deep)
    cube(x,.689,z,.294,.044,.332,deep,.013)
    cube(x,.657,z,.282,.04,.313,cream,.006)
    cube(x,.634,z+.112,.285,.014,.091,'D5363A',.003)
    label('DEC',x,.624,z+.11,.076,cream)
    label('31',x,.628,z-.041,.21,'4C2730')
    for i in range(7):
        cube(x+(i-3)*.038,.619,z+.157,.009,.019,.034,ink,.004)
        cube(x+(i-3)*.034,.629,z-.127,.021,.008,.007,coral if i in (0,6) else teal)

def plant(x,y,z,s):
    cyl(x,y,z+s*.35,.38*s,.7*s,coral)
    cyl(x,y,z+s*.65,.42*s,.15*s,'FAB151')
    cyl(x,y,z+s*.74,.35*s,.035*s,deep)
    for i in range(17):
        angle=i*tau/17
        a,b,c=cos(angle),sin(angle),rand(.77,1.52)
        vec=Vector((a,b,c))
        ball(x+a*s*.34,y+b*s*.34,z+s*(.77+c*.37),.125*s,.09*s,.51*s*vec.length,pick(leaves),vec.to_track_quat('Z','Y').to_euler())

def shelves(x):
    cube(x,.647,.57,.71,.305,1.16,wood,.028)
    for j in range(3):
        height=.26+j*.34
        cube(x,.488,height,.655,.05,.306,deep,.021)
        cube(x,.456,height,.6,.035,.258,'C4794B',.014)
        ball(x,.426,height,.042,.024,.042,gold)
    cube(x,.582,1.176,.759,.408,.066,'D48145',.014)
    plant(x-.135,.54,1.21,.212)
    for j in range(4):
        cube(x+.14,.54,1.233+.05*j,.199+rand(0,.08),.157,.048,pick(ribbons),.006,(0,0,rand(-.14,.14)))
    cube(x,.604,2.145,.761,.232,.052,wood,.014)
    for j in range(6):
        h=rand(.139,.33)
        cube(x+.03+j*.052,.56,2.172+h*.5,.047,.123,h,pick(ribbons),.004)
        cube(x+.03+j*.052,.494,2.204,.047,.012,.015,cream)
    plant(x-.191,.589,2.172,.16)

def sofa(x=0):
    for a in [-.78,.78]:
        for b in [-.37,.34]:
            cube(x+a,b,.117,.11,.11,.225,deep,.015)
    cube(x,.01,.278,1.999,.93,.299,'82192E',.084)
    cube(x,.417,.671,1.99,.336,.796,'8F1C31',.102)
    for side in [-1,1]:
        cube(x+side*.94,-.003,.499,.225,.977,.54,'A7192D',.104)
        a=x+side*.42
        cube(a,.34,.765,.836,.29,.589,red,.098)
        cube(a,-.095,.414,.838,.754,.19,'D44343',.085)
        wire([(a-.358,-.47,.415),(a+.358,-.47,.415)],.004,'F19B71')
        for row in range(5):
            for col in range(6):
                b=a+(col-2.5)*.116+.032*(row%2)
                d=.586+.094*row
                flower=pick(['F27B58','F69E76','FEC987','7BA5B4'])
                r=rand(.017,.035)
                ball(b,.192,d,.011,.006,.011,gold)
                for k in range(5):
                    t=k*tau/5
                    ball(b+r*.64*sin(t),.195,d+r*.64*cos(t),r*.28,.004,r*.52,flower,(0,t,0))
                if (row+col)%2==0:
                    ball(b-.045,.19,d-.022,.009,.003,.022,'5DB9B9',(0,.6,0))
        cube(x+side*.68,.078,.715,.4,.195,.419, 'EFA138' if side==-1 else '28B4AF',.089,(-.1,-side*.201,0))
        for j in range(3):
            tip=x+side*.68+(j-1)*.061
            wire([(tip-.060,-.027,.73),(tip,-.02,.819),(tip+.06,-.027,.73),(tip,-.037,.64)],.004,cream,True)

def supper():
    cube(0,-1.679,.587,2.47,1.222,.145,wood,.036)
    cube(0,-1.679,.667,2.494,1.253,.025,'C22A37',.01)
    for i in range(-11,12):
        cube(i*.095,-1.675,.681,.024,1.243,.002,'F8775C')
        cube(i*.095+.021,-1.675,.681,.004,1.243,.002,gold)
    for j in range(13):
        cube(0,-1.1-j*.095,.683,2.444,.023,.002,'F8775C')
        cube(0,-1.111-j*.095,.685,2.445,.004,.002,cream)
    def dish(x,y,r):
        cyl(x,y,.702,r,.033,'28AEC3')
        cyl(x,y,.723,r*.99,.024,cream)
        cyl(x,y,.736,r*.96,.008,'FFFCDF')
    # Party spaghetti with cheese slivers and sliced red hotdogs.
    x,y=-.126,-1.694
    dish(x,y,.285)
    ball(x,y,.737,.245,.234,.09,'BE3C15')
    for k in range(82):
        rad=rand(.064,.229)
        phase=rand(0,tau)
        pts=[]
        for i in range(21):
            t=phase+i*.15
            r=rad+.013*sin(5*t)
            pts.append((x+r*cos(t),y+r*sin(t),.838-.076*(r/.238)**2+rand(-.004,.004)))
        wire(pts,.007,pick(['FB902F','E44914','F26823','FFB64A']))
    for i in range(49):
        a,t=rand(.017,.199),rand(0,tau)
        u,v,w=x+a*cos(t),y+a*sin(t),.855-.069*(a/.235)**2
        if i%4==0:
            cyl(u,v,w,.029,.021,'B31429')
            cyl(u,v,w+.011,.026,.003,'F6523E')
        else:cube(u,v,w,.007,.056,.006,cream,0,(0,.19,t))
    # Fruit platter and rolled lumpia.
    dish(.234,-1.298,.192)
    for i in range(8):
        a,b=(.234+.112*cos(tau*i/7),-1.298+.111*sin(tau*i/7)) if i!=7 else (.235,-1.285)
        z=.803 if i!=7 else .87
        ball(a,b,z,.062,.062,.067,pick(['FF7F20','F82627','CCD13C']))
        ball(a+.011,b,z+.063,.027,.012,.009,pick(leaves),(0,.21,.24*i))
    dish(.302,-1.743,.165)
    for i in range(9):
        v=-1.83+i%4*.049
        rod((.225,v,.765+i//4*.039),(.404,v+.027,.765+i//4*.039),.021,pick(['F99732','FFCD74','D9702C']))
    for x,y in [(-.483,-1.195),(-.411,-1.355)]:
        cyl(x,y,.798,.065,.221,'441E27')
        ball(x,y,.907,.065,.065,.058,'461C23')
        cyl(x,y,.977,.028,.061,'391728')
        cyl(x,y,1.011,.033,.024,coral)
        cyl(x,y,.821,.066,.107,'E82427')
        label('Cola',x,y-.067,.819,.046,cream)
    for k in [-1,1]:
        x=k*.334
        cube(x,-2.075,.69,.189,.245,.017,'2C8990',.008)
        for d in [-1,1]:
            a=x+d*.03
            rod((a,-2.179,.709),(a,-2.011,.712),.009,'96BBCC')
            if d==-1:ball(a,-1.997,.716,.026,.044,.007,'C2DCE6')
            else:
                cube(a,-2.023,.716,.044,.023,.01,'C2DCE6')
                for i in range(4):cube(a-.018+.012*i,-1.997,.716,.006,.046,.008,'C2DCE6')

def build(name):
    global sc,font
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats.clear()
    shapes.clear()
    rng.seed(87344)
    sc=bpy.context.scene
    sc.render.engine='BLENDER_EEVEE'
    sc.render.resolution_x,sc.render.resolution_y=1080,1920
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='JPEG'
    sc.render.image_settings.quality=95
    sc.eevee.taa_render_samples=int(os.getenv('ROOM_SAMPLES',32))
    sc.eevee.use_gtao=True
    sc.eevee.gtao_distance=.43
    sc.eevee.use_bloom=True
    sc.eevee.bloom_threshold=.91
    sc.eevee.bloom_intensity=.046
    sc.eevee.bloom_radius=5
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.world=bpy.data.worlds.new('sala')
    sc.world.color=(.19,.23,.35)
    font=bpy.data.fonts.load(str(Path(__file__).resolve().parents[3]/'tools/fonts/LilitaOne.ttf'))
    camera=bpy.data.cameras.new(name)
    ob=bpy.data.objects.new(name,camera)
    sc.collection.objects.link(ob)
    sc.camera=ob
    d,h,angle,focal={'sofa':(3.84,1.72,.178,1240),'wide':(6.44,1.73,.06,1310),'table':(4.1,1.9,.155,1300)}[name]
    camera.sensor_fit='VERTICAL'
    camera.sensor_height=24
    camera.lens=focal/960*24
    ob.location=(0,-d,h)
    ob.rotation_euler=(pi/2-angle,0,0)
    # Teal plaster, dark timber wainscot, crown moulding, plank flooring.
    cube(0,.818,1.839,7.24,.14,4,wall)
    for j in range(-13,14):
        cube(j*.25,.711,.394,.244,.094,.792,'5E3831',.009)
    for z,b,col in [(0.093,.16,deep),(.807,.078,wood),(.861,.024,gold),(2.887,.131,wood),(2.796,.029,cream),(2.73,.017,teal)]:
        cube(0,.68,z,7,.173,b,col,.008)
    for j in range(-3,4):
        cube(j*1.685+.14,.71,1.802,.044,.049,1.858,'206B71',.01)
    cube(0,0,3.001,7.95,9,.132,'81382D')
    for j in range(13):
        cube((j-6)*.406,-.737,2.902,.06,3.422,.122,wood,.01)
    for j in range(32):
        for k in range(-2,2):
            cube(k*1.024-.37*(j%2)+.316,.636-j*.163,-.043,1.021,.161,.079,pick(['D48145','AD5E32','C87644','BA6C39']),.003)
    if name=='table':
        window(-.611,.974,1.743,1.606)
        shelves(.906)
        calendar(.617,1.786)
        parol(-.584,.242,2.094,.235)
        garland(.134,2.997,2.86,.47,True,.223)
        garland(.055,2.734,2.81,.328,False,-.286)
        garland(.548,1.782,2.398,.366,False,.139)
        supper()
    else:
        window(.75,.858,1.721,1.34)
        calendar(-.691,1.483)
        parol(.582,.263,1.766,.213)
        shelves(-1.226)
        garland(.186,2.721,3.426,.565,True,.18)
        garland(.129,2.409,2.941,.455,False,-.156)
        garland(.204,2.788,3.38,.217,False,-.361)
        sofa(-.126 if name=='wide' else 0)
        plant(1.19,.141,.006,.402)
        if name=='wide':
            garland(-1.831,3.15,2.956,.417,True,.181)
            garland(-1.917,3.003,2.614,.461,False,-.139)
            for side in [-1,1]:
                for k in range(5):
                    a=side*rand(1.242,1.632)
                    b=rand(-.473,.293)
                    z=rand(1.45,2.59)
                    ball(a,b,z,.158,.158,.209,pick(ribbons))
                    wire([(a,b,z-.194),(a-.039,b,.738),(a+.048,b,.072)],.003,cream)
            for i in range(128):
                cube(rand(-1.66,1.66),rand(-2.96,-.23),.001,.034,.013,.003,pick(ribbons),0,(0,0,rand(0,pi)))
    light(-1.76,-1.77,2.65,204,'FFCC8D',2.04,(0,.46,.93))
    light(1.31,-1.991,2.624,123,'A2D5FF',2.639,(0,.313,1.367))
    light(.78 if name!='table' else -.78,.021,1.676,47,'6371FF',.548)
    light(-.557,-.588,2.487,33,'FFB543',.455)
    light(.464,-.536,.684,11,'FF845A',.468)
    sc.render.filepath=str(out/(name+'.jpg'))
    bpy.ops.render.render(write_still=True)

for name in os.getenv('ROOM_ONLY','sofa,table,wide').split(','):
    build(name)
