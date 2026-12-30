# Roadmap

Revisto em 30 de dezembro de 2026, depois da [auditoria](AUDITORIA.md). Prioridades por função na [matriz](MATRIZ-FUNCIONALIDADES.md). O jogo instalado continua a ser o motor e a interface.

## Feito

| ID | Entrega | Prova |
|---|---|---|
| T1 | Perfil 2001/02 isolado, com regras dinâmicas e Real Regens | Jogo 0.9.0 |
| T2 | Criar, jogar, gravar, reabrir | Jogo 0.9.0 em Linux |
| T3 | Passagem para 2002/03 com entrada de jogadores reais | Jogo 0.9.0, uma época |
| T4 | Vistas modernas nativas no perfil | Jogo 0.9.0 e testes automáticos |
| T5 | [Importação de jogadores](IMPORTAR-JOGADORES.md) para uma base de dados própria | Dois jogadores fictícios numa carreira nova 0.9.0 |
| T6 | [Correções de competições](CORRIGIR-COMPETICOES.md) com `formats.tsv` | Regra fictícia em Portugal: verificador nativo sem falhas e uma época completa no jogo 0.9.0 |
| T7 | [Teste longo](CORRIGIR-COMPETICOES.md#teste-longo-200102-a-março-de-2008) sem regras opcionais e leitura das subidas e descidas num save | Uma carreira 0.9.0 de 2001/02 a março de 2008, sem erros nas tabelas; fim da correção confirmado |
| T8 | [Comparação da inflação](REGRAS-DE-CARREIRA.md) e leitura de saldos e salários num save | Dois pares de carreiras 0.9.0 com a mesma semente, 2001/02 a julho de 2006; regra desligada por omissão |
| T9 | [Comparação dos lugares anuais da primeira época](REGRAS-DE-CARREIRA.md) e comparação de dois saves, clube a clube | Um par de carreiras 0.9.0 com a mesma semente, 2001/02 a junho de 2003; regra desligada por omissão |
| T10 | [Comparação dos dividendos](REGRAS-DE-CARREIRA.md) e leitura dessa regra num save | Um par de carreiras 0.9.0 com a mesma semente, 2001/02 até 22 de junho de 2002; regra desligada por omissão |
| T11 | [Comparação da condição física](REGRAS-DE-CARREIRA.md) e leitura da condição por clube num save | Um par de carreiras 0.9.0 com a mesma semente, 2001/02 até 13 de agosto de 2002; regra desligada por omissão |
| T12 | [Comparação da reforma dos treinadores](REGRAS-DE-CARREIRA.md) e leitura das reformas marcadas num save | Um par de carreiras 0.9.0 com a mesma semente, 2001/02 a 24 de julho de 2003; regra desligada por omissão |
| T13 | [Comparação do estilo dos treinadores](REGRAS-DE-CARREIRA.md) e leitura do estilo por divisão num save | Um par de carreiras 0.9.0 com a mesma semente, 2001/02 até 12 de julho de 2002; regra desligada por omissão |
| T14 | [Comparação das capacidades dos jogadores novos](REGRAS-DE-CARREIRA.md) e leitura dessas médias entre dois saves | Um par de carreiras 0.9.0 com a mesma semente, 2001/02 a 24 de julho de 2003; regra desligada por omissão |
| T15 | [Comparação das correções dos jogadores novos](REGRAS-DE-CARREIRA.md) e leitura do Posicionamento e dos anos de nascimento entre dois saves | Um par de carreiras 0.9.0 com a mesma semente, 2001/02 a 24 de julho de 2003; regra desligada por omissão |

## A seguir, sem alterar o motor

| Ordem | Entrega | Depende de | Pronto quando |
|---|---|---|---|
| 1 | Aceitação no teu Codespace e no Windows | Ti | Abres a tua carreira com as vistas modernas |
| 2 | Regras de carreira longa: inflação, dividendos, regens, forma, lugares anuais | Escolha tua das regras; as [comparações das três regras de dinheiro, da condição física, da reforma e do estilo dos treinadores e das duas regras de jogadores novos](REGRAS-DE-CARREIRA.md) já estão feitas | Comparação de várias épocas com e sem as regras |
| 3 | Ligar o catálogo da outra frente ao pacote de importação | Posições, lados e país com o nome do jogo em cada registo | Um registo real autorizado passa a verificação sem ajustes à mão |
| 4 | Primeira correção real de uma competição | Um erro confirmado nas regras do jogo, com fonte | Mesma prova da T6, com a fonte no pacote |
| 5 | Teste longo de 10 épocas com as regras escolhidas | 2 | Sem erros; reformas, entradas e plantéis dentro do esperado |

## Depende do autor da Bosman

Sem um sistema de plugins, estas entregas precisam de código na Bosman. Ordem do pedido, da mais pequena para a maior:

1. Lista de jogadores reais do utilizador, com época de entrada, numa pasta da carreira. Desbloqueia os jovens da outra frente.
2. Relatório pré-jogo e histórico de atributos: ecrãs novos sobre dados que o jogo já tem ou pode guardar.
3. Preços de bilhetes, patrocínios e obras: decisões ligadas às receitas que o motor já calcula.
4. Níveis Treinador, Manager e Manager Plus.
5. Épocas anteriores a 2001/02.

As regras de contribuição da Bosman não aceitam alterações aos resultados nem às decisões do jogo. Os pontos 3 e 4 podem por isso exigir uma versão própria, não comercial, com acordo do autor. Contacto: página de issues do projeto. Nada foi enviado.

## Em pausa

- Painel web externo e simulador próprio: ficam no repositório para testes, sem novas funções.
- xG, mapas e redes de passes: só com eventos reais da simulação.

## Regras de trabalho

Cada entrega precisa de testes automáticos, prova no jogo real, documentação e um commit próprio. Um campo editado num save não conta como mecânica nova. Saves, ficheiros do jogo e imagens nunca entram no repositório.
