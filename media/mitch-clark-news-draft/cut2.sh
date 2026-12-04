#!/bin/bash
set -e
cd "$(dirname "$0")"; M=..; mkdir -p parts2
ENC="-c:v libx264 -crf 19 -preset slow -pix_fmt yuv420p -r 30 -an"
V4K="scale=1920:-2,crop=1920:1080:0:(ih-1080)*0.30"
PIL="split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=30:5,eq=brightness=-0.15[bg];[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0"
seg() { local out=$1 src=$2 ss=$3 to=$4 vf=$5 ov=$6
  ffmpeg -nostdin -v error -y -ss $ss -to $to -i $src -loop 1 -i $ov -filter_complex \
   "[0:v]$vf,fps=30,setsar=1[v];[1]format=rgba[o];[v][o]overlay=0:0:shortest=1,fade=t=in:st=0:d=0.3" $ENC parts2/t.mp4
  local d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 parts2/t.mp4)
  ffmpeg -nostdin -v error -y -i parts2/t.mp4 -vf "fade=t=out:st=$(python3 -c "print($d-0.3)"):d=0.3" $ENC parts2/$out.mp4; }
cp parts/0.mp4 parts2/0.mp4
seg 1 $M/dl/img5605.mov 0 3.4 "$V4K" c1.png
seg 2 $M/dl/sess2.mov 0 1.7 "scale=1920:-2,crop=1920:1080:0:(ih-1080)*0.22,setpts=2*PTS" c2.png
seg 3 $M/dl/sess2.mov 11.6 14.2 "$PIL,setpts=1.3*PTS" c3.png
seg 4 $M/dl/pl1630.mp4 3.0 8.6 "scale=1920:1080" c4.png
seg 5 $M/dl/img2912.mov 1.6 3.6 "setpts=1.6*PTS,$PIL" c5.png
cp parts/5n.mp4 parts2/6.mp4
seg 7 $M/dl/pl1629.mp4 1.5 6.5 "scale=1920:1080" bug.png
cp parts/7.mp4 parts2/8.mp4
printf "file 'parts2/%s.mp4'\n" 0 1 2 3 4 5 6 7 8 > list2.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i list2.txt -f lavfi -i anullsrc=r=48000:cl=stereo -shortest -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -r 30 -c:a aac -b:a 128k -movflags +faststart mitch-clark-news-16x9.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 mitch-clark-news-16x9.mp4
