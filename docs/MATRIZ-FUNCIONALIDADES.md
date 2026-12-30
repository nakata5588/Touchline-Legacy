# Matriz de funcionalidades

Estado em 28 de dezembro de 2026, face à Bosman 0.9.0. A prova de cada via está em [AUDITORIA.md](AUDITORIA.md).

**Via**

- **Nativo**: já existe no jogo.
- **Touchline**: existe no jogo e o perfil Touchline liga-o.
- **Regra**: opção nativa que se escolhe ao criar a carreira.
- **Dados**: base de dados própria ou `formats.tsv`.
- **Autor**: mecânica ou ecrã novo; exige colaboração com o autor da Bosman.

**Notas**: Valor, Realismo e Facilidade de uso de 1 a 5. Custo técnico e Impacto na performance: B baixo, M médio, A alto. Prioridade: P1 a seguir, P2 depois, P3 mais tarde, — já resolvido. São avaliações nossas, não medições.

## Gestão desportiva

| Função | O que existe hoje | Via | Valor | Real. | Uso | Custo | Perf. | Prior. |
|---|---|---|---|---|---|---|---|---|
| Planeamento e profundidade do plantel | Team views com melhor onze e alternativas; equipas guardadas | Nativo + Touchline | 5 | 4 | 5 | B | B | — |
| Comparação de jogadores | Compare two chosen players | Nativo | 5 | 4 | 5 | B | B | — |
| Adequação a posições | Campo com as posições no perfil | Touchline | 4 | 4 | 5 | B | B | — |
| Evolução de atributos | Sem histórico visível encontrado | Autor | 5 | 5 | 4 | M | B | P2 |
| Promessas e tempo de jogo | Só promessa de estatuto no plantel | Autor | 4 | 5 | 3 | A | B | P3 |
| Hierarquia, dinâmicas, mentoria | Só moral e influência | Autor | 3 | 4 | 3 | A | M | P3 |
| Personalidade e profissionalismo | Atributos mentais existem, em parte escondidos | Nativo parcial | 3 | 4 | 4 | M | B | P3 |
| Histórico de lesões | Separador Injuries & Bans | Nativo | 4 | 5 | 5 | B | B | — |
| Análise do adversário e pré-jogo | Next Match e plantel adversário; sem relatório | Autor | 5 | 5 | 4 | M | B | P2 |

## Jogo e táticas

| Função | O que existe hoje | Via | Valor | Real. | Uso | Custo | Perf. | Prior. |
|---|---|---|---|---|---|---|---|---|
| Jogo em 2D, momentum, repetição | Skin Dark | Touchline | 5 | 4 | 5 | B | B | — |
| Com e sem bola | Separadores With Ball e Without Ball | Nativo | 5 | 4 | 4 | B | B | — |
| Instruções individuais e coletivas, intensidade | Instruções do motor original | Nativo | 5 | 4 | 4 | B | B | — |
| Funções (roles) modernas | Não existem | Autor | 4 | 4 | 3 | A | M | P3 |
| Transições e bolas paradas detalhadas | Só o que o motor original oferece | Autor | 3 | 4 | 3 | A | M | P3 |
| Estatísticas de jogo e classificações | Match Stats e Player Ratings, com cor e decimais | Nativo + Touchline | 4 | 4 | 5 | B | B | — |
| Mapas de remates e de calor, redes de passes | Sem dados de posição fiáveis e acessíveis | Autor | 3 | 4 | 4 | A | M | P3 |
| xG | Não calcular: as imagens 2D são uma representação, não provam a origem real do remate | Autor | 2 | 3 | 4 | A | B | Só com dados |

## Treino

| Função | O que existe hoje | Via | Valor | Real. | Uso | Custo | Perf. | Prior. |
|---|---|---|---|---|---|---|---|---|
| Planos por grupo e área | General, Fitness, Shooting, Skill, Tactics, Gk e dois livres | Nativo | 4 | 3 | 5 | B | B | — |
| Treino de nova posição | Existe; há regra para evitar queixas | Nativo + Regra | 4 | 4 | 5 | B | B | — |
| Condição e recuperação | Condição visível; regra `fitness_fix`, [comparada](REGRAS-DE-CARREIRA.md) numa época | Regra | 4 | 4 | 5 | B | B | P1 |
| Calendário semanal, carga, prevenção de lesões, preparação de jogos | Não existem | Autor | 3 | 4 | 3 | A | B | P3 |

## Scouting e mercado

| Função | O que existe hoje | Via | Valor | Real. | Uso | Custo | Perf. | Prior. |
|---|---|---|---|---|---|---|---|---|
| Rede de olheiros | Um separador por olheiro, até sete visíveis | Nativo | 5 | 4 | 4 | B | B | — |
| Última avaliação no perfil | Estrelas do último relatório | Touchline | 4 | 4 | 5 | B | B | — |
| Conhecimento progressivo e incerteza | Attribute Masking; ligado na carreira de teste | Nativo | 5 | 5 | 5 | B | B | — |
| Shortlists e pesquisa com filtros | Existem | Nativo | 5 | 4 | 5 | B | B | — |
| Cláusulas de transferência | Prestações, percentagem da próxima venda, valor por jogos, trocas | Nativo | 5 | 5 | 4 | B | B | — |
| Empréstimos | Existem; várias regras opcionais | Nativo + Regra | 4 | 4 | 4 | B | B | — |
| Opção e obrigação de compra | Não encontradas | Autor | 4 | 5 | 4 | M | B | P3 |
| Agentes | Não encontrados | Autor | 2 | 4 | 2 | A | B | P3 |

## Staff e níveis de responsabilidade

| Função | O que existe hoje | Via | Valor | Real. | Uso | Custo | Perf. | Prior. |
|---|---|---|---|---|---|---|---|---|
| Treinadores, olheiros, fisioterapeutas | Existem | Nativo | 4 | 4 | 4 | B | B | — |
| Diretor desportivo | Existe como cargo; delegação completa não | Nativo parcial | 3 | 4 | 4 | A | B | P3 |
| Analistas, diretores técnico e de formação | Não existem | Autor | 2 | 4 | 3 | A | B | P3 |
| Perfis de treinador e presidente | Existem | Touchline | 3 | 3 | 5 | B | B | — |
| Níveis Treinador, Manager e Manager Plus | Só delegação pontual ao assistente e em férias | Autor | 4 | 4 | 5 | A | B | P3 |

## Clube, finanças e identidade

| Função | O que existe hoje | Via | Valor | Real. | Uso | Custo | Perf. | Prior. |
|---|---|---|---|---|---|---|---|---|
| Receitas e despesas | O jogo separa bilheteira, lugares anuais, televisão, merchandising, prémios, salários, juros e manutenção | Nativo | 4 | 4 | 5 | B | B | — |
| Inflação histórica | Regra `inflation`, [comparada](REGRAS-DE-CARREIRA.md) em cinco épocas | Regra | 5 | 5 | 5 | B | B | P1 |
| Receita de lugares anuais na 1.ª época | Regra `first_season_tickets`, [comparada](REGRAS-DE-CARREIRA.md) em duas épocas | Regra | 3 | 4 | 5 | B | B | P1 |
| Dividendos aos acionistas | O jogo paga-os no fim da época; a regra `no_dividends` elimina-os, [comparada](REGRAS-DE-CARREIRA.md) numa época | Regra | 2 | 2 | 5 | B | B | P2 |
| Preços de bilhetes e categorias | O jogador não decide | Autor | 4 | 4 | 3 | A | B | P2 |
| Patrocínios e naming rights | Sem linha própria nem negociação | Autor | 4 | 4 | 3 | A | B | P2 |
| Estádio e instalações | Capacidade, limite de expansão e nível de treino existem como dados | Dados; decisão: Autor | 4 | 4 | 3 | A | B | P2 |
| Centros de formação e academias no estrangeiro | Só academia no nível das instalações | Autor | 3 | 4 | 3 | A | B | P3 |
| Editor de equipamentos | Não existe | Autor | 2 | 3 | 4 | M | B | P3 |

## Mundo dinâmico

| Função | O que existe hoje | Via | Valor | Real. | Uso | Custo | Perf. | Prior. |
|---|---|---|---|---|---|---|---|---|
| Jogadores reais nas épocas certas | Real Regens; 146 entradas na nossa passagem de época | Touchline | 5 | 5 | 5 | B | B | — |
| Regras e formatos por época | Changing rules | Nativo | 5 | 5 | 5 | B | B | — |
| Correções de competições | `formats.tsv`, gerado por [`dados:competicoes`](CORRIGIR-COMPETICOES.md) | Dados | 4 | 5 | 4 | M | B | — |
| Jogadores investigados pela outra frente | Podem entrar numa base de dados, sem data futura | Dados; com data: Autor | 5 | 5 | 5 | M | B | P1 |
| Novos clubes, fusões, mudanças de nome | O jogo aplica movimentos entre divisões; o resto por confirmar | Dados / Autor | 4 | 5 | 4 | A | B | P2 |
| Correções de carreiras longas | `regen_fixes`, por comparar; `regen_fresh_skills`, `managers_retire_later` e `manager_style_fix`, [comparadas](REGRAS-DE-CARREIRA.md) em duas, duas e uma época | Regra | 5 | 4 | 5 | B | B | P1 |
| Começar antes de 2001/02 | Não suportado | Autor | 4 | 5 | 4 | A | B | P3 |

## O que cada geração trouxe e o que nos interessa

Resumo de fontes públicas secundárias. Não substitui jogar cada edição, e as alterações internas dos motores de jogo não estão documentadas publicamente com este detalhe.

| Edição | Novidades principais | Decisão |
|---|---|---|
| CM (1992) e CM 93 | Base da série; jogadores reais em 93 | Já na base |
| CM2 (1995), 96/97, 97/98 | Fotos dos estádios, ligas estrangeiras, lei Bosman, mais opções táticas | Já na base |
| CM3, 99/00, 00/01 | Mais media, direção, scouting e ligas; editor incluído | Já na base |
| CM 01/02 | **Referência do projeto** | Preservar |
| CM4 e 03/04 | Primeira vista 2D de cima | Resolvido pela skin Dark |
| FM 2005 e 2006 | Jogos psicológicos, palestras, novo treino | Não prioritário: mais cliques |
| FM 2007 | Scouting renovado, clubes afiliados | Scouting já serve |
| FM 2008 | Confiança dos adeptos, finanças, ajuste de orçamentos | Interessa: orçamento |
| FM 2009 e 2010 | 3D, conferências, criador de táticas, funções | 3D e conferências rejeitados; funções P3 |
| FM 2011 | Agentes, preparação de jogos, reputação dinâmica das ligas | Reputação interessa; agentes P3 |
| FM 2012 | Ligas adicionadas a meio da carreira | Interessa, depende do autor |
| FM 2013 | Modo clássico, diretor desportivo | Confirma a aposta na rapidez |
| FM 2014 | Promessas, instruções por texto | Promessas P3 |
| FM 2015 e 2016 | Estilos de treinador, análise de jogo, criar clube | Análise P3 |
| FM 2017 | Redes sociais, analistas | Redes sociais rejeitadas |
| FM 2018 | Dinâmicas, hierarquia, centro médico | P3, em versão simples |
| FM 2019 e 2020 | Treino refeito, visão do clube, centro de desenvolvimento | Objetivos do clube interessam |
| FM 2021 e 2022 | xG, central de dados | Só com dados reais da simulação |
| FM 2023 | Planeador de plantel | Coberto em parte por Team views |
| FM 2024 | Bolas paradas refeitas, intermediários | P3 |
| FM 26 | Formações com e sem bola, futebol feminino, interface nova | O CM já tem com e sem bola |

Candidatas a recuperar, **por confirmar** edição a edição: modos de desafio curtos e editor incluído no jogo.

Fontes: [CM na Wikipedia](https://en.wikipedia.org/wiki/Championship_Manager), [FM edição a edição, Sortitoutsi](https://sortitoutsi.net/content/77850/from-fm-2005-to-fm26-what-every-fm-game-brought-to-the-series).

## World League Football

Desenvolvido pela ALP Interactive e editado pela Atero Games, em acesso antecipado desde 9 de dezembro de 2026. Análise feita a partir de páginas públicas; **não jogámos o jogo**.

| O que anuncia | Interesse para nós |
|---|---|
| Direitos de TV por liga, que mudam ao longo do tempo | Alto; combina com a evolução histórica |
| Naming de estádio e bancada, bónus do patrocinador da camisola | Alto; modelo para o pedido ao autor |
| Relvado, manutenção e renovação | Médio |
| Academias no estrangeiro | Médio |
| Delegação ao diretor desportivo e aos adjuntos; modos Pro e Arcade | Alto; semelhante aos teus três níveis |
| Vida pessoal, rede social, escritório | Fora da visão |

As páginas consultadas não descrevem preços de bilhetes nem lugares anuais. Essas mecânicas serão desenho nosso.

Fontes: [Steam](https://store.steampowered.com/app/5484940/World_League_Football/), [página oficial](https://www.thisiswlf.com/), [diário de desenvolvimento 4](https://store.steampowered.com/news/app/5484940/view/704411368981267093).
