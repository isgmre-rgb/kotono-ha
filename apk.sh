#!/bin/bash
set -eo pipefail; cd "$(dirname "$0")"; export JAVA_TOOL_OPTIONS=; J=/usr/lib/android-sdk/platforms/android-23/android.jar; O=tmp/apk; rm -rf $O android/assets; mkdir -p $O/cls android/assets release
# 何もつけないと、いままでのアプリ (鍵は android/)。APK_ID と APK_LABEL をつけると、並べて入れられる別のアプリになる (鍵は KEYDIR)
KEYDIR=${KEYDIR:-android}; OUT=${OUT:-release/KotonohaIsland-6.6.apk}; R=android/res; X=()
[ -f "$KEYDIR/kotonoha.jks" ] || { echo "署名鍵がありません: $KEYDIR/kotonoha.jks"; exit 1; }
node build.mjs android/assets
if [ -n "$APK_ID" ]; then R=$O/res; cp -r android/res $R; sed -i "s|<string name=\"app\">[^<]*|<string name=\"app\">$APK_LABEL|" $R/values/v.xml; X=(--rename-manifest-package "$APK_ID"); fi
aapt package -f -M android/AndroidManifest.xml -S $R -A android/assets -I $J -F $O/a.apk -0 arsc -0 woff2 --min-sdk-version 23 --target-sdk-version 34 "${X[@]}"
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath $J -d $O/cls $(find android/src -name '*.java') 2>&1 | grep -v -i warning || true
dalvik-exchange --dex --min-sdk-version=23 --output=$O/classes.dex $O/cls
(cd $O && aapt add -k a.apk classes.dex >/dev/null); zipalign -f -p 4 $O/a.apk $O/b.apk
apksigner sign --ks "$KEYDIR/kotonoha.jks" --ks-pass file:"$KEYDIR/keystore.pass" --min-sdk-version 23 --out "$OUT" $O/b.apk
apksigner verify --verbose --min-sdk-version 23 "$OUT" | head -5; zipalign -c 4 "$OUT" && echo aligned; aapt dump badging "$OUT" | grep -E "package|sdk|targetSdk|launchable|application-label:"; ls -la "$OUT"
