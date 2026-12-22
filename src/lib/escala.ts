/**
 * Escala da interface (Ajuste de tela em Configurações).
 *
 * A escolha fica guardada só neste aparelho/navegador (localStorage): celular e PC
 * podem preferir tamanhos diferentes. Usa `zoom` em vez de `transform` para o conteúdo
 * refluir como se a tela fosse maior/menor, sem vazar para os lados.
 *
 * Também é aplicada no <head> do index.html antes do React (evita abrir no tamanho
 * errado e "pular" depois) e de novo em main.tsx antes do primeiro render.
 */
export const ESCALA_MIN = 80
export const ESCALA_MAX = 150
export const ESCALA_PADRAO = 100
export const ESCALA_PASSO = 5

export const ESCALA_KEY = 'leonida-hq:escala:v1'

/** Normaliza qualquer entrada para um múltiplo de 5 dentro de 80–150; inválido vira 100. */
export function normalizarEscala(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n) || n < ESCALA_MIN || n > ESCALA_MAX) return ESCALA_PADRAO
  return Math.round(n / ESCALA_PASSO) * ESCALA_PASSO
}

/** Lê o valor salvo; valor fora da faixa ou corrompido vira o padrão. */
export function lerEscala(): number {
  try {
    const raw = window.localStorage.getItem(ESCALA_KEY)
    if (raw === null) return ESCALA_PADRAO
    return normalizarEscala(raw)
  } catch {
    return ESCALA_PADRAO
  }
}

/** Aplica o zoom no elemento raiz sem gravar. Devolve o valor efetivamente aplicado. */
export function aplicarEscala(v: unknown): number {
  const n = normalizarEscala(v)
  document.documentElement.style.zoom = String(n / 100)
  return n
}

/** Aplica e grava neste aparelho. Sem localStorage, vale só até fechar a aba. */
export function salvarEscala(v: unknown): number {
  const n = aplicarEscala(v)
  try {
    window.localStorage.setItem(ESCALA_KEY, String(n))
  } catch {
    // armazenamento bloqueado/cheio: segue com o zoom aplicado na sessão
  }
  return n
}
