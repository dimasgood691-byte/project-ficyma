---
name: "FICYMA Circular Eco"
description: "Clean, light-first mobile and web design system for FICYMA smart waste pickup and digital balance rewards."
---

## Overview

FICYMA (Future Integrated Circular Yield Management Application) embodies a calm, trustworthy, and approachable eco-fintech aesthetic. Built for Indonesian citizens (Warga) and field collection officers (Petugas), the interface pairs crisp white cards on a soft cool-gray canvas with fresh leaf-green and sage accents to make waste reporting, weighing, and reward redemption feel effortless, transparent, and rewarding.

The design style blends **Corporate / Modern** clarity with **Minimalism**: generous breathing room, friendly rounded geometry, tabular currency figures, and large touch-friendly targets (minimum 44px height) for one-handed mobile use that expands cleanly into a structured desktop layout.

## Colors

The palette anchors on the user-specified brand and neutral colors, paired with contrast-compliant semantic roles for light mode.

- **Leaf Green (`#2E7D32`)**: Primary brand action color for CTAs, active navigation states, balance highlights, and positive yield indicators.
- **Forest Sage (`#4A7C59`) & Soft Sage (`#6B9E78`)**: Secondary eco-accents for supporting badges, category icons, and subtle tinted containers.
- **Canvas Gray (`#F5F7F6`) & Pure White (`#FFFFFF`)**: Crisp white elevated cards resting on a soft cool-gray canvas.
- **Charcoal (`#1A221E`) & Muted Slate (`#64746B`)**: High-legibility dark neutral text and secondary metadata.

```yaml
colors:
  leaf-green: "#2E7D32"
  forest-sage: "#4A7C59"
  soft-sage: "#6B9E78"
  canvas-gray: "#F5F7F6"
  pure-white: "#FFFFFF"
  charcoal: "#1A221E"
  muted-slate: "#64746B"
  success: "#2E7D32"
  on-success: "#FFFFFF"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#2E7D32"
    on-primary: "#FFFFFF"
    primary-container: "#E8F5E9"
    on-primary-container: "#1B5E20"
    secondary: "#4A7C59"
    on-secondary: "#FFFFFF"
    secondary-container: "#EAF3EC"
    on-secondary-container: "#1E5031"
    tertiary: "#6B9E78"
    on-tertiary: "#2C2C2C"
    tertiary-container: "#DCE5DE"
    on-tertiary-container: "#1A221E"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F5F7F6"
    on-background: "#1A221E"
    surface: "#F5F7F6"
    on-surface: "#1A221E"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EDF6EF"
    surface-container: "#E7F0E9"
    surface-container-high: "#E2EAE4"
    surface-container-highest: "#DCE5DE"
    surface-variant: "#DBE6D5"
    on-surface-variant: "#5A6860"
    outline: "#707A6C"
    outline-variant: "#D9E2DC"
    inverse-surface: "#1A221E"
    inverse-on-surface: "#F5F7F6"
    inverse-primary: "#88D982"
```

## Typography

**Plus Jakarta Sans** leads headlines, balance figures, and navigation labels with friendly geometric clarity, paired with **Instrument Sans** for body copy, form labels, and transaction metadata, and **Spline Sans Mono** for tabular reference codes. All currency (`Rp45.000`) and weight (`3.5 kg`) figures use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first single-column layout (`390px` viewport) with a sticky compact top header and fixed 4-tab bottom navigation bar (`Home`, `Report`, `Wallet`, `Profile`) for Warga screens, expanding smoothly at `md:` and `lg:` breakpoints into a centered `max-w-5xl` container with a persistent top/side navigation shell while preserving card spacing. Built on a strict 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 20px
  section: 24px
  page-margin: 16px
```

## Elevation & Depth

Subtle **Low-contrast outlines** (`1px solid` using `light-outline-variant`) paired with soft ambient elevation on primary cards and floating bottom navigation. No heavy drop shadows, no backdrop-blur glassmorphism, and no decorative accent stripes.

## Shapes

Friendly, tactile rounded corners: `16px`–`24px` (`lg` and `xl`) for cards and balance highlights, `12px` (`md`) for inputs and secondary buttons, and pill (`full`) for primary CTAs, status badges, and quick-select chips.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, understated feedback on interactive selectors, tabs, and confirmation banners. Only `transform`, `opacity`, and color properties animate.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, clear, and practical Indonesian. Encouraging eco-action without hype.
- **Capitalisation:** Sentence case for headings and body; short 1–3 word labels for buttons and navigation tabs (`Laporkan Sampah`, `Tukar Reward`, `Kirim Laporan`, `Selesai`).
- **Terminology:** Consistent Indonesian domain terms: *Saldo Digital*, *Organik*, *Plastik*, *Lainnya*, *Petugas*, *Warga*, *Setoran*, *Penukaran*.
- **Numbers & Currency:** Indonesian Rupiah formatted without decimals (`Rp45.000`, `+Rp15.000`, `-Rp10.000`), weights in `kg` (`3.5 kg`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
