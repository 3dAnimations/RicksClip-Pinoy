# Ang Upuan ni Tatay

Ricks Clip R3, a 105-second family story in portrait format. The MP3 from Josh is the timing reference. The opening shows a glimpse of the finished table, then returns to the preparation. The chair stays empty. The video call belongs to an earlier Christmas. The frame at the table and the untouched slippers return at the end.

Use the repository root for these commands.

1. Run `python3 Narration/upuan-ni-tatay/align.py` to rebuild 269 word cues, 54 phrases, SRT and ASS with the untrimmed recording. The original filename and measured levels are in the narration manifest.
2. Run `bash tools/render.sh upuan-ni-tatay check` to rebuild the cartoon bundle, sample the shot boundaries and check the rendered key poses.
3. Run `bash tools/render.sh upuan-ni-tatay storyboard` for the 52 numbered panels. The 50 midpoint stills and 2 action details follow the cues in `web/timeline.js`. Each still in `review/frames` and each contact sheet is 1080 × 1920. The review folder under `Vids/Revision/upuan-ni-tatay` contains the cast, five sheets and an offline HTML player. The player uses compact copies of the stills, the original audio and the Lilita One font.
4. Run `node studio/ricks-clip/projects/upuan-ni-tatay/tools/check-player.mjs` to check the embedded MP3, captions, stills, seeks and navigation.

The included 3D environments are ready to use. Rebuild them if needed with `bash tools/blender.sh -b --factory-startup -t 8 -y --python-exit-code 1 -P studio/ricks-clip/projects/upuan-ni-tatay/tools/home.py` and the equivalent command for `church.py`. Use `UP_SET=handa` to rebuild the bare place setting alone.

## R3 animation and sound

The cartoons use the approved cast. `web/film.js` calls the supper, journey and emotion rigs and draws the inserts. `web/boards.js` is the board viewer. Each shot has a moving perspective camera. Blender Eevee builds and lights the rooms, street and church. `tools/capture_sets.py` exports their evaluated triangles and offset light views. `tools/stage.cpp` computes visibility for each camera frame. The foreground includes the characters, hand-held props and practical lights. The composite keeps the captions separate from the eight-frame dissolves.

Use the project's Blender and Chrome installers, FFmpeg with libass, Node, a C++17 compiler and Python with NumPy, OpenCV and SciPy. Set `FILM_PYTHON` if the interpreter is outside PATH. Keep Josh's original take and the selected Alex Crichton track in their local narration and music folders.

```bash
p=studio/ricks-clip/projects/upuan-ni-tatay
python3 "$p/tools/mix.py"
bash tools/render.sh upuan-ni-tatay final
python3 "$p/tools/audit.py"
python3 studio/ricks-clip/tools/study/qa_motion.py "$p/renders/final-1080p30.mp4"
node "$p/tools/cover.mjs"
bash "$p/tools/package.sh"
```

The master uses the original voice, timed Foley and the local recording of “Merry Christmas, i miss you”. After any alignment change, copy `Narration/upuan-ni-tatay/captions.ass` to `data/captions.ass` in this project before rendering. The audit checks all word cues against the decoded video and compares each five-second window to the source recording. It also writes both midpoint sheets under `Vids/Revision/upuan-ni-tatay`.

For an interrupted render, `RESUME=1 node "$p/tools/layers.mjs"` finishes missing actor frames. With both frame passes complete, `STAGE=encode bash tools/render.sh upuan-ni-tatay final` recomposites and encodes. Use `RESUME_REELS=1` only when continuing that same encode with unchanged inputs. A full build regenerates all five reels. Packaging places the two MP4s, cover, thumbnail, post copy and SRT under `Vids/Final/Ang-Upuan-Ni-Tatay`. No publishing runs in this pipeline.
