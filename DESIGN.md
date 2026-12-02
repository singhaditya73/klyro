---
name: Klyro
description: A meeting assistant that answers in place, on warm graphite, with one brass signal.
colors:
  app-background: "#0b0a08"
  sidebar-background: "#0e0d0a"
  surface-base: "#12100c"
  surface-raised: "#1b1813"
  surface-input: "#100f0c"
  border-subtle: "rgba(237, 233, 224, 0.055)"
  border-default: "rgba(237, 233, 224, 0.1)"
  border-strong: "rgba(237, 233, 224, 0.18)"
  text-primary: "#ede9e0"
  text-secondary: "#a8a296"
  text-muted: "#7c766a"
  text-disabled: "#575248"
  action-primary: "#e7e1d4"
  action-primary-hover: "#f3eee2"
  action-primary-ink: "#12100c"
  accent: "#c9a45c"
  accent-hover: "#ddb874"
  success: "#7fa88a"
  danger: "#d06a57"
  warning: "#d2a35c"
  status-idle: "#5e594e"
  shade: "#000000"
  warm-grey-mid: "#8b8578"
  warm-grey-soft: "#ddd6c7"
  warm-grey-deep: "#2a261d"
  warm-grey-edge: "#3a352a"
  warm-grey-hover: "#232019"
typography:
  display:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "32px"
    fontWeight: 560
    lineHeight: 1.16
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "9.5px"
    fontWeight: 620
    lineHeight: 1.2
    letterSpacing: "0.13em"
  measurement:
    fontFamily: "JetBrains Mono Variable, JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  caption:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  body-sm:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "12.5px"
    fontWeight: 450
    lineHeight: 1.5
    letterSpacing: "-0.004em"
  control:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "12.8px"
    fontWeight: 480
    lineHeight: 1.35
    letterSpacing: "-0.004em"
  body-lg:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "14.5px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  title-sm:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "15px"
    fontWeight: 560
    lineHeight: 1.35
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "24px"
    fontWeight: 560
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  stat:
    fontFamily: "Inter Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, sans-serif"
    fontSize: "25px"
    fontWeight: 480
    lineHeight: 1.1
    letterSpacing: "-0.04em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  pill: "999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  8: "32px"
  10: "40px"
  12: "48px"
components:
  button-primary:
    backgroundColor: "{colors.action-primary}"
    textColor: "{colors.action-primary-ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "{colors.action-primary-hover}"
    textColor: "{colors.action-primary-ink}"
    rounded: "{rounded.sm}"
    height: "32px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "32px"
  input:
    backgroundColor: "{colors.surface-input}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "0 11px"
    height: "32px"
  badge:
    backgroundColor: "transparent"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.xs}"
    padding: "2px 6px"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.sm}"
    padding: "7px 9px"
    height: "30px"
---

# Klyro Design System

## Overview

Klyro is a machined instrument, not a dashboard. The control panel exists so someone can
verify the assistant is ready, connect the model they already pay for, see what it remembers,
and get back to the conversation. The overlay is the product; everything else recedes.

The visual world is warm graphite under bone type, ruled by hairlines, lit by a single muted
brass signal. It deliberately refuses the rounded-card grid, the orange SaaS accent, glow
gradients, glassmorphism, and the evenly-spaced feature-card dashboard that make desktop AI
tools look interchangeable.

Creative north star: **the quiet instrument** — a precision tool on a dark desk, where the
only lit thing is the state that is live.

## Colors

- **Ground** — `app-background` `#0b0a08` is warm black, not blue-black. The sidebar sits a
  hair warmer at `#0e0d0a`; raised surfaces never exceed `#1b1813`, because large lifts break
  the instrument illusion.
- **Bone** — `text-primary` `#ede9e0` is paper, not pure white. Secondary `#a8a296`, muted
  `#7c766a`, disabled `#575248`. Pure white is never used for type.
- **Brass** — `accent` `#c9a45c` is the only lit colour. It marks live state, the active
  destination dot, focus rings, and measured values that are non-zero. It is never a large
  fill and never a gradient.
- **Sage and rust** — `success` `#7fa88a` and `danger` `#d06a57` are status only. Warning
  `#d2a35c` borrows the brass family so amber never reads as a second brand colour.
- **Rules** — borders are bone at 5.5%, 10%, and 18% alpha. There is no opaque grey border.

## Typography

Inter carries the voice; JetBrains Mono carries measurement only. A number, model id,
shortcut, or token count is mono and tabular; prose, labels, and controls are Inter.

- Page titles are 32px at weight 560 with `-0.035em` tracking — set tight, the way a
  masthead is set, not a hero headline.
- Section titles are 13–16px at 560–600. Body is 13.5px on a 1.55 line height.
- Register labels (SPEND, TOKENS, PROVIDERS) are 9.5px, uppercase, 0.13em tracked — stamps,
  not sentence case.
- Never use a display font for UI, never letter-space body copy, never set a paragraph in mono.

## Layout

- A fixed 232px sidebar; the content column is fluid with a 1120px maximum measure and a
  24px gutter at 1280.
- Sections are ruled registers: a top hairline, a head row, then rows. Cards are the
  exception, reserved for a single hero (the readiness console) and discrete provider items.
- Spacing steps come from the 4px scale. Vertical rhythm between registers is 26–30px; inside
  a register, 15–17px.
- Two-column splits separate reading (left) from doing or history (right) at 1.1fr / 0.9fr.
  Below 1120px they collapse to one column; below 900px the sidebar becomes a drawer.
- The overlay is content-sized: a 40px composer, a hairline toolbar, and nothing else until
  there is an answer.

## Elevation & Depth

Depth is drawn, not floated. Panels and registers have no shadow at all. Elevation is carried
by a 1px inset bone hairline on the top edge and, for genuinely floating layers (modals, the
overlay), a soft 24–32px ambient shadow. Backdrop blur appears only on the overlay and modal
scrim, never on in-page cards.

## Shapes

Corners are milled: 4px for keys and stamps, 6px for buttons and inputs, 8px for provider
items, 10–12px for the hero console, modals, and the overlay slab. Pills exist only for
counts and status dots, never for navigation or structure. Nothing is fully rounded except a
dot.

## Components

- **Primary button** — bone fill (`#e7e1d4`) with ink text, 32px high, 6px radius. It is the
  only filled control on a page and appears at most once per view.
- **Secondary / ghost button** — transparent, 1px bone hairline, bone text; hover lifts the
  ground to `surface-hover`. Quiet buttons drop the border entirely.
- **Register** — `.group` and `.register`: a top hairline, a 12.5px head, rows separated by
  5.5% bone rules. No background, no radius, no shadow.
- **Badge** — uppercase 9.5px stamp in a hairline box; colour encodes status, words always
  repeat it.
- **Nav item** — 30px row, 12.8px label; active state is bone text plus a 4px brass dot at the
  right edge and a brass icon. No filled pill.
- **Input** — `surface-input` ground, hairline border, brass focus ring at 18% and a 1px
  `border-focus`. Mono only when the value is a measurement.
- **Ready console** — the one hero card: live dot, state, provider, model id, physical-key
  shortcut, and the Quick ask key at the right edge.

## Do's and Don'ts

- **Do** put state in words next to colour; every dot has a label.
- **Do** use hairline rules to group; let whitespace do the separating.
- **Do** set measurements in mono with tabular numerals.
- **Do** keep brass to one signal per screen.
- **Don't** introduce a second accent hue, gradient, or glow.
- **Don't** wrap every section in a rounded card or add a shadow to in-page panels.
- **Don't** use pure white, pure black, or cool grey.
- **Don't** use pill-shaped navigation or chip-style tab bars; tabs are underlined text.
- **Don't** fabricate metrics, providers, or states that the app has not measured.
