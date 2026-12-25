#!/bin/bash
set -e; cd "$(dirname "$0")"; export JAVA_TOOL_OPTIONS=; J=/usr/lib/android-sdk/platforms/android-23/android.jar; O=tmp/apk; rm -rf $O android/assets; mkdir -p $O/cls android/assets release
node build.mjs android/assets
aapt package -f -M android/AndroidManifest.xml -S android/res -A android/assets -I $J -F $O/a.apk -0 arsc -0 woff2 --min-sdk-version 23 --target-sdk-version 34
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath $J -d $O/cls $(find android/src -name '*.java') 2>&1 | grep -v -i warning || true
dalvik-exchange --dex --min-sdk-version=23 --output=$O/classes.dex $O/cls
(cd $O && aapt add -k a.apk classes.dex >/dev/null); zipalign -f -p 4 $O/a.apk $O/b.apk
[ -f android/kotonoha.jks ] || keytool -genkeypair -keystore android/kotonoha.jks -storepass:file android/keystore.pass -alias game -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Kotonoha Island" 2>/dev/null
apksigner sign --ks android/kotonoha.jks --ks-pass file:android/keystore.pass --min-sdk-version 23 --out release/KotonohaIsland-4.1.apk $O/b.apk
apksigner verify --verbose --min-sdk-version 23 release/KotonohaIsland-4.1.apk | head -5; zipalign -c 4 release/KotonohaIsland-4.1.apk && echo aligned; aapt dump badging release/KotonohaIsland-4.1.apk | grep -E "package|sdk|targetSdk|launchable|application-label:"; ls -la release/KotonohaIsland-4.1.apk
