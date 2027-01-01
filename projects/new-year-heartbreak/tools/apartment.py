"""New Year's Eve. Standalone Eevee backgrounds, or build(name, callback) for camera bakes."""
import bpy, os, runpy
from math import pi, tau, cos, sin
from pathlib import Path

project = Path(__file__).resolve().parents[1]
out = project / 'renders' / 'sets'
out.mkdir(parents=True, exist_ok=True)
# Use the house prop library without triggering its standalone render.
old = dict(os.environ)
os.environ.update(UP_SET='', FINAL_SETS='1')
art = runpy.run_path(str(project.parent/'upuan-ni-tatay'/'tools'/'home.py'))['cube'].__globals__
for key in ('UP_SET', 'FINAL_SETS'):
    if key in old: os.environ[key] = old[key]
    else: os.environ.pop(key, None)
for key in 'cube ball cyl rod wire tri place ring parol shelves plant light linear material rand pick'.split():
    globals()[key] = art[key]
wood, ink, gold, deep = 'B76639', '191537', 'F8C266', '402338'
palette = ['EE6A65', 'FFC65F', '6DDCC5', 'C276B8', 'EF9BA6']
bulbs = ['FFBD6A!', 'FFE8A8!', 'FF916F!', 'FFD480!', '83E7FF!']

def garland(y, height, span, dip, slope=0, flags=False):
    def point(u):
        return ((u-.5)*span,y-.125*sin(u*pi),height-dip*sin(pi*u)+slope*(u-.5))
    wire([point(j/72) for j in range(73)],.004,ink)
    count = int(span/(.204 if flags else .124))
    for j in range(count):
        u=(j+.5)/count
        x,b,z = point(u)
        if flags:
            a,c = point(u-.44/count),point(u+.44/count)
            tip = x+.015,b-.025,z-rand(.131,.178)
            tri([a,c,tip],palette[j%5])
            wire([a,tip,c],.002,'FFDCA9')
        else:
            drop=rand(.017,.056)
            cyl(x,b,z-drop*.5,.007,drop,deep)
            ball(x,b,z-drop-.014,.017,.017,.022,bulbs[j%5])
            if j%5==2:light(x,b-.018,z-.046,2.3,'FFB65A',.087)

def panoramic_window(x,w,floor,top):
    h=top-floor
    z=.5*(floor+top)
    for j,col in enumerate([deep,wood,'DE9452',ink]):
        cube(x,.704-j*.029,z,w+.18-j*.05,.043,h+.18-j*.05,col,.012)
    # Cobalt night over violet haze and orange light pollution near the horizon.
    sky='14123C*'
    cube(x,.578,z,w,.018,h,sky)
    nt=material(sky).node_tree
    xyz=nt.nodes.new('ShaderNodeTexCoord')
    axis=nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation='EASE'
    steps=[(0,'F18D66'),(.25,'B04774'),(.45,'513D8C'),(.75,'23215B'),(1,'131943')]
    elements=ramp.color_ramp.elements
    for i,(pos,c) in enumerate(steps):
        e=elements[i] if i<2 else elements.new(pos)
        e.position=pos
        e.color=(*linear(c),1)
    nt.links.new(xyz.outputs['Generated'],axis.inputs[0])
    nt.links.new(axis.outputs[2],ramp.inputs[0])
    nt.links.new(ramp.outputs[0],nt.nodes.get('Emission').inputs[0])
    for i in range(90):
        r=rand(.001,.004)
        ball(x+rand(-.49,.49)*w,.564,floor+h*rand(.26,.996),r,.002,r,pick(['F9CEAA*','AC95FA*','FFFAC9*']))
    # Three overlapping rows of high-rises and condo windows in varying depths.
    for k,n in enumerate([19,15,12]):
        d=.546-.043*k
        for j in range(n):
            a=x+((j+.5)/n-.5)*w
            ww=w/n
            roof=rand(.20-.05*k,.373-.077*k)*h
            col=pick([['48326A*','654280*'],['291E50*','352961*'],['100D36*','211847*']][k])
            cube(a,d,floor+.5*roof,ww*1.005,.019,roof,col)
            if (j+3*k)%4==1:
                cube(a,d,floor+roof,.56*ww,.011,.045,col)
                cyl(a,d,floor+roof+.049,.003,.109,col)
                ball(a,d,floor+roof+.106,.004,.004,.004,'FF524F!')
            for row in range(int((roof-.01)/.04)):
                for i in range(3):
                    if rand(0,1)<.47: continue
                    cube(a+ww*(i-1)*.264,d-.012,floor+roof-.024-row*.04,
                         ww*.085,.005,.014,pick(['FFAB79*','DA9946*','9689E5*','91BAEF*','C26A84*']))
    # Stained narra, open central bay, fluted side curtains gathered at the waist.
    for side in [-1,1]:
        a=x+side*w*.5
        cube(a,.394,z,.038,.07,h+.071,wood,.009)
        cube(a-side*.014,.355,z,.006,.024,h+.019,gold,.002)
        for i in range(7):
            d=(i-3)*.037
            m=a+side*d*.32
            end=a+side*(d-.036)
            high=a+side*(d-.039)
            wire([(high,.342,top+.058),(high,.338,top-.162),
                  (m,.324,floor+h*.35),(end,.329,floor+.045+rand(-.006,.009))],
                 .029,['622947','A53958','DC4960','B83755'][i%4])
        cube(a,.284,floor+h*.35,.153,.048,.044,gold,.017)
        ball(a-side*.022,.255,floor+h*.35,.021,.018,.023,'F2A435')
    cube(x,.412,floor-.027,w+.26,.336,.076,wood,.014)
    cube(x,.25,floor-.026,w+.206,.019,.009,gold,.004)
    rod((x-w*.5-.17,.298,top+.061),(x+w*.5+.17,.298,top+.061),.018,gold)
    # Small succulents and colored stub candles along the window ledge.
    for a in [-.34,.292,.374]:
        plant(x+a*w,.355,floor+.012,rand(.083,.123))

def midnight_plate():
    # Repurpose the modelled ham, Edam, spaghetti, lumpia and fork. The
    # tablecloth changes to deep peacock blue with a gold herringbone border.
    colors={'BE243B':'164764','A51E29':'113458','D95639':'356783','9F4A29':'783244'}
    def table_cube(*args,**kwargs):
        return cube(*args[:6],colors.get(args[6],args[6]),*args[7:],**kwargs)
    art['cube']=table_cube
    try: art['supper'](True)
    finally: art['cube']=cube
    for s in [-1,1]:
        for i in range(32):
            x=s*.308
            y=-1.056-i*.06
            wire([(x,y+.022,.684),(x+s*.023,y,.684),(x,y-.022,.684)],.002,gold)
    # Fruit for luck and loose metallic confetti. The plate stays clear for the phone.
    x,y=.036,-2.67
    cyl(x,y,.706,.241,.034,'2C8595')
    cyl(x,y,.727,.235,.017,'F5DEB0')
    ring(x,y,.737,.226,.006,gold)
    for j in range(12):
        a=tau*j/(8 if j<8 else 4)
        r=.159 if j<8 else .074
        u,v=x+r*cos(a),y+r*sin(a)
        h=.799 if j<8 else .866
        ball(u,v,h,.061,.061,.066,['D22547','FDA027','E2DF47','C62432','FF8124'][j%5])
        cyl(u,v,h+.066,.003,.021,wood)
        ball(u+.018,v,h+.064,.032,.012,.008,'599834',(0,-.29,a*.7))
    # A few red grapes around the citrus, with leaves on the visible edges.
    for i in range(17):
        a=tau*(i+3.5)/32
        u,v=x+.196*cos(a),y+.213*sin(a)
        h=.774+.007*(i%2)
        ball(u,v,h,.02,.02,.023,pick(['AA2866','6A2246','A02551']))
        ball(u-.01,v-.01,h+.012,.003,.003,.004,'D887A4')
    for i in range(8):
        a=tau*i/8
        u,v=x+.194*cos(a),y+.21*sin(a)
        ball(u,v,.758,.069,.021,.014,'66833E',(0,.025,1.51+a))
    light(.13,-3.12,1.23,7,'FFDFBE',.504,(0,-2.6,.77))
    for j in range(176):
        x,y=rand(-.66,.66),rand(-2.68,-1.03)
        if abs(x)<.201 and y>-1.87: continue
        cube(x,y,.686,.008,.024,.001,pick(palette),0,(0,0,rand(-pi,pi)))
    # Glaze glints and parsley sprigs over the pineapple ham.
    for sign in [-1,1]:
        for i in range(5):
            a=sign*(.42+i*.077)+.7
            ball(-.438+.109*cos(a),-1.68+.096*sin(a),.864,.011,.011,.012,'7C3327')
    for i in range(7):
        a=i*.25-2.13
        u,v=-.441+.15*cos(a),-1.68+.138*sin(a)
        ball(u,v,.746,.021,.01,.008,pick(['57AE63','73A636']),(0,.19,a))
        if i%2: ball(u,v,.753,.012,.012,.012,'EB3527')
    # Gold foil blowout, striped mouthpiece and curled paper tube.
    x,y=.119,-1.105
    for i in range(6):
        rod((x-.018*i,y-.014*i,.702),(x-.018*(i+1),y-.014*(i+1),.702),.012,[gold,'D23C5B'][i%2])
    for i in range(7):
        a=x-.108-.009*i
        b=y-.084-.007*i
        rod((a,b,.715),(a-.009,b-.007,.715),.013+i*.003,[gold,'41C5B5'][i%2])
    for i in range(7):
        a=i*.016
        wire([(x-.171,y-.136,.712),(x-.183+sin(i)*.037,y-.171,.726+a*.37),
              (x-.215+sin(i)*.061,y-.183,.727)],.0035,pick(palette))

def balloons(x,y,z,sign):
    for j,(u,v,c) in enumerate([(0,0,'E97863'),(.143,.229,'E2B060'),(.188,-.03,'41ABAD')]):
        a,b,h=x+sign*u,y+.089*j,z+v
        ball(a,b,h,.132,.124,.164,c,(0,sign*.14*j,0))
        ball(a-.042,b-.111,h+.068,.024,.006,.034,'FFD7C4',(0,.37,0))
        ball(a,b,h-.166,.017,.014,.011,c)
        wire([(a,b,h-.166),(a+sign*.013,b,h-.196),
              (x+sign*.07,y-.052,z-.641),(x+sign*.078,y-.04,z-.806)],.002,'FFF6CA')

def living_room():
    art['sofa'](.73)
    shelves(-1.28)
    plant(1.364,-.73,0,.524)
    plant(-1.397,-.402,0,.369)
    balloons(-1.054,.091,1.932,-1)
    balloons(1.12,-.624,1.744,1)
    # Blue woven mat with embroidered radial petals.
    for j,col in enumerate([deep,'AA3A5C','E78A4F','FEC467','AA3A5C','177682','2D445B']):
        ball(0,-1.43,.007+j*.0015,1.689-.037*j,1.083-.029*j,.006,col)
    for j in range(42):
        t=j*tau/42
        x,y=1.38*cos(t),-1.43+.823*sin(t)
        ball(x,y,.023,.054,.019,.002,'DAB566',(0,0,t))
        ball(x,y,.026,.018,.009,.002,'B54360')
    for j in range(87):
        x,y=pick([-1,1])*rand(.45,1.31),rand(-2.8,-.42)
        z=.024 if (x/1.67)**2+((y+1.43)/1.063)**2<1 else .002
        cube(x,y,z,.017,.049,.002,pick(palette),0,(0,0,rand(-pi,pi)))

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
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=art['sc']=bpy.context.scene
    art['mats'].clear()
    art['shapes'].clear()
    art['rng'].seed(1012027)
    sc.render.resolution_x,sc.render.resolution_y=1080,1920
    sc.render.resolution_percentage=int(os.getenv('NY_SIZE',100))
    sc.render.image_settings.file_format='JPEG'
    sc.render.image_settings.quality=97
    _setup_eevee(sc,int(os.getenv('NY_SAMPLES',16 if name=='mesa' else 8)),bloom=(.84,.092,6.5),gtao_distance=.51)
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.view_settings.exposure=-.97
    sc.world=bpy.data.worlds.new('Midnight')
    sc.world.color=(.055,.067,.166)
    camera=bpy.data.cameras.new(name)
    ob=bpy.data.objects.new(name,camera)
    sc.collection.objects.link(ob)
    sc.camera=ob
    d,h,angle,focal={'mesa':(4.04,1.68,.209,1140),'sala':(5.14,1.52,.072,988),'bintana':(3.31,1.56,-.047,1032)}[name]
    camera.sensor_fit='VERTICAL'
    camera.sensor_height=24
    camera.lens=focal/960*24
    ob.location=(0,-d,h)
    ob.rotation_euler=(pi/2-angle,0,0)
    cube(0,.825,1.87,7,.137,4,art['wall'])
    for i in range(-13,14):
        cube(i*.242,.709,.395,.236,.092,.79,'694355',.008)
    for z,c,col in [(.084,.141,deep),(.809,.084,wood),(.871,.018,gold),(3.033,.145,wood),(2.903,.058,gold)]:
        cube(0,.683,z,7,.179,c,col,.007)
    cube(0,0,3.188,7.95,9,.132,'622F3C')
    for j in range(16):
        cube((j-8)*.38,-.883,3.071,.061,4.215,.126,'8D543F',.01)
    for j in range(34):
        for k in range(-2,2):
            cube(k*1.148-.37*(j%2)+.316,.634-j*.173,-.044,1.144,.171,.085,pick(['BC6D3F','9A4B3A','B1623C','AB5947']),.004)
    panoramic_window(0,1.951,1.01,2.64)
    parol(-.735,.112,2.063,.178)
    garland(.189,2.783,3.29,.489,.183)
    garland(-.041,2.994,3.541,.405,-.249,True)
    if name=='mesa':
        midnight_plate()
        shelves(1.39)
        light(.187,-1.65,2.12,21,'FFDEAA',.764,(0,-1.41,.77))
    elif name=='sala':
        living_room()
    else:
        plant(-.878,-.424,0,.567)
        plant(.777,-.16,0,.398)
        shelves(1.44)
    light(-1.44,-1.871,2.66,116,'FFBB7C',1.46,(0,-.321,.761))
    light(1.514,-1.78,2.484,91,'FF8F81',1.528,(0,.21,1.177))
    light(.589,.17,1.812,53,'6B7EFF',.439)
    light(-.564,.198,1.316,23,'7F58F1',.37)
    light(.245,-.972,2.366,14,'FFC65F',.335)
    if capture: return capture(sc,name)
    sc.render.filepath=str(out/(name+'.jpg'))
    bpy.ops.render.render(write_still=True)

if __name__=='__main__':
    for name in os.getenv('NY_SETS','mesa,sala,bintana').split(','):
        if name: build(name)
