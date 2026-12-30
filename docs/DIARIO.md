# Diário das sessões

Mais recente primeiro. Cada entrada diz o que foi feito, a prova, o que falta e o próximo passo.

## 2026-12-30 — Comparação da inflação

- **Feito:** `npm run bosman -- finances "<save>" "<divisão>"` mostra, só por leitura, saldos e salários por clube e se a inflação está ligada. Comparação em [REGRAS-DE-CARREIRA.md](REGRAS-DE-CARREIRA.md). A regra continua desligada no perfil.
- **Prova no jogo 0.9.0 (Linux):** duas carreiras de 2001/02 a julho de 2006, com a mesma semente, uma sem inflação e outra com. Clubes e pessoas iguais em tudo até 1 de junho de 2002. Em julho de 2006, com inflação: salários semanais +22% na Premier League e +9% na Primeira Liga; saldo mediano da Primeira Liga de 17,2 para 23,2 milhões. Save com inflação reaberto. Saldos lidos iguais aos da memória do jogo em 80 e 52 clubes.
- **Descoberta:** os clubes acumulam muito dinheiro mesmo sem inflação, e a regra não o corrige. O valor dos jogadores não mudou até 2006.
- **Notas:** o jogo oficial corre sem ecrã com as suas opções de teste (`RECOMP_SCRIPT`, `RECOMP_STATE_DUMP`, `RECOMP_SAVE_AFTER_DAYS`, `-seed`). Sem `RECOMP_TURBO`, uma época com Inglaterra e Portugal demora cerca de 6 minutos, com duas carreiras ao mesmo tempo.
- **Falta:** um segundo par com outra semente, em curso nesta sessão; épocas depois de 2008; as restantes regras.
- **Decisões do utilizador:** ligar ou não a inflação; as outras regras; uma correção real de competição, com fonte.
- **Próximo passo:** comparar da mesma forma `first_season_tickets`, a outra regra de dinheiro. As regras de regens só mudam jogadores e precisam de mais épocas.

## 2026-12-30 — Teste longo e fim das correções

- **Feito:** `npm run bosman -- divisions "<save>" "<divisão>"` mostra, só por leitura, quem subiu e desceu na última passagem de época. O gerador de correções recusa agora um fim que o jogo não cumpriria.
- **Prova no jogo 0.9.0 (Linux):** uma carreira de férias de 2001/02 a março de 2008, com a base corrigida e sem regras opcionais. Zero problemas nas verificações de tabelas do jogo; save final reaberto. Descidas da Primeira Liga: 2 em 2002/03 e 2003/04, 3 em 2004/05, já sem correção.
- **Erro nosso encontrado e corrigido:** o banco de 5 suplentes não acabava em 2003/04. A tabela do jogo não tem valor para 2004/05 e o jogo mantém o último. O exemplo passa a ter uma segunda correção que repõe 7. Uma segunda carreira, com o fim antecipado para 2002/03, confirmou-o no registo do jogo.
- **Real Regens com base própria:** o bloco de jogadores reais do save cresceu de 291 registos (agosto de 2003) para 1070 (março de 2008). Uma carreira de controlo com a base nativa tinha 178 em abril de 2003. A leitura do bloco é nossa, por observação: **por confirmar**. Com `RECOMP_TURBO` não apareceram entradas no registo do jogo, nem na base nativa.
- **Notas:** em Game Settings, a opção Database estava em Minimum, por isso o teste usou uma base pequena. O treinador de teste perdeu o clube durante as férias. Uma época demorou cerca de 6 minutos.
- **Falta:** épocas depois de 2013/14; uma correção ao número de clubes; `--sobre` e Windows dentro do jogo.
- **Decisões do utilizador:** escolher as regras de carreira longa; indicar uma correção real, com fonte.
- **Próximo passo:** comparar duas carreiras curtas, uma sem regras e outra com uma só regra de carreira longa ligada na pasta de teste, a começar pela inflação. Serve só para informar a escolha; nada fica ligado por omissão.

## 2026-12-30 — Correções de competições

- **Feito:** pacote de competições v1 e `npm run dados:competicoes`, que gera o `formats.tsv` numa base de dados própria. O verificador do jogo tem de aprovar antes de a base ser criada. Ver [CORRIGIR-COMPETICOES.md](CORRIGIR-COMPETICOES.md).
- **Prova no jogo 0.9.0 (Linux):** regra fictícia em Portugal, comparada com a mesma base sem correção. Descidas da Primeira Liga de 3 para 2, subidas da Segunda Liga de 3 para 2, banco da Primeira Liga de 7 para 5. Época completa: desceram Alverca e Gil Vicente, subiram Nacional e Portimonense; 18 clubes em cada liga em 2002/03. Gravada e reaberta sem o ficheiro na pasta, a carreira manteve a correção. `--play-formats` com Inglaterra: aprovado, sem erros.
- **Descoberta:** uma liga corrigida mantém para sempre a estrutura da época de início. Em Portugal perde os play-offs de 2013/14 em diante. O programa avisa e pede aceitação no pacote.
- **Notas:** a prova usou as opções de teste do próprio executável (`RECOMP_TURBO`, `RECOMP_SEASON_SUBS_LOG`); uma época portuguesa demora cerca de 5 minutos. O verificador limpa a cópia temporária de cerca de 1 GB que o AppImage deixava em `/tmp`.
- **Falta:** fim da correção em 2004/05; mudar o número de clubes; `--sobre` só foi testado fora do jogo; Windows.
- **Decisões do utilizador:** as regras de carreira longa continuam por escolher e desligadas. Falta indicar uma correção real que queira, com fonte.
- **Próximo passo:** teste longo de várias épocas, sem regras opcionais, a começar por 2001/02 a 2004/05 com esta base, para confirmar também o fim da correção.

## 2026-12-29 — Importação de jogadores

- **Feito:** formato de pacote v1 e `npm run dados:importar`, sobre o Bosman Editor oficial 0.3.0.
- **Prova no jogo 0.9.0:** base própria listada pelo jogo; carreira nova 2001/02 no Benfica com o médio fictício no plantel; o guarda-redes fictício na Académica, confirmado no save. Simão Sabrosa foi reconhecido como já existente e não duplicado.
- **Notas:** o jogo propõe 2026/27 numa base própria. O editor publicado não pesquisa países, ao contrário do código em `main` do editor; o importador usa só o que a versão publicada tem.
- **Falta:** Windows; várias épocas com uma base própria; ligação ao catálogo da outra frente.
- **Decisões do utilizador:** não contactar o autor da Bosman. As regras de carreira longa continuam por escolher e desligadas.
- **Próximo passo:** testar uma correção de competição com `formats.tsv` sobre uma base própria (roadmap 4), porque não depende de dados de terceiros.

## 2026-12-28 — Auditoria e vistas modernas

Ver [AUDITORIA.md](AUDITORIA.md).
