/**
 * Lista leve dos 80 Desafios (8 categorias × 10) usada pelo bundle inicial:
 * valida `challengesDone` no perfil e alimenta o resumo do 100%. As fichas
 * completas (requisito, dica, recompensas) ficam em `challenges.ts` (chunk lazy).
 */

export const CHALLENGE_CATEGORY_IDS = [
  'combat',
  'criminal',
  'exploration',
  'fitness',
  'shopping',
  'sports',
  'survival',
  'vehicle',
] as const

export type ChallengeCategoryId = (typeof CHALLENGE_CATEGORY_IDS)[number]

export const CHALLENGE_IDS = [
  // Combate (10)
  'ch-speed-kills',
  'ch-melee-combat',
  'ch-explosive-combat',
  'ch-headshots',
  'ch-drive-bys',
  'ch-stealth-sniping',
  'ch-incendiary',
  'ch-revolver-headshots',
  'ch-long-range-sniping',
  'ch-high-explosive',
  // Criminal (10)
  'ch-mugging',
  'ch-stick-ups',
  'ch-carjacking',
  'ch-mugging-spree',
  'ch-cop-car-theft',
  'ch-cop-weapon-theft',
  'ch-stick-up-spree',
  'ch-cop-tow',
  'ch-carjacking-spree',
  'ch-carjacking-pro',
  // Exploração (10)
  'ch-waink-locations',
  'ch-skyscrapers',
  'ch-collectible-cards',
  'ch-encyclopedia',
  'ch-underwater-discoveries',
  'ch-rail-tour',
  'ch-underwater-treasures',
  'ch-black-hole-wrecks',
  'ch-road-trip',
  'ch-helipad-flyovers',
  // Fitness (10)
  'ch-gym-member',
  'ch-foot-travel',
  'ch-pro-cyclist',
  'ch-pro-swimmer',
  'ch-balanced-workout',
  'ch-strength-regime',
  'ch-cardio-regime',
  'ch-waning-sands-run',
  'ch-tequesta-swim',
  'ch-southwind-cycle',
  // Compras (10)
  'ch-vehicle-modder',
  'ch-grocery-shopper',
  'ch-well-armed',
  'ch-well-groomed',
  'ch-stylishly-armed',
  'ch-well-dressed',
  'ch-custom-ride',
  'ch-heavily-armed',
  'ch-serious-modder',
  'ch-nest-egg',
  // Esportes (10)
  'ch-basketball-rookie',
  'ch-golf-rookie',
  'ch-basketball-streak',
  'ch-pool-streak',
  'ch-basketball-tour',
  'ch-golf-pro',
  'ch-triple-bank',
  'ch-basketball-pro',
  'ch-8-ball-break',
  'ch-double-hole-in-one',
  // Sobrevivência (10)
  'ch-alligator-kills',
  'ch-big-fish',
  'ch-marksman',
  'ch-catch-of-the-day',
  'ch-zoologist',
  'ch-angler',
  'ch-pro-marksman',
  'ch-hunting-spree',
  'ch-pro-angler',
  'ch-legendary-hunter',
  // Veículos (10)
  'ch-vehicle-discovery',
  'ch-wheelie',
  'ch-winning-streak',
  'ch-throttled',
  'ch-drawbridge-jump',
  'ch-top-speed',
  'ch-train-landing',
  'ch-oceanarium-jump',
  'ch-rally-winner',
  'ch-train-jump',
] as const

export const CHALLENGE_TOTAL = CHALLENGE_IDS.length // 80
export const CHALLENGE_FOR_100 = 70
export const CHALLENGE_FOR_TROPHY = 50

const SET = new Set<string>(CHALLENGE_IDS)

export function isChallengeId(id: string): boolean {
  return SET.has(id)
}
