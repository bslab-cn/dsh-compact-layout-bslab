# DSH Compact Layout & Theme Engine (`dsh-compact-layout-bslab` v0.2.0)

> [简体中文](./README.md) | **English**

High-density layout and curated aesthetic theme engine for DeepSeek Harness (DSH) desktop. Zero-patch, hot-swappable without restarts, and fully compatible with `dsh-ui-zoom-bslab`.

## Core Capabilities

1. **Slim Sidebar & Tree Hierarchy**
   - Compacts top chrome, new-session button, and session rows (`26px` compact / `23px` ultra-dense) with optional icon-only navigation strip.
   - Adds subtle tree guide lines under project groups and an accent indicator on the active session.
2. **Editorial Reading Typography**
   - Enables `tabular-nums`, refined paragraph rhythm, accented headings, rounded zebra-striped tables, frosted blockquotes, and clear user-message anchors.
3. **4 Curated Theme Skins (Light & Dark Guards Built In)**
   - **Glass White**: Translucent frosted canvas.
   - **Warm Paper**: Eye-friendly warm rice paper (light) / walnut night reading (dark).
   - **Graphite Night**: Layered cool graphite dark / morning mist light.
   - **Pine Mist**: Calm pine-slate palette with muted jade accents.
4. **Floating Frosted Composer, Minimal Chrome & Zen Focus Mode**
   - Soft ambient shadow and focus glow on the composer card, plus unified minimal chrome tool menu.
   - **Zen Mode** (`Option + Command + Z`) hides sidebars for distraction-free reading and writing.
5. **Visual Swatch Console (Settings → General)**
   - Live theme swatches, 3 density presets, and independent module toggles with zero restart required.

## Keyboard Shortcuts

- `Option + Command + L`: Cycle layout density (`Compact` → `Ultra` → `Native Off`)
- `Option + Command + Z`: Toggle Zen Focus Mode

## Testing

```bash
npm test
```

## License

MIT
