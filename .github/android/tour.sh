#!/usr/bin/env bash
# Screenshot tour of the Android app on an emulator. Usage: tour.sh <apk> <out-dir>
# Pages are opened through the app's own deep links (studysprint://app/<path>).
set -u
APK="$1"; OUT="$2"; PKG=com.mocacad.studysprint
mkdir -p "$OUT"
adb install -r -g "$APK" || adb install -r "$APK"
adb shell settings put system screen_off_timeout 1800000
adb shell svc power stayon true

shot() { sleep "${2:-5}"; adb exec-out screencap -p > "$OUT/$1.png"; echo "shot $1"; }
open() { adb shell "am start -W -a android.intent.action.VIEW -d 'studysprint://app$1' $PKG" | grep -E "Status|Warning|Error" ; }

# Finds the writing area through the accessibility tree, then writes in it with an emulated stylus.
pad_box() {
  # The web view only exposes its page to the accessibility tree once asked, so dump until it shows up.
  for _ in 1 2 3; do
    adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1
    adb shell cat /sdcard/ui.xml | tr '>' '\n' > /tmp/ui-nodes.txt
    grep -q 'Work it out here\|Writing area' /tmp/ui-nodes.txt && break; sleep 2
  done
  local hit; hit=$(grep -m1 'Writing area' /tmp/ui-nodes.txt)
  if [ -n "$hit" ]; then echo "$hit" | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/'; return; fi
  # Otherwise anchor on the pad's header: the writing area sits right under it, about 260 px tall here.
  hit=$(grep -m1 'Work it out here' /tmp/ui-nodes.txt)
  [ -n "$hit" ] && echo "$hit" | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \4 2190 \4/' | awk '{print $1-20, $2+30, $1+1200, $2+270}'
}
calm() {  # closes system "not responding" dialogs and any open video before a stylus check
  adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS > /dev/null 2>&1
  adb shell input keyevent KEYCODE_ESCAPE; sleep 1
}
pen_write() {
  local box; box=$(pad_box); read -r L T R B <<< "$box"
  if [ -z "${B:-}" ]; then echo "writing area not found ($(wc -l < /tmp/ui-nodes.txt) nodes), using the usual spot"; L=870; T=690; R=2190; B=954; fi
  echo "writing area: $L $T $R $B"
  local top=$((T+22)) bot=$((B-22)) mid=$(((T+B)/2)) x=$((L+90))
  # "H": two long downstrokes (these were cut short before) and a crossbar, then a 7
  adb shell input stylus swipe $x $top $x $bot 700
  adb shell input stylus swipe $((x+110)) $top $((x+110)) $bot 700
  adb shell input stylus swipe $x $mid $((x+110)) $mid 400
  adb shell input stylus swipe $((x+200)) $top $((x+330)) $top 300
  adb shell input stylus swipe $((x+330)) $top $((x+240)) $bot 700
}

adb logcat -c
adb shell am start -n "$PKG/.MainActivity" > /dev/null
sleep 1.2; adb exec-out screencap -p > "$OUT/00-launch-screen.png"; echo "shot 00-launch-screen"
shot 01-launch 11
open "/?demo=1";                                   shot 02-today 6
open "/learn?subject=maths";                       shot 03-learn-maths
open "/learn?subject=physics";                     shot 04-learn-physics
open "/lesson?type=gaps&subject=maths&topic=number"; shot 05-lesson
open "/notes/maths-percentages";                   shot 06-note 8
adb shell input swipe 1200 1600 1200 400 600;      shot 07-note-scrolled 3
open "/review?subject=physics&topic=motion";       shot 08-flashcards
open "/notebook";                                  shot 09-notebook
# stylus strokes should draw; finger swipes should not (palm rejection)
adb shell input stylus swipe 700 900 1500 1100 400
adb shell input stylus swipe 700 1100 1500 900 400
adb shell input touchscreen swipe 700 1300 1500 1300 400
shot 10-notebook-ink 2
open "/focus";                                     shot 11-focus
open "/how-to-learn";                              shot 12-how-to-learn
open "/settings?preview-notify=1";                 shot 13-settings 4
sleep 8
adb shell cmd statusbar expand-notifications;      shot 14-notification-shade 3
adb shell cmd statusbar collapse
adb shell am start -W -n "$PKG/.WidgetPreviewActivity" > /dev/null 2>&1 && shot 15-widget 4
# links to other sites must open inside the app, not in Chrome
open "/how-to-learn?open-external=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Dy1JMaJ_OkWM"; shot 17-in-app-browser 12
adb shell dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity" | head -2
adb shell input keyevent KEYCODE_BACK; sleep 2
open "/learn?subject=urdu";                        shot 18-learn-urdu
# YouTube links play in the app's own focused player
open "/notes/maths-percentages?play=hzOb2GGHt0o";  shot 19-video-player 14
adb shell input keyevent KEYCODE_ESCAPE
# Paper 4 notes: drawn figures (bundled .webp), exam lines and arrow chains
open "/notes/physics-practical-timing";            shot 20-p4-physics-note 8
adb shell input swipe 1200 1500 1200 300 600;      shot 21-p4-physics-note-scrolled 3
open "/notes/chemistry-practical-cation-tests";    shot 22-p4-chemistry-note 8
open "/notes/cs-hardware";                         shot 23-cs-note-figure 8
# Dark mode, the sidebar, labs, the writing bar and the notification checklist
open "/learn?subject=physics&theme=dark";           shot 24-learn-dark 8
open "/notes/chemistry-practical-titration";       shot 25-lab-titration 8
adb shell input swipe 1200 1500 1200 500 600;      shot 26-lab-titration-scrolled 3
open "/notes/physics-practical-timing?theme=light"; shot 27-lab-pendulum 8
calm
open "/lesson?type=fresh&subject=physics&topic=practical-skills&reader=1"; shot 28-writing-bar 50
calm
adb shell input swipe 2450 1400 2450 900 500;      shot 28b-writing-bar-scrolled 3
pen_write;                                         shot 28c-stylus-writing 2
shot 28d-stylus-read 6
calm
open "/review?theme=dark";                         shot 31-review 8
adb shell input swipe 2450 1400 2450 1000 500;     sleep 2
pen_write;                                         shot 32-review-stylus 2
open "/settings";                                  shot 29-settings 6
adb shell input swipe 1200 1500 1200 300 600;      shot 30-settings-notifications 3
adb shell input keyevent KEYCODE_HOME;             shot 16-home 3

# JavaScript errors from the app's web view, printed to the job log only (not published)
echo "── app console errors ──"
adb logcat -d -v brief 'Capacitor/Console:*' 'Capacitor:W' 'AndroidRuntime:E' '*:S' | tail -80
ls -la "$OUT"
