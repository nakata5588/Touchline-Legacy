# Touchline Legacy

**Objetivo atual · carreira histórica dentro do Bosman Edition**

O jogo gere os resultados, as transferências e a progressão. O primeiro teste usa as opções nativas da versão 0.9.0. O desenvolvimento do painel separado está em pausa.

## Carreira de teste em 2001/02

Com o Bosman já instalado no Codespace, guarda o jogo e sai pelo menu. No mesmo terminal usa Node 24 e corre `npm run historico`. Volta à porta privada **6080**, em `/vnc.html`. Escolhe 2001/02 e confirma **Changing rules** e **Real regens** antes de iniciar a nova carreira. O comando prepara opções existentes e uma pasta de gravações própria. Não adiciona menus. O utilizador confirmou que abriu a sessão Bosman no browser; o perfil histórico, a gravação, o recarregamento e a passagem de época ainda precisam de validação. O comando `npm run historico:verificar` lê as opções e os saves sem os alterar.

Para voltar ao perfil habitual usa `npm start`. Consulta o [guia de teste](docs/CODESPACES.md#carreira-histórica).

## Testar o mesmo ramo no Windows Desktop (experimental)

Segue o [guia Desktop](docs/DESKTOP.md): clona o mesmo ramo, usa Node 24 e corre `npm run historico:desktop -- "<executável .exe instalado>"`. Usa os mesmos defaults históricos e verificação do Codespaces, sem VNC e sem painel externo. A execução real em Windows ainda precisa de validação.

## Run the real game in Codespaces (trial)

Follow [the private Codespaces setup](docs/CODESPACES.md), then run `npm start`. This launches the verified separately provisioned Bosman AppImage and remote desktop, never the demo. Real browser/career acceptance is pending.

The [standalone browser experiment](docs/PAINEL.md) is archived as an optional prototype. It is not part of the game workflow.

## First integration milestone

Requires Node.js 24 and a separately installed Bosman Edition. No external npm packages.

```sh
npm test
npm run bosman -- help
npm run bosman -- launch "<path to installed Bosman executable>"
npm run bosman -- files "<optional save folder>"
npm run bosman -- inspect "<career.sav>"
npm run bosman -- squad "<career.sav>" "<full club name>"
npm run bosman -- divisions "<career.sav>" "<optional division name>"
npm run bosman -- finances "<career.sav>" "<division name>" "<optional second career.sav>"
npm run bosman -- condition "<career.sav>" "<division name>"
npm run bosman -- timeline examples/timeline-fictional.json 2001-07-29 2003-07-01
```

The launch command starts the executable explicitly selected by the user. The files command lists names, timestamps and sizes in the local folder, using Bosman's documented default save location when no path is supplied. It does not open or modify game files and does not send data anywhere.

**Verified runtime:** the user-supplied Bosman Edition 0.9.0 Linux AppImage (official release SHA-256 verified) was run in an isolated Linux test session through the AppImage's extraction-and-run mode. A Portugal-only 2001/02 career was created at Benfica, saved from the actual game UI, and detected by the companion inventory command. The direct launcher was previously tested with a synthetic process; the AppImage session required special display setup. The companion now reads the save container, Bosman/starting-season metadata and an explicitly selected club roster. Verified 107 container members, year 2001, changing rules enabled, Bosman 0.9.0; 25 roster names resolved for the test club, 18 references unresolved and explicitly omitted. Squad attributes, current game date, fixtures, results, detailed finances, live sync and write-back are not implemented. Compressed metadata/roster support is tested on synthetic fixtures only. The generated test save is retained privately, not in this repository.

## Architecture and project history

- [Auditoria técnica](docs/AUDITORIA.md)
- [Matriz de funcionalidades](docs/MATRIZ-FUNCIONALIDADES.md)
- [Importar jogadores](docs/IMPORTAR-JOGADORES.md)
- [Corrigir competições](docs/CORRIGIR-COMPETICOES.md)
- [Comparar regras de carreira](docs/REGRAS-DE-CARREIRA.md)
- [Diário das sessões](docs/DIARIO.md)
- [Current integration plan](docs/BOSMAN-INTEGRATION.md)
- [Roadmap](docs/ROADMAP.md)
- [Historical careers and event plan](docs/HISTORICAL-CAREERS.md)
- [Provenance](docs/PROVENANCE.md)
- [Paused independent simulation prototype](docs/PROTOTYPE-01.md)

The earlier TypeScript simulation and browser UI remain available for experimental work (`npm run demo:web`), but are not the engine or production career interface for the companion. Its six fictional clubs and saves are not connected to the Bosman installation.
