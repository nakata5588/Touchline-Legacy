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
- [x] Private browser connection opened according to the user (menu confirmation still to be recorded).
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

## Carreira histórica

Usa o mesmo Codespace, a mesma instalação e a mesma porta privada 6080. Não é necessário iniciar outro serviço.

1. Guarda a carreira e sai pelo menu do Bosman. Espera que o terminal fique disponível. A sessão normal e a histórica não correm ao mesmo tempo.
2. Usa Node 24. No diretório do projeto, corre `npm run historico`. Abre novamente o endereço privado da porta 6080 com `/vnc.html`.
3. Escolhe uma nova carreira em **2001/02**, base de dados **3.9.60**. Confirma **Changing rules** e, em **Setup Game → Rules → Players and regens**, **Real regens**. Se alguma opção estiver desligada, ativa-a antes de começar. Mantém os resultados e as contratações livres.
4. Para o teste, escolhe Portugal e o Benfica. Consulta o plantel, joga um jogo, aponta a data e o resultado, guarda e sai normalmente. O terminal tenta ler as opções do save ao sair. A presença de uma opção não prova que entrou um jogador na carreira.
5. Corre novamente `npm run historico` e abre a mesma gravação. Confirma a data e o resultado. Para verificar a passagem de época, compara o fim de junho com o início de julho e consulta as notícias de alterações às competições. A entrada de jogadores reais depende de reformas. Distingue nomes já presentes de novos jogadores.
6. Para voltar às gravações anteriores, sai normalmente e usa `npm start`.

Para ligar as vistas modernas num perfil que já existe, fecha o jogo e corre `npm run historico:modernizar`. Perfis novos já as trazem. Ver [a lista](AUDITORIA.md#5-primeira-implementação-vistas-modernas-nativas).

Para ligar também as regras de carreira escolhidas num perfil que já existe, corre `npm run historico:regras` com o jogo fechado. Só valem para carreiras novas. Ver [a escolha](REGRAS-DE-CARREIRA.md#escolha-do-utilizador-30-de-dezembro-de-2026).

Os ecrãs de gravar e carregar mostram a pasta de instalação em **Directory**, mas o ficheiro fica na pasta do perfil. Confirma com **Open folder**.

No primeiro arranque, o perfil cria `settings.txt` com as opções de 2001/02, Real Regens, regras dinâmicas, vistas de plantel e cópias de segurança. Nos arranques seguintes mantém as opções que alteraste no jogo. Nos perfis novos, o campo nativo `save_folder` é definido explicitamente; perfis existentes não são reescritos. A pasta prevista para os saves é `~/.local/share/touchline/history-2001/.local/share/cm0102`. Confirma a pasta em **Load Game → Open folder**. Se vires a pasta habitual (ou outra pasta), interrompe o teste antes de gravar, define **Game → Save folder** para a pasta histórica em Bosman Edition Options e reinicia o jogo. Não movas nem apagues gravações existentes. Guarda uma cópia privada das gravações antes de reconstruir ou apagar o Codespace.

A leitura opcional `npm run historico:verificar` mostra as opções diferentes do perfil e procura .sav diretamente nessa pasta, sem escrever ficheiros. As opções só são defaults para uma carreira nova; verifica as regras dentro da própria carreira. Se aparecer “por confirmar”, valida no jogo. A versão publicada do código é anterior à versão 0.9.0. A leitura de Real Regens usa o formato público v1 e é experimental. Nenhum destes comandos edita ficheiros .sav.
