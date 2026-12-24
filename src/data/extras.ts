export type SafeCodeGroupId = 'port-gellhorn' | 'vice-city' | 'story' | 'inland' | 'yasmani' | 'treasure'

export interface SafeCodeGroup {
  id: SafeCodeGroupId
  label: string
  /** Rótulo curto para chips do menu rápido. */
  short: string
  icon: string
  note?: string
}

/** Grupos da lista de cofres, portas e senhas (mesma organização da folha de senhas do GTA 6 + extras do guia). */
export const safeCodeGroups: SafeCodeGroup[] = [
  {
    id: 'port-gellhorn',
    label: 'Port Gellhorn',
    short: 'Port Gellhorn',
    icon: '⚓',
    note: 'Os três códigos Kolt (6823, 6969 e 0300) estão no mesmo mapa, no andar de cima da Brooks Boatworks.',
  },
  {
    id: 'vice-city',
    label: 'Vice City',
    short: 'Vice City',
    icon: '🌆',
    note: 'Vice City, Little Cuba, Balsero, La Perle, Ocean Beach e arredores.',
  },
  {
    id: 'story',
    label: 'História e missões',
    short: 'História',
    icon: '🎯',
    note: 'Códigos de missões e extras do guia — inclui Lab Fees, laptop da Vanessa e garagem de La Perle, que não estão na folha.',
  },
  { id: 'inland', label: 'Interior de Leonida e costa', short: 'Interior e costa', icon: '🌿' },
  {
    id: 'yasmani',
    label: 'Jobs do Yasmani',
    short: 'Yasmani',
    icon: '💼',
    note: 'Só abrem durante o job ativo do Yasmani (quando o marcador da missão de joias está na tela).',
  },
  {
    id: 'treasure',
    label: 'Enigma de Treasure Island — Posto de Pelican Valley',
    short: 'Treasure Island',
    icon: '🧩',
    note: 'Ligue a energia no disjuntor externo, faça login no computador, abra o cofre (0036 × 2) e a porta do cofre principal.',
  },
]

export interface SafeCode {
  /** Grupo de exibição (id de safeCodeGroups). */
  group: SafeCodeGroupId
  /** Etiqueta curta do card (ex.: 'Cap. 1', 'Cap. 2', 'Cofre', 'Senha', 'Pista', 'Job'). */
  badge: string
  where: string
  code: string
  note?: string
  /** Código marcado com † na folha: reportado pela comunidade; pode variar — confira a dica no jogo. */
  reported?: boolean
  /** 'clue' = sem código fixo (ler dica no jogo); 'action' = ação/interruptor, não é senha. */
  kind?: 'clue' | 'action'
  /** Outros códigos do mesmo local (ex.: porta do escritório, entrada do bunker). */
  altCodes?: { label: string; code: string }[]
}

/**
 * Códigos de cofres, keypads, portas e senhas — Capítulos 1 a 4 + folha de senhas do GTA 6
 * (45 combinações por local + enigma de Treasure Island: 53 entradas em 6 grupos).
 * Códigos com † são reportados/variáveis; zeros à esquerda importam.
 */
export const safeCodes: SafeCode[] = [
  // ---------------- Port Gellhorn ----------------
  {
    group: 'port-gellhorn',
    badge: 'Kolt',
    where: 'Brooks Boatworks — armazém principal',
    code: '6823',
    note: 'Cofre Kolt. Os três códigos Kolt estão no andar de cima da Brooks Boatworks (no mapa, na parede do prédio cinza a leste).',
  },
  {
    group: 'port-gellhorn',
    badge: 'Kolt',
    where: 'Kingpin Bowling — escritório a nordeste',
    code: '0300',
    note: 'Cofre Kolt.',
  },
  {
    group: 'port-gellhorn',
    badge: 'Kolt',
    where: 'La Cascara Motel — andar de cima · quarto do tenente',
    code: '6969',
    note: 'Cofre Kolt.',
  },
  {
    group: 'port-gellhorn',
    badge: 'Cofre',
    where: 'Deserted Home — Emerald Springs · pista no telhado da casinha externa',
    code: '23554',
    reported: true,
    note: 'Casa abandonada: a pista está no telhado do banheiro externo (outhouse).',
  },

  // ---------------- Vice City ----------------
  {
    group: 'vice-city',
    badge: 'Cofre',
    where: "Janjak's Garage — La Perle · ao lado da mesa do escritório",
    code: '4444',
    note: 'Cofre fixo de Vice City.',
  },
  {
    group: 'vice-city',
    badge: 'Cofre',
    where: 'Drip Drops Apartment — La Perle · andar de cima, do outro lado do beco',
    code: '4124',
    note: 'Cofre fixo de Vice City.',
  },
  {
    group: 'vice-city',
    badge: 'Cofre',
    where: 'Slum House — La Perle · bilhete ao lado da porta dos fundos',
    code: '9790',
    reported: true,
    note: 'A pista é um bilhete junto à porta dos fundos.',
  },
  {
    group: 'vice-city',
    badge: 'Casa',
    where: 'Casa Guardia — Little Cuba · escritório no andar de cima, no canto',
    code: '1965',
    note: 'Oportunidade de assalto em Vice City (Cap. 3).',
  },
  {
    group: 'vice-city',
    badge: 'Cap. 2',
    where: 'Saber Shipping Yard — Little Cuba · armazém na orla',
    code: '8046',
    note: 'Cofre Guardia Brothers (também citado como Guardia Docks em guias anteriores).',
  },
  {
    group: 'vice-city',
    badge: 'Cap. 2',
    where: 'Saber Shipping Facility — Balsero · escritório do armazém',
    code: '1122',
    note: 'Cofre Guardia Brothers (também citado como Guardia Docks em guias anteriores).',
  },
  {
    group: 'vice-city',
    badge: 'Cap. 3',
    where: 'Leonida Carrier Warehouse — Balsero · entre pelo alçapão do telhado',
    code: '9256',
    note: 'Segundo o guia, também rende o GRX 556 e o Kamacho.',
  },
  {
    group: 'vice-city',
    badge: 'Escritório',
    where: 'Black Eagle Office — Balsero · porta do escritório 789987',
    code: '031462',
    note: 'Código do escritório/cofre: 031462. A porta do escritório usa 789987.',
    altCodes: [{ label: 'Porta do escritório', code: '789987' }],
  },
  {
    group: 'vice-city',
    badge: 'Cofre',
    where: 'Chatfield Storage & Logistics — Waxman Island · escritório no andar de cima',
    code: '5800',
    reported: true,
  },
  {
    group: 'vice-city',
    badge: 'Cofre',
    where: 'Marbelle Hotel — Crosstown · térreo, ao lado da escada',
    code: '955214',
  },
  {
    group: 'vice-city',
    badge: 'Cofre',
    where: "Stormy's Safe — Bayside · mensagem do Tyson",
    code: '7869',
    reported: true,
    note: 'A pista está na mensagem do Tyson.',
  },
  {
    group: 'vice-city',
    badge: 'Loja',
    where: 'Ocean Beach 24/7 — quarto dos fundos · cartão do Dominic Brizzolato',
    code: '1739',
    note: 'A pista está no cartão do Dominic Brizzolato.',
  },
  {
    group: 'vice-city',
    badge: 'Cofre',
    where: 'Ocean Beach Pallet Garage — atrás dos paletes · cartão do Maleek Rivers',
    code: '02605',
    note: 'A pista está no cartão do Maleek Rivers.',
  },
  {
    group: 'vice-city',
    badge: 'Cofre',
    where: 'Decor Plaza — Vice City · código com o guarda',
    code: '9010',
    reported: true,
    note: 'O código está com o guarda.',
  },

  // ---------------- História e missões (folha + extras do guia) ----------------
  {
    group: 'story',
    badge: 'Missão',
    where: "Delights Cabaret — missão Afternoon Delight · escritório do Frankie",
    code: '2008',
  },
  {
    group: 'story',
    badge: 'Missão',
    where: 'Legendary Custom Jewelry — MalRats · Ocean Beach mall',
    code: '4207',
    reported: true,
  },
  {
    group: 'story',
    badge: 'Missão',
    where: "Sundown Private Airfield — Passing the Torch · hangar do Pete",
    code: '3718',
    note: 'Cofre na sala dos fundos (porta vermelha), antes de embarcar em Passing the Torch.',
  },
  {
    group: 'story',
    badge: 'Cap. 1',
    where: 'Acid Shop — missão Lab Fees',
    code: '0420',
    note: 'Keypad da missão Lab Fees.',
  },
  {
    group: 'story',
    badge: 'Cap. 1',
    where: "Brian's Lockup — missão Lab Fees",
    code: '7700',
    note: 'Keypad da missão Lab Fees.',
  },
  {
    group: 'story',
    badge: 'Senha',
    where: 'Laptop da Vanessa (Bayside)',
    code: 'Muffins – Queen – 15',
    note: 'Senha do laptop: Muffins – Queen – 15. Revela o código 92665 da garagem em La Perle.',
  },
  {
    group: 'story',
    badge: 'Cap. 3',
    where: "Garagem perto da Auntie's Place — La Perle",
    code: '92665',
    note: 'Growler grátis. A pista só existe antes de sair do Capítulo 3 (laptop da Vanessa).',
  },

  // ---------------- Interior de Leonida e costa ----------------
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Nova Auto Junkyard — Hamlet · escritório da “My garage office”',
    code: '7777',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Sunrise RV Park — norte de Cottonmouth Lake · armazém da doca',
    code: '6769',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Cottonmouth Lake Trailer — margem sudoeste · embaixo do micro-ondas',
    code: '44017',
    note: 'A pista está embaixo do micro-ondas.',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'The Thirsty Wolf — perto de Belville · sede do clube de motoqueiros',
    code: '1982',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Farm Fix Meth Lab — McKittrick Farm · escritório no andar de cima',
    code: '2121',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Abandoned Laundromat — noroeste de Belville · cofre na parede, entre pelo telhado',
    code: '62412',
    note: 'Entre pelo telhado; o cofre fica na parede.',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Big Day Motel — norte de Ambrosia · quarto 115',
    code: '4242',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Mount Hailes Country Club — Lake Leonida · anexo do escritório',
    code: '1818',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Watson Bay Safehouse — cozinha · pequeno, no computador',
    code: '1819',
    reported: true,
    note: 'O cofre pequeno fica na cozinha, no computador.',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Royal Bay Marina — Watson Bay · escritório do armazém no andar de cima',
    code: '0135',
    reported: true,
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Palmer Fishing Warehouse — Bobcat Key · pista no terminal do andar de baixo',
    code: '1886',
    note: 'A pista está no terminal do andar de baixo.',
  },
  {
    group: 'inland',
    badge: 'Bunker',
    where: 'Presidential Bunker — Sharktooth Island · código de entrada 010317',
    code: '2975',
    note: 'Código do interior: 2975. A entrada do bunker usa 010317.',
    altCodes: [{ label: 'Entrada do bunker', code: '010317' }],
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'BURG Facility No. 1 — debaixo d’água · a oeste da Mile Zero Air Station',
    code: '80085',
  },
  {
    group: 'inland',
    badge: 'Cofre',
    where: 'Gabriella Freighter Wreck — Leonida Bay · sala dos fundos da ponte',
    code: '0521',
  },
  {
    group: 'inland',
    badge: 'Pista',
    where: 'Belpoint Shipwreck — dentro do iate · atrás da pintura',
    code: 'LER DICA NO JOGO',
    kind: 'clue',
    note: 'Sem código fixo na folha: leia a dica no jogo (a pista está atrás da pintura, dentro do iate).',
  },

  // ---------------- Jobs do Yasmani (só no job ativo) ----------------
  {
    group: 'yasmani',
    badge: 'Job',
    where: 'Casa de Empeño — Ocean Beach · pequeno escritório nos fundos',
    code: '1680',
  },
  {
    group: 'yasmani',
    badge: 'Job',
    where: 'Richardson Jewelry & Diamonds — Downtown · sala dos fundos',
    code: '6815',
  },
  {
    group: 'yasmani',
    badge: 'Job',
    where: 'Donovan Banks & Co. — Peacock Bay · corredor traseiro',
    code: '0104',
    note: 'Cofre na sala dos fundos / corredor traseiro (job de joias do Yasmani, depois de Boobie Time). Digite com o zero à esquerda; o Snap Gun abre a porta cinza silenciosamente.',
  },
  {
    group: 'yasmani',
    badge: 'Job',
    where: 'Rococo Rich — Ocean Beach · área dos funcionários',
    code: '5853',
  },
  {
    group: 'yasmani',
    badge: 'Job',
    where: 'ICEGEM Diamonds & Watches — Downtown · job Fuego Necklace',
    code: '2532',
  },
  {
    group: 'yasmani',
    badge: 'Job',
    where: 'Blanc & Giroux — Decor District · job Crowex Watch',
    code: '1632',
  },
  {
    group: 'yasmani',
    badge: 'Job',
    where: 'Covgari — Decor District · job Crowex Watch',
    code: '0502',
  },
  {
    group: 'yasmani',
    badge: 'Job',
    where: 'Royal Jewelry — Decor District · job Crowex Watch',
    code: '7256',
  },
  {
    group: 'yasmani',
    badge: 'Job',
    where: 'Fleeca — Huevo Street · Ocean Beach · contato do Yasmani',
    code: '9283',
    reported: true,
  },

  // ---------------- Enigma de Treasure Island — Posto de Pelican Valley ----------------
  {
    group: 'treasure',
    badge: 'Ação',
    where: 'Disjuntor externo (outside breaker)',
    code: 'Ligar a energia',
    kind: 'action',
    note: 'Ligue a energia no disjuntor externo (switch on power) para liberar o posto.',
  },
  {
    group: 'treasure',
    badge: 'Senha',
    where: 'Login do computador (computer login)',
    code: 'CLEAVES',
    note: 'Senha do computador.',
  },
  {
    group: 'treasure',
    badge: 'Cofre',
    where: 'Cofre — 0036 × 2',
    code: '0072',
    note: 'A pista é 0036 × 2 = 0072.',
  },
  {
    group: 'treasure',
    badge: 'Porta',
    where: 'Porta do cofre principal (main vault door)',
    code: '0212',
  },
]

export const safeCodeSheetNote =
  'Folha de senhas enviada pelo usuário (45 combinações por local + enigma de Treasure Island) + códigos dos guias dos Capítulos 1–4. † = código reportado pela comunidade: confira a dica no jogo se o seu for diferente. Zeros à esquerda importam; códigos de lojas e cofres de banco podem variar.'

export interface MissableGroup {
  chapter: string
  title: string
  items: { name: string; deadline: string; action: string }[]
  link?: { href: string; label: string }
}

/** Prazos que fecham em cada capítulo (fontes: guias do gta6-game.org / PowerPyx e checklist do Cap. 4). */
export const missablesByChapter: MissableGroup[] = [
  {
    chapter: 'Cap. 1',
    title: 'Just Like Paradise — antes de Tourist Trap',
    items: [
      {
        name: 'Hey Arnold! (escolha do Arnold)',
        deadline: 'Escolha permanente',
        action: 'Poupe o Arnold: mantém Jason mais limpo no Perfil Criminal e rende US$ 10.000 no Capítulo 4.',
      },
      {
        name: 'Get Shirley’s Rum + Steal the Scooter',
        deadline: 'Antes de Tourist Trap',
        action: 'Errands opcionais da Shirley nas Keys — somem para sempre depois do capítulo.',
      },
      {
        name: 'Meditação da varanda da Lucia',
        deadline: 'Depois de Down to Earth, antes de Recalibration',
        action: 'Medite com a Lucia na casa do Jason; conta para 18/18 meditações.',
      },
      {
        name: 'Errands de romance (Feng Shui, compras, flores, colar, corte, roupas)',
        deadline: 'Antes de Coming Home',
        action: 'Feitos todos, a relação já começa no nível 3 (Crazy in Love).',
      },
      {
        name: 'Ashes of Glory + Lethal by Design',
        deadline: 'Antes de Tourist Trap',
        action: 'Livro (conta para os 30 legíveis) e easter egg de GTA IV na casa do Jason, em Key Lento.',
      },
    ],
  },
  {
    chapter: 'Cap. 2',
    title: 'Paradise Lost — sem perdíveis de troféu/100%',
    items: [
      {
        name: 'Cartas #1 Vicki e #2 Victor Maravilla',
        deadline: 'Antes de ir para Vice City',
        action: 'Cartas colecionáveis espalhadas pelo Starlet Motel, na Kelly County.',
      },
      {
        name: 'Cofres Kolt de Port Gellhorn',
        deadline: 'Sem prazo rígido (Port Gellhorn segue aberto no Cap. 3)',
        action: 'Garanta os códigos 6823, 6969 e 0300 para reconstruir a Family Savings depois do reset do Cap. 1.',
      },
    ],
  },
  {
    chapter: 'Cap. 3',
    title: 'T.A.D.M. — prazos que fecham com o fim do capítulo',
    items: [
      {
        name: 'Race Against Yago',
        deadline: 'Durante o Capítulo 3 (expira)',
        action: 'Corrida opcional com ampulheta; completar a cadeia libera o Elegy modificado do Yago.',
      },
      {
        name: 'Pistola 1992 do Monty',
        deadline: 'Dentro de The Missing Link',
        action: 'Pegue a Duke 1922 banhada a ouro no chão/alvo antes de concluir a missão — não há replay.',
      },
      {
        name: 'Laptop da Vanessa',
        deadline: 'Antes do Capítulo 4',
        action: 'Senha Muffins – Queen – 15 → código 92665 da garagem perto da Auntie’s Place (La Perle), com Growler grátis.',
      },
      {
        name: 'Estátua de bronze (Dubious Provenance)',
        deadline: 'Antes do fim do Capítulo 3',
        action: 'Entregue ao Benedict Halifax; se ficou com ela, ligue para ele e devolva antes de fechar o capítulo.',
      },
      {
        name: 'Here, Kitty Kitty (Charles)',
        deadline: 'Sem escolha real',
        action: 'A morte do Charles em La Perle é roteirizada — não há como salvá-lo.',
      },
    ],
  },
  {
    chapter: 'Cap. 4',
    title: 'Vice City, Baby — o capítulo com mais prazos',
    items: [
      {
        name: 'Perdíveis do Cap. 4 (Bad Driver!, Shayna, LMG-6, K17, KZ-59, Thrax, entregas do Pete…)',
        deadline: 'Depende de cada gatilho — veja a aba Perdíveis',
        action: 'Cada item tem onde fica, prazo e status clicável (pendente → feito → perdido).',
      },
    ],
    link: { href: '#/perdiveis', label: 'Abrir checklist de perdíveis' },
  },
  {
    chapter: 'Cap. 5',
    title: 'Top of the World, Ma — nada é perdível',
    items: [
      {
        name: 'Missões secundárias, cofres e coletáveis',
        deadline: 'Sem prazo',
        action: 'Depois dos créditos o jogo volta para antes do ponto sem volta; tudo continua aberto no pós-jogo.',
      },
      {
        name: 'Saves manuais antes de Protective Custody e The End of the Road',
        deadline: 'Antes de cada missão',
        action: 'O jogo não tem replay de missão: guarde dois slots intactos para testar os finais alternativos.',
      },
    ],
  },
]

export interface Unlock {
  chapter: string
  mission: string
  unlock: string
  why: string
}

export const keyUnlocks: Unlock[] = [
  {
    chapter: 'Cap. 2',
    mission: 'Moses',
    unlock: 'Slim Jim + registro sem rastreador + Scooter Bros',
    why: 'Abre porta e porta-malas sem barulho, registra carros roubados em Watkins Auto Parts e recupera veículo apreendido pelo celular.',
  },
  {
    chapter: 'Cap. 2',
    mission: 'Daily Driver',
    unlock: 'App Vice City Real Estate (8 garagens)',
    why: 'As 8 garagens custam US$ 160 mil no total e contam para o troféu Little Boxes.',
  },
  {
    chapter: 'Cap. 2',
    mission: 'Coffee Break',
    unlock: 'Troca livre entre Jason e Lucia',
    why: 'Compre um café de US$ 2 para a Lucia no Starlet Motel e segure D-pad → + R1/RB no free roam.',
  },
  {
    chapter: 'Cap. 2',
    mission: 'Veteran Hunted (Bret, opcional)',
    unlock: '15 caçadas (Fair Game) + Killtelligence SM-69',
    why: 'Strand opcional do Jason que conta para 100% e rende uma variante de rifle.',
  },
  {
    chapter: 'Cap. 3',
    mission: 'Meet the Heders',
    unlock: 'Cut-Off Tool + Pry Bar',
    why: 'Abre contêineres SCOOP amarelos e facilita assaltos.',
  },
  {
    chapter: 'Cap. 3',
    mission: 'Yasmani’s Jewelry Jobs (após Boobie Time)',
    unlock: 'Snap Gun',
    why: 'Arrombamento silencioso de fechaduras no primeiro job de joias em Little Cuba.',
  },
  {
    chapter: 'Cap. 3',
    mission: "Clonin' Keys, Makin' GS",
    unlock: 'App Car Key Cloner',
    why: 'Rouba carros keyless sem quebrar o vidro; combina com o rastreador do Randy.',
  },
  {
    chapter: 'Cap. 3',
    mission: 'Ammu-Nation (compra)',
    unlock: 'Sticky Bombs (US$ 185)',
    why: 'Vendidas nas filiais ampliadas; úteis em cofres e assaltos.',
  },
  {
    chapter: 'Cap. 4',
    mission: 'It’s a Date!',
    unlock: 'Rodada de casal no Courtyard Bar',
    why: 'Depois de Making Gainz, Jason e Lucia só ficam juntos no quarto do Y Hotel até VCIA Takedown.',
  },
  {
    chapter: 'Cap. 4',
    mission: 'The Last Mile: Passing the Torch',
    unlock: 'KZ-59 do Pete + cofre 3718',
    why: 'Pegue os dois no hangar do Sundown Private Airfield, antes de embarcar.',
  },
]

export const goldenRules: { title: string; text: string }[] = [
  {
    title: 'Não existe replay de missão (Capítulos 1–4)',
    text: 'O jogo tem 15 slots manuais + 1 autosave. Crie saves em slot separado antes de Tourist Trap (Cap. 1), Checking Out (Cap. 2), The Cartel Heist (Cap. 3), Sunset (Cap. 4), Protective Custody e The End of the Road (Cap. 5).',
  },
  {
    title: 'O que o Tourist Trap zera (fim do Cap. 1)',
    text: 'Carteira, conta corrente, esconderijo do assoalho e upgrades de veículo são zerados. Sobrevivem a Family Savings (até US$ 5.000), armas, anexos, roupas, tatuagens e o progresso de colecionáveis.',
  },
  {
    title: 'Family Savings é o dinheiro que importa',
    text: 'A conta corrente congela no início do Capítulo 5. Deposite na Family Savings antes de Sunset: o melhor final pede US$ 2.000.000 depositados, e as taxas do Abe (US$ 75 mil no Cap. 4 e ≈ US$ 150 mil no Cap. 5) não contam para essa meta.',
  },
  {
    title: 'Perfil Criminal e relação',
    text: 'Para o melhor final, Jason e Lucia precisam estar em Professional ou Hardened, e a relação no topo (4/4 Hot Together). Escolhas violentas empurram para perfis mais duros; Irredeemable é permanente.',
  },
  {
    title: 'O que esperar de cada virada',
    text: 'Cap. 2 abre o sandbox em Port Gellhorn; Cap. 3 muda a base para Vice City (Bayside Apartment 201); Cap. 4 começa no Y Hotel (Ocean Beach) e termina emendado com o Cap. 5; Cap. 5 não tem nada perdível e libera o pós-jogo depois dos créditos.',
  },
]

export const completionFacts: string[] = [
  'Os guias (PowerPyx) indicam que nenhum troféu ou item de 100% fica perdido para sempre nos Capítulos 1, 2, 3 e 5 — mas cenas, bônus e recompensas somem nos prazos da aba de perdíveis.',
  'Hábitos para começar na primeira hora: escanear carros com o WAiNK (200 no total), estudar animais com binóculos (100 espécies) e fazer as meditações (18 no total).',
  'Colecionáveis e leituras citados pelos guias: 30 livros/revistas legíveis (incluindo Ashes of Glory) e cartas colecionáveis como as do Starlet Motel (#1 Vicki e #2 Victor Maravilla).',
  'Daily Driver libera 8 garagens compráveis por US$ 160 mil no total (troféu Little Boxes) — não existe garagem de 100 carros.',
  'Depois de zerar o Capítulo 5: todos os 61 cheats (Progresso → Cheats) e o checklist de 100% “A Long Road” (Progresso → Stats) são liberados, e o jogo volta para antes do ponto sem volta.',
]

export interface PostGameFact {
  title: string
  text: string
}

/** O que abre depois dos créditos do Capítulo 5 (The End of the Road). */
export const postGameUnlocks: PostGameFact[] = [
  {
    title: '61 cheats liberados',
    text: 'Todos os 61 cheats do jogo aparecem no menu Progresso → Cheats. Os códigos ficam no próprio jogo — não há lista oficial fora dele.',
  },
  {
    title: 'Checklist de 100% “A Long Road”',
    text: 'Em Progresso → Stats a lista completa de 100% fica visível, com os contadores e colecionáveis que a aba 100% do app acompanha.',
  },
  {
    title: 'Free roam antes do ponto sem volta',
    text: 'O jogo volta para o momento anterior ao final, com Jason e Lucia jogáveis e todo o mapa aberto para fechar o que faltou.',
  },
  {
    title: 'Dois saves manuais estratégicos',
    text: 'Guarde um slot antes de Protective Custody e outro antes de The End of the Road para testar finais alternativos sem replay de missão.',
  },
]

export const postGameSummary = postGameUnlocks.map((p) => `${p.title}: ${p.text}`).join('\n')
