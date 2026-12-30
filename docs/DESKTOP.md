# Test the SAME Touchline branch on Windows

This is not a second application and not a different edition of the game. It runs the
same Touchline repository, historical profile code and verification logic as the
Codespaces trial, using the separately installed **Bosman 0.9.0 Windows** executable
instead of the Linux AppImage. No VNC, remote desktop, browser UI or synthetic
simulation is involved. No engine modifications or new in-game menus are claimed.

## One-time setup

1. Install Git and Node.js 24 for Windows, if they are not already installed.
2. Install the authorized official Bosman 0.9.0 Windows release, if it is not already
   installed. Use [the versioned release](https://github.com/maxevans60/cm0102-bosman-edition/releases/tag/v0.9.0).
   Do not use the setup executable as the game path or bypass security warnings.
3. In PowerShell, clone the existing test branch:

   ```powershell
   git clone -b bosman-codespaces-r1 https://github.com/nakata5588/Touchline-Legacy.git
   cd Touchline-Legacy
   node --version
   npm.cmd test
   ```

A downloaded ZIP of the same branch can also be extracted and used with Node 24, but
Git makes future updates easier. There are no npm dependencies to install.

## Run the actual game with Touchline's historical settings

Close any already-running Bosman instance. Find the installed game's executable
by inspecting the Target property of its Windows shortcut (not the installer).
Supply its actual path, for example:

```powershell
npm.cmd run historico:desktop -- "C:\Path\To\Installed\BosmanGame.exe"
```

Replace the example path with the actual one. The command starts the actual game
as a child process with the historical settings in
`%LOCALAPPDATA%\TouchlineLegacy\history-2001`; it does not modify the installation,
normal game profile, or existing saves. It uses the same profile defaults and
read-only inspection code as Linux. The environment override is documented in
the published upstream 0.8.16 runtime; verify that 0.9.0 Windows honors it.

Before saving, confirm the version is 0.9.0, game settings point to the printed
test folder, and the new game uses 2001/02, 3.9.60, Changing rules and Real regens.
If Save folder is different, stop without saving, set it in Bosman Edition Options
and restart, then check it again. Existing configurations are never overwritten.
Do not start a second test session or a normal career concurrently.
Close the game normally to release the session lock. If a crash leaves
.touchline-session.lock in the test folder, only remove this lock after ensuring
the game and launcher are closed; never remove a save.

After the first real save and exit, run:

```powershell
npm.cmd run historico:desktop:verificar
```

The check is read-only. It reports settings differences and available save metadata;
Real Regens reading is experimental and must be corroborated inside the actual game.

To turn on the modern native views in an existing test profile, close the game and run
`npm.cmd run historico:desktop:modernizar`. New profiles already include them.
For the chosen long-career rules, run `npm.cmd run historico:desktop:regras`. They apply to new careers only.

## Future updates

```powershell
git pull --ff-only origin bosman-codespaces-r1
npm.cmd run historico:desktop -- "C:\Path\To\Installed\BosmanGame.exe"
```

Changes to the shared Touchline code are tested locally without replacing the Bosman
binary. Changing the engine or adding a native menu would require an authorized
compatible extension or build route; it is not provided by this launcher.

## Status

- Local automated tests cover shared defaults, isolated profile, existing settings
  preservation, child-only environment and read-only checks using synthetic files.
- Native Windows 0.9.0 launch, save/reload and real historical transition are still
  pending user acceptance. The Linux Codespaces route remains unchanged.
