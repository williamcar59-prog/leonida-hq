import type { WeaponKey } from './huntsMeta'

export type { WeaponKey } from './huntsMeta'
export { LEGENDARY_BY_DECK, isHuntDone, isHuntId, linkedHuntIds } from './huntsMeta'

/**
 * Caças do Bret Vogel (Killtelligence Provisions) em GTA 6.
 *
 * - `TARGET_DECKS`: os 15 Target Decks da strand Veteran Hunted (Jason, Cap. 2+).
 *   São 38 animais no total e todos contam para 100%.
 * - `LEGENDARY_ANIMALS`: os 11 animais lendários/notáveis (Snapmatic): 9 com dica do
 *   Bret (3 deles são os decks 13–15) + 2 secretos sem dica (Karkinos e Gang Panther).
 *
 * As coordenadas `x/y` são aproximadas (metros do jogo, mesma escala de `places.ts`):
 * representam a zona de caça/ilha descrita pelos guias, não um pixel exato do spawn.
 * Fontes: PowerPyx, XboxPlay, GameChecklists, DamnModz, TechTudo, GTA6.house e GameRant.
 */

export const HUNT_WEAPONS: Record<
  WeaponKey,
  { key: WeaponKey; name: string; short: string; use: string; note: string }
> = {
  'SM-69': {
    key: 'SM-69',
    name: 'Killtelligence SM-69',
    short: 'SM-69',
    use: 'Cervos, javalis, ursos, panteras, jacarés, crocodilos e caimãs (animal grande).',
    note: 'Bret entrega o Killtelligence SM-69 em Veteran Hunted. A Shrewsbury SM-69 também serve para Pristine.',
  },
  'W-22': {
    key: 'W-22',
    name: 'Wortham W-22',
    short: 'W-22',
    use: 'Aves, cobras, tartarugas, iguanas, guaxinins, gambás e pequenos mamíferos.',
    note: 'Bret entrega a Wortham W-22 ao concluir o Target Deck #1 (também dá para comprar).',
  },
  Mediator: {
    key: 'Mediator',
    name: 'Hawk & Little Mediator',
    short: 'Mediator',
    use: 'Raposas, coiotes e linces (bobcats).',
    note: 'Rifle tático comprado em lojas de armas (ex.: Chuck’s Tackle & Shot). Use luneta para não espantar o bicho.',
  },
}

export const HUNT_PRISTINE_STEPS: { title: string; text: string }[] = [
  {
    title: 'Estude o animal primeiro',
    text: 'Mire com os binóculos ou a luneta e segure R1/RB sobre o bicho: o jogo mostra o nome, a variante e a arma recomendada. A tabela de cada card abaixo já traz a arma certa.',
  },
  {
    title: 'Use a arma recomendada',
    text: 'SM-69 para animais grandes, W-22 para pequenos e Mediator para raposas/coiotes/linces. A arma errada limita a carcaça a “Good” (ou pior).',
  },
  {
    title: 'Ative o Focus e mire no ponto vermelho',
    text: 'Com Focus (L3 + R3) o animal ganha destaques vermelhos — normalmente cabeça e coração. Um tiro certeiro em um ponto vital com a arma certa dá “Pristine”.',
  },
  {
    title: 'Atire de longe, sem pressa',
    text: 'Use a luneta e atire antes de chegar perto: o bicho percebe sua presença e foge. Se fugir ou ficar ferido, durma/avance o dia para ele reaparecer.',
  },
  {
    title: 'Nada de explosivos',
    text: 'Explosivos e armas pesadas arruínam a carcaça (“Ruined”). Bret não compra Ruined; Pristine paga o valor máximo e Good ainda é aceito, mas vale menos.',
  },
]

export const HUNT_DELIVERY_TIPS: string[] = [
  'Pristine vale mais; Good é aceito; Ruined é recusado por Bret. Todos os decks exigem carcaças Pristine ou Good.',
  'Animais pequenos e médios: leve a carcaça no veículo até o Hunter Drop Off na loja do Bret (Killtelligence Provisions). Ao entregar uma, todas as carcaças do veículo vão juntas.',
  'Animais grandes (ursos, javalis, jacarés, crocodilos e panteras): eles ficam no chão — tire uma foto quando aparecer o botão para o Bret buscar o animal.',
  'Leve uma picape: a caçamba transporta várias carcaças numa viagem só.',
  'O pagamento cai via BuckMe. O valor depende do estado da carcaça e do animal.',
  'Animais noturnos só aparecem depois das 19h30–20h; chuva forte faz bichos desaparecerem — durma para mudar o tempo se não achar nada.',
  'Complete os Target Decks em ordem: Bret manda o próximo por mensagem depois que você entrega o anterior. Só Jason caça.',
  'Depois do Target Deck #4 você ganha a roupa de caça camuflada (Killtelligence) — use-a para ser notado menos pelos animais.',
  'Os 15 Target Decks contam para 100% (Fair Game / checklist “Caçadas do Bret”). Os lendários extras (Karkinos, Gang Panther, Golf Gator etc.) são dinheiro extra e não são exigidos para 100%.',
]

export interface HuntAnimal {
  /** Id estável gerado do nome em inglês (`animal-whitetail-buck` etc.). */
  id: string
  /** Nome em PT-BR (exibição). */
  name: string
  /** Nome em inglês no jogo. */
  en: string
  weapon: WeaponKey
  /** Variante rara (paga bem mais). */
  rare?: boolean
  /** Valor de referência aproximado (Pristine / Good). */
  pay?: string
  /** Só aparece à noite. */
  night?: boolean
}

export interface TargetDeck {
  id: string
  n: number
  /** Título original em inglês. */
  name: string
  /** Tradução livre em PT-BR. */
  namePt: string
  region: string
  where: string
  /** Coordenada aproximada da zona de caça (metros do jogo). */
  x: number
  y: number
  reward: string
  animals: HuntAnimal[]
  tips: string[]
  night?: boolean
  /** Decks 13–15 caçam um animal lendário único (Snapmatic). */
  uniqueLegendary?: string
}

export interface LegendaryAnimal {
  id: string
  name: string
  /** Nome “Snapmatic” em inglês. */
  alias: string
  region: string
  where: string
  x: number
  y: number
  weapon: WeaponKey
  pay: string
  tips: string[]
  /** Deck que traz este animal (13, 14 ou 15). */
  deckId?: string
  /** Sem dica do Bret: caça secreta. */
  secret?: boolean
  night?: boolean
}

interface HuntAnimalSeed extends Omit<HuntAnimal, 'id'> {
  id?: string
}

interface TargetDeckSeed extends Omit<TargetDeck, 'animals'> {
  animals: HuntAnimalSeed[]
}

function animalSlug(en: string): string {
  return en
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const DECK_SEEDS: TargetDeckSeed[] = [
  {
    id: 'deck-1',
    n: 1,
    name: 'Adrenal Glands and Venison',
    namePt: 'Glândulas Adrenais e Carne de Veado',
    region: 'Mount Kalaga National Park · Kalaga River · Abandoned Concrete Plant',
    where:
      'Parque Nacional Mount Kalaga, Rio Kalaga e a Concrete Plant abandonada (zona marcada no mapa; alguns guias também citam Gellhorn). Os dois cervos ficam em mata e perto da água.',
    x: -3350,
    y: 7050,
    reward: '≈ US$ 885 + Wartham W-22',
    animals: [
      { name: 'Cariacu Macho', en: 'Whitetail Buck', weapon: 'SM-69', pay: 'US$ 380–505 P / US$ 220–290 G' },
      { name: 'Cariacu Fêmea', en: 'Whitetail Doe', weapon: 'SM-69', pay: 'US$ 380–505 P / US$ 220–290 G' },
    ],
    tips: [
      'Use o Killtelligence SM-69 que Bret deu em Veteran Hunted (qualquer SM-69 serve).',
      'Precisa dos dois: um macho e uma fêmea. O macho espanta fácil — atire de longe com luneta e Focus na cabeça/coração.',
      'Com uma picape (ou o Tulip do Jason) dá para levar as duas carcaças de uma vez e entregar tudo no Hunter Drop Off.',
    ],
  },
  {
    id: 'deck-2',
    n: 2,
    name: 'Hog Endocrine Glands',
    namePt: 'Glândulas Endócrinas de Javali',
    region: 'Adler Creek · Bonanza · Mount Kalaga National Park',
    where:
      'Adler Creek, Bonanza e Parque Nacional Mount Kalaga (norte de Lummox County). Gambá e javali aparecem mais à noite, em mata e capim.',
    x: -3600,
    y: 8000,
    reward: '≈ US$ 2.350',
    night: true,
    animals: [
      { name: 'Peru Branco Selvagem de Leonida', en: 'Leonida Wild White Tom', weapon: 'W-22', rare: true, pay: 'US$ 1.600 P / US$ 910 G' },
      { name: 'Gambá Malhado Oriental', en: 'Eastern Spotted Skunk', weapon: 'W-22', night: true, pay: 'US$ 290 P / US$ 165 G' },
      { name: 'Javali', en: 'Wild Boar', weapon: 'SM-69', night: true, pay: 'US$ 480 P / US$ 275 G' },
    ],
    tips: [
      'A Wortham W-22 já vem do Deck #1: use nela no peru branco e no gambá; o javali pede SM-69.',
      'Gambá e javali gostam do escuro — faça à noite (ou durma até anoitecer). O peru branco é raro: procure entre os perus comuns.',
      'Javali é grande e não dá para carregar: quando cair, tire foto para o Bret buscar.',
      'Se o javali não contar na coleta, salve e recarregue que o Bret busca na próxima tentativa.',
    ],
  },
  {
    id: 'deck-3',
    n: 3,
    name: 'Cane Toad Venom Glands',
    namePt: 'Glândulas Venenosas de Sapo-Cururu',
    region: 'West/East Buckskin Swamp · Pelican Valley',
    where:
      'Pântanos de Buckskin (oeste e leste) e Pelican Valley — sapo e nutria no chão, o varano pode estar nadando. Cuidado com jacarés.',
    x: -4050,
    y: 1350,
    reward: '≈ US$ 920',
    animals: [
      { name: 'Sapo-Cururu', en: 'Cane Toad', weapon: 'W-22', pay: 'US$ 220 P / US$ 160 G' },
      { name: 'Nutria', en: 'Nutria', weapon: 'W-22', pay: 'US$ 320 P / US$ 180 G' },
      { name: 'Varano do Nilo', en: 'Nile Monitor', weapon: 'W-22', pay: 'US$ 440 P / US$ 255 G' },
    ],
    tips: [
      'W-22 para os três; espere o bicho parar e mire no ponto vermelho do Focus para Pristine.',
      'O varano pode aparecer nadando — atire quando ele encostar ou sair da água.',
      'É área de jacarés: leve uma pistola de reserva e não entre na água atrás da carcaça.',
    ],
  },
  {
    id: 'deck-4',
    n: 4,
    name: 'Rattlesnake Venom and an Armadillo Shell',
    namePt: 'Peçonha de Cascavel e Casco de Tatu',
    region: 'Gellhorn · sul do Kelly County · Frogswater',
    where:
      'Zonas de caça de Gellhorn e do sul do Kelly County (Frogswater), em capim alto e mata. A raposa dourada costuma aparecer no campo aberto.',
    x: -5600,
    y: 3600,
    reward: '≈ US$ 3.100 + roupa de caça camuflada Killtelligence',
    animals: [
      { name: 'Raposa Dourada', en: 'Golden Fox', weapon: 'W-22', rare: true, pay: 'US$ 2.300 P / US$ 1.350 G' },
      { name: 'Cascavel-Diamante Oriental', en: 'Eastern Diamondback Rattlesnake', weapon: 'W-22', pay: 'US$ 290 P / US$ 165 G' },
      { name: 'Tatu de Nove Bandas', en: 'Nine-Banded Armadillo', weapon: 'W-22', pay: 'US$ 255 P / US$ 145 G' },
    ],
    tips: [
      'W-22 nos três. A raposa dourada é a mais difícil: só aparece uma por área e costuma andar no campo; se não achar, alterne as zonas ou durma.',
      'Cascavel e tatu ficam na mata/capim alto; ande devagar e use Focus para ver o destaque vermelho antes de atirar.',
      'Ao entregar este deck você ganha a roupa camuflada Killtelligence — use-a nas caças seguintes para ser notado menos.',
    ],
  },
  {
    id: 'deck-5',
    n: 5,
    name: 'Black Fur and Predator Glands',
    namePt: 'Pelo Negro e Glândulas de Predador',
    region: 'Pelican Valley · centro de Kelly County',
    where:
      'Matas fechadas de Pelican Valley (e centro de Kelly County): coiote e raposa negros nos campos, a pantera negra na parte mais densa da mata.',
    x: -3600,
    y: -3300,
    reward: '≈ US$ 7.250',
    animals: [
      { name: 'Coiote Negro do Norte', en: 'Northern Black Coyote', weapon: 'Mediator', rare: true, pay: 'US$ 2.500 P / US$ 1.450 G' },
      { name: 'Raposa Negra', en: 'Black Fox', weapon: 'Mediator', rare: true, pay: 'US$ 1.850 P / US$ 1.050 G' },
      { name: 'Pantera Negra de Leonida', en: 'Leonida Black Panther', weapon: 'SM-69', rare: true, pay: 'US$ 3.400 P / US$ 1.950 G' },
    ],
    tips: [
      'Mediator para coiote e raposa (a W-22 só consegue Pristine com tiro perfeito); pantera é SM-69.',
      'A pantera fica na mata mais fechada e ataca se você chegar perto: achou o ponto vermelho no Focus, atire de longe.',
      'Coiote e raposa negros são variantes: observe o bicho no Focus primeiro para não gastar tiro em um normal.',
    ],
  },
  {
    id: 'deck-6',
    n: 6,
    name: 'Crocodile Meat and Cottonmouth Glands',
    namePt: 'Carne de Crocodilo e Glândulas de Cobra-d’Água',
    region: 'Cottonmouth Lake · Grassrivers · Abismo Key',
    where:
      'Zonas em volta do Lago Cottonmouth, Abismo Key e pântanos de Grassrivers — o coelho fica em arbustos/mata perto da água.',
    x: -3000,
    y: -4800,
    reward: '≈ US$ 1.100',
    animals: [
      { name: 'Crocodilo Americano', en: 'American Crocodile', weapon: 'SM-69', pay: 'US$ 440–775 P / US$ 255–440 G' },
      { name: 'Cobra-d’Água de Leonida', en: 'Leonida Cottonmouth', weapon: 'W-22', pay: 'US$ 320 P / US$ 180 G' },
      { name: 'Coelho-do-Pântano', en: 'Marsh Rabbit', weapon: 'W-22', pay: 'US$ 255 P / US$ 145 G' },
    ],
    tips: [
      'Crocodilo no SM-69 à distância e foto para o Bret buscar; cobra e coelho na W-22.',
      'O coelho-do-pântano é o mais chato: siga a trilha de cheiro, fique atento aos arbustos perto da água e use Focus para achá-lo.',
      'Cuidado com crocodilos escondidos na vegetação quando for buscar a carcaça pequena.',
    ],
  },
  {
    id: 'deck-7',
    n: 7,
    name: 'White Fur and Feathers',
    namePt: 'Pelo Branco e Penas',
    region: 'Norte do Kelly County · Kelly River · oeste do Lake Leonida',
    where:
      'Norte do Kelly County, ao longo do Kelly River e das águas a oeste do Lake Leonida. O guaxinim albino só sai à noite (depois das 19h30–20h).',
    x: -3000,
    y: 4500,
    reward: '≈ US$ 3.755',
    night: true,
    animals: [
      { name: 'Guaxinim Albino do Norte', en: 'Northern Albino Raccoon', weapon: 'W-22', rare: true, night: true, pay: 'US$ 1.600 P / US$ 910 G' },
      { name: 'Ganso-do-Canadá', en: 'Canada Goose', weapon: 'W-22', pay: 'US$ 355 P / US$ 200 G' },
      { name: 'Lontra-Branca Norte-Americana', en: 'North American White River Otter', weapon: 'W-22', rare: true, pay: 'US$ 1.800 P / US$ 1.050 G' },
    ],
    tips: [
      'Tudo na W-22. O guaxinim albino é noturno e fica em mata fechada; durma até anoitecer para fazer os três no escuro.',
      'Ganso e lontra ficam na água: atire de longe antes que o ganso levante voo e depois pegue a carcaça rapidamente.',
      'O guaxinim albino é muito parecido com o normal — use a trilha de cheiro e compare com um guaxinim comum estudado.',
    ],
  },
  {
    id: 'deck-8',
    n: 8,
    name: 'Boar Meat and Bear Meat',
    namePt: 'Carne de Javali e de Urso',
    region: 'Sudoeste de Lummox County · noroeste de Mount Kalaga',
    where:
      'Sudoeste do condado de Lummox / noroeste do Parque Mount Kalaga, geralmente à noite. O urso ruge na floresta e o javali malhado anda em grupo.',
    x: -4500,
    y: 6200,
    reward: '≈ US$ 3.500',
    night: true,
    animals: [
      { name: 'Gambá da Gloriana', en: 'Gloriana Opossum', weapon: 'W-22', night: true, pay: 'US$ 280 P / US$ 160 G' },
      { name: 'Javali Malhado', en: 'Spotted Wild Boar', weapon: 'SM-69', rare: true, pay: 'US$ 2.500 P / US$ 1.450 G' },
      { name: 'Urso-Negro Americano', en: 'American Black Bear', weapon: 'SM-69', pay: 'US$ 840 P / US$ 480 G' },
    ],
    tips: [
      'Gambá na W-22 e é noturno; javali e urso no SM-69 — faça tudo à noite para economizar viagens.',
      'Ouvindo o rugido do urso, ative o Focus e atire de longe: ele ataca se você chegar perto. Foto para o Bret buscar.',
      'Javali malhado anda junto dos javalis comuns — confira cada um do grupo pelo Focus antes de atirar.',
    ],
  },
  {
    id: 'deck-9',
    n: 9,
    name: 'Turtle Shells and Iguana Genes',
    namePt: 'Casco de Tartaruga e Genes de Iguana',
    region: 'Bobcat Key · Tola Bay · Bobcat Creek (Leonida Keys)',
    where:
      'Bobcat Key, em volta da Tola Bay e do Bobcat Creek. Tartaruga e iguana azul ficam perto da água; o lince negro na mata.',
    x: -6484,
    y: -1528,
    reward: '≈ US$ 5.100 + rifle Shrewsbury SMS-01 + camiseta Killtelligence Provisions',
    animals: [
      { name: 'Tartaruga de Caixa da Costa do Golfo', en: 'Gulf Coast Box Turtle', weapon: 'W-22', rare: true, pay: 'US$ 1.850 P / US$ 1.050 G' },
      { name: 'Iguana Azul Axântica', en: 'Blue Axanthic Iguana', weapon: 'W-22', rare: true, pay: 'US$ 1.200 P / US$ 665 G' },
      { name: 'Lince-Negro de Leonida', en: 'Leonida Black Bobcat', weapon: 'Mediator', rare: true, pay: 'US$ 2.050 P / US$ 1.150 G' },
    ],
    tips: [
      'Tartaruga e iguana azul na W-22, perto da água; o lince negro pede Mediator e fica na mata.',
      'Só existe cerca de um lince por área de mata: se achar um lince normal, troque de área e volte depois.',
      'A iguana azul costuma aparecer perto das iguanas verdes; a tartaruga é comum na região, mas confira se é a “Gulf Coast”.',
    ],
  },
  {
    id: 'deck-10',
    n: 10,
    name: 'Musk Glands and Gator Skin',
    namePt: 'Glândulas de Almíscar e Couro de Jacaré',
    region: 'Lake Leonida · Buckskin Swamp · Kelly River',
    where:
      'Margens do Lake Leonida, Buckskin Swamp e Kelly River (zonas úmidas; o guia também cita Port Gellhorn). O jacaré albino fica flutuando na água.',
    x: -2410.8,
    y: 4236.1,
    reward: '≈ US$ 5.600',
    animals: [
      { name: 'Rato-Almiscareiro de Cauda Redonda', en: 'Round-Tailed Muskrat', weapon: 'W-22', pay: 'US$ 320 P / US$ 180 G' },
      { name: 'Jacaré-Americano Albino', en: 'Albino American Alligator', weapon: 'SM-69', rare: true, pay: 'US$ 3.650 P / US$ 2.100 G' },
      { name: 'Marreco Mosaico', en: 'Mosaic Mottled Duck', weapon: 'W-22', rare: true, pay: 'US$ 1.650 P / US$ 935 G' },
    ],
    tips: [
      'Marreco e rato-almiscareiro na W-22; jacaré albino no SM-69. O rato fica na terra firme perto da margem.',
      'O marreco mosaico nada junto dos marrecos normais: procure no meio do bando e compare as penas.',
      'Jacaré albino fica submerso/flutuando: ande pela margem e use o Focus para achar o ponto vermelho antes que ele ataque.',
    ],
  },
  {
    id: 'deck-11',
    n: 11,
    name: 'Iguana Glands and Turtle Meat',
    namePt: 'Glândulas de Iguana e Carne de Tartaruga',
    region: 'Orla de Hamlet · Atlee River · Corsair Key · Bright Maw Pass',
    where:
      'Orla de Hamlet, Atlee River, Corsair Key e Bright Maw Pass. Iguana e tartaruga perto da água/arbustos; o cariacu malhado junto aos bandos de cariacu.',
    x: -1254,
    y: -4533,
    reward: '≈ US$ 4.000',
    animals: [
      { name: 'Iguana Vermelha', en: 'Super Red Iguana', weapon: 'W-22', rare: true, pay: 'US$ 1.550 P / US$ 865 G' },
      { name: 'Tartaruga-de-Casco-Mole', en: 'Softshell Turtle', weapon: 'W-22', pay: 'US$ 245 P / US$ 140 G' },
      { name: 'Cariacu Malhado', en: 'Piebald Whitetail Buck', weapon: 'SM-69', rare: true, pay: 'US$ 2.250 P / US$ 1.300 G' },
    ],
    tips: [
      'Iguana e tartaruga na W-22; o cariacu malhado no SM-69.',
      'A iguana vermelha é rara: ache as iguanas verdes/azuis e procure uma vermelha perto do grupo.',
      'O cariacu malhado tem manchas brancas e anda junto dos cariacus normais — confira o bando pelo Focus e atire de longe.',
    ],
  },
  {
    id: 'deck-12',
    n: 12,
    name: 'Rare Pelts and Rarer Glands',
    namePt: 'Peles Raras e Glândulas Ainda Mais Raras',
    region: 'Gullet Marsh · Pelican River · sul de Buckskin Swamp',
    where:
      'Gullet Marsh e Pelican River (a noroeste de Hamlet), ou sul de Buckskin Swamp. Os três são muito raros; o coelho costuma aparecer perto de estradas.',
    x: -3700,
    y: -3350,
    reward: '≈ US$ 6.900',
    animals: [
      { name: 'Coiote Prateado do Norte', en: 'Northern Silver Coyote', weapon: 'Mediator', rare: true, pay: 'US$ 2.850 P / US$ 1.650 G' },
      { name: 'Coelho Pintado de Fuligem', en: 'Soot-Spotted Cottontail Rabbit', weapon: 'W-22', rare: true, pay: 'US$ 1.800 P / US$ 1.050 G' },
      { name: 'Jacaré-de-Óculos Albino', en: 'Albino Spectacled Caiman', weapon: 'SM-69', rare: true, pay: 'US$ 2.250 P / US$ 1.300 G' },
    ],
    tips: [
      'Coiote prateado no Mediator (perto de outros coiotes); coelho na W-22; caiman albino no SM-69 (o Mediator também tira Pristine se preferir).',
      'O coelho é o pior de achar: dirija devagar com Focus olhando as beiras de estrada e arbustos; se avistar, marque a trilha de cheiro na hora.',
      'O coiote só se revela prateado depois de cair — observe outros coiotes antes; o caiman fica na beira da água e pode mergulhar.',
      'Se não achar nenhum, troque entre Gullet Marsh e Pelican River ou durma para mudar o clima.',
    ],
  },
  {
    id: 'deck-13',
    n: 13,
    name: 'Snapmatic Panther',
    namePt: 'Pantera Única (Snapmatic)',
    region: 'Belpoint Island · oeste de Capri (mais à noite)',
    where:
      'Ilha de Belpoint, a oeste de Capri. A pantera costuma rondar o retiro no sul ou o barraco no norte; aparece mais à noite.',
    x: -8472,
    y: -400,
    reward: '≈ US$ 15.000',
    uniqueLegendary: 'leg-panther',
    night: true,
    animals: [
      { name: 'Pantera Única', en: 'Unique Panther', weapon: 'SM-69', rare: true, pay: 'US$ 8.600–15.000' },
    ],
    tips: [
      'Vá de barco, helicóptero ou moto; complete os decks anteriores para receber este (é o #13).',
      'Prefira ir à noite e rode a ilha: use Focus para destacar a pantera em vermelho antes que ela ataque.',
      'SM-69 na cabeça/coração, de longe: um tiro Pristine paga até US$ 15 mil. Foto para o Bret buscar.',
    ],
  },
  {
    id: 'deck-14',
    n: 14,
    name: 'Snapmatic Coyote',
    namePt: 'Coiote Único (Snapmatic)',
    region: 'Fazendas ao norte de Belville · margem do rio (Leonard County)',
    where:
      'Fazendas ao norte de Belville, na faixa de água ao norte do aeródromo / margem do rio a noroeste de Belville.',
    x: -1300,
    y: 2950,
    reward: '≈ US$ 16.750',
    uniqueLegendary: 'leg-coyote',
    animals: [
      { name: 'Coiote Único', en: 'Unique Coyote', weapon: 'Mediator', rare: true, pay: 'US$ 9.500–16.750' },
    ],
    tips: [
      'Use o Hawk & Little Mediator com luneta e atire de longe: é pequeno e some fácil.',
      'Ele fica perto da água/vala a leste do campo; só se revela único depois de cair.',
      'Diferente dos animais grandes, você mesmo carrega a carcaça até a loja do Bret (não é foto).',
    ],
  },
  {
    id: 'deck-15',
    n: 15,
    name: 'Snapmatic White Fox',
    namePt: 'Raposa Branca Única (Snapmatic)',
    region: 'Emerald Springs · duas pequenas lagoas a leste do Emerald River',
    where:
      'Duas pequenas lagoas na borda oeste/norte de Emerald Springs, entre a rodovia e o parque de diversões (perto da Howe Dairy), ao norte do Emerald River.',
    x: -3850,
    y: 2380,
    reward: '≈ US$ 18.250 + picape Karin Bret’s Rebel',
    uniqueLegendary: 'leg-white-fox',
    animals: [
      { name: 'Raposa Branca Única', en: 'Unique White Fox', weapon: 'Mediator', rare: true, pay: 'US$ 10.500–18.250' },
    ],
    tips: [
      'Mediator com luneta, de longe: a raposa foge rápido; procure perto das duas lagoas.',
      'É o último Target Deck: complete o #14 antes para Bret mandar a mensagem.',
      'Entregue a carcaça na loja do Bret para fechar os 15 decks (100%) e ganhar a picape Bret’s Rebel.',
    ],
  },
]

/** Os 15 Target Decks com os ids dos 38 animais preenchidos. */
export const TARGET_DECKS: TargetDeck[] = DECK_SEEDS.map((d) => ({
  ...d,
  animals: d.animals.map((a) => ({ ...a, id: a.id ?? `animal-${animalSlug(a.en)}` })),
}))

/** Lista plana dos 38 animais dos Target Decks (para o checklist individual). */
export interface HuntAnimalFull extends HuntAnimal {
  deckId: string
  deckN: number
  deckNamePt: string
  region: string
}

export const HUNT_ANIMALS: HuntAnimalFull[] = TARGET_DECKS.flatMap((d) =>
  d.animals.map((a) => ({
    ...a,
    deckId: d.id,
    deckN: d.n,
    deckNamePt: d.namePt,
    region: d.region,
  })),
)

export const LEGENDARY_ANIMALS: LegendaryAnimal[] = [
  {
    id: 'leg-buck',
    name: 'Cariacu Macho Notável',
    alias: 'Snapmatic Buck',
    region: 'Costa a nordeste de Grayson · em frente às Featherstone Islands',
    where:
      'Falésia na costa a nordeste de Grayson, na faixa entre a rodovia e o mar, em frente às Featherstone Islands.',
    x: -5000,
    y: 7100,
    weapon: 'SM-69',
    pay: 'US$ 6.400–11.250',
    tips: [
      'Espere a mensagem do Bret: o animal só nasce depois da dica.',
      'SM-69 na cabeça/coração com Focus e tiro de longe para Pristine.',
      'Dirija até perto e siga a pé pela costa; se ele fugir, durma para o próximo dia.',
    ],
  },
  {
    id: 'leg-swamp-gator',
    name: 'Jacaré Pantanoso Notável',
    alias: 'Snapmatic Swamp Alligator',
    region: 'Centro do Buckskin Swamp',
    where:
      'No coração do Buckskin Swamp, entre as “ilhas” e a água — corpo coberto de musgo, camuflado no ambiente.',
    x: -3845.4,
    y: 1432.1,
    weapon: 'SM-69',
    pay: 'US$ 7.900–13.750',
    tips: [
      'Procure na água entre as ilhas do centro do pântano; ele se camufla — use o Focus para destacar em vermelho.',
      'SM-69 na cabeça/coração, de longe; não entre na água perto dele.',
      'Cuidado com outros jacarés na área; quando cair, tire foto para o Bret buscar.',
    ],
  },
  {
    id: 'leg-crocodile',
    name: 'Crocodilo Notável',
    alias: 'Snapmatic Crocodile',
    region: 'Ilha entre Wetman Bay e Cottonmouth Lake',
    where:
      'Ilha a sudeste de Wetman Bay e a oeste do Cottonmouth Lake (o “terreno” que separa a baía do lago).',
    x: -4096,
    y: -4847,
    weapon: 'SM-69',
    pay: 'US$ 14.250–28.250',
    tips: [
      'Vá de barco ou helicóptero até a ilha; dá para nadar, mas cuidado com jacarés.',
      'Fique em terra firme e atire de longe com SM-69: com Focus ele quase não se move.',
      'É a caça que mais paga no jogo — mire no ponto vermelho para Pristine (até US$ 28.250).',
    ],
  },
  {
    id: 'leg-golf-gator',
    name: 'Jacaré de Campo de Golfe',
    alias: 'Snapmatic Golf Course Alligator',
    region: 'Leaf Links Golf Course · ao norte de Vice Beach',
    where:
      'Campo de golfe Leaf Links, perto do 4º buraco (a noroeste de Vice Beach) — jacaré-americano albino.',
    x: 620,
    y: 2400,
    weapon: 'SM-69',
    pay: 'US$ 14.250–25.000',
    tips: [
      'Procure perto do 4º buraco, no gramado/água do campo; o albino chama atenção.',
      'Não se aproxime: jacaré ataca. Use luneta e SM-69 de longe.',
      'Vale muito: Pristine paga até US$ 25 mil.',
    ],
  },
  {
    id: 'leg-boar',
    name: 'Javali Selvagem Notável',
    alias: 'Snapmatic Wild Boar',
    region: 'Wild Hog Point · sul de Port Gellhorn',
    where:
      'Wild Hog Point, perto da antiga estação de radar / Wild Hog Airfield, ao sul de Port Gellhorn.',
    x: -7514.5,
    y: 3241.3,
    weapon: 'SM-69',
    pay: 'US$ 10.500–18.250',
    tips: [
      'Procure no mato perto do radar/airfield: pelagem listrada e crina loira.',
      'Use SM-69 à distância; é grande e não dá para carregar — fotografe para o Bret buscar.',
      'Aparece junto de javalis comuns: confira o listrado pelo Focus.',
    ],
  },
  {
    id: 'leg-bear',
    name: 'Urso-Negro Notável',
    alias: 'Snapmatic Black Bear',
    region: 'Extremidade sul de Hamlet',
    where:
      'Distrito sul de Hamlet — um urso-negro com corda vermelha no pescoço e um dardo tranquilizante preso à pele.',
    x: -2650,
    y: -3720,
    weapon: 'SM-69',
    pay: 'US$ 6.800–12.000',
    tips: [
      'Fique atento ao rugido e use o Focus para achar o urso entre as árvores.',
      'SM-69 de longe na cabeça/coração; ele ataca se você se aproximar.',
      'É grande: tire foto quando cair para o Bret buscar.',
    ],
  },
  {
    id: 'leg-panther',
    name: 'Pantera Única',
    alias: 'Snapmatic Panther',
    region: 'Belpoint Island · oeste de Capri (à noite)',
    where:
      'Ilha de Belpoint, a oeste de Capri — costuma rondar o retiro no sul ou o barraco no norte, mais à noite.',
    x: -8472,
    y: -400,
    weapon: 'SM-69',
    pay: 'US$ 8.600–15.000',
    deckId: 'deck-13',
    night: true,
    tips: [
      'Só aparece no Target Deck #13 — conclua os decks anteriores para receber a missão.',
      'Vá à noite de moto/barco e use o Focus: ela fica vermelha; não chegue perto, pois ataca.',
      'SM-69 na cabeça/coração de longe para Pristine; foto para o Bret buscar.',
    ],
  },
  {
    id: 'leg-coyote',
    name: 'Coiote Único',
    alias: 'Snapmatic Coyote',
    region: 'Margem do rio a noroeste de Belville',
    where:
      'Fazendas ao norte de Belville; margem do rio / faixa de água ao norte do aeródromo.',
    x: -1300,
    y: 2950,
    weapon: 'Mediator',
    pay: 'US$ 9.500–16.750',
    deckId: 'deck-14',
    tips: [
      'Só aparece no Target Deck #14 — complete o #13 antes.',
      'Use Hawk & Little Mediator com luneta e atire de longe; ele só se revela único depois de cair.',
      'Você mesmo leva a carcaça até a loja do Bret (não é foto).',
    ],
  },
  {
    id: 'leg-white-fox',
    name: 'Raposa Branca Única',
    alias: 'Snapmatic White Fox',
    region: 'Emerald Springs · duas pequenas lagoas a leste do Emerald River',
    where:
      'Duas pequenas lagoas na borda oeste/norte de Emerald Springs, entre a rodovia e o parque de diversões (perto da Howe Dairy).',
    x: -3850,
    y: 2380,
    weapon: 'Mediator',
    pay: 'US$ 10.500–18.250 + Karin Bret’s Rebel',
    deckId: 'deck-15',
    tips: [
      'Só aparece no Target Deck #15 — complete o #14 antes.',
      'Mediator com luneta de longe: a raposa foge rápido; procure perto das duas lagoas.',
      'Entregue na loja do Bret para fechar os 15 decks e ganhar a picape Bret’s Rebel.',
    ],
  },
  {
    id: 'leg-karkinos',
    name: 'Karkinos — Caranguejo Gigante',
    alias: 'Karkinos',
    region: 'Ilhota em Wetman Bay · norte de Key Lento',
    where:
      'Pequena ilha em Wetman Bay, a norte de Key Lento e a oeste do Cottonmouth Lake. Não tem dica do Bret — é secreto.',
    x: -4467,
    y: -4583,
    weapon: 'SM-69',
    pay: 'US$ 11.500–20.250',
    secret: true,
    tips: [
      'Sem dica: vá direto à ilhota em Wetman Bay (barco ou a nado).',
      'Use SM-69 quando ele aparecer; os guias alertam para não usar pistola de pequeno calibre.',
      'Atire de longe no ponto vermelho do Focus para Pristine (até US$ 20.250).',
    ],
  },
  {
    id: 'leg-gang-panther',
    name: 'Pantera de Gangue (secreta)',
    alias: 'Gang Panther',
    region: 'Frampton Islands · sudeste da ilha principal (nordeste de Lummox)',
    where:
      'Ilhas Frampton, na costa nordeste de Lummox County: procure na parte sudeste da maior ilha, no capim alto. Não tem dica do Bret.',
    x: -1200,
    y: 7800,
    weapon: 'SM-69',
    pay: 'US$ 13.000',
    secret: true,
    tips: [
      'Secreta: pegue um barco/veículo anfíbio e vá à maior ilha das Frampton, a nordeste de Lummox.',
      'Procure no capim alto do sudeste da ilha; é listrada/azulada e agressiva.',
      'Use SM-69 de longe com Focus para Pristine. É dinheiro extra: não conta para 100%.',
    ],
  },
]

export interface HuntMapSpot {
  id: string
  kind: 'deck' | 'legendary'
  /** Nome exibido no balão/legenda. */
  label: string
  /** Linha curta (região ou “Lendário · SM-69”). */
  sub: string
  region: string
  where: string
  x: number
  y: number
  weapon: WeaponKey
  weaponName: string
  pay: string
  href: string
  deckId?: string
  legendId?: string
  secret?: boolean
  tips: string[]
  animals?: string[]
}

const deckSpots: HuntMapSpot[] = TARGET_DECKS.map((d) => {
  const legend = d.uniqueLegendary ? LEGENDARY_ANIMALS.find((l) => l.id === d.uniqueLegendary) : null
  return {
    id: d.id,
    kind: 'deck' as const,
    label: `Deck ${d.n} · ${d.namePt}`,
    sub: legend ? `Caça lendária · ${legend.name}` : `Target Deck ${d.n} · ${d.animals.map((a) => a.name).join(', ')}`,
    region: d.region,
    where: d.where,
    x: d.x,
    y: d.y,
    weapon: d.animals[0].weapon,
    weaponName: HUNT_WEAPONS[d.animals[0].weapon].short,
    pay: d.reward,
    href: `#/cacas?deck=${d.n}`,
    deckId: d.id,
    legendId: legend?.id,
    secret: false,
    tips: d.tips,
    animals: d.animals.map((a) => `${a.name} (${HUNT_WEAPONS[a.weapon].short})`),
  }
})

const extraLegendSpots: HuntMapSpot[] = LEGENDARY_ANIMALS.filter((l) => !l.deckId).map((l) => ({
  id: l.id,
  kind: 'legendary' as const,
  label: l.name,
  sub: `${l.alias}${l.secret ? ' · secreto' : ''} · ${HUNT_WEAPONS[l.weapon].short}`,
  region: l.region,
  where: l.where,
  x: l.x,
  y: l.y,
  weapon: l.weapon,
  weaponName: HUNT_WEAPONS[l.weapon].short,
  pay: l.pay,
  href: `#/cacas?hunt=${l.id}`,
  legendId: l.id,
  secret: l.secret,
  tips: l.tips,
}))

/** 23 pontos no mapa: 15 Target Decks (os decks 13–15 são as lendárias únicas) + 8 lendários extras. */
export const HUNT_MAP_SPOTS: HuntMapSpot[] = [...deckSpots, ...extraLegendSpots]

export const HUNT_SPOT_BY_ID = new Map(HUNT_MAP_SPOTS.map((s) => [s.id, s]))

/** Ícone de pata usado nos pinos de caça do mapa. */
export const MAP_HUNT_ICON =
  'M4.5 9.5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5S8.38 12 7 12s-2.5-1.12-2.5-2.5zm10 0c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5S18.38 12 17 12s-2.5-1.12-2.5-2.5zm-5-3C8.12 6.5 7 7.62 7 9c0 1.38 1.12 2.5 2.5 2.5S12 10.38 12 9c0-1.38-1.12-2.5-2.5-2.5zm5 0C13.12 6.5 12 7.62 12 9c0 1.38 1.12 2.5 2.5 2.5S17 10.38 17 9c0-1.38-1.12-2.5-2.5-2.5zM12 13c-1.66 0-3 1.12-3 2.5 0 1.38 1.34 2.5 3 2.5s3-1.12 3-2.5c0-1.38-1.34-2.5-3-2.5z'

/** Cores dos pinos de caça no mapa. */
export const HUNT_COLORS = { deck: '#ffb454', legendary: '#9dff7a' }

/** Raio (em pixels do atlas) dos círculos tracejados de área aproximada de cada caça no mapa. */
export const HUNT_ZONE_RADIUS = { deck: 88, legendary: 70 } as const

export interface HuntRouteStop {
  id: string
  order: number
  name: string
  region: string
  deckIds: string[]
  tip: string
}

/**
 * Rota sugerida (7 paradas) para os 15 Target Decks: começa no sudoeste (Port Gellhorn/Kelly),
 * sobe para Leonard e Mount Kalaga, desce para Mariana/Grassrivers e termina nas Keys/Capri.
 * Os decks 13–15 (Pantera, Coiote e Raposa Branca) entram como paradas próprias.
 */
export const HUNT_ROUTE: HuntRouteStop[] = [
  {
    id: 'gellhorn',
    order: 1,
    name: 'Port Gellhorn e Frogswater',
    region: 'Sul de Kelly County',
    deckIds: ['deck-4'],
    tip: 'Comece pelo sudoeste: cascavel-diamante e tatu perto de Gellhorn/Frogswater.',
  },
  {
    id: 'buckskin',
    order: 2,
    name: 'Buckskin Swamp e Pelican Valley',
    region: 'Centro-oeste de Kelly County',
    deckIds: ['deck-3', 'deck-5'],
    tip: 'Sapo-cururu em Buckskin e urso-negro/raposas raras em Pelican Valley.',
  },
  {
    id: 'kelly-river',
    order: 3,
    name: 'Kelly River, Gullet Marsh e Lago Leonida',
    region: 'Norte de Kelly County e Leonard County',
    deckIds: ['deck-12', 'deck-7', 'deck-10'],
    tip: 'Peles raras do norte de Kelly, depois Gullet Marsh (12) e Lago Leonida/Buckskin (10).',
  },
  {
    id: 'leonard',
    order: 4,
    name: 'Emerald Springs e norte de Belville',
    region: 'Leonard County',
    deckIds: ['deck-15', 'deck-14'],
    tip: 'Raposa Branca Única em Emerald Springs e Coiote Único nas fazendas ao norte de Belville.',
  },
  {
    id: 'mount-kalaga',
    order: 5,
    name: 'Mount Kalaga e Lummox',
    region: 'Lummox County',
    deckIds: ['deck-2', 'deck-1', 'deck-8'],
    tip: 'Subida para o norte: perus/javali em Adler Creek (2), cervos em Mount Kalaga (1) e o sudoeste de Lummox (8).',
  },
  {
    id: 'grassrivers',
    order: 6,
    name: 'Cottonmouth Lake, Grassrivers e Hamlet',
    region: 'Mariana County',
    deckIds: ['deck-6', 'deck-11'],
    tip: 'Desça para Mariana: crocodilo/cobra-d’água (6) e iguaria azul/tartarugas em Hamlet e Atlee River (11).',
  },
  {
    id: 'keys',
    order: 7,
    name: 'Leonida Keys e Capri',
    region: 'Leonida Keys e Capri',
    deckIds: ['deck-9', 'deck-13'],
    tip: 'Feche nas Keys: Bobcat Key/Tola Bay (9) e a Pantera Única em Belpoint Island, oeste de Capri (13, à noite).',
  },
]

/** Posição sequencial (1..15) de cada deck na rota sugerida. */
export const HUNT_ROUTE_POS: Record<string, number> = Object.fromEntries(
  HUNT_ROUTE.flatMap((stop, si) => stop.deckIds.map((id, i) => [id, si * 100 + i])),
)

/** Parada da rota a que cada deck pertence. */
export const HUNT_ROUTE_STOP: Record<string, HuntRouteStop> = Object.fromEntries(
  HUNT_ROUTE.flatMap((stop) => stop.deckIds.map((id) => [id, stop])),
)

export const HUNT_SOURCE_NOTE =
  'Locais aproximados das zonas de caça descritas pelos guias (PowerPyx, XboxPlay, GameChecklists, DamnModz, TechTudo, GTA6.house, GameRant). O jogo marca a área roxa no mapa quando o deck está ativo; coordenadas e valores podem mudar com patches.'
