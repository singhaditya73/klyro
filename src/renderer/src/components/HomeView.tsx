import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Brain,
  CircleDollarSign,
  Clock,
  Cpu,
  FileText,
  Keyboard,
  MessageSquare,
  ShieldCheck,
  Zap
} from 'lucide-react'
import type { AppSettings, DataSummary, ProviderId, ProviderStatus, ProviderUsageRow } from '@shared/types'
import { Badge, EmptyState, Group, Loading, PageHeader, StatusDot } from './ui'
import { BrandIcon } from './BrandIcon'
import {
  type CliInfo,
  type LocalAgentInfo,
  isLocalProvider,
  providerState
} from '../lib/providers'
import { useProviderHealth } from '../hooks/useProviderHealth'
import type { Route } from '../hooks/useHashRoute'

/**
 * The dashboard.
 *
 * It answers three questions in one screen: can I ask something right now,
 * what is Klyro using to answer, and what does it already know. Everything
 * here is measured — a key that is saved, a service that answered, a document
 * that was indexed. Nothing is estimated and nothing is invented.
 */

interface InterviewSummary {
  id: string
  company: string
  role: string
  startedAt: number
  questionCount: number
  answeredCount: number
  progress: number
  preview: string
  ephemeral: boolean
}

export function HomeView({ onNavigate }: { onNavigate: (route: Route) => void }): React.ReactNode {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [providers, setProviders] = useState<ProviderStatus[]>([])
  const [agents, setAgents] = useState<LocalAgentInfo[]>([])
  const [clis, setClis] = useState<CliInfo[]>([])
  const [data, setData] = useState<DataSummary | null>(null)
  const [sessions, setSessions] = useState<InterviewSummary[] | null>(null)
  const [shortcut, setShortcut] = useState('CommandOrControl+Shift+Space')
  const [usageRows, setUsageRows] = useState<ProviderUsageRow[]>([])
  const [error, setError] = useState<string | null>(null)

  /**
   * Load the dashboard.
   *
   * Every part is loaded on its own: one provider that cannot be reached must
   * not leave the whole page empty. What failed is said out loud, so an empty
   * list is never mistaken for "nothing is connected".
   */
  const load = useCallback(async (): Promise<void> => {
    const failures: string[] = []
    const [next, list, local, programs, summary, usage] = await Promise.all([
      window.klyro.getSettings().catch((caught) => {
        failures.push(`settings: ${(caught as Error).message}`)
        return null
      }),
      window.klyro.listProviders().catch((caught) => {
        failures.push(`providers: ${(caught as Error).message}`)
        return [] as ProviderStatus[]
      }),
      window.klyro.localAgentsDetect().catch((caught) => {
        failures.push(`local services: ${(caught as Error).message}`)
        return [] as LocalAgentInfo[]
      }),
      window.klyro.localAgentClis().catch((caught) => {
        failures.push(`agents: ${(caught as Error).message}`)
        return [] as CliInfo[]
      }),
      window.klyro.dataSummary().catch((caught) => {
        failures.push(`what Klyro knows: ${(caught as Error).message}`)
        return null
      }),
      window.klyro.usageRows().catch(() => [] as ProviderUsageRow[])
    ])
    if (next) {
      setSettings(next)
      setShortcut(next.toggleShortcut || 'CommandOrControl+Shift+Space')
    }
    setProviders(list)
    setAgents(local)
    setClis(programs)
    setData(summary)
    setUsageRows(usage || [])
    setError(failures.length > 0 ? failures.join(' · ') : null)
  }, [])

  useEffect(() => {
    void load()
    const unsubscribe = window.klyro.onSettingsChanged?.(() => {
      void load()
    })
    return () => {
      unsubscribe?.()
    }
  }, [load])

  // Recent activity only when there is some: the history may be off, and the
  // interviews may be ephemeral.
  useEffect(() => {
    if (!data || data.interviews === 0) {
      setSessions([])
      return
    }
    let cancelled = false
    void window.klyro
      .interviewsList({})
      .then((all) => {
        if (!cancelled) setSessions((all ?? []).slice(0, 4))
      })
      .catch(() => {
        if (!cancelled) setSessions([])
      })
    return () => {
      cancelled = true
    }
  }, [data])

  // The local providers are asked directly: a port scan cannot tell whether
  // the server the user pointed at is answering.
  const baseUrls = useMemo(() => {
    const map: Partial<Record<string, string>> = {}
    for (const [id, provider] of Object.entries(settings?.providers ?? {})) {
      map[id] = provider?.baseUrl ?? ''
    }
    return map
  }, [settings])
  const { health } = useProviderHealth(baseUrls as Partial<Record<ProviderId, string>>)

  const active = useMemo(
    () => providers.find((provider) => provider.id === settings?.activeProvider) ?? null,
    [providers, settings]
  )
  const activeState = active ? providerState(active, agents, clis, health[active.id]) : null
  const activeModel =
    (settings?.activeProvider && settings.providers[settings.activeProvider]?.model) ||
    (settings?.activeProvider && settings.providers[settings.activeProvider]?.fastModel) ||
    active?.model ||
    ''

  const connected = useMemo(
    () => providers.filter((provider) => {
      const state = providerState(provider, agents, clis, health[provider.id])
      return state.state === 'ready' || state.state === 'running'
    }),
    [agents, clis, health, providers]
  )
  const notConnected = useMemo(
    () => providers.filter((provider) => !connected.includes(provider)),
    [connected, providers]
  )

  const nothingConfigured = connected.length === 0
  const localCount = connected.filter((provider) => isLocalProvider(provider.id)).length
  const hostedCount = connected.length - localCount

  const totalSpend = useMemo(
    () => usageRows.reduce((sum, r) => sum + (r.estimatedSpendUsd || 0), 0),
    [usageRows]
  )
  const totalTokens = useMemo(
    () => usageRows.reduce((sum, r) => sum + (r.totalTokens || 0), 0),
    [usageRows]
  )
  const totalInTokens = useMemo(
    () => usageRows.reduce((sum, r) => sum + (r.inputTokens || 0), 0),
    [usageRows]
  )
  const totalOutTokens = useMemo(
    () => usageRows.reduce((sum, r) => sum + (r.outputTokens || 0), 0),
    [usageRows]
  )
  const totalRequests = useMemo(
    () => usageRows.reduce((sum, r) => sum + (r.requests || 0), 0),
    [usageRows]
  )

  const formattedKeys = useMemo(() => {
    const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform)
    const raw = shortcut || 'CommandOrControl+Shift+Space'
    const parts = raw.split('+').map((p) => p.trim())
    return parts.map((part) => {
      if (part === 'CommandOrControl') return isMac ? '⌘' : 'Ctrl'
      if (part === 'Control') return isMac ? '⌃' : 'Ctrl'
      if (part === 'Shift') return isMac ? '⇧' : 'Shift'
      if (part === 'Alt') return isMac ? '⌥' : 'Alt'
      return part
    })
  }, [shortcut])

  const formatTokens = (n: number): string => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`
    return n.toLocaleString()
  }

  const formatSpend = (usd: number): string => {
    if (usd === 0) return '$0.00'
    if (usd < 0.01) return `$${usd.toFixed(4)}`
    return `$${usd.toFixed(2)}`
  }

  return (
    <>
      <PageHeader
        title="Klyro"
        description="A meeting assistant that answers in place, with the models you already have. Press the hotkey when a question lands."
      />

      {error && (
        <div className="notice notice--error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* The readiness register: the one thing this page must say. */}
      <section className="console" aria-label="Assistant status">
        <div className="console__main">
          <div className="console__state-row">
            <span
              className={`console__led${activeState?.tone === 'ok' ? ' console__led--live' : ''}`}
              aria-hidden="true"
            />
            <span className="console__state">Ready to answer</span>
            {activeState && (
              <Badge tone={activeState.tone === 'ok' ? 'ok' : activeState.tone === 'warn' ? 'warn' : 'idle'}>
                <StatusDot state={activeState.tone === 'ok' ? 'ok' : activeState.tone === 'warn' ? 'warn' : 'idle'} />
                {activeState.label}
              </Badge>
            )}
            <span className="console__origin">
              {data?.activeProviderIsLocal ? (
                <>
                  <ShieldCheck className="icon icon--2xs" aria-hidden="true" />
                  On this machine
                </>
              ) : (
                'Remote stream'
              )}
            </span>
          </div>

          <div className="console__model-row">
            <span className="console__provider">{active ? active.label : 'No provider configured'}</span>
            {activeModel && <code className="console__model">{activeModel}</code>}
          </div>

          <div className="console__shortcut">
            <Keyboard className="icon icon--xs" aria-hidden="true" />
            <span className="console__shortcut-label">Summon with</span>
            <span className="console__keys">
              {formattedKeys.map((key, index) => (
                <span key={index} className="console__key">
                  {index > 0 && <span className="console__plus">+</span>}
                  <kbd className="kbd">{key}</kbd>
                </span>
              ))}
            </span>
            <span className="console__shortcut-tail">from anywhere on the desktop</span>
          </div>
        </div>

        <div className="console__actions">
          <button className="btn btn--primary console__ask" onClick={() => void window.klyro.toggleOverlay?.()}>
            <Zap className="icon icon--xs" aria-hidden="true" />
            <span>Quick ask</span>
          </button>
          <button className="btn" onClick={() => onNavigate('models')}>
            <Cpu className="icon icon--xs" aria-hidden="true" />
            <span>Change model</span>
          </button>
        </div>
      </section>

      {nothingConfigured && !error && (
        <section className="setup">
          <div>
            <div className="setup__title">One step to go</div>
            <p className="setup__text">
              Klyro answers with a model you already pay for. Connect a local server, an agent CLI, or a hosted
              key, and the overlay is ready.
            </p>
          </div>
          <div className="setup__actions">
            <button className="btn btn--primary" onClick={() => onNavigate('models')}>
              <Cpu className="icon icon--sm" aria-hidden="true" />
              <span>Connect a model</span>
            </button>
            <button className="btn" onClick={() => onNavigate('knowledge')}>
              <Brain className="icon icon--sm" aria-hidden="true" />
              <span>Teach it something</span>
            </button>
          </div>
        </section>
      )}

      {/* Measured usage, as a ruled register rather than three cards. */}
      <section className="register" aria-label="Measured usage">
        <div className="register__head">
          <div className="register__title">
            <CircleDollarSign className="icon icon--sm" aria-hidden="true" />
            <span>Measured usage</span>
          </div>
          <button className="btn btn--quiet btn--sm" onClick={() => onNavigate('settings')}>
            <span>Open ledger</span>
            <ArrowUpRight className="icon icon--2xs" aria-hidden="true" />
          </button>
        </div>
        <div className="register__grid">
          <div className="register__item">
            <div className="register__label">Spend</div>
            <div className={`register__value${totalSpend > 0 ? ' register__value--accent' : ''}`}>
              {formatSpend(totalSpend)}
            </div>
            <div className="register__note">{totalSpend > 0 ? 'Across your API keys' : 'Free or local'}</div>
          </div>
          <div className="register__item">
            <div className="register__label">Tokens</div>
            <div className="register__value">{formatTokens(totalTokens)}</div>
            <div className="register__note">
              {Math.round(totalInTokens / 1000)}k in · {Math.round(totalOutTokens / 1000)}k out
            </div>
          </div>
          <div className="register__item">
            <div className="register__label">Requests</div>
            <div className="register__value">{totalRequests}</div>
            <div className="register__note">Recorded answers</div>
          </div>
          <div className="register__item register__item--wide">
            <div className="register__label">By provider</div>
            {usageRows.length > 0 ? (
              <div className="register__breakdown">
                {usageRows.slice(0, 3).map((row) => {
                  const spend = row.estimatedSpendUsd || 0
                  const isLocal = isLocalProvider(row.provider)
                  const label = row.provider.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
                  return (
                    <span key={row.provider} className="register__provider">
                      <span className="register__provider-name">{label}</span>
                      <span className="register__provider-value">
                        {spend > 0 ? formatSpend(spend) : isLocal ? 'Local' : 'Free'}
                      </span>
                    </span>
                  )
                })}
              </div>
            ) : (
              <div className="register__note">No spend recorded yet.</div>
            )}
          </div>
        </div>
      </section>

      <div className="split split--dashboard">
        <div className="stack" style={{ gap: 26 }}>
          <Group
            title="Connected"
            description={
              connected.length === 0
                ? 'Nothing is connected yet.'
                : `${hostedCount} hosted · ${localCount} on this machine`
            }
            flush
          >
            {providers.length === 0 ? (
              <div className="list">
                <Loading label="Looking at your providers…" />
              </div>
            ) : (
              <div className="list">
                {connected.map((provider) => {
                  const state = providerState(provider, agents, clis, health[provider.id])
                  const isActive = provider.id === settings?.activeProvider
                  return (
                    <button
                      key={provider.id}
                      className="list__row list__row--button"
                      onClick={() => onNavigate('models')}
                    >
                      <StatusDot state={state.tone === 'ok' ? 'ok' : state.tone === 'warn' ? 'warn' : 'idle'} title={state.label} />
                      <BrandIcon brand={provider.id} size={17} />
                      <div className="list__main">
                        <div className="list__title">
                          {provider.label}
                          {isActive && <Badge tone="accent">In use</Badge>}
                        </div>
                        <div className="list__meta">
                          {state.label}
                          {provider.model ? ` · ${provider.model}` : ''}
                        </div>
                      </div>
                    </button>
                  )
                })}
                {notConnected.length > 0 && (
                  <button className="list__row list__row--button" onClick={() => onNavigate('models')}>
                    <StatusDot state="idle" />
                    <div className="list__main">
                      <div className="list__title">
                        {notConnected.length} provider{notConnected.length === 1 ? '' : 's'} not connected
                      </div>
                      <div className="list__meta">Add a key, or use a local server or an agent CLI</div>
                    </div>
                    <ArrowUpRight className="icon icon--xs" style={{ color: 'var(--text-disabled)' }} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </Group>

          <Group title="What Klyro knows" description="Kept on this machine, cited only when relevant." flush>
            <div className="list">
              <div className="list__row">
                <MessageSquare className="icon icon--sm" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                <div className="list__main">
                  <div className="list__title">Memories</div>
                  <div className="list__meta">Facts you asked it to remember</div>
                </div>
                <span className="count">{data?.memories ?? 0}</span>
              </div>
              <div className="list__row">
                <FileText className="icon icon--sm" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                <div className="list__main">
                  <div className="list__title">Documents</div>
                  <div className="list__meta">Indexed locally, cited when relevant</div>
                </div>
                <span className="count">{data?.documents ?? 0}</span>
              </div>
              <div className="list__row">
                <Clock className="icon icon--sm" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                <div className="list__main">
                  <div className="list__title">Saved sessions</div>
                  <div className="list__meta">
                    {data?.ephemeralInterviews
                      ? `${data.ephemeralInterviews} kept in memory only`
                      : 'Interviews and transcripts'}
                  </div>
                </div>
                <span className="count">{data?.interviews ?? 0}</span>
              </div>
            </div>
          </Group>
        </div>

        <div className="stack" style={{ gap: 26 }}>
          <Group title="Recent activity" description="Only what Klyro kept, and only while history is on." flush>
            {sessions === null ? (
              <div className="list">
                <Loading label="Reading the history…" />
              </div>
            ) : sessions.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No saved sessions"
                text="Record an interview with “Listen to meeting” or “Record question” in the overlay, and it is written down here."
                action={
                  <button className="btn btn--sm" onClick={() => onNavigate('interviews')}>
                    <span>Open interviews</span>
                  </button>
                }
              />
            ) : (
              <div className="list">
                {sessions.map((session) => (
                  <button
                    key={session.id}
                    className="list__row list__row--button"
                    onClick={() => onNavigate('interviews')}
                  >
                    <div className="list__main">
                      <div className="list__title">
                        {session.company || 'Interview'}
                        {session.role ? ` · ${session.role}` : ''}
                        {session.ephemeral && <Badge tone="idle">Not saved</Badge>}
                      </div>
                      <div className="list__meta">
                        {new Date(session.startedAt).toLocaleDateString()} · {session.answeredCount}/
                        {session.questionCount} answered
                      </div>
                    </div>
                    <ArrowUpRight className="icon icon--xs" style={{ color: 'var(--text-disabled)' }} aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </Group>

          <Group title="Privacy" description="What leaves this machine is measured, not assumed.">
            <div className="readout">
              <div className="readout__row">
                <span>Active route</span>
                <strong>{data?.activeProviderIsLocal ? 'Local only' : 'Remote provider'}</strong>
              </div>
              <div className="readout__row">
                <span>History</span>
                <strong>{data?.interviews ? 'Kept locally' : 'Off'}</strong>
              </div>
              <button className="btn btn--quiet btn--sm readout__link" onClick={() => onNavigate('privacy')}>
                <ShieldCheck className="icon icon--xs" aria-hidden="true" />
                <span>Review privacy controls</span>
              </button>
            </div>
          </Group>
        </div>
      </div>
    </>
  )
}
