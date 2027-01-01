"""New Year's Manila skyline, a morning wake-up and two desk inserts. Blender 4.1/5.3 (dual Eevee setup)."""
import bpy, os, runpy
from math import sin,cos,pi,tau
from pathlib import Path
here=Path(__file__).resolve().parent
out=here.parent/'renders'/'sets'
out.mkdir(exist_ok=True,parents=True)
os.environ['UP_SET']=''
helpers=runpy.run_path(str(here.parents[1]/'upuan-ni-tatay/tools/home.py'))
h=helpers['cube'].__globals__
for key in 'ball rod cyl ring wire cube light plant pick rand rng material linear'.split():
    globals()[key]=h[key]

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

def stage(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    h['mats'].clear()
    h['shapes'].clear()
    rng.seed(1701)
    sc=h['sc']=bpy.context.scene
    sc.render.resolution_x,sc.render.resolution_y=1080,1920
    sc.render.resolution_percentage=110
    sc.render.image_settings.file_format='JPEG'
    sc.render.image_settings.quality=97
    _setup_eevee(sc,16,bloom=(.93,.064,6),gtao_distance=.26)  # 16 (was 8 on legacy Eevee): Next raytraced shadows need the extra samples
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.view_settings.exposure=-.52
    sc.world=bpy.data.worlds.new('hatinggabi')
    sc.world.color=(.103,.133,.25)
    cam=bpy.data.cameras.new(name)
    ob=bpy.data.objects.new(name,cam)
    sc.collection.objects.link(ob)
    sc.camera=ob
    cam.sensor_fit='VERTICAL'
    cam.sensor_height=24
    cam.lens=19.3
    cam.clip_end=150
    cam.clip_start=.015
    return sc

def sky(dawn):
    colors=['FFB473','FFD88A','F3827D','6089BF','3777B3'] if dawn else ['EB566E','A34A81','462968','171B4A','0C102E']
    dome=cube(0,75,2,95,1,116,'000041')
    nt=material('000041').node_tree
    coord=nt.nodes.new('ShaderNodeTexCoord')
    sep=nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1])
    for i,t in enumerate([.45,.51,.59,.75,.95]):
        e=ramp.color_ramp.elements[0] if not i else ramp.color_ramp.elements.new(t)
        e.position=t
        e.color=(*linear(colors[i]),1)
    glow=nt.nodes.new('ShaderNodeEmission')
    glow.inputs[1].default_value=1.85
    nt.links.new(coord.outputs['Generated'],sep.inputs[0])
    nt.links.new(sep.outputs['Z'],ramp.inputs[0])
    nt.links.new(ramp.outputs[0],glow.inputs[0])
    nt.links.new(glow.outputs[0],nt.nodes['Material Output'].inputs[0])
    if dawn:
        ball(-8,40,7,3,.8,3,'FFF3BA!')
    else:
        for _ in range(128):
            r=rand(.012,.046)
            ball(rand(-20,20),59,rand(5,49),r,r,r,pick(['FFC38F!','889DF7*','DFD2A3*']))
        ball(9,42,18,1.46,1,1.46,'FFE4BE!')
        ball(8.42,41.63,18.47,1.46,1,1.46,'26204F*')
    for i in range(12):
        xc,y,z=rand(-20,20),rand(35,47),rand(3,20)
        col=pick(['FFA98B*','F69092*','FFD593*']) if dawn else pick(['382365*','502566*','392255*'])
        for j in range(7):
            ball(xc+j*.95,y,z+rand(-.3,.3),rand(1,3),.56,rand(.3,.92),col)
    for k in range(3):
        step=2.44-.38*k
        for i in range(-8,9):
            x,y=i*step+.5*k,33-k*10+rand(0,2)
            z=rand(-1,6)-k*1.31
            if k==0 and i in [-3,2]: z+=4
            c=pick(['54406A*','683666*','4B3567*']) if k==0 else pick(['2D2047','312B53','272944','5C3A61'])
            cube(x,y,z-6,step*.98,1.45,12,c)
            cube(x,y,z+.07,.86,.74,.25,c)
            if i%3==0:
                rod((x+.22,y,z),(x+.22,y,z+1.33),.027,c)
                ball(x+.22,y,z+1.33,.041,.041,.048,'FF485A!')
            for j in range(9):
                for w in range(4):
                    if rand(0,1)<.58:continue
                    col=pick(['FF974E*','FFCE89!','FDA478*','97C3DB*','FEBD87*'])
                    if dawn and j%3:col='825A76'
                    cube(x+(w-1.5)*step*.21,y-.74,z-.4-j*.54,step*.112,.05,.227,col)

def terrace(sc,dawn):
    sc.camera.location=(0,-4.3,1.62)
    sc.camera.rotation_euler=(pi/2+.005,0,0)
    sky(dawn)
    # Corrugated roofs, water tanks, TV aerials, sagging neighbourhood cables.
    for i in range(-4,5):
        x=i*2.07
        y=5+.48*(i%3)
        z=rand(-1.51,-.24)
        cube(x,y,z-2.1,2.03,2.4,4.1,pick(['C26D4D','547984','7968A1']))
        for j in range(21):
            cube(x-.985+j*.099,y,z,.096,2.5,.072,'306176' if i%2 else 'AE4935',.024,(.16,0,0))
        for j in [-1,1]:
            cube(x+j*.47,y-1.21,z-.82,.58,.036,.7,'FFB067*')
            cube(x+j*.47,y-1.25,z-.82,.043,.06,.72,'2E233A')
        if i%2:
            cyl(x-.26,y,z+.36,.3,.77,'46859B')
            for k in [.12,.35,.62,.735]:ring(x-.26,y,z+k,.3,.023,'79ADBA')
            cyl(x-.26,y,z+.78,.18,.064,'242645')
        else:
            rod((x+.7,y,z),(x+.7,y,z+1.5),.019,'30273B')
            for k in range(3):rod((x+.36,y,z+1.47-k*.13),(x+1.05,y,z+1.47-k*.13),.014,'30273B')
    for j in range(3):
        wire([(i*.35,4.13,.6+.053*i+.006*i*i+j*.16) for i in range(-14,15)],.011,'21192F')
    for j in range(-5,6):
        cube(j*.395,-.46,-.051,.39,4,.096,'7A5256' if j%2 else '946852',.008)
    for j in range(-6,7):
        rod((j*.31,.73,.03),(j*.31,.73,.94),.021,'2C293D')
    for z in [.115,.87,.946]:cube(0,.73,z,4.25,.065,.057,'3A1C31',.008)
    cube(0,.73,.997,4.25,.134,.07,'AC5B32',.018)
    for side in [-1,1]:
        plant(1.13*side,.18,0,.47)
        plant(1.34*side,.32,0,.7)
    for top in [True,False]:
        coords=[(j*.149,.342 if top else .651,(3.29+.017*j*j if top else .89-.19*cos(j*.52))) for j in range(-12,13)]
        wire(coords,.01,'362640')
        for i,(x,y,z) in enumerate(coords):
            if top and i%2:continue
            cube(x,y,z-.046,.031,.035,.102,'393045')
            r=.05 if top else .028
            ball(x,y,z-.133 if top else z-.11,r,r,r*1.24,pick(['FFCC70!','FFD3A7!','FF8070!']) if not dawn else 'FFE59B')
    light(-1,2,5,990,'FF9F68' if dawn else '6280FF',3,(0,.1,.45))
    light(-1.1,-1.4,2.55,147,'FFAC56',1.85,(0,.6,.59))
    light(1.1,-.55,1.79,60,'F0679F' if not dawn else 'FFF7C6',1.13)
    if dawn:sc.view_settings.exposure=.41

def desktop(sc,dawn):
    sc.camera.location=(0,-.246,.891)
    sc.camera.rotation_euler=(.27,0,.035)
    for i in range(-5,6):
        x=i*.115
        cube(x,0,-.031,.114,1.81,.062,pick(['9F4A29','D48145','954A35','9F4A29']),.002)
        for j in range(35):
            a,b=x+rand(-.05,.05),rand(-.75,.75)
            wire([(a+.001*sin(t*.9+j),b+t*.031,.00018) for t in range(8)],rand(.0001,.00039),'955039')
    # Coffee and saucer, a book, lined envelope, tangerines and falling foil confetti.
    x,y=-.184,.266
    cyl(x,y,.013,.096,.013,'FFF0BF')
    ring(x,y,.018,.089,.0032,'C69057')
    cyl(x,y,.066,.067,.102,'138C91')
    ring(x,y,.117,.065,.004,'FFC958')
    cyl(x,y,.118,.062,.003,'47231E')
    ring(x,y,.12,.059,.0018,'D59458')
    wire([(x+.067+.035*sin(t*pi/19),y,.069+.031*cos(t*pi/19)) for t in range(20)],.008,'20A9A4')
    cube(.188,.313,.016,.202,.244,.03,'334563',.008,(0,0,-.31))
    cube(.188,.313,.028,.20,.243,.012,'FFE9C1',.004,(0,0,-.31))
    cube(.19,.313,.037,.201,.245,.006,'217875',.003,(0,0,-.31))
    for j in range(7):ring(.183,.314,.041,.021+j*.004,.00065,'F9AF36')
    cube(.188,.317,.049,.024,.283,.015,'DC5349',.007,(0,0,-.53))
    plant(.264,.041,.003,.079)
    for x,y in [(-.249,-.204),(-.184,-.269)]:
        ball(x,y,.049,.055,.055,.048,'FD8523')
        ball(x+.011,y,.096,.023,.007,.004,'69A344',(0,.17,.18))
    for j in range(92):
        x,y=rand(-.29,.29),rand(-.59,.5)
        if abs(x)<.134 and abs(y)<.284:continue
        if not dawn:cube(x,y,.001,.011,.022,.0007,pick(['F5B546','ED5E71','19C6CB','FFF1A7']),0,(0,0,rand(-3,3)))
    light(-.68,.288,.563,20 if dawn else 9,'FFDB93' if dawn else '9DB0FF',.042 if dawn else .37,(0,0,0))
    light(.42,.244,.432,12 if dawn else 6,'FFD696' if dawn else 'FE9463',.39,(.11,-.081,0))
    light(-.156,-.281,.141,1.8,'D378AB',.24)
    if dawn:
        for j in range(5):cube(j*.065-.53,.1,.345,.031,1.59,.023,'523035',0,(0,0,-.28))

def build(name,capture=None):
    s=stage(name)
    if name in ['desk','coffee']:desktop(s,name=='coffee')
    else:terrace(s,name=='araw')
    if capture:return capture(s,name)
    s.render.filepath=str(out/(name+'.jpg'))
    bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    for name in os.getenv('NY_PLATES','roof araw desk coffee').split():build(name)
