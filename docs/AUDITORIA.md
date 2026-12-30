# Auditoria técnica — 28 de dezembro de 2026

Âmbito: ramo `bosman-codespaces-r1` (commit `c1ffd8c`), `main`, código publicado da Bosman (`bfea366`), Bosman Editor (`dbb63d6`) e a versão oficial 0.9.0 para Linux, com o SHA-256 fixado no projeto.

Legenda: **Confirmado** = visto no jogo 0.9.0. **Código** = lido no código ou na documentação publicados (0.8.16). **Por confirmar** = sem prova.

## 1. Estado do Touchline-Legacy

| Componente | Origem | Estado |
|---|---|---|
| Lançador Codespaces (Xvfb, VNC, noVNC) | Touchline | Usado por ti; não foi executado nesta auditoria |
| Perfil histórico 2001/02 isolado | Touchline sobre opções nativas | **Confirmado** no jogo |
| Vistas modernas (`historico:modernizar`) | Touchline sobre opções nativas | **Confirmado** no jogo, ver secção 5 |
| Leitor de saves (época, regras, Real Regens, plantel) | Touchline, só leitura | **Confirmado** com saves comprimidos e reais |
| Lançador Windows | Touchline | Só testes sintéticos |
| Painel web na porta 6081 | Touchline | Em pausa; contraria a regra de não usar painéis externos |
| Plano cronológico (`timeline`) | Touchline | Só avisos; não altera o jogo |
| Simulador próprio (`src/core`, `src/ui`) | Touchline | Experimental, em pausa; nunca substitui o motor |
| 29 jovens investigados (`data/newgens`) | Outra frente, só em `main` | Não chegam ao jogo; ver secção 4 |

`main` e o ramo de testes divergiram: `main` tem os 29 jovens, o ramo tem o lançador e o perfil. A junção não tem conflitos, mas precisa de uma decisão tua.

## 2. Validação no jogo real

Sessão isolada em Linux, com a 0.9.0 sem modificações e o perfil criado por este projeto.

| Teste | Resultado |
|---|---|
| O perfil chega ao jogo | Confirmado: ecrã inicial com 2001/02, 3.9.60 e Changing rules On |
| Nova carreira | Confirmado: Portugal, Benfica, 29 de julho de 2001 |
| Pasta de saves isolada | Confirmado: os `.sav` ficaram só na pasta histórica |
| Jogo completo | Confirmado: Suwon 0-1 Benfica, 9 de agosto de 2001, com vista 2D e momentum |
| Gravar, sair, reabrir | Confirmado: mesma data e mesmo resultado no calendário; ficheiros sem alterações |
| Regras gravadas na carreira | Confirmado pelo leitor: início 2001, regras dinâmicas sim, Real Regens sim |
| Passagem de época | Confirmado: de férias até 8 de outubro de 2002, sem erros no registo; save de 2002/03 recarregado |
| Entrada de jogadores reais | Confirmado no registo do jogo: 146 entradas em 2002/03 (83 no clube real, 63 noutro clube do mesmo país) |

Notas:

- Os ecrãs Save Game e Restore mostram a pasta de instalação em **Directory**. É só a etiqueta: o ficheiro vai para a pasta do perfil. Confirma com **Open folder**.
- O treinador de teste ficou sem clube durante as férias. Não é uma falha do perfil.
- Várias épocas seguidas: testadas a 30 de dezembro, de 2001/02 a março de 2008. Ver [Corrigir competições](CORRIGIR-COMPETICOES.md#teste-longo-200102-a-março-de-2008).
- Ficam por testar: o teu Codespace e o Windows.

## 3. Mecanismos de extensão suportados

| Mecanismo | O que permite | Limites | Estado |
|---|---|---|---|
| `settings.txt` | 110 opções nativas, incluindo mais de 40 regras | Só o que já existe; as regras fixam-se no início da carreira | Confirmado |
| Pasta `Databases` | Base de dados própria no jogo (20 ficheiros `.dat`) | Só para carreiras novas; o jogo propõe 2026/27 e é preciso escolher a época | Confirmado |
| `formats.tsv` na base de dados | Clubes por liga, subidas e descidas, suplentes, limites de estrangeiros por época | Épocas de 2001 a 2099. A liga mantém para sempre a estrutura da época de início e perde play-offs futuros | Confirmado numa carreira 0.9.0, ver [Corrigir competições](CORRIGIR-COMPETICOES.md) |
| Competições criadas (`formats.tsv` v3) | Registo de uma liga ou taça nova | A documentação publicada diz que o jogo ainda não lhe cria calendário | Não prometer |
| Bosman Editor | Editar, criar, apagar e verificar pessoas e clubes, por janela ou linha de comandos; escreve sempre uma cópia | Edita dados, não cria mecânicas | Criação de jogadores confirmada |
| Língua portuguesa | Já existe em Game Settings | — | Confirmado na lista de línguas |
| Menus, ecrãs e decisões novas | — | Não há sistema de plugins. Exige o código do jogo | Ver secção 4 |

## 4. Limites

**Menus novos.** Compilar o código publicado dá a 0.8.16, sem a skin Dark nem o 2D. Exige ainda os ficheiros originais do jogo. Acrescentar ecrãs à 0.9.0 depende do autor.

**Começar antes de 2001/02.** As épocas nativas vão de 2001/02 a 2026/27 e o `formats.tsv` só aceita épocas a partir de 2001. 1992/93 não é possível com os mecanismos atuais.

**Os 29 jovens.** Nenhum deles consta da lista nativa de 3734 jogadores (comparação por data de nascimento e nome). O jogo lê essa lista da sua própria pasta e não oferece uma lista do utilizador. Com o editor podem entrar numa base de dados desde o início da carreira, mas não numa data futura.

**Licença.** Desde 27 de dezembro de 2026, o código da Bosman e a 0.9.0 usam a PolyForm Noncommercial 1.0.0. O `docs/PROVENANCE.md` deste ramo já o diz; o de `main` ainda refere a GPL-3.0. Podes jogar, alterar e partilhar sem fins comerciais, com o aviso do autor. Não podes vender nem cobrar acesso. A licença não cobre o jogo original, os seus dados, o logótipo nem as bases da Update Team. As marcas Championship Manager e Football Manager pertencem a terceiros, por isso convém pedir parecer jurídico antes de publicar com o nome “FM”. Isto não é aconselhamento jurídico.

## 5. Primeira implementação: vistas modernas nativas

O pedido inclui várias funções que a Bosman já tem, mas desligadas. O perfil Touchline passa a ligá-las, dentro do jogo e sem tocar no motor:

- jogo em 2D, momentum e repetição dos golos;
- guardar equipas e escolher o onze no ecrã de táticas;
- adequação às posições, atributos-chave e cores no onze;
- última avaliação do olheiro, perfis do treinador e do presidente;
- diferença de golos, lugares europeus e de descida a cores;
- classificações com cor e decimais, assistências, jogos sem sofrer golos;
- pausa após lesão ligeira.

Perfis novos já nascem assim. Num perfil existente, com o jogo fechado:

```bash
npm run historico:modernizar
```

No Windows: `npm.cmd run historico:desktop:modernizar`.

O comando só muda opções que ainda estejam no valor de origem, guarda uma cópia do `settings.txt` e não toca em saves. Fica de fora, de propósito, tudo o que revela informação escondida (`show_ability`, `hidden_attributes`, `full_player_search`) e todas as regras de carreira.

**Confirmado no jogo**, numa carreira gravada antes da mudança: posições no perfil, atributos-chave, cores no onze, Save team, coluna GD e tabela a cores. Um perfil novo abre logo em 2D. **Ativo mas sem confirmação visual**: escolha no ecrã de táticas, avaliação do olheiro, perfis de staff, jogos sem sofrer golos, classificações, assistências e pausa por lesão.
