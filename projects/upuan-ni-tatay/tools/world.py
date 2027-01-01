"""Reconstruct the 3D stage and sample it at the current camera position."""
import ctypes as ct
import json, math
from pathlib import Path
import numpy as np
import cv2
work=Path(__file__).resolve().parents[1]/'renders'
geo=work/'geometry'
lib=ct.CDLL(str(work/'stage.so'))
ptr=ct.c_void_p
lib.init.argtypes=(ct.c_char_p,ct.c_int,ct.c_int)
lib.init.restype=ptr
lib.camera.argtypes=(ptr,ct.c_int,ct.c_int,ct.c_float,ct.c_float,ptr)
lib.render.argtypes=(ptr,ptr,ptr)
lib.release.argtypes=(ptr,)
cv2.setNumThreads(1)

class World:
    def __init__(self,name,w=1080,h=1920):
        self.name=name
        self.w,self.h=w,h
        self.mesh=lib.init(bytes(geo/(name+'.bin')),w,h)
        if not self.mesh:raise ValueError(name)
        params=json.loads((geo/(name+'.json')).read_text())
        self.f=params['focal']
        self.views=[]
        dx=params['baseline']
        for location,x,expand in [(work/'sets'/(name+'.jpg'),0,1),(geo/(name+'-left.jpg'),-dx,1.18),(geo/(name+'-right.jpg'),dx,1.18)]:
            data=cv2.imread(str(location))
            if data is None:raise ValueError(location)
            self.views.append(data)
            a,b,_=data.shape
            lib.camera(self.mesh,b,a,x,self.f*a/(960*expand),data.ctypes.data)
    def __del__(self):
        if getattr(self,'mesh',None):lib.release(self.mesh)
    def render(self,cam):
        lens=(ct.c_float*8)(cam['x'],cam['y'],cam['z'],cam['f']*self.w/540,
                            cam['cx']*self.w/540,cam['cy']*self.h/960,math.cos(cam['roll']),math.sin(cam['roll']))
        rgb=np.empty((self.h,self.w,3),dtype=np.uint8)
        lib.render(self.mesh,lens,rgb.ctypes.data)
        return rgb
if __name__=='__main__':
    from time import perf_counter
    import sys
    for name in sys.argv[1:]:
        w=World(name)
        dx=json.loads((geo/(name+'.json')).read_text())['baseline']
        anchor={'mesa':2.4,'sala':3.85,'pinto':3.9,'simbahan':11,'eskinita':10,'handa':2.4}[name]
        t=perf_counter()
        for i in range(7):
            x=dx*(i-3)/3*.85
            pic=w.render(dict(x=x,y=0,z=0,f=w.f,cx=270+w.f*x/anchor,cy=480,roll=0))
            if i in [0,3,6]: cv2.imwrite(str(work/(name+str(i)+'.jpg')),pic)
        print(name,(perf_counter()-t)/7,flush=True)
