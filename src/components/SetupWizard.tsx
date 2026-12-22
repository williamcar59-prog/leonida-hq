import { useEffect, useMemo, useRef, useState } from 'react'
import { allCarsById, resolveMyCars } from '../data/allCars'
import { makeCleanProfile } from '../data/seed'
import { roadmapChapters, roadmapSteps, stepsOfChapter, totalRoadmapSteps } from '../data/roadmap'
import { APPROVED_PROFILES, PROFILE_KINDS, fmtUSD, parseProfileJson } from '../lib/logic'
import { buildSetupProfile, initialSetupFromProfile, stepsUpTo } from '../lib/setup'
import type { SetupConfig } from '../lib/setup'
import type { ProfileKind } from '../types'
import { useProfile } from '../state/ProfileContext'
import { MoneyInput } from './MoneyInput'
import { CarPicker } from './CarPicker'

type Step = 'welcome' | 'chapter' | 'garage' | 'extras'

const STEP_LABELS = ['Capítulo e roteiro', 'Garagem', 'Dinheiro e final']

function blankConfig(): SetupConfig {
  return {
    chapter: 1,
    lastStepKey: null,
    myCars: [],
    money: { cash: 0, checking: 0, savings: 0, fee75Paid: false, reserve150: false },
    relationship: {
      level: 1,
      itADateDone: false,
      datesDone: false,
      jasonProfile: 'Professional',
      luciaProfile: 'Professional',
    },
  }
}

interface SetupWizardProps {
  /** true = primeira visita (perfil zerado). false = aberto depois pelo botão “Configurar meu save”. */
  firstRun: boolean
  onClose: () => void
}

export function SetupWizard({ firstRun, onClose }: SetupWizardProps) {
  const { profile, replaceProfile } = useProfile()
  const [step, setStep] = useState<Step>(firstRun ? 'welcome' : 'chapter')
  const [draft, setDraft] = useState<SetupConfig>(() => (firstRun ? blankConfig() : initialSetupFromProfile(profile)))
  const [pickerOpen, setPickerOpen] = useState(false)
  const [importMsg, setImportMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const skipToClean = () => {
    if (firstRun) replaceProfile({ ...profile, setupDone: true })
    onClose()
  }
  const skipRef = useRef(skipToClean)
  skipRef.current = skipToClean

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !pickerOpen) skipRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [pickerOpen])

  const stepIndex = step === 'chapter' ? 1 : step === 'garage' ? 2 : step === 'extras' ? 3 : 0

  const chapterList = useMemo(() => stepsOfChapter(draft.chapter), [draft.chapter])
  const doneSteps = useMemo(() => stepsUpTo(draft.chapter, draft.lastStepKey), [draft.chapter, draft.lastStepKey])
  const doneCount = Object.keys(doneSteps).length
  const lastStep = draft.lastStepKey ? roadmapSteps.find((s) => s.key === draft.lastStepKey) ?? null : null
  const activeChapter = roadmapChapters.find((c) => c.n === draft.chapter) ?? roadmapChapters[0]
  const selectedCars = useMemo(() => resolveMyCars(draft.myCars), [draft.myCars])

  const finishZero = () => {
    replaceProfile({ ...makeCleanProfile(), setupDone: true })
    onClose()
  }

  const saveConfig = () => {
    replaceProfile(buildSetupProfile(profile, draft))
    onClose()
  }

  const onImport = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const parsed = parseProfileJson(String(reader.result ?? ''))
      if (!parsed) {
        setImportMsg('Arquivo inválido: não parece ser um backup do Leonida HQ.')
        return
      }
      replaceProfile({ ...parsed, setupDone: true })
      onClose()
    }
    reader.onerror = () => {
      setImportMsg('Não foi possível ler o arquivo. Tente de novo.')
    }
    reader.readAsText(file)
    if (fileRef.current) fileRef.current.value = ''
  }

  const title =
    step === 'welcome'
      ? 'Bem-vindo ao Leonida HQ'
      : step === 'chapter'
        ? 'Onde você está no roteiro?'
        : step === 'garage'
          ? 'Quais carros você já tem?'
          : 'Dinheiro, relação e perfis'

  const primaryLabel = firstRun ? 'Salvar e começar' : 'Salvar configuração'

  return (
    <div className="setup-overlay" role="dialog" aria-modal="true" aria-labelledby="setup-title">
      <div className={`setup ${step === 'welcome' ? 'setup--welcome' : ''}`}>
        <header className="setup__head">
          <div className="setup__brand">
            <span className="brand__mark" aria-hidden="true">
              LH
            </span>
            <div>
              <p className="kicker">{firstRun ? 'Primeiro acesso · seu save começa zerado' : 'Configurar meu save'}</p>
              <h2 className="h2" id="setup-title">
                {title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            className="picker__close"
            onClick={skipToClean}
            aria-label={firstRun ? 'Fechar e começar do zero' : 'Fechar sem alterar'}
          >
            ✕
          </button>
        </header>

        {step !== 'welcome' && (
          <div className="setup__steps" aria-label={`Etapa ${stepIndex} de 3`}>
            {STEP_LABELS.map((label, i) => {
              const n = i + 1
              return (
                <span
                  key={label}
                  className={`setup__step ${n === stepIndex ? 'is-active' : ''} ${n < stepIndex ? 'is-done' : ''}`}
                >
                  <b aria-hidden="true">{n < stepIndex ? '✓' : n}</b> {label}
                </span>
              )
            })}
          </div>
        )}

        <div className="setup__body">
          {step === 'welcome' && (
            <>
              <p className="small muted">
                Este app <strong>não mostra o save de ninguém</strong>: ao abrir pela primeira vez, tudo começa zerado.
                Conte só o que quiser do <strong>seu</strong> jogo — o progresso fica salvo neste navegador e você pode
                mudar tudo depois nas abas do app.
              </p>

              <div className="setup-opts">
                <div className="setup-opt">
                  <span className="setup-opt__icon" aria-hidden="true">
                    🆕
                  </span>
                  <div className="setup-opt__body">
                    <h3>Novo jogo — começar do zero</h3>
                    <p>
                      Perfil limpo: roteiro no <strong>Capítulo 1</strong>, garagem vazia e dinheiro zerado. Você
                      adiciona os carros e marca cada passo conforme joga.
                    </p>
                  </div>
                  <button type="button" className="btn btn--brand" onClick={finishZero}>
                    Começar do zero
                  </button>
                </div>

                <div className="setup-opt">
                  <span className="setup-opt__icon" aria-hidden="true">
                    🎮
                  </span>
                  <div className="setup-opt__body">
                    <h3>Já estou jogando</h3>
                    <p>
                      Informe o capítulo e o passo em que está, os carros que já tem, o dinheiro na Family Savings e a
                      relação/perfis. O app marca o que ficou para trás e deixa o resto pendente.
                    </p>
                  </div>
                  <button type="button" className="btn btn--brand" onClick={() => setStep('chapter')}>
                    Configurar meu save
                  </button>
                </div>

                <div className="setup-opt">
                  <span className="setup-opt__icon" aria-hidden="true">
                    📥
                  </span>
                  <div className="setup-opt__body">
                    <h3>Importar backup (.json)</h3>
                    <p>
                      Já usava o Leonida HQ em outro aparelho ou navegador? Restaure aqui o arquivo exportado em
                      Configurações → Backup do save.
                    </p>
                  </div>
                  <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
                    Importar backup
                  </button>
                </div>
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(e) => onImport(e.target.files?.[0])}
              />
              {importMsg && (
                <div className="callout callout--warn" role="status" style={{ marginTop: 10 }}>
                  {importMsg}
                </div>
              )}

              <p className="small muted" style={{ marginTop: 12 }}>
                Tudo fica salvo <strong>só neste navegador</strong> (nada vai para servidor). Para trocar de aparelho ou
                guardar uma cópia, exporte um backup na aba <a href="#/backup">Backup</a>.
              </p>
            </>
          )}

          {step === 'chapter' && (
            <>
              <p className="small muted">
                Escolha o capítulo em que você está e, se quiser, até qual passo já chegou. Os capítulos anteriores são
                marcados como concluídos automaticamente — depois você ajusta passo a passo na aba{' '}
                <a href="#/roteiro">Roteiro</a>.
              </p>

              {!firstRun && (
                <div className="callout callout--warn" style={{ marginBottom: 10 }}>
                  Configurar o save <strong>recria</strong> o roteiro, a garagem (mantendo as bolsas dos carros que
                  ficarem), o dinheiro e o final a partir das opções abaixo. Missões, perdíveis, checklist de 100%,
                  diário de saves e marcações do mapa continuam como estão.
                </div>
              )}

              <div className="setup__label">Capítulo atual</div>
              <div className="setup-chaps" role="group" aria-label="Capítulo atual">
                {roadmapChapters.map((c) => {
                  const active = draft.chapter === c.n
                  const total = stepsOfChapter(c.n).length
                  return (
                    <button
                      type="button"
                      key={c.n}
                      className={`setup-chap ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => setDraft((d) => ({ ...d, chapter: c.n, lastStepKey: null }))}
                    >
                      <span className="setup-chap__n">Cap. {c.n}</span>
                      <span className="setup-chap__t">{c.title}</span>
                      <span className="setup-chap__c">{total} passos</span>
                    </button>
                  )
                })}
              </div>

              <label className="field" style={{ marginTop: 12 }}>
                <span>Último passo concluído no Cap. {draft.chapter}</span>
                <select
                  value={draft.lastStepKey ?? ''}
                  onChange={(e) => setDraft((d) => ({ ...d, lastStepKey: e.target.value || null }))}
                  aria-label={`Último passo concluído no Capítulo ${draft.chapter}`}
                >
                  <option value="">Nenhum passo deste capítulo ainda</option>
                  {chapterList.map((s) => (
                    <option value={s.key} key={s.key}>
                      {s.n}. {s.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="callout callout--ok" style={{ marginTop: 12 }}>
                <strong>
                  {doneCount} de {totalRoadmapSteps} passos
                </strong>{' '}
                marcados como concluídos.
                {doneCount === 0 ? (
                  <> Você começa do zero, no passo 1 do Capítulo 1 (Gone Fishing).</>
                ) : lastStep ? (
                  <>
                    {' '}
                    Capítulos anteriores completos + Cap. {draft.chapter} até <strong>{lastStep.n}. {lastStep.title}</strong>.
                  </>
                ) : (
                  <> Capítulos anteriores completos; o Cap. {draft.chapter} ({activeChapter.title}) começa do primeiro passo.</>
                )}
              </div>

              <div className="setup__foot">
                {firstRun ? (
                  <button type="button" className="btn" onClick={() => setStep('welcome')}>
                    ← Voltar
                  </button>
                ) : (
                  <button type="button" className="btn" onClick={onClose}>
                    Cancelar
                  </button>
                )}
                <button type="button" className="btn btn--brand" onClick={() => setStep('garage')}>
                  Continuar → Garagem
                </button>
              </div>
            </>
          )}

          {step === 'garage' && (
            <>
              <p className="small muted">
                Opcional — você pode adicionar ou remover carros depois na aba <a href="#/garagem">Garagem</a>. Cada
                veículo entra com <strong>foto</strong>, ano, classe e a <strong>capacidade de porta-malas</strong> já
                preenchida; as bolsas e os valores você marca quando quiser.
              </p>

              <div className="row wrap" style={{ marginTop: 10, alignItems: 'center' }}>
                <button type="button" className="btn btn--brand" onClick={() => setPickerOpen(true)}>
                  ＋ Escolher carros no catálogo
                </button>
                <span className="small muted">
                  {draft.myCars.length} carro{draft.myCars.length === 1 ? '' : 's'} selecionado
                  {draft.myCars.length === 1 ? '' : 's'}
                </span>
              </div>

              {selectedCars.length === 0 ? (
                <p className="small muted empty" style={{ marginTop: 10 }}>
                  Nenhum carro selecionado por enquanto. Se ainda não tem carros, é só continuar.
                </p>
              ) : (
                <ul className="setup-cars">
                  {selectedCars.map((c) => (
                    <li className="setup-car" key={c.id}>
                      <img
                        src={`${import.meta.env.BASE_URL}${c.image}`}
                        alt=""
                        width={84}
                        height={48}
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="setup-car__body">
                        <strong>{c.name}</strong>
                        <span>
                          {c.official}
                          {c.year > 0 ? ` · ${c.year}` : ''}
                        </span>
                      </div>
                      <span className={`badge-inline badge-inline--${c.capacity}`}>
                        {c.capacity > 0 ? `${c.capacity} malas` : 'sem porta-malas'}
                      </span>
                      <button
                        type="button"
                        className="btn btn--sm btn--danger"
                        onClick={() => setDraft((d) => ({ ...d, myCars: d.myCars.filter((id) => id !== c.id) }))}
                        aria-label={`Remover ${c.name} da seleção`}
                      >
                        Remover
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {draft.myCars.some((id) => !allCarsById[id]) && (
                <p className="small muted">Alguns itens desconhecidos serão ignorados ao salvar.</p>
              )}

              <div className="setup__foot">
                <button type="button" className="btn" onClick={() => setStep('chapter')}>
                  ← Voltar
                </button>
                <button type="button" className="btn btn--brand" onClick={() => setStep('extras')}>
                  Continuar → Dinheiro e final
                </button>
              </div>
            </>
          )}

          {step === 'extras' && (
            <>
              <p className="small muted">
                Opcional — tudo isto pode ser ajustado depois nas abas <a href="#/dinheiro">Dinheiro</a> e{' '}
                <a href="#/final">Final</a>. Se ainda está no começo do jogo, pode deixar os valores zerados.
              </p>

              <h3 className="setup__sub">Dinheiro</h3>
              <div className="money-grid">
                <label className="field">
                  <span>Em espécie (carteira)</span>
                  <MoneyInput
                    value={draft.money.cash}
                    prefix
                    ariaLabel="Dinheiro em espécie"
                    onCommit={(v) => setDraft((d) => ({ ...d, money: { ...d.money, cash: v } }))}
                  />
                </label>
                <label className="field">
                  <span>Conta corrente (BuckMe)</span>
                  <MoneyInput
                    value={draft.money.checking}
                    prefix
                    ariaLabel="Saldo da conta corrente"
                    onCommit={(v) => setDraft((d) => ({ ...d, money: { ...d.money, checking: v } }))}
                  />
                </label>
                <label className="field">
                  <span>Family Savings (poupança) ⭐</span>
                  <MoneyInput
                    value={draft.money.savings}
                    prefix
                    ariaLabel="Saldo do Family Savings"
                    onCommit={(v) => setDraft((d) => ({ ...d, money: { ...d.money, savings: v } }))}
                  />
                </label>
              </div>
              <ul className="checklist" style={{ marginTop: 10 }}>
                <li>
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={draft.money.fee75Paid}
                      onChange={(e) => setDraft((d) => ({ ...d, money: { ...d.money, fee75Paid: e.target.checked } }))}
                    />
                    <span>
                      <strong>Taxa do Abe no Cap. 4 já paga (US$ 75.000)</strong>
                    </span>
                  </label>
                </li>
                <li>
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={draft.money.reserve150}
                      onChange={(e) => setDraft((d) => ({ ...d, money: { ...d.money, reserve150: e.target.checked } }))}
                    />
                    <span>
                      <strong>Reserva de US$ 150.000 para o Cap. 5 separada</strong>
                    </span>
                  </label>
                </li>
              </ul>

              <h3 className="setup__sub">Relação do casal</h3>
              <div className="seg" role="group" aria-label="Nível de relação">
                {([1, 2, 3, 4] as const).map((lvl) => (
                  <button
                    type="button"
                    key={lvl}
                    className={`seg__btn ${draft.relationship.level === lvl ? 'is-active' : ''}`}
                    aria-pressed={draft.relationship.level === lvl}
                    onClick={() => setDraft((d) => ({ ...d, relationship: { ...d.relationship, level: lvl } }))}
                  >
                    {lvl}/4{lvl === 4 ? ' ♥' : ''}
                  </button>
                ))}
              </div>
              <p className="small muted" style={{ marginTop: 6 }}>
                Nível {draft.relationship.level}/4 — a meta do melhor final é <strong>4/4 Hot Together</strong>.
              </p>

              <h3 className="setup__sub">Perfil Criminal</h3>
              <div className="money-grid">
                <label className="field">
                  <span>Perfil do Jason</span>
                  <select
                    value={draft.relationship.jasonProfile}
                    aria-label="Perfil criminal do Jason"
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        relationship: { ...d.relationship, jasonProfile: e.target.value as ProfileKind },
                      }))
                    }
                  >
                    {PROFILE_KINDS.map((p) => (
                      <option value={p} key={p}>
                        {p}
                        {APPROVED_PROFILES.includes(p) ? ' ✓' : ''}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Perfil da Lucia</span>
                  <select
                    value={draft.relationship.luciaProfile}
                    aria-label="Perfil criminal da Lucia"
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        relationship: { ...d.relationship, luciaProfile: e.target.value as ProfileKind },
                      }))
                    }
                  >
                    {PROFILE_KINDS.map((p) => (
                      <option value={p} key={p}>
                        {p}
                        {APPROVED_PROFILES.includes(p) ? ' ✓' : ''}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="callout" style={{ marginTop: 12 }}>
                <strong>Resumo do seu save:</strong> {doneCount} de {totalRoadmapSteps} passos · {draft.myCars.length}{' '}
                carro{draft.myCars.length === 1 ? '' : 's'} · {fmtUSD(draft.money.savings)} na Family Savings · relação{' '}
                {draft.relationship.level}/4 · Jason {draft.relationship.jasonProfile} · Lucia{' '}
                {draft.relationship.luciaProfile}.
              </div>

              <div className="setup__foot">
                <button type="button" className="btn" onClick={() => setStep('garage')}>
                  ← Voltar
                </button>
                <button type="button" className="btn btn--brand" onClick={saveConfig}>
                  {primaryLabel}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {pickerOpen && (
        <CarPicker
          onClose={() => setPickerOpen(false)}
          selectedIds={draft.myCars}
          onPick={(id) => setDraft((d) => (d.myCars.includes(id) ? d : { ...d, myCars: [...d.myCars, id] }))}
          heading="Escolher meus carros"
          subheading="Toque em Adicionar para incluir o veículo no seu save. Para tirar um carro, feche esta lista e use Remover."
          selectedLabel="selecionados para o seu save"
        />
      )}
    </div>
  )
}
