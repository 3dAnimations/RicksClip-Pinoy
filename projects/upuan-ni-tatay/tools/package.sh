#!/usr/bin/env bash
# Only call after reviewing and approving the master locally. No network actions.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd -P)"
cd "$here/../../../../.."
project="$(dirname "$here")"
slug="Ang-Upuan-Ni-Tatay"
dest="Vids/Final/$slug"
extras="$dest/Extras"
master="$project/renders/final-1080p30.mp4"
[[ -f "$project/renders/reels.txt" && -s "$master" && ! "$master" -ot "$project/renders/reels.txt" ]] || exit 1
mkdir -p "$extras"
if [[ ! -s "$extras/Thumbnail.png" || "$here/cover.mjs" -nt "$extras/Thumbnail.png" ]]; then
    node "$here/cover.mjs"
fi
ffmpeg -y -v error -i "$extras/Thumbnail.png" -q:v 2 -frames:v 1 "$extras/Cover.jpg"
cp "$project/data/Caption.txt" "$extras/Caption.txt"
cp Narration/upuan-ni-tatay/narration.srt "$extras/$slug.srt"
ffmpeg -y -v error -i "$master" -map 0:v -map 0:a -c:v libx264 -crf 22 -threads 9 \
    -preset veryfast -pix_fmt yuv420p -c:a copy -movflags +faststart "$project/renders/share.mp4"
[[ "$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$project/renders/share.mp4")" == "3150" ]]
cp "$project/renders/share.mp4" "$extras/$slug-Share-1080p30.mp4"
cp "$master" "$dest/$slug-1080p30.mp4"
cmp "$master" "$dest/$slug-1080p30.mp4"
echo "Saved to $dest"
