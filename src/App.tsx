import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { ProfileProvider, useProfile } from './state/ProfileContext'
import { TABS, tabFromHash } from './tabs'
import type { TabId } from './tabs'
import { countRoadmapSteps, roadmapSteps } from './data/roadmap'

// Cada aba carrega sob demanda: o bundle inicial fica só com o shell (cabeçalho, Início,
// contexto de perfil e assistente) e as páginas/dados entram em chunks próprios.
const SetupWizard = lazy(() => import('./components/SetupWizard').then((m) => ({ default: m.SetupWizard })))
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })))
const Roadmap = lazy(() => import('./pages/Roadmap').then((m) => ({ default: m.Roadmap })))
const Missions = lazy(() => import('./pages/Missions').then((m) => ({ default: m.Missions })))
const Missables = lazy(() => import('./pages/Missables').then((m) => ({ default: m.Missables })))
const Progress100 = lazy(() => import('./pages/Progress100').then((m) => ({ default: m.Progress100 })))
const Randy = lazy(() => import('./pages/Randy').then((m) => ({ default: m.Randy })))
const Hunts = lazy(() => import('./pages/Hunts').then((m) => ({ default: m.Hunts })))
const Fauna = lazy(() => import('./pages/Fauna').then((m) => ({ default: m.Fauna })))
const Challenges = lazy(() => import('./pages/Challenges').then((m) => ({ default: m.Challenges })))
const Garage = lazy(() => import('./pages/Garage').then((m) => ({ default: m.Garage })))
const Loot = lazy(() => import('./pages/Loot').then((m) => ({ default: m.Loot })))
const Money = lazy(() => import('./pages/Money').then((m) => ({ default: m.Money })))
const FinalPrep = lazy(() => import('./pages/FinalPrep').then((m) => ({ default: m.FinalPrep })))
const Saves = lazy(() => import('./pages/Saves').then((m) => ({ default: m.Saves })))
const Extras = lazy(() => import('./pages/Extras').then((m) => ({ default: m.Extras })))
const Backup = lazy(() => import('./pages/Backup').then((m) => ({ default: m.Backup })))

// O mapa carrega sob demanda: os 981 lugares + lógica de pan/zoom ficam num chunk separado.
const MapPage = lazy(() => import('./pages/Map').then((m) => ({ default: m.MapPage })))
// A busca global também carrega sob demanda (índice com lugares, missões, roteiro, cofres etc.).
const GlobalSearch = lazy(() => import('./components/GlobalSearch').then((m) => ({ default: m.GlobalSearch })))
// Menu rápido de códigos (🔐 no topo / Alt+K): carrega sob demanda só quando aberto.
const QuickCodes = lazy(() => import('./components/QuickCodes').then((m) => ({ default: m.QuickCodes })))

/** Link de transferência de save: #/backup?perfil=<código> (não abre o assistente na 1ª visita). */
function hasTransferHash(hash: string): boolean {
  return /^#\/backup\?/.test(hash) && /[?&]perfil=/.test(hash)
}

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function currentTab(): TabId {
  return tabFromHash(window.location.hash)
}

function Shell() {
  const { profile } = useProfile()
  const [tab, setTab] = useState<TabId>(() => currentTab())
  const [needRefresh, setNeedRefresh] = useState(false)
  const [offlineReady, setOfflineReady] = useState(false)
  const [canInstall, setCanInstall] = useState(false)
  // Primeira visita (perfil zerado, setupDone=false) abre o assistente sozinho;
  // o botão “Configurar meu save” abre o mesmo assistente em modo edição.
  const [setupEditOpen, setSetupEditOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [codesOpen, setCodesOpen] = useState(false)
  const [incomingTransfer, setIncomingTransfer] = useState(() => hasTransferHash(window.location.hash))
  const showSetup = (!profile.setupDone || setupEditOpen) && !incomingTransfer
  const openSetup = () => setSetupEditOpen(true)
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null)
  const installRef = useRef<InstallPromptEvent | null>(null)

  useEffect(() => {
    const onHash = () => {
      setTab(currentTab())
      setIncomingTransfer(hasTransferHash(window.location.hash))
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Atalhos: Ctrl/Cmd+K alterna a busca global, “/” abre a busca e Alt+K alterna o menu rápido de códigos.
  const canSearch = profile.setupDone && !setupEditOpen && !incomingTransfer
  useEffect(() => {
    if (!canSearch) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        setSearchOpen((open) => !open)
        return
      }
      const t = e.target as HTMLElement | null
      const tag = t?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable === true
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyK' && !typing) {
        e.preventDefault()
        setCodesOpen((open) => !open)
        return
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (typing) return
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [canSearch])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [tab])

  useEffect(() => {
    updateSWRef.current = registerSW({
      onNeedRefresh() {
        setNeedRefresh(true)
      },
      onOfflineReady() {
        setOfflineReady(true)
        window.setTimeout(() => setOfflineReady(false), 4000)
      },
    })
  }, [])

  // Procura atualização do service worker ao voltar para o app e a cada 30 min,
  // para o aviso de nova versão aparecer logo sem precisar recarregar no escuro.
  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== 'visible') return
      if (!('serviceWorker' in navigator)) return
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => reg?.update())
        .catch(() => {
          // offline ou sem registro ainda
        })
    }
    const timer = window.setInterval(check, 30 * 60 * 1000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [])

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      installRef.current = e as InstallPromptEvent
      setCanInstall(true)
    }
    const onInstalled = () => {
      installRef.current = null
      setCanInstall(false)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const install = async () => {
    const ev = installRef.current
    if (!ev) return
    try {
      await ev.prompt()
      await ev.userChoice
    } catch {
      // ignora
    }
    installRef.current = null
    setCanInstall(false)
  }

  const steps = countRoadmapSteps(roadmapSteps, profile.steps)

  return (
    <div className="app">
      <header className="top">
        <div className="top__inner">
          <a className="brand" href="#/inicio" aria-label="Leonida HQ — ir para o início">
            <span className="brand__mark" aria-hidden="true">
              LH
            </span>
            <span className="brand__txt">
              <span className="brand__title">Leonida HQ</span>
              <span className="brand__sub">GTA 6 · guia completo · Capítulos 1 a 5</span>
            </span>
          </a>
          <div className="top__right">
            {needRefresh && (
              <button
                type="button"
                className="top__update"
                onClick={() => updateSWRef.current?.(true)}
                aria-label="Nova versão disponível — atualizar agora"
                title="Nova versão disponível — atualizar agora"
              >
                ⟳ <span className="top__update-txt">Atualizar</span>
              </button>
            )}
            <button
              type="button"
              className="top__search"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar no guia (Ctrl+K ou /)"
              title="Buscar no guia (Ctrl+K ou /)"
            >
              <span aria-hidden="true">🔎</span>
              <span className="top__search-txt">Buscar</span>
              <kbd className="top__search-kbd">Ctrl K</kbd>
            </button>
            <button
              type="button"
              className="top__codes"
              onClick={() => setCodesOpen(true)}
              aria-label="Abrir menu rápido de códigos (Alt+K)"
              title="Códigos, cofres e senhas (Alt+K)"
            >
              <span aria-hidden="true">🔐</span>
              <span className="top__codes-txt">Códigos</span>
              <kbd className="top__codes-kbd">Alt K</kbd>
            </button>
            <span className="top__pill" title="Passos do roteiro concluídos (Capítulos 1 a 5)">
              {steps.done}/{steps.total}
            </span>
            {canInstall && (
              <button type="button" className="top__install" onClick={install}>
                Instalar
              </button>
            )}
          </div>
        </div>
        <nav className="nav" aria-label="Seções do app">
          {TABS.map((t) => (
            <a
              key={t.id}
              href={`#/${t.id}`}
              className={tab === t.id ? 'is-active' : ''}
              aria-current={tab === t.id ? 'page' : undefined}
            >
              {t.label}
            </a>
          ))}
        </nav>
      </header>

      <main className="shell">
        <Suspense
          fallback={
            <section className="card">
              <p className="muted">Carregando…</p>
            </section>
          }
        >
          {tab === 'inicio' && (
            <Dashboard
              onOpenSetup={openSetup}
              onOpenSearch={() => setSearchOpen(true)}
              canInstall={canInstall}
              onInstall={install}
            />
          )}
          {tab === 'roteiro' && <Roadmap />}
          {tab === 'missoes' && <Missions />}
          {tab === 'perdiveis' && <Missables />}
          {tab === 'cem' && <Progress100 />}
          {tab === 'desafios' && <Challenges />}
          {tab === 'randy' && <Randy />}
          {tab === 'cacas' && <Hunts />}
          {tab === 'fauna' && <Fauna />}
          {tab === 'mapa' && (
            <Suspense
              fallback={
                <section className="card">
                  <p className="muted">Carregando mapa de Leonida…</p>
                </section>
              }
            >
              <MapPage />
            </Suspense>
          )}
          {tab === 'garagem' && <Garage />}
          {tab === 'loot' && <Loot />}
          {tab === 'dinheiro' && <Money />}
          {tab === 'final' && <FinalPrep />}
          {tab === 'saves' && <Saves />}
          {tab === 'extras' && <Extras />}
          {tab === 'backup' && <Backup onOpenSetup={openSetup} />}
        </Suspense>
      </main>

      <footer className="footer">
        <p>
          <strong>Leonida HQ</strong> · guia de fã, não oficial — sem vínculo com Rockstar Games ou Take-Two
          Interactive. Dados salvos só neste navegador; exporte um backup na aba Backup.
        </p>
        <p className="footer__ver">
          v{__VERSAO__} · build {__BUILD__}
        </p>
      </footer>

      {showSetup && (
        <Suspense fallback={null}>
          <SetupWizard firstRun={!profile.setupDone} onClose={() => setSetupEditOpen(false)} />
        </Suspense>
      )}

      {searchOpen && (
        <Suspense
          fallback={
            <div className="search-overlay" role="status" aria-live="polite">
              <div className="search-dialog">
                <p className="small muted search-loading">Carregando busca…</p>
              </div>
            </div>
          }
        >
          <GlobalSearch onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}

      {codesOpen && (
        <Suspense
          fallback={
            <div className="search-overlay" role="status" aria-live="polite">
              <div className="search-dialog">
                <p className="small muted search-loading">Carregando códigos…</p>
              </div>
            </div>
          }
        >
          <QuickCodes onClose={() => setCodesOpen(false)} />
        </Suspense>
      )}

      {(needRefresh || offlineReady) && (
        <div className="toast-wrap" role="status" aria-live="polite">
          {needRefresh ? (
            <>
              <span>Nova versão disponível.</span>
              <button
                type="button"
                className="btn btn--sm btn--brand"
                onClick={() => updateSWRef.current?.(true)}
              >
                Atualizar
              </button>
              <button type="button" className="btn btn--sm" onClick={() => setNeedRefresh(false)}>
                Depois
              </button>
            </>
          ) : (
            <span>Pronto para usar offline. ✓</span>
          )}
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <ProfileProvider>
      <Shell />
    </ProfileProvider>
  )
}
