window.__ModuleLoader__.load({
  id: "dsh-compact-layout",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const name = "dsh-compact-layout";
    const inject = ["slots"];

    const STORAGE_KEY = "dsh_compact_layout_prefs_v1";
    const LAYOUT_STYLE_ID = "dsh-compact-layout-style";
    const UI_STYLE_ID = "dsh-compact-layout-ui";
    const TOAST_ID = "dsh-compact-layout-toast";
    const BODY_MODE_ATTR = "data-dsh-compact-mode";
    const BODY_NAV_ATTR = "data-dsh-compact-nav";
    const BODY_WIDE_ATTR = "data-dsh-compact-wide";

    const VALID_MODES = Object.freeze(["compact", "ultra", "off"]);
    const MODE_LABELS = Object.freeze({
      compact: "舒适紧凑",
      ultra: "极客高密",
      off: "原生关闭",
    });

    const DEFAULT_PREFS = Object.freeze({
      mode: "compact",
      navIconStrip: true,
      widenMain: true,
    });

    function normalizePrefs(raw = {}) {
      const mode = VALID_MODES.includes(raw?.mode) ? raw.mode : DEFAULT_PREFS.mode;
      const navIconStrip =
        typeof raw?.navIconStrip === "boolean"
          ? raw.navIconStrip
          : DEFAULT_PREFS.navIconStrip;
      const widenMain =
        typeof raw?.widenMain === "boolean" ? raw.widenMain : DEFAULT_PREFS.widenMain;
      return { mode, navIconStrip, widenMain };
    }

    function nextMode(current) {
      const idx = VALID_MODES.indexOf(current);
      return VALID_MODES[(idx + 1) % VALID_MODES.length];
    }

    function describeStatus(prefs) {
      if (prefs.mode === "off") {
        return "原生默认排版（未启用紧凑优化）";
      }
      const parts = [MODE_LABELS[prefs.mode] || "舒适紧凑"];
      parts.push(prefs.navIconStrip ? "导航图标条" : "导航紧凑列表");
      parts.push(prefs.widenMain ? "主对话区已拓宽" : "主对话区保持原生");
      return parts.join(" · ");
    }

    /**
     * 生成高优先级紧凑排版 CSS。
     * 所有选择器均采用模块类名语义后缀（如 [class*="_logoRow"]），
     * 兼容 DSH 版本升级时的 CSS Modules 哈希变化；绝不使用 CSS zoom，零弹窗坐标偏移。
     */
    function buildLayoutCss() {
      return `
/* ================= 1. 左侧栏基础瘦身（compact / ultra 共用） ================= */
html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]),
html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) {
  --dsh-sidebar-inline-padding: 6px;
  --dsh-sidebar-row-padding: 9px;
  --dsh-sidebar-label-gap: 5px;
  --dsh-sidebar-paint-inset: 2px;
}

/* 顶部红绿灯栏压薄（保留 macOS 红绿灯与窗口拖拽安全高度） */
html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) > [class*="_topStrip"] {
  height: 36px;
  padding: 0 8px 0;
}

html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) > [class*="_topStrip"] {
  height: 34px;
  padding: 0 8px 0;
}

/* 品牌标题行：从 60px 大幅压薄到 30px，ultra 档直接隐藏大字标题 */
html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) > [class*="_topStrip"] + [class*="_logoRow"] {
  margin-top: -4px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) > [class*="_logoRow"] {
  height: 30px;
  padding: 2px 0 2px 6px;
  margin-bottom: 2px;
  gap: 6px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) [class*="_brandName"] {
  font-size: 14px;
  line-height: 20px;
  height: 20px;
  letter-spacing: 0.01em;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) [class*="_brandIdentity"] {
  height: 20px;
  gap: 4px;
}

html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) > [class*="_logoRow"] {
  height: 0;
  min-height: 0;
  padding: 0;
  margin: 0;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

/* 「新会话」按钮从 38px 压精干 */
html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) [class*="_newSessionRow"] {
  margin-top: 2px;
  margin-bottom: 2px;
  gap: 4px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) [class*="_newSession"] {
  height: 28px;
  padding: 3px 10px;
  font-size: 13px;
  line-height: 20px;
  border-radius: var(--dsw-radius-sm, 6px);
}

html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) [class*="_newSessionRow"] {
  margin-top: 2px;
  margin-bottom: 2px;
  gap: 4px;
}

html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) [class*="_newSession"] {
  height: 25px;
  padding: 2px 8px;
  font-size: 12.5px;
  line-height: 18px;
  border-radius: var(--dsw-radius-sm, 6px);
}

/* 滚动容器顶部空隙收紧 */
html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) [class*="_scrollRegion"],
html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) [class*="_scrollRegion"] {
  margin-top: 2px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) [class*="_scrollArea"],
html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) [class*="_scrollArea"] {
  grid-template-rows: 2px max-content 2px max-content;
}

/* ================= 2. 导航区（紧凑列表 vs 紧凑图标条） ================= */
/* 未开启图标条时：仍压薄行高 */
html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="0"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="0"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] {
  gap: 1px;
  margin-bottom: 4px;
}

html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="0"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelRow"] {
  min-height: 26px;
  padding-top: 2px;
  padding-bottom: 2px;
  font-size: 13px;
  line-height: 20px;
}

html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="0"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelRow"] {
  min-height: 24px;
  padding-top: 1px;
  padding-bottom: 1px;
  font-size: 12.5px;
  line-height: 18px;
}

/* 开启图标条时：导航入口横向排成一排紧凑图标 */
html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px;
  margin-bottom: 4px;
  padding: 2px 2px 4px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.14));
}

html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] > [class*="_panelEntry"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] > [class*="_panelEntry"],
html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] > [class*="_moreAnchor"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] > [class*="_moreAnchor"] {
  flex: none;
  border-inline: 0;
  border-radius: var(--dsw-radius-sm, 6px);
}

html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelRow"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelRow"] {
  width: 30px;
  height: 28px;
  min-height: 28px;
  padding: 0;
  border-inline: 0;
  justify-content: center;
  border-radius: var(--dsw-radius-sm, 6px);
}

html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelTitle"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelTitle"],
html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelUnpin"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelUnpin"] {
  display: none;
}

/* ================= 3. 工作区标题栏 + 项目/会话行高压缩 ================= */
html body[${BODY_MODE_ATTR}="compact"] [class*="_regionArea"] [class*="_root"] {
  --workspace-toolbar-height: 26px;
}

html body[${BODY_MODE_ATTR}="ultra"] [class*="_regionArea"] [class*="_root"] {
  --workspace-toolbar-height: 24px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_sectionHeader"] {
  height: 26px;
  font-size: 12px;
}

html body[${BODY_MODE_ATTR}="ultra"] [class*="_sectionHeader"] {
  height: 24px;
  font-size: 11.5px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_projectRow"],
html body[${BODY_MODE_ATTR}="compact"] [class*="_sessionRow"] {
  height: 26px;
  font-size: 13px;
  padding-inline-end: 6px;
}

html body[${BODY_MODE_ATTR}="ultra"] [class*="_projectRow"],
html body[${BODY_MODE_ATTR}="ultra"] [class*="_sessionRow"] {
  height: 23px;
  font-size: 12.5px;
  padding-inline-end: 4px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_projectRow"] [class*="_title"],
html body[${BODY_MODE_ATTR}="compact"] [class*="_sessionRow"] [class*="_title"],
html body[${BODY_MODE_ATTR}="ultra"] [class*="_projectRow"] [class*="_title"],
html body[${BODY_MODE_ATTR}="ultra"] [class*="_sessionRow"] [class*="_title"] {
  line-height: 18px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_searchResultRow"],
html body[${BODY_MODE_ATTR}="ultra"] [class*="_searchResultRow"] {
  min-height: 40px;
  padding-top: 2px;
  padding-bottom: 2px;
}

/* 左侧栏底部设置区收紧 */
html body[${BODY_MODE_ATTR}="compact"] [class*="_footArea"] button,
html body[${BODY_MODE_ATTR}="ultra"] [class*="_footArea"] button {
  min-height: 28px;
  padding-top: 3px;
  padding-bottom: 3px;
}

/* ================= 4. 主对话区顶栏压薄 + 宽屏阅读/输入区拓宽 ================= */
html body[${BODY_MODE_ATTR}="compact"][${BODY_WIDE_ATTR}="1"] [data-phase] > [class*="_header"] {
  min-height: 46px;
  padding: 6px 20px 4px 16px;
}

html body[${BODY_MODE_ATTR}="ultra"][${BODY_WIDE_ATTR}="1"] [data-phase] > [class*="_header"] {
  min-height: 40px;
  padding: 4px 16px 2px 14px;
}

html body[${BODY_MODE_ATTR}="compact"][${BODY_WIDE_ATTR}="1"] [data-phase] [class*="_body"] {
  --dsh-chat-content-width: var(
    --dsh-chat-user-width,
    clamp(760px, calc(var(--dsh-conversation-column-width, 0px) * 0.84), 1180px)
  );
  --dsh-composer-card-max-width: calc(var(--dsh-chat-content-width) + 28px);
  --dsh-composer-side-clearance: 12px;
}

html body[${BODY_MODE_ATTR}="ultra"][${BODY_WIDE_ATTR}="1"] [data-phase] [class*="_body"] {
  --dsh-chat-content-width: var(
    --dsh-chat-user-width,
    clamp(800px, calc(var(--dsh-conversation-column-width, 0px) * 0.92), 1400px)
  );
  --dsh-composer-card-max-width: calc(var(--dsh-chat-content-width) + 24px);
  --dsh-composer-side-clearance: 8px;
}
`;
    }

    function buildSettingsUiCss() {
      return `
.dcl-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.16));
}
.dcl-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1;
}
.dcl-title {
  color: var(--dsw-alias-label-primary, inherit);
  font-size: var(--dsw-font-s-14-font-size, 14px);
  line-height: var(--dsw-font-s-14-line-height, 22px);
  font-weight: 500;
}
.dcl-desc {
  color: var(--dsw-alias-label-secondary, rgba(127, 127, 127, 0.9));
  font-size: var(--dsw-font-xxs-12-font-size, 12px);
  line-height: var(--dsw-font-xxs-12-line-height, 18px);
}
.dcl-status {
  color: var(--dsw-alias-state-business-primary, #3b82f6);
  font-size: var(--dsw-font-xxs-12-font-size, 12px);
  line-height: var(--dsw-font-xxs-12-line-height, 18px);
}
.dcl-controls {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex-shrink: 0;
}
.dcl-seg {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, 0.12));
  gap: 2px;
}
.dcl-seg-btn {
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary, inherit);
  padding: 4px 10px;
  border-radius: var(--dsw-radius-sm, 6px);
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dcl-seg-btn[data-active="1"] {
  background: var(--dsw-alias-bg-base, #ffffff);
  color: var(--dsw-alias-label-primary, inherit);
  font-weight: 500;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}
.dcl-toggles {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.dcl-chip {
  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.22));
  background: transparent;
  color: var(--dsw-alias-label-secondary, inherit);
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 16px;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}
.dcl-chip[data-on="1"] {
  border-color: var(--dsw-alias-state-business-primary, #3b82f6);
  background: rgba(59, 130, 246, 0.12);
  color: var(--dsw-alias-state-business-primary, #3b82f6);
  font-weight: 500;
}
.dcl-chip:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
#${TOAST_ID} {
  position: fixed;
  top: 18px;
  right: 22px;
  z-index: 2147483000;
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(24, 24, 27, 0.88);
  color: #f4f4f5;
  font-size: 12.5px;
  line-height: 18px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
  pointer-events: none;
  opacity: 0;
  transform: translateY(-6px);
  transition: opacity 160ms ease, transform 160ms ease;
}
#${TOAST_ID}[data-show="1"] {
  opacity: 1;
  transform: translateY(0);
}
`;
    }

    function ensureStyleTag(doc, id, cssText) {
      if (!doc || !doc.head) return null;
      let el = doc.getElementById(id);
      if (!el) {
        el = doc.createElement("style");
        el.id = id;
        doc.head.appendChild(el);
      }
      if (el.textContent !== cssText) {
        el.textContent = cssText;
      }
      return el;
    }

    function syncBodyAttributes(doc, prefs) {
      if (!doc || !doc.body) return;
      if (prefs.mode === "off") {
        doc.body.removeAttribute(BODY_MODE_ATTR);
        doc.body.removeAttribute(BODY_NAV_ATTR);
        doc.body.removeAttribute(BODY_WIDE_ATTR);
        return;
      }
      doc.body.setAttribute(BODY_MODE_ATTR, prefs.mode);
      doc.body.setAttribute(BODY_NAV_ATTR, prefs.navIconStrip ? "1" : "0");
      doc.body.setAttribute(BODY_WIDE_ATTR, prefs.widenMain ? "1" : "0");
    }

    /**
     * 图标条模式下给导航按钮补全原生 title，悬停可清晰看到中文名称。
     */
    function syncPanelButtonTitles(doc, enabled) {
      if (!doc || typeof doc.querySelectorAll !== "function") return;
      const buttons = doc.querySelectorAll('[class*="_panelList"] [class*="_panelRow"]');
      for (const btn of buttons) {
        if (!btn || typeof btn.getAttribute !== "function") continue;
        if (enabled) {
          const label = btn.getAttribute("aria-label");
          if (label && !btn.getAttribute("title")) {
            btn.setAttribute("title", label);
            btn.setAttribute("data-dcl-title", "1");
          }
        } else if (btn.getAttribute("data-dcl-title") === "1") {
          btn.removeAttribute("title");
          btn.removeAttribute("data-dcl-title");
        }
      }
    }

    function loadStoredPrefs(fallbackConfig) {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            return normalizePrefs(parsed);
          }
        }
      } catch {}
      return normalizePrefs(fallbackConfig);
    }

    function saveStoredPrefs(prefs) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      } catch {}
    }

    let activeInstanceDispose = null;

    function apply(ctx, config = {}) {
      if (config && config.enabled === false) {
        if (typeof activeInstanceDispose === "function") {
          activeInstanceDispose();
        }
        return;
      }

      const install = () => {
        if (typeof activeInstanceDispose === "function") {
          activeInstanceDispose();
        }

        let disposed = false;
        let toastTimer = null;
        let titleSyncTimer = null;
        let prefs = loadStoredPrefs(config);
        const listeners = new Set();

        ensureStyleTag(document, LAYOUT_STYLE_ID, buildLayoutCss());
        ensureStyleTag(document, UI_STYLE_ID, buildSettingsUiCss());

        function showToast(text) {
          if (!document.body) return;
          let el = document.getElementById(TOAST_ID);
          if (!el) {
            el = document.createElement("div");
            el.id = TOAST_ID;
            document.body.appendChild(el);
          }
          el.textContent = text;
          el.setAttribute("data-show", "1");
          if (toastTimer) clearTimeout(toastTimer);
          toastTimer = setTimeout(() => {
            if (el) el.setAttribute("data-show", "0");
          }, 1800);
        }

        function getSnapshot() {
          return {
            prefs: { ...prefs },
            summary: describeStatus(prefs),
          };
        }

        function notify() {
          const snap = getSnapshot();
          for (const fn of listeners) {
            try {
              fn(snap);
            } catch {}
          }
        }

        function applyNow() {
          if (disposed) return;
          syncBodyAttributes(document, prefs);
          syncPanelButtonTitles(document, prefs.mode !== "off" && prefs.navIconStrip);
        }

        function scheduleTitleSync() {
          if (disposed || titleSyncTimer) return;
          titleSyncTimer = setTimeout(() => {
            titleSyncTimer = null;
            if (!disposed) {
              syncPanelButtonTitles(document, prefs.mode !== "off" && prefs.navIconStrip);
            }
          }, 120);
        }

        function updatePrefs(patch, toastMessage) {
          prefs = normalizePrefs({ ...prefs, ...patch });
          saveStoredPrefs(prefs);
          applyNow();
          notify();
          if (toastMessage) {
            showToast(toastMessage);
          }
        }

        // 快捷键：Option + Command + L 循环切换三档排版模式
        const onKeyDown = (event) => {
          if (disposed || !event) return;
          if (!event.metaKey || !event.altKey || event.ctrlKey || event.shiftKey) return;
          const code = String(event.code || "");
          const key = String(event.key || "").toLowerCase();
          if (code === "KeyL" || key === "l") {
            event.preventDefault();
            const mode = nextMode(prefs.mode);
            updatePrefs({ mode }, `DSH 排版：${MODE_LABELS[mode]}`);
          }
        };

        document.addEventListener("keydown", onKeyDown, true);

        // 监听左侧栏动态重绘，保持导航图标条的悬停提示同步
        let domObserver = null;
        if (typeof MutationObserver === "function" && document.body) {
          domObserver = new MutationObserver(() => {
            if (prefs.mode !== "off" && prefs.navIconStrip) {
              scheduleTitleSync();
            }
          });
          domObserver.observe(document.body, { childList: true, subtree: true });
        }

        // 在「设置 → 通用」注册原生风格配置行
        let disposeSettingsSlot = null;
        try {
          const ReactMod = require("react");
          const h = ReactMod?.createElement;
          const useState = ReactMod?.useState;
          const useEffect = ReactMod?.useEffect;
          if (
            typeof h === "function" &&
            typeof useState === "function" &&
            typeof useEffect === "function" &&
            ctx?.slots &&
            typeof ctx.slots.inject === "function" &&
            typeof ctx.slots.register === "function"
          ) {
            function CompactLayoutSettingsRow() {
              const [snap, setSnap] = useState(() => getSnapshot());
              useEffect(() => {
                const sub = (next) => setSnap(next);
                listeners.add(sub);
                setSnap(getSnapshot());
                return () => {
                  listeners.delete(sub);
                };
              }, []);

              const modes = [
                { id: "compact", label: "舒适紧凑" },
                { id: "ultra", label: "极客高密" },
                { id: "off", label: "原生关闭" },
              ];
              const isOff = snap.prefs.mode === "off";

              return h(
                "div",
                { className: "dcl-row" },
                h(
                  "div",
                  { className: "dcl-meta" },
                  h("div", { className: "dcl-title" }, "高密度紧凑排版（左侧栏瘦身 / 主区拓宽）"),
                  h(
                    "div",
                    { className: "dcl-desc" },
                    "压薄左上角标题与新会话按钮、收紧工作区行高、将导航入口改为紧凑图标条，并适度拓宽主对话区。快捷键：Option + Command + L",
                  ),
                  h("div", { className: "dcl-status" }, `当前状态：${snap.summary}`),
                ),
                h(
                  "div",
                  { className: "dcl-controls" },
                  h(
                    "div",
                    { className: "dcl-seg", role: "group", "aria-label": "排版密度" },
                    ...modes.map((m) =>
                      h(
                        "button",
                        {
                          key: m.id,
                          type: "button",
                          className: "dcl-seg-btn",
                          "data-active": snap.prefs.mode === m.id ? "1" : "0",
                          onClick: () => updatePrefs({ mode: m.id }),
                        },
                        m.label,
                      ),
                    ),
                  ),
                  h(
                    "div",
                    { className: "dcl-toggles" },
                    h(
                      "button",
                      {
                        type: "button",
                        className: "dcl-chip",
                        disabled: isOff,
                        "data-on": snap.prefs.navIconStrip ? "1" : "0",
                        onClick: () =>
                          updatePrefs({ navIconStrip: !snap.prefs.navIconStrip }),
                      },
                      snap.prefs.navIconStrip ? "✓ 导航改图标条" : "导航改图标条",
                    ),
                    h(
                      "button",
                      {
                        type: "button",
                        className: "dcl-chip",
                        disabled: isOff,
                        "data-on": snap.prefs.widenMain ? "1" : "0",
                        onClick: () => updatePrefs({ widenMain: !snap.prefs.widenMain }),
                      },
                      snap.prefs.widenMain ? "✓ 拓宽主对话区" : "拓宽主对话区",
                    ),
                  ),
                ),
              );
            }

            disposeSettingsSlot = ctx.slots.inject("settings.general.item", () =>
              ctx.slots.register(
                {
                  name: "settings.general.item",
                  id: "compact-layout",
                  order: 13,
                },
                CompactLayoutSettingsRow,
              ),
            );
          }
        } catch {}

        applyNow();

        const dispose = () => {
          if (disposed) return;
          disposed = true;
          if (activeInstanceDispose === dispose) {
            activeInstanceDispose = null;
          }
          if (toastTimer) clearTimeout(toastTimer);
          if (titleSyncTimer) clearTimeout(titleSyncTimer);
          domObserver?.disconnect?.();
          document.removeEventListener("keydown", onKeyDown, true);
          try {
            if (typeof disposeSettingsSlot === "function") disposeSettingsSlot();
            else disposeSettingsSlot?.dispose?.();
          } catch {}
          syncPanelButtonTitles(document, false);
          document.body?.removeAttribute(BODY_MODE_ATTR);
          document.body?.removeAttribute(BODY_NAV_ATTR);
          document.body?.removeAttribute(BODY_WIDE_ATTR);
          document.getElementById(LAYOUT_STYLE_ID)?.remove();
          document.getElementById(UI_STYLE_ID)?.remove();
          document.getElementById(TOAST_ID)?.remove();
          listeners.clear();
        };

        activeInstanceDispose = dispose;
        return dispose;
      };

      if (ctx && typeof ctx.effect === "function") {
        ctx.effect(install);
      } else {
        install();
      }
    }

    exports.name = name;
    exports.inject = inject;
    exports.apply = apply;
    exports.normalizePrefs = normalizePrefs;
    exports.nextMode = nextMode;
    exports.describeStatus = describeStatus;
    exports.buildLayoutCss = buildLayoutCss;
    exports.syncBodyAttributes = syncBodyAttributes;
    exports.syncPanelButtonTitles = syncPanelButtonTitles;
    return module.exports;
  },
});
