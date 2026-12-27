#!/bin/zsh
# auto.sh port lang width [from] [to] → plays it and prints the result
D=$(mktemp -d); "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-first-run --user-data-dir=$D/p --window-size=1000,900 --timeout=560000 --virtual-time-budget=${6:-3000000} --dump-dom "http://127.0.0.1:$1/tools/run/w.html?w=$3&h=${7:-844}&u=lang=$2%26do=auto%26test=fast%26from=${4:-1}%26to=${5:-99}" 2>/dev/null | grep -A40 "RESULT" | head -40
