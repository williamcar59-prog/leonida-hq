import type { ChoiceSide } from '../types'

export interface StoryChoice {
  id: string
  chapter: number
  /** Id da missão em `allMissions` (para o link “Ver missão”). */
  mission: string
  missionName: string
  title: string
  question: string
  clean: string
  harsh: string
  cleanEffect: string
  harshEffect: string
  /** 'perfil' pesa no Perfil Criminal; 'historia' é escolha de arco/história. */
  area: 'perfil' | 'historia'
}

/**
 * Decisões catalogadas que pesam no Perfil Criminal ou em arcos do jogo.
 * Textos e efeitos vêm das dicas/guias já usados no app (Hey Arnold!, Bad Driver!,
 * Close Surveillance, Delivery Method, Power Play, VCIA Takedown e Dubious Provenance).
 */
export const STORY_CHOICES: StoryChoice[] = [
  {
    id: 'hey-arnold',
    chapter: 1,
    mission: 'c1-hey-arnold',
    missionName: 'Hey Arnold!',
    title: 'Hey Arnold! — o corretor no píer',
    question: 'O que você fez com o Arnold no píer?',
    clean: 'Poupei o Arnold',
    harsh: 'Matei o Arnold',
    cleanEffect: 'Mantém o Perfil de Jason mais limpo e rende US$ 10 mil no Capítulo 4.',
    harshEffect: 'Empurra o Perfil para o lado violento e perde o bônus de US$ 10 mil.',
    area: 'perfil',
  },
  {
    id: 'bad-driver',
    chapter: 4,
    mission: 'bad-driver',
    missionName: 'Bad Driver!',
    title: 'Bad Driver! — Felipe em Millport',
    question: 'O que você fez com o Felipe (antes de Power Play)?',
    clean: 'Poupei o Felipe',
    harsh: 'Matei o Felipe',
    cleanEffect: 'Mantém o Perfil mais limpo e libera Collect Felipe’s Gift (Declasse ’80 Impaler).',
    harshEffect: 'Rende US$ 20 mil na hora, mas suja o Perfil e perde o carro único.',
    area: 'perfil',
  },
  {
    id: 'close-surveillance',
    chapter: 4,
    mission: 'close-surveillance',
    missionName: 'Close Surveillance',
    title: 'Close Surveillance — drone espião',
    question: 'Você devolveu o drone à van no fim da missão?',
    clean: 'Devolvi o drone à van',
    harsh: 'Não devolvi / fui descoberto',
    cleanEffect: 'Garante o bônus de Perfil Criminal (Professional).',
    harshEffect: 'Perde o bônus Professional; se foi descoberto, reinicie do checkpoint em vez de sair com o Perfil sujo.',
    area: 'perfil',
  },
  {
    id: 'delivery-method',
    chapter: 4,
    mission: 'delivery-method',
    missionName: 'Delivery Method',
    title: 'Delivery Method — entrega no aeroporto',
    question: 'Você entrou e saiu sem ser reportado?',
    clean: 'Saí sem ser reportado',
    harsh: 'Fui reportado',
    cleanEffect: 'Garante o bônus de Perfil Criminal (Professional).',
    harshEffect: 'Perde o bônus Professional e suja o Perfil.',
    area: 'perfil',
  },
  {
    id: 'power-play',
    chapter: 4,
    mission: 'power-play',
    missionName: 'Power Play',
    title: 'Power Play — festa no Club VYB',
    question: 'No tiroteio da festa, você atingiu reféns ou civis?',
    clean: 'Não atingi reféns nem civis',
    harsh: 'Atingi reféns ou civis',
    cleanEffect: 'Protege o Perfil Criminal durante o tiroteio.',
    harshEffect: 'Suja o Perfil Criminal — se puder, refaça o trecho do checkpoint.',
    area: 'perfil',
  },
  {
    id: 'vcia-takedown',
    chapter: 4,
    mission: 'vcia-takedown',
    missionName: 'VCIA Takedown',
    title: 'VCIA Takedown — assalto ao aeroporto',
    question: 'Você poupou quando o objetivo permitia?',
    clean: 'Nocauteei ou feri em vez de matar',
    harsh: 'Matei quando dava para poupar',
    cleanEffect: 'Mantém o Perfil mais limpo até o assalto ao aeroporto.',
    harshEffect: 'Pode empurrar o Perfil para perfis mais duros.',
    area: 'perfil',
  },
  {
    id: 'dubious-provenance',
    chapter: 3,
    mission: 'c3-dubious-provenance',
    missionName: 'Dubious Provenance',
    title: 'Dubious Provenance — estátua do Halifax',
    question: 'O que você fez com a estátua de bronze?',
    clean: 'Entreguei ou devolvi a estátua',
    harsh: 'Fiquei com a estátua',
    cleanEffect: 'O arco do Benedict Halifax segue sozinho e você evita carregar a estátua.',
    harshEffect: 'Ligue para o Halifax e devolva antes do fim do Capítulo 3 — depois fica para trás.',
    area: 'historia',
  },
]

const CHOICE_BY_ID = new Map(STORY_CHOICES.map((c) => [c.id, c]))

export function isChoiceId(id: string): boolean {
  return CHOICE_BY_ID.has(id)
}

export function isChoiceSide(v: unknown): v is ChoiceSide {
  return v === 'clean' || v === 'harsh'
}

export interface ChoiceSummary {
  /** Todas as decisões (perfil + história). */
  total: number
  marked: number
  clean: number
  harsh: number
  unmarked: number
  /** Só as decisões que pesam no Perfil Criminal. */
  profileTotal: number
  profileClean: number
  profileHarsh: number
  profileUnmarked: number
  storyTotal: number
  storyClean: number
  storyHarsh: number
  storyUnmarked: number
  /** Ids marcados como duros (perfil primeiro, depois história). */
  harshIds: string[]
  /** Veredito olhando só o Perfil Criminal. */
  verdict: 'limpo' | 'atencao' | 'parcial' | 'vazio'
}

/** Resumo do verificador: cruza as escolhas marcadas com o que pesa no Perfil Criminal. */
export function choiceSummary(choices: Record<string, ChoiceSide>): ChoiceSummary {
  let marked = 0
  let clean = 0
  let harsh = 0
  let profileTotal = 0
  let profileClean = 0
  let profileHarsh = 0
  let storyTotal = 0
  let storyClean = 0
  let storyHarsh = 0
  const harshProfile: string[] = []
  const harshStory: string[] = []

  for (const c of STORY_CHOICES) {
    if (c.area === 'perfil') profileTotal++
    else storyTotal++
    const side = choices[c.id]
    if (!isChoiceSide(side)) continue
    marked++
    if (side === 'clean') {
      clean++
      if (c.area === 'perfil') profileClean++
      else storyClean++
    } else {
      harsh++
      if (c.area === 'perfil') {
        profileHarsh++
        harshProfile.push(c.id)
      } else {
        storyHarsh++
        harshStory.push(c.id)
      }
    }
  }

  const profileUnmarked = profileTotal - profileClean - profileHarsh
  const storyUnmarked = storyTotal - storyClean - storyHarsh
  const verdict: ChoiceSummary['verdict'] =
    profileHarsh > 0
      ? 'atencao'
      : profileClean === profileTotal && profileTotal > 0
        ? 'limpo'
        : marked === 0
          ? 'vazio'
          : 'parcial'

  return {
    total: profileTotal + storyTotal,
    marked,
    clean,
    harsh,
    unmarked: profileTotal + storyTotal - marked,
    profileTotal,
    profileClean,
    profileHarsh,
    profileUnmarked,
    storyTotal,
    storyClean,
    storyHarsh,
    storyUnmarked,
    harshIds: [...harshProfile, ...harshStory],
    verdict,
  }
}
