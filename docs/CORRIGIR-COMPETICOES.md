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

**Por confirmar:** o fim da correção em 2004/05, as épocas depois de 2013/14, mudar o número de clubes e as opções `--sobre` e Windows dentro do jogo.
