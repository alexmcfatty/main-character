#!/bin/bash
# Store screenshots from the real app in the simulator, filled with a made-up person's data (ios/tools/seed.js).
# Screens: name|JavaScript that opens it. Run after the tests, which build the app into /tmp/dd.
set -u
cd "$(dirname "$0")/../.."
D="${1:-iPhone 17 Pro Max}"; OUT=/tmp/shots; ID=com.alexmcfatty.staydelusional; mkdir -p $OUT
xcrun simctl boot "$D" 2>/dev/null; xcrun simctl bootstatus "$D" >/dev/null
xcrun simctl status_bar "$D" override --time "9:41" --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
APP=/tmp/dd/Build/Products/Debug-iphonesimulator/StayDelusional.app
xcrun simctl install "$D" "$APP"
xcrun simctl launch "$D" $ID >/dev/null; sleep 12; xcrun simctl io "$D" screenshot "$OUT/0-signin.png"
[ -f ios/tools/seed.js ] || exit 0
xcrun simctl uninstall "$D" $ID
rm -rf /tmp/seeded.app; cp -R "$APP" /tmp/seeded.app; python3 ios/tools/seed.py /tmp/seeded.app/www; codesign --force --deep -s - /tmp/seeded.app
xcrun simctl install "$D" /tmp/seeded.app
while IFS='|' read -r n js; do
  [ -z "$n" ] && continue
  xcrun simctl terminate "$D" $ID 2>/dev/null
  SIMCTL_CHILD_SD_JS="$js" xcrun simctl launch "$D" $ID >/dev/null; sleep 11
  xcrun simctl io "$D" screenshot "$OUT/$n.png"
done < ios/tools/screens.txt
ls -la $OUT
