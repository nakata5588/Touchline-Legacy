# Diário das sessões

Mais recente primeiro. Cada entrada diz o que foi feito, a prova, o que falta e o próximo passo.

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
