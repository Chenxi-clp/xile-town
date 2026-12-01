#!/bin/bash
# 一键打包喜乐小镇 APK
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if [ -f "$ROOT/web/package.json" ]; then
  (cd "$ROOT/web" && npm run build)
  "$ROOT/tools/.venv/bin/python" "$ROOT/tools/compress_audio.py" "$ROOT/web/dist/audio"
fi
if [ -d "$ROOT/web/dist" ]; then
  rm -rf "$ROOT/android/app/src/main/assets/web"
  mkdir -p "$ROOT/android/app/src/main/assets/web"
  cp -R "$ROOT/web/dist/." "$ROOT/android/app/src/main/assets/web/"
else
  echo "(没有 web/dist，沿用 android 里现有的网页)"
fi
export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
cd "$ROOT/android"
./gradlew assembleRelease
VER=$(sed -n 's/.*versionName = "\(.*\)".*/\1/p' app/build.gradle.kts | head -1)
cp app/build/outputs/apk/release/app-release.apk "$ROOT/喜乐小镇-$VER.apk"
echo "完成: $ROOT/喜乐小镇-$VER.apk"
