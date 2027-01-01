"""Hand-built rooms for Ang Upuan ni Tatay. Set UP_SET to mesa, handa, sala or pinto.
Geometry and Philippine home props adapted from torotot-new-year/tools/partyroom.py.
"""
import bpy, bmesh, os, random
from math import pi, tau, cos, sin
from pathlib import Path
from mathutils import Vector

base = Path(__file__).resolve().parents[1]
out = base/'renders'/'sets' if os.getenv('FINAL_SETS') else base/'web'/'bg'
out.mkdir(parents=True,exist_ok=True)
rng = random.Random()
pick, rand = rng.choice, rng.uniform
mats, shapes = {}, {}
wall = '266469'
gold, coral, teal, blue, ink = 'F9B94F', 'F4494B', '4AE6C7', '278CCC', '272031'
cream, wood, deep, red = 'FFE7AE','9F4A29','512325','BE243B'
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
        bs.inputs['Roughness'].default_value=.54 if sc.camera.data.name=='mesa' else .46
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
    cube(x,.618,z,w,.03,h,'132F60*')
    for _ in range(28):
        r=rand(.0014,.006)
        ball(x+rand(-w,w)*.49,.599,z+rand(-h,h)*.48,r,r,r,pick(['9B8DF8*',white,'9ACDE1*']))
    for j in range(10):
        a=x-w*.45+w*j/10
        top=z+rand(-.36,-.19)*h
        floor=z-h/2
        cube(a,.577,(top+floor)*.5,w*.103,.025,top-floor,pick(['0B1737*','17274D*','061230*']))
        for i in range(2):
            for k in range(int((top-floor)/.058)):
                if rand(0,1)<.46:
                    cube(a+(2*i-1)*.021,.555,top-.026-.058*k,.018,.008,.022,pick(['FDC67D*','A697E9*','FD8640*']))
    for i in [-1,-.75,-.5,-.25,0,.25,.5,.75,1]:
        cube(x+i*w*.5,.525,z,.04 if i in [-1,0,1] else .012,.057,h+.053,wood,.006)
        cube(x,.523,z+i*h*.5,w+.06,.058,.036 if i in [-1,0,1] else .012,wood,.006)
    cube(x,.490,z-h/2-.054,w+.167,.162,.055,'D48145',.01)
    rod((x-w/2-.128,.436,z+h/2+.12),(x+w/2+.128,.436,z+h/2+.12),.013,gold)
    for sign in (-1,1):
        xx=x+sign*w*.5
        for k in range(6):
            drape=(k-2)*.034
            a,b=xx+sign*drape,xx+sign*.046
            top,mid,bot=z+h/2+.087,z-.2,z-h*.48+rand(-.038,.02)
            color=pick(['C17641','EDAB64','B46134'])
            wire([(a-sign*.049,.424,top),(a-sign*.031,.416,top-.16),
                  (b+.33*drape,.421,mid),(a,.436,bot)],.029,color)
            ball(a-sign*.049,.431,top,.011,.018,.046,gold)
        cube(xx+sign*.046,.386,z-.18,.144,.052,.054,'FFCF57',.019)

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


def evergreen(y,h,width,dip):
    def spot(t):return (width*(t-.5),y,h-dip*sin(pi*t))
    wire([spot(i/50) for i in range(51)],.022,'194B37')
    for i in range(93):
        x,b,z=spot(i/92)
        for side in (-1,1):
            ball(x,b+rand(-.023,.018),z+side*.017,.052,.022,.022,pick(['267355','1B523D','498444']),(0,side*.59,0))
        if i%3==1:
            ball(x,b-.046,z-.012,.013,.014,.014,white if i%2 else bright)
        if i%8==1:
            ball(x,b-.029,z-.065,.034,.034,.036,red if i%3 else gold)
            ball(x-.012,b-.055,z-.05,.007,.007,.007,cream)
            light(x,b-.092,z-.041,2.6,'FFBC62',.09)

def ring(x,y,z,r,t,col):
    wire([(x+r*cos(i*tau/80),y+r*sin(i*tau/80),z) for i in range(80)],t,col,True)

def supper(place_set):
    # Empty high-backed mahogany chair with turned finials and brass inlay.
    for side in (-1,1):
        xx=side*.275
        cube(xx,-.69,.57,.061,.073,1.14,wood,.011)
        for z,r in [(1.098,.043),(1.13,.035),(1.147,.031)]:
            cyl(xx,-.69,z,r,.015,wood if z!=1.13 else gold)
        ball(xx,-.69,1.18,.042,.042,.043,wood)
        ball(xx,-.727,1.06,.011,.005,.011,gold)
    cube(0,-.69,1.087,.539,.069,.136,wood,.018)
    cube(0,-.69,1.159,.512,.076,.029,'C66E34',.013)
    cube(0,-.69,.637,.522,.072,.081,wood,.013)
    for i in range(-2,3):
        cube(i*.089,-.69,.84,.041,.047,.394,wood,.011)
        cube(i*.089,-.716,.846,.009,.006,.335,'CA733D',.002)
    for z in (1.042,1.127):
        cube(0,-.725,z,.468,.003,.005,'E69647')
    for i in range(8):
        t=i*tau/8
        ball(.027*sin(t),-.728,1.084+.016*cos(t),.011,.004,.018,gold,(0,t,0))
    ball(0,-.731,1.084,.012,.004,.012,cream)
    cube(0,-1,.436,.626,.648,.1,wood,.03)
    # Woven runner and plaid detail across a red tablecloth.
    cube(0,-2.01,.587,2.12,2.02,.145,wood,.036)
    cube(0,-2.01,.664,2.13,2.02,.028,red,.01)
    for i in range(-9,10):
        cube(i*.11,-2.01,.679,.015,2.01,.001,'A51E29')
        cube(0,-2+i*.11,.68,2.106,.015,.001,'A51E29')
        cube(0,-2+i*.11+.013,.681,2.106,.002,.001,'D95639')
    for side in [-1,1]:
        for i in [-1,0,1]:
            cube(side*(.27+i*.013),-2.01,.682,.005 if i else .011,2.01,.001,gold)
    def dish(x,y,r):
        cyl(x,y,.695,r*.8,.024,'C6894D')
        cyl(x,y,.709,r*.982,.016,'E8C193')
        cyl(x,y,.722,r,.019,'FFFDEE')
        ring(x,y,.733,r*.955,.004,gold)
        ring(x,y,.735,r*.78,.004,'F8D68A')
        ring(x,y,.734,r*.74,.003,'FFF9E7')
    if place_set:
        dish(0,-1.66,.187)
    for d in [-1,1]:
        a=d*.224
        rod((a,-1.752,.695),(a,-1.561,.695),.009,'B3B7C6')
        if d==-1:ball(a,-1.773,.696,.026,.044,.007,'DEE2EE')
        else:
            cube(a,-1.747,.696,.043,.023,.01,'DEE2EE')
            for i in range(4):cube(a-.018+.012*i,-1.775,.696,.006,.046,.008,'DEE2EE')
    for x,y,h in [(-.454,-1.22,.23),(-.374,-1.33,.156),(.468,-1.3,.271)]:
        cyl(x,y,.703,.066,.037,'D68B34')
        cyl(x,y,.717+h/2,.043,h,'FFCF80')
        ball(x,y,.737+h,.013,.013,.034,white)
        light(x,y,.76+h,4.2,'FFAE52',.093)
    # Wax-covered Edam and a wedge
    dish(.437,-1.642,.168)
    ball(.476,-1.615,.824,.124,.124,.12,'C01719')
    cyl(.47,-1.61,.943,.031,.004,gold)
    cube(.375,-1.723,.767,.114,.08,.066,'FFCF52',.014,(0,0,.38))
    # Ham with lattice glaze, pineapple, and cherries
    dish(-.445,-1.684,.186)
    ball(-.438,-1.68,.794,.148,.13,.099,'B5471F')
    for side in (-1,1):
        for i in range(-3,4):
            a=i*.193
            s=(1-a*a)**.5
            wire([(-.438+.148*(a+s*sin(t))*.707,-1.68+.13*side*(a-s*sin(t))*.707,
                    .794+.099*s*cos(t)) for t in (j*.11 for j in range(-13,14))],.004,'E68739')
    ring(-.434,-1.681,.892,.045,.012,'FFCE48')
    ball(-.434,-1.681,.901,.021,.021,.018,red)
    for i in range(3):ball(-.31+.018*i,-1.657-.024*i,.787,.022,.076,.057,'E57A52',(0,.41,0))
    x,y=-.194,-2.206
    dish(x,y,.26)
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
    for i in range(81):
        a,t=rand(.011,.198),rand(0,tau)
        u,v,w=x+a*cos(t),y+a*sin(t),.844-.074*(a/.235)**2
        cube(u,v,w,.006,.042,.005,cream,0,(0,.19,t))
    for i in range(10):
        a,t=(.157 if i%2 else .087),i*tau/10
        u,v,w=x+a*cos(t),y+a*sin(t),.85-.074*(a/.235)**2
        cyl(u,v,w,.026,.016,'A91820')
        cyl(u,v,w+.008,.023,.002,'EA472F')

    dish(.283,-2.185,.202)
    for row in range(3):
        for i in range(4-row):
            v=-2.279+i*.048+row*.024
            z=.754+row*.041
            rod((.181,v,z),(.397,v+.062,z),.024,pick(['F99732','FFCD74','D9702C']))
            rod((.179,v,z),(.184,v+.001,z),.019,'B55621')
            rod((.177,v,z),(.183,v+.002,z),.013,'E18B38')

def tree(x,y):
    cyl(x,y,.18,.061,.35,wood)
    cyl(x,y,.103,.172,.204,red)
    cyl(x,y,.174,.18,.047,gold)
    # Tapering, layered fir boughs. The lights wrap around the actual silhouette.
    for j in range(5):
        z=.286+j*.262
        r=.537-j*.064
        mesh=bpy.data.meshes.new("fir")
        verts=[(x,y,z+.596)]
        for k in range(40):
            a=k*tau/40
            verts.append((x+r*cos(a),y+r*sin(a),z+.079*(k%2)))
        mesh.from_pydata(verts,[],[(0,k+1,(k+1)%40+1) for k in range(40)])
        place(mesh,(0,0,0),['0B4C36','166648','14563E','278052','17613A'][j])
        pts=[]
        for k in range(29):
            a=pi*k/28
            q=r*(.803+.12*sin(a))
            xx,yy,zz=x+q*cos(a),y-q*sin(a),z+.142-.08*sin(a)
            pts.append((xx,yy,zz))
            if k%2==1:
                ball(xx,yy,zz,.017,.017,.017,pick([white,bright,'FF5B26!']))
            if k%6==2:
                ball(xx,yy-.024,zz-.086,.047,.047,.052,pick([gold,red,'C8202C','C84516']))
                ball(xx-.014,yy-.061,zz-.058,.011,.009,.01,cream)
                cyl(xx,yy-.025,zz-.029,.015,.016,gold)
            if k%11==1:light(xx,yy-.04,zz+.03,2.6,'FFBC51',.11)
        wire(pts,.007,'C7954A')
    pts=[(x+(.179 if i%2==0 else .09)*sin(pi*i/5),y,1.926+(.179 if i%2==0 else .09)*cos(pi*i/5)) for i in range(10)]
    for k in range(10):
        tri([pts[k],pts[(k+1)%10],(x,y-.073,1.926)],white if k%2 else bright)
    light(x,y-.086,1.906,14,'FFA735',.19)
    for a,b,w,h,col,s in [(.186,-.35,.32,.273,red,gold),(-.196,-.486,.27,.173,cream,red),(.103,-.604,.16,.153,'15897B',cream),(.469,-.286,.186,.19,gold,red)]:
        cube(x+a,y+b,h/2,w,w,h,col,.009)
        cube(x+a,y+b,h-.036,w+.017,w+.017,.066,col,.005)
        cube(x+a,y+b,h*.5,.046,w+.02,h+.004,s)
        cube(x+a,y+b,h*.5,w+.02,.046,h+.004,s)
        for side in [-1,1]:
            ball(x+a+.039*side,y+b,h+.023,.051,.021,.016,s,(0,-side*.37,0))

def clock(x,z,r):
    for i,col in enumerate([deep,wood,gold,cream]):
        rod((x,.68,z),(x,.615-i*.009,z),r*(1-i*.049),col)
    for i in range(12):
        t=i*tau/12
        ball(x+.72*r*sin(t),.579,z+.72*r*cos(t),.009,.004,.014,deep,(0,t,0))
    rod((x,.571,z),(x-.05,.571,z+r*.56),.007,ink)
    rod((x,.57,z),(x-.006,.57,z+r*.41),.012,ink)
    ball(x,.558,z,.019,.007,.019,red)

def landscape(x,z):
    for i,col in enumerate([deep,wood,gold,cream,'B35D3F']):
        cube(x,.703-i*.021,z,1.027-i*.049,.054,.73-i*.049,col,.008)
    for i,col in enumerate(['E97340','FFA356','FFBF5E','FBD695','FFDD7E','B65B2D']):
        cube(x,.58,z+.086-i*.042,.828,.019,.045,col)
    ball(x+.173,.563,z+.044,.098,.006,.098,'FFDD84*')
    for i in range(4):
        xx=x-.299+.183*i
        tri([(xx-.112,.55,z-.119),(xx+.149,.55,z-.119),(xx+.045,.55,z+rand(-.041,.043))],pick(['3C4443','78553B','49574D']))
    cube(x,.534,z-.193,.828,.036,.14,'2A5959')
    for j in range(14):
        cube(x+rand(.08,.23),.508,z-rand(.133,.241),rand(.024,.1),.007,.005,gold)
    rod((x-.311,.489,z-.257),(x-.227,.489,z+.044),.012,deep)
    for j in range(9):
        t=j*2.61
        ball(x-.227+.065*sin(t),.476,z+.044+.064*cos(t),.021,.009,.081,'1C392E',(0,t,0))

def door():
    # Closed walnut front door with raised fielded panels and turned brass hardware.
    for j,col in enumerate([deep,wood,'B66A39',deep,'7E3F2B']):
        cube(0,.608-j*.04,1.127-.016*j,1.236-j*.055,.098,2.255-j*.032,col,.014)
    cube(0,.457,2.231,1.309,.196,.074,wood,.016)
    for a in [-.228,.228]:
        for z,h in [(.537,.766),(1.517,.951)]:
            for i,col in enumerate([deep,'B06A3F','774129','A35731',wood]):
                cube(a,.397-.012*i,z,.407-i*.032,.067,h-i*.033,col,.007)
    for z in [.202,1.007,1.916]:
        cyl(-.52,.409,z,.022,.129,'AB7636')
    cube(.404,.342,1.048,.079,.045,.23,'9A652E',.011)
    for z in [.992,1.112]:
        rod((.404,.322,z),(.404,.287,z),.028,gold)
    ball(.404,.262,1.113,.044,.044,.044,'E6B45E')
    cube(.404,.282,.99,.01,.016,.024,deep)
    cube(0,.399,.025,.978,.034,.028,'FFB55A*')
    light(.084,.321,.075,2,'FFCC74',.201)
    # Woven banig mat, bare for the pair of slippers.
    cube(0,-.104,.011,1.164,.81,.021,'842920',.008)
    for j in range(41):
        y=-.484+j*.019
        cube(0,y,.024,1.086,.018,.008,'E0A058' if j%3 else 'C1713F')
    for k in range(-10,11):
        cube(k*.05,-.104,.028,.013,.77,.003,'BD7443')
        for sign in [-1,1]:
            y=-.104+sign*.346
            cube(k*.05,y,.031,.034,.038,.003,'99372E',0,(0,0,.785))
    for s in [-1,1]:
        cube(s*.496,-.104,.033,.018,.741,.003,red)
        cube(s*.467,-.104,.033,.007,.741,.003,red)
    window(-1.041,.708,1.66,1.467)
    parol(-.844,.177,1.72,.211)
    evergreen(.232,2.808,3.67,.425)
    plant(-.84,.119,0,.446)
    # Hall rack with two pairs of everyday shoes tucked under its top.
    for x in [.674,1.232]:
        for y in [-.02,.337]:
            cube(x,y,.333,.042,.042,.632,wood,.007)
    for z in [.091,.35,.653]:
        cube(.951,.151,z,.651,.452,.054,wood,.009)
        cube(.951,-.079,z,.623,.015,.011,'DFA054')
    for z,col in [(.121,'361E1B'),(.379,'376168')]:
        for x in [.783,.924]:
            ball(x,.122,z+.054,.068,.161,.058,col)
            ball(x,.202,z+.091,.062,.076,.071,col)
            ball(x,.203,z+.135,.041,.047,.03,ink)
            ball(x,.125,z+.018,.072,.166,.018,'B09572')
    plant(.951,.169,.68,.243)
    clock(.897,1.764,.218)

def other_room(name):
    if name=='sala':
        window(-.826,1.033,1.743,1.554)
        sofa(.814)
        landscape(.551,1.676)
        tree(-.762,-.079)
        clock(-.066,2.213,.156)
        evergreen(.107,2.883,3.639,.445)
        parol(.952,.256,2.245,.142)
        # Handwoven oval rug leaves a clear stage for the actor.
        for j,col in enumerate([deep,'944331','FFB96D','B55A37','E49054','D6A05A','985032']):
            ball(.017,-1.332,.005+j*.001,1.544-.051*j,.894-.035*j,.005,col)
    else:
        door()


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

def build(output,capture=None):
    global sc
    name='mesa' if output=='handa' else output
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats.clear()
    shapes.clear()
    rng.seed(87344)
    sc=bpy.context.scene
    sc.render.resolution_x,sc.render.resolution_y=1080,1920
    sc.render.resolution_percentage=150 if os.getenv('FINAL_SETS') else 100
    sc.render.image_settings.file_format='JPEG'
    sc.render.image_settings.quality=95
    _setup_eevee(sc,int(os.getenv('ROOM_SAMPLES',12)),bloom=(.91,.060,6),gtao_distance=.43)
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.view_settings.exposure=-.79
    sc.world=bpy.data.worlds.new('sala')
    sc.world.color=(.077,.114,.213)
    camera=bpy.data.cameras.new(name)
    ob=bpy.data.objects.new(name,camera)
    sc.collection.objects.link(ob)
    sc.camera=ob
    d,h,angle,focal={'mesa':(3.55,1.50,.222,1120),'sala':(4.62,1.44,.079,1070),'pinto':(4.22,1.36,.079,1080)}[name]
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
    if name=='pinto':
        for j in range(11):
            for k in range(-4,5):
                cube(k*.461,.546-j*.461,-.041,.458,.458,.079,'A17757' if (j+k)%2 else 'E7B982',.004)
    for j in range(0 if name=='pinto' else 32):
        for k in range(-2,2):
            cube(k*1.024-.37*(j%2)+.316,.636-j*.163,-.043,1.021,.161,.079,pick(['D48145','AD5E32','C87644','BA6C39']),.003)

    if name=='mesa':
        window(-.291,1.47,1.728,1.593)
        parol(-.439,.224,1.763,.274)
        shelves(.93)
        evergreen(.105,2.372,2.72,.302)
        supper(output!='handa')
    else:
        other_room(name)
    light(-1.34,-1.94,2.564,132,'FFD29A',1.61,(0,-.32,.84))
    light(1.67,-1.67,2.364,83,'FFB75D',1.731,(0,.211,1.231))
    light(-.638,.207,1.518,47,'508EFF',.537)
    light(.47,-.462,2.156,18,'FFB543',.416)
    if name=='mesa':
        light(.155,-1.39,1.892,14,'FFF3DC',.772,(0,-1.46,.69))
        sc.view_settings.exposure=-1.34
    if capture:
        return capture(sc,output)
    sc.render.filepath=str(out/(output+'.jpg'))
    bpy.ops.render.render(write_still=True)

for name in os.getenv('UP_SET','mesa,handa,sala,pinto').split(','):
    if name:build(name)
