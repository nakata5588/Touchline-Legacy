# Bosman in a private Codespace — R1 trial

This runs the separately obtained, unmodified Bosman Edition 0.9.0 (Linux x86_64).
The browser is a remote display, not a browser port of the game. No engine code, assets,
databases or saves are added to this repository. No third-party software is installed on
your own computer.

## One-time setup in the Codespaces terminal

1. Stop the old web demo with Ctrl+C, if it is running. Use Node 24 for companion tools.
2. Run `npm run bosman:setup`. This explicitly installs Xvfb, x11vnc, noVNC, websockify,
   Openbox, and X/SDL runtime libraries via the Codespace's package manager. No npm dependency.
   Set a unique VNC password (classic VNC uses at most eight characters). Do not use a
   GitHub password. The password file is outside the repo, mode 0600.
3. Supply your authorized AppImage outside the repo, at
   `$HOME/.local/opt/touchline/CM0102-Bosman-Edition-0.9.0-x86_64.AppImage`, then make it
   executable. Alternatively, as an explicit personal-use download from the project's
   release, run these commands in the Codespace (approximately 489 MB):

   ```bash
   npm run bosman:provision
   ```

   If the download is not authorized for your use, provide your existing copy instead.
   The launcher checks the pinned release digest every time; it does not download the game.
   `BOSMAN_APPIMAGE=/path/to/authorized.AppImage npm start` accepts another path to the
   same verified release.

## Play

```bash
npm start
```

In Codespaces, select **Ports**, forward TCP **6080** if needed, and ensure the port
visibility is **Private** before opening it in the browser. Do not forward 5900 or make
6080 public/organization-visible. If an old 6080 forwarding exists, set it Private first.
Open the forwarded browser URL, add `/vnc.html` to the end of its origin, select Connect
and type the separate VNC password. Initial AppImage extraction may take a minute.
Save and exit normally inside the game before stopping the terminal with Ctrl+C.

Xvfb uses a private Xauthority cookie and no TCP X listener. VNC and its web proxy are
bound to loopback; websockify serves only the system noVNC client, never your workspace.
Codespaces private forwarding supplies the external authentication; VNC password is a
second barrier. No sound is forwarded in this trial. The game is rendered in software;
performance is not yet measured. A fixed display :99 and ports 5900/6080 are reserved
for this session; the launcher refuses existing listeners instead of killing them.

## Saves and testing

Bosman uses its own default Linux save location (~/.local/share/cm0102); export backups
privately before deleting the Codespace. Home files may not survive a container rebuild,
and a stopped or expired Codespace isn't a permanent server. Codespaces usage can count
against your quota. Never commit or publicly expose saves or the game.

Acceptance still pending in the user's Codespace:
- [ ] Private browser connection displays authentic Bosman menu.
- [ ] Start 2001/02 (Portugal, Benfica), view squad, select tactics and play a match.
- [ ] Save, close the session, restart and load the career; verify date/result.
- [ ] Companion inventory finds the real save (`npm run bosman -- files`).
- [ ] Check responsiveness and private forwarding.

The old independent fictional simulation remains available only through explicit
`npm run demo:web`; it is never a fallback for the launcher.

References: [Bosman v0.9.0](https://github.com/maxevans60/cm0102-bosman-edition/releases/tag/v0.9.0),
[AppImage extract-and-run](https://docs.appimage.org/user-guide/troubleshooting/fuse.html),
[Private Codespaces forwarding](https://docs.github.com/en/codespaces/developing-in-a-codespace/forwarding-ports-in-your-codespace),
[noVNC](https://novnc.com/noVNC/).


## Optional private companion

Keep the existing game terminal running. In a second terminal use Node 24 and run
`npm run painel`. Forward 6081 privately for the panel. See [instructions in Portuguese](PAINEL.md).
