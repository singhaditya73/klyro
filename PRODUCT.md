# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People in live conversations where looking things up is costly: sales calls, customer
interviews, user-research sessions, recruiting interviews, and internal meetings. They are
at a desk or on a laptop, often sharing their screen, and need an answer without breaking
the flow of the conversation or revealing that they looked.

## Product Purpose

Klyro is a meeting and interview assistant that opens as a hotkey overlay on top of whatever
the user is doing. It answers questions about the screen or the conversation in place, using
models and agents the user already has. Success means the user gets a correct, grounded
answer in a second or two and stays present in the conversation.

## Positioning

The product owns the gap between "I have a model" and "I can use it mid-conversation". It is
model-agnostic (OpenCode, Claude Code, Codex, Antigravity, Ollama, or any API key), keeps
memory and documents local, and measures every status it shows instead of claiming it. It is
an independent implementation; no proprietary third-party source or assets are used.

## Operating Context

- Electron desktop app for Windows, macOS and Linux; dark-first, always-on-top overlay.
- The overlay is the product; the control panel is opened rarely to configure providers,
  memory, integrations, privacy, and meetings.
- Conversations are ephemeral by default; history is opt-in.
- The app may run during screen shares, so privacy and invisibility are functional needs.
- Users arrive with existing provider accounts and local tools; Klyro sells no subscription
  and holds no keys of its own.

## Capabilities and Constraints

- Overlay: ask, talk, record one question, listen to a meeting, capture the screen, switch
  models mid-meeting, private mode, instant replay.
- Control panel: Home dashboard, Models & Agents (hosted, local, agent CLIs), Knowledge
  (memory and documents), Meetings & Interviews, Integrations & MCP, Settings, Privacy & Data.
- Every connection state is measured (a provider is "running" only if it answered).
- Local-first storage, encrypted secrets, explicit privacy controls; no invented metrics.
- The interface is React + TypeScript with a single shared stylesheet and a preload IPC bridge.

## Brand Commitments

- Name: Klyro. Existing mark in `src/renderer/src/assets/logo/`.
- Voice: direct, calm, factual. No hype, no emoji, no exclamation marks.
- Independent, privacy-respecting, bring-your-own-model.

## Evidence on Hand

- Working application and views in `src/renderer/src/components/`; feature truth in
  `docs/FEATURE_MATRIX.md`; brand mark in `src/renderer/src/assets/logo/`.
- No customer logos, testimonials, benchmarks or pricing exist; do not fabricate them.

## Product Principles

1. The answer arrives without breaking the conversation.
2. Show measured state, never claimed state.
3. The user's models, keys and data stay theirs.
4. Configuration is quiet; the overlay is the product.
5. Privacy is a control the user can verify, not a promise in copy.

## Accessibility & Inclusion

Keyboard-first operation, visible focus, reduced-motion support, and text contrast suitable
for long sessions. Status is always stated in words as well as colour.
