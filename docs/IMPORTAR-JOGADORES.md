# Importar jogadores para o jogo

Cria uma base de dados nova, com jogadores de um pacote autorizado, que o próprio jogo lista em **Custom database**. A base original, as carreiras e o jogo instalado não mudam. Quem escreve os ficheiros é o Bosman Editor oficial 0.3.0.

## Usar no Codespace

```bash
npm run bosman:editor                                                  # uma vez: obtém o editor, com SHA-256 fixado
npm run dados:importar -- examples/player-pack-fictional.json          # verifica
npm run dados:importar -- examples/player-pack-fictional.json --criar  # cria
```

A base fica em `Databases/touchline-<id do pacote>`, na pasta do perfil histórico. Opções: `--base 3.9.60|3.9.65|3.9.68`, `--jogo`, `--editor` e `--destino`. `--jogo` aceita o AppImage ou a pasta que tem `schema.json`. No Windows, indica `--jogo`, `--editor` (o `bosman-editor-cli.exe`) e `--destino`; esta via está **por confirmar**.

No jogo:

1. Carrega na época do ecrã inicial e escolhe **Custom database**.
2. Muda **Season** para **2001/02**. O jogo propõe 2026/27.
3. Começa uma carreira nova.

## Formato do pacote (versão 1)

Vê [o exemplo fictício](../examples/player-pack-fictional.json).

- `authorisation`: obrigatório. Diz se os dados são originais, licenciados ou usados com permissão, com uma nota. É uma declaração tua; o programa não a consegue verificar.
- Identidade: `id`, `firstName`, `secondName`, `commonName` (opcional), `born`, `nation`, `club` (nome completo no jogo, ou `null` para jogador livre), `source`.
- Capacidade e potencial de 1 a 200; reputação opcional de 1 a 200.
- `ratings` de 1 a 20: posições, lados, atributos e personalidade, com os nomes do editor. É precisa uma posição com 15 ou mais e, exceto nos guarda-redes, um lado ou o centro com 15 ou mais.

## Regras

- Quem já existe não é duplicado: compara data de nascimento e nomes, sem acentos, entre jogadores e staff.
- Um país ou clube desconhecido trava o pacote inteiro.
- A base só recebe o nome final depois de todos os jogadores serem encontrados nela. Uma base existente nunca é substituída.
- Não há entrada numa data futura: os jogadores existem desde o início da carreira.
- Pacotes com dados reais e bases de dados não devem ir para o repositório sem direitos confirmados.

## O que o jogo altera

Na carreira de teste, a capacidade, o potencial, as posições, a técnica e a determinação ficaram iguais ao pacote. A reputação passa para outra escala (110 deu 5500). Vários atributos são recalculados a partir da capacidade: o passe passou de 17 para 13. O que não indicares é sorteado pelo jogo.
