import { useEffect, useRef, useState } from 'react'
import { checklistProgress } from '../data/progress100'
import { parseProfileJson } from '../lib/logic'
import { packProfile, transferCodeFromHash, transferUrl, unpackProfile } from '../lib/transfer'
import type { Profile } from '../types'
import { useProfile } from '../state/ProfileContext'

type TransferState =
  | { status: 'loading' }
  | { status: 'ok'; profile: Profile; codeLen: number }
  | { status: 'error'; message: string }

function todayStamp(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function Backup({ onOpenSetup }: { onOpenSetup: () => void }) {
  const { profile, replaceProfile, resetClean } = useProfile()
  const [msg, setMsg] = useState<string | null>(null)
  const [transfer, setTransfer] = useState<TransferState | null>(null)
  const [busyLink, setBusyLink] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  // Link de transferência: #/backup?perfil=<código> (o código vai no hash e nunca é enviado a servidor).
  useEffect(() => {
    let cancelled = false
    const apply = () => {
      const code = transferCodeFromHash(window.location.hash)
      if (!code) {
        setTransfer(null)
        return
      }
      setTransfer({ status: 'loading' })
      unpackProfile(code)
        .then((p) => {
          if (cancelled) return
          if (p) setTransfer({ status: 'ok', profile: p, codeLen: code.length })
          else
            setTransfer({
              status: 'error',
              message: 'Link inválido ou corrompido. Confira se copiou a URL inteira (o trecho depois de # também conta).',
            })
        })
        .catch(() => {
          if (cancelled) return
          setTransfer({ status: 'error', message: 'Não foi possível ler o link de transferência neste navegador.' })
        })
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => {
      cancelled = true
      window.removeEventListener('hashchange', apply)
    }
  }, [])

  const clearTransferHash = () => {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/backup`)
    window.dispatchEvent(new Event('hashchange'))
  }

  const importTransfer = () => {
    if (!transfer || transfer.status !== 'ok') return
    if (
      !window.confirm(
        'Substituir o progresso atual pelo backup recebido? O que você tem agora neste navegador será trocado.',
      )
    ) {
      return
    }
    replaceProfile({ ...transfer.profile, setupDone: true })
    clearTransferHash()
    flash('Backup recebido importado com sucesso!')
  }

  const copyTransferLink = async () => {
    setBusyLink(true)
    try {
      const code = await packProfile(profile)
      const url = transferUrl(window.location.origin, window.location.pathname, code)
      try {
        await navigator.clipboard.writeText(url)
        flash(
          `Link de transferência copiado (~${Math.max(1, Math.round(url.length / 1024))} KB). Abra em outro aparelho ou navegador e confirme a importação; o link vale como backup completo.`,
        )
      } catch {
        window.prompt('Copie o link de transferência:', url)
      }
    } catch {
      flash('Não foi possível gerar o link de transferência neste navegador.')
    } finally {
      setBusyLink(false)
    }
  }

  const flash = (text: string) => {
    setMsg(text)
    window.setTimeout(() => setMsg((cur) => (cur === text ? null : cur)), 3500)
  }

  const json = JSON.stringify(profile, null, 2)

  const exportDownload = () => {
    try {
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `leonida-hq-backup-${todayStamp()}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1500)
      flash('Backup baixado! Guarde o arquivo .json em local seguro.')
    } catch {
      flash('Não foi possível baixar o arquivo neste navegador.')
    }
  }

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(json)
      flash('JSON copiado para a área de transferência.')
    } catch {
      flash('Não foi possível copiar — use o botão de baixar.')
    }
  }

  const onImport = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const parsed = parseProfileJson(String(reader.result ?? ''))
      if (!parsed) {
        flash('Arquivo inválido: não é um backup do Leonida HQ.')
        return
      }
      if (
        window.confirm(
          'Substituir o progresso atual pelo backup importado? O que você tem agora neste navegador será trocado.',
        )
      ) {
        replaceProfile({ ...parsed, setupDone: true })
        flash('Backup importado com sucesso!')
      }
    }
    reader.onerror = () => flash('Erro ao ler o arquivo.')
    reader.readAsText(file)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="stack">
      {transfer && (
        <section
          className={`card transfer-card ${transfer.status === 'ok' ? 'card--ok' : transfer.status === 'error' ? 'card--warn' : ''}`}
          id="transfer-card"
          aria-live="polite"
        >
          {transfer.status === 'loading' && (
            <p className="small muted" style={{ margin: 0 }}>
              Lendo o link de transferência…
            </p>
          )}
          {transfer.status === 'error' && (
            <>
              <h2 className="h2">Link de transferência inválido</h2>
              <p className="small muted">{transfer.message}</p>
              <div className="row wrap" style={{ marginTop: 8 }}>
                <button type="button" className="btn btn--sm" onClick={clearTransferHash}>
                  Descartar link
                </button>
              </div>
            </>
          )}
          {transfer.status === 'ok' && (() => {
            const tp = transfer.profile
            const cem = checklistProgress(tp.checklist.counters, tp.checklist.checks)
            const stepsDone = Object.keys(tp.steps).length
            return (
              <>
                <div className="sec-head">
                  <div>
                    <p className="kicker">Backup recebido</p>
                    <h2 className="h2">Backup recebido por link</h2>
                  </div>
                  <span className="pill pill--info">{transfer.codeLen} caracteres</span>
                </div>
                <p className="small muted">
                  Resumo do save recebido: <strong>{stepsDone} de 147</strong> passos do roteiro,{' '}
                  <strong>{tp.myCars.length}</strong> carro{tp.myCars.length === 1 ? '' : 's'} na garagem,{' '}
                  <strong>{tp.randyDone.length}/22</strong> carros do Randy entregues e <strong>{cem.pct}%</strong> do
                  checklist de 100%.
                </p>
                <p className="small muted">
                  Nada foi alterado ainda: o backup só entra neste navegador quando você confirmar. Ao importar, ele
                  substitui o save atual.
                </p>
                <div className="row wrap" style={{ marginTop: 10 }}>
                  <button type="button" className="btn btn--brand" onClick={importTransfer}>
                    Importar este backup
                  </button>
                  <button type="button" className="btn btn--sm" onClick={clearTransferHash}>
                    Descartar
                  </button>
                </div>
              </>
            )
          })()}
        </section>
      )}

      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Seus dados, no seu controle</p>
            <h1 className="h1">Backup &amp; instalação</h1>
          </div>
          <span className="pill pill--ok">Meu save</span>
        </div>
        <p className="small muted">
          O Leonida HQ salva tudo <strong>no seu navegador</strong> (localStorage) — nada vai para servidor nenhum.
          Se você trocar de navegador, celular ou limpar os dados do navegador, o progresso não acompanha. Por isso:{' '}
          <strong>exporte um backup de vez em quando</strong>.
        </p>
        <div className="row wrap" style={{ marginTop: 12 }}>
          <button type="button" className="btn btn--brand" onClick={exportDownload}>
            ⬇ Baixar backup (.json)
          </button>
          <button type="button" className="btn" onClick={copyJson}>
            📋 Copiar JSON
          </button>
          <button
            type="button"
            className="btn"
            onClick={copyTransferLink}
            disabled={busyLink}
            title="Gera um link com o save compactado no próprio endereço (o trecho após # não vai para servidor nenhum)"
          >
            🔗 {busyLink ? 'Gerando link…' : 'Copiar link de transferência'}
          </button>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            ⬆ Importar backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => onImport(e.target.files?.[0])}
          />
        </div>
        {msg && (
          <div className="callout callout--ok" role="status" style={{ marginTop: 10 }}>
            {msg}
          </div>
        )}
        <p className="small muted" style={{ marginTop: 10 }}>
          O backup guarda: progresso do roteiro dos 5 capítulos, os carros da sua garagem (inclusive os adicionados do
          catálogo) com bolsas e valores, lugares marcados no mapa, carros do Randy entregues, status das missões e
          perdíveis de todos os capítulos, checklist de 100%, versão das novidades já vista, dinheiro, relação/perfis e
          o diário de saves. Tamanho atual: ≈ {(json.length / 1024).toFixed(1)} KB.
        </p>
        <p className="small muted" style={{ marginTop: 6 }}>
          <strong>Link de transferência:</strong> copia uma URL com o save comprimido (gzip + base64url) no trecho
          depois de <code>#</code> — ele não é enviado a servidor nenhum. Abra o link em outro aparelho/navegador para
          ver o resumo e confirmar a importação. Para guardar uma cópia duradoura, prefira o arquivo{' '}
          <strong>.json</strong>.
        </p>
      </section>

      <section className="card">
        <h2 className="h2">Configurar, recomeçar ou trocar de save</h2>
        <p className="small muted">
          Cada pessoa tem o <strong>próprio save</strong> neste navegador — nenhuma informação de outra pessoa aparece
          aqui. O botão <strong>Configurar meu save</strong> refaz as opções do assistente (capítulo/passo, carros,
          dinheiro, relação e perfis) sem mexer nas missões, perdíveis, checklist de 100%, no diário de saves nem no
          mapa. Já <strong>Recomeçar do zero</strong> apaga tudo deste navegador (inclusive checklist e novidades
          vistas) e abre a configuração de um save novo.
        </p>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <button type="button" className="btn btn--brand" onClick={onOpenSetup}>
            ⚙ Configurar meu save
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => {
              if (
                window.confirm(
                  'Recomeçar do zero? Isso apaga TODO o progresso deste navegador (roteiro, garagem, mapa, missões, dinheiro e saves) e abre a configuração de um save novo. Baixe um backup antes se quiser guardar.',
                )
              ) {
                resetClean()
                flash('Tudo zerado! Configure seu novo save na janela que abriu.')
              }
            }}
          >
            Recomeçar do zero (apagar este save)
          </button>
        </div>
      </section>

      <section className="card">
        <h2 className="h2">Instalar como aplicativo (PWA)</h2>
        <ul className="tips">
          <li>
            <strong>Android (Chrome/Edge):</strong> menu ⋮ → <em>Instalar aplicativo</em> ou <em>Adicionar à tela
            inicial</em>. Se aparecer o botão “Instalar” no topo do app, é só tocar nele.
          </li>
          <li>
            <strong>iPhone/iPad (Safari):</strong> Compartilhar 📤 → <em>Adicionar à Tela de Início</em>.
          </li>
          <li>
            <strong>PC (Chrome/Edge):</strong> ícone de instalar na barra de endereço, ou menu → <em>Instalar Leonida
            HQ</em>.
          </li>
          <li>
            Depois de instalado, abre em tela cheia e funciona <strong>offline</strong> — mas o progresso continua
            salvo no aparelho onde você está jogando.
          </li>
          <li>
            Quando sair uma versão nova, aparece um aviso no app com o botão <strong>Atualizar</strong>.
          </li>
        </ul>
      </section>

      <section className="card">
        <h2 className="h2">Sobre &amp; fontes</h2>
        <p className="small muted">
          <strong>Leonida HQ</strong> é um guia de fã, não oficial, sem vínculo com a Rockstar Games ou a Take-Two
          Interactive. Capítulos 1 a 5 baseados em guias de comunidade — PowerPyx, GTABase, gta6-game.org, IGN,
          ScreenRant, GameRant, The Tab, gta6.house, GamePowerUps, ShowGamer, RareThief, GTABoom, games.gg, Eurogamer,
          VULKK — e nos capítulos do vídeo do canal ClickBait GamePlay. Catálogo de veículos: GTABase (fotos e campo
          Storage). Mapa: imagem de base é o pôster “The Great State of Leonida” em alta resolução (fornecido pelo autor
          do projeto), tratado — moldura, grade, legenda, selo, título e bússola removidos — e alinhado aos 981 lugares
          do GTA VI Landmarks Data (CC BY 4.0) — map.gtadb.org e GTA VI Mapping Community, via gta6-game.org. Carros do
          Randy: gta.guide, Polygon, Guias GTA 6, Lootmapped, Complete GTA 6, GameRant e os marcadores “Randy’s
          request” do maps.gta.guide (GTABase); fotos dos carros do Randy: GTABase e gta.guide. Missões e perdíveis dos
          Capítulos 1 a 5: checklists e guias do gta6-game.org e PowerPyx; checklist de 100% e cofres: guias do
          gta6-game.org e gta6safecode.com (Donovan Banks &amp; Co. 0104). Fotos de veículos © Rockstar Games, usadas
          para referência pessoal.
        </p>
        <p className="small muted" style={{ marginTop: 8 }}>
          Nomes de missões, capacidades de porta-malas e valores podem mudar com atualizações do jogo — em caso de
          divergência, vale o que aparece na sua tela (WAiNK, lista de História, mapas). Versão do app:{' '}
          <strong>v{__VERSAO__}</strong> · build {__BUILD__}.
        </p>
      </section>
    </div>
  )
}
