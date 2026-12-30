# Corrigir competições no jogo

Cria uma base de dados nova com correções a competições que o jogo já tem. As correções vão no `formats.tsv`, o ficheiro que a própria Bosman lê. A base original, as carreiras e o jogo instalado não mudam.

## Usar no Codespace

```bash
npm run dados:competicoes -- examples/competition-pack-fictional.json          # verifica
npm run dados:competicoes -- examples/competition-pack-fictional.json --criar  # cria
```

Quem aprova o ficheiro é o verificador do próprio jogo (`--check-formats`). Se ele recusar, nada é escrito.

A base fica em `Databases/touchline-<id do pacote>`. Opções: `--base 3.9.60|3.9.65|3.9.68`, `--jogo` e `--destino`. Para juntar jogadores e competições, importa primeiro os [jogadores](IMPORTAR-JOGADORES.md) e parte dessa base com `--sobre touchline-<id dos jogadores>`. Se `--jogo` for uma pasta, indica também `--executavel`; no Windows esta via está **por confirmar**.

No jogo:

1. Carrega na época do ecrã inicial e escolhe **Custom database**.
2. Confirma **Season** na época do pacote e **Changing rules** em **On**. Com 2001/02 e a opção desligada, o jogo ignora o ficheiro.
3. Começa uma carreira nova. As correções ficam gravadas dentro dela.

## Formato do pacote (versão 1)

Vê [o exemplo fictício](../examples/competition-pack-fictional.json).

- `startYear`: época em que a carreira começa.
- `authorisation`: obrigatório, como no pacote de jogadores.
- `corrections`: `competition` (nome do jogo, como `por_prm` ou `por_second`), `from`, `to` (opcional), `changes` e `source`.
- `changes`: `clubs`, `up`, `down`, `substitutes` e `bench`.
- `keepStructure`: ver o limite seguinte.

## Limites

- **Play-offs futuros.** Uma liga corrigida mantém para sempre a estrutura da época de início. Em Portugal, perde os play-offs que o jogo aplicaria a partir de 2013/14. O programa avisa e só continua com `"keepStructure": true`.
- **Fim de uma correção.** Se a tabela do jogo não tem valor para a época seguinte, o jogo mantém o valor corrigido para sempre. Acontece com o banco da Primeira Liga até 2018/19. O programa recusa esse pacote e pede uma segunda correção com o valor a repor, como no exemplo.
- **Divisões ligadas.** Se mudas as descidas de uma divisão, muda também as subidas da de baixo. O programa não verifica esse equilíbrio.
- Cada liga tem um máximo de clubes; a Primeira Liga aceita 18.
- Não cria competições nem muda calendários, sorteios ou regras de estrangeiros.
- O ficheiro gerado contém linhas da tabela de regras da Bosman. Não o publiques nem o ponhas no repositório.

## Prova no jogo 0.9.0

Pacote fictício, carreira nova 2001/02 no Benfica, em Linux:

| Verificação | Sem correção | Com correção |
|---|---|---|
| Descidas da Primeira Liga | 3 | 2 |
| Subidas da Segunda Liga | 3 | 2 |
| Suplentes no banco, Primeira Liga | 7 | 5 |

Depois de uma época completa, desceram dois clubes, subiram dois e as duas ligas começaram 2002/03 com 18 clubes. Gravada e reaberta sem o `formats.tsv` na pasta, a carreira manteve a correção.

### Teste longo, 2001/02 a março de 2008

A mesma carreira seguiu de férias por seis passagens de época, sem regras opcionais. As trocas foram lidas nos saves com `npm run bosman -- divisions`.

| Fim da época | Descem / sobem | Clubes na época seguinte |
|---|---|---|
| 2002/03, com correção | 2 / 2 | 18 |
| 2003/04, com correção | 2 / 2 | 18 |
| 2004/05, correção acabada | 3 / 3 | 18 |
| 2006/07, regra do jogo | 2 / 2 | 16 |

- As verificações de tabelas do próprio jogo deram zero problemas em todas as épocas. O save de 2008 foi reaberto.
- O banco ficou em 5 depois de 2003/04, porque a tabela não tinha valor para repor. Noutra carreira, com a segunda correção para 7 a partir de 2002/03, o registo do jogo deixou de mostrar a troca de 7 para 5 e as descidas voltaram a 3.
- A passagem de 18 para 16 clubes em 2006 é a do jogo, não uma correção nossa.

**Por confirmar:** as épocas depois de 2013/14, uma correção ao número de clubes e as opções `--sobre` e Windows dentro do jogo.
