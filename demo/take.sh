#!/bin/sh
# Records the film and encodes it. Runs detached on the render box: ./go.sh [seconds]
FF=/home/node/w/node_modules/ffmpeg-static/ffmpeg
cd /home/node/lo/demo && rm -rf f out && mkdir -p out
node film-rec.mjs "https://captain-loaders.vercel.app/film?rec=1&v=$(date +%s)" f "${1:-46}" 30 > film.log 2>&1
$FF -loglevel error -y -framerate 30 -i f/%05d.jpg -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -r 30 -movflags +faststart out/loaders-16x9.mp4
$FF -loglevel error -y -i out/loaders-16x9.mp4 -vf "fps=0.5,scale=480:-1,tile=4x6" -frames:v 1 -q:v 3 out/sheet.jpg
echo TAKE_DONE >> film.log
