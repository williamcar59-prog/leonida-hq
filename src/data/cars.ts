export interface Car {
  id: string
  order: number
  name: string
  official: string
  year: number
  tags: string[]
  identify: string
  real: string
  /** Capacidade de bolsas de saque (campo Storage do veículo). 0 = não guarda bolsas. */
  capacity: number
  note: string
  image: string
  /** true quando o carro não aceita bolsas apesar de alguma fonte listar capacidade. */
  noTrunk?: boolean
  /** Slug no GTABase (somente catálogo extra). */
  slug?: string
  /** true para carros do catálogo extra adicionável na garagem. */
  catalog?: boolean
  /** Classe do veículo (somente catálogo extra). */
  cls?: string
  /** Edição especial / livery "Standout" do jogo. */
  special?: boolean
}

export const cars: Car[] = [
  {
    id: 'sentinel-1985',
    order: 1,
    name: 'Sentinel 1985',
    official: "Übermacht Sentinel '85",
    year: 1985,
    tags: ['Esportivo', 'Conversível', '2 lugares'],
    identify:
      'Conversível clássico de 2 portas com capota de lona, frente reta e traseira quadrada — o clássico alemão dos anos 80.',
    real: 'BMW Série 3 (E30) Cabriolet.',
    capacity: 2,
    note: 'Storage 2 (GTABoss; a GTABase não lista o campo neste modelo, mas é a capacidade padrão de esportivo/compacto).',
    image: 'carros/01-sentinel-1985.jpg',
  },
  {
    id: 'stanier-1955',
    order: 2,
    name: 'Stanier 1955',
    official: "Vapid Stanier '55",
    year: 1955,
    tags: ['Muscle', 'Antigo / Luxo', '2 lugares'],
    identify:
      'Sedã comprido dois tons (amarelo e branco), cromado pesado, grade larga, barbatanas traseiras e ornamento no capô. É o carro do pacote Vintage Vice City.',
    real: '1956 Ford Fairlane Club Sedan; pintura inspirada no Oldsmobile 88 de 1955.',
    capacity: 2,
    note: 'Storage 2 (GTABoss, Game8 e tracker.gg). Apesar do tamanho, só cabem 2 bolsas de saque.',
    image: 'carros/02-stanier-1955.jpg',
  },
  {
    id: 'contender',
    order: 3,
    name: 'Contender',
    official: 'Karin Contender',
    year: 2010,
    tags: ['Picape', 'Off-road', '4 lugares'],
    identify:
      'Picape grande de quatro portas com caçamba aberta — um dos maiores porta-malas da garagem. Pode receber guincho e snorkel.',
    real: 'Toyota Tundra / Devolro Diablo, com traços de Ford Raptor e F-150.',
    capacity: 6,
    note: 'Storage 6 (GTABase) — excelente para levar bolsas de saque de uma vez.',
    image: 'carros/03-contender.jpg',
  },
  {
    id: 'hustler-1932',
    order: 4,
    name: 'Hustler 1932',
    official: "Vapid Hustler '32",
    year: 1932,
    tags: ['Coupes', 'Hot rod / Vintage', '2 lugares'],
    identify:
      'Cupê hot rod bem antigo, capota baixa e arredondada, para-lamas separados, rodas raiadas e frente estreita dos anos 30.',
    real: 'Ford Coupe 1932–1933.',
    capacity: 2,
    note: 'Storage 2 (GTABase / GTABoss).',
    image: 'carros/04-hustler-1932.jpg',
  },
  {
    id: 'growler',
    order: 5,
    name: 'Growler',
    official: 'Pfister Growler',
    year: 2020,
    tags: ['Esportivo', 'Luxo', '2 lugares'],
    identify:
      'Esportivo moderno baixo e curvado, de dois lugares, com teto em arco e traseira curta — o “Porsche” da garagem.',
    real: 'Porsche 718 Cayman.',
    capacity: 2,
    note: 'Storage 2 (GTABase / GTABoss) — confirmado por testes de jogadores: cabem 2 bolsas de saque.',
    image: 'carros/05-growler.jpg',
  },
  {
    id: 'tulip-1972',
    order: 6,
    name: 'Tulip 1972',
    official: "Declasse Tulip '72",
    year: 1972,
    tags: ['Muscle', 'Sedã 4 portas', '4 lugares'],
    identify:
      'Muscle car sedã dos anos 70, comprido e quadrado, com quatro portas, capô longo e grade larga dividida.',
    real: 'Chevrolet Chevelle Malibu 1972 / Oldsmobile Cutlass Supreme.',
    capacity: 4,
    note: 'Storage 4 (GTABoss) — bom porta-malas para um muscle car.',
    image: 'carros/06-tulip-1972.jpg',
  },
  {
    id: 'dominator-buggy-1967',
    order: 7,
    name: 'Dominator Buggy 1967',
    official: "Vapid Dominator Buggy '67",
    year: 1967,
    tags: ['Off-road', 'Buggy / Muscle', '2 lugares'],
    identify:
      'Um Mustang antigo levantado na suspensão, com pneus de trator, barra de touro, faróis amarelos e quatro faróis no teto. A versão do Wyman’s World (Ultimate Edition) é azul com listras amarelas e o número 6 nas portas. Não aceita bolsas de saque.',
    real: 'Ford Mustang de 1967 (1ª geração) com suspensão levantada.',
    capacity: 0,
    noTrunk: true,
    note: 'A GTABase lista “Storage 2”, mas os jogadores relatam que o buggy não aceita bolsas de saque. Para guardar loot, use a Paradise Garage (tem stash para mercadorias) ou um carro com porta-malas.',
    image: 'carros/07-dominator-buggy-1967.jpg',
  },
  {
    id: 'furia-dragon-gate',
    order: 8,
    name: 'Furia',
    official: 'Piccia Dragon Gate Furia',
    year: 2025,
    tags: ['Super', 'Hypercarro', '2 lugares'],
    identify:
      'Hypercarro baixo com a pintura exclusiva Dragon Gate — dragões, flores e leques em vermelho/dourado sobre base escura. É a edição única que o hóspede deixou no valet do Y Hotel.',
    real: 'Pininfarina Battista.',
    capacity: 2,
    note: 'Storage 2 (GTABase) para a Piccia Furia; a Dragon Gate é a mesma base com livery única.',
    image: 'carros/08-furia-dragon-gate.webp',
  },
  {
    id: 'elegy-1990',
    order: 9,
    name: 'Elegy 1990',
    official: "Annis Elegy '90",
    year: 1990,
    tags: ['Coupes', 'Esportivo', '2 lugares'],
    identify:
      'Cupê esportivo japonês quadrado dos anos 90, com faróis retangulares, frente limpa e tração integral — o visual “Skyline R32”, sem aerofólio gigante nem livery.',
    real: 'Nissan Skyline GT-R (R32).',
    capacity: 2,
    note: 'Storage 2 (GTABase / GTABoss).',
    image: 'carros/09-elegy-1990.jpg',
  },
  {
    id: 'zombie-bobber',
    order: 10,
    name: 'Zombie Bobber',
    official: 'Western Zombie Bobber',
    year: 2007,
    tags: ['Motocicleta', 'Chopper / Bobber', '2 lugares'],
    identify:
      'A única moto da lista — chopper escura com guidão baixo, banco solo e traseira “bobber” enxuta.',
    real: 'Variante bobber da Harley-Davidson Fat Bob Custom / Iron 883.',
    capacity: 0,
    note: 'Motos não têm porta-malas: as bolsas de saque vão com você (até 2 por personagem, 4 com Jason e Lucia juntos).',
    image: 'carros/10-zombie-bobber.jpg',
  },
  {
    id: 'emerus',
    order: 11,
    name: 'Emerus',
    official: 'Progen Emerus',
    year: 2019,
    tags: ['Super', 'Hypercarro', '2 lugares'],
    identify:
      'Hypercarro extremo de dois lugares, com cabine em “vidro” envolvente, entradas de ar enormes nas portas, traseira alta e aerofólio gigante.',
    real: 'McLaren Senna.',
    capacity: 0,
    note: 'Storage 0 no GTABase: os jogadores relatam que o Emerus não tem porta-malas nem frunk. (O GTABoss lista 2, mas os testes em vídeo e o GTABase indicam 0.)',
    image: 'carros/11-emerus.jpg',
  },
  {
    id: 'penumbra-ff-1997',
    order: 12,
    name: 'Penumbra FF 1997',
    official: "Maibatsu Penumbra FF '97",
    year: 1997,
    tags: ['Coupes', 'Esportivo / JDM', '2 lugares'],
    identify:
      'Cupê japonês dos anos 90 com frente curva e arredondada, faróis alongados e traseira com aerofólio discreto — o “Eclipse” dos filmes de tuning.',
    real: 'Mitsubishi Eclipse / Eagle Talon de 2ª geração.',
    capacity: 2,
    note: 'Storage 2 (GTABase).',
    image: 'carros/12-penumbra-ff-1997.jpg',
  },
  {
    id: 'elegy-venturas-blvd',
    order: 13,
    name: 'Elegy Venturas Blvd',
    official: "Annis Venturas BLVD Elegy '90",
    year: 1990,
    tags: ['Coupes', 'Standout · Street Racer', '2 lugares'],
    identify:
      'É a versão widebody tuning do Elegy 1990 — para-lamas alargados, aerofólio traseiro enorme, rodas esportivas, livery “Venturas BLVD” e nitro. Se tem adesivos e asas, é esta; se é liso e quadrado, é o Elegy 1990 comum.',
    real: 'Nissan Skyline GT-R (R32), preparado para corridas de rua.',
    capacity: 4,
    note: 'Storage 4 no GTABase e no tracker.gg (o GTABoss lista 2; vale conferir no WAiNK do seu save).',
    image: 'carros/13-elegy-venturas-blvd.jpg',
  },
  {
    id: 'speedo',
    order: 14,
    name: 'Speedo',
    official: 'Vapid Speedo',
    year: 2015,
    tags: ['Van', 'Comercial', 'Furgão fechado'],
    identify:
      'A van comercial fechada (furgão) — corpo alto e comprido, sem janelas laterais na traseira e portas traseiras para carga. É a maior capacidade da garagem: 10 bolsas de saque.',
    real: 'Chevrolet Express / Ford E-Series (Econoline) — as fontes divergem entre os dois furgões americanos.',
    capacity: 10,
    note: 'Storage 10 (Game8, GTABase e testes de jogadores) — a maior capacidade do jogo, empatada com as outras vans de carga.',
    image: 'carros/14-speedo.jpg',
  },
  {
    id: 'carbonizzare',
    order: 15,
    name: 'Carbonizzare',
    official: 'Grotti Carbonizzare',
    year: 2010,
    tags: ['Esportivo', 'Conversível', '2 lugares'],
    identify:
      'O esportivo conversível italiano de capô longo e cabine compacta, com teto removível e traseira fluida — o “Ferrari” da garagem. Não confundir com o Growler (Porsche) nem com o Furia (hypercarro).',
    real: 'Traseira do Aston Martin V12 Zagato, Nissan GT-R, Ferrari 458 Italia e Ferrari 612 Scaglietti — com traços de Ferrari California.',
    capacity: 2,
    note: 'Storage 2 (GTABase, GTABoss e leonidaracing) — capacidade padrão de esportivo conversível.',
    image: 'carros/15-carbonizzare.jpg',
  },
  {
    id: 'kamacho',
    order: 16,
    name: 'Kamacho',
    official: 'Canis Kamacho',
    year: 2016,
    tags: ['SUV', 'Off-road 4x4', '4 lugares'],
    identify:
      'O 4x4 grandalhão de suspensão alta, pneus cravudos, caçamba aberta e visual militar/retrô (estilo Jeep conceito). Empata com o Contender como segundo maior porta-malas: 6 bolsas de saque.',
    real: 'Jeep Crew Chief 715 concept.',
    capacity: 6,
    note: 'Storage 6 (GTABase, GTABoss e gta.guide) — também é uma das escolhas grátis da missão Company Cars.',
    image: 'carros/16-kamacho.jpg',
  },
]

export const carsById = Object.fromEntries(cars.map((c) => [c.id, c])) as Record<string, Car>
