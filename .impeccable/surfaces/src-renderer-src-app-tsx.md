---
version: 1
slug: "src-renderer-src-app-tsx"
primary_target: "src/renderer/src/App.tsx"
related_targets: ["src/renderer/src/components/HomeView.tsx","src/renderer/src/OverlayApp.tsx"]
---

# Surface brief — Klyro control panel + overlay

Mode: Operate
Targets: `src/renderer/src/App.tsx`, `src/renderer/src/components/HomeView.tsx`,
`src/renderer/src/OverlayApp.tsx`, `src/renderer/src/styles.css`

Audience: people who configure Klyro once and then use the overlay mid-conversation.
Job: verify the assistant is ready, connect a model, see what it knows, and get back to the call.
Constraints: React + one shared stylesheet, no new dependencies, dark-first Electron window,
all existing behaviour and copy preserved except where copy is restyled in place. Keyboard
focus, reduced motion, and status-in-words must survive.

## Direction contract

THESIS: The control panel is a machined instrument, not a dashboard of cards. It refuses the
rounded-card grid, the orange SaaS accent, and the glow that make desktop AI tools look
interchangeable. Information sits on warm graphite in ruled registers; one brass signal marks
what is live.

OWN-WORLD: Warm near-black ground (#0C0B09 → #14120E), bone type (#EDE9E0), stone secondary
(#A8A296), hairline rules at 8–12% bone, a single muted brass (#C9A45C) for live and active
signal, sage for success and rust for failure. Inter for voice, JetBrains Mono only for
measurement (model ids, tokens, shortcuts, numbers). 1px rules, 10–12px radii, no glass, no
gradients on surfaces, shadows only as 1px inset hairlines and a soft 24px ambient on floating
layers. Buttons are physical keys: bone fill for primary, hairline ghost for secondary.

STORY: The user sees at a glance that Klyro is ready, what model will answer, how to summon it,
and what it remembers — then leaves. Configuration reads as a register of measured rows, not a
wall of forms.

FIRST VIEWPORT: A 232px sidebar with the Klyro mark, tracked wordmark, and grouped destinations
marked by a brass dot when active. The content column opens with a 38px title and a measured
description on the left, then a full-width readiness register: a live status line, the active
provider and model, the hotkey drawn as physical keys, and the Quick ask key at the right edge.
Below it, a ruled metrics register and two columns of quiet rows. No card grid.

FORM: Pinned by the user's selection, "Quiet instrument"; seed: none (pinned) "Quiet instrument (Recommended)".
Signature interaction: the readiness register's live dot and the physical-key shortcut; view
entry is a single 6px rise over 280ms, and pressing the Quick ask key gives a 1px key travel.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the
verdict, DESIGN.md, and every shipping raster carrying its provenance.
