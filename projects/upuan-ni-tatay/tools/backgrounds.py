"""Render each moving camera against mesh geometry in parallel, including dissolve handles."""
from world import World,work,json,cv2,np
import multiprocessing as mp
import os,time,sys
dest=work/'environment'
dest.mkdir(exist_ok=True)
tracks=json.loads((work/'plan.json').read_text())
sc=None
def draw(job):
    global sc
    i,lo,hi=job
    s=tracks[i]
    name=s['name']
    if sc is None or sc.name!=name:
        sc=None
        sc=World(name)
    for f in range(lo,hi):
        filepath=dest/('%s-%04d.jpg'%(s['key'],f))
        if os.getenv('RESUME') and filepath.exists():continue
        cam=s['frames'][f-s['start']]
        pic=sc.render(cam)
        if cam['blur']>1:
            small=cv2.resize(pic,(540,960),interpolation=cv2.INTER_AREA)
            pic=cv2.resize(cv2.GaussianBlur(small,(0,0),cam['blur']*.6),(1080,1920))
        else:
            pic=cv2.GaussianBlur(pic,(3,3),max(.57,cam['blur']))
        if cam['dark']>.001:
            pic=cv2.convertScaleAbs(pic,alpha=1-cam['dark'],beta=cam['dark']*23)
        ok=cv2.imwrite(str(filepath),pic,[cv2.IMWRITE_JPEG_QUALITY,95])
        if not ok:raise IOError(filepath)
    return hi-lo
if __name__=='__main__':
    jobs=[]
    for s in sorted(tracks,key=lambda shot:shot['name']):
        if sys.argv[1:] and s['key'] not in sys.argv[1:]:continue
        for lo in range(s['start'],s['end'],14):jobs.append((s['i'],lo,min(lo+14,s['end'])))
    now=time.time()
    n=0
    with mp.get_context('fork').Pool(int(os.getenv('BG_JOBS',7))) as pool:
        for i,count in enumerate(pool.imap_unordered(draw,jobs)):
            n+=count
            if i%15==0 or i==len(jobs)-1:print(n,'background frames in %.1f seconds'%(time.time()-now),flush=True)
