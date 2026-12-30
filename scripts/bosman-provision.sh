#!/usr/bin/env bash
# Explicitly requested private download, separate from the launcher and the setup command.
set -Eeuo pipefail
umask 077
dir="$HOME/.local/opt/touchline"
file="$dir/CM0102-Bosman-Edition-0.9.0-x86_64.AppImage"
digest=7ba3186aba82c26d78e8f29f8a46b08c78fd5ef6a4c81d7049f1469a4c30db2f
mkdir -p "$dir"
chmod 700 "$dir"
verify() { printf '%s  %s\n' "$digest" "$1" | sha256sum -c; }
if [[ -e "$file" || -L "$file" ]]; then
  [[ -f "$file" && ! -L "$file" ]] && verify "$file" || {
    echo 'Existing file is not the pinned release. Move it aside manually; refusing to overwrite it.' >&2
    exit 1
  }
  chmod 700 "$file"
  exit 0
fi
printf 'Downloading the official Bosman 0.9.0 release for your private installation (~489 MB).\n'
tmp="$(mktemp "$dir/.bosman-download.XXXXXXXX")"
trap 'rm -f -- "$tmp"' EXIT
curl --fail --location --retry 2 --proto '=https' --proto-redir '=https' -o "$tmp" \
  https://github.com/maxevans60/cm0102-bosman-edition/releases/download/v0.9.0/CM0102-Bosman-Edition-0.9.0-x86_64.AppImage
verify "$tmp"
chmod 700 "$tmp"
# Hard-link prevents accidental replacement if another download raced this process.
ln -- "$tmp" "$file"
printf 'Verified private installation: %s\n' "$file"
