import type { Missable } from './missables'

/**
 * Perdíveis / prazos dos Capítulos 1 e 3 (Cap. 2 e 5 não têm perdíveis de troféu/100%
 * segundo os guias; Cap. 4 fica em missables.ts).
 * No perfil do autor ficam como "pending" (não sabemos quais ele fez) — o jogador marca.
 */
export const otherChapterMissables: Missable[] = [
  // ---------- CAPÍTULO 1 ----------
  {
    id: 'c1-get-shirleys-rum',
    chapter: 1,
    name: 'Get Shirley’s Rum',
    kind: 'missao',
    where: 'Leonida Keys · errand opcional da Shirley',
    deadline: 'Antes de Tourist Trap',
    seedStatus: 'pending',
  },
  {
    id: 'c1-steal-the-scooter',
    chapter: 1,
    name: 'Steal the Scooter',
    kind: 'missao',
    where: 'Leonida Keys · errand da Shirley',
    deadline: 'Antes de Tourist Trap',
    seedStatus: 'pending',
  },
  {
    id: 'c1-balcony-meditation',
    chapter: 1,
    name: 'Meditação da varanda da Lucia',
    kind: 'encontro',
    where: 'Casa do Jason, em Key Lento — varanda (depois de Down to Earth)',
    deadline: 'Antes de Recalibration',
    seedStatus: 'pending',
  },
  {
    id: 'c1-romance-errands',
    chapter: 1,
    name: 'Errands de romance antes de Coming Home',
    kind: 'encontro',
    where: 'Keys / casa do Jason: Feng Shui, compras, flores, colar, corte de cabelo e roupas',
    deadline: 'Antes de Coming Home',
    seedStatus: 'pending',
  },
  {
    id: 'c1-ashes-of-glory',
    chapter: 1,
    name: 'Ashes of Glory + Lethal by Design',
    kind: 'item',
    where: 'Casa do Jason, em Key Lento (livro na estante e easter egg de GTA IV)',
    deadline: 'Antes de Tourist Trap',
    seedStatus: 'pending',
  },
  {
    id: 'c1-hey-arnold-spare',
    chapter: 1,
    name: 'Hey Arnold! — poupar o Arnold',
    kind: 'missao',
    where: 'Perseguição no píer, nas Keys: escolher poupar o Arnold',
    deadline: 'Escolha permanente (bônus de US$ 10 mil no Cap. 4)',
    seedStatus: 'pending',
  },

  // ---------- CAPÍTULO 3 ----------
  {
    id: 'c3-race-against-yago',
    chapter: 3,
    name: 'Race Against Yago',
    kind: 'missao',
    where: 'Vice City · corrida de rua com ampulheta (opcional)',
    deadline: 'Durante o Cap. 3 (expira se avançar demais)',
    seedStatus: 'pending',
  },
  {
    id: 'c3-montys-pistol',
    chapter: 3,
    name: 'Pistola 1992 do Monty',
    kind: 'arma',
    where: 'The Missing Link: no chão/alvo durante a missão do Andrea — pegar antes de concluir',
    deadline: 'Durante The Missing Link (sem replay)',
    seedStatus: 'pending',
  },
  {
    id: 'c3-vanessa-laptop',
    chapter: 3,
    name: 'Laptop da Vanessa',
    kind: 'item',
    where: 'Bayside Apartment 201 — senha Muffins – Queen – 15 → código 92665 (Growler grátis em La Perle)',
    deadline: 'Antes de sair do Cap. 3 (fica inacessível depois)',
    seedStatus: 'pending',
  },
  {
    id: 'c3-halifax-statue',
    chapter: 3,
    name: 'Estátua do Benedict Halifax (Dubious Provenance)',
    kind: 'missao',
    where: 'Capri · estátua de bronze: entregar (recomendado) ou ligar para o Halifax se ficou com ela',
    deadline: 'Antes do fim do Capítulo 3',
    seedStatus: 'pending',
  },
]
