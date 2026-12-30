#!/usr/bin/env bash
# Explicit one-time installation, in the Codespace only; never installs or downloads the game.
set -Eeuo pipefail
umask 077
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]] || { echo 'Requires x86_64 Linux.' >&2; exit 1; }
sudo apt-get update
audio=libasound2
if apt-cache show libasound2t64 2>/dev/null | grep "^Package: libasound2t64$" >/dev/null; then audio=libasound2t64; fi
sudo apt-get install -y --no-install-recommends xvfb xauth x11-utils x11vnc novnc websockify openbox iproute2 util-linux libgl1 libgl1-mesa-dri libx11-6 libxext6 libxi6 libxrandr2 libxcursor1 libxinerama1 libxkbcommon0 "$audio" fonts-dejavu-core
dir="$HOME/.local/share/touchline"
mkdir -p "$dir" "$HOME/.local/opt/touchline"
chmod 700 "$dir" "$HOME/.local/opt/touchline"
if [[ ! -f "$dir/vnc.pass" ]]; then
  echo 'Choose a unique 8-character VNC password (not your GitHub password).'
  x11vnc -storepasswd "$dir/vnc.pass"
fi
chmod 600 "$dir/vnc.pass"
echo 'Remote dependencies ready. See docs/CODESPACES.md to provision your AppImage.'
