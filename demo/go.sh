#!/bin/sh
cd /home/node/lo/demo && rm -f film.log && (setsid nohup ./take.sh "$1" > take.out 2>&1 < /dev/null &)
