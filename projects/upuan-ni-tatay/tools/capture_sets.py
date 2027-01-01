"""Bake multi-view Eevee lighting and export evaluated Blender triangles to the shot renderer."""
import os,sys,bpy,numpy as np,json,runpy
from pathlib import Path
tools=Path(__file__).resolve().parent
project=tools.parent
out=project/'renders'/'geometry'
out.mkdir(exist_ok=True,parents=True)
os.environ.update(UP_SET='',CHURCH_ONLY='')
os.environ['FINAL_SETS']='1'

def export(scene,name):
    bpy.context.view_layer.update()
    camera=scene.camera
    matrix=np.diag([1.,-1.,-1.,1.])@np.asarray(camera.matrix_world.inverted())
    deps=bpy.context.evaluated_depsgraph_get()
    mesh_cache={}
    positions=[];triangles=[];count=0
    for ob in scene.objects:
        if ob.type not in {'MESH','FONT','CURVE'} or ob.hide_render:continue
        obj=ob.evaluated_get(deps)
        if not obj.material_slots:continue
        mat=obj.material_slots[0].material
        if mat.blend_method=='BLEND':continue
        key=ob.data if ob.type=='MESH' else ob
        if key not in mesh_cache:
            mesh=obj.to_mesh()
            verts=np.empty(len(mesh.vertices)*3,dtype='f')
            mesh.vertices.foreach_get('co',verts)
            face=np.empty(len(mesh.loop_triangles)*3,dtype=np.int32)
            mesh.loop_triangles.foreach_get('vertices',face)
            mesh_cache[key]=(verts.reshape(-1,3),face.reshape(-1,3))
            obj.to_mesh_clear()
        verts,face=mesh_cache[key]
        transform=matrix@np.asarray(ob.matrix_world)
        xyz=verts@transform[:3,:3].T+transform[:3,3]
        c=int(mat.name[:6],16)
        idx=np.empty((len(face),4),dtype=np.int32)
        idx[:,:3]=face+count
        idx[:,3]=c
        count+=len(verts)
        positions.append(xyz);triangles.append(idx)
    v=np.concatenate(positions).astype('f')
    mesh=np.concatenate(triangles)
    with open(out/(name+'.bin'),'wb') as fh:
        np.array([len(v),len(mesh)],np.int32).tofile(fh)
        v.tofile(fh)
        mesh.tofile(fh)
    focal=camera.data.lens*960/camera.data.sensor_height
    half={'mesa':.27,'handa':.27,'sala':.5,'pinto':.48,'simbahan':2.85,'eskinita':2.44}[name]
    (out/(name+'.json')).write_text(json.dumps(dict(focal=focal,baseline=half,triangles=len(mesh))))
    print('Scene',name,len(v),len(mesh),focal,flush=True)
    if os.getenv('GEOMETRY_ONLY'):return
    scene.render.resolution_x,scene.render.resolution_y=1712,1920
    scene.render.resolution_percentage=100
    camera.data.sensor_height*=1.18
    scene.eevee.taa_render_samples=6
    base_x=camera.location.x
    for eye,sign in [('left',-1),('right',1)]:
        scene.render.filepath=str(out/(name+'-'+eye+'.jpg'))
        if Path(scene.render.filepath).is_file() and not os.getenv('REFRESH_VIEWS'):continue
        camera.location.x=base_x+sign*half
        bpy.ops.render.render(write_still=True)

for kind,names in [('home',['mesa','handa','pinto','sala']),('church',['eskinita','simbahan'])]:
    mod=runpy.run_path(str(tools/(kind+'.py')),run_name='set_capture')
    for name in names:
        if name in os.environ.get('SCENES',' '.join(names)).split():mod['build'](name,export)
