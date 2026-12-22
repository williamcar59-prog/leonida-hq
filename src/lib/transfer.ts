import type { Profile } from '../types'
import { validateProfile } from './logic'

const PREFIX_GZIP = '1'
const PREFIX_RAW = '0'
const MAX_CODE_LEN = 120_000
const MAX_RAW_BYTES = 400_000

/** Codifica bytes em base64url (sem padding, seguro para o hash da URL). */
export function bytesToB64Url(bytes: Uint8Array): string {
  let bin = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

export function b64UrlToBytes(s: string): Uint8Array | null {
  if (!s || !/^[A-Za-z0-9_-]+$/.test(s)) return null
  try {
    const pad = (4 - (s.length % 4)) % 4
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(pad))
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  } catch {
    return null
  }
}

async function transformBytes(
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const body = new Blob([copy]).stream().pipeThrough(stream)
  return new Uint8Array(await new Response(body).arrayBuffer())
}

/**
 * Empacota o perfil para transferência por link: JSON → gzip → base64url.
 * Usa `CompressionStream` quando disponível e cai para `0.` (JSON puro em base64url) se não houver.
 * Formato: `<versão>.<payload>` (ex.: `1.H4sIA...`).
 */
export async function packProfile(profile: Profile): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(profile))
  if (typeof CompressionStream !== 'undefined') {
    try {
      const zipped = await transformBytes(raw, new CompressionStream('gzip'))
      return `${PREFIX_GZIP}.${bytesToB64Url(zipped)}`
    } catch {
      // cai no formato sem compressão
    }
  }
  return `${PREFIX_RAW}.${bytesToB64Url(raw)}`
}

/** Desempacota o código de um link de transferência e valida o perfil (saneando campos inválidos). */
export async function unpackProfile(code: string): Promise<Profile | null> {
  const trimmed = code.trim()
  if (!trimmed || trimmed.length > MAX_CODE_LEN) return null
  const dot = trimmed.indexOf('.')
  if (dot !== 1) return null
  const prefix = trimmed.slice(0, 1)
  const bytes = b64UrlToBytes(trimmed.slice(2))
  if (!bytes || bytes.length > MAX_RAW_BYTES) return null

  try {
    let jsonBytes: Uint8Array
    if (prefix === PREFIX_GZIP) {
      if (typeof DecompressionStream === 'undefined') return null
      jsonBytes = await transformBytes(bytes, new DecompressionStream('gzip'))
    } else if (prefix === PREFIX_RAW) {
      jsonBytes = bytes
    } else {
      return null
    }
    if (jsonBytes.length > MAX_RAW_BYTES) return null
    const parsed: unknown = JSON.parse(new TextDecoder().decode(jsonBytes))
    return validateProfile(parsed)
  } catch {
    return null
  }
}

/** Extrai o código `perfil=` do hash (ex.: `#/backup?perfil=1.xxx`). */
export function transferCodeFromHash(hash: string): string | null {
  const m = /[?&]perfil=([^&]+)/.exec(hash)
  if (!m) return null
  try {
    return decodeURIComponent(m[1])
  } catch {
    return m[1]
  }
}

/** Monta a URL completa de transferência (o hash não é enviado a servidor nenhum). */
export function transferUrl(origin: string, pathname: string, code: string): string {
  return `${origin}${pathname}#/backup?perfil=${code}`
}
