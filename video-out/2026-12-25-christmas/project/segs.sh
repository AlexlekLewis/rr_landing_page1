G="eq=contrast=1.07:saturation=1.22:gamma=1.04,vibrance=intensity=0.12"
i=0; run(){ ffmpeg -nostdin -v error -y -threads 2 -ss $2 -i src/$1 -vf "fps=25,$4,scale=1080:1920:flags=lanczos+accurate_rnd,unsharp=5:5:0.45,$G${5:+,$5},format=yuv420p" -frames:v $3 -an -c:v libx264 -crf 10 -preset fast seg/$(printf %02d $6).mp4; }
run m1607.mp4 1 75 crop=608:1080:985:0 "eq=saturation=.78:brightness=.02" 0 &
run m1609.mp4 4.15 38 crop=608:1080:0:0 "" 1 &
run m1632.mp4 5.05 37 crop=608:1080:900:0 "" 2 & wait
run m2185.mp4 4.2 38 crop=608:1080:560:0 "" 3 &
run m1631.mp4 3.35 37 crop=608:1080:900:0 "" 4 &
run m2178.mp4 2.6 38 crop=608:1080:560:0 "" 5 & wait
run m2183.mp4 0.55 37 crop=608:1080:560:0 "" 6 &
run m2186.mp4 3.35 38 crop=608:1080:560:0 "" 7 &
run m1622.mp4 1.3 28 crop=608:1080:520:0 "" 8 & wait
run huddle.mov 6 28 crop=1215:2160:1100:0 "" 9 &
run appeal.mov 1.5 56 crop=680:1208:230:712 "" 10 &
ffmpeg -v error -y -f lavfi -i color=black:s=1080x1920:r=25 -frames:v 290 -c:v libx264 -crf 10 -pix_fmt yuv420p seg/11.mp4 & wait
for f in seg/??.mp4; do echo "file '$PWD/$f'"; done > c.txt; ffmpeg -v error -y -f concat -safe 0 -i c.txt -c copy bg.mp4; ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 bg.mp4
