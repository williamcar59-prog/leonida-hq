import type { MissedStatus } from '../types'
import { otherChapterMissables } from './missablesChapters'

export interface Missable {
  id: string
  /** Capítulo (1 a 5). Quando omitido, vale 4 (dados originais do Capítulo 4). */
  chapter?: number
  name: string
  kind: 'missao' | 'item' | 'veiculo' | 'arma' | 'encontro'
  where: string
  deadline: string
  seedStatus: MissedStatus
}

export const missables: Missable[] = [
  {
    id: 'bad-driver',
    name: 'Bad Driver! — Felipe',
    kind: 'missao',
    where: 'Millport; ligação da Andrea após Party Hard',
    deadline: 'Antes de Power Play',
    seedStatus: 'done',
  },
  {
    id: 'collect-felipes-gift',
    name: "Collect Felipe's Gift — Declasse '80 Impaler",
    kind: 'veiculo',
    where: 'Capela perto do cemitério Lost Heaven, Millport',
    deadline: 'Depende de poupar Felipe — perdido neste save',
    seedStatus: 'lost',
  },
  {
    id: 'shayna',
    name: 'This Is a Free Call From… (Pick Up Shayna)',
    kind: 'missao',
    where: 'Ligação para a Lucia; portão da Hamlet Correctional Institution',
    deadline: 'Cronometrada (ampulheta)',
    seedStatus: 'done',
  },
  {
    id: 'eddie-acosta',
    name: "Attend Eddie Acosta's Party",
    kind: 'missao',
    where: 'Falar com Eddie no bar durante Pool Day; festa em Heathcliff Heights',
    deadline: 'Conversa durante Pool Day; não pagar o NFT',
    seedStatus: 'done',
  },
  {
    id: 'furia-dragon-gate',
    name: 'Piccia Dragon Gate Furia',
    kind: 'veiculo',
    where: 'Valet do Y Hotel; registrar no Pay \'n\' Spray (≈ US$ 36.250)',
    deadline: 'Encontro durante o Cap. 4',
    seedStatus: 'done',
  },
  {
    id: 'lmg-6',
    name: "Francisco's LMG-6",
    kind: 'arma',
    where: 'VCIA Takedown: chão perto do caminhão/van, no trecho final com Jason',
    deadline: 'Antes de entrar na van de fuga',
    seedStatus: 'pending',
  },
  {
    id: 'k17-dwnply',
    name: "K17 do DWNPLY",
    kind: 'arma',
    where: 'Headliners: dizer SIM para ficar no clube → atrás da cabine do DJ → depósito à esquerda da escada → porta seguinte',
    deadline: 'Durante Headliners',
    seedStatus: 'pending',
  },
  {
    id: 'schutzen',
    name: 'Benefactor Schutzen do DWNPLY',
    kind: 'veiculo',
    where: "Após Headliners: Pay 'n' Spray entre Stockyard e Bayside",
    deadline: 'Antes de Sunset (por segurança)',
    seedStatus: 'pending',
  },
  {
    id: 'kz-59',
    name: "KZ-59 do Pete + cofre 3718",
    kind: 'arma',
    where: 'Passing the Torch: sala dos fundos do hangar (porta vermelha) no Sundown Airfield',
    deadline: 'Antes de embarcar no avião',
    seedStatus: 'pending',
  },
  {
    id: 'pete-deliveries',
    name: 'Fretes do Pilot Pete',
    kind: 'missao',
    where: "Backseat Pilot + Pete's Deliveries: 7 pacotes por job, ≈ US$ 20 mil cada",
    deadline: 'Prazos internos; concluir no Cap. 4',
    seedStatus: 'pending',
  },
  {
    id: 'dre-quan-bike',
    name: "Moto KD's Nagasaki SFB 1000",
    kind: 'veiculo',
    where: "Após Photo/Shoot: beco atrás do Pay 'n' Spray em La Perle; registrar na hora",
    deadline: 'Antes de Sunset',
    seedStatus: 'pending',
  },
  {
    id: 'mamba-thrax',
    name: 'Mamba GT / Truffade Thrax (Randy)',
    kind: 'veiculo',
    where: '¡Dale Mamba! (mansão em Leaf Links) e Mansion Thrax (clube em Dalton Island → balsa)',
    deadline: 'Antes de Sunset (perdíveis após o capítulo)',
    seedStatus: 'pending',
  },
  {
    id: 'nola-outfit',
    name: 'Terno Nola (Refined ou Relaxed)',
    kind: 'item',
    where: 'Watch It: escolher rápido no manequim',
    deadline: 'Durante Watch It',
    seedStatus: 'pending',
  },
  {
    id: 'nate-tshirt',
    name: 'Camiseta do Nate',
    kind: 'item',
    where: 'Após VCIA Takedown: relação positiva com o Nate; guarda-roupa da Lucia',
    deadline: 'Após a mensagem dele',
    seedStatus: 'pending',
  },
  {
    id: 'gene-watch',
    name: 'Relógio Novak Laureate Haute Grandeur',
    kind: 'encontro',
    where: 'Gene, homem pelado em Ocean Beach: dar carona e mentir para a esposa',
    deadline: 'Encontro aleatório (opcional)',
    seedStatus: 'pending',
  },
  {
    id: 'shitzu-squalo',
    name: 'Shitzu Squalo (Ultimate Edition)',
    kind: 'veiculo',
    where: 'Washington Beach / docas do Y Hotel; basta embarcar',
    deadline: 'Durante o Cap. 4',
    seedStatus: 'pending',
  },
  {
    id: 'hl-38',
    name: "Revólver H&L .38 do Jack Sheepe",
    kind: 'arma',
    where: "Biff's Gun Supply, Millport (fonte única)",
    deadline: 'Antes de Sunset (por segurança)',
    seedStatus: 'pending',
  },
  {
    id: 'cards-tracy',
    name: 'Cartas Tracy (Delights Dancers) e Anthony Poke II',
    kind: 'item',
    where: 'Power Play: telhado do Water Department, leste de Salton · Ajax Gym: corredor de cima',
    deadline: 'Opcional — dá para pegar no pós-jogo',
    seedStatus: 'pending',
  },
]

/** Capítulo 4 com o campo chapter preenchido. */
export const chapter4Missables: Missable[] = missables.map((m) => ({ ...m, chapter: 4 }))

/** Todos os perdíveis dos Capítulos 1 a 5 (Cap. 2 e 5 não têm itens). */
export const allMissables: Missable[] = [...chapter4Missables, ...otherChapterMissables]
