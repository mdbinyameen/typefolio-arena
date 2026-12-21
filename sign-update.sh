#!/usr/bin/env bash
# Usage: bash sign-update.sh unsigned.apk /path/to/your.jks alias
set -euo pipefail
umask 077
fail(){ echo "$*" >&2; exit 1; }
[[ $# == 3 ]] || fail 'Usage: bash sign-update.sh unsigned.apk existing.jks alias'
apk=$1; key=$2; alias_name=$3
[[ -s "$apk" && -s "$key" ]] || fail 'Check the paths to the unsigned APK and your keystore.'
if ! command -v apksigner >/dev/null || ! command -v aapt >/dev/null; then
  for sdk in "${ANDROID_HOME:-}" "${ANDROID_SDK_ROOT:-}" "$HOME/Library/Android/sdk" "$HOME/Android/Sdk"; do
    [[ -n "$sdk" ]] || continue
    for tool in "$sdk"/build-tools/*/apksigner; do
      [[ -x "$tool" ]] && PATH="$(dirname "$tool"):$PATH"
    done
  done
fi
command -v apksigner >/dev/null && command -v aapt >/dev/null || fail 'Install Android SDK Build-Tools and Java 17 or newer.'
state="$HOME/.pokequest-stable"
mkdir -p "$state"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
aapt dump badging "$apk" > "$work/info"
grep -q "^package: name='com.typefolio.companion.stable' " "$work/info" || fail 'Wrong app ID.'
if grep -q '^application-debuggable' "$work/info"; then fail 'Debug APK refused.'; fi
code=$(sed -n "s/^package: .*versionCode='\([0-9]*\)'.*/\1/p" "$work/info")
[[ "$code" =~ ^[0-9]+$ ]] || fail 'Missing version code.'
if [[ -f "$state/version" ]] && ((code < $(cat "$state/version"))); then fail 'Older version refused.'; fi
if apksigner verify "$apk" >/dev/null 2>&1; then fail 'Select the unsigned APK.'; fi
apksigner sign --ks "$key" --ks-key-alias "$alias_name" --out "$work/app.apk" "$apk"
apksigner verify --print-certs "$work/app.apk" > "$work/certs"
cert=$(sed -n 's/^Signer #1 certificate SHA-256 digest: //p' "$work/certs")
[[ "$cert" =~ ^[0-9a-fA-F]{64}$ ]] || fail 'Cannot verify signing certificate.'
if [[ -e "$state/certificate" && "$cert" != "$(cat "$state/certificate")" ]]; then fail 'Different signing key. Keep the installed app and use your original key.'; fi
out="PokéQuest-Stable-$code.apk"
[[ ! -e "$out" ]] || fail 'Output exists. Use another folder.'
printf '%s\n' "$cert" > "$state/certificate"
printf '%s\n' "$code" > "$state/version"
cp "$work/app.apk" "$out"
printf 'Verified %s\nCertificate SHA-256 %s\nKeep this keystore for every update. Never uninstall to resolve an error.\n' "$out" "$cert"
