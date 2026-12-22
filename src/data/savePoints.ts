export interface SavePoint {
  slot: string
  when: string
  why: string
}

export const recommendedSaves: SavePoint[] = [
  {
    slot: 'Pré-Party Hard / dupla liberada',
    when: 'Antes de Party Hard, com It\'s a Date! e a rodada de casal feitos.',
    why: 'Volta ao free roam em dupla se precisar.',
  },
  {
    slot: 'Pré-Making Gainz / dupla liberada',
    when: 'Antes de falar com o Raul como Lucia.',
    why: 'Making Gainz trava o free roam em dupla em público até VCIA Takedown.',
  },
  {
    slot: 'Pré-Power Play',
    when: 'Antes de iniciar Power Play (meio do capítulo).',
    why: 'Segurança nas escolhas e no estado do capítulo (Bad Driver! já está garantido).',
  },
  {
    slot: 'Pré-VCIA Takedown',
    when: 'Antes do assalto ao aeroporto.',
    why: 'Recupera a LMG-6 do Francisco e o resultado do assalto se algo der errado.',
  },
  {
    slot: 'Pré-Sunset / recepção do Y Hotel',
    when: 'Antes de pegar a carta na recepção.',
    why: 'Checkpoint final do Cap. 4 — o mais importante. Sunset emenda 6–7 missões até o Cap. 5.',
  },
]

export const goldenRule =
  'Os saves não recuperam prazos que já venceram: Bad Driver! (resolvido), Shayna (feita) e Collect Felipe\'s Gift (perdido) não voltam. O save de Sunset também não protege a LMG-6 — ela precisa ser pega durante VCIA Takedown, antes da van. Já o bloqueio de free roam de Sunset é temporário: dinheiro, armário de armas, veículos pessoais e coletáveis restantes continuam com você.'
