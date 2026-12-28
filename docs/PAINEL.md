# Painel de carreira

O jogo continua a correr na porta 6080. O painel lê apenas as gravações que selecionares e abre num separador independente. Podes fechar o painel sem interromper o jogo.

## Como abrir

1. Guarda a carreira no Bosman e espera que o jogo termine de gravar. Usa um nome de ficheiro diferente para cada carreira.
2. No Codespaces, abre outro terminal no projeto. Mantém o terminal do jogo aberto.
3. Na versão com o painel, usa Node 24 e executa `npm run painel`. Se necessário, seleciona primeiro a versão com `nvm install 24` e `nvm use 24`.
4. Em **Ports**, confirma que a porta **6081** está **Private**. Se não aparecer, usa **Forward a Port** e indica 6081. Não reencaminhes a 5900.
5. Abre o endereço indicado em **Abrir painel** no terminal. Se o navegador pedir um código, usa o código do mesmo terminal. Não partilhes esse endereço nem o código de sessão. O código muda a cada arranque.
6. Escolhe o ficheiro, escreve uma parte do nome do clube e seleciona o resultado. O nome da época indica o início da carreira. A hora de gravação é a hora do ficheiro.

Se a lista estiver vazia, verifica a pasta com `npm run bosman -- files`. A pesquisa lê apenas ficheiros .sav diretamente na pasta indicada, por defeito ~/.local/share/cm0102 no Linux. Podes indicar outra pasta com `npm run painel -- "/caminho/dos/saves"`. Para mudar de pasta, termina só o processo do painel com Ctrl+C.

## Utilização

- **Plantel** — escolhe uma posição no campo e clica em Colocar. Se o jogador já for titular, troca de lugar. O botão + Onze ocupa o primeiro lugar livre. Mudar de formação conserva os jogadores e dá prioridade às posições coincidentes. Revê as posições depois de mudar. O painel não conhece os atributos nem valida a aptidão de um jogador para cada função.
- **Observação** — marca a estrela de um jogador, pesquisa outros clubes e volta à lista para atribuir prioridades e notas. O clube indicado corresponde à data em que o marcaste.
- **Evolução do plantel** — guarda uma referência, volta a gravar a mesma carreira no mesmo ficheiro e clica em Atualizar. O painel verifica se houve alterações no ficheiro a cada 20 segundos com o separador visível. Compara os nomes e os identificadores internos dos jogadores com a referência. As ausências podem resultar de alterações nos identificadores ou de dados incompletos.
- **Cronologia** — adiciona lembretes com datas do jogo ou importa um plano JSON v1 até 750 kB. O exemplo em `examples/timeline-fictional.json` é fictício. As datas são manuais e os avisos não inserem jogadores, equipas ou patrocinadores. Um evento revisto pode ser reaberto em Mostrar revistos.

As escolhas, notas, referência e cronologia ficam no armazenamento local deste navegador, por origem, nome do ficheiro e época inicial. Substituir o ficheiro por outra carreira com o mesmo nome e época pode reutilizar notas. Renomear o ficheiro ou mudar de Codespace cria outro espaço de planeamento. Limpar os dados do site apaga essas escolhas. O painel não altera o save. Nenhum dado é enviado para serviços de análise.

## Verificação

- [x] Testes de seleção e de comparação, diretórios privados, sessões, versões desatualizadas e ficheiros sintéticos, comprimidos e sem compressão.
- [x] Ensaio no Chromium com carreira fictícia, dois clubes, mudança de formação, notas, cronologia, reabertura e nova gravação. Vista de computador e largura de 390 px.
- [ ] Confirmar na carreira real o plantel, a atualização após gravar, a reabertura e a ligação privada às duas portas.
- [ ] Validar datas, atributos, calendário e resultados com o jogo antes de os apresentar.
