export interface SafeCode {
  chapter: string
  where: string
  code: string
  note?: string
}

/** Códigos de cofres, keypads e senhas citados nos guias do Capítulo 1 ao 4. */
export const safeCodes: SafeCode[] = [
  { chapter: 'Cap. 1', where: 'Acid Shop — missão Lab Fees', code: '0420', note: 'Keypad da missão Lab Fees.' },
  { chapter: 'Cap. 1', where: "Brian's Lockup — missão Lab Fees", code: '7700', note: 'Keypad da missão Lab Fees.' },
  {
    chapter: 'Cap. 2',
    where: 'Brooks Boatworks — Port Gellhorn',
    code: '6823',
    note: 'Cofre Kolt. Os três códigos Kolt estão no mapa na parede do prédio cinza a leste de Brooks Boatworks.',
  },
  { chapter: 'Cap. 2', where: 'La Cascara Motel — Port Gellhorn', code: '6969', note: 'Cofre Kolt.' },
  { chapter: 'Cap. 2', where: 'Kingpin Bowling — Port Gellhorn', code: '0300', note: 'Cofre Kolt.' },
  { chapter: 'Cap. 2', where: 'Saber Shipping Facility — Guardia Docks', code: '1122', note: 'Cofre Guardia Brothers.' },
  { chapter: 'Cap. 2', where: 'Guardia Docks', code: '8046', note: 'Outro cofre Guardia Brothers.' },
  { chapter: 'Cap. 3', where: 'Casa Guardia', code: '1965', note: 'Oportunidade de assalto em Vice City.' },
  {
    chapter: 'Cap. 3',
    where: 'Leonida Carrier Warehouse',
    code: '9256',
    note: 'Segundo o guia, também rende o GRX 556 e o Kamacho.',
  },
  {
    chapter: 'Cap. 3',
    where: 'Donovan Banks & Co. — Peacock Bay, Vice City',
    code: '0104',
    note: 'Cofre na sala dos fundos (job de joias do Yasmani, depois de Boobie Time). Digite com o zero à esquerda; o Snap Gun abre a porta cinza silenciosamente.',
  },
  { chapter: 'Cap. 3', where: 'Cofre fixo de Vice City', code: '4124' },
  { chapter: 'Cap. 3', where: 'Cofre fixo de Vice City', code: '4444' },
  { chapter: 'Cap. 3', where: 'Senha do laptop da Vanessa (Bayside)', code: 'Muffins – Queen – 15', note: 'Revela o código 92665 da garagem em La Perle.' },
  {
    chapter: 'Cap. 3',
    where: "Garagem perto da Auntie's Place — La Perle",
    code: '92665',
    note: 'Growler grátis. A pista só existe antes de sair do Capítulo 3 (laptop da Vanessa).',
  },
  {
    chapter: 'Cap. 4',
    where: 'Hangar do Pete — Sundown Private Airfield',
    code: '3718',
    note: 'Cofre na sala dos fundos (porta vermelha), antes de embarcar em Passing the Torch.',
  },
]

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
