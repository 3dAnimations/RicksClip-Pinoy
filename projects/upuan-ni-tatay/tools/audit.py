"""Inspect the actual master. Verify timed words, audio drift and every shot midpoint."""
from pathlib import Path
from subprocess import check_output
import json
import sys
import cv2
import numpy as np
from scipy.signal import correlate

project = Path(__file__).resolve().parents[1]
work = project/'renders'
root = project.parents[3]
master = Path(sys.argv[1]) if len(sys.argv)>1 else work/'final-1080p30.mp4'
review = root/'Vids/Revision/upuan-ni-tatay'
review.mkdir(parents=True,exist_ok=True)
source = root/'Narration/upuan-ni-tatay'
words = json.loads((source/'words-refined.json').read_text())
shots = json.loads((work/'plan.json').read_text())
marks = {(s['a']+s['b'])//2:s['key'] for s in shots}
cues = [line for line in (project/'data/captions.ass').read_text().splitlines()
        if line.startswith('Dialogue:')]
assert len(cues) == len(words) == 269 and len(marks) == 50
def stamp(s):
    h,m,s=map(float,s.split(':'))
    return h*3600+m*60+s
sample = {}
for cue,word in zip(cues,words):
    start,end=map(stamp,cue.split(',')[1:3])
    assert abs(word['s']-start) <= .006 and abs(word['e']-end) <= .081,word
    assert r'\pos(540,1664)' in cue and cue.split('}')[-1] == word['w'],word
    f=round((start+end)*15)
    assert start <= f/30 < end
    sample[f]=word['w']
assert len(sample)==len(words)
print('Caption timings match all',len(cues),'word cues',flush=True)

def mono(path):
    return np.frombuffer(check_output(['ffmpeg','-v','error','-i',path,'-vn',
        '-ac','1','-ar','12000','-f','f32le','-']),'<f4')

original, delivered = mono(source/'original.mp3'),mono(master)
lags=[]
for start in range(0,105,5):
    a,b=start*12000,min((start+5)*12000,len(original))
    delay=correlate(delivered[a:b],original[a:b],method='fft').argmax()-(b-a-1)
    lags.append(int(delay))
print('Peak absolute speech offset, ms:',round(max(map(abs,lags))/12,3),'over',len(lags),'blocks',flush=True)
assert max(map(abs,lags)) < 12000/30
# Compare glyphs against an independent libass print on black, including all reel joins.
frames = sorted(sample)
select = '+'.join('eq(n\\,'+str(f)+')' for f in frames)
graph = (f"select='{select}',ass={project.relative_to(root)}/data/captions.ass:"
         'fontsdir=studio/ricks-clip/tools/fonts,crop=1080:240:0:1544,format=gray')
raw = check_output(['ffmpeg','-v','error','-f','lavfi','-i','color=black:s=1080x1920:r=30:d=105',
    '-vf',graph,'-fps_mode','passthrough','-f','rawvideo','-'],cwd=root)
targets = np.frombuffer(raw,np.uint8).reshape((len(sample),240,1080))
video = cv2.VideoCapture(str(master))
results=[]
panels=[]
n=0
cv2.setNumThreads(1)
while video.grab():
    if n in sample or n in marks:
        ok,pic = video.retrieve()
        assert ok and pic.shape == (1920,1080,3)
        if n in marks:
            panels.append(cv2.resize(pic,(216,384),interpolation=cv2.INTER_AREA))
        if n in sample:
            expected=targets[len(results)]>235
            assert expected.sum() > 100
            ink=cv2.cvtColor(pic[1544:1784],cv2.COLOR_BGR2GRAY)
            results.append((float(np.mean(ink[expected]>200)), n, sample[n]))
    n+=1
video.release()
assert n==3150 and len(panels)==50 and len(results)==269
print('Minimum white glyph coverage:',sorted(results)[:4])
for i in range(2):
    grid=np.vstack([np.hstack(panels[r:r+5]) for r in range(25*i,25*(i+1),5)])
    assert cv2.imwrite(str(review/f'R3-{i+1:02d}.jpg'),grid,[cv2.IMWRITE_JPEG_QUALITY,96])
print('Decoded',n,'frames, inspected',len(results),'word midpoints and',len(panels),'shots')
assert min(results)[0]>.96
