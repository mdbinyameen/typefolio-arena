#!/bin/sh
set -eu
assets=typefolio-android/app/src/main/assets
cp league.woff2 FONT-LICENSE.txt index.html styles.css app.js arena.js rules.js pokemon-data.js sw.js manifest.webmanifest icon-*.png "$assets/"
cp icon-maskable.png typefolio-android/app/src/main/res/drawable/app_icon.png
grep -q '@drawable/app_icon' typefolio-android/app/src/main/AndroidManifest.xml
# WebView draws through its own padding. Inset the parent instead so touch
# coordinates and rendered pixels start below the status bar and cutout.
activity=$(find typefolio-android/app/src/main/java -name MainActivity.java -print -quit)
test -n "$activity"
sed -i 's/web\.setOnApplyWindowInsetsListener(/findViewById(android.R.id.content).setOnApplyWindowInsetsListener(/;s/web\.requestApplyInsets();/findViewById(android.R.id.content).requestApplyInsets();/' "$activity"
grep -q 'android.R.id.content).setOnApplyWindowInsetsListener' "$activity"
sed -i -E "s/versionCode [0-9]+/versionCode 340/;s/versionName '[^']*'/versionName '3.4.0'/" typefolio-android/app/build.gradle
# A distinct installation keeps the old debug app and its private collection intact.
# Never change this ID between releases. Retain the Java namespace and WebView origin.
sed -i -E 's/applicationId ["\x27][^"\x27]+["\x27]/applicationId "com.typefolio.companion.stable"/' typefolio-android/app/build.gradle
grep -Fq 'applicationId "com.typefolio.companion.stable"' typefolio-android/app/build.gradle
sed -i -E 's/android:label="[^"]+"/android:label="PokéQuest Stable"/' typefolio-android/app/src/main/AndroidManifest.xml
cp tests/smoke-test.cjs typefolio-android/tests/
cp README.md typefolio-android/
node typefolio-android/tests/smoke-test.cjs
zip -q -r PokeQuest-Arena-Android-Studio.zip typefolio-android -x '*/build/*' '*/.gradle/*' '*/local.properties' '*/.idea/*' '*/.DS_Store'
