# Regras de carreira longa: comparações

Uma regra fixa-se quando a carreira começa e não se muda depois. As comparações abaixo foram feitas antes da escolha.

## Escolha do utilizador (30 de dezembro de 2026)

| Regra | No perfil | Razão |
|---|---|---|
| `inflation` | Ligada | Crescimento histórico, sem valores absurdos |
| `first_season_tickets` | Ligada | Lugares cativos |
| `managers_retire_later` | Ligada | |
| `regen_fresh_skills` | Ligada | |
| `regen_fixes` | Ligada | |
| `no_dividends` | Desligada | Não favorecer os clubes grandes |
| `fitness_fix` | Desligada | Os jogadores devem perder forma no verão |
| `manager_style_fix` | Desligada | Os treinadores mantêm a identidade |

Perfis novos já trazem estas regras. Num perfil existente, com o jogo fechado:

```bash
npm run historico:regras
```

No Windows: `npm.cmd run historico:desktop:regras`. O comando guarda uma cópia do `settings.txt` e não toca em saves. As regras só valem para **carreiras novas**.

**Pedido que o jogo não oferece:** um treinador adaptar a tática só depois de maus resultados. Precisa de código na Bosman.

## Teste de 10 épocas com as regras escolhidas

Duas carreiras de férias, de 14 de julho de 2001 a 13 de julho de 2011, em Linux, com Inglaterra e Portugal e a mesma semente. Uma tem as cinco regras escolhidas; a outra tem as mesmas menos a inflação.

| Medida | Julho de 2001 | 2011 com inflação | 2011 sem inflação |
|---|---|---|---|
| Premier League, salários por semana, total | £7,8 M | £15,9 M | £9,2 M |
| Premier League, saldo mediano por clube | £13,6 M e £13,8 M | £112,3 M | £60,0 M |
| Primeira Liga, salários por semana, total | £1,1 M | £2,5 M | £1,4 M |
| Primeira Liga, saldo mediano por clube | £1,7 M | £56,1 M | £18,7 M |
| Jogador mais caro na pesquisa do jogo | não medido | £25,5 M (Defoe) | £22 M (Joe Cole) |

- **Os salários crescem perto da realidade.** Com inflação, os da Premier League multiplicaram por 2,0 em dez épocas. Na realidade passaram de [£706 milhões em 2001/02](https://bbctodays.pages.dev/2/hi/business/3109835.stm) para [quase £1,6 mil milhões em 2010/11](https://www.deloitte.com/content/dam/assets-shared/legacy/docs/uk-sbg-annual-football-finance-review-2012-highlights.pdf), ou seja, 2,3 vezes. Sem inflação, só 1,2 vezes. O primeiro valor vem de uma cópia da notícia da BBC.
- **O valor dos jogadores não dispara.** O mais caro da pesquisa vale £25,5 milhões em 2011.
- **O dinheiro parado é o ponto fraco.** Os clubes acumulam muito, mesmo sem inflação, e a inflação aumenta-o: o Sunderland tinha £216 milhões. Nenhuma das oito regras o corrige.
- **Os jogadores mantêm-se equilibrados.** Eram 10 569 em 2001 e 10 457 em 2011. Com capacidade de 150 ou mais, 495 e 488. A idade média subiu de 24,1 para 26,5 anos.
- **O Posicionamento não cresceu depois de 2004.** Nos guarda-redes ficou entre -18,6 e -19,8; nos jogadores de campo, entre -18,8 e -17,6. Em 2001 eram -13,2 e -28,5.
- **Entraram 1871 jogadores reais**, pela contagem do save.
- **Plantéis:** entre 24 e 41 jogadores na Premier League e entre 25 e 34 na Primeira Liga, em 2011.
- As verificações de tabelas do próprio jogo deram zero problemas nas duas carreiras. O save de 2011 foi reaberto com as regras desligadas nas opções e o jogo manteve-as ligadas.

**Limites:** é um só par. Falta de 2011 a 2027 e o que acontece depois da tabela; o texto do jogo diz que o último nível se mantém. Os salários reais e os do jogo não medem exatamente o mesmo: serve o ritmo, não o valor. Não há uma carreira de dez épocas sem as regras dos jogadores novos para comparar.

## Inflação (`inflation`)

**O que o jogo diz:** salários, transferências e receitas dos clubes crescem a cada 1 de julho, segundo uma tabela de crescimento real de 2001/02 a 2026/27. Depois disso ficam no último nível.

**O que a tabela publicada (código 0.8.16) prevê:** salários e receitas sobem cerca de 22% até 2005/06 e 38% a partir de julho de 2006. As transferências só começam a subir em 2008/09. A tabela da 0.9.0 não foi lida: **por confirmar**.

### Prova no jogo 0.9.0

Quatro carreiras de férias, em dois pares, de 14 de julho de 2001 a julho de 2006, em Linux. Base 3.9.60, Inglaterra e Portugal, Changing rules e Real Regens ligados, e a mesma semente de sorte dentro de cada par. A única diferença é a inflação. Até 1 de junho de 2002, os dados de todos os clubes e pessoas são iguais dentro de cada par; a diferença começa com a primeira subida.

Valores em milhões de libras, em julho de 2006:

| Liga | Medida | Par 1: sem → com | Par 2: sem → com |
|---|---|---|---|
| Primeira Liga | Saldo mediano por clube | 17,2 → 23,2 | 18,5 → 22,6 |
| Primeira Liga | Salários por semana, total | 1,38 → 1,51 | 1,34 → 1,46 |
| Premier League | Saldo mediano por clube | 42,7 → 57,2 | 45,6 → 62,0 |
| Premier League | Salários por semana, total | 9,32 → 11,32 | 9,40 → 11,06 |

- **Os dois pares dizem o mesmo.** Com inflação, os salários totais sobem 9% na Primeira Liga e 18% a 22% na Premier League; o saldo mediano sobe entre 22% e 36%.
- **Na Liga de Honra** os salários totais sobem cerca de um terço, mas o saldo mediano sobe num par e desce no outro: sem conclusão.
- **Valor dos jogadores:** sem diferença clara em junho de 2006, como a tabela faz prever.
- **O dinheiro acumula-se em todas as carreiras.** Sem inflação, o saldo mediano da Primeira Liga passou de 1,7 para 17 a 18 milhões em cinco épocas. A inflação não corrige isso.
- As verificações de tabelas do próprio jogo deram zero problemas. Um save com inflação foi reaberto e o jogo confirmou a regra, mesmo sem ela nas opções.

**Limites:** são só dois pares de carreiras. Depois da primeira diferença, os jogos e as transferências seguem caminhos próprios, por isso parte da distância é acaso. Faltam as épocas depois de 2008, quando as transferências sobem.

## Dinheiro dos lugares anuais na primeira época (`first_season_tickets`)

**O que o jogo diz:** os clubes recebem o dinheiro dos lugares anuais também na primeira época, semana a semana, como nas seguintes. No original, o da primeira época não chega.

### Prova no jogo 0.9.0

Um par de carreiras de férias, de 14 de julho de 2001 a 25 de junho de 2003, em Linux, com a mesma base, as mesmas ligas e a mesma semente. Os dois saves de partida só diferiam em 2 bytes, um deles o da regra. As duas usaram também a opção nativa de voltar de férias numa data marcada, para parar no mesmo dia.

Saldo total em milhões de libras, sem → com a regra. São sempre os clubes que começaram em cada divisão:

| Clubes que começaram em | 28 set. 2001 | 27 jun. 2002 | 25 jun. 2003 |
|---|---|---|---|
| Premier League (20) | 272,8 → 409,6 | 457,4 → 461,5 | 616,7 → 593,3 |
| First Division (24) | 5,8 → 89,6 | 117,6 → 191,6 | 159,5 → 280,9 |
| Second Division (24) | 12,5 → 33,0 | 83,5 → 84,4 | 128,4 → 100,8 |
| Third Division (24) | 15,5 → 20,9 | 35,6 → 40,5 | 39,3 → 48,3 |
| Primeira Liga (18) | 90,6 → 139,8 | 152,9 → 179,3 | 226,3 → 254,9 |
| Segunda Liga (18) | 16,7 → 22,8 | 18,5 → 22,5 | 17,0 → 43,0 |

- **O arranque fica mais folgado.** Em setembro, 110 dos 128 clubes tinham mais dinheiro com a regra. Nas quatro divisões inglesas, os clubes com dívidas eram 8 em vez de 19.
- **Os grandes ganham mais em dinheiro.** Até setembro, a diferença foi de 11 a 15 milhões em Benfica, Sporting e Porto. A mediana da Primeira Liga foi de 0,9 milhões.
- **O efeito esbate-se.** Em junho de 2002 a Premier League já estava quase igual. Em junho de 2003 não há um padrão comum: umas divisões têm mais, outras menos.
- As verificações de tabelas do próprio jogo deram zero problemas. O save com a regra foi reaberto com ela desligada nas opções e o jogo manteve-a ligada.

**Limites:** é um só par. O efeito de setembro é geral; os valores de 2002 e 2003 misturam-se com jogos e transferências diferentes e podem ser acaso. Não foi medido para onde foi o dinheiro. Em 2003, um save é da tarde e o outro da noite do mesmo dia.

## Sem dividendos aos acionistas (`no_dividends`)

**O que o jogo diz:** nenhum clube paga dividendos aos acionistas no fim da época. O dinheiro fica no clube.

### Prova no jogo 0.9.0

Um par de carreiras de férias, de 14 de julho de 2001 a 22 de junho de 2002, em Linux, com a mesma base, as mesmas ligas e a mesma semente. No arranque, o único dado de regras diferente era o desta regra.

O ecrã **Expenditure** do jogo tem uma linha **Dividends**. No Leeds, em junho de 2002, mostrava £14.111.440 sem a regra e £0 com ela.

Dividendos de junho de 2002 na carreira sem a regra, em milhões de libras:

| Clube | Saldo a 10 de junho | Dividendo |
|---|---|---|
| Leeds United | 48,8 | 14,1 |
| Porto | 38,7 | 9,7 |
| Manchester United | 37,3 | 7,5 |
| Arsenal | 31,4 | 6,8 |
| Liverpool | 41,9 | 6,5 |
| Benfica | 16,4 | 3,6 |
| Sporting | 20,8 | 2,8 |

- **Só os clubes ricos pagam.** Foram 4 em 20 na Premier League, 3 em 18 na Primeira Liga e nenhum nas outras três divisões inglesas nem na Segunda Liga. Em todo o mundo pagaram 38 clubes, 290 milhões no total. Com a regra, nenhum pagou.
- **O original trava os grandes.** Entre 10 e 22 de junho, Porto, Benfica e Sporting desceram entre 2,6 e 10,2 milhões. Com a regra subiram cerca de 1 milhão cada, como quase toda a liga.
- **O que isto quer dizer para a escolha:** ligar a regra dá mais dinheiro a quem já tem mais. Os clubes já acumulam dinheiro a mais no jogo original, por isso pode agravar o problema. É uma conclusão nossa; várias épocas ficam **por confirmar**.
- O save com a regra foi reaberto com ela desligada nas opções. O jogo manteve-a ligada, e continuou ligada depois de gravar outra vez.

**Limites:** é um só par e uma só época. As duas carreiras já eram diferentes a 17 de maio. Um clube saudita já tinha então pago dividendos numa delas, o que pode explicar a separação: **por confirmar**. Por isso, a prova é o dividendo de cada clube, e não a diferença de saldos entre as duas. Não sabemos como o jogo calcula o valor. Os totais vêm de um campo do save localizado por observação: coincide com o ecrã do Leeds, o único clube comparado.

## Condição física nas férias (`fitness_fix`)

**O que o jogo diz:** os jogadores não perdem condição na pausa entre épocas. Nos países não selecionados, também não a perdem na sua própria primavera. Contratos, transferências e lesões seguem as épocas do original.

### Prova no jogo 0.9.0

Um par de carreiras de férias, de 14 de julho de 2001 a 13 de agosto de 2002, em Linux, com a mesma base, as mesmas ligas (Inglaterra e Portugal) e a mesma semente. Como controlo, duas carreiras novas com a regra desligada deram saves iguais em todos os bytes.

O ecrã do plantel do Arsenal, coluna **Cond.**, mostrava a 14 de julho de 2001 entre 85% e 89% sem a regra e 99% com ela.

Condição média dos jogadores de cada divisão, sem → com a regra:

| Divisão | 14 jul. 2001 | 17 ago. 2001 | 30 mai. 2002 | 10 jul. 2002 | 13 ago. 2002 |
|---|---|---|---|---|---|
| Premier League | 85,9 → 99,3 | 98,5 → 99,8 | 97,3 → 100 | 89,7 → 100 | 99,8 → 100 |
| First Division | 85,5 → 99,3 | 99,2 → 99,9 | 97,3 → 99,9 | 89,0 → 100 | 100 → 99,9 |
| Primeira Liga | 78,9 → 99,3 | 99,8 → 100 | 99,9 → 100 | 74,7 → 100 | 99,1 → 100 |
| Segunda Liga | 78,5 → 99,3 | 99,8 → 100 | 100 → 99,9 | 73,7 → 100 | 99,1 → 99,9 |

- **A diferença é grande em julho.** A 10 de julho de 2002, a condição média era de 75% na Primeira Liga e de 90% na Premier League. Com a regra, 100%.
- **Quase desaparece antes dos jogos a sério.** A meio de agosto, as médias destas quatro divisões estavam entre 98,5% e 100% nas duas carreiras. A pré-época recupera os jogadores.
- **O que muda para ti:** sem a regra, a pré-época serve para recuperar o plantel. Com ela, os jogadores chegam prontos aos primeiros jogos de preparação. É uma conclusão nossa.
- **Atua logo no arranque.** O jogo simula os dias antes de 14 de julho, por isso as duas carreiras já nascem com lesões e notícias diferentes.
- As verificações de tabelas do próprio jogo deram zero problemas. O save com a regra foi reaberto com ela desligada nas opções; gravado outra vez, manteve-a ligada.

**Limites:** é um só par e pouco mais de uma época. Não medimos lesões, resultados nem jogos de preparação. O efeito na primavera dos países não selecionados fica **por confirmar**. As médias incluem reservas e jovens.

## Reforma dos treinadores (`managers_retire_later`)

**O que o jogo diz:** quem não joga, incluindo treinadores, reforma-se aos 65 anos mais 0 a 9 se estiver sem clube, e aos 70 mais 0 a 4 se tiver clube.

### Prova no jogo 0.9.0

Um par de carreiras de férias, de 14 de julho de 2001 a 24 de julho de 2003, em Linux, com a mesma base, as mesmas ligas (Inglaterra e Portugal) e a mesma semente. No arranque, os saves só diferiam no dado da regra e na lista de reformas.

O caso mais visível é **Bobby Robson**, treinador do Newcastle, de 68 anos no arranque. Sem a regra, a reforma já estava marcada para junho de 2002. A 19 de julho de 2002, a pesquisa do jogo já não o encontrava. Com a regra, continuava no Newcastle.

Pessoas que saíram do jogo, sem → com a regra:

| Grupo | Até 19 jul. 2002 | De 2002 a 24 jul. 2003 | Total |
|---|---|---|---|
| Treinadores principais com clube | 1 → 0 | 2 → 0 | 3 → 0 |
| Treinadores principais sem clube, incluindo selecionadores | 4 → 3 | 4 → 0 | 8 → 3 |
| Restante pessoal (adjuntos, olheiros, dirigentes e outros) | 43 → 31 | 59 → 62 | 102 → 93 |

- **Os treinadores principais ficam mais tempo.** No verão de 2003, com a regra, nenhum tinha a reforma marcada. Sem ela eram 7, entre eles os do Derby e do Parma.
- **No restante pessoal quase nada muda.** Em 2003 saíram 34 pessoas de 63 anos ou a caminho deles sem a regra e 38 com ela, embora o texto da opção fale em 70 anos para quem tem clube. Não sabemos porquê: **por confirmar**.
- **Há entre 481 e 504 treinadores principais em cada save.** Três reformas em duas épocas são poucas. O efeito maior deve aparecer em carreiras longas. É uma conclusão nossa.
- As verificações de tabelas do próprio jogo deram zero problemas. O save com a regra foi reaberto com ela desligada nas opções; gravado outra vez, manteve-a ligada.

**Limites:** é um só par e duas épocas. As duas carreiras seguem caminhos diferentes, por isso parte da distância é acaso. Contámos como saída uma pessoa cujo registo passou a ser de outra; não distinguimos a reforma de outra causa. Três treinadores sem clube saíram com a regra ligada, com 57 anos ou menos.

## Estilo dos treinadores (`manager_style_fix`)

**O que o jogo diz:** quando um clube do computador contrata um treinador, ele recebe o Ataque, o Jogo direto e a Pressão de um treinador do primeiro dia, de um clube do mesmo nível. Os valores que a base de dados já dá mantêm-se. Não se aplica ao teu clube nem às seleções.

### Prova no jogo 0.9.0

Um par de carreiras de férias, de 14 de julho de 2001 a 12 de julho de 2002, em Linux, com a mesma base, as mesmas ligas (Inglaterra e Portugal) e a mesma semente. No arranque, os saves só diferiam no dado da regra e em três bytes de um ficheiro geral; clubes, pessoas e estilos eram iguais.

| Medida, num ano | Sem a regra | Com a regra |
|---|---|---|
| Treinadores que chegaram a um clube | 42 | 41 |
| Destes, os que mudaram de estilo | 0 | 21 |

Dois treinadores vistos no ecrã de perfil do jogo:

| Treinador | Sem a regra | Com a regra |
|---|---|---|
| Steve Cotterill | Cardiff: "cautious but direct style" | Blackpool: "no preferred style" |
| Steve Spooner | Cheltenham: "no preferred style" | Leyton Orient: "direct attacking style" e "close down the opposition" |

- **Sem a regra, o treinador leva o seu estilo para o clube novo.** Com ela, cerca de metade muda ao ser contratada.
- **Os outros 20 não mudaram** porque a base de dados já dá os três valores deles. É a nossa leitura de um dado do save que bate certo nos 41 casos.
- **Os valores novos vêm de treinadores do primeiro dia**, como o texto promete. Não confirmámos que o clube de origem seja do mesmo nível: **por confirmar**.
- **Num ano, as médias por divisão pouco mudam** nas duas carreiras. O efeito pensado para carreiras longas não foi medido.
- **O que isto quer dizer para a escolha:** a regra protege o estilo dos clubes, mas tira identidade a treinadores conhecidos sem estilo na base. Jim Jefferies, por exemplo, ficou com outros valores no Wimbledon. É uma conclusão nossa.
- As verificações de tabelas do próprio jogo deram zero problemas. O save com a regra foi reaberto com ela desligada nas opções; gravado outra vez, manteve-a ligada.

**Limites:** é um só par e um só ano. As contratações diferem entre as duas carreiras, por isso não comparámos resultados nem táticas em jogo. Não medimos os antigos jogadores que se tornam treinadores.

## Capacidades dos jogadores novos (`regen_fresh_skills`)

**O que o jogo diz:** um jogador novo recebe a Antecipação e a Decisão que um jogo novo daria à sua idade; um guarda-redes recebe também os Reflexos e o Jogo de mãos (Handling). Sem a regra, estes valores vão-se afastando a cada geração.

### Prova no jogo 0.9.0

Um par de carreiras de férias, de 14 de julho de 2001 a 24 de julho de 2003, em Linux, com a mesma base, as mesmas ligas (Inglaterra e Portugal) e a mesma semente. No arranque, os saves só diferiam no dado da regra e em dois bytes de um ficheiro geral; jogadores e capacidades eram iguais.

Em dois anos entraram perto de 890 jogadores em cada carreira: cerca de 645 inventados pelo jogo e 250 reais, dos Real Regens. A tabela mostra a média dos **inventados**, em valores internos do save. Vão de cerca de -128 a 127 e não são os números de 1 a 20 do ecrã.

| Grupo | Capacidade | Sem a regra | Com a regra | Jovens de 2001 |
|---|---|---|---|---|
| Guarda-redes (41 e 40) | Antecipação | -0,3 | -10,5 | -18,3 |
| Guarda-redes | Decisão | -6,7 | -18,1 | -16,4 |
| Guarda-redes | Jogo de mãos | 18,4 | 2,3 | -0,8 |
| Guarda-redes | Reflexos | -11,6 | 3,8 | 0,4 |
| Jogadores de campo (606 e 604) | Antecipação | -38,0 | -27,8 | -31,2 |
| Jogadores de campo | Decisão | -31,6 | -26,8 | -32,5 |

"Jovens de 2001" são os jogadores nascidos a partir de 1981 no save de partida.

- **O efeito maior é nos guarda-redes.** Sem a regra, os inventados nascem com melhores mãos e piores reflexos do que os jovens de 2001. Com ela, ficam perto deles.
- **Nos jogadores de campo, sobe sobretudo a Antecipação.** Na Decisão a diferença é pequena, e a carreira sem a regra até ficou mais perto dos jovens de 2001.
- **Os jogadores reais não mudam.** As médias deles são quase iguais nas duas carreiras. Com os Real Regens ligados, a regra só toca nos inventados.
- **O resto não mudou.** A Marcação e o Posicionamento, que a regra não promete alterar, ficaram praticamente iguais.
- **Quanto se nota no ecrã:** no perfil de Moritz Volz, -28 aparece como 10 e -8 como 12. Uma diferença de 10 vale perto de 1 ponto nesse jogador. É uma estimativa nossa, a partir de um só perfil.
- **O que isto quer dizer para a escolha:** numa carreira muito longa, a regra deve manter os guarda-redes novos mais parecidos com os de 2001. É uma conclusão nossa. Em dois anos não se vê um afastamento a crescer: isso fica **por confirmar**.
- As verificações de tabelas do próprio jogo deram zero problemas. O save com a regra foi reaberto com ela desligada nas opções; gravado outra vez, manteve-a ligada.

**Limites:** é um só par e dois anos, uma só geração de jogadores. São poucos guarda-redes; as médias deles podem variar 2 a 3 unidades por acaso. Os jogadores continuam a evoluir depois de entrarem, por isso parte dos valores já não é a de entrada. A separação entre reais e inventados foi feita só para esta análise, por apelido e data de nascimento, com a lista do jogo instalado; o total de reais bate certo com a contagem do save nas duas carreiras.

## Correções dos jogadores novos (`regen_fixes`)

**O que o jogo diz:** um jogador novo já não entra num clube com 45 jogadores ou mais. Os mais velhos, de um país não carregado, recebem idades jovens. O Posicionamento passa a vir da distribuição de 2001, para não crescer a cada geração.

### Prova no jogo 0.9.0

Um par de carreiras de férias, de 14 de julho de 2001 a 24 de julho de 2003, em Linux, com a mesma base, as mesmas ligas (Inglaterra e Portugal) e a mesma semente. No arranque, os saves só diferiam no dado da regra e em três bytes de um ficheiro geral.

Em dois anos entraram 903 jogadores sem a regra e 934 com ela, dos quais 662 e 661 inventados pelo jogo. Os números abaixo são só dos **inventados**.

| Medida | Sem a regra | Com a regra | Jovens de 2001 |
|---|---|---|---|
| Nascidos até 1980 (22 anos ou mais em julho de 2003) | 151 | 0 | — |
| Posicionamento dos guarda-redes (44 e 45) | 1,9 | -18,1 | -15,8 |
| Posicionamento dos defesas (245 e 241) | -7,4 | -3,0 | -24,1 |
| Posicionamento dos médios (239 e 245) | -23,7 | -17,9 | -34,1 |
| Posicionamento dos avançados (134 e 130) | -24,3 | -25,0 | -34,0 |

O Posicionamento está em valores internos do save, de cerca de -128 a 127. "Jovens de 2001" são os jogadores nascidos a partir de 1981 no save de partida.

- **O efeito mais claro é nas idades.** Sem a regra, quase um em cada quatro inventados já é adulto, nascido entre 1975 e 1980. Com ela, nenhum nasceu antes de 1981. Os 151 são todos de fora de Inglaterra e Portugal.
- **Visto no ecrã:** sem a regra, o irlandês Declan Geoghegan, do Swansea, é um jogador inventado com 26 anos, nascido a 17.9.76.
- **Nos guarda-redes, o Posicionamento volta ao nível de 2001.** Sem a regra, nascem claramente acima.
- **Nos jogadores de campo não se vê ganho em dois anos.** Defesas e médios ficaram até mais longe dos jovens de 2001 com a regra. O texto fala do crescimento a cada geração, e aqui só há uma: **por confirmar**.
- **Clubes com 45 jogadores ou mais:** passaram de 17 em 2001 para 11 sem a regra e 7 com ela. Pode ser acaso. Os saves não mostram o tamanho do plantel no dia de cada entrada, por isso o limite fica **por confirmar**.
- **O que isto quer dizer para a escolha:** com a regra, os inventados chegam quase todos como jovens, o que é mais natural. Em troca, o jogo deixa de repor adultos nos países que não escolheste. É uma conclusão nossa.
- As verificações de tabelas do próprio jogo deram zero problemas. O save com a regra foi reaberto com ela desligada nas opções; gravado outra vez, manteve-a ligada.

**Limites:** é um só par e dois anos. Os valores são os de julho de 2003, não os do dia da entrada. São poucos guarda-redes. A separação entre reais e inventados foi feita só para esta análise, por nome e data de nascimento, com a lista do jogo instalado; o total de reais bate certo com a contagem do save nas duas carreiras (241 e 273).

## Medir na tua carreira

Só leitura; o save não muda.

```bash
npm run bosman -- finances "<carreira.sav>" "Primeira Liga"
```

Mostra o saldo e os salários semanais de cada clube, a mediana, o total e se as três regras de dinheiro acima estão ligadas. Usa o nome da divisão que o jogo mostra nessa época: a Segunda Liga passa a **Liga de Honra** em 2005/06. Os valores estão em libras, antes da moeda escolhida no jogo.

Para comparar dois saves da mesma data, clube a clube, junta o segundo no fim. Os clubes que só estão numa das divisões são listados à parte:

```bash
npm run bosman -- finances "<carreira.sav>" "Primeira Liga" "<outra.sav>"
```

O comando não lê a data do jogo: confirma-a tu, dentro do jogo. O nome do ficheiro pode enganar se gravares por cima.

O leitor foi comparado com a memória do próprio jogo: saldos iguais em 80 clubes em 2001 e em 52 clubes em 2006. O total de salários vem do campo que o código publicado descreve; é maior do que a soma dos contratos principais.

Para a condição física, clube a clube, com a média e o jogador mais baixo:

```bash
npm run bosman -- condition "<carreira.sav>" "Primeira Liga"
```

Diz também se a regra `fitness_fix` está ligada. O campo foi localizado por observação e coincide com o ecrã do Arsenal em julho de 2001 e em julho de 2002. Um jogador com lesão ligeira pode aparecer no jogo com menos: 90% no ecrã e 100% no save.

Para as reformas já marcadas, com a data prevista:

```bash
npm run bosman -- retirements "<carreira.sav>"
```

Conta os jogadores e lista o restante pessoal, com clube e data de nascimento. Diz também se a regra `managers_retire_later` está ligada. Atenção: **revela informação escondida**. O perfil de Colin Addison, do Swansea, não mostrava a reforma já marcada. A lista foi localizada por observação; os 15 nomes de 2001 saíram todos do clube até julho de 2002. Duas datas de nascimento coincidem com o ecrã do jogo. Uma data prevista num ano bissexto pode falhar por um dia: **por confirmar**.

Para o estilo dos treinadores de uma divisão, de 1 a 20, com a média:

```bash
npm run bosman -- styles "<carreira.sav>" "Primeira Liga"
```

Diz também se a regra `manager_style_fix` está ligada. O perfil no jogo só mostra uma frase, por isso os números **revelam informação escondida**. Os campos foram localizados por observação e batem certo com as frases dos dois treinadores acima, nas duas carreiras. Um clube sem treinador do computador, como o teu, aparece à parte.

Para as capacidades dos jogadores que entraram entre dois saves da mesma carreira, do mais antigo para o mais recente:

```bash
npm run bosman -- newcomers "<primeiro.sav>" "<mais recente.sav>"
```

Mostra as médias dos guarda-redes e dos jogadores de campo novos, ao lado dos jovens do primeiro save, quantos nasceram em cada ano, e diz se as regras `regen_fresh_skills` e `regen_fixes` estão ligadas. Junta jogadores reais e inventados; diz só quantos reais entraram desde o início da carreira. As posições dos campos são as do registo de jogador conhecido do jogo original e batem certo com os perfis de Moritz Volz e David Seaman no jogo.

## Por comparar

Nada da lista inicial. As oito regras têm uma primeira comparação e a escolha está feita.
