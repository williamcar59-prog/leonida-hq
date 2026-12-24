/**
 * Vínculo entre passos do Roteiro e missões da aba Missões.
 *
 * Só entram passos que representam concluir uma missão do jogo (inclusive quando o
 * passo junta duas missões, como "Backseat Pilot + Pete's Deliveries"). Passos de
 * save, checklist, coleta ou preparação não entram.
 *
 * Regras (aplicadas em `applyStepToggle` / `applyMissionStatus`, em `src/lib/missionSync.ts`):
 * - marcar um passo ligado marca a(s) missão(ões) dele como `done` em `profile.missions`;
 * - desmarcar o passo devolve a(s) missão(ões) ao status derivado do roteiro (ou `lost`, se era perdida);
 * - marcar a missão como `done` na aba Missões marca o passo no Roteiro (e as missões do mesmo passo);
 * - `resolveMission` também considera a missão feita quando o passo ligado já está marcado,
 *   corrigindo perfis antigos em que o passo foi marcado antes desta sincronização existir.
 */

export const ROADMAP_STEP_MISSIONS: Record<string, string[]> = {
  // ---------------- Capítulo 1 (37 passos; 34 missões, todas ligadas) ----------------
  'c1-1': ['c1-gone-fishing'],
  'c1-2': ['c1-gear-up'],
  'c1-3': ['c1-lab-fees'],
  'c1-4': ['c1-just-a-scratch'],
  'c1-5': ['c1-unwanted-attention'],
  'c1-6': ['c1-pipework'],
  'c1-7': ['c1-get-shirleys-rum'],
  'c1-8': ['c1-steal-the-scooter'],
  'c1-9': ['c1-hey-arnold'],
  'c1-10': ['c1-island-dreams'],
  // c1-11 (hábitos de 100%) e c1-12 (meditação) não são missões.
  'c1-13': ['c1-feng-shui'],
  'c1-14': ['c1-pick-up-groceries'],
  'c1-15': ['c1-buy-flowers'],
  'c1-16': ['c1-buy-lucia-a-necklace'],
  'c1-17': ['c1-get-the-chop'],
  'c1-18': ['c1-get-lucias-clothes'],
  // c1-19 (Ashes of Glory + Lethal by Design) é coleta/leitura, não missão.
  'c1-20': ['c1-coming-home'],
  'c1-21': ['c1-clean-up-after-donnie'],
  'c1-22': ['c1-buck-me'],
  'c1-23': ['c1-down-to-earth'],
  'c1-24': ['c1-deposit-cash-into-buckme', 'c1-save-for-the-future'],
  'c1-25': ['c1-find-the-lost-drugs'],
  'c1-26': ['c1-day-release'],
  'c1-27': ['c1-clock-out'],
  'c1-28': ['c1-clear-skies'],
  'c1-29': ['c1-building-a-life'],
  'c1-30': ['c1-swamped'],
  'c1-31': ['c1-don-gone'],
  'c1-32': ['c1-donnies-lost-drugs'],
  'c1-33': ['c1-recalibration'],
  // c1-34 é o checklist antes de Tourist Trap.
  'c1-35': ['c1-tourist-trap'],
  'c1-36': ['c1-home-sweet-home'],
  'c1-37': ['c1-discharge-time'],

  // ---------------- Capítulo 2 (18 passos; 14 missões ligadas) ----------------
  'c2-1': ['c2-whats-in-the-bag'],
  'c2-2': ['c2-just-moved-in'],
  'c2-3': ['c2-girls-trip'],
  'c2-4': ['c2-moses'],
  'c2-5': ['c2-ambulance-chaser'],
  'c2-6': ['c2-slam-dunk'],
  'c2-7': ['c2-daily-driver'],
  'c2-8': ['c2-breakfast-run'],
  'c2-9': ['c2-coffee-break'],
  'c2-10': ['c2-prepare-for-vice-city'],
  'c2-11': ['c2-afternoon-delight'],
  'c2-12': ['c2-checking-out'],
  // c2-13 (cofres Kolt), c2-14 (cartas do Starlet Motel) e c2-17/18 (reconstruir/extras) não são missões.
  'c2-15': ['c2-veteran-hunted'],
  'c2-16': ['c2-check-out-mckittrick-farm'],

  // ---------------- Capítulo 3 (33 passos; 28 missões ligadas) ----------------
  'c3-1': ['c3-welcome-to-vice-city'],
  // c3-2 (Sticky Bombs) é compra na Ammu-Nation.
  'c3-3': ['c3-dealers-choice'],
  'c3-4': ['c3-dubious-provenance'],
  'c3-5': ['c3-mami-knows-best'],
  'c3-6': ['c3-here-kitty-kitty'],
  'c3-7': ['c3-boobie-time'],
  'c3-8': ['c3-meet-the-heders'],
  'c3-9': ['c3-yasmanis-jewelry-jobs'],
  'c3-10': ['c3-car-service'],
  'c3-11': ['c3-top-billing'],
  'c3-12': ['c3-first-impressions'],
  'c3-13': ['c3-crosstown-traffic'],
  'c3-14': ['c3-credit-check'],
  'c3-15': ['c3-clonin-keys-makin-gs'],
  'c3-16': ['c3-ride-or-die'],
  'c3-17': ['c3-race-against-yago'],
  'c3-18': ['c3-sinfrontera-national-bank'],
  'c3-19': ['c3-security-expert'],
  'c3-20': ['c3-caught-slipping'],
  'c3-21': ['c3-heist-planning'],
  'c3-22': ['c3-company-property'],
  'c3-23': ['c3-safe-word'],
  'c3-24': ['c3-the-missing-link'],
  'c3-25': ['c3-cooties'],
  'c3-26': ['c3-hidden-charges'],
  'c3-27': ['c3-bricked-up'],
  'c3-28': ['c3-south-leonida-real-estate'],
  // c3-29 (laptop da Vanessa), c3-30 (cofres), c3-31 (extras/strands) e c3-32 (save manual) não são missões.
  'c3-33': ['c3-the-cartel-heist'],

  // ---------------- Capítulo 4 (43 passos, chaves "1".."43"; 36 missões ligadas) ----------------
  '1': ['its-a-date'],
  // '2' = save manual "dupla liberada".
  '3': ['party-hard'],
  '4': ['pay-abes-fee'],
  '5': ['photo-shoot'],
  '6': ['dre-quans-gift'],
  '7': ['passing-the-torch'],
  '8': ['backseat-pilot', 'petes-deliveries'],
  '9': ['dale-mamba'],
  '10': ['mansion-thrax'],
  '11': ['delivery-day', 'collect-the-tempesta'],
  '12': ['bret', 'billy'],
  // '13' = última rodada de casal + save.
  '14': ['making-gainz'],
  '15': ['blood-sweat-and-gear'],
  '16': ['too-much-baggage'],
  '17': ['watch-it'],
  '18': ['amateur-hour'],
  '19': ['cash-injections'],
  '20': ['dirty-work'],
  '21': ['adventures-in-babysitting'],
  '22': ['fresh-evidence'],
  '23': ['childs-play'],
  '24': ['power-play'],
  '25': ['close-surveillance'],
  '26': ['delivery-method'],
  '27': ['team-building'],
  '28': ['fully-catered'],
  '29': ['headliners'],
  '30': ['heist-plans-in-place'],
  // '31' = save manual antes de VCIA Takedown.
  '32': ['vcia-takedown'],
  // '33' = checar o guarda-roupa da Lucia.
  '34': ['tie-up-loose-ends'],
  '35': ['thats-where-the-money-is'],
  // '36'..'41' = relação, perfil, Family Savings, pendências, preparação e save manual.
  '42': ['sunset'],
  '43': ['starting-from-zero'],

  // ---------------- Capítulo 5 (16 passos; 10 missões ligadas) ----------------
  // c5-1..c5-4 = preparação (Family Savings, perfis/relação, estoque e save manual).
  'c5-5': ['c5-bird-in-the-hand'],
  'c5-6': ['c5-taking-liberties'],
  'c5-7': ['c5-doggie-bag'],
  'c5-8': ['c5-vc-baby'],
  'c5-9': ['c5-operation-savage-glory'],
  'c5-10': ['c5-honest-abe'],
  'c5-11': ['c5-unfinished-business'],
  'c5-12': ['c5-pay-abes-fee'],
  // c5-13 = save manual antes de The End of the Road.
  'c5-14': ['c5-protective-custody'],
  'c5-15': ['c5-the-end-of-the-road'],
  // c5-16 = pós-jogo.
}

/** Índice reverso: id da missão → passo(s) do Roteiro ligados (hoje, 1 passo por missão). */
export const MISSION_ROADMAP_STEPS: Record<string, string[]> = (() => {
  const out: Record<string, string[]> = {}
  for (const [stepKey, missionIds] of Object.entries(ROADMAP_STEP_MISSIONS)) {
    for (const id of missionIds) (out[id] ??= []).push(stepKey)
  }
  return out
})()

/** Missões ligadas a um passo do Roteiro (vazio se o passo não é uma missão). */
export function missionsForStep(stepKey: string): string[] {
  return ROADMAP_STEP_MISSIONS[stepKey] ?? []
}

/** Passos do Roteiro ligados a uma missão (vazio se a missão não aparece no Roteiro). */
export function stepsForMission(missionId: string): string[] {
  return MISSION_ROADMAP_STEPS[missionId] ?? []
}
