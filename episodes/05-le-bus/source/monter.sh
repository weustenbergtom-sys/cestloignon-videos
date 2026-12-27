ffmpeg -v error -y -f concat -safe 0 -i liste.txt -i son.m4a -map 0:v -map 1:a -c copy -movflags +faststart -metadata title="Le bus toujours en panne" ep05-le-bus.mp4
