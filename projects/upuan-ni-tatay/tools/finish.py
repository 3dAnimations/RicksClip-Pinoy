"""Composite the animated cast and lit 3D sets, then dissolve whole exposures."""
import argparse
from collections import deque
from concurrent.futures import ThreadPoolExecutor
import ctypes as ct
import json
from pathlib import Path
import subprocess as sp
import cv2
import numpy as np

PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT.parents[3]
WORK = PROJECT / 'renders'
SHOTS = json.loads((WORK / 'plan.json').read_text())
N = SHOTS[-1]['b']
assert N == 3150 and SHOTS[0]['a'] == 0
cv2.setNumThreads(1)
over = ct.CDLL(str(WORK / 'composite.so')).composite
over.argtypes = (ct.c_void_p, ct.c_void_p, ct.c_int)
over.restype = None
edits = [(s['key'], None, 0) for s in SHOTS for _ in range(s['a'], s['b'])]
for prev, curr in zip(SHOTS, SHOTS[1:]):
    assert prev['b'] == curr['a'] and prev['end'] - curr['start'] == 8
    for j in range(8):
        x = (j + .5) / 8
        edits[curr['start'] + j] = (prev['key'], curr['key'], x*x*(3-2*x))


def exposure(key, f):
    stem = f'{key}-{f:04d}'
    stage = cv2.imread(str(WORK / 'environment' / (stem+'.jpg')))
    card = cv2.imread(str(WORK / 'cards' / (stem+'.png')), cv2.IMREAD_UNCHANGED)
    if stage is None or card is None or stage.shape != (1920,1080,3) or card.shape != (1920,1080,4):
        raise ValueError('Missing or malformed layer for ' + stem)
    over(stage.ctypes.data, card.ctypes.data, 1080*1920)
    return stage


def frame(f):
    a, b, t = edits[f]
    first = exposure(a, f)
    if b is None:
        return first
    return cv2.addWeighted(first, 1-t, exposure(b, f), t, 0)


def sheet(where):
    for i in range(2):
        def panel(shot):
            f = {'mid':(shot['a']+shot['b'])//2, 'in':shot['a'], 'out':shot['b']-1}[where]
            return cv2.resize(exposure(shot['key'],f),(216,384),interpolation=cv2.INTER_AREA)
        with ThreadPoolExecutor(5) as pool:
            panels = list(pool.map(panel,SHOTS[i*25:i*25+25]))
        grid = np.vstack([np.hstack(panels[r:r+5]) for r in range(0,25,5)])
        cv2.imwrite(str(WORK/f'check-{where}-{i+1}.jpg'),grid,[cv2.IMWRITE_JPEG_QUALITY,95])


def segment(lo, hi, destination):
    tmp = destination.with_suffix('.tmp.mp4')
    ass = (PROJECT/'data/captions.ass').relative_to(ROOT)
    graph = ("[0:v]format=gbrp,split=2[base][glow];"
             "[glow]scale=270:480:flags=area,curves=all='0/0 0.6/0 0.85/0.28 1/1',"
             "gblur=sigma=5,scale=1080:1920[soft];"
             "[base][soft]blend=all_mode=screen:all_opacity=0.4,"
             "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p,"
             f"setpts=PTS+{lo},ass={ass}:fontsdir=studio/ricks-clip/tools/fonts,setpts=PTS-STARTPTS[v]")
    args = ['ffmpeg','-hide_banner','-v','error','-y','-filter_complex_threads','4',
            '-f','rawvideo','-pixel_format','bgr24','-video_size','1080x1920',
            '-framerate','30','-i','pipe:0',
            '-filter_complex',graph,'-map','[v]','-an','-fps_mode','passthrough',
            '-c:v','libx264','-crf','16','-preset','veryfast','-threads','7',
            '-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
            '-video_track_timescale','30000',str(tmp)]
    with sp.Popen(args,stdin=sp.PIPE,cwd=ROOT) as proc, ThreadPoolExecutor(6) as pool:
        pending = deque()
        for f in range(lo,hi+12):
            if f < hi:
                pending.append(pool.submit(frame,f))
            if f >= lo+12:
                proc.stdin.write(memoryview(pending.popleft().result()).cast('B'))
                if (f-11)%210 == 0:
                    print(f-11,'/',N,flush=True)
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError('Encoding failed')
    count = sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries',
                             'stream=nb_frames','-of','csv=p=0',tmp])
    assert int(count) == hi-lo
    tmp.replace(destination)


def finish(mix, resume=False):
    output = WORK/'final-1080p30.mp4'
    tmp = WORK/'r3-working.mp4'
    # Use integral-second reels to give libass exact onsets and the muxer exact splice times.
    # Audio is encoded once across the full film, avoiding AAC priming at joins.
    reels = []
    for lo in range(0,N,630):
        reel = WORK/f'reel-{lo:04d}.mp4'
        if not (resume and reel.exists()):
            segment(lo,min(N,lo+630),reel)
        # Some x264/MP4 builds omit the last frame's duration from the edit list.
        # Anchor the next reel at its exact frame number instead of trusting it.
        reels.extend((f"file '{reel.name}'", f"duration {min(630,N-lo)/30:.6f}"))
    manifest = WORK/'reels.txt'
    manifest.write_text('\n'.join(reels)+'\n')
    sp.run(['ffmpeg','-v','error','-y','-f','concat','-i',manifest,'-i',str(mix.resolve()),
            '-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k',
            '-ar','48000','-ac','2','-movflags','+faststart',tmp],check=True)
    stats = json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',tmp]))['streams']
    video, audio = stats
    assert int(video['nb_frames']) == N and video['avg_frame_rate'] == '30/1'
    assert all(abs(float(stream['duration'])-105) < .001 and float(stream['start_time']) == 0 for stream in stats)
    if output.exists() and not (WORK/'previous-v2.mp4').exists():
        output.rename(WORK/'previous-v2.mp4')
    tmp.replace(output)
    print(output)


if __name__ == '__main__':
    arg = argparse.ArgumentParser()
    arg.add_argument('mix',type=Path,nargs='?',default=WORK/'voiced-mix.wav')
    arg.add_argument('--sheet',choices=('in','mid','out'))
    arg.add_argument('--resume',action='store_true',help='Reuse completed reels from this render only')
    args = arg.parse_args()
    if args.sheet:
        sheet(args.sheet)
    else:
        finish(args.mix,args.resume)
