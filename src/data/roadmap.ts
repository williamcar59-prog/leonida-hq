import { phases as ch4Phases, steps as ch4Steps } from './steps'
import type { StepTag } from './steps'

export interface RoadmapChapter {
  n: number
  title: string
  region: string
  meta: string
  blurb: string
  mustKnow: string[]
  warning: { title: string; text: string }
}

export interface RoadmapPhase {
  id: string
  chapter: number
  title: string
  sub: string
}

export interface RoadmapStep {
  /** Chave salva no perfil. Capítulo 4 mantém as chaves antigas ("1".."43"). */
  key: string
  /** Número do passo dentro do capítulo. */
  n: number
  chapter: number
  phase: string
  title: string
  tag?: StepTag
  detail: string
}

export const roadmapChapters: RoadmapChapter[] = [
  {
    n: 1,
    title: 'Just Like Paradise',
    region: 'Leonida Keys · Key Lento',
    meta: '22 missões principais (34 entradas com opcionais) · ~10–15 h',
    blurb:
      'Abertura no ritmo das Keys: tutorial, os errands da Shirley, a escolha do Arnold e o primeiro ponto sem volta (Tourist Trap). Só a Family Savings sobrevive ao fim do capítulo.',
    mustKnow: [
      'Family Savings do Cap. 1 tem teto de US$ 5.000 — é o único dinheiro que passa para o Cap. 2.',
      'Tourist Trap zera carteira, conta corrente, esconderijo do assoalho e upgrades de veículo.',
      'Poupe o Arnold em Hey Arnold!: rende US$ 10.000 no Cap. 4 e mantém o perfil de Jason limpo.',
      'Errands da Shirley, meditação da varanda e Ashes of Glory fecham antes de Tourist Trap.',
    ],
    warning: {
      title: 'Antes de Tourist Trap (ponto sem volta do Cap. 1)',
      text: 'Family Savings no teto de US$ 5.000, errands da Shirley e meditação da Lucia feitos — e gaste o dinheiro líquido em armas, roupas e tatuagens: carteira, conta corrente e upgrades de veículo são zerados.',
    },
  },
  {
    n: 2,
    title: 'Paradise Lost',
    region: 'Port Gellhorn · Starlet Motel (Kelly County)',
    meta: '11 missões principais (27 entradas com opcionais e strands)',
    blurb:
      'O sandbox abre de verdade em Port Gellhorn. Faça cedo as missões que dão ferramentas permanentes (Moses, Daily Driver e Coffee Break) e limpe os cofres Kolt antes de partir para Vice City.',
    mustKnow: [
      'Moses: Slim Jim, registro sem rastreador, Scooter Bros e Moses’s Sultan.',
      'Daily Driver: app Vice City Real Estate com 8 garagens (US$ 160 mil no total).',
      'Coffee Break: troca livre entre Jason e Lucia (D-pad → + R1/RB).',
      'Port Gellhorn: cofres Kolt 6823, 6969 e 0300; Guardia Docks 1122 e 8046.',
      'Save manual em slot separado antes de Checking Out.',
    ],
    warning: {
      title: 'Antes de Checking Out (Cap. 2 → 3)',
      text: 'Faça Moses, Daily Driver e Coffee Break cedo; limpe os cofres Kolt e as cartas do Starlet Motel e crie um save manual em slot separado antes de partir para Vice City.',
    },
  },
  {
    n: 3,
    title: 'T.A.D.M.',
    region: 'Vice City · Bayside Apartment 201 (Crosstown)',
    meta: '26 missões principais (38 entradas com opcionais) · ~10–15+ h',
    blurb:
      'O capítulo mais longo ao lado do 4. Monte o arsenal de ferramentas (Cut-Off Tool, Snap Gun, Car Key Cloner), feche os prazos que expiram e faça um save limpo antes de assaltar o Sinfrontera National Bank.',
    mustKnow: [
      'Meet the Heders: Cut-Off Tool e Pry Bar. Yasmani (após Boobie Time): Snap Gun.',
      "Clonin' Keys, Makin' Gs: app Car Key Cloner para carros keyless.",
      'Race Against Yago expira; Monty’s 1992 Pistol só existe dentro de The Missing Link.',
      'Laptop da Vanessa: Muffins – Queen – 15 → código 92665 (Growler grátis em La Perle).',
      'Entregue a estátua do Halifax antes do fim do capítulo (ou ligue para ele se ficou com ela).',
    ],
    warning: {
      title: 'Antes de The Cartel Heist (fim do Cap. 3)',
      text: 'Sem replay de missão: feche Race Against Yago, pegue a pistola do Monty em The Missing Link, abra o laptop da Vanessa (Muffins – Queen – 15 → 92665) e salve em slot separado.',
    },
  },
  {
    n: 4,
    title: 'Vice City, Baby',
    region: 'Ocean Beach · Y Hotel',
    meta: '25 missões principais · 43 passos · meta de US$ 2 milhões no BuckMe',
    blurb:
      'Do check-in no Y Hotel ao Sunset: feche os perdíveis do capítulo, pague a taxa do Abe, monte a Family Savings e prepare relação e Perfil Criminal para o melhor final.',
    mustKnow: [
      'Não pegue a carta da recepção do Y Hotel antes de fechar as pendências e salvar.',
      'Depois de Making Gainz não há free roam em dupla em público até VCIA Takedown.',
      'Melhor final: US$ 2.000.000 na Family Savings, relação 4/4 Hot Together e perfis Professional/Hardened.',
      'A conta corrente congela no início do Capítulo 5 — deposite na poupança antes de Sunset.',
    ],
    warning: {
      title: 'Regra de ouro antes de Sunset',
      text: 'Não pegue a carta da recepção do Y Hotel antes de fechar as pendências e salvar manualmente. A carta inicia Sunset → 6–7 missões emendadas até o Capítulo 5, sem free roam.',
    },
  },
  {
    n: 5,
    title: 'Top of the World, Ma',
    region: 'Final · Downtown Vice City',
    meta: '10 missões principais · capítulo mais curto',
    blurb:
      'O desfecho com o advogado Abe Gonzalez e Giorgio Gallo. Nada de missão secundária, cofre ou coletável fica perdido aqui — o que importa é chegar com a Family Savings cheia, perfis aprovados e saves manuais limpos.',
    mustKnow: [
      'Nenhum item de 100% ou troféu fica perdido no Cap. 5; tudo continua no pós-jogo.',
      'Dois saves manuais: antes de Protective Custody e antes de The End of the Road.',
      'O jogo não tem replay de missão para os Capítulos 1–4.',
      'US$ 2 milhões na Family Savings + perfis Professional/Hardened + relação 4/4.',
      'Depois dos créditos: free roam liberado, 61 cheats e checklist de 100% (A Long Road).',
    ],
    warning: {
      title: 'Dois saves manuais antes do final',
      text: 'Crie um slot antes de Protective Custody e outro antes de The End of the Road. O jogo não tem replay de missão para os Capítulos 1–4, e depois dos créditos volta para antes do ponto sem volta.',
    },
  },
]

const ch1Phases: RoadmapPhase[] = [
  {
    id: 'c1-p1',
    chapter: 1,
    title: 'Fase 1 — Primeiros passos nas Leonida Keys',
    sub: 'Tutorial e começo da história: siga os marcadores e crie os bons hábitos.',
  },
  {
    id: 'c1-p2',
    chapter: 1,
    title: 'Fase 2 — Shirley, Arnold e as Keys',
    sub: 'Prazos que fecham em Tourist Trap e a primeira escolha permanente do jogo.',
  },
  {
    id: 'c1-p3',
    chapter: 1,
    title: 'Fase 3 — Preparação do resgate da Lucia',
    sub: 'Errands de romance antes de Coming Home + colecionáveis da casa.',
  },
  {
    id: 'c1-p4',
    chapter: 1,
    title: 'Fase 4 — Rotina, BuckMe e o ponto sem volta',
    sub: 'Teto de US$ 5.000 na poupança, o que some em Tourist Trap e o fim do capítulo.',
  },
]

const ch1Steps: RoadmapStep[] = [
  {
    key: 'c1-1',
    n: 1,
    chapter: 1,
    phase: 'c1-p1',
    title: 'Gone Fishing',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Abertura do jogo: pesca com o Jason e os primeiros prompts. Siga o marcador e volte para casa.',
  },
  {
    key: 'c1-2',
    n: 2,
    chapter: 1,
    phase: 'c1-p1',
    title: 'Gear Up',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história nas Keys. Comece a explorar e a guardar dinheiro para a Family Savings.',
  },
  {
    key: 'c1-3',
    n: 3,
    chapter: 1,
    phase: 'c1-p1',
    title: 'Lab Fees',
    tag: { label: 'códigos 0420 / 7700', kind: 'gift' },
    detail:
      'Códigos dos keypads: **Acid Shop 0420** e **Brian’s Lockup 7700**. Anote os códigos de cofre no celular ou na aba Extras.',
  },
  {
    key: 'c1-4',
    n: 4,
    chapter: 1,
    phase: 'c1-p1',
    title: 'Just a Scratch',
    tag: { label: 'principal', kind: 'main' },
    detail:
      'Missão de história. Vá escaneando carros com o **WAiNK** (são 200 para 100%) e estudando animais com binóculos (100 espécies).',
  },
  {
    key: 'c1-5',
    n: 5,
    chapter: 1,
    phase: 'c1-p1',
    title: 'Unwanted Attention',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história. Aproveite o free roam das Keys para explorar e juntar dinheiro.',
  },
  {
    key: 'c1-6',
    n: 6,
    chapter: 1,
    phase: 'c1-p1',
    title: 'Pipework (Mandy)',
    tag: { label: 'principal', kind: 'main' },
    detail:
      'Coleta de aluguel e pia entupida para o Brian Heder, perto do Brian’s Boat Works. Rende dinheiro para a poupança.',
  },
  {
    key: 'c1-7',
    n: 7,
    chapter: 1,
    phase: 'c1-p2',
    title: 'Get Shirley’s Rum',
    tag: { label: 'some em Tourist Trap', kind: 'stop' },
    detail: 'Errand opcional da Shirley nas Keys. Faça antes de Tourist Trap — depois do capítulo some para sempre.',
  },
  {
    key: 'c1-8',
    n: 8,
    chapter: 1,
    phase: 'c1-p2',
    title: 'Steal the Scooter',
    tag: { label: 'some em Tourist Trap', kind: 'stop' },
    detail: 'Segundo errand da Shirley. Também fecha em Tourist Trap.',
  },
  {
    key: 'c1-9',
    n: 9,
    chapter: 1,
    phase: 'c1-p2',
    title: 'Hey Arnold!',
    tag: { label: 'escolha permanente', kind: 'gift' },
    detail:
      '**Poupe o Arnold** (recomendado): mantém o Perfil Criminal de Jason mais limpo e rende **US$ 10.000** no Capítulo 4. Matar empurra para o perfil violento e perde o bônus.',
  },
  {
    key: 'c1-10',
    n: 10,
    chapter: 1,
    phase: 'c1-p2',
    title: 'Island Dreams',
    tag: { label: 'mergulho e tesouros', kind: 'gift' },
    detail:
      'Libera o equipamento de mergulho e os tesouros do Kenton. Equipe o **detector de metais** na roda de itens e segure L2/LT no leito do mar.',
  },
  {
    key: 'c1-11',
    n: 11,
    chapter: 1,
    phase: 'c1-p2',
    title: 'Hábitos de 100% nas Keys',
    tag: { label: '100%', kind: 'opt' },
    detail:
      'WAiNK: **200 carros** escaneados · vida selvagem: **100 espécies** estudadas · meditações: **18 no total**. Tudo pode ser feito desde já (scans, animais e coletáveis contam retroativo).',
  },
  {
    key: 'c1-12',
    n: 12,
    chapter: 1,
    phase: 'c1-p2',
    title: 'Meditação da varanda da Lucia',
    tag: { label: 'antes de Recalibration', kind: 'stop' },
    detail:
      'Depois de Down to Earth, fale com a Lucia na casa do Jason e medite com ela. Fecha em Recalibration; ainda restam 15 pontos de meditação no mundo.',
  },
  {
    key: 'c1-13',
    n: 13,
    chapter: 1,
    phase: 'c1-p3',
    title: 'Feng Shui',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Consertos na casa do Jason — entra na lista de missões e ajuda no romance.',
  },
  {
    key: 'c1-14',
    n: 14,
    chapter: 1,
    phase: 'c1-p3',
    title: 'Pick up Groceries',
    tag: { label: 'romance', kind: 'opt' },
    detail: 'Compras da casa antes de Coming Home. Conta para o pacote que sobe a relação direto para o nível 3.',
  },
  {
    key: 'c1-15',
    n: 15,
    chapter: 1,
    phase: 'c1-p3',
    title: 'Buy Flowers',
    tag: { label: 'romance', kind: 'opt' },
    detail: 'Flores para a Lucia antes de buscá-la na prisão.',
  },
  {
    key: 'c1-16',
    n: 16,
    chapter: 1,
    phase: 'c1-p3',
    title: 'Buy Lucia a Necklace',
    tag: { label: 'romance', kind: 'opt' },
    detail: 'Colar de presente para a Lucia.',
  },
  {
    key: 'c1-17',
    n: 17,
    chapter: 1,
    phase: 'c1-p3',
    title: 'Get The Chop',
    tag: { label: 'romance', kind: 'opt' },
    detail: 'Corte de cabelo do Jason antes de Coming Home.',
  },
  {
    key: 'c1-18',
    n: 18,
    chapter: 1,
    phase: 'c1-p3',
    title: 'Get Lucia’s Clothes',
    tag: { label: 'romance', kind: 'opt' },
    detail: 'Roupas da Lucia antes de buscá-la.',
  },
  {
    key: 'c1-19',
    n: 19,
    chapter: 1,
    phase: 'c1-p3',
    title: 'Ashes of Glory + Lethal by Design',
    tag: { label: 'colecionáveis', kind: 'gift' },
    detail:
      'Na casa do Jason, em Key Lento: o livro **Ashes of Glory** (conta para os 30 legíveis) e o easter egg de GTA IV **Lethal by Design**. Pegue antes de Tourist Trap.',
  },
  {
    key: 'c1-20',
    n: 20,
    chapter: 1,
    phase: 'c1-p3',
    title: 'Coming Home',
    tag: { label: 'principal', kind: 'main' },
    detail:
      'Buscar a Lucia na prisão. Com todos os errands de romance acima feitos, a relação já começa no **nível 3 (Crazy in Love)**.',
  },
  {
    key: 'c1-21',
    n: 21,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Clean Up After Donnie',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história depois de Coming Home.',
  },
  {
    key: 'c1-22',
    n: 22,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Buck Me',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Apresenta o BuckMe. A Family Savings do Capítulo 1 tem teto de **US$ 5.000**.',
  },
  {
    key: 'c1-23',
    n: 23,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Down to Earth',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Depois dela, faça a meditação da varanda com a Lucia (passo 12).',
  },
  {
    key: 'c1-24',
    n: 24,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Deposit Cash Into BuckMe + Save for the Future',
    tag: { label: 'teto de US$ 5.000', kind: 'stop' },
    detail:
      'Encha a Family Savings até o teto de **US$ 5.000**. É o único dinheiro que sobrevive ao Tourist Trap; carteira, conta corrente e esconderijo do assoalho são zerados.',
  },
  {
    key: 'c1-25',
    n: 25,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Find the Lost Drugs',
    tag: { label: 'opcional', kind: 'opt' },
    detail: 'Opcional da reta final das Keys; dá para fazer antes de fechar o capítulo.',
  },
  {
    key: 'c1-26',
    n: 26,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Day Release',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c1-27',
    n: 27,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Clock Out',
    tag: { label: 'opcional', kind: 'opt' },
    detail: 'Entrada opcional da reta final.',
  },
  {
    key: 'c1-28',
    n: 28,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Clear Skies',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c1-29',
    n: 29,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Building a Life',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c1-30',
    n: 30,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Swamped',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c1-31',
    n: 31,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Don Gone',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c1-32',
    n: 32,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Donnie’s Lost Drugs',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c1-33',
    n: 33,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Recalibration',
    tag: { label: 'save manual depois', kind: 'save' },
    detail:
      'Se a Lucia parar de seguir no meio do objetivo, volte perto dela ou recarregue o checkpoint. **Faça um save manual em slot separado logo depois** e antes de aceitar Tourist Trap.',
  },
  {
    key: 'c1-34',
    n: 34,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Checklist antes de Tourist Trap',
    tag: { label: 'revisão final', kind: 'stop' },
    detail:
      'Family Savings no teto (US$ 5.000) · gaste o dinheiro líquido restante em **armas, acessórios, roupas e tatuagens** (upgrades de veículo somem) · meditação da Lucia feita · errands da Shirley concluídos · Ashes of Glory lido.',
  },
  {
    key: 'c1-35',
    n: 35,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Tourist Trap',
    tag: { label: 'ponto sem volta', kind: 'stop' },
    detail:
      'Aceitar a proposta do Mattia emenda **Tourist Trap → Home Sweet Home → Discharge Time** sem free roam. Zera carteira, conta corrente, esconderijo do assoalho e upgrades de veículo.',
  },
  {
    key: 'c1-36',
    n: 36,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Home Sweet Home',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Segunda parte da sequência emendada de Tourist Trap.',
  },
  {
    key: 'c1-37',
    n: 37,
    chapter: 1,
    phase: 'c1-p4',
    title: 'Discharge Time',
    tag: { label: 'fim do Capítulo 1', kind: 'main' },
    detail:
      'Fim do Capítulo 1. Sobrevivem: Family Savings (até US$ 5.000), armas, anexos, roupas, tatuagens e o progresso de colecionáveis.',
  },
]

const ch2Phases: RoadmapPhase[] = [
  {
    id: 'c2-p1',
    chapter: 2,
    title: 'Fase 1 — Port Gellhorn e o Starlet Motel',
    sub: 'Faça cedo Moses, Daily Driver e Coffee Break: são os desbloqueios permanentes do capítulo.',
  },
  {
    id: 'c2-p2',
    chapter: 2,
    title: 'Fase 2 — Antes de sair de Port Gellhorn',
    sub: 'Cofres, cartas e strands que rendem dinheiro e progresso de 100%.',
  },
]

const ch2Steps: RoadmapStep[] = [
  {
    key: 'c2-1',
    n: 1,
    chapter: 2,
    phase: 'c2-p1',
    title: "What's in the Bag?",
    tag: { label: 'principal', kind: 'main' },
    detail: 'Início do Capítulo 2. Jason e Lucia estão no Starlet Motel, na Kelly County, perto de Port Gellhorn.',
  },
  {
    key: 'c2-2',
    n: 2,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Just Moved In',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história no Starlet Motel.',
  },
  {
    key: 'c2-3',
    n: 3,
    chapter: 2,
    phase: 'c2-p1',
    title: "Girls' Trip",
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c2-4',
    n: 4,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Moses',
    tag: { label: 'desbloqueios permanentes', kind: 'gift' },
    detail:
      'Faça cedo, em Watkins Auto Parts: desbloqueia o **Slim Jim** (abre porta e porta-malas sem barulho), o **registro de carro sem rastreador**, o app **Scooter Bros** (recupera carro apreendido) e 7 entregas (recompensa: **Moses’s Sultan**).',
  },
  {
    key: 'c2-5',
    n: 5,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Ambulance Chaser',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c2-6',
    n: 6,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Slam Dunk',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c2-7',
    n: 7,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Daily Driver',
    tag: { label: '8 garagens', kind: 'gift' },
    detail:
      'Desbloqueia o app Vice City Real Estate: são **8 garagens compráveis**, US$ 160 mil no total (troféu Little Boxes). Nada de garagem de 100 carros.',
  },
  {
    key: 'c2-8',
    n: 8,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Breakfast Run',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história. Ao terminar, Coffee Break começa na porta do Starlet Motel.',
  },
  {
    key: 'c2-9',
    n: 9,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Coffee Break',
    tag: { label: 'troca de personagem', kind: 'gift' },
    detail:
      'Compre um café de **US$ 2** para a Lucia na cozinha do Starlet Motel, volte ao carro e segure **D-pad → + R1/RB** para alternar Jason e Lucia no free roam — para sempre.',
  },
  {
    key: 'c2-10',
    n: 10,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Prepare for Vice City',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Organize a mudança para Vice City e faça os errands finais de Port Gellhorn.',
  },
  {
    key: 'c2-11',
    n: 11,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Afternoon Delight',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c2-12',
    n: 12,
    chapter: 2,
    phase: 'c2-p1',
    title: 'Checking Out',
    tag: { label: 'save antes', kind: 'save' },
    detail:
      'Última missão do capítulo: crie um **save manual em slot dedicado** antes de começar. Ao terminar, começa o Capítulo 3, em Vice City.',
  },
  {
    key: 'c2-13',
    n: 13,
    chapter: 2,
    phase: 'c2-p2',
    title: 'Cofres Kolt de Port Gellhorn',
    tag: { label: 'códigos', kind: 'gift' },
    detail:
      '**Brooks Boatworks 6823** · **La Cascara Motel 6969** · **Kingpin Bowling 0300** · galpão Saber Shipping **1122** e Guardia Docks **8046**. Os três códigos Kolt aparecem no mapa da parede do prédio cinza a leste de Brooks Boatworks.',
  },
  {
    key: 'c2-14',
    n: 14,
    chapter: 2,
    phase: 'c2-p2',
    title: 'Cartas do Starlet Motel',
    tag: { label: 'colecionáveis', kind: 'gift' },
    detail:
      'Antes de ir para Vice City, passeie pelo Starlet Motel e pegue as cartas colecionáveis **#1 Vicki** e **#2 Victor Maravilla**.',
  },
  {
    key: 'c2-15',
    n: 15,
    chapter: 2,
    phase: 'c2-p2',
    title: 'Veteran Hunted (Bret Vogel)',
    tag: { label: 'strand opcional', kind: 'opt' },
    detail:
      'Aceite a strand do Bret (opcional, Jason): são **15 caçadas** para Fair Game, item do checklist de 100%; recompensa a variante Killtelligence SM-69.',
  },
  {
    key: 'c2-16',
    n: 16,
    chapter: 2,
    phase: 'c2-p2',
    title: 'Check Out McKittrick Farm (Kyle)',
    tag: { label: 'strand opcional', kind: 'opt' },
    detail: 'Strand do Kyle em Port Gellhorn; conta para o troféu de prata das 8 strands.',
  },
  {
    key: 'c2-17',
    n: 17,
    chapter: 2,
    phase: 'c2-p2',
    title: 'Reconstrua a Family Savings',
    tag: { label: 'dinheiro', kind: 'opt' },
    detail:
      'Venda valores nos receptadores locais e use os cofres acima: o reset do Tourist Trap zerou o dinheiro líquido, mas a poupança do Cap. 1 continuou rendendo.',
  },
  {
    key: 'c2-18',
    n: 18,
    chapter: 2,
    phase: 'c2-p2',
    title: 'Extras de Port Gellhorn',
    tag: { label: 'opcionais', kind: 'opt' },
    detail:
      'Se quiser limpar tudo antes de partir: Pick Up A Gun, New Look, How Do I Look?, Painkiller Supplier, Take Care of Jason, Overnight Charges, Behind on Payments, Collect Chemicals for Kyle, Thrillbillies, Twist Wrist Smash Grab, Hit Avery Pawn, Hit Kingpin Bowling e Impounded Vehicle.',
  },
]

const ch3Phases: RoadmapPhase[] = [
  {
    id: 'c3-p1',
    chapter: 3,
    title: 'Fase 1 — Chegando em Vice City',
    sub: 'Bayside Apartment 201 e os desbloqueios que valem ouro (Cut-Off Tool, Snap Gun e Car Key Cloner).',
  },
  {
    id: 'c3-p2',
    chapter: 3,
    title: 'Fase 2 — O assalto ao Sinfrontera',
    sub: 'Preparações do heist, prazos que fecham de vez e o save final antes de The Cartel Heist.',
  },
]

const ch3Steps: RoadmapStep[] = [
  {
    key: 'c3-1',
    n: 1,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Welcome to Vice City',
    tag: { label: 'principal', kind: 'main' },
    detail:
      'Início do Capítulo 3: desbloqueia o **Bayside Apartment 201** (apartamento da Lucia, em Crosstown). Port Gellhorn continua aberto no free roam.',
  },
  {
    key: 'c3-2',
    n: 2,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Sticky Bombs na Ammu-Nation',
    tag: { label: 'comprar', kind: 'opt' },
    detail: 'Compre **Sticky Bombs** (US$ 185) nas filiais ampliadas da Ammu-Nation: úteis em cofres e assaltos.',
  },
  {
    key: 'c3-3',
    n: 3,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Dealer’s Choice',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história em Vice City.',
  },
  {
    key: 'c3-4',
    n: 4,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Dubious Provenance',
    tag: { label: 'escolha da estátua', kind: 'gift' },
    detail:
      'Estátua de bronze do Benedict Halifax, em Capri: **entregue** (recomendado) para o arco dele seguir sozinho. Se ficar com ela, ligue para o Halifax e devolva **antes do fim do Capítulo 3**.',
  },
  {
    key: 'c3-5',
    n: 5,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Mami Knows Best',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-6',
    n: 6,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Here, Kitty Kitty',
    tag: { label: 'sem escolha real', kind: 'main' },
    detail:
      'Missão só do Jason, em La Perle. A morte do **Charles** é roteirizada: não existe como salvá-lo — não perca tempo recarregando saves.',
  },
  {
    key: 'c3-7',
    n: 7,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Boobie Time',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história. Depois dela, faça um job de joias para o Yasmani (próximo passo).',
  },
  {
    key: 'c3-8',
    n: 8,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Meet the Heders',
    tag: { label: 'Cut-Off Tool + Pry Bar', kind: 'gift' },
    detail: 'Desbloqueia **Cut-Off Tool** e **Pry Bar** (contêineres SCOOP amarelos). Faça cedo.',
  },
  {
    key: 'c3-9',
    n: 9,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Yasmani’s Jewelry Jobs',
    tag: { label: 'Snap Gun', kind: 'gift' },
    detail:
      'Depois de Boobie Time, faça seu primeiro job de joias para o Yasmani em Little Cuba: desbloqueia o **Snap Gun** (arrombamento silencioso).',
  },
  {
    key: 'c3-10',
    n: 10,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Car Service',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-11',
    n: 11,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Top Billing',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-12',
    n: 12,
    chapter: 3,
    phase: 'c3-p1',
    title: 'First Impressions',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-13',
    n: 13,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Crosstown Traffic',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-14',
    n: 14,
    chapter: 3,
    phase: 'c3-p1',
    title: 'Credit Check',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-15',
    n: 15,
    chapter: 3,
    phase: 'c3-p1',
    title: "Clonin' Keys, Makin' GS",
    tag: { label: 'Car Key Cloner', kind: 'gift' },
    detail:
      'Desbloqueia o app **Car Key Cloner**: rouba carros keyless sem quebrar o vidro. Combina com o rastreador do Randy.',
  },
  {
    key: 'c3-16',
    n: 16,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Ride Or Die',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-17',
    n: 17,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Race Against Yago',
    tag: { label: 'corrida com ampulheta', kind: 'stop' },
    detail:
      'Corrida opcional que **expira** se você avançar demais no capítulo. Completar a cadeia do Yago libera o Elegy modificado dele.',
  },
  {
    key: 'c3-18',
    n: 18,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Sinfrontera National Bank',
    tag: { label: 'preparação', kind: 'main' },
    detail: 'Etapa de preparação do assalto ao banco.',
  },
  {
    key: 'c3-19',
    n: 19,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Security Expert',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Preparação do heist.',
  },
  {
    key: 'c3-20',
    n: 20,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Caught Slipping',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-21',
    n: 21,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Heist Planning',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Planejamento do assalto ao Sinfrontera National Bank.',
  },
  {
    key: 'c3-22',
    n: 22,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Company Property',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-23',
    n: 23,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Safe Word',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-24',
    n: 24,
    chapter: 3,
    phase: 'c3-p2',
    title: 'The Missing Link',
    tag: { label: 'pistola do Monty', kind: 'stop' },
    detail:
      'Na missão do Andrea, **pegue a pistola 1992 do Monty** (Duke 1922 banhada a ouro) no chão/alvo antes de concluir o objetivo. Sem replay depois.',
  },
  {
    key: 'c3-25',
    n: 25,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Cooties',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-26',
    n: 26,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Hidden Charges',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-27',
    n: 27,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Bricked Up',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-28',
    n: 28,
    chapter: 3,
    phase: 'c3-p2',
    title: 'South Leonida Real Estate',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c3-29',
    n: 29,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Laptop da Vanessa',
    tag: { label: 'Muffins – Queen – 15', kind: 'stop' },
    detail:
      'No apartamento da Lucia (Bayside), examine as fotos e o bloco de notas e abra o laptop com **Muffins – Queen – 15**. A mensagem revela o código **92665** de uma garagem perto da Auntie’s Place, em La Perle (Growler grátis). Fica inacessível depois do Capítulo 4.',
  },
  {
    key: 'c3-30',
    n: 30,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Cofres de Vice City',
    tag: { label: 'códigos', kind: 'gift' },
    detail:
      'Casa Guardia **1965** · Leonida Carrier Warehouse **9256** (GRX 556 e Kamacho) · cofres fixos **4124** e **4444**. Venda o que pegar nos receptadores antes do heist.',
  },
  {
    key: 'c3-31',
    n: 31,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Extras e strands de Vice City',
    tag: { label: 'opcionais', kind: 'opt' },
    detail:
      'Opcionais do capítulo: Join a Street Race, Get Your Wheels, Steal the Zorruso for Randy, Raul’s Next Job, Buddy?, Bumper to Bumper, Mall Rats, Brother To Brother, Send Money to Lorena, Send More Money to Lorena e Encrypted Hard Drive.',
  },
  {
    key: 'c3-32',
    n: 32,
    chapter: 3,
    phase: 'c3-p2',
    title: 'Save manual antes de The Cartel Heist',
    tag: { label: 'save antes do heist', kind: 'save' },
    detail: 'Reserve um slot: o jogo não tem replay de missão para os Capítulos 1–4.',
  },
  {
    key: 'c3-33',
    n: 33,
    chapter: 3,
    phase: 'c3-p2',
    title: 'The Cartel Heist',
    tag: { label: 'final do Capítulo 3', kind: 'stop' },
    detail:
      'Assalto ao **Sinfrontera National Bank** com o Raul Bautista. Ao concluir, Jason e Lucia vão para o Y Hotel (Ocean Beach) e começa o Capítulo 4. O laptop da Vanessa e o retorno do Halifax ficam para trás.',
  },
]

const ch5Phases: RoadmapPhase[] = [
  {
    id: 'c5-p1',
    chapter: 5,
    title: 'Fase 1 — Segurança antes do final',
    sub: 'Nada no Capítulo 5 é perdível — mas não há replay de missão. Chegue preparado.',
  },
  {
    id: 'c5-p2',
    chapter: 5,
    title: 'Fase 2 — A reta final',
    sub: '10 missões emendadas até The End of the Road.',
  },
  {
    id: 'c5-p3',
    chapter: 5,
    title: 'Fase 3 — Pós-jogo',
    sub: 'O jogo volta para antes do ponto sem volta e libera tudo o que faltou.',
  },
]

const ch5Steps: RoadmapStep[] = [
  {
    key: 'c5-1',
    n: 1,
    chapter: 5,
    phase: 'c5-p1',
    title: 'US$ 2.000.000 na Family Savings',
    tag: { label: 'meta do melhor final', kind: 'stop' },
    detail:
      'Deposite até bater **US$ 2.000.000** na Family Savings. Ela não pode ser sacada depois do final; se quiser comprar as 8 garagens (US$ 160 mil), compre antes.',
  },
  {
    key: 'c5-2',
    n: 2,
    chapter: 5,
    phase: 'c5-p1',
    title: 'Perfis e relação conferidos',
    tag: { label: 'final', kind: 'gift' },
    detail:
      'Jason e Lucia em **Professional** ou **Hardened** e relação no topo (**4/4 Hot Together / Crazy in Love**). Perfis como Irredeemable são permanentes.',
  },
  {
    key: 'c5-3',
    n: 3,
    chapter: 5,
    phase: 'c5-p1',
    title: 'Estoque e dinheiro em espécie',
    tag: { label: 'preparação', kind: 'opt' },
    detail: 'Reabasteça dois rifles de longo alcance, colete, munição e cura; saque dinheiro em espécie num ATM.',
  },
  {
    key: 'c5-4',
    n: 4,
    chapter: 5,
    phase: 'c5-p1',
    title: 'Save manual antes de Protective Custody',
    tag: { label: 'slot dedicado', kind: 'save' },
    detail:
      'Crie um save manual em slot dedicado antes de reencontrar o Abe. Guarde outro slot intacto para testar os finais alternativos.',
  },
  {
    key: 'c5-5',
    n: 5,
    chapter: 5,
    phase: 'c5-p2',
    title: 'Bird in the Hand',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Primeira missão do Capítulo 5, logo depois de Sunset → Starting From Zero (fim do Cap. 4).',
  },
  {
    key: 'c5-6',
    n: 6,
    chapter: 5,
    phase: 'c5-p2',
    title: 'Taking Liberties',
    tag: { label: 'cameo do Niko Bellic', kind: 'gift' },
    detail: 'Missão de história com o cameo imperdível do **Niko Bellic** (GTA IV).',
  },
  {
    key: 'c5-7',
    n: 7,
    chapter: 5,
    phase: 'c5-p2',
    title: 'Doggie Bag',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c5-8',
    n: 8,
    chapter: 5,
    phase: 'c5-p2',
    title: 'VC Baby',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c5-9',
    n: 9,
    chapter: 5,
    phase: 'c5-p2',
    title: 'Operation Savage Glory',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Depois de sair da cobertura (penthouse), **Honest Abe** dispara automaticamente.',
  },
  {
    key: 'c5-10',
    n: 10,
    chapter: 5,
    phase: 'c5-p2',
    title: 'Honest Abe',
    tag: { label: 'abre o free roam', kind: 'main' },
    detail:
      'Reunião no escritório do Abe Gonzalez, no Downtown. Depois dela o free roam e os unlocks de endgame abrem (incluindo a chefe ’95 Grotti Cheetah, segundo os guias).',
  },
  {
    key: 'c5-11',
    n: 11,
    chapter: 5,
    phase: 'c5-p2',
    title: 'Unfinished Business',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c5-12',
    n: 12,
    chapter: 5,
    phase: 'c5-p2',
    title: 'Pay Abe’s Fee',
    tag: { label: 'taxa do Cap. 5', kind: 'stop' },
    detail: 'Reserve os ≈ **US$ 150 mil** da taxa do Abe no Capítulo 5 — não conta para os US$ 2 milhões da Family Savings.',
  },
  {
    key: 'c5-13',
    n: 13,
    chapter: 5,
    phase: 'c5-p2',
    title: 'Save manual antes de The End of the Road',
    tag: { label: 'segundo slot', kind: 'save' },
    detail: 'Crie o segundo save manual em slot separado, para testar os finais alternativos sem repetir o capítulo.',
  },
  {
    key: 'c5-14',
    n: 14,
    chapter: 5,
    phase: 'c5-p2',
    title: 'Protective Custody',
    tag: { label: 'principal', kind: 'main' },
    detail: 'Missão de história.',
  },
  {
    key: 'c5-15',
    n: 15,
    chapter: 5,
    phase: 'c5-p2',
    title: 'The End of the Road',
    tag: { label: 'final do jogo', kind: 'main' },
    detail:
      'Final. Depois dos créditos o jogo volta para antes do ponto sem volta: free roam com Jason e Lucia, os **61 cheats** (Progresso → Cheats) e o checklist de **100% (A Long Road)** são liberados.',
  },
  {
    key: 'c5-16',
    n: 16,
    chapter: 5,
    phase: 'c5-p3',
    title: 'Pós-jogo: limpeza e 100%',
    tag: { label: 'sem prazo', kind: 'opt' },
    detail:
      'Missões secundárias, cofres, coletáveis e strands continuam abertos depois do final. Use o free roam para fechar conquistas e o checklist de 100%.',
  },
]

const ch4PhaseList: RoadmapPhase[] = ch4Phases.map((p) => ({
  id: `c4-p${p.id}`,
  chapter: 4,
  title: p.title,
  sub: p.sub,
}))

const ch4StepList: RoadmapStep[] = ch4Steps.map((s) => ({
  key: String(s.n),
  n: s.n,
  chapter: 4,
  phase: `c4-p${s.phase}`,
  title: s.title,
  tag: s.tag,
  detail: s.detail,
}))

export const roadmapPhases: RoadmapPhase[] = [
  ...ch1Phases,
  ...ch2Phases,
  ...ch3Phases,
  ...ch4PhaseList,
  ...ch5Phases,
]

export const roadmapSteps: RoadmapStep[] = [
  ...ch1Steps,
  ...ch2Steps,
  ...ch3Steps,
  ...ch4StepList,
  ...ch5Steps,
]

export const totalRoadmapSteps = roadmapSteps.length

export function stepsOfChapter(chapter: number): RoadmapStep[] {
  return roadmapSteps.filter((s) => s.chapter === chapter)
}

export function phasesOfChapter(chapter: number): RoadmapPhase[] {
  return roadmapPhases.filter((p) => p.chapter === chapter)
}

export function firstOpenRoadmapStep(done: Record<string, boolean>): RoadmapStep | null {
  for (const s of roadmapSteps) if (!done[s.key]) return s
  return null
}

export function countRoadmapSteps(
  list: RoadmapStep[],
  done: Record<string, boolean>,
): { done: number; total: number; pct: number } {
  let c = 0
  for (const s of list) if (done[s.key]) c++
  return { done: c, total: list.length, pct: list.length > 0 ? Math.round((c / list.length) * 100) : 0 }
}
