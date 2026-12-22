import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { ProfileProvider, useProfile } from './state/ProfileContext'
import { TABS, tabFromHash } from './tabs'
import type { TabId } from './tabs'
import { countRoadmapSteps, roadmapSteps } from './data/roadmap'
import { SetupWizard } from './components/SetupWizard'
import { Dashboard } from './pages/Dashboard'
import { Roadmap } from './pages/Roadmap'
import { Missions } from './pages/Missions'
import { Missables } from './pages/Missables'
import { Progress100 } from './pages/Progress100'
import { Randy } from './pages/Randy'
import { Garage } from './pages/Garage'
import { Loot } from './pages/Loot'
import { Money } from './pages/Money'
import { FinalPrep } from './pages/FinalPrep'
import { Saves } from './pages/Saves'
import { Extras } from './pages/Extras'
import { Backup } from './pages/Backup'

// O mapa carrega sob demanda: os 981 lugares + lógica de pan/zoom ficam num chunk separado.
const MapPage = lazy(() => import('./pages/Map').then((m) => ({ default: m.MapPage })))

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
  const showSetup = !profile.setupDone || setupEditOpen
  const openSetup = () => setSetupEditOpen(true)
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null)
  const installRef = useRef<InstallPromptEvent | null>(null)

  useEffect(() => {
    const onHash = () => setTab(currentTab())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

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
        {tab === 'inicio' && <Dashboard onOpenSetup={openSetup} />}
        {tab === 'roteiro' && <Roadmap />}
        {tab === 'missoes' && <Missions />}
        {tab === 'perdiveis' && <Missables />}
        {tab === 'cem' && <Progress100 />}
        {tab === 'randy' && <Randy />}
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
        <SetupWizard firstRun={!profile.setupDone} onClose={() => setSetupEditOpen(false)} />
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
