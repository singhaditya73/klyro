/**
 * Types shared by the main process, preload bridge, and renderer.
 * Keep this file free of Node/Electron/DOM imports.
 */

export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'gemini'
  | 'groq'
  | 'ollama'
  | 'openai-compatible'
  | 'opencode'
  | 'claude-code'
  | 'antigravity'
  | 'codex'

export type ResponseStyle = 'concise' | 'balanced' | 'detailed'
export type ThemeMode = 'system' | 'dark' | 'light'

export interface ProviderSettings {
  baseUrl: string
  model: string
  /**
   * A faster model used by the quick-ask overlay, so the answer arrives in
   * under a second even when the chat model is the slow, thorough one.
   */
  fastModel?: string
  /**
   * Speech-to-text model for providers whose audio endpoint is OpenAI-shaped.
   * Empty = the provider cannot transcribe.
   */
  transcribeModel?: string
}

export interface AppSettings {
  activeProvider: ProviderId
  providers: Record<ProviderId, ProviderSettings>
  systemPrompt: string
  responseStyle: ResponseStyle
  theme: ThemeMode
  launchAtLogin: boolean
  toggleShortcut: string
  /**
   * Show the tray icon. Off means no visible indicator that Klyro is running:
   * the quick-ask shortcut opens the overlay, and launching Klyro again brings
   * the control panel back. The process itself is unaffected.
   */
  showTray: boolean
  /**
   * Keep the control panel out of the taskbar (Windows/Linux) and the Dock
   * (macOS). This changes what the desktop shows, not whether the process is
   * visible to the operating system.
   */
  hideFromTaskbar: boolean
  /**
   * Hides the overlay and the control panel at once. Empty = off. This is a
   * fast hide, not a way to leave the process list.
   */
  panicShortcut: string
  /**
   * Toggles ghost (click-through, faint) mode for the overlay. Empty = off.
   * The overlay is still visible but mouse events pass to the app beneath it.
   */
  ghostShortcut: string
  memoryEnabled: boolean
  memoryAutoExtract: boolean
  memoryRecallCount: number
  knowledgeEnabled: boolean
  documentRecallCount: number
  /** Explicit opt-in to unencrypted credential storage when no keychain exists. */
  allowUnencryptedSecrets: boolean
  /** Opt-in crash/diagnostics capture (local files; upload only via explicit endpoint). */
  diagnosticsOptIn: boolean
  /**
   * Local-only network mode: hosted provider requests are refused, so only
   * loopback endpoints (Ollama, LM Studio, the local daemon) can answer.
   */
  airgap: boolean
  /**
   * Private mode for the quick-ask overlay: excluded from screen captures and
   * shares, and it stays visible when another app takes focus. Supported on
   * Windows and macOS; Linux/X11 has no per-window capture exclusion, so the
   * overlay stays visible to captures there.
   */
  overlayPrivateMode: boolean
  /** Overlay window opacity in percent (20–100). 100 = fully solid. */
  overlayOpacity: number
  /**
   * Opt-in: allow the normal chat to call tools exposed by configured MCP
   * servers. Every call still asks before it runs (or is declined), and each
   * one lands in the audit log.
   */
  /**
   * Capture the screen with one click: the display is captured (Klyro hides
   * itself for the shot) and attached to the message, with no source picker.
   * When off, the picker asks which screen or window to share.
   */
  screenAutoCapture: boolean
  /**
   * Ask the OS for screen-capture permission at launch rather than during a
   * meeting (macOS raises a one-time system prompt on the first capture).
   */
  screenPreWarm: boolean
  /**
   * Which display the quick-ask overlay lives on. 'primary' is the normal
   * screen; a number is another connected display. Putting the overlay on a
   * screen you are not sharing keeps it out of the meeting by construction.
   */
  overlayDisplay: 'primary' | number
  /** Replay an answer instantly when the same question meets the same screen. */
  overlayAnswerCache: boolean
  /**
   * Allow the overlay to answer through a *different* hosted provider when the
   * chosen one is slow or fails. Off by default: prompts and screenshots reach
   * only the provider the user picked. Local fallback (Ollama) is always
   * allowed because nothing leaves the machine.
   */
  allowHostedFallback: boolean
  /**
   * Expose the Ghost Phone HUD to other devices on the local network. Off by
   * default: the HUD carries live meeting content, so it binds to loopback
   * until the user deliberately asks for phone access over their LAN.
   */
  remoteHudLan: boolean
  /**
   * Ask the release page once per launch whether a newer version exists.
   * Off means the user checks by hand; the app never installs anything on its
   * own either way. Skipped automatically while Airgap Shield is on.
   */
  autoUpdateCheck: boolean
  /**
   * How long Klyro keeps what it wrote — interview transcripts, the chat
   * history and the audit log — in days. `0` keeps it until it is deleted.
   * Older entries are pruned when the app starts and when the window changes.
   */
  retentionDays: number
  /**
   * Start every interview without writing it to disk: the questions, the
   * answers and the transcript live in memory and are gone when Klyro quits.
   */
  interviewEphemeralDefault: boolean
  /** The welcome tour has been completed (or skipped). */
  onboardingComplete: boolean
}

/** Whether a model can read images; `unknown` is honest for local/custom endpoints. */
export type VisionSupport = 'yes' | 'no' | 'unknown'

/** One model a provider can serve, as the pickers show it. */
export interface CatalogueModel {
  id: string
  name: string
  /** Which company serves it, for the row's hint. */
  provider: string
  /** 0..1 — how much of the user's quota is left, when the provider says. */
  quota: number | null
  free: boolean
}

/** A provider and the models it can serve right now. */
export interface CatalogueGroup {
  id: ProviderId
  label: string
  models: CatalogueModel[]
  /** Why the group is empty, when it is. */
  note: string | null
  /** True when this provider runs on this machine, so nothing leaves it. */
  local: boolean
}

export interface ProviderStatus {
  id: ProviderId
  label: string
  requiresKey: boolean
  /** The credential is optional (a local server that may not ask for one). */
  keyOptional?: boolean
  /** Hint for the key field ("OpenAI API key", "Groq API key (gsk_…)"). */
  keyLabel: string
  hasKey: boolean
  model: string
  baseUrl: string
  /** The selected model's known image support, for the agent guardrail. */
  vision?: VisionSupport
}

export interface ProviderTestResult {
  ok: boolean
  detail: string
  latencyMs?: number
}

export type Role = 'user' | 'assistant' | 'system'

export interface Attachment {
  kind: 'image'
  mime: string
  dataUrl: string
  label?: string
}

export interface ChatMessage {
  id: string
  role: Role
  content: string
  attachments?: Attachment[]
  createdAt: number
  model?: string
  error?: boolean
}

export interface Conversation {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messages: ChatMessage[]
}

/**
 * A window onto a conversation. Long histories are paged from the end, so opening
 * a chat with thousands of messages stays fast in both processes.
 */
export interface ConversationWindow {
  conversation: Conversation
  /** Messages in the conversation, including any that are not in this window. */
  totalMessages: number
  /** True when older messages exist above the window. */
  hasMore: boolean
}

export interface ConversationQuery {
  /** How many of the newest messages to return. */
  limit?: number
}

export interface ConversationSummary {
  id: string
  title: string
  updatedAt: number
  messageCount: number
  preview: string
}

/** One retrieved document the user explicitly pinned to the next message. */
export interface SendChatRequest {
  conversationId: string
  content: string
  attachments?: Attachment[]
  /**
   * Turbo mode (the quick-ask overlay): use the provider's fast model, keep
   * the answer short, and allow an instant replay of an identical question.
   */
  useFastModel?: boolean
  /** When set, replaces BM25 grounding with the full text of that document. */
  pinnedDocumentId?: string
  /**
   * The interview this question belongs to, when it was heard in one.
   *
   * The session gives the answer its context — the decisions and terms said
   * earlier in the meeting — and the question and its answer are written into
   * the history.
   */
  interviewId?: string
  /** How the question was asked, for the history. */
  source?: 'voice' | 'text'
}

export type ChatStreamEvent =
  | { type: 'start'; conversationId: string; messageId: string; model: string; provider: ProviderId }
  | { type: 'context'; messageId: string; memories: number; documents: number }
  | { type: 'delta'; messageId: string; text: string }
  /** A tool call wants to run; the UI must get an explicit answer. */
  | { type: 'tool-pending'; messageId: string; callId: string; name: string; args: string }
  | { type: 'tool-resolved'; messageId: string; callId: string; ok: boolean }
  | {
      type: 'done'
      messageId: string
      /** Milliseconds until the first token. */
      ms?: number
      /** Milliseconds until the answer was complete. */
      totalMs?: number
      model?: string
      /** The provider that actually answered (differs from `start` after a fallback). */
      provider?: ProviderId
      /** True when the answer was replayed from the cache. */
      cached?: boolean
      /** Fast provider fallback info when latency budget was enforced. */
      fallback?: { from: ProviderId; to: ProviderId; reason: string }
    }
  | { type: 'error'; messageId: string; message: string }

export interface CaptureSource {
  id: string
  name: string
  thumbnail: string
}

export interface CaptureResult {
  dataUrl: string
  name: string
}

export interface PermissionState {
  microphone: 'granted' | 'denied' | 'unknown'
  screen: 'granted' | 'denied' | 'unknown'
  accessibility: 'granted' | 'denied' | 'unknown'
  notes: string[]
}

export interface AppInfo {
  name: string
  version: string
  tagline: string
  platform: string
}

export interface TranscribeResult {
  text: string
}

/* ---------- Interview history ---------- */

/** What kind of question it is; the answer is shaped to match. */
export type QuestionKind = 'technical' | 'behavioral' | 'project' | 'general'

/** How far a question got. */
export type QuestionProgress = 'asked' | 'answered' | 'skipped' | 'followup'

/** One question in an interview, and the answer that came back. */
export interface InterviewQuestion {
  id: string
  /** What was asked, as it was heard. */
  text: string
  /** How it was asked: heard in the meeting, or typed. */
  source: 'voice' | 'text'
  askedAt: number
  kind: QuestionKind
  progress: QuestionProgress
  /** The answer Klyro gave, if it gave one. */
  answer: string
  answeredAt?: number
  /** How long the answer took, in milliseconds. */
  answerMs?: number
  /** The user's own note about this question. */
  note: string
  bookmarked: boolean
}

/** A decision or a term worth remembering for the rest of the session. */
export interface InterviewContextNote {
  text: string
  kind: 'decision' | 'term'
  at: number
}

export type MeetingType = 'client_call' | 'internal_sync' | 'interview' | 'one_on_one' | 'general' | 'meddpic'

export interface MeetingActionItem {
  task: string
  owner?: string
  deadline?: string
  done?: boolean
  category?: 'technical' | 'commercial' | 'follow_up' | 'decision'
}

export interface MeetingCrmInsights {
  clientNeeds?: string[]
  budgetTimeline?: string
  objectionsOrRisks?: string[]
  nextSteps?: string
}

export interface MeddpicInsights {
  metrics?: string
  economicBuyer?: string
  decisionCriteria?: string
  decisionProcess?: string
  painPoints?: string
  champion?: string
  competition?: string
}

export interface SpeakerStats {
  id: string
  label: string
  talkPct: number
  wordCount: number
}

export interface MeetingTalkRatio {
  userPct: number
  othersPct: number
  pacingNote?: string
  speakers?: SpeakerStats[]
}

export interface MeetingCrmNotes {
  title: string
  type: MeetingType
  executiveSummary: string
  keyDecisions: string[]
  discussionTopics: string[]
  actionItems: MeetingActionItem[]
  crmInsights?: MeetingCrmInsights
  meddpic?: MeddpicInsights
  talkRatio?: MeetingTalkRatio
  followUpEmail?: string
  model: string
  generatedAt: number
}

/** One interview, kept locally. */
export interface InterviewSession {
  id: string
  /** The company, when the user says who it was. */
  company: string
  /** The role being interviewed for. */
  role: string
  startedAt: number
  endedAt: number
  durationMs: number
  /** Every question, in the order it was asked. */
  questions: InterviewQuestion[]
  /** The live transcript, line by line. */
  transcript: string[]
  /** The answer Klyro gave, per question. */
  answers: string[]
  /** The user's notes about the interview. */
  notes: string
  /** The summary Klyro wrote. */
  summary: string
  /** Which model wrote the summary. */
  summaryModel?: string
  /** Structured Automated Meeting & CRM Notes. */
  crmNotes?: MeetingCrmNotes
  /** Decisions and terms, kept for the rest of the session. */
  context: InterviewContextNote[]
  /** Free tags, for filtering. */
  tags: string[]
  bookmarked: boolean
  /** What kind of interview this was, when it can be told. */
  stage?: QuestionKind
  /** True when the user asked for this session never to be written down. */
  ephemeral: boolean
}

/** The short line the list shows. */
export interface InterviewSummary {
  id: string
  company: string
  role: string
  startedAt: number
  endedAt: number
  durationMs: number
  questionCount: number
  answeredCount: number
  progress: number
  bookmarked: boolean
  stage?: QuestionKind
  hasSummary: boolean
  hasCrmNotes?: boolean
  preview: string
  /** Held in memory only: never written to disk. */
  ephemeral: boolean
}

/** How the history is filtered. */
export interface InterviewQuery {
  /** Words to look for, in the company, the role, the questions and the notes. */
  search?: string
  company?: string
  role?: string
  /** Only the ones the user bookmarked. */
  bookmarked?: boolean
  /** Only the ones with this kind of question. */
  kind?: QuestionKind
  /** Only the ones from after this time. */
  since?: number
}

/* ---------- Knowledge: memory, documents, integrations ---------- */

export type MemorySource = 'user' | 'auto' | 'agent'

export interface MemoryRecord {
  id: string
  text: string
  tags: string[]
  source: MemorySource
  pinned: boolean
  createdAt: number
  updatedAt: number
  /** How this fact was learned, e.g. "conversation:title" or "document:notes.md". */
  origin?: string
}

export interface MemoryDraft {
  text: string
  tags?: string[]
  source?: MemorySource
  pinned?: boolean
  origin?: string
}

export interface DocumentRecord {
  id: string
  name: string
  kind: string
  group: 'manual' | 'workspace'
  sourcePath: string | null
  size: number
  addedAt: number
  chunkCount: number
  excerpt: string
}

export interface ImportResult {
  imported: DocumentRecord[]
  skipped: { name: string; reason: string }[]
}

export interface KnowledgeHit {
  kind: 'memory' | 'document'
  id: string
  title: string
  snippet: string
  score: number
  /** 1-based line number when the hit came from a known location. */
  line?: number
  /** 1-based end line when the hit came from a known range. */
  endLine?: number
  /** Absolute source path for document hits. */
  path?: string
}

export type IntegrationId = 'github'

export interface IntegrationTestResult {
  ok: boolean
  detail: string
  testedAt: string
}

/** One stored crash/diagnostics report (Phase J2). Content is redacted. */
export interface CrashReport {
  id: string
  at: string
  kind: 'main-crash' | 'unhandled-rejection' | 'render-process-gone' | 'child-process-gone'
  message: string
  stack?: string
  version: string
  platform: string
  arch: string
  session: string | null
}
export interface IntegrationStatus {
  id: IntegrationId
  label: string
  /** `token` = user-provided credential; `oauth` = needs OAuth app credentials (G2). */
  auth: 'token' | 'oauth'
  summary: string
  connected: boolean
  detail: string
  /** Last "Test connection" result, if one has been run this session. */
  test: IntegrationTestResult | null
}

export interface GitHubAccount {
  login: string
  name: string | null
  avatarUrl: string
}

export interface GitHubRepo {
  fullName: string
  description: string | null
  isPrivate: boolean
  updatedAt: string
  openIssues: number
}

export interface GitHubIssue {
  number: number
  title: string
  state: string
  url: string
  labels: string[]
  createdAt: string
  author: string
  isPullRequest: boolean
}

/* ---------- Meetings ---------- */

export interface MeetingSegment {
  at: number
  text: string
}

export interface MeetingRecord {
  id: string
  title: string
  startedAt: number
  endedAt: number
  segments: MeetingSegment[]
  summary: string | null
  actions: string[]
  createdAt: number
  /** Ledger of concrete actions taken on this meeting (issues filed, etc.). */
  outputs?: MeetingOutput[]
}

export interface MeetingDraft {
  title: string
  startedAt: number
  endedAt: number
  segments: MeetingSegment[]
}

/** One concrete thing Klyro did after a meeting (the "closing the loop" ledger). */
export interface MeetingOutput {
  at: number
  kind: 'github-issue'
  detail: string
  url: string | null
  ok: boolean
}

/* ---------- Direct integrations (Slack, CRM, Gmail, Notion) ---------- */

export interface DirectIntegrations {
  slackWebhookUrl?: string
  crmWebhookUrl?: string
  crmType?: 'hubspot' | 'salesforce' | 'generic'
  gmailRecipient?: string
  notionToken?: string
  linearApiKey?: string
  calendarFeedUrl?: string
  calendarAutoDetect?: boolean
}

/* ---------- Calendar Sync & Auto-Meeting Detection ---------- */

export interface CalendarEvent {
  id: string
  title: string
  startTime: string
  endTime: string
  location?: string
  meetingUrl?: string
  attendees: string[]
  company?: string
  description?: string
  source: 'ical' | 'window'
  statusText?: string
}

export interface CalendarSyncStatus {
  feedUrl: string | null
  lastSyncAt: string | null
  eventCount: number
  autoDetectWindows: boolean
  error: string | null
}

/**
 * The live meeting transcript as the main process has it on disk. The renderer
 * can restore this after a reload so a crash mid-meeting does not lose what
 * was already transcribed.
 */
export interface MeetingTranscriptSnapshot {
  lines: string[]
  startedAt: number | null
  updatedAt: number | null
  /** True when the buffer is recent enough to be offered for recovery. */
  resumable: boolean
}

/* ---------- MCP connector (bring-your-own tool servers) ---------- */

export interface MCPServerConfig {
  id: string
  name: string
  command: string
  args: string[]
  env?: Record<string, string>
  enabled?: boolean
  description?: string
}

export interface MCPTool {
  name: string
  description?: string
  inputSchema?: unknown
}

export interface MCPServerState {
  config: MCPServerConfig
  /** Saved and switched on. The MCP client itself is not implemented yet. */
  enabled: boolean
  tools: MCPTool[]
  /** Resources the server exposes (files, notes, rows — whatever it offers). */
  resources: MCPResource[]
  /** Prompts the server exposes as reusable templates. */
  prompts: MCPPrompt[]
  lastError: string | null
}

/** A resource published by an MCP server. */
export interface MCPResource {
  uri?: string
  name?: string
  description?: string
  mimeType?: string
}

/** A prompt template published by an MCP server. */
export interface MCPPrompt {
  name?: string
  description?: string
  arguments?: Array<{ name?: string; description?: string; required?: boolean }>
}

export interface MCPCallResult {
  ok: boolean
  text: string
}

/** Function-calling spec for one MCP tool, as offered to the model. */
export interface ToolSpec {
  name: string
  description: string
  /** JSON Schema for the arguments object. */
  parameters: Record<string, unknown>
}

/** Local, append-only record of a consequential app action (what-did-it-do log). */
export interface AuditEntry {
  id: string
  at: number
  kind: string
  detail: string
  meta?: Record<string, unknown>
}

/** One per-user proposed work item derived from a meeting's action items. */
export interface ActionProposal {
  kind: 'github-issue' | 'manual'
  repo: string | null
  title: string
  body: string
  reason: string
}

/** A proposal after execution — success or honest failure. */
export interface ActionExecutionResult {
  ok: boolean
  detail: string
  url: string | null
}

/* ---------- Security, privacy & data ---------- */

export interface SecurityStatus {
  encryptionAvailable: boolean
  plaintextAllowed: boolean
  hasPlaintextSecrets: boolean
}

export type DataScope = 'conversations' | 'memory' | 'documents' | 'meetings' | 'agentTasks'

export interface StorageReport {
  dataBytes: number
  dataFiles: number
  backupBytes: number
  backupFiles: number
  totalBytes: number
  /** Data files that could not be parsed and were set aside, never deleted. */
  quarantined: string[]
  /** Filled in when a sweep has just run. */
  lastSweep?: { removedTempFiles: number; removedBackups: number; freedBytes: number; at: number }
}

export interface DataSummary {
  conversations: number
  memories: number
  documents: number
  /** Interview sessions kept on disk, and the ones held only in memory. */
  interviews: number
  ephemeralInterviews: number
  meetings: number
  agentTasks: number
  credentials: number
  activeProvider: ProviderId
  /** True when the active provider keeps requests on this machine. */
  activeProviderIsLocal: boolean
  /** What Klyro is using on disk, so "clear" decisions are informed. */
  storage: StorageReport
}

/** The API exposed on `window.klyro` by the preload bridge. */
/** A global shortcut, and whether the operating system let this app have it. */
export interface ShortcutStatus {
  kind: 'toggle' | 'hide' | 'ghost'
  accelerator: string
  registered: boolean
}

export interface ProviderUsageRow {
  provider: ProviderId
  requests: number
  toolCalls: number
  failures: number
  inputTokens: number
  outputTokens: number
  totalTokens: number
  estimatedSpendUsd: number
}

/**
 * Auto-update state.
 *
 * `unsupported` is not an error: it says this install (a development build, a
 * .deb, or an airgapped session) cannot be replaced in place, and why.
 * `ready` means the new version is downloaded and waiting for a restart.
 */
export type UpdatePhase =
  | 'idle'
  | 'checking'
  | 'available'
  | 'downloading'
  | 'ready'
  | 'up-to-date'
  | 'error'
  | 'unsupported'

export interface UpdateStatus {
  phase: UpdatePhase
  currentVersion: string
  /** The version that is available, downloading or ready. */
  version?: string
  /** Download progress, 0–100. */
  percent?: number
  /** Why the check could not run, or could not finish. */
  message?: string
  /** When the last successful check happened. */
  checkedAt?: number
}

/**
 * What the capture probe measured: a whole-display share, a single-window
 * share, and the platform facts the measurement cannot change.
 */
export interface CaptureProbe {
  excluded: boolean
  changedRatio: number
  platform: string
  supported: boolean
  window: { supported: boolean; excluded: boolean; variance: number } | null
  notes: string[]
}

export interface KlyroApi {
  getAppInfo(): Promise<AppInfo>
  /** Stop Klyro. Needed when the tray icon is turned off. */
  quitApp(): Promise<void>
  getSettings(): Promise<AppSettings>
  updateSettings(patch: Partial<AppSettings>): Promise<AppSettings>
  /** Called when the settings changed in another window. */
  onSettingsChanged(listener: () => void): () => void
  listProviders(): Promise<ProviderStatus[]>
  setApiKey(provider: ProviderId, key: string): Promise<ProviderStatus[]>
  clearApiKey(provider: ProviderId): Promise<ProviderStatus[]>
  testProvider(provider: ProviderId): Promise<ProviderTestResult>

  sendChat(req: SendChatRequest): Promise<void>
  abortChat(): Promise<void>
  onChatStream(listener: (event: ChatStreamEvent) => void): () => void

  listConversations(): Promise<ConversationSummary[]>
  getConversation(id: string, query?: ConversationQuery): Promise<ConversationWindow | null>
  createConversation(): Promise<Conversation>
  renameConversation(id: string, title: string): Promise<void>
  deleteConversation(id: string): Promise<void>
  searchConversations(query: string): Promise<ConversationSummary[]>

  listCaptureSources(): Promise<CaptureSource[]>
  grabScreen(sourceId?: string): Promise<CaptureResult>
  transcribe(audio: ArrayBuffer, mimeType: string, pcm?: string | ArrayBuffer): Promise<TranscribeResult>
  prewarmTranscribe(): Promise<void>
  ocrExtract(image: string): Promise<string>

  checkPermissions(): Promise<PermissionState>
  openMicrophoneSettings?(): Promise<boolean>
  hideOverlay(): Promise<void>
  /** Bring the control panel to the front (HUD-first launches start with it hidden). */
  showMainWindow(): Promise<void>
  /** Copy text through the main process (works even when the HUD is unfocused). */
  copyText(text: string): Promise<boolean>
  minimizeOverlay(): Promise<void>
  /** Show the quick-ask overlay (the same window the hotkey opens). */
  toggleOverlay(): Promise<void>
  /** Snap overlay directly beneath the webcam notch for natural direct eye contact. */
  snapToNotch(): Promise<void>
  /** Toggle ghost click-through mode (transparent + mouse events passed through). */
  setGhostMode(enabled: boolean): Promise<boolean>
  /** Toggle zero-focus window mode (overlay never steals window focus from tests/browsers). */
  setZeroFocus(enabled: boolean): Promise<boolean>
  /** Emergency panic cloak: immediately hide all windows, abort LLM, clear session. */
  panicKillswitch(): Promise<void>
  /** Start Ghost Phone companion HUD server for zero on-screen footprint. */
  remoteHudStart(port?: number): Promise<{ url: string; port: number; pairingCode: string; expiresAt: number }>
  remoteHudStop(): Promise<void>
  remoteHudStatus(): Promise<{ running: boolean; url: string; pairingCode?: string; expiresAt?: number }>
  /** Rotate the six-digit code without restarting the HUD server. */
  remoteHudPairing(): Promise<{ code: string; expiresAt: number }>
  /** Push one live transcript line to the Ghost Phone companion HUD. */
  remoteHudTranscript(line: string): Promise<void>
  /** Force all transcription and inference to stay purely local on 127.0.0.1. */
  setAirgap(enabled: boolean): Promise<boolean>
  onEmergencyReset?(listener: () => void): () => void
  onGhostModeChanged?(listener: (ghost: boolean) => void): () => void
  onZeroFocusChanged?(listener: (zeroFocus: boolean) => void): () => void
  /** Tell the main process how tall/wide the overlay's content is. */
  resizeOverlay(height: number, width?: number): Promise<number>
  /** Private-mode status for the overlay: capture exclusion support and current state. */
  privateModeStatus(): Promise<{ supported: boolean; enabled: boolean }>
  /** Keep the overlay visible across focus changes while meeting-assist records. */
  setRecordingSticky(sticky: boolean): Promise<void>
  /** Which shortcuts this app actually holds; a taken one is reported, not hidden. */
  shortcutStatus(): Promise<ShortcutStatus[]>

  /* Audit log */
  auditList(limit?: number): Promise<AuditEntry[]>
  auditClear(): Promise<void>

  /* Local usage ledger */
  usageRows(): Promise<ProviderUsageRow[]>
  usageClear(): Promise<void>

  /**
   * Measure — not guess — whether the overlay is excluded from screen
   * captures on this machine.
   */
  providerDetectModels(input: { baseUrl: string; kind: 'opencode' | 'openai-compatible' }): Promise<string[]>

  localAgentStartOpenCode(): Promise<{ started: boolean; baseUrl: string; spawned: boolean; error?: string }>
  localAgentConnectOpenCode(): Promise<{
    connected: boolean
    baseUrl: string
    model: string
    models: number
    free: number
    /** True when the chosen model answered a check question. */
    verified?: boolean
    error?: string
  }>
  /** The OpenCode model that answered a check question, if any. */
  openCodePickModel(baseUrl?: string): Promise<{
    model: string
    name: string
    verified: boolean
    tried: Array<{ id: string; answered: boolean; reason: string | null }>
  }>
  localAgentOpenCodeInstalled(): Promise<{ installed: boolean }>
  localAgentClis(): Promise<Array<{ id: string; name: string; installed: boolean; providerId: string; note: string }>>
  /** Start Klyro's own Antigravity agent service (no IDE needed). */
  antigravityStartService(): Promise<{ started: boolean; error?: string; note?: string }>
  /** Connect the Antigravity account once, so the IDE is not needed later. */
  antigravityConnect(): Promise<{ ok: boolean; error?: string; note?: string }>
  /** Forget the saved Antigravity session. */
  antigravityDisconnect(): Promise<{ ok: boolean }>
  /* ---------- Interview history ---------- */
  interviewsList(query?: InterviewQuery): Promise<InterviewSummary[]>
  interviewsGet(id: string): Promise<InterviewSession | null>
  interviewsStart(input?: { company?: string; role?: string }): Promise<InterviewSession>
  interviewsAddQuestion(input: {
    id: string
    text: string
    source: 'voice' | 'text'
    answer?: string
    answerMs?: number
  }): Promise<InterviewSession | null>
  interviewsAddTranscript(input: { id: string; line: string }): Promise<boolean>
  interviewsUpdate(input: {
    id: string
    company?: string
    role?: string
    notes?: string
    summary?: string
    crmNotes?: MeetingCrmNotes
    tags?: string[]
    stage?: QuestionKind
  }): Promise<InterviewSession | null>
  interviewsUpdateQuestion(input: {
    id: string
    questionId: string
    note?: string
    progress?: QuestionProgress
    answer?: string
    bookmarked?: boolean
  }): Promise<boolean>
  interviewsToggleBookmark(input: { id: string; questionId?: string }): Promise<boolean>
  /** Write an ephemeral session down, deliberately. */
  interviewsKeep(id: string): Promise<InterviewSession | null>
  interviewsRemove(id: string): Promise<boolean>
  interviewsClear(): Promise<boolean>
  interviewsFacets(): Promise<{ companies: string[]; roles: string[]; kinds: QuestionKind[] }>
  interviewsSummarize(id: string): Promise<{ summary: string; model: string } | null>
  interviewsGenerateCrmNotes(input: { id: string; meetingType?: string }): Promise<MeetingCrmNotes | null>
  interviewsExportMarkdown(id: string): Promise<string>
  interviewsPushNotes(input: { id: string; target: 'slack' | 'crm' | 'notion' | 'linear' }): Promise<{ ok: boolean; url?: string; error?: string }>

  /** The models a provider can serve — so the user can pick one. */
  providerModels(providerId: ProviderId): Promise<{
    models: Array<{ id: string; name: string; provider: string; quota: number | null; free: boolean }>
    note: string | null
  }>
  /**
   * Every model the overlay may answer with, from every provider that is
   * usable right now. The first group is the one in use.
   */
  overlayCatalogue(): Promise<CatalogueGroup[]>
  /** The local Antigravity IDE: plan, quota and the models it can reach. */
  antigravityStatus(): Promise<{
    supported: boolean
    running: boolean
    installed?: boolean
    service?: 'ide' | 'klyro' | null
    connected?: boolean
    connectedAt?: string | null
    plan: string | null
    account: string | null
    models: Array<{ id: string; name: string; provider: string; quota: number | null }>
    endpoint: string | null
    error: string | null
  }>

  localAgentsDetect(): Promise<Array<{
    id: string
    kind: 'opencode' | 'openai-compatible'
    name: string
    baseUrl: string
    healthy: boolean
    needsAuth?: boolean
    version?: string
    models: string[]
    note: string
  }>>

  privacyProbeOverlay(): Promise<{
    excluded: boolean
    changedRatio: number
    platform: string
    supported: boolean
    window: { supported: boolean; excluded: boolean; variance: number } | null
    notes: string[]
  }>

  /** Connected displays, for the "which screen holds the overlay" setting. */
  screenListDisplays(): Promise<
    Array<{
      index: number
      label: string
      primary: boolean
      bounds: { x: number; y: number; width: number; height: number }
    }>
  >
  securityStatus(): Promise<SecurityStatus>
  dataSummary(): Promise<DataSummary>
  dataClear(scope: DataScope): Promise<DataSummary>
  /** Write memories, documents and meetings to one JSON bundle the user chooses. */
  dataExport(): Promise<{ ok: boolean; path?: string; error?: string }>
  sweepStorage(): Promise<DataSummary>
  diagnosticsList(): Promise<CrashReport[]>
  diagnosticsClear(): Promise<void>

  updateStatus(): Promise<UpdateStatus>
  /** Ask the release page; never downloads or installs by itself. */
  updateCheck(): Promise<UpdateStatus>
  updateDownload(): Promise<UpdateStatus>
  updateInstall(): Promise<void>
  onUpdateStatus(listener: (status: UpdateStatus) => void): () => void

  memoryList(): Promise<MemoryRecord[]>
  memoryAdd(draft: MemoryDraft): Promise<MemoryRecord[]>
  memoryUpdate(id: string, patch: Partial<MemoryDraft>): Promise<MemoryRecord[]>
  memoryDelete(id: string): Promise<MemoryRecord[]>
  memoryClear(): Promise<MemoryRecord[]>

  documentList(): Promise<DocumentRecord[]>
  documentImport(): Promise<ImportResult>
  documentDelete(id: string): Promise<DocumentRecord[]>
  documentClear(): Promise<DocumentRecord[]>

  knowledgeSearch(query: string): Promise<KnowledgeHit[]>

  integrationsGet(): Promise<DirectIntegrations>
  integrationsUpdate(patch: Partial<DirectIntegrations>): Promise<DirectIntegrations>
  integrationsSendSlack(input: { message: string; webhookUrl?: string }): Promise<{ ok: boolean; error?: string }>
  integrationsSendCrm(input: { payload: Record<string, unknown>; webhookUrl?: string }): Promise<{ ok: boolean; error?: string }>
  integrationsSendLinear(input: { issue: { title: string; description: string; teamId?: string }; apiKey?: string }): Promise<{ ok: boolean; issueUrl?: string; error?: string }>
  integrationsSendNotion(input: { page: { title: string; markdown: string; parentPageId?: string }; token?: string }): Promise<{ ok: boolean; pageUrl?: string; error?: string }>

  mcpServers(): Promise<MCPServerState[]>
  mcpAddServer(input: { name: string; command: string; args?: string[]; env?: Record<string, string>; description?: string }): Promise<MCPServerState>
  mcpRemoveServer(id: string): Promise<boolean>
  mcpToggleServer(id: string, enabled: boolean): Promise<MCPServerState | null>
  mcpTestServer(id: string): Promise<{ ok: boolean; toolsCount: number; tools?: MCPTool[]; error?: string }>

  calendarGetStatus(): Promise<CalendarSyncStatus>
  calendarSetFeedUrl(url: string | null): Promise<CalendarSyncStatus>
  calendarSync(feedUrl?: string): Promise<{ success: boolean; eventCount: number; error?: string }>
  calendarGetUpcoming(): Promise<CalendarEvent | null>
  calendarDismiss(id: string): Promise<boolean>
  calendarToggleAutoDetect(enabled: boolean): Promise<boolean>

  /** The transcript buffer the main process keeps, for crash recovery. */
  meetingTranscriptGet(): Promise<MeetingTranscriptSnapshot>
  meetingTranscriptAppend(line: string): Promise<number>
  meetingTranscriptDiscard(): Promise<void>
}
