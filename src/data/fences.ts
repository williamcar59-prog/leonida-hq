export interface Fence {
  name: string
  where: string
  bestFor: string
  note: string
  tone: 'good' | 'ok' | 'bad'
}

export const fences: Fence[] = [
  {
    name: 'Tyrone',
    where: 'La Perle',
    bestFor: 'Narcóticos (drogas)',
    note: 'Paga ≈ 50% mais em pacotes/drogas. Joias e notas marcadas só preço médio.',
    tone: 'good',
  },
  {
    name: 'Yasmani',
    where: 'Little Cuba',
    bestFor: 'Joias + notas marcadas',
    note: 'Melhor para joias e dinheiro marcado. Drogas só preço médio. Também compra dos cofres/garagens.',
    tone: 'good',
  },
  {
    name: 'Brian / Donnie / Dunk',
    where: 'Início do jogo',
    bestFor: 'Evitar no Cap. 4',
    note: 'Taxas bem piores; Brian e Donnie somem depois do início. Não venda para eles se puder esperar.',
    tone: 'bad',
  },
]

export const lootTips: string[] = [
  'Não dá para separar itens dentro da mesma bolsa: a bolsa é vendida inteira. Bolsas mistas → compare a oferta e venda para quem pagar mais no total.',
  'Bolsas só de droga → Tyrone. Bolsas só de joia ou nota marcada → Yasmani.',
  'Cada personagem carrega até 2 bolsas (4 com Jason e Lucia juntos). O resto vai no porta-malas.',
  "Motos e carros sem porta-malas (Emerus, Zombie Bobber, Dominator Buggy) não guardam bolsas — use Speedo (10), Contender/Kamacho (6), Tulip/Elegy Venturas (4).",
  "Após as missões do Yasmani no Cap. 3, cada garagem ganha uma caixa de receptador: dá para deixar as bolsas e escolher para qual receptador vender, vendo quanto cada um paga por bolsa.",
  'Bolsa não vale dinheiro até ser vendida. Bolsas no porta-malas se perdem se o carro for apreendido ou destruído; em carro não registrado, se você morrer ou for preso.',
  "Com os dois juntos: deixe as bolsas no porta-malas e use 'Vender Mercadoria' (direcional direito) para o parceiro levar e vender.",
]
