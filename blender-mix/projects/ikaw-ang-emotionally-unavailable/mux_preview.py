#!/usr/bin/env python3
"""Mux the Blender anim preview: estimated 1-word captions (Lilita One, y~840/960), Totoong Tayo bed, Python-SFX cues.
Run after anim_preview render: uv run --with numpy python3 mux_preview.py [--voice <mp3>]
Without --voice: music+SFX only (music-only preview). With --voice: voice ducked over music+SFX, captions retimed to voice length."""
import argparse, subprocess, pathlib, sys
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]  # blender-mix
AI = pathlib.Path.cwd()
VIDEO = HERE / "renders" / "preview_anim0001-0800.mp4"  # Blender appends the frame range (v2: 800 frames)
MUSIC = AI / "Music" / "Totoong tayo.mp3"
FONT = HERE.parents[2] / ".." / "ricks-clip" / "tools" / "fonts"  # unused (ass uses system font name)
SCRIPT = HERE / "script.txt"
TOTAL = 62.4  # estimated spoken seconds (164 words @ ~2.63 w/s)

def est_timings(words, total):
    wts = np.array([len(w) + 1 for w in words], float)
    durs = total * wts / wts.sum()
    starts = np.concatenate([[0.0], np.cumsum(durs)[:-1]])
    return list(zip(words, starts, starts + durs))

def ass_time(t):
    h = int(t // 3600); m = int((t % 3600) // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def write_ass(words, total, path, pairs=None):
    lines = [
        "[Script Info]", "ScriptType: v4.00+", "PlayResX: 540", "PlayResY: 960", "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: Cap,Lilita One,44,&H00FFFFFF,&H0000D4FF,&H00141010,&H64000000,0,0,0,0,100,100,0,0,1,3,1,2,20,20,96,1", "",
        "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    for w, a, b in (pairs if pairs else est_timings(words, total)):
        txt = w.replace("\\", "\\\\").replace("{", "(").replace("}", ")")
        lines.append(f"Dialogue: 0,{ass_time(a)},{ass_time(b)},{'Cap'},,0,0,0,,{txt}")
    path.write_text("\n".join(lines), encoding="utf-8")

def synth_sfx(path, dur=63.0):
    sr = 44100; n = int(sr * dur); y = np.zeros(n); rng = np.random.default_rng(7)
    def pop(t, f=520, g=0.5):
        i = int(t * sr); L = int(0.09 * sr); tt = np.arange(L) / sr
        env = np.exp(-tt * 60)
        y[i:i+L] += g * np.sin(2 * np.pi * f * tt) * env
    def whoosh(t, dur_s=0.55, g=0.35):
        i = int(t * sr); L = int(dur_s * sr); tt = np.arange(L) / sr
        x = rng.standard_normal(L)
        # crude bandpass via cumulative smoothing + envelope
        env = np.sin(np.pi * tt / dur_s) ** 2
        xs = np.convolve(x, np.ones(24) / 24, mode="same")
        y[i:i+L] += g * xs * env * 3.0
    for t in (4.6, 12.5, 22.0, 32.0, 46.0, 55.5): whoosh(t)
    for t in (12.6, 26.5, 46.2): pop(t)
    y = np.clip(y * 0.9, -1, 1)
    import wave, struct
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr)
        wf.writeframes(struct.pack(f"<{len(y)}h", *(y * 32767).astype(np.int16)))
    return path

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--voice"); ap.add_argument("--timings"); args = ap.parse_args()
    if not VIDEO.exists(): sys.exit(f"missing {VIDEO} — render anim_preview.py first")
    words = SCRIPT.read_text(encoding="utf-8").split()
    total = TOTAL
    if args.voice:
        import subprocess as sp, json
        dur = float(sp.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",args.voice],capture_output=True,text=True).stdout.strip())
        total = dur
    pairs = None
    if args.timings:
        import json as _json
        pairs = [(x["w"], float(x["s"]), float(x["e"])) for x in _json.loads(pathlib.Path(args.timings).read_text(encoding="utf-8"))]
        total = max(total, pairs[-1][2] + 0.3)
    ass = HERE / "renders" / "captions_est.ass"; write_ass(words, total, ass, pairs=pairs)
    sfx = HERE / "renders" / "sfx_preview.wav"; synth_sfx(sfx, total)
    out = HERE / "renders" / ("preview_voiced.mp4" if args.voice else "preview_music.mp4")
    fontdir = str((AI / "Skill/ricks-clip/tools/fonts").resolve())
    music_vol = 0.10 if args.voice else 0.16
    fc = f"[1:a]atrim=start=2.44:end={2.44+total:.2f},asetpts=PTS-STARTPTS,volume={music_vol},afade=t=in:st=0:d=1.5,afade=t=out:st={total-3:.1f}:d=3[music]"
    if args.voice:
        fc += f";[3:a]aresample=44100,loudnorm=I=-16:TP=-2:LRA=11[voice];[voice][music][2:a]amix=inputs=3:duration=first:normalize=0[mix];[mix]alimiter=limit=0.89[aout]"
        inputs = ["-i", str(VIDEO), "-i", str(MUSIC), "-i", str(sfx), "-i", args.voice]
    else:
        fc += ";[music][2:a]amix=inputs=2:duration=first:normalize=0[mix];[mix]alimiter=limit=0.89[aout]"
        inputs = ["-i", str(VIDEO), "-i", str(MUSIC), "-i", str(sfx)]
    pad = max(0.0, total - 66.6)  # only pad when the voice overruns the animation (v1 timeline)
    vf = (f"[0:v]tpad=stop_mode=clone:stop_duration={pad:.2f},ass={ass}:fontsdir={fontdir}[vout]" if pad > 0.05
          else f"[0:v]ass={ass}:fontsdir={fontdir}[vout]")
    cmd = ["ffmpeg","-y","-v","error", *inputs,
           "-filter_complex", f"{fc};{vf}",
           "-map","[vout]","-map","[aout]","-c:v","libx264","-crf","20","-preset","medium","-pix_fmt","yuv420p","-r","12","-c:a","aac","-b:a","160k","-movflags","+faststart", str(out)]
    print(" ".join(cmd)); subprocess.run(cmd, check=True)
    print("WROTE", out, "total", total)

if __name__ == "__main__":
    main()
