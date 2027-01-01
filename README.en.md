# DSH Compact Layout, Theme Skins & Zen Focus Engine (`dsh-compact-layout-bslab` v0.2.3)

[![npm version](https://img.shields.io/npm/v/dsh-compact-layout-bslab?style=flat-square&color=e5b869&label=npm)](https://www.npmjs.com/package/dsh-compact-layout-bslab)
[![npm downloads](https://img.shields.io/npm/dm/dsh-compact-layout-bslab?style=flat-square&color=34d399&label=downloads)](https://www.npmjs.com/package/dsh-compact-layout-bslab)
[![GitHub stars](https://img.shields.io/github/stars/bslab-cn/dsh-compact-layout-bslab?style=flat-square&color=60a5fa)](https://github.com/bslab-cn/dsh-compact-layout-bslab)
[![License: MIT](https://img.shields.io/badge/license-MIT-8b5cf6?style=flat-square)](./LICENSE)

> [简体中文](./README.md) | **English** | Website: [bslab.cn](https://bslab.cn)
>
> **v0.2.3 Highlights**: Adds `classifyLayoutMutations` filtering so high-frequency LLM token streaming triggers zero full-document `blockquote` or sidebar scans, syncing only when blockquotes or navigation nodes actually change.

An all-in-one **UI beautification, curated theme skins, slim sidebar, editorial typography, and Zen focus mode** plugin for **DeepSeek Harness (DSH)** by BSLab.
Zero-patch, hot-swappable without restarts, compatible with **DSH 0.2.x / 0.3.0+**, and designed to work seamlessly alongside `dsh-ui-zoom-bslab`.

## Visual Showcase

![dsh-compact-layout-bslab live demo: theme switching, compact density, and Zen mode](https://raw.githubusercontent.com/bslab-cn/dsh-compact-layout-bslab/main/docs/assets/demo.gif)

*Live demo: hot-swap day/night theme skins, ultra-dense sidebar, and Zen focus mode with zero restarts.*

| 4 Day/Night Theme Skins Side by Side | 3 Density Modes & Zen Focus Mode |
| :---: | :---: |
| ![Comparison of 4 day/night curated theme skins](https://raw.githubusercontent.com/bslab-cn/dsh-compact-layout-bslab/main/docs/assets/themes-showcase.png) | ![Three sidebar density modes and distraction-free Zen focus mode](https://raw.githubusercontent.com/bslab-cn/dsh-compact-layout-bslab/main/docs/assets/density-zen.png) |
| *Zero-restart hot switching with light/dark guardrails* | *Comfortable / Compact / Ultra-Dense + `⌥⌘Z` Zen Focus* |

---

## Key Highlights

1. **Slim Sidebar & Linear-Style Tree Hierarchy**
   - Compacts top chrome, new-session row, and session list (`26px` Compact / `23px` Ultra-Dense / Native Off) with an optional icon-only navigation strip.
   - Adds subtle tree guide lines under project groups and a `3px` accent highlight on the active session.
2. **7 Curated Theme Skins (Built-In Light & Dark Guards)**
   - **Glass White**: Crisp Apple-inspired frosted glassmorphism canvas.
   - **Warm Paper**: Eye-care warm rice paper (light) / walnut night-reading palette (dark).
   - **Graphite Night**: Linear-style layered cool graphite (dark) / morning mist (light).
   - **Pine Mist**: Calm pine-slate canvas with muted jade accents.
   - **Tide**: Deep-sea blue with ice-blue accents, covering code highlighting, diffs, and status colors.
   - **Sky**: Floating rounded panels, blue prompt bubbles, and tinted step cards; collects screenshot and command buttons into the composer toolbox.
   - **Wisteria & White Peach** keeps the sidebar, desk, chat, settings and previews in sync. Local color changes start at 05:00, 09:00, 17:00 and 21:00. The app’s light or dark setting stays in effect.
3. **Editorial Reading Typography**
   - Enables `tabular-nums`, refined paragraph rhythm, accented `H2/H3` headings, rounded zebra-striped tables, frosted blockquotes with a **one-click top-right copy button** (plain-text extraction, copied feedback, clean unmount), and clear user-message anchors.
4. **Floating Frosted Composer & Zen Focus Mode**
   - Elevates the composer with soft ambient shadows and focus glow, plus optional minimal chrome toolbar consolidation whose menu floats cleanly outside the composer with scoped styles.
   - **Zen Focus Mode** (`Option + Command + Z`) hides both sidebars for distraction-free reading and writing.
5. **Visual Swatch Console (Settings → General)**
   - Live theme swatches, 3 density presets, and 6 independent module toggles—instant preview with zero restart.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Option + Command + L` | Cycle layout density (`Compact` → `Ultra` → `Native Off`) |
| `Option + Command + Z` | Toggle Zen Focus Mode |

---

## Installation

```bash
dsh plugin add dsh-compact-layout-bslab
```

Or search **`dsh-compact-layout-bslab`** (or keywords: `theme`, `skin`, `compact`, `zen-mode`, `sidebar`, `glassmorphism`, `typography`, `blockquote-copy`) in the DeepSeek Harness Plugin Market and click Install.

## Changelog

### v0.2.3
- Added `classifyLayoutMutations` filtering to skip full-document `blockquote` and sidebar scans during plain-text LLM token streaming.

### v0.2.2
- Added a **one-click copy button** at the top-right corner of chat blockquotes (plain-text extraction, copied state feedback, and automatic cleanup on unmount).
- Refined the minimal-mode toolbar menu to float outside the composer with scoped styling.

### v0.2.1
- Added vector icon, bilingual marketplace metadata, and search keywords.
- Updated DSH `0.3.0` right sidebar selector compatibility (`_right` → `_rightbarCol`) and turned minimal toolbar consolidation off by default.

### v0.2.0
- Released as `dsh-compact-layout-bslab` with 4 day/night theme skins, editorial typography, visual swatch console, floating composer, and Zen Focus Mode.

## Local Testing

```bash
npm test
```

## License

MIT License · BSLab ([GitHub](https://github.com/bslab-cn/dsh-compact-layout-bslab))
