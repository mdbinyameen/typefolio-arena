#!/bin/sh
set -eu
assets=typefolio-android/app/src/main/assets
cp league.woff2 FONT-LICENSE.txt index.html styles.css app.js arena.js rules.js pokemon-data.js sw.js manifest.webmanifest icon-*.png "$assets/"
cp tests/smoke-test.cjs typefolio-android/tests/
cp README.md typefolio-android/
node typefolio-android/tests/smoke-test.cjs
zip -q -r PokeQuest-Arena-Android-Studio.zip typefolio-android -x '*/build/*' '*/.gradle/*' '*/local.properties' '*/.idea/*' '*/.DS_Store'
