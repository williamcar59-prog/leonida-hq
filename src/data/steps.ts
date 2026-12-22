export type StepTagKind = 'stop' | 'save' | 'gift' | 'opt' | 'main'

export interface StepTag {
  label: string
  kind: StepTagKind
}

export interface Step {
  n: number
  phase: number
  title: string
  tag?: StepTag
  detail: string
}

export interface Phase {
  id: number
  title: string
  sub: string
}

export const phases: Phase[] = [
  { id: 1, title: 'Fase 1 — Agora, ainda em dupla', sub: 'Antes de Making Gainz — free roam em dupla liberado.' },
  { id: 2, title: 'Fase 2 — Strands com prazo de capítulo (Pete e Randy)', sub: 'Concluir tudo antes de Sunset.' },
  { id: 3, title: 'Fase 3 — Fechar o free roam em dupla', sub: 'Making Gainz muda o jogo: depois dela, só juntos dentro do Y Hotel.' },
  { id: 4, title: 'Fase 4 — Meio do capítulo (solo)', sub: 'Ordem flexível; o que manda são os prazos por gatilho.' },
  { id: 5, title: 'Fase 5 — O assalto ao aeroporto', sub: 'VCIA Takedown: o maior pagamento do capítulo.' },
  { id: 6, title: 'Fase 6 — Tie Up Loose Ends: a última janela', sub: 'Free roam liberado até pegar a carta da recepção do Y Hotel.' },
]

export const steps: Step[] = [
  // FASE 1
  {
    n: 1,
    phase: 1,
    title: "It's a Date! + rodada de casal",
    tag: { label: 'casal', kind: 'gift' },
    detail:
      'Se ainda não fez: vá com **Jason e Lucia juntos** ao **Courtyard Bar (Stockyard)** e tome um drinque. Aproveite para **encontros, presentes e atividades em dupla** — depois de Making Gainz vocês só ficam juntos no quarto do Y Hotel até VCIA Takedown.',
  },
  {
    n: 2,
    phase: 1,
    title: 'Save manual — “dupla liberada”',
    tag: { label: 'save', kind: 'save' },
    detail: 'Slot separado, com nome claro. Checkpoint para voltar ao free roam em dupla se precisar.',
  },
  {
    n: 3,
    phase: 1,
    title: 'Party Hard (“Trabalhe como segurança pessoal”)',
    tag: { label: 'principal', kind: 'main' },
    detail:
      'Siga o carro do Andrés → pegue o pedido em **Little Cuba** → sede da **Megamundo**. No andar da festa: pistola silenciada **sem munição reserva** — um inimigo por vez, de cobertura, sem acertar reféns. No helicóptero: mashe os prompts, puxe o Andrés e pouse no helipad. Ao terminar, cai o SMS da Lucretia Law Group.',
  },
  {
    n: 4,
    phase: 1,
    title: 'Pagar os 75k do Abe',
    tag: { label: 'obrigatório', kind: 'stop' },
    detail:
      "**Pay Abe's Fee** entra na lista de História (sem marcador no mapa). Abra o app **BuckMe** e pague **US$ 75.000** à Lucretia Law Group. Se faltar saldo na conta, deposite antes. Sem recompensa — só destrava a continuação e a **Photo/Shoot**.",
  },
  {
    n: 5,
    phase: 1,
    title: 'Photo/Shoot',
    tag: { label: 'principal', kind: 'main' },
    detail:
      "Recém-liberada. Ensaio da Dimez com Dre'Quan em Tequesta; fotografe do helicóptero e persiga o carro por ar e moto. Paga **US$ 6.000** e libera o presente do Dre'Quan e o contato final do Randy.",
  },
  {
    n: 6,
    phase: 1,
    title: "Dre'Quan's Gift — moto KD's Nagasaki SFB 1000",
    tag: { label: 'único', kind: 'gift' },
    detail:
      "Após a Photo/Shoot, busque a moto no **beco atrás do Pay 'n' Spray em La Perle** e **registre imediatamente**. Sem registrar, some.",
  },
  // FASE 2
  {
    n: 7,
    phase: 2,
    title: 'The Last Mile: Passing the Torch (“Recupere o avião do Pete”)',
    tag: { label: 'KZ-59 + cofre', kind: 'gift' },
    detail:
      'Só **Jason**, no **Sundown Private Airfield**. No hangar, **antes de embarcar**: pegue a **KZ-59 do Pete** na sala dos fundos (porta vermelha) e abra o cofre **3718**. Paga US$ 12.000.',
  },
  {
    n: 8,
    phase: 2,
    title: "Backseat Pilot + Pete's Deliveries (3 partes)",
    tag: { label: 'opcional', kind: 'opt' },
    detail: 'Quando aparecerem: **7 pacotes por job**, ≈ **US$ 20 mil** cada, com prazos internos. Concluir antes de Sunset.',
  },
  {
    n: 9,
    phase: 2,
    title: '¡Dale Mamba!',
    tag: { label: 'Rastreador Avançado', kind: 'gift' },
    detail:
      'Quando o **Randy ligar** (pouco depois da D10): mansão na parte sul de **Leaf Links** — segurança ataca se ver, nocauteie em stealth. **Chave na bandeja vermelha atrás do sofá**; Mamba GT na entrada → entregue na **Leonida Auto World**. **US$ 12.110 + bônus de condição**. Depois o Randy liga liberando **registrar/vender carros com Rastreador Avançado**.',
  },
  {
    n: 10,
    phase: 2,
    title: 'Mansion Thrax',
    tag: { label: 'perdível após o capítulo', kind: 'stop' },
    detail:
      '~1 dia após Wish List + Dale Mamba: clube em **Dalton Island**, lado oeste (arco **SPA SPLENDIDO**). Seguranças de terno denunciam; pegue o Truffade Thrax, vá até a **balsa no norte da ilha** e entregue na garagem. **US$ 31.510**.',
  },
  {
    n: 11,
    phase: 2,
    title: 'Delivery Day → Collect the Tempesta',
    detail:
      'Com **Photo/Shoot + Mansion Thrax** feitos, o Randy chama: exporte dois carros pela balsa e depois busque o **Tempesta**. Fecha a cadeia do Randy.',
  },
  {
    n: 12,
    phase: 2,
    title: 'Bret / Billy',
    tag: { label: 'opcional · sem prazo', kind: 'opt' },
    detail:
      '**Encontre-se com Bret** (caça) e **Junte-se ao Billy em serviço** não têm prazo no Capítulo 4. Podem ficar para a fase solo ou para o pós-jogo.',
  },
  // FASE 3
  {
    n: 13,
    phase: 3,
    title: 'Última rodada de casal + save',
    tag: { label: 'save', kind: 'save' },
    detail:
      "Confirme It's a Date!, dates/presentes e suba a relação o máximo que der. Salve em slot separado antes de falar com o Raul como Lucia.",
  },
  {
    n: 14,
    phase: 3,
    title: 'Making Gainz (“O plano do Raul — só Lucia”)',
    tag: { label: 'trava a dupla', kind: 'stop' },
    detail:
      'Decida os **esteroides**: **aceitar** = Força 5/5 + físico musculoso; **recusar** = físico padrão (o padrão do jogo é recusar; para aceitar precisa escolher). Ao concluir, **sem free roam em dupla em público até VCIA Takedown**. Libera *Blood Sweat and Gear* e, mais tarde, *Adventures in Babysitting*.',
  },
  {
    n: 15,
    phase: 3,
    title: 'Blood Sweat and Gear',
    tag: { label: 'extra · Lucia', kind: 'opt' },
    detail:
      'Treine no **Trauma Floor** da Ajax Gym quando aparecer; ajuda a ganhar a confiança da crew e manter Força/estamina.',
  },
  // FASE 4
  {
    n: 16,
    phase: 4,
    title: 'Too Much Baggage',
    tag: { label: 'Jason', kind: 'main' },
    detail:
      'Reconhecimento infiltrado no aeroporto como funcionário de bagagem. Ao arremessar as malas, solte o botão um pouco antes do meio da barra.',
  },
  {
    n: 17,
    phase: 4,
    title: 'Watch It',
    tag: { label: 'escolha do terno Nola', kind: 'gift' },
    detail:
      "Briga/tiroteio com Dre'Quan e loja **Nola**: escolha **rápido** entre **Refined** e **Relaxed** (só um fica com você; se demorar, o Dre'Quan escolhe). Fuja antes da polícia chegar.",
  },
  {
    n: 18,
    phase: 4,
    title: 'Amateur Hour',
    tag: { label: 'Lucia', kind: 'main' },
    detail: 'Ajudar o Cisco (Francisco) a recuperar dinheiro de um diretor: perseguição ao trailer — mire nos pneus. Paga US$ 1.000.',
  },
  {
    n: 19,
    phase: 4,
    title: 'Cash Injections',
    tag: { label: 'Lucia', kind: 'main' },
    detail:
      'Ajudar o Nate num negócio de synthol que dá errado; perseguição de carro — não adianta atirar no motorista, só siga de perto. Surge após Amateur Hour.',
  },
  {
    n: 20,
    phase: 4,
    title: 'Dirty Work',
    tag: { label: 'Jason + Lucia', kind: 'main' },
    detail:
      'Abre após **Too Much Baggage + Cash Injections**. Velvet Palm Motel: Jason distrai Raina enquanto Lucia fotografa. Como Jason, pressione o botão sempre que aparecer até a janela abrir.',
  },
  {
    n: 21,
    phase: 4,
    title: 'Adventures in Babysitting',
    tag: { label: 'Jason · perfil', kind: 'main' },
    detail:
      'Segurança do Andrés no clube **The Vault**; sequestro do Rafa, fuga e helicóptero. **Evite atingir civis** no tiroteio do clube (Perfil Criminal). A escolha sobre drogas não tem consequência duradoura.',
  },
  {
    n: 22,
    phase: 4,
    title: 'Fresh Evidence',
    tag: { label: "Jason + Dre'Quan", kind: 'main' },
    detail:
      'Mansão em **Starfish Island**; paga US$ 10.000. Jogue uma garrafa para distrair os guardas e use a carne da geladeira para atrair o tigre.',
  },
  {
    n: 23,
    phase: 4,
    title: "Child's Play",
    tag: { label: 'Jason + Lucia', kind: 'main' },
    detail:
      'Resgate do Rafa dos sequestradores; paga US$ 30.000. Parte silenciosa com a Lucia (pistola silenciada) e depois tiroteio + perseguição. Shayna já está feita — nada a checar aqui.',
  },
  {
    n: 24,
    phase: 4,
    title: 'Power Play',
    tag: { label: 'save antes', kind: 'save' },
    detail:
      'Roubo com a crew de Kordell; paga US$ 40.000. Jason fotografa a **parte de trás do quadro branco**; Lucia cobre a rua. Salve antes por segurança (Bad Driver! já está garantido).',
  },
  {
    n: 25,
    phase: 4,
    title: 'Close Surveillance',
    tag: { label: 'bônus Professional', kind: 'gift' },
    detail:
      'Drone espião seguindo os fisiculturistas; instale as câmeras no apartamento. No fim, **devolva o drone à van** para o bônus de Perfil.',
  },
  {
    n: 26,
    phase: 4,
    title: 'Delivery Method',
    tag: { label: 'bônus Professional', kind: 'gift' },
    detail:
      'Infiltrado como entregador de comida no aeroporto: pendrive em dois computadores e alarme de incêndio. Entre e saia **sem ser reportado** para o bônus de Perfil.',
  },
  {
    n: 27,
    phase: 4,
    title: 'Team Building',
    tag: { label: 'Lucia', kind: 'main' },
    detail:
      "Kordell na Ajax Gym → armazém → luta em gaiola → bar à beira d'água. Use bloqueio/esquiva nos prompts e contra-ataque com corpo a corpo.",
  },
  {
    n: 28,
    phase: 4,
    title: 'Fully Catered',
    tag: { label: 'qualquer um', kind: 'opt' },
    detail:
      'Roubar o caminhão de buffet no aeroporto: entre pela direita do prédio, suba no telhado e desça ao lado do caminhão do meio — qualquer funcionário que vê reporta.',
  },
  {
    n: 29,
    phase: 4,
    title: 'Headliners',
    tag: { label: 'K17 do DWNPLY + Schutzen', kind: 'gift' },
    detail:
      'Festa da Dimez no **Club VYB**: **mesas VIP** — Donatello Lambrini, Game Developer e KD; depois **chute o Game Developer** para liberar mesa. Quando perguntarem se quer **ficar no clube, diga SIM** → atrás da cabine do DJ → depósito à esquerda da escada → porta seguinte → pegue a **K17 do DWNPLY** no chão. Após a missão: pegue o **Benefactor Schutzen do DWNPLY** no **Pay \'n\' Spray entre Stockyard e Bayside**.',
  },
  {
    n: 30,
    phase: 4,
    title: 'Heist Plans in Place — as 12 preparações',
    tag: { label: 'checklist', kind: 'main' },
    detail:
      'Confirme as 12 antes do assalto: **Making Gainz, Too Much Baggage, Amateur Hour, Cash Injections, Dirty Work, Adventures in Babysitting, Power Play, Close Surveillance, Delivery Method, Team Building, Fully Catered e Headliners**.',
  },
  // FASE 5
  {
    n: 31,
    phase: 5,
    title: 'Save manual antes de VCIA Takedown',
    tag: { label: 'save', kind: 'save' },
    detail: 'Slot separado. Se algo der errado no assalto ou com a LMG-6, você volta daqui.',
  },
  {
    n: 32,
    phase: 5,
    title: 'VCIA Takedown',
    tag: { label: 'LMG-6 do Francisco', kind: 'gift' },
    detail:
      'Paga **US$ 250.000**. No trecho final com o **Jason**, **antes de entrar na van de fuga**, pegue a **LMG-6 do Francisco** no chão, perto do caminhão/van. Guarde no armário de armas depois. Para bônus de Perfil, prefira nocautear/ferir em vez de matar o alvo que o guia cita.',
  },
  {
    n: 33,
    phase: 5,
    title: 'Checar o guarda-roupa da Lucia',
    tag: { label: 'camiseta do Nate', kind: 'gift' },
    detail:
      'Se manteve boa relação com o Nate nas missões infiltradas, ele manda mensagem e a **camiseta do Nate** aparece no guarda-roupa.',
  },
  // FASE 6
  {
    n: 34,
    phase: 6,
    title: 'Tie Up Loose Ends',
    tag: { label: 'não pegar a carta ainda', kind: 'stop' },
    detail:
      'Período de espera após o assalto. **Não pegue a carta da recepção do Y Hotel.** Chamar a Valentina de volta só quando estiver pronto(a) para seguir (acelera o próximo passo).',
  },
  {
    n: 35,
    phase: 6,
    title: "That's Where the Money Is…",
    tag: { label: 'cofres de banco', kind: 'gift' },
    detail:
      'Comece no **Café Orquídea (Ocean Beach)**; libera os **8 cofres de banco** (≈ **US$ 65 mil a 205 mil** cada) e as dicas de carro-forte. A primeira rende ≈ US$ 80 mil em notas marcadas e já dá 4 estrelas. Use para financiar a Family Savings.',
  },
  {
    n: 36,
    phase: 6,
    title: 'Relação 4/4 “Hot Together”',
    tag: { label: 'casal', kind: 'gift' },
    detail:
      'Vocês já podem andar juntos em público de novo: datas, presentes, comida, roupas e atividades em dupla. Relação alta pesa nas escolhas de final do Capítulo 5.',
  },
  {
    n: 37,
    phase: 6,
    title: 'Perfil Criminal',
    tag: { label: 'Professional / Hardened', kind: 'opt' },
    detail:
      'Mire **Professional** ou **Hardened** nos dois. Evite baixas civis, devolva o drone, infiltrações limpas. Os perfis definem quais finais ficam disponíveis.',
  },
  {
    n: 38,
    phase: 6,
    title: 'BuckMe / Family Savings',
    tag: { label: 'US$ 2.000.000', kind: 'stop' },
    detail:
      'Deposite dinheiro na poupança da família rumo a **US$ 2.000.000** (não basta ter na carteira; a conta corrente congela no início do Capítulo 5). Mantenha ≈ **US$ 150 mil extras** para a taxa do Abe no Cap. 5 — não conta para os US$ 2 milhões. Os 75k do Cap. 4 já foram pagos.',
  },
  {
    n: 39,
    phase: 6,
    title: 'Pendências finais de colecionador',
    detail:
      '**Randy:** Delivery Day + Collect the Tempesta concluídos (Mamba e Thrax feitos). **Pete:** Passing the Torch + Backseat Pilot + Pete\'s Deliveries concluídos. **Registros:** moto KD\'s Nagasaki SFB 1000, Schutzen e todos os veículos únicos registrados no Pay \'n\' Spray. **Barco Shitzu Squalo:** Ultimate Edition, em Washington Beach / docas do Y Hotel — basta embarcar. **Revólver H&L .38 do Jack Sheepe:** Biff\'s Gun Supply, Millport (fonte única; opcional). **Gene** (homem pelado em Ocean Beach): dar carona e mentir para a esposa → relógio de luxo, se ainda não fez. **Bret e Billy:** opcionais, sem prazo — podem ficar para o pós-jogo.',
  },
  {
    n: 40,
    phase: 6,
    title: 'Preparação final',
    tag: { label: 'estoque', kind: 'opt' },
    detail: 'Compre munição, colete e itens de cura; saque dinheiro em espécie num ATM; revise a lista de perdíveis.',
  },
  {
    n: 41,
    phase: 6,
    title: 'Save manual na recepção do Y Hotel',
    tag: { label: 'save final do Cap. 4', kind: 'save' },
    detail: 'Salve em slot separado **antes de pegar a carta**. É o último checkpoint com o Capítulo 4 aberto.',
  },
  {
    n: 42,
    phase: 6,
    title: 'Sunset',
    tag: { label: 'ponto sem volta', kind: 'stop' },
    detail:
      'Pegar a carta inicia **6–7 missões emendadas** (Sunset → Starting From Zero → Bird in the Hand...). Dinheiro, armário de armas, veículos pessoais e coletáveis restantes continuam com você; o que venceu antes não volta.',
  },
  {
    n: 43,
    phase: 6,
    title: 'Starting From Zero',
    tag: { label: 'fim do Cap. 4', kind: 'main' },
    detail:
      'Atravesse a cidade com a polícia atrás, encontre a Andrea, recolha o item na unidade de armazenamento e siga para o hotel. Fecha o Capítulo 4 e segue direto para o Capítulo 5.',
  },
]

export const totalSteps = steps.length
