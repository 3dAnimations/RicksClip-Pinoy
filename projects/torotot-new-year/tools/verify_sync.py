"""Compare the exported speech and caption timing to the original on the source clock."""
import json
from pathlib import Path
import subprocess
import sys
import numpy as np

project = Path(__file__).resolve().parents[1]
narration = project.parents[3] / 'Narration' / project.name
video = Path(sys.argv[1])
events = json.loads((narration / 'voice-timing.json').read_text())

def read_audio(file):
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(file),'-map','0:a:0',
                                   '-ar','12000','-ac','1','-f','f32le','-'])
    return np.frombuffer(raw, '<f4').astype(float)

# Correlate each original event against the encoded file in a +/- 75 ms window.
source = read_audio(narration / 'original.m4a')
encoded = np.pad(read_audio(video),900)
offsets = []
for e in events:
    start = int(e['s'] * 12000)
    end = int(e['e'] * 12000)
    x = source[start:end]
    y = encoded[start:end+1800]
    n = 1 << (len(x)+len(y)-1).bit_length()
    scores = np.fft.irfft(np.fft.rfft(x[::-1],n)*np.fft.rfft(y,n),n)[len(x)-1:len(y)]
    energy = np.cumsum(np.r_[0,y*y])
    scores /= np.sqrt((energy[len(x):]-energy[:-len(x)]) * np.dot(x,x)+1e-15)
    offsets.append((int(np.argmax(scores))-900)/12)
print('Audio events',len(events),'max lag in ms',max(map(abs,offsets)))
assert max(map(abs,offsets)) < 5, offsets

def frame(time):
    h,m,s = time.split(':')
    return round((int(h)*3600+int(m)*60+float(s))*30)

captions = [None]*792
for line in (project/'data/captions.ass').read_text().splitlines():
    if not line.startswith('Dialogue:'):
        continue
    fields=line.split(',',9)
    start,end=map(frame,fields[1:3])
    assert start<end<=792
    for i in range(start,end):
        assert captions[i] is None
        captions[i]=fields[-1].split('}')[-1]

for i,actual in enumerate(captions):
    t=i/30
    current=[e for e in events if not e['w'].startswith('[') and e['s']<=t<e['e']+.074]
    wanted=max(current,key=lambda e:(e['e']>t,e['who']!='laugh',e['s']),default=None)
    assert actual==(wanted['w'] if wanted else None),(i,actual,wanted)
print('Caption coverage verified over 792 frames, including the laugh and overlapping speech.')
