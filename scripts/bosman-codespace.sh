#!/usr/bin/env bash
# Launch the separately provisioned, unmodified Bosman AppImage on a private X display.
set -Eeuo pipefail
umask 077
die() { printf 'Bosman: %s\n' "$*" >&2; exit 1; }
mode="${1:-normal}"
case "$mode" in normal|historico) ;; *) die 'Use npm start or npm run historico.' ;; esac
script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
image="${BOSMAN_APPIMAGE:-$HOME/.local/opt/touchline/CM0102-Bosman-Edition-0.9.0-x86_64.AppImage}"
passfile="$HOME/.local/share/touchline/vnc.pass"
digest=7ba3186aba82c26d78e8f29f8a46b08c78fd5ef6a4c81d7049f1469a4c30db2f
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]] || die 'This remote launcher requires x86_64 Linux.'
[[ -f "$image" && -x "$image" ]] || die "AppImage missing or not executable: $image. See docs/CODESPACES.md."
image="$(realpath -- "$image")"
printf 'Verifying Bosman 0.9.0 AppImage...\n'
printf '%s  %s\n' "$digest" "$image" | sha256sum --check --status || die 'SHA-256 mismatch; use the verified 0.9.0 AppImage. No game was started.'
for cmd in Xvfb xauth mcookie xdpyinfo x11vnc websockify flock setsid sha256sum stat ss; do
  command -v "$cmd" >/dev/null || die "Missing $cmd. Run npm run bosman:setup."
done
[[ -f "$passfile" && -O "$passfile" && "$(stat -c '%a' "$passfile")" == 600 ]] || die 'Private VNC password missing or has unsafe permissions. Run npm run bosman:setup.'
[[ -r /usr/share/novnc/vnc.html ]] || die 'noVNC files missing. Run npm run bosman:setup.'
state="$HOME/.local/share/touchline"
exec 9>"$state/remote.lock"
flock -n 9 || die 'A remote session is already running.'
# Never connect to somebody else's display or listener.
[[ ! -e /tmp/.X99-lock && ! -S /tmp/.X11-unix/X99 ]] || die 'Display :99 already in use; close the previous session.'
for port in 5900 6080; do
  listeners="$(ss -H -ltn "sport = :$port")" || die "Unable to check port $port."
  [[ -z "$listeners" ]] || die "Port $port already in use; stop its existing process."
done
run="$(mktemp -d "$state/session.XXXXXXXX")"
pids=()
cleanup() {
  local pid
  trap - EXIT INT TERM
  for pid in "${pids[@]}"; do kill -TERM -- "-$pid" 2>/dev/null || true; done
  # The AppImage runtime normally cleans its extraction directory on exit.
  sleep 1
  for pid in "${pids[@]}"; do kill -KILL -- "-$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; done
  rm -rf -- "$run"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
export DISPLAY=:99 XAUTHORITY="$run/Xauthority"
touch "$XAUTHORITY"
xauth -f "$XAUTHORITY" add "$DISPLAY" . "$(mcookie)"
start() {
  # Separate process groups allow cleanup of descendants without touching other services.
  setsid "$@" 9>&- &
  pids+=("$!")
}
await_ready() {
  local pid="$1"; shift
  for ((i=0;i<100;i++)); do
    kill -0 "$pid" 2>/dev/null || die 'A graphical service exited during startup. Check the terminal output.'
    if "$@" >/dev/null 2>&1; then return; fi
    sleep .1
  done
  die 'Graphical service did not become ready.'
}
listening() { [[ -n "$(ss -H -ltn "sport = :$1")" ]]; }
start Xvfb "$DISPLAY" -screen 0 1440x900x24 -nolisten tcp -auth "$XAUTHORITY"
await_ready "${pids[-1]}" xdpyinfo -display "$DISPLAY"
# The window manager supports normal SDL window movement without installing a full desktop.
if command -v openbox >/dev/null; then start openbox; fi
start x11vnc -norc -display "$DISPLAY" -auth "$XAUTHORITY" -localhost -rfbport 5900 -rfbauth "$passfile" -forever -noxdamage
await_ready "${pids[-1]}" listening 5900
start websockify --web=/usr/share/novnc 127.0.0.1:6080 127.0.0.1:5900
await_ready "${pids[-1]}" listening 6080
export SDL_VIDEODRIVER=x11 LIBGL_ALWAYS_SOFTWARE=1 SDL_RENDER_DRIVER=software SDL_AUDIODRIVER=dummy
cd -- "$(dirname -- "$image")"
if [[ "$mode" == historico ]]; then
  # Scope the alternate home to Bosman. VNC, Xauthority and the installation stay in place.
  helper="$script_dir/../src/desktop/historical.ts"
  node "$helper" prepare || die 'O perfil histórico requer Node 24 e uma pasta válida.'
  profile="$state/history-2001"
  start env HOME="$profile" XDG_DATA_HOME="$profile/.local/share" \
    RECOMP_USER_DIR="$profile/.local/share/cm0102" "$image" --appimage-extract-and-run
else
  start "$image" --appimage-extract-and-run
fi
game_pid="${pids[-1]}"
printf '\nBosman process launched (initial extraction may take a minute).\n'
printf 'Codespaces: Ports > 6080 > Private > Open in Browser. Add /vnc.html to the URL and connect.\n'
printf 'Local view: http://localhost:6080/vnc.html\n'
printf 'Save in the game before closing it. Ctrl+C terminates the remote session.\n'
# Stop the whole session if the game or any graphical service exits.
finished=''
status=0
wait -n -p finished "${pids[@]}" || status=$?
if [[ "${finished:-}" != "$game_pid" ]]; then
  die "A graphical service exited (status $status). See terminal output."
fi
if [[ "$mode" == historico && "$status" == 0 ]]; then
  node "$helper" check || printf 'Não foi possível verificar as gravações.\n' >&2
fi
exit "$status"
