import type { Mission, MissionKind } from './missions'
import type { MissionStatus } from '../types'

/**
 * Missões dos Capítulos 1, 2, 3 e 5 (o Capítulo 4 fica em missions.ts + missionTips.ts).
 * Baseado nas checklists do gta6-game.org (ordem do PowerPyx) e nos guias do Cap. 1–5.
 * defaultStatus: perfil do autor já fechou os Capítulos 1–3 (tudo "done") e ainda não
 * começou o Capítulo 5 ("locked"). O perfil limpo sobrescreve todos para "locked".
 */
function mk(
  chapter: number,
  kind: MissionKind,
  n: number | null,
  slug: string,
  name: string,
  detail: string,
  extra: Partial<Mission> = {},
): Mission {
  return {
    id: `c${chapter}-${slug}`,
    chapter,
    kind,
    n: n === null ? '—' : String(n).padStart(2, '0'),
    name,
    detail,
    defaultStatus: (chapter <= 3 ? 'done' : 'locked') as MissionStatus,
    ...extra,
  }
}

export const otherChapterMissions: Mission[] = [
  // ===================== CAPÍTULO 1 — JUST LIKE PARADISE =====================
  mk(1, 'main', 1, 'gone-fishing', 'Gone Fishing', 'Abertura no barco com o Jason nas Leonida Keys: siga os prompts de pesca e volte para casa.', {
    who: 'Jason',
    tips: [
      'Siga os prompts de pesca sem pressa — é o tutorial do jogo.',
      'Comece a guardar dinheiro para a **Family Savings** (o teto do Cap. 1 é **US$ 5.000**).',
    ],
  }),
  mk(1, 'main', 2, 'gear-up', 'Gear Up', 'Missão de história nas Keys: prepare o básico e siga o marcador.', {
    tips: ['Aproveite para testar o **WAiNK** nos carros que passar (são 200 scans para 100%).'],
  }),
  mk(1, 'main', 3, 'lab-fees', 'Lab Fees', 'Missão com dois keypads: Acid Shop e Brian’s Lockup.', {
    tips: [
      'Códigos: **Acid Shop 0420** e **Brian’s Lockup 7700**.',
      'Anote no celular ou copie na aba **Extras** (cofres e senhas).',
    ],
  }),
  mk(1, 'main', 4, 'just-a-scratch', 'Just a Scratch', 'Missão de história nas Leonida Keys.', {
    tips: ['Vá escaneando carros com o **WAiNK** e estudando animais com binóculos (100 espécies) desde já.'],
  }),
  mk(1, 'main', 5, 'unwanted-attention', 'Unwanted Attention', 'Missão de história nas Leonida Keys.', {
    tips: ['Aproveite o free roam das Keys para explorar e juntar dinheiro para a poupança.'],
  }),
  mk(1, 'main', 6, 'pipework', 'Pipework (Mandy)', 'Coleta de aluguel e pia entupida para o Mandy, perto do Brian’s Boat Works.', {
    who: 'Mandy · Brian Heder',
    tips: ['Faça os serviços do Brian para reforçar o dinheiro da Family Savings.'],
  }),
  mk(1, 'optional', null, 'get-shirleys-rum', 'Get Shirley’s Rum', 'Errand opcional da Shirley nas Keys. Some para sempre depois de Tourist Trap.', {
    tips: ['Faça antes de Tourist Trap e marque na aba **Perdíveis**.'],
  }),
  mk(1, 'optional', null, 'steal-the-scooter', 'Steal the Scooter', 'Segundo errand da Shirley. Também fecha em Tourist Trap.', {
    tips: ['Faça junto com o rum antes de Tourist Trap.'],
  }),
  mk(1, 'main', 7, 'hey-arnold', 'Hey Arnold!', 'Perseguição ao Arnold, o corretor do Brian, até o píer — a primeira escolha permanente do jogo.', {
    who: 'Brian Heder',
    tips: [
      '**Poupe o Arnold** (recomendado): mantém o Perfil Criminal de Jason mais limpo e rende **US$ 10.000** no Capítulo 4.',
      'Matar empurra o Perfil para o lado violento e perde o bônus.',
    ],
  }),
  mk(1, 'main', 8, 'island-dreams', 'Island Dreams', 'Mergulho e tesouros do Kenton: libera o equipamento de mergulho e o detector de metais.', {
    tips: [
      'Equipe o **detector de metais** na roda de itens e segure L2/LT no leito do mar.',
      'Rende dinheiro e colecionáveis; dá para voltar depois se precisar.',
    ],
  }),
  mk(1, 'main', 9, 'feng-shui', 'Feng Shui', 'Consertos na casa do Jason antes de buscar a Lucia.', {
    who: 'Jason',
    tips: ['Faz parte do pacote de romance que sobe a relação direto para o nível 3.'],
  }),
  mk(1, 'optional', null, 'pick-up-groceries', 'Pick up Groceries', 'Compras da casa antes de Coming Home.', {
    tips: ['Conta para o pacote de romance antes de Coming Home.'],
  }),
  mk(1, 'optional', null, 'buy-flowers', 'Buy Flowers', 'Flores para a Lucia antes de buscá-la na prisão.', {
    tips: ['Conta para o pacote de romance antes de Coming Home.'],
  }),
  mk(1, 'optional', null, 'buy-lucia-a-necklace', 'Buy Lucia a Necklace', 'Colar de presente para a Lucia.', {
    tips: ['Conta para o pacote de romance antes de Coming Home.'],
  }),
  mk(1, 'optional', null, 'get-the-chop', 'Get The Chop', 'Corte de cabelo do Jason antes de Coming Home.', {
    tips: ['Conta para o pacote de romance antes de Coming Home.'],
  }),
  mk(1, 'optional', null, 'get-lucias-clothes', 'Get Lucia’s Clothes', 'Roupas da Lucia antes de buscá-la.', {
    tips: ['Conta para o pacote de romance antes de Coming Home.'],
  }),
  mk(1, 'main', 10, 'coming-home', 'Coming Home', 'Buscar a Lucia na prisão.', {
    who: 'Jason e Lucia',
    tips: [
      'Com todos os errands de romance feitos, a relação já começa no **nível 3 (Crazy in Love)**.',
      'Depois dela, faça a **meditação da varanda da Lucia** (antes de Recalibration).',
    ],
  }),
  mk(1, 'main', 11, 'clean-up-after-donnie', 'Clean Up After Donnie', 'Missão de história depois de Coming Home.', {
    tips: ['Aproveite para mexer no BuckMe e começar a encher a Family Savings.'],
  }),
  mk(1, 'main', 12, 'buck-me', 'Buck Me', 'Apresenta o BuckMe e a Family Savings.', {
    tips: [
      'A **Family Savings** do Capítulo 1 tem teto de **US$ 5.000**.',
      'Só a Family Savings sobrevive ao Tourist Trap; carteira e conta corrente são zeradas.',
    ],
  }),
  mk(1, 'main', 13, 'down-to-earth', 'Down to Earth', 'Missão de história.', {
    tips: ['Depois dela, fale com a Lucia na varanda e **medite com ela** — fecha em Recalibration.'],
  }),
  mk(1, 'optional', null, 'deposit-cash-into-buckme', 'Deposit Cash Into BuckMe', 'Deposite na Family Savings até o teto de US$ 5.000.', {
    tips: ['É o único dinheiro que passa para o Capítulo 2.'],
  }),
  mk(1, 'optional', null, 'save-for-the-future', 'Save for the Future', 'Continue depositando na Family Savings (teto de US$ 5.000).', {
    tips: ['Maximize a poupança antes de Tourist Trap.'],
  }),
  mk(1, 'optional', null, 'find-the-lost-drugs', 'Find the Lost Drugs', 'Opcional da reta final das Keys.', {
    tips: ['Faça antes de Tourist Trap; rende dinheiro para a poupança.'],
  }),
  mk(1, 'main', 14, 'day-release', 'Day Release', 'Missão de história.'),
  mk(1, 'optional', null, 'clock-out', 'Clock Out', 'Entrada opcional da reta final das Keys.'),
  mk(1, 'main', 15, 'clear-skies', 'Clear Skies', 'Missão de história.'),
  mk(1, 'main', 16, 'building-a-life', 'Building a Life', 'Missão de história.'),
  mk(1, 'main', 17, 'swamped', 'Swamped', 'Missão de história.'),
  mk(1, 'main', 18, 'don-gone', 'Don Gone', 'Missão de história.'),
  mk(1, 'main', 19, 'donnies-lost-drugs', 'Donnie’s Lost Drugs', 'Missão de história.'),
  mk(1, 'main', 20, 'recalibration', 'Recalibration', 'Missão de história: se a Lucia parar de seguir no meio do objetivo, volte perto dela ou recarregue o checkpoint.', {
    tips: [
      '**Faça um save manual em slot separado** logo depois de terminar.',
      'Antes de aceitar Tourist Trap, deixe tudo pronto: Family Savings no teto, errands da Shirley, meditação e Ashes of Glory.',
    ],
  }),
  mk(1, 'main', 21, 'tourist-trap', 'Tourist Trap', 'Ponto sem volta do Capítulo 1: aceitar a proposta do Mattia emenda Tourist Trap → Home Sweet Home → Discharge Time, sem free roam.', {
    tips: [
      'Zera **carteira, conta corrente, esconderijo do assoalho e upgrades de veículo**.',
      'Gaste o dinheiro líquido restante em armas, acessórios, roupas e tatuagens antes de começar.',
    ],
  }),
  mk(1, 'main', 22, 'home-sweet-home', 'Home Sweet Home', 'Segunda parte da sequência emendada de Tourist Trap.'),
  mk(1, 'main', 23, 'discharge-time', 'Discharge Time', 'Fim do Capítulo 1: sobrevivem Family Savings (até US$ 5.000), armas, roupas, tatuagens e colecionáveis.', {
    tips: ['Ao terminar, começa o Capítulo 2 em Port Gellhorn.'],
  }),

  // ===================== CAPÍTULO 2 — PARADISE LOST =====================
  mk(2, 'main', 1, 'whats-in-the-bag', "What's in the Bag?", 'Início do Capítulo 2: Jason e Lucia estão no Starlet Motel, na Kelly County, perto de Port Gellhorn.', {
    tips: ['Explore Port Gellhorn: os cofres Kolt (6823, 6969 e 0300) ajudam a reconstruir a Family Savings.'],
  }),
  mk(2, 'optional', null, 'take-care-of-jason', 'Take Care of Jason', 'Entrada opcional da checklist do Capítulo 2 (Starlet Motel).'),
  mk(2, 'optional', null, 'overnight-charges', 'Overnight Charges', 'Entrada opcional da checklist do Capítulo 2 (Starlet Motel).'),
  mk(2, 'main', 2, 'just-moved-in', 'Just Moved In', 'Missão de história no Starlet Motel.'),
  mk(2, 'main', 3, 'girls-trip', "Girl's Trip", 'Missão de história.'),
  mk(2, 'optional', null, 'pick-up-a-gun', 'Pick Up A Gun', 'Entrada opcional da checklist do Capítulo 2.'),
  mk(2, 'main', 4, 'moses', 'Moses', 'Missão em Watkins Auto Parts, em Port Gellhorn.', {
    who: 'Moses',
    tips: [
      'Desbloqueia o **Slim Jim** (abre porta e porta-malas sem barulho), o **registro de carro sem rastreador**, o app **Scooter Bros** e 7 entregas (recompensa: **Moses’s Sultan**).',
      'Faça cedo: é o que permite registrar e guardar carros roubados.',
    ],
  }),
  mk(2, 'optional', null, 'new-look', 'New Look', 'Entrada opcional da checklist do Capítulo 2.'),
  mk(2, 'optional', null, 'how-do-i-look', 'How Do I Look?', 'Entrada opcional da checklist do Capítulo 2.'),
  mk(2, 'optional', null, 'painkiller-supplier', 'Painkiller Supplier', 'Entrada opcional da checklist do Capítulo 2.'),
  mk(2, 'main', 5, 'ambulance-chaser', 'Ambulance Chaser', 'Missão de história.'),
  mk(2, 'strand', null, 'check-out-mckittrick-farm', 'Check Out McKittrick Farm (Kyle)', 'Strand do Kyle em Port Gellhorn (opcional).', {
    tips: ['Conta para o troféu de prata das 8 strands; dá para fazer antes de ir para Vice City.'],
  }),
  mk(2, 'optional', null, 'behind-on-payments', 'Behind on Payments', 'Entrada opcional da checklist do Capítulo 2.'),
  mk(2, 'main', 6, 'slam-dunk', 'Slam Dunk', 'Missão de história.'),
  mk(2, 'optional', null, 'collect-chemicals-for-kyle', 'Collect Chemicals for Kyle', 'Continuação opcional da strand do Kyle em Port Gellhorn.'),
  mk(2, 'main', 7, 'daily-driver', 'Daily Driver', 'Desbloqueia o app Vice City Real Estate e as garagens compráveis.', {
    tips: [
      'São **8 garagens compráveis**, US$ 160 mil no total — contam para o troféu **Little Boxes**.',
      'Não existe garagem de 100 carros.',
    ],
  }),
  mk(2, 'main', 8, 'breakfast-run', 'Breakfast Run', 'Missão de história. Ao terminar, Coffee Break começa na porta do Starlet Motel.'),
  mk(2, 'main', 9, 'coffee-break', 'Coffee Break', 'Desbloqueia a troca livre entre Jason e Lucia no free roam.', {
    tips: [
      'Compre um café de **US$ 2** para a Lucia na cozinha do Starlet Motel, volte ao carro e segure **D-pad → + R1/RB**.',
      'A partir daqui dá para alternar os dois o tempo todo.',
    ],
  }),
  mk(2, 'optional', null, 'thrillbillies', 'Thrillbillies', 'Entrada opcional da checklist do Capítulo 2.'),
  mk(2, 'optional', null, 'twist-wrist-smash-grab', 'Twist Wrist, Smash, Grab', 'Entrada opcional da checklist do Capítulo 2 (estilo de assalto).'),
  mk(2, 'optional', null, 'hit-avery-pawn', 'Hit Avery Pawn', 'Assalto opcional em Port Gellhorn.'),
  mk(2, 'optional', null, 'hit-kingpin-bowling', 'Hit Kingpin Bowling', 'Assalto opcional em Port Gellhorn.', {
    tips: ['O cofre do Kingpin Bowling usa o código **0300**.'],
  }),
  mk(2, 'optional', null, 'impounded-vehicle', 'Impounded Vehicle', 'Recupere um veículo apreendido com o app Scooter Bros (desbloqueado em Moses).', {
    tips: ['Abra o app Scooter Bros no celular e pague a taxa de entrega em vez de invadir o pátio.'],
  }),
  mk(2, 'main', 10, 'prepare-for-vice-city', 'Prepare for Vice City', 'Organize a mudança para Vice City e faça os errands finais de Port Gellhorn.', {
    tips: ['Antes de Checking Out: cofres Kolt, cartas do Starlet Motel e save manual em slot separado.'],
  }),
  mk(2, 'strand', null, 'veteran-hunted', 'Veteran Hunted (Bret Vogel)', 'Strand do Bret Vogel (opcional, Jason): 15 Target Decks de caça.', {
    who: 'Bret Vogel',
    tips: [
      'Conta para 100% (Fair Game) e rende a variante **Killtelligence SM-69**.',
      'Sem prazo de capítulo; pode ficar para o pós-jogo.',
    ],
  }),
  mk(2, 'optional', null, 'j', 'J', 'Entrada opcional da checklist do Capítulo 2.'),
  mk(2, 'main', 11, 'afternoon-delight', 'Afternoon Delight', 'Missão de história.'),
  mk(2, 'main', 12, 'checking-out', 'Checking Out', 'Última missão do Capítulo 2.', {
    tips: [
      'Leve um **save manual em slot separado** antes de começar.',
      'Ao terminar, começa o Capítulo 3 em Vice City (Bayside Apartment 201).',
    ],
  }),

  // ===================== CAPÍTULO 3 — T.A.D.M. =====================
  mk(3, 'main', 1, 'welcome-to-vice-city', 'Welcome to Vice City', 'Início do Capítulo 3: desbloqueia o Bayside Apartment 201, em Crosstown.', {
    tips: [
      'Port Gellhorn continua aberto no free roam.',
      'Compre **Sticky Bombs** (US$ 185) nas filiais ampliadas da Ammu-Nation.',
    ],
  }),
  mk(3, 'main', 2, 'dealers-choice', "Dealer's Choice", 'Missão de história em Vice City.'),
  mk(3, 'main', 3, 'meet-the-heders', 'Meet the Heders', 'Desbloqueia o Cut-Off Tool e o Pry Bar.', {
    tips: ['Ferramentas para contêineres SCOOP amarelos e assaltos — faça cedo.'],
  }),
  mk(3, 'main', 4, 'dubious-provenance', 'Dubious Provenance', 'Estátua de bronze do Benedict Halifax, em Capri.', {
    tips: [
      '**Entregue a estátua** (recomendado) para o arco do Halifax seguir sozinho.',
      'Se ficar com ela, ligue para o Halifax e devolva **antes do fim do Capítulo 3**.',
    ],
  }),
  mk(3, 'main', 5, 'mami-knows-best', 'Mami Knows Best', 'Missão de história.'),
  mk(3, 'main', 6, 'here-kitty-kitty', 'Here, Kitty Kitty', 'Missão só do Jason, em La Perle.', {
    who: 'Jason',
    tips: [
      'A morte do **Charles** é roteirizada: não há como salvá-lo — não recarregue saves tentando.',
      'Aproveite para explorar La Perle.',
    ],
  }),
  mk(3, 'main', 7, 'send-money-to-lorena', 'Send Money to Lorena', 'Missão de história.'),
  mk(3, 'main', 8, 'encrypted-hard-drive', 'Encrypted Hard Drive', 'Missão de história.'),
  mk(3, 'main', 9, 'boobie-time', 'Boobie Time', 'Missão de história.', {
    tips: ['Depois dela, faça o primeiro job de joias para o Yasmani em Little Cuba: desbloqueia o **Snap Gun**.'],
  }),
  mk(3, 'main', 10, 'yasmanis-jewelry-jobs', 'Yasmani’s Jewelry Jobs', 'Primeiro job de joias para o Yasmani, em Little Cuba.', {
    who: 'Yasmani',
    tips: [
      'Desbloqueia o **Snap Gun** (arrombamento silencioso).',
      'Vender joias e notas marcadas para o Yasmani é uma das melhores rendas do capítulo.',
    ],
  }),
  mk(3, 'main', 11, 'bumper-to-bumper', 'Bumper to Bumper', 'Missão de história.'),
  mk(3, 'main', 12, 'car-service', 'Car Service', 'Missão da Lucia: roubar um Benefactor Schafter V12 de um desmanche e entregar ao Randy na Leonida Auto World.', {
    who: 'Lucia · Randy',
    tips: [
      'Apresenta o **Randy** e a **Leonida Auto World** (US$ 3.000).',
      'Depois dela, Randy passa a comprar carros e entra na história da Wish List.',
    ],
  }),
  mk(3, 'main', 13, 'send-more-money-to-lorena', 'Send More Money to Lorena', 'Missão de história.'),
  mk(3, 'main', 14, 'top-billing', 'Top Billing', 'Missão de história.'),
  mk(3, 'main', 15, 'first-impressions', 'First Impressions', 'Missão de história.'),
  mk(3, 'main', 16, 'crosstown-traffic', 'Crosstown Traffic', 'Missão de história.'),
  mk(3, 'main', 17, 'tyrone', 'Tyrone', 'Missão de história.'),
  mk(3, 'main', 18, 'credit-check', 'Credit Check', 'Missão de história.'),
  mk(3, 'main', 19, 'clonin-keys-makin-gs', "Clonin' Keys, Makin' GS", 'Também chamada de “Steal the Zorrusso for Randy”: rouba o Granforma Zorrusso e entrega ao Randy.', {
    who: 'Randy',
    tips: [
      'Desbloqueia o app **Car Key Cloner**: clone a chave de carros keyless sem quebrar o vidro.',
      'A partir daqui abre a **Wish List** do Randy (22 carros) — veja a aba **Randy**.',
    ],
  }),
  mk(3, 'main', 20, 'ride-or-die', 'Ride or Die', 'Missão de história.'),
  mk(3, 'main', 21, 'rauls-next-job', 'Raul’s Next Job', 'Missão de história (ligada ao Raul).'),
  mk(3, 'main', 22, 'sinfrontera-national-bank', 'Sinfrontera National Bank', 'Preparação do assalto ao banco.'),
  mk(3, 'main', 23, 'security-expert', 'Security Expert', 'Preparação do heist.'),
  mk(3, 'main', 24, 'caught-slipping', 'Caught Slipping', 'Missão de história.'),
  mk(3, 'main', 25, 'heist-planning', 'Heist Planning', 'Planejamento do assalto ao Sinfrontera National Bank.'),
  mk(3, 'main', 26, 'company-property', 'Company Property', 'Missão de história.'),
  mk(3, 'main', 27, 'safe-word', 'Safe Word', 'Missão de história.'),
  mk(3, 'main', 28, 'the-missing-link', 'The Missing Link', 'Missão do Andrea, com a pistola única do Monty.', {
    tips: ['**Pegue a pistola 1992 do Monty** (Duke 1922 banhada a ouro) no chão/alvo antes de concluir — não há replay depois.'],
  }),
  mk(3, 'main', 29, 'cooties', 'Cooties', 'Missão de história.'),
  mk(3, 'main', 30, 'hidden-charges', 'Hidden Charges', 'Missão de história.'),
  mk(3, 'main', 31, 'bricked-up', 'Bricked Up', 'Missão de história.'),
  mk(3, 'main', 32, 'south-leonida-real-estate', 'South Leonida Real Estate', 'Missão de história.'),
  mk(3, 'main', 33, 'the-cartel-heist', 'The Cartel Heist', 'Final do Capítulo 3: assalto ao Sinfrontera National Bank com o Raul Bautista.', {
    who: 'Jason, Lucia · Raul',
    tips: [
      '**Salve manualmente em slot separado antes** — o jogo não tem replay de missão para os Capítulos 1–4.',
      'Ao concluir, começa o Capítulo 4 no Y Hotel (Ocean Beach); o laptop da Vanessa e o retorno do Halifax ficam para trás.',
    ],
  }),
  mk(3, 'optional', null, 'get-your-wheels', 'Get Your Wheels', 'Entrada opcional da checklist do Capítulo 3 (carros).'),
  mk(3, 'optional', null, 'join-a-street-race', 'Join a Street Race', 'Corridas de rua opcionais de Vice City.'),
  mk(3, 'optional', null, 'race-against-yago', 'Race Against Yago', 'Corrida com ampulheta, opcional e **perdível**: expira se você avançar demais no capítulo.', {
    tips: ['Completar a cadeia do Yago (até **Brother to Brother**) libera o Elegy modificado dele.'],
  }),
  mk(3, 'optional', null, 'buddy', 'Buddy?', 'Entrada opcional da checklist do Capítulo 3.'),
  mk(3, 'optional', null, 'mall-rats', 'Mall Rats', 'Strand do Billy (opcional, sem prazo conhecido).'),
  mk(3, 'optional', null, 'brother-to-brother', 'Brother to Brother', 'Final da cadeia do Yago (opcional).', {
    tips: ['Depois da corrida, o **Elegy modificado do Yago** fica com você — leve embora com cuidado e registre num Pay ’n’ Spray.'],
  }),

  // ===================== CAPÍTULO 5 — TOP OF THE WORLD, MA =====================
  mk(5, 'main', 1, 'bird-in-the-hand', 'Bird in the Hand', 'Primeira missão do Capítulo 5, logo depois de Sunset → Starting From Zero.', {
    tips: ['Nada no Capítulo 5 é perdível — chegue com a Family Savings cheia e os perfis aprovados.'],
  }),
  mk(5, 'main', 2, 'taking-liberties', 'Taking Liberties', 'Missão de história com o cameo imperdível do Niko Bellic (GTA IV).', {
    tips: ['Aproveite a cena: o cameo do Niko é imperdível.'],
  }),
  mk(5, 'main', 3, 'doggie-bag', 'Doggie Bag', 'Missão de história.'),
  mk(5, 'main', 4, 'vc-baby', 'VC Baby', 'Missão de história.'),
  mk(5, 'main', 5, 'operation-savage-glory', 'Operation Savage Glory', 'Missão de história.', {
    tips: ['Depois de sair da cobertura, **Honest Abe** dispara automaticamente.'],
  }),
  mk(5, 'main', 6, 'honest-abe', 'Honest Abe', 'Reunião no escritório do Abe Gonzalez, no Downtown.', {
    tips: ['Depois dela, o free roam e os unlocks de endgame abrem.'],
  }),
  mk(5, 'main', 7, 'unfinished-business', 'Unfinished Business', 'Missão de história.'),
  mk(5, 'main', 8, 'pay-abes-fee', 'Pay Abe’s Fee', 'Taxa do Abe no Capítulo 5.', {
    tips: ['Reserve os ≈ **US$ 150 mil** da taxa — não conta para os US$ 2 milhões da Family Savings.'],
  }),
  mk(5, 'main', 9, 'protective-custody', 'Protective Custody', 'Missão de história.', {
    tips: [
      'Tenha um **save manual em slot separado** antes de começar.',
      'O jogo não tem replay de missão para os Capítulos 1–4.',
    ],
  }),
  mk(5, 'main', 10, 'the-end-of-the-road', 'The End of the Road', 'Final do jogo.', {
    tips: [
      'Crie um segundo save manual antes de entrar, para testar finais alternativos.',
      'Depois dos créditos o jogo volta para antes do ponto sem volta: free roam, **61 cheats** e checklist de **100% (A Long Road)** liberados.',
    ],
  }),
]
