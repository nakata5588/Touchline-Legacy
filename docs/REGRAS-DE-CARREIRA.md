# Regras de carreira longa: comparações

Serve para escolheres. Nenhuma destas regras está ligada no perfil Touchline. Uma regra fixa-se quando a carreira começa e não se muda depois.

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

## Medir na tua carreira

Só leitura; o save não muda.

```bash
npm run bosman -- finances "<carreira.sav>" "Primeira Liga"
```

Mostra o saldo e os salários semanais de cada clube, a mediana, o total e se a inflação está ligada. Usa o nome da divisão que o jogo mostra nessa época: a Segunda Liga passa a **Liga de Honra** em 2005/06. Os valores estão em libras, antes da moeda escolhida no jogo.

O leitor foi comparado com a memória do próprio jogo: saldos iguais em 80 clubes em 2001 e em 52 clubes em 2006. O total de salários vem do campo que o código publicado descreve; é maior do que a soma dos contratos principais.

## Por comparar

Regens (`regen_fixes`, `regen_fresh_skills`), estilo e reforma dos treinadores (`manager_style_fix`, `managers_retire_later`), condição física (`fitness_fix`) e lugares anuais na primeira época (`first_season_tickets`).
