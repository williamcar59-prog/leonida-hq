import { useRef, useState } from 'react'
import { parseProfileJson } from '../lib/logic'
import { useProfile } from '../state/ProfileContext'

function todayStamp(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function Backup() {
  const { profile, replaceProfile, resetClean, resetAuthor } = useProfile()
  const [msg, setMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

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
        replaceProfile(parsed)
        flash('Backup importado com sucesso!')
      }
    }
    reader.onerror = () => flash('Erro ao ler o arquivo.')
    reader.readAsText(file)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="sec-head">
          <div>
            <p className="kicker">Seus dados, no seu controle</p>
            <h1 className="h1">Backup &amp; instalação</h1>
          </div>
          <span className={`pill ${profile.origin === 'autor' ? 'pill--warn' : 'pill--ok'}`}>
            {profile.origin === 'autor' ? 'Perfil de exemplo (autor)' : 'Meu save'}
          </span>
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
          catálogo) com bolsas e valores, lugares marcados no mapa, status das missões e perdíveis do Cap. 4, dinheiro,
          relação/perfis e o diário de saves. Tamanho atual: ≈ {(json.length / 1024).toFixed(1)} KB.
        </p>
      </section>

      <section className="card">
        <h2 className="h2">Começar do zero (para outra pessoa)</h2>
        <p className="small muted">
          Este app é compartilhável: quem abrir o link começa com o <strong>perfil de exemplo do autor</strong>{' '}
          (Cap. 4 em andamento, 16 carros na garagem, 20 bolsas). Para jogar do zero, use o botão abaixo: o roteiro
          começa no <strong>Capítulo 1</strong>, a garagem fica vazia (você adiciona seus carros) e o mapa sem marcações.
          Se já usava este navegador, continue de onde parou.
        </p>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => {
              if (
                window.confirm(
                  'Recomeçar do zero? Isso apaga TODO o progresso deste navegador (roteiro, garagem, mapa, missões, dinheiro e saves). Baixe um backup antes se quiser guardar.',
                )
              ) {
                resetClean()
                flash('Perfil limpo criado: roteiro começa no Capítulo 1 e a garagem está vazia. Bom jogo!')
              }
            }}
          >
            Recomeçar do zero (novo jogador)
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (window.confirm('Restaurar o perfil de exemplo do autor? O progresso atual deste navegador será trocado.')) {
                resetAuthor()
                flash('Perfil de exemplo restaurado.')
              }
            }}
          >
            Restaurar exemplo do autor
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
          Storage). Mapa: GTA VI Landmarks Data (CC BY 4.0) — map.gtadb.org e GTA VI Mapping Community, via
          gta6-game.org; atlas estático do mesmo mapa. Fotos de veículos © Rockstar Games, usadas para referência
          pessoal.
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
