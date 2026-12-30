# Diário das sessões

Mais recente primeiro. Cada entrada diz o que foi feito, a prova, o que falta e o próximo passo.

## 2026-12-30 — Regras escolhidas e teste de 10 épocas

- **Decisão do utilizador:** ligar `inflation`, `first_season_tickets`, `managers_retire_later`, `regen_fresh_skills` e `regen_fixes`. Deixar desligadas `no_dividends`, `fitness_fix` e `manager_style_fix`.
- **Feito:** perfis novos já trazem as cinco regras. Num perfil existente, `npm run historico:regras` liga-as com cópia das opções. Só valem para carreiras novas.
- **Prova no jogo 0.9.0 (Linux):** duas carreiras de julho de 2001 a 13 de julho de 2011, com e sem inflação. Salários da Premier League: 2,0 vezes com inflação e 1,2 sem ela; na realidade foram 2,3. Jogador mais caro: £25,5 milhões. Zero problemas nas tabelas; save final reaberto com as regras mantidas. Ver [os números](REGRAS-DE-CARREIRA.md#teste-de-10-épocas-com-as-regras-escolhidas).
- **Descoberta:** os clubes acumulam dinheiro a mais e a inflação aumenta-o. Nenhuma opção comparada o corrige.
- **Não é possível só com opções:** treinadores que mudem de tática depois de maus resultados. Depende de código na Bosman.
- **Notas:** dez épocas demoraram cerca de 90 minutos, com duas carreiras ao mesmo tempo. A tabela de inflação publicada não foi lida nesta sessão, por falta de autorização de acesso à página.
- **Falta:** as épocas de 2011 a 2027; o comando no Windows.
- **Decisões do utilizador:** testar no Codespace e no Windows; uma correção real de competição, com fonte; registos da outra frente com posições, lados e país.
- **Próximo passo:** o utilizador corre `npm run historico:regras` e começa uma carreira nova. A tarefa agendada continua parada.

## 2026-12-30 — Comparação das correções dos jogadores novos

- **Feito:** `npm run bosman -- newcomers "<primeiro save>" "<save mais recente>"` mostra agora também o Posicionamento médio, quantos jogadores novos nasceram em cada ano e se a regra `regen_fixes` está ligada. Comparação em [REGRAS-DE-CARREIRA.md](REGRAS-DE-CARREIRA.md). A regra continua desligada no perfil.
- **Prova no jogo 0.9.0 (Linux):** um par de carreiras de julho de 2001 a 24 de julho de 2003, com a mesma semente. Inventados nascidos até 1980: 151 sem a regra e nenhum com ela. Posicionamento dos guarda-redes inventados: 1,9 → -18,1 (jovens de 2001: -15,8). O perfil de Declan Geoghegan no jogo confirma um inventado de 26 anos sem a regra. Zero problemas nas tabelas; save reaberto e gravado com a regra mantida.
- **Por confirmar:** o limite de 45 jogadores por clube e o travão ao crescimento do Posicionamento. Nos jogadores de campo não se viu ganho em dois anos.
- **Notas:** uma época demorou cerca de 9 minutos, com duas carreiras ao mesmo tempo. Na pesquisa de jogadores é preciso clicar no campo antes de escrever, porque as letras são atalhos.
- **Falta:** nada que se possa fazer sem o utilizador ou o autor da Bosman. As oito regras têm uma primeira comparação.
- **Decisões do utilizador:** escolher as regras de carreira longa; indicar uma correção real de competição, com fonte; testar no Codespace e no Windows; dar posições, lados e país nos registos da outra frente.
- **Próximo passo:** o utilizador escolhe as regras. Depois, teste longo de 10 épocas com elas. A tarefa agendada para aqui, como combinado.

## 2026-12-30 — Comparação das capacidades dos jogadores novos

- **Feito:** `npm run bosman -- newcomers "<primeiro save>" "<save mais recente>"` mostra, só por leitura, a Antecipação, a Decisão, o Jogo de mãos e os Reflexos médios de quem entrou entre dois saves, e se a regra `regen_fresh_skills` está ligada. Comparação em [REGRAS-DE-CARREIRA.md](REGRAS-DE-CARREIRA.md). A regra continua desligada no perfil.
- **Prova no jogo 0.9.0 (Linux):** um par de carreiras de julho de 2001 a 24 de julho de 2003, com a mesma semente. Nos guarda-redes inventados, sem → com a regra: Jogo de mãos 18,4 → 2,3 e Reflexos -11,6 → 3,8 (valores internos; os jovens de 2001 tinham -0,8 e 0,4). Nos jogadores de campo, a Antecipação passou de -38,0 para -27,8. Dois perfis do jogo confirmam os campos. Zero problemas nas tabelas; save reaberto e gravado com a regra mantida.
- **Descoberta:** a regra só toca nos jogadores inventados. Os reais, dos Real Regens, ficam iguais. O save guarda quantos reais já entraram: 245 e 251 nesta prova.
- **Notas:** uma época demorou cerca de 9 minutos, com ecrã e duas carreiras ao mesmo tempo. O treinador de teste perdeu o clube na carreira com a regra; o save foi gravado com um nome escrito à mão.
- **Falta:** várias gerações, para ver se o afastamento cresce; um segundo par; `regen_fixes`.
- **Decisões do utilizador:** ligar ou não cada regra; uma correção real de competição, com fonte.
- **Próximo passo:** comparar `regen_fixes`, a última comparação que não depende do utilizador: medir o Posicionamento dos jogadores novos, os clubes com 45 jogadores ou mais e as idades. Depois disso só restam itens que dependem do utilizador ou do autor da Bosman, e a tarefa agendada deve parar.

## 2026-12-30 — Comparação do estilo dos treinadores

- **Feito:** `npm run bosman -- styles "<save>" "<divisão>"` mostra, só por leitura, o ataque, o jogo direto e a pressão do treinador de cada clube e se a regra `manager_style_fix` está ligada. Comparação em [REGRAS-DE-CARREIRA.md](REGRAS-DE-CARREIRA.md). A regra continua desligada no perfil.
- **Prova no jogo 0.9.0 (Linux):** um par de carreiras de julho de 2001 a 12 de julho de 2002, com a mesma semente. Sem a regra, nenhum dos 42 treinadores que chegaram a um clube mudou de estilo; com ela, mudaram 21 de 41. O perfil de Steve Cotterill e o de Steve Spooner no jogo confirmam-no nas duas carreiras. Zero problemas nas tabelas; save reaberto e gravado com a regra mantida.
- **Erro nosso encontrado e corrigido:** a primeira leitura não contava os jogadores-treinadores, que têm outro código de função. O Scunthorpe aparecia sem treinador.
- **Notas:** a sessão começou 11 minutos depois do commit anterior; o teste no jogo correu fora do repositório. Se o treinador perder o clube, o jogo propõe o nome do save antigo: guarda uma cópia antes de aceitar.
- **Falta:** mais épocas e um segundo par; o efeito em táticas e resultados; as duas regras de regens.
- **Decisões do utilizador:** ligar ou não cada regra; uma correção real de competição, com fonte.
- **Próximo passo:** comparar `regen_fresh_skills`, só para informar a escolha: medir num save a Antecipação e a Decisão dos jogadores novos ao fim de um ano. É a última comparação que não depende do utilizador, com `regen_fixes`; não tocar no trabalho da outra frente.

## 2026-12-30 — Comparação da reforma dos treinadores

- **Feito:** `npm run bosman -- retirements "<save>"` mostra, só por leitura, as reformas já marcadas e se a regra `managers_retire_later` está ligada. Comparação em [REGRAS-DE-CARREIRA.md](REGRAS-DE-CARREIRA.md). A regra continua desligada no perfil.
- **Prova no jogo 0.9.0 (Linux):** um par de carreiras de julho de 2001 a 24 de julho de 2003, com a mesma semente. Saíram 3 treinadores principais com clube sem a regra e nenhum com ela. A pesquisa do jogo confirma: Bobby Robson desapareceu sem a regra e continua no Newcastle com ela. Zero problemas nas tabelas; save reaberto e gravado com a regra mantida.
- **Descoberta:** adjuntos, olheiros e dirigentes saem quase ao mesmo ritmo com a regra, por volta dos 63 anos, ao contrário do que o texto da opção sugere. Causa **por confirmar**.
- **Erro nosso encontrado e corrigido:** a primeira leitura dava um dia a menos em algumas datas de nascimento de anos bissextos. O ecrã do jogo mostrou-o antes do commit.
- **Notas:** o save já traz no arranque a lista de quem se vai reformar no verão seguinte (`retire.dat`). Uma época demorou cerca de 14 minutos, com ecrã e duas carreiras ao mesmo tempo. O `xdotool` teve de ser instalado. A sessão começou 12 minutos depois do commit anterior: até passarem 20 minutos, só correram os testes no jogo, fora do repositório.
- **Falta:** mais épocas e um segundo par; perceber o caso do restante pessoal; regens e estilo dos treinadores.
- **Decisões do utilizador:** ligar ou não cada regra; uma correção real de competição, com fonte.
- **Próximo passo:** comparar `manager_style_fix`: medir num save o estilo dos treinadores novos, no arranque e um ano depois. As regras de regens ficam para o fim, porque precisam de mais épocas e tocam na outra frente.

## 2026-12-30 — Comparação da condição física

- **Feito:** `npm run bosman -- condition "<save>" "<divisão>"` mostra, só por leitura, a condição média e mínima de cada clube e se a regra `fitness_fix` está ligada. Comparação em [REGRAS-DE-CARREIRA.md](REGRAS-DE-CARREIRA.md). A regra continua desligada no perfil.
- **Prova no jogo 0.9.0 (Linux):** um par de carreiras de julho de 2001 a 13 de agosto de 2002, com a mesma semente. Em julho de 2002, a condição média da Primeira Liga era de 74,7% sem a regra e 100% com ela; a meio de agosto, 99,1% e 100%. O ecrã do Arsenal confirma a leitura em julho de 2001 e em julho de 2002. O save foi reaberto e gravado com a regra mantida.
- **Descoberta:** a pré-época apaga quase toda a diferença antes dos jogos a sério. Pela condição medida, o efeito é curto.
- **Notas:** a semente passa-se num só argumento, com aspas: `"-seed 4242"`. Passada em dois argumentos, o arranque saiu diferente. Duas carreiras com a mesma semente e opções dão saves iguais em todos os bytes: serve de controlo.
- **Falta:** a primavera dos países não selecionados; lesões e resultados; as restantes regras.
- **Decisões do utilizador:** ligar ou não cada regra; uma correção real de competição, com fonte.
- **Próximo passo:** comparar `managers_retire_later` ou `regen_fresh_skills` em várias épocas, com saves em cada verão. Começar por medir num save quantos treinadores se reformam por época; se for preciso mais tempo do que uma sessão, guardar só os números no diário.

## 2026-12-30 — Comparação dos dividendos

- **Feito:** o comando `finances` diz agora também se a regra `no_dividends` está ligada em cada save. Comparação em [REGRAS-DE-CARREIRA.md](REGRAS-DE-CARREIRA.md). A regra continua desligada no perfil.
- **Prova no jogo 0.9.0 (Linux):** um par de carreiras de julho de 2001 a 22 de junho de 2002, com a mesma semente. Sem a regra, 38 clubes pagaram 290 milhões de libras em junho; em Inglaterra e Portugal, só 7. O ecrã Expenditure do Leeds mostra £14.111.440 sem a regra e £0 com ela. O save foi reaberto com a regra mantida.
- **Descoberta:** no original, os dividendos travam só os clubes ricos. Tirá-los dá mais dinheiro aos grandes.
- **Notas:** o `settings.txt` criado pelo jogo descreve cada opção em inglês. O ecrã de férias soma dias com +7 e volta na véspera à noite. Depois de o treinador perder o clube, o jogo propõe o nome do último save e pergunta se o substitui: o ficheiro `2002-06-16` tinha afinal a data de 22 de junho, confirmada no jogo nas duas carreiras.
- **Falta:** várias épocas com esta regra; saber como o jogo calcula o valor; as restantes regras.
- **Decisões do utilizador:** ligar ou não cada regra; uma correção real de competição, com fonte.
- **Próximo passo:** comparar `fitness_fix` (condição física) numa época, com saves no fim da pausa de verão, que é quando a regra atua. As regras de regens e de treinadores precisam de mais épocas.

## 2026-12-30 — Comparação dos lugares anuais da primeira época

- **Feito:** `npm run bosman -- finances "<save>" "<divisão>" "<segundo save>"` compara dois saves clube a clube e diz se a regra `first_season_tickets` está ligada em cada um. Comparação em [REGRAS-DE-CARREIRA.md](REGRAS-DE-CARREIRA.md). A regra continua desligada no perfil.
- **Prova no jogo 0.9.0 (Linux):** um par de carreiras de julho de 2001 a junho de 2003, com a mesma semente. Em setembro de 2001, 110 de 128 clubes tinham mais dinheiro com a regra, e os clubes ingleses com dívidas eram 8 em vez de 19. Em junho de 2002 a Premier League já estava quase igual; em 2003 não há padrão comum. Zero problemas nas tabelas; save reaberto com a regra mantida.
- **Descoberta:** há uma terceira regra de dinheiro, `no_dividends` (sem dividendos aos acionistas), que não estava na nossa lista.
- **Notas:** a opção nativa `holiday_return_date` permite parar duas carreiras no mesmo dia. Não cliques antes de as férias acabarem: o clique interrompe-as. As sessões agendadas só têm acesso GitHub ao Touchline-Legacy; o código publicado da Bosman não foi consultado nesta sessão.
- **Falta:** um segundo par com outra semente; saber para onde vai o dinheiro; as restantes regras.
- **Decisões do utilizador:** ligar ou não cada regra; uma correção real de competição, com fonte.
- **Próximo passo:** comparar `no_dividends` da mesma forma, com paragem antes e depois do fim da época, porque os clubes acumulam dinheiro a mais e esta regra pode agravá-lo.

## 2026-12-30 — Comparação da inflação

- **Feito:** `npm run bosman -- finances "<save>" "<divisão>"` mostra, só por leitura, saldos e salários por clube e se a inflação está ligada. Comparação em [REGRAS-DE-CARREIRA.md](REGRAS-DE-CARREIRA.md). A regra continua desligada no perfil.
- **Prova no jogo 0.9.0 (Linux):** dois pares de carreiras de 2001/02 a julho de 2006, com a mesma semente em cada par, uma sem inflação e outra com. Clubes e pessoas iguais em tudo até 1 de junho de 2002. Em julho de 2006, com inflação: salários semanais +18% a +22% na Premier League e +9% na Primeira Liga; saldo mediano da Primeira Liga +22% a +35%. Save com inflação reaberto. Saldos lidos iguais aos da memória do jogo em 80 e 52 clubes.
- **Descoberta:** os clubes acumulam muito dinheiro mesmo sem inflação, e a regra não o corrige. O valor dos jogadores não mudou até 2006.
- **Notas:** o jogo oficial corre sem ecrã com as suas opções de teste (`RECOMP_SCRIPT`, `RECOMP_STATE_DUMP`, `RECOMP_SAVE_AFTER_DAYS`, `-seed`). Sem `RECOMP_TURBO`, uma época com Inglaterra e Portugal demora cerca de 6 minutos, com duas carreiras ao mesmo tempo.
- **Falta:** épocas depois de 2008; as restantes regras.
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
