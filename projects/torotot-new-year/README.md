# Torotot ra?

Ricks Clip storyboard R1. A 26.4 s family comedy using the original uploaded Bisaya soundtrack. The letters after a shot number mark samples of the same action. The cartoon roles are fictional, since most voices are off screen.

Use the project root for the commands below. The original audio and transcript are under `Narration/torotot-new-year/`. Keep the AAC file and its pauses intact. If it is missing locally, extract the audio stream from the supplied clip using `ffmpeg -n -i INPUT.mp4 -map 0:a:0 -c:a copy Narration/torotot-new-year/original.m4a`.

- `bash tools/render.sh torotot-new-year check` builds the character module, samples the starts, ends and key poses, and checks repeatability.
- `bash tools/render.sh torotot-new-year storyboard` generates the cast, 22 frames, three ordered sheets and a self-contained HTML review player in `Vids/Revision/torotot-new-year/`. The individual files are in the project's `review/frames`. The player uses the original AAC with responsive stills. Select any panel to seek.
- To rebuild the 3D backgrounds, run `ROOM_SAMPLES=16 bash tools/blender.sh -b --factory-startup -t 8 -y --python-exit-code 1 -P studio/ricks-clip/projects/torotot-new-year/tools/partyroom.py`. The production setting defaults to 32 samples.

The recording drives speech amplitude at 30 fps. The timestamp file identifies whose mouth to animate and marks each breath and laugh. The punchline begins at 14.255 s and the horn folds at the first laugh at 15.331 s. The review player shows individual poses with the word captions.

## Approved animation

Use `bash tools/render.sh torotot-new-year final` from the root. To rebuild the sound after a cue edit, run this project's `tools/mix.py` first with a Python installation containing NumPy and SciPy. The mix uses the local Foley library and the supplied recording. If no WAV mix is present, the full build invokes the mixer automatically. Set `MIX_PYTHON` to the Python executable if needed.

The build uses Eevee for the three 32-sample room angles, the Ricks Clip rig for transparent poses, Blender's sequencer for depth, camera motion and transitions, and FFmpeg for glow, captions and H.264/AAC. The final video and subtitle file are under `Vids/Final/Torotot-sa-New-Year/`. The full build needs around 6 GB of temporary space. During a render session use `STAGE=compose` only when the transparent cards are current, or `STAGE=mux` when every composited PNG is available.

Run `python3 studio/ricks-clip/tools/study/qa_motion.py Vids/Final/Torotot-sa-New-Year/Torotot-sa-New-Year-1080p30.mp4` with OpenCV and NumPy. Verify stream starts, duration, frame count, captions, audio peak level and dialogue timing against the source. Keep the original recording for any future revisions.
