#!/usr/bin/env bash
# Explicitly requested download of the official Bosman Editor (GPL-3.0), kept outside the repository.
set -Eeuo pipefail
umask 077
dir="$HOME/.local/opt/touchline"
file="$dir/Bosman-Editor-0.3.0-x86_64.AppImage"
digest=28da947e7346d53837f1224959de9154b57eff7a6c77cfe2d75ef34eb4b69515
mkdir -p "$dir"
verify() { printf '%s  %s\n' "$digest" "$1" | sha256sum -c --status; }
if [[ -e "$file" || -L "$file" ]]; then
  [[ -f "$file" && ! -L "$file" ]] && verify "$file" || { echo 'Existing editor is not the pinned release. Move it aside manually.' >&2; exit 1; }
  chmod 700 "$file"; echo "Editor pronto: $file"; exit 0
fi
tmp="$(mktemp "$dir/.editor-download.XXXXXXXX")"
trap 'rm -f -- "$tmp"' EXIT
curl --fail --silent --show-error --location --retry 2 --proto '=https' --proto-redir '=https' -o "$tmp" \
  https://github.com/maxevans60/bosman-editor/releases/download/v0.3.0/Bosman-Editor-0.3.0-x86_64.AppImage
verify "$tmp" || { echo 'SHA-256 mismatch.' >&2; exit 1; }
chmod 700 "$tmp"
ln -- "$tmp" "$file"
echo "Editor pronto: $file"
