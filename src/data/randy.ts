/**
 * Carros do Randy (Wish List + chamadas especiais) com localização no mapa e dicas de roubo.
 *
 * Fontes: gta.guide (Randy's wish list: all car locations), Polygon, Guias GTA 6, Lootmapped,
 * Complete GTA 6 (que cita Push Square, VGC, PC Gamer, PowerPyx), GameRant e o checklist do
 * Capítulo 4 já usado no Leonida HQ. Coordenadas: marcadores "Randy's request" do
 * maps.gta.guide (GTABase) para 19 carros; para os demais, coordenadas de lugares do gtadb
 * ou pontos aproximados (marcados com `approx: true`).
 */

export type RandyKind = 'first' | 'wishlist' | 'job'

export interface RandyCar {
  /** id do perfil (prefixo randy-). */
  id: string
  /** Número na lista (ordem de exibição). */
  n: number
  name: string
  official: string
  kind: RandyKind
  /** Etiqueta curta exibida no cartão. */
  tag: string
  reward: string
  /** Onde encontrar (aceita **negrito**). */
  where: string
  /** Pistas alternativas / observações. */
  alt?: string
  /** Coordenadas do jogo (X leste, Y norte) para o pino no mapa. */
  x: number
  y: number
  /** true quando o pino é uma região aproximada, não um ponto exato. */
  approx?: boolean
  /** Foto local (opcional). */
  image?: string
  /** Dicas de como roubar/entregar, em ordem. */
  tips: string[]
}

export const randyKindLabel: Record<RandyKind, string> = {
  first: '1º carro · Cap. 3',
  wishlist: 'Wish List',
  job: 'Chamada especial',
}

export const RANDY_CARS: RandyCar[] = [
  {
    id: 'randy-zorrusso',
    n: 1,
    name: 'Granforma Zorrusso',
    official: 'Granforma Zorrusso',
    kind: 'first',
    tag: '1º carro · Cap. 3',
    reward: 'US$ 21.250 + até US$ 10.000 se entregar sem danos',
    where:
      'Garagem dos **Hathaway Apartments**, em **Ocean Beach** (térreo, lado leste). É o carro da missão **Clonin’ Keys, Makin’ GS** (Steal the Zorrusso for Randy) — o marcador leva você até ele.',
    alt: 'A partir desta entrega, a **Wish List** aparece em Mapa → Robberies → Randy’s Wish List.',
    x: 2024.7,
    y: 116,
    image: 'carros-catalogo/zorrusso.webp',
    tips: [
      'A missão já instala o **Key Cloner** no celular: aproxime-se, escolha **Clone Key**, gire o analógico direito até a barra ficar rosa e segure para abrir.',
      'Dirija com calma até a **Leonida Auto World** e entre pela garagem dos fundos. Sem arranhões, o bônus pode chegar a US$ 10 mil.',
      'Depois de entregar, ligue para o Randy pelo celular: ele dá pistas dos próximos carros e marca algumas áreas no mapa.',
    ],
  },
  {
    id: 'randy-vitello',
    n: 2,
    name: 'Pegassi Vitello',
    official: 'Pegassi Vitello',
    kind: 'wishlist',
    tag: 'Wish List',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Garagem de uma villa em **Flamingo Parkway, Waning Sands** (nordeste do mapa): pule o portão da frente e abra a primeira garagem à direita. Também aparece em garagens de mansões na **Starfish Island** e nas áreas ricas de **Capri**.',
    x: 656.8,
    y: 3772.2,
    image: 'carros-randy/vitello.webp',
    tips: [
      'Pule o portão e vá direto à garagem certa: são várias portas, a do Vitello é a primeira à direita.',
      'Escaneie com o **WAiNK** antes de entrar e use o **Key Cloner** — só o Vitello conta.',
      'É muito rápido e fácil de bater: acelere com calma na saída e mantenha o carro em movimento (o rastreador avançado enche se você parar ou andar devagar).',
      'A viagem até Balsero é longa: repare os amassados no posto ao lado da Leonida Auto World antes de entregar.',
    ],
  },
  {
    id: 'randy-infernus',
    n: 3,
    name: "Pegassi '96 Infernus",
    official: "Pegassi '96 Infernus",
    kind: 'wishlist',
    tag: 'Wish List · pista fixa',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      '**Estacionamento da delegacia de Crosstown, nível 7**. Use o elevador amarelo na lateral sul do prédio e suba pelas escadas à esquerda; o Infernus fica de frente para você.',
    x: -856.2,
    y: 780.3,
    image: 'carros-randy/infernus.webp',
    tips: [
      'Entre sem ser visto pela polícia: nada de tiros, alarmes ou atropelamentos dentro da delegacia.',
      'Use o **Key Cloner** e saia dirigindo com calma. Dá para descer pela rampa ou usar o pulo de rampa no telhado.',
      'Não compre briga na saída — você está cercado de policiais.',
      'Rastreador avançado: mantenha o carro em movimento até a garagem do Randy.',
    ],
  },
  {
    id: 'randy-windsor-drop',
    n: 4,
    name: 'Buckingham Windsor Drop',
    official: 'Buckingham Windsor Drop',
    kind: 'wishlist',
    tag: 'Wish List · showroom',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Showroom da **Status Auto Imports**, em **Bayside** (entre La Perle e Bayside, a oeste da Dynamix Fitness) — canto nordeste do salão; às vezes tem dois de uma vez. Também surge nas áreas ricas de **Capri**.',
    x: -541,
    y: 1461,
    image: 'carros-randy/windsor-drop.webp',
    tips: [
      'Entre no showroom e siga: direita, depois esquerda, até o carro no fundo.',
      'Não é garantido que esteja lá: **salve e recarregue** perto do local para renovar os carros.',
      'Use o Key Cloner e saia pela porta. Se o caminho travar, as paredes de vidro do showroom podem ser quebradas (dirija através delas) — mas cuidado com o dano.',
    ],
  },
  {
    id: 'randy-toros',
    n: 5,
    name: 'Pegassi Toros',
    official: 'Pegassi Toros',
    kind: 'wishlist',
    tag: 'Wish List · pista fixa',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Em frente às **Pegassi Residences**, na **Bayside Drive (Tequesta Retreat)** — pino no mapa nas torres residenciais. Também é visto nas ruas e casas ricas de **Capri**.',
    x: -5,
    y: -959,
    approx: true,
    image: 'carros-catalogo/toros.webp',
    tips: [
      'O SUV costuma ficar estacionado na entrada das torres; pode haver segurança por perto — entre discreto e use o Key Cloner.',
      'Se não estiver lá, salve e recarregue ou procure nas áreas ricas de Capri.',
      'Rastreador avançado: mantenha velocidade e siga para o norte até a Leonida Auto World.',
    ],
  },
  {
    id: 'randy-tempesta',
    n: 6,
    name: 'Pegassi Tempesta',
    official: 'Pegassi Tempesta',
    kind: 'wishlist',
    tag: 'Wish List · 2 pistas',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Duas pistas conhecidas: (1) **resort a oeste do Lake Tallaloko, em East Lummox County** (norte) — entre pelo vão no muro onde o rio passa e pegue o segundo chalé à direita, em frente à quadra de tênis; (2) **NE 3rd St / Miramar Dr, em Crosstown**, atrás de um guincho, durante o dia.',
    alt: 'Também já foi visto fora dos hotéis da Eden Grove Marina.',
    x: -1968.8,
    y: 7041.2,
    image: 'carros-randy/tempesta.webp',
    tips: [
      'Se o objetivo é só marcar a lista, prefira a pista de **Crosstown** (muito mais perto do Randy) — a de Lake Tallaloko fica a ~6 km de distância.',
      'No resort, entre pelo vão do rio e procure o segundo chalé à direita, perto da quadra de tênis.',
      'Rastreador avançado: não pare no caminho. Repare o carro antes de entregar.',
    ],
  },
  {
    id: 'randy-paragon',
    n: 7,
    name: 'Ascot Paragon',
    official: 'Ascot Paragon',
    kind: 'wishlist',
    tag: 'Wish List · pista fixa',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Mansão em **Chateau Cellerica, ao norte de Belville** — garagem da casa grande (pino no mapa). Também aparece em **Shore Dr, Ocean Beach**, perto do bar The Banana Hole, e nas áreas ricas de **Capri**.',
    x: -1623.6,
    y: 3502.4,
    image: 'carros-randy/paragon.webp',
    tips: [
      'É um ponto de invasão: pule o muro e abra a garagem; o Key Cloner faz o resto.',
      'Confira com o WAiNK antes de dirigir — qualquer Paragon do modelo serve, não precisa ser o do ponto marcado.',
      'Rastreador avançado liga a polícia se você demorar: siga direto para a Leonida Auto World.',
    ],
  },
  {
    id: 'randy-jugular',
    n: 8,
    name: 'Ocelot Jugular',
    official: 'Ocelot Jugular',
    kind: 'wishlist',
    tag: 'Wish List · sem ponto fixo',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Sem ponto fixo garantido: aparece na **garagem da Chastity Avenue, ao norte do Druthers State Bank** (pino no mapa, região de Belville) e **fora da loja BITE, perto da Easy Electronics, ao norte de Ocean Beach**.',
    x: -1400,
    y: 3049,
    image: 'carros-catalogo/jugular.webp',
    tips: [
      'Como não é garantido, ligue para o Randy e peça uma pista; se não achar, salve e recarregue.',
      'Procure também nas ruas e estacionamentos das áreas ricas (Belville e Capri).',
      'Escaneie com o WAiNK: se aparecer como procurado pelo Randy, use o Key Cloner e leve à garagem.',
    ],
  },
  {
    id: 'randy-jubilee',
    n: 9,
    name: 'Buckingham Jubilee',
    official: 'Buckingham Jubilee',
    kind: 'wishlist',
    tag: 'Wish List · showroom',
    reward: 'US$ 17.215 + US$ 5.000 se entregar impecável',
    where:
      'Showroom da **Status Auto Imports, em Bayside** — atrás do balcão da recepção. Também é visto nas áreas ricas de **Capri**, na **Starfish Island** e na Shore Drive (Ocean Beach).',
    x: -565,
    y: 1464,
    image: 'carros-randy/jubilee.webp',
    tips: [
      'Faça a mesma visita do Windsor Drop: o Jubilee fica atrás da recepção.',
      'Se não estiver no showroom, salve e recarregue perto dali ou procure em Capri / Starfish Island.',
      'Use o Key Cloner e mantenha o carro sem arranhões: o bônus de pintura perfeita vale US$ 5 mil.',
    ],
  },
  {
    id: 'randy-itali-rsx',
    n: 10,
    name: 'Grotti Itali RSX',
    official: 'Grotti Itali RSX',
    kind: 'wishlist',
    tag: 'Wish List · 2 pistas',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      '**Estacionamento do valet em frente ao NINE1NINE**, no Downtown Vice City (pino no mapa). Alternativa: garagem de uma casa na **north Vespucci Island** — pule o portão de madeira e entre pela porta à esquerda.',
    x: -642,
    y: 470,
    image: 'carros-randy/itali-rsx.webp',
    tips: [
      'Confira o valet em frente ao NINE1NINE primeiro; se não estiver, salve e recarregue ali mesmo.',
      'Na alternativa de Vespucci Island, pule o portão de madeira e use a porta à esquerda da garagem.',
      'Key Cloner + rastreador: saia andando normal e não pare no caminho.',
    ],
  },
  {
    id: 'randy-growler',
    n: 11,
    name: 'Pfister Growler',
    official: 'Pfister Growler',
    kind: 'wishlist',
    tag: 'Wish List · spawn aleatório',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Sem ponto fixo: costuma aparecer no **estacionamento de vários andares da Fig Street, em Ocean Beach** (pino aproximado na região sul), dirigindo nas ruas de **Capri** ou estacionado na Shore Drive.',
    alt: 'Pino aproximado: a região de Ocean Beach é grande — use o WAiNK para localizar o cupê.',
    x: 1800,
    y: 812,
    approx: true,
    image: 'carros/05-growler.jpg',
    tips: [
      'Procure no estacionamento de vários andares da Fig Street (Ocean Beach) ou rodando pelas ruas de Capri.',
      'Não é garantido: salve e recarregue para renovar os veículos.',
      'É um cupê esportivo comum — escaneie com o WAiNK para confirmar que é o modelo que o Randy quer.',
    ],
  },
  {
    id: 'randy-hellfire',
    n: 12,
    name: 'Bravado Gauntlet Hellfire',
    official: 'Bravado Gauntlet Hellfire',
    kind: 'wishlist',
    tag: 'Wish List · pista fixa',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      '**Nova Auto Junkyard (pátio da M7), em Hamlet**, atrás do salão Sara’s Unisex Salon — perto de um contêiner azul. Pino marcado no mapa.',
    x: -2498.6,
    y: -3423.9,
    image: 'carros-catalogo/gauntlet-hellfire.webp',
    tips: [
      'É território da M7: vá armado e preparado para tiroteio. Pule o muro leste e suba no telhado do galpão a sudeste para localizar o Hellfire vermelho.',
      'Quebre o vidro (ou use o Key Cloner, se funcionar) e saia rápido — os inimigos vão atirar.',
      'Rastreador avançado: acelere e mantenha o carro em movimento até a Leonida Auto World.',
    ],
  },
  {
    id: 'randy-furia',
    n: 13,
    name: 'Piccia Furia',
    official: 'Piccia Furia',
    kind: 'wishlist',
    tag: 'Wish List · pista fixa',
    reward: '≈ US$ 20.000 (valor varia com o dano)',
    where:
      'Garagem destacada de uma mansão de **Palladia Lane, em Peacock Estates** (sul de Vice City) — a garagem à esquerda, entrando pelo muro esquerdo. Também aparece na **Starfish Island** e nas áreas ricas de **Capri**.',
    x: -1095.2,
    y: -2781,
    image: 'carros-randy/furia.webp',
    tips: [
      'Entre pelo muro esquerdo para evitar os seguranças; a Furia fica na garagem à esquerda.',
      'Não confunda com a sua **Furia Dragon Gate** (do valet do Y Hotel): a Wish List é de outra Furia.',
      'Aceleração altíssima: cuidado para não bater na saída — o dano reduz bastante o pagamento.',
      'Key Cloner + rastreador: siga direto para a garagem do Randy.',
    ],
  },
  {
    id: 'randy-dubsta',
    n: 14,
    name: 'Benefactor Dubsta',
    official: 'Benefactor Dubsta',
    kind: 'wishlist',
    tag: 'Wish List · spawn aleatório',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Pino marcado no mapa em **Ocean Beach, na região sul da praia** (perto da Adelphila Jewelry). Também é visto nas áreas ricas de **Capri** e no estacionamento em frente ao NINE1NINE, no Downtown.',
    x: 1846,
    y: -390,
    image: 'carros-catalogo/dubsta.webp',
    tips: [
      'Leve um Dubsta comum — não o Gilded Dubsta: qualquer exemplar do modelo serve para a lista.',
      'Salve e recarregue se não encontrar; o spawn não é garantido.',
      'Rastreador: mantenha velocidade. Use o Key Cloner para abrir sem barulho.',
    ],
  },
  {
    id: 'randy-banshee',
    n: 15,
    name: 'Bravado Banshee',
    official: 'Bravado Banshee',
    kind: 'wishlist',
    tag: 'Wish List · showroom',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Showroom da **Sunrise Premium Autos, na El Joven Blvd, Southside** (ao lado da Marlin Motors) — o Banshee azul com faixa branca. Alternativa: motel Sweetbay Inn, na East Buckley Drive, em Capri.',
    x: -1633.4,
    y: -1800.8,
    image: 'carros-catalogo/banshee.webp',
    tips: [
      'Entre pela porta da frente, sente no Banshee azul e dê partida — dá para sair dirigindo sem levar tiro.',
      '**Capital Offense (troféu):** clone a chave e saia dirigindo pela vitrine de vidro do showroom.',
      'Se não houver Banshee no showroom, salve e recarregue ou tente o motel Sweetbay Inn, em Capri.',
    ],
  },
  {
    id: 'randy-baller',
    n: 16,
    name: 'Gallivanter Baller ST-D',
    official: 'Gallivanter Baller ST-D',
    kind: 'wishlist',
    tag: 'Wish List · concessionária',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Pátio da **Baller Dealership (Gallivanter), na El Joven Blvd, Southside** — procure o SUV ST-D entre os carros. Também aparece nas ruas perto da Prestige Fire Arms, ao norte de Vice Beach, e nas áreas ricas de Capri.',
    x: -1582.5,
    y: -2328.5,
    image: 'carros-randy/baller-st-d.webp',
    tips: [
      'Só o **ST-D** conta: escaneie com o WAiNK antes de levar.',
      'Não é garantido no pátio: salve e recarregue perto da concessionária se não estiver lá.',
      'Key Cloner + rastreador: mantenha o SUV em movimento até Balsero.',
    ],
  },
  {
    id: 'randy-neon',
    n: 17,
    name: 'Pfister Neon',
    official: 'Pfister Neon',
    kind: 'wishlist',
    tag: 'Wish List · spawn aleatório',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Sem ponto fixo: aparece nas **ruas e casas ricas de Capri** (o melhor lugar para procurar) e nas ruas perto da praia de Vice City — mais comum à noite.',
    alt: 'Pino aproximado na região central de Capri.',
    x: -6677,
    y: 250,
    approx: true,
    image: 'carros-randy/neon.webp',
    tips: [
      'Passeie pelas duas ruas do noroeste de Capri (casa dos ricos) e escaneie com o WAiNK.',
      'Salve e recarregue para renovar os carros; à noite aparece mais.',
      'É elétrico e silencioso — ótimo para passar despercebido, mas o rastreador continua valendo.',
    ],
  },
  {
    id: 'randy-carbonizzare',
    n: 18,
    name: 'Grotti Carbonizzare',
    official: 'Grotti Carbonizzare',
    kind: 'wishlist',
    tag: 'Wish List · spawn aleatório',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where: 'Estacionamentos do **norte de Capri**; também é visto nas áreas ricas e perto da praia.',
    alt: 'Pino aproximado: norte de Capri.',
    x: -6700,
    y: 380,
    approx: true,
    image: 'carros/15-carbonizzare.jpg',
    tips: [
      'Passeie pelos estacionamentos do norte de Capri com o WAiNK aberto; salve e recarregue se não achar.',
      'Key Cloner para abrir e rastreador ligado: sem paradas até o Randy.',
    ],
  },
  {
    id: 'randy-cypher',
    n: 19,
    name: 'Übermacht Cypher',
    official: 'Übermacht Cypher',
    kind: 'wishlist',
    tag: 'Wish List · spawn aleatório',
    reward: '≈ US$ 30.000 impecável (dano reduz)',
    where:
      'Sem ponto fixo: costuma aparecer **fora do Cirque de Cuisine, em Ocean Beach**, ou na **concessionária Übermacht em Southside**.',
    alt: 'Pino aproximado na região das concessionárias da El Joven Blvd (Southside).',
    x: -1680,
    y: -2100,
    approx: true,
    image: 'carros-randy/cypher.webp',
    tips: [
      'Procure nos dois pontos (Ocean Beach e Southside) ou chame o Randy para uma pista.',
      'Salve e recarregue se não encontrar — o spawn é aleatório.',
      'Como os outros cupês esportivos: Key Cloner e siga em movimento.',
    ],
  },
  {
    id: 'randy-coquette-d10',
    n: 20,
    name: 'Invetero Coquette D10',
    official: 'Invetero Coquette D10',
    kind: 'job',
    tag: 'Chamada especial',
    reward: 'US$ 8.500 + bônus de condição',
    where:
      'Pátio da **Chatfield Storage & Logistics, nas docas oeste de Waxman Island** — dá para ver o carro pelo portão, mas há seguranças. Pino marcado no mapa.',
    alt: 'O Randy liga oferecendo o serviço depois de você entregar vários carros da Wish List.',
    x: 110,
    y: 332.2,
    image: 'carros-catalogo/coquette-d10.webp',
    tips: [
      'Pule o muro à esquerda do portão para entrar sem ser visto; os guardas ficam no pátio.',
      'As chaves ficam em um escritório no andar de cima — ou use o Key Cloner.',
      'Rastreador avançado: saia rápido e siga para a Leonida Auto World.',
    ],
  },
  {
    id: 'randy-mamba-gt',
    n: 21,
    name: "Declasse '64 Mamba GT",
    official: "Declasse '64 Mamba GT",
    kind: 'job',
    tag: 'Chamada especial · ¡Dale Mamba!',
    reward: 'US$ 12.110 + bônus; libera o Rastreador Avançado em qualquer Pay ’n’ Spray',
    where:
      'Mansão na **parte sul de Leaf Links (Delamore Drive)** — o Mamba GT fica na entrada, à direita. A **chave não pode ser clonada**: entre na casa, passe pelo pátio com lago e pela sala de estar e pegue a chave na cômoda atrás do sofá.',
    alt: 'Aparece depois de Photo/Shoot e de cerca de 5 entregas da Wish List. Concluir libera registrar/vender carros com rastreador vermelho.',
    x: 521,
    y: 2264,
    image: 'carros-randy/mamba-gt.webp',
    tips: [
      'Vá em stealth: os seguranças atacam se você for visto — nocauteie pelas costas e sem alarme.',
      'A chave fica na sala de estar, na cômoda/bandeja atrás do sofá; o carro está na entrada, à direita.',
      'Depois de entregar, o Randy liga promovendo você: o **Pay ’n’ Spray** passa a remover rastreadores avançados e a registrar esses carros.',
      'A partir daí você pode guardar supercarros roubados na sua garagem em vez de entregar.',
    ],
  },
  {
    id: 'randy-thrax',
    n: 22,
    name: 'Truffade Thrax',
    official: 'Truffade Thrax',
    kind: 'job',
    tag: 'Chamada especial · Mansion Thrax',
    reward: 'US$ 31.510',
    where:
      '**Dalton Island Club, em Dalton Island** — pegue a balsa na ilha de Waxman. No clube, entre pelo portão principal, vire à direita e passe pelo portão **Spa Splendido**; o Thrax claro fica à esquerda, no estacionamento atrás do clube, com seguranças.',
    alt: 'Só aparece depois de todos os outros carros da Wish List entregues (e de ¡Dale Mamba!, no nosso checklist). Alguns guias marcam a janela do Cap. 4 — não deixe para depois de Sunset se quiser garantir.',
    x: 1635,
    y: -1502,
    image: 'carros-randy/thrax.webp',
    tips: [
      'Só aparece depois de **todos os outros carros** da lista: o Randy liga oferecendo o serviço.',
      'Dá para nocautear um guarda em stealth para ganhar tempo, mas a fuga sempre alerta a polícia.',
      'O Thrax não tem rastreador, mas há polícia esperando no desembarque: corra para a balsa — com o carro a bordo você está seguro.',
      'Ao desembarcar, perca a perseguição e siga para a garagem indicada em Vice City (não é a do Randy).',
    ],
  },
]

export const randyById: Record<string, RandyCar> = Object.fromEntries(RANDY_CARS.map((c) => [c.id, c]))

export function isRandyCarId(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(randyById, id)
}

/** Regras e dicas gerais da cadeia do Randy. */
export const randyRules: { title: string; text: string }[] = [
  {
    title: 'Quando libera',
    text: 'No **Capítulo 3**, ao concluir **Clonin’ Keys, Makin’ GS** (Steal the Zorrusso for Randy). O Randy é apresentado em Car Service; a lista fica em **Mapa → Robberies → Randy’s Wish List**.',
  },
  {
    title: 'Ferramentas: Key Cloner + WAiNK',
    text: 'O **Key Cloner** vem na mesma missão: aproxime-se do carro, escolha **Clone Key**, gire o analógico direito até a barra ficar rosa e segure. O **WAiNK** (D-pad ↑ + R1/RB) mostra se o carro é procurado pelo Randy e qual é o rastreador.',
  },
  {
    title: 'Qualquer carro do modelo vale',
    text: 'Não precisa ser o do ponto marcado: qualquer exemplar do mesmo modelo serve, inclusive um que você achar na rua. Carros no pátio do Randy não podem ser roubados — escaneie antes.',
  },
  {
    title: 'Rastreador avançado (vermelho)',
    text: 'A maioria tem rastreador avançado: se a barra encher (parado ou devagar), a polícia é alertada. Mantenha o carro em movimento, use vias principais e não pare no caminho.',
  },
  {
    title: 'Entrega e pagamento',
    text: 'Repare os amassados no posto em frente à Leonida Auto World (ou num Pay ’n’ Spray em Balsero) e entre pela **garagem dos fundos da Leonida Auto World**, em Balsero (oeste de Vice City). Carro impecável paga ≈ US$ 30 mil (alguns têm valor próprio); dano reduz. Perto da concessionária o rastreador para.',
  },
  {
    title: 'Spawns aleatórios e áreas de caça',
    text: 'Se o carro não estiver no ponto, **salve e recarregue** perto do local para renovar os veículos; ligue para o Randy para pedir pistas. Melhores áreas: **Capri** (ruas do noroeste), **Belville**, Decor District, Starfish Island, Rialto Islands e o showroom da Status Auto Imports.',
  },
]

export const randyAfter: { title: string; text: string }[] = [
  {
    title: 'Rastreador Avançado liberado (Mamba GT)',
    text: 'Entregar o Mamba GT promove você no Randy: qualquer **Pay ’n’ Spray** passa a remover rastreadores avançados e registrar supercarros roubados.',
  },
  {
    title: 'Delivery Day → Collect the Tempesta',
    text: 'Depois de fechar a lista (e Mansion Thrax + Photo/Shoot), o Randy chama para exportar dois carros pela balsa e depois entregar o **Tempesta** — prêmio final e garagem **Domestic Timbers** (1 vaga).',
  },
  {
    title: 'Troféus e 100%',
    text: 'Fechar a cadeia do Randy dá o troféu de bronze **Supply & Demand**; o **Capital Offense** sai ao sair com o Banshee pela vitrine do showroom. As entregas contam para **Vehicles Fenced (US$ 200.000)** do checklist de 100%.',
  },
  {
    title: 'A Wish List continua no pós-jogo',
    text: 'Segundo os guias, a lista não fecha com o final da história — dá para terminar depois. Ainda assim, os pagamentos ajudam a encher a **Family Savings** antes de Sunset (meta: US$ 2.000.000).',
  },
]
