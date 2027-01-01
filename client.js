window.__ModuleLoader__.load({
  id: "dsh-compact-layout-bslab",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const name = "dsh-compact-layout-bslab";
    const inject = ["slots"];

    const STORAGE_KEY = "dsh_compact_layout_prefs_v2";
    const LEGACY_STORAGE_KEY = "dsh_compact_layout_prefs_v1";
    const LAYOUT_STYLE_ID = "dsh-compact-layout-style";
    const SKIN_STYLE_ID = "dsh-compact-layout-skins";
    const UI_STYLE_ID = "dsh-compact-layout-ui";
    const TOAST_ID = "dsh-compact-layout-toast";
    const ZEN_PILL_ID = "dsh-compact-layout-zen-pill";
    const ORPHAN_TOOLTIP_ATTR = "data-dcl-orphaned-tooltip";
    const ORPHAN_TOOLTIP_SELECTOR = '[role="tooltip"][data-portal="true"]';

    const BODY_MODE_ATTR = "data-dsh-compact-mode";
    const BODY_NAV_ATTR = "data-dsh-compact-nav";
    const BODY_WIDE_ATTR = "data-dsh-compact-wide";
    const BODY_SKIN_ATTR = "data-dsh-compact-skin";
    const BODY_DAYPART_ATTR = "data-dsh-daypart";
    const BODY_TREE_ATTR = "data-dsh-compact-tree";
    const BODY_EDITORIAL_ATTR = "data-dsh-compact-editorial";
    const BODY_COMPOSER_ATTR = "data-dsh-compact-composer";
    const BODY_ZEN_ATTR = "data-dsh-compact-zen";
    const BODY_MINIMAL_ATTR = "data-dsh-compact-minimal";

    const VALID_MODES = Object.freeze(["compact", "ultra", "off"]);
    const MODE_LABELS = Object.freeze({
      compact: "舒适紧凑",
      ultra: "极客高密",
      off: "原生关闭",
    });

    const SKIN_CATALOG = Object.freeze([
      {
        id: "native",
        label: "原生默认",
        desc: "跟随 DSH 原版配色",
        swatches: ["#ffffff", "#f5f7fa", "#4d6bfe"],
      },
      {
        id: "glass-white",
        label: "琉璃静白",
        desc: "苹果清透磨砂质感",
        swatches: ["#fcfdff", "#edf2fb", "#2563eb"],
      },
      {
        id: "warm-paper",
        label: "暖纸书房",
        desc: "暖纸与胡桃木",
        swatches: ["#faf8f4", "#f1ece3", "#b45309"],
      },
      {
        id: "graphite-night",
        label: "星夜石墨",
        desc: "Linear 层叠石墨质感",
        swatches: ["#14171f", "#1c212d", "#6e9bff"],
      },
      {
        id: "pine-mist",
        label: "远山松烟",
        desc: "松烟青灰 · 玉青",
        swatches: ["#f4f7f6", "#e6eeec", "#0f766e"],
      },
      {
        id: "tide",
        label: "潮汐",
        desc: "深海蓝 · 冰蓝高光",
        swatches: ["#0d1d2c", "#14293b", "#91dcf8"],
      },
      {
        id: "sky",
        label: "晴空",
        desc: "浮板布局 · 蓝色气泡",
        swatches: ["#d9e9ff", "#ffffff", "#1f6bff"],
      },
      {
        id: "wisteria",
        label: "紫藤与白桃",
        desc: "随时段自动换色",
        swatches: ["#fdfafe", "#dad5ff", "#6957bc"],
      },
    ]);

    const VALID_DAYPARTS = Object.freeze(["dawn", "day", "dusk", "night"]);
    const DAYPART_BOUNDARY_HOURS = Object.freeze([5, 9, 17, 21]);

    function toValidDate(input) {
      // 宿主和插件可能来自不同的 JS 环境，Date 不一定共享原型。
      let stamp;
      try {
        stamp = typeof input === "number" ? input : Date.prototype.getTime.call(input);
      } catch {
        return new Date();
      }
      const local = new Date(stamp);
      return Number.isFinite(local.getTime()) ? local : new Date();
    }

    /** 按本地时钟将一天分为四个时段：dawn 05–09，day 09–17，dusk 17–21，night 21–05。 */
    function wisteriaDaypart(date = new Date()) {
      const hour = toValidDate(date).getHours();
      if (hour >= 5 && hour < 9) return "dawn";
      if (hour >= 9 && hour < 17) return "day";
      if (hour >= 17 && hour < 21) return "dusk";
      return "night";
    }

    /** 计算距下一个时段边界的毫秒数，避免每秒轮询。 */
    function msUntilNextDaypart(date = new Date()) {
      const d = toValidDate(date);
      const nowMs = d.getTime();
      for (const hour of DAYPART_BOUNDARY_HOURS) {
        const candidate = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, 0, 0, 0);
        const diff = candidate.getTime() - nowMs;
        if (diff > 0) return diff;
      }
      const nextDawn = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, DAYPART_BOUNDARY_HOURS[0], 0, 0, 0);
      return Math.max(1, nextDawn.getTime() - nowMs);
    }

    /** 可测试的紫藤四时段时钟调度器：边界定时器 + 焦点/可见性重算，绝不每秒轮询。 */
    function createWisteriaClockScheduler(options = {}) {
      const nowFn = typeof options.now === "function" ? options.now : () => new Date();
      const setTimer = typeof options.setTimeout === "function" ? options.setTimeout : setTimeout;
      const clearTimer = typeof options.clearTimeout === "function" ? options.clearTimeout : clearTimeout;
      const onDaypart = typeof options.onDaypart === "function" ? options.onDaypart : () => {};
      const addListener =
        typeof options.addListener === "function"
          ? options.addListener
          : (eventName, handler) => {
              if (eventName === "visibilitychange") {
                if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
                  document.addEventListener("visibilitychange", handler);
                }
              } else if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
                window.addEventListener(eventName, handler);
              }
            };
      const removeListener =
        typeof options.removeListener === "function"
          ? options.removeListener
          : (eventName, handler) => {
              if (eventName === "visibilitychange") {
                if (typeof document !== "undefined" && typeof document.removeEventListener === "function") {
                  document.removeEventListener("visibilitychange", handler);
                }
              } else if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
                window.removeEventListener(eventName, handler);
              }
            };

      let timerId = null;
      let active = false;
      let lastDaypart = null;

      function cancelTimer() {
        if (timerId !== null) {
          clearTimer(timerId);
          timerId = null;
        }
      }

      function scheduleNext(currentDate) {
        cancelTimer();
        if (!active) return;
        const delay = msUntilNextDaypart(currentDate);
        timerId = setTimer(() => {
          timerId = null;
          if (!active) return;
          evaluate(false);
        }, delay);
      }

      function evaluate(force) {
        if (!active) return lastDaypart;
        const currentDate = toValidDate(nowFn());
        const dp = wisteriaDaypart(currentDate);
        if (force || dp !== lastDaypart) {
          lastDaypart = dp;
          onDaypart(dp, currentDate);
        }
        scheduleNext(currentDate);
        return dp;
      }

      const onWake = () => {
        if (!active) return;
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
        evaluate(false);
      };

      function start() {
        if (active) return evaluate(true);
        active = true;
        addListener("focus", onWake);
        addListener("pageshow", onWake);
        addListener("visibilitychange", onWake);
        return evaluate(true);
      }

      function sync() {
        if (!active) return null;
        return evaluate(true);
      }

      function stop() {
        if (!active) return;
        active = false;
        cancelTimer();
        lastDaypart = null;
        removeListener("focus", onWake);
        removeListener("pageshow", onWake);
        removeListener("visibilitychange", onWake);
      }

      return {
        start,
        sync,
        stop,
        dispose: stop,
        isRunning: () => active,
        current: () => lastDaypart,
      };
    }

    const VALID_SKINS = Object.freeze(SKIN_CATALOG.map((s) => s.id));
    const SKIN_LABEL_MAP = Object.freeze(
      Object.fromEntries(SKIN_CATALOG.map((s) => [s.id, s.label])),
    );

    const DEFAULT_PREFS = Object.freeze({
      mode: "compact",
      navIconStrip: false,
      widenMain: true,
      themeSkin: "glass-white",
      sidebarTree: true,
      editorialRead: true,
      floatingComposer: true,
      zenMode: false,
      minimalChrome: false,
    });

    function normalizePrefs(raw = {}) {
      const mode = VALID_MODES.includes(raw?.mode) ? raw.mode : DEFAULT_PREFS.mode;
      const themeSkin = VALID_SKINS.includes(raw?.themeSkin)
        ? raw.themeSkin
        : DEFAULT_PREFS.themeSkin;
      const boolOr = (val, fallback) => (typeof val === "boolean" ? val : fallback);

      return {
        mode,
        navIconStrip: boolOr(raw?.navIconStrip, DEFAULT_PREFS.navIconStrip),
        widenMain: boolOr(raw?.widenMain, DEFAULT_PREFS.widenMain),
        themeSkin,
        sidebarTree: boolOr(raw?.sidebarTree, DEFAULT_PREFS.sidebarTree),
        editorialRead: boolOr(raw?.editorialRead, DEFAULT_PREFS.editorialRead),
        floatingComposer: boolOr(raw?.floatingComposer, DEFAULT_PREFS.floatingComposer),
        zenMode: boolOr(raw?.zenMode, DEFAULT_PREFS.zenMode),
        minimalChrome: boolOr(raw?.minimalChrome, DEFAULT_PREFS.minimalChrome),
      };
    }

    /** 晴空与紫藤与白桃的输入框以收纳为前提，选中时始终启用工具箱。 */
    function usesMinimalChrome(prefs) {
      return prefs.minimalChrome || prefs.themeSkin === "sky" || prefs.themeSkin === "wisteria";
    }

    function nextMode(current) {
      const idx = VALID_MODES.indexOf(current);
      return VALID_MODES[(idx + 1) % VALID_MODES.length];
    }

    function describeStatus(prefs) {
      const parts = [MODE_LABELS[prefs.mode] || "舒适紧凑"];
      parts.push(`皮肤：${SKIN_LABEL_MAP[prefs.themeSkin] || "原生默认"}`);
      const activeModules = [];
      if (prefs.mode !== "off" && prefs.navIconStrip) activeModules.push("图标条");
      if (prefs.sidebarTree) activeModules.push("树形分层");
      if (prefs.editorialRead) activeModules.push("杂志排版");
      if (prefs.floatingComposer) activeModules.push("浮空输入框");
      if (prefs.zenMode) activeModules.push("禅意专注");
      if (activeModules.length > 0) {
        parts.push(activeModules.join(" / "));
      }
      return parts.join(" · ");
    }

    /**
     * 第 1 / 2 / 4 轮核心结构与美学样式：
     * - 左侧栏紧凑瘦身 + Linear 级树形分层与柔光锚点
     * - 主对话区拓宽 + 杂志级阅读器排版（中英混排、表格、标题、引用、气泡）
     * - 浮空微玻璃输入框 + 顶栏无界融边 + 禅意专注模式
     * 全程零 zoom，兼容 CSS Modules 哈希变化，严格保护折叠态。
     */
    function buildLayoutCss() {
      return `
/* ================= A. 左侧栏基础瘦身（compact / ultra） ================= */
html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]),
html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) {
  --dsh-sidebar-inline-padding: 6px;
  --dsh-sidebar-row-padding: 9px;
  --dsh-sidebar-label-gap: 5px;
  --dsh-sidebar-paint-inset: 2px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) > [class*="_topStrip"] {
  height: 36px;
  padding: 0 8px 0;
}

html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) > [class*="_topStrip"] {
  height: 34px;
  padding: 0 8px 0;
}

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

html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) [class*="_newSessionRow"],
html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) [class*="_newSessionRow"] {
  margin-top: 2px;
  margin-bottom: 2px;
  padding-block: 3px;
  gap: 4px;
}

/* 必须限定 button：按钮内的图标、文字容器类名同样以 _newSession 开头，误中会让内容偏移 */
html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"] {
  height: 28px;
  padding: 3px 10px;
  font-size: 13px;
  line-height: 20px;
  border-radius: var(--dsw-radius-sm, 6px);
}

html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"] {
  height: 25px;
  padding: 2px 8px;
  font-size: 12.5px;
  line-height: 18px;
  border-radius: var(--dsw-radius-sm, 6px);
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) [class*="_scrollRegion"],
html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) [class*="_scrollRegion"] {
  margin-top: 2px;
}

html body[${BODY_MODE_ATTR}="compact"] [class*="_root"]:not([class*="_collapsed"]) [class*="_scrollArea"],
html body[${BODY_MODE_ATTR}="ultra"] [class*="_root"]:not([class*="_collapsed"]) [class*="_scrollArea"] {
  grid-template-rows: 2px max-content 2px max-content;
}

/* 导航区：紧凑列表 vs 紧凑图标条 */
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

html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px;
  margin-bottom: 4px;
  padding: 2px 2px 5px;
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

/* 图标条：尾部状态位改为角标，不再占宽把图标挤出按钮 */
html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelRow"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelRow"] {
  position: relative;
}

html body[${BODY_MODE_ATTR}="compact"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelTrailing"],
html body[${BODY_MODE_ATTR}="ultra"][${BODY_NAV_ATTR}="1"] [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelTrailing"] {
  position: absolute;
  top: 0;
  right: 0;
  min-width: 0;
}

/* 保留账本按钮和原生提示，只把用量移到工具栏末尾的空位。 */
html body:is([${BODY_MODE_ATTR}="compact"], [${BODY_MODE_ATTR}="ultra"])[${BODY_NAV_ATTR}="1"]
  [class*="_root"]:not([class*="_collapsed"]) [class*="_panelList"] [class*="_panelTrailing"]:has(.tl-badge-side) {
  width: max-content;
  visibility: hidden;
  pointer-events: none;
  opacity: 1;

  & .tl-badge-side {
    display: inline-block;
    visibility: var(--dcl-usage-visible, hidden);
    translate: var(--dcl-usage-offset, 0px 0px);
    pointer-events: auto;
    white-space: nowrap;
    padding: 0 5px;
    font: 500 10.5px/19px -apple-system, system-ui, sans-serif;
    font-variant-numeric: tabular-nums;
    color: var(--dsh-w-accent, var(--dsw-alias-label-primary, currentColor));
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
}

/* 工作区标题栏 + 行高 */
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

html body[${BODY_MODE_ATTR}="compact"] [class*="_footArea"] button,
html body[${BODY_MODE_ATTR}="ultra"] [class*="_footArea"] button {
  min-height: 28px;
  padding-top: 3px;
  padding-bottom: 3px;
}

/* ================= B. 第 1 轮：左栏 Linear 级树形分层与柔光锚点 ================= */
html body[${BODY_TREE_ATTR}="1"] [class*="_projectRow"] {
  font-weight: 560;
  margin-top: 3px;
  letter-spacing: 0.005em;
  transition: background-color 140ms ease, color 140ms ease;
}

html body[${BODY_TREE_ATTR}="1"] [class*="_projectRow"] [class*="_folderActive"],
html body[${BODY_TREE_ATTR}="1"] [class*="_projectRow"]:hover svg {
  color: var(--dsw-alias-state-business-primary, #3b82f6);
}

html body[${BODY_TREE_ATTR}="1"] [class*="_sessionRow"] {
  position: relative;
  color: var(--dsw-alias-label-secondary, inherit);
  transition: background-color 140ms ease, color 140ms ease;
}

/* 细腻树形缩进竖向引导线 */
html body[${BODY_TREE_ATTR}="1"] [class*="_sessionRow"]::before {
  content: "";
  position: absolute;
  left: 14px;
  top: 3px;
  bottom: 3px;
  width: 1px;
  background: var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.16));
  opacity: 0.55;
  pointer-events: none;
  transition: background-color 140ms ease, opacity 140ms ease, width 140ms ease;
}

html body[${BODY_TREE_ATTR}="1"] [class*="_sessionRow"]:hover {
  color: var(--dsw-alias-label-primary, inherit);
}

/* 激活会话：左侧 3px 品牌柔光指示条 + 微磨砂胶囊底色 */
html body[${BODY_TREE_ATTR}="1"] [class*="_sessionRow"][class*="_selected"] {
  color: var(--dsw-alias-label-primary, inherit);
  font-weight: 520;
  background-color: color-mix(
    in srgb,
    var(--dsw-alias-state-business-primary, #3b82f6) 11%,
    var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.08))
  );
  box-shadow: inset 0 0 0 0.5px color-mix(
    in srgb,
    var(--dsw-alias-state-business-primary, #3b82f6) 24%,
    transparent
  );
}

html body[${BODY_TREE_ATTR}="1"] [class*="_sessionRow"][class*="_selected"]::before {
  left: 5px;
  top: 4px;
  bottom: 4px;
  width: 3px;
  border-radius: 999px;
  opacity: 1;
  background: var(--dsw-alias-state-business-primary, #3b82f6);
  box-shadow: 0 0 8px color-mix(
    in srgb,
    var(--dsw-alias-state-business-primary, #3b82f6) 45%,
    transparent
  );
}

/* 后台运行状态微呼吸点 */
html body[${BODY_TREE_ATTR}="1"] [class*="_sessionRow"] [class*="_dot"] {
  box-shadow: 0 0 6px currentColor;
}

/* ================= C. 主对话区拓宽与顶栏瘦身 ================= */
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

/* ================= D. 第 2 轮：杂志级阅读器正文排版 ================= */
html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] {
  font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] h2 {
  margin-top: 1.35em;
  margin-bottom: 0.55em;
  padding-left: 10px;
  border-left: 3px solid var(--dsw-alias-state-business-primary, #3b82f6);
  letter-spacing: 0.01em;
}

html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] h3 {
  margin-top: 1.15em;
  margin-bottom: 0.45em;
  padding-left: 8px;
  border-left: 2px solid color-mix(
    in srgb,
    var(--dsw-alias-state-business-primary, #3b82f6) 55%,
    transparent
  );
}

html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] p {
  margin-block: 0.55em;
  line-height: 1.72;
}

html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] blockquote {
  margin-block: 0.8em;
  padding: 10px 14px;
  border-left: 3px solid var(--dsw-alias-state-business-primary, #3b82f6);
  border-radius: 0 10px 10px 0;
  background: color-mix(
    in srgb,
    var(--dsw-alias-state-business-primary, #3b82f6) 5%,
    var(--dsw-alias-bg-layer-1, rgba(127, 127, 127, 0.06))
  );
}

/* 杂志级圆角表格卡片 + 斑马纹 + 悬停行高亮 */
html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.16));
  border-radius: 10px;
  overflow: hidden;
  margin-block: 0.9em;
  font-variant-numeric: tabular-nums;
}

html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] thead th {
  background: color-mix(
    in srgb,
    var(--dsw-alias-state-business-primary, #3b82f6) 7%,
    var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, 0.08))
  );
  font-weight: 600;
  text-align: left;
  padding: 8px 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.16));
}

html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] tbody td {
  padding: 7px 12px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.12));
}

html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] tbody tr:last-child td {
  border-bottom: none;
}

html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] tbody tr:nth-child(even) td {
  background: color-mix(
    in srgb,
    var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.04)) 55%,
    transparent
  );
}

html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] tbody tr:hover td {
  background: color-mix(
    in srgb,
    var(--dsw-alias-state-business-primary, #3b82f6) 7%,
    transparent
  );
}

/* 代码块圆角与细腻描边 */
html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_body"] pre {
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.16));
}

/* 用户提问气泡柔和锚点，回翻长对话一眼定位 */
html body[${BODY_EDITORIAL_ATTR}="1"] [class*="_userRow"] > div:first-child {
  border: 0.5px solid color-mix(
    in srgb,
    var(--dsw-alias-state-business-primary, #3b82f6) 22%,
    var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.14))
  );
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

/* ================= E. 第 4 轮：浮空微玻璃输入框 + 顶栏无界融边 ================= */
html body[${BODY_COMPOSER_ATTR}="1"] [data-phase] > [class*="_header"] {
  border-bottom-color: color-mix(
    in srgb,
    var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.14)) 55%,
    transparent
  );
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #ffffff) 86%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

html body[${BODY_COMPOSER_ATTR}="1"] [data-composer-card] {
  background: color-mix(
    in srgb,
    var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base, #ffffff)) 88%,
    transparent
  );
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
  box-shadow:
    0 10px 30px -10px rgba(15, 23, 42, 0.14),
    0 2px 8px -2px rgba(15, 23, 42, 0.06),
    inset 0 0 0 0.5px var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.16));
  transition: box-shadow 180ms ease, border-color 180ms ease, transform 180ms ease;
}

html body[data-ds-dark-theme][${BODY_COMPOSER_ATTR}="1"] [data-composer-card] {
  box-shadow:
    0 14px 36px -10px rgba(0, 0, 0, 0.52),
    0 2px 10px -2px rgba(0, 0, 0, 0.34),
    inset 0 0 0 0.5px rgba(255, 255, 255, 0.12);
}

html body[${BODY_COMPOSER_ATTR}="1"] [data-composer-card]:focus-within {
  box-shadow:
    0 14px 34px -10px color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b82f6) 24%, rgba(15, 23, 42, 0.14)),
    0 0 0 1.5px color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b82f6) 46%, transparent);
}

/* ================= F. 第 4 轮：一键禅意专注模式（Zen Mode） ================= */
html body[${BODY_ZEN_ATTR}="1"] [class*="_frame"] {
  grid-template-columns: 0px minmax(0, 1fr) 0px !important;
}

html body[${BODY_ZEN_ATTR}="1"] [class*="_sidebarCol"],
html body[${BODY_ZEN_ATTR}="1"] [class*="_rightbarCol"],
html body[${BODY_ZEN_ATTR}="1"] [class*="_handle"] {
  opacity: 0;
  pointer-events: none;
  overflow: hidden;
  border: none !important;
}

html body[${BODY_ZEN_ATTR}="1"] [data-phase] [class*="_body"] {
  --dsh-chat-content-width: clamp(720px, 68vw, 960px);
}

#${ZEN_PILL_ID} {
  position: fixed;
  top: 10px;
  right: 16px;
  z-index: 2147482900;
  display: none;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.25));
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #ffffff) 82%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: var(--dsw-alias-label-secondary, inherit);
  font-size: 12px;
  line-height: 16px;
  cursor: pointer;
  opacity: 0.55;
  transition: opacity 150ms ease, color 150ms ease;
}

#${ZEN_PILL_ID}:hover {
  opacity: 1;
  color: var(--dsw-alias-label-primary, inherit);
}

html body[${BODY_ZEN_ATTR}="1"] #${ZEN_PILL_ID} {
  display: inline-flex;
}

/* ================= F. 第 6 轮：全界面极简降噪收敛 + 统一输入框工具箱 ================= */
/* 1. 会话顶栏右侧：统一 28px 幽灵图标节奏 + 轻度降噪，悬停才点亮 */
html body[${BODY_MINIMAL_ATTR}="1"] [data-phase] > [class*="_header"] button {
  border-radius: 8px;
  transition: opacity 140ms ease, background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}

html body[${BODY_MINIMAL_ATTR}="1"] [data-phase] > [class*="_header"] [class*="_actions"] > * {
  opacity: 0.78;
  transition: opacity 150ms ease;
}

html body[${BODY_MINIMAL_ATTR}="1"] [data-phase] > [class*="_header"] [class*="_actions"] > *:hover {
  opacity: 1;
}

/* AGY 顶栏状态胶囊：收敛为极简 24px 微胶囊，去重框、稳留白 */
html body[${BODY_MINIMAL_ATTR}="1"] .agy-session-status-btn {
  height: 24px !important;
  min-height: 24px !important;
  padding: 0 8px !important;
  gap: 5px !important;
  border-radius: 999px !important;
  font-size: 11.5px !important;
  border-color: var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.16)) !important;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, 0.08)) 72%, transparent) !important;
}

html body[${BODY_MINIMAL_ATTR}="1"] .agy-session-status-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.14)) !important;
}

/* 2. 输入框右下角：零卸载收纳散装插件工具（dsh-screenshot / dsh-finder-reveal），统一由工具箱触发 */
html body[${BODY_MINIMAL_ATTR}="1"] .dsh-ss-wrap,
html body[${BODY_MINIMAL_ATTR}="1"] .dfr-dock {
  position: absolute !important;
  width: 0 !important;
  height: 0 !important;
  min-width: 0 !important;
  max-width: 0 !important;
  overflow: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
}

/* 输入框工具箱触发按钮与毛玻璃弹出菜单 */
.dcl-tools-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.dcl-tools-trigger {
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, currentColor);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0.72;
  transition: opacity 140ms ease, background-color 140ms ease, color 140ms ease;
}

.dcl-tools-trigger:hover,
.dcl-tools-trigger[aria-expanded="true"] {
  opacity: 1;
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
  color: var(--dsw-alias-label-primary, currentColor);
}

.dcl-tools-popover {
  position: fixed;
  transform: translateY(-100%);
  min-width: 196px;
  max-width: 248px;
  padding: 6px;
  border-radius: 12px;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.22));
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 92%, transparent);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dcl-tools-group {
  padding: 4px 8px 2px;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-tertiary, #8a8f98);
}

.dcl-tools-item {
  width: 100%;
  border: 0;
  border-radius: 8px;
  padding: 7px 10px;
  background: transparent;
  color: var(--dsw-alias-label-primary, inherit);
  font-size: 12.5px;
  line-height: 16px;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  transition: background-color 120ms ease;
}

.dcl-tools-item:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
}

.dcl-tools-kbd {
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary, #8a8f98);
  font-variant-numeric: tabular-nums;
}

/* 3. 右侧栏灵动页签：页签 >= 3 个时，非激活页签默认只留图标，激活页签展开完整文字 */
html body[${BODY_MINIMAL_ATTR}="1"] [class*="_rightbarCol"] [role="tablist"]:has([role="tab"]:nth-of-type(3)) [role="tab"][aria-selected="false"] {
  padding-inline: 8px;
  opacity: 0.68;
  transition: opacity 140ms ease, padding 140ms ease;
}

html body[${BODY_MINIMAL_ATTR}="1"] [class*="_rightbarCol"] [role="tablist"]:has([role="tab"]:nth-of-type(3)) [role="tab"][aria-selected="false"]:hover {
  opacity: 1;
}

html body[${BODY_MINIMAL_ATTR}="1"] [class*="_rightbarCol"] [role="tablist"]:has([role="tab"]:nth-of-type(3)) [role="tab"][aria-selected="false"]:has(svg) span {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  html body [${BODY_TREE_ATTR}],
  html body [${BODY_COMPOSER_ATTR}] [data-composer-card] {
    transition: none !important;
  }
}

/* 防止原生 portal tooltip 因锚点消失/坐标归零卡死在左上角红绿灯区域 */
${ORPHAN_TOOLTIP_SELECTOR}[${ORPHAN_TOOLTIP_ATTR}="1"] {
  display: none !important;
  pointer-events: none !important;
}
`;
    }

    /**
     * 第 3 & 5 轮：6 套高定主题皮肤引擎（全部内置浅色/深色双态护栏，绝不反色穿帮）。
     */
    function buildThemeSkinsCss() {
      return `
/* -------- 1. 琉璃静白 (glass-white) -------- */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="glass-white"] {
  --dsw-alias-bg-base: #fcfdff;
  --dsw-alias-bg-layer-1: #ffffff;
  --dsw-alias-bg-layer-2: #f4f7fc;
  --dsw-specific-sidebar-fill: #f2f5fb;
  --dsw-alias-label-primary: #111827;
  --dsw-alias-label-secondary: #4b5563;
  --dsw-alias-label-tertiary: #6b7280;
  --dsw-alias-border-l2: rgba(15, 23, 42, 0.08);
  --dsw-alias-border-l3: rgba(15, 23, 42, 0.11);
  --dsw-alias-interactive-bg-hover: rgba(37, 99, 235, 0.065);
  --dsw-alias-state-business-primary: #2563eb;
}
html[data-platform="darwin"] body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="glass-white"] {
  --dsw-specific-sidebar-tint: rgba(244, 248, 255, 0.52);
}
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="glass-white"] {
  --dsw-alias-bg-base: #141922;
  --dsw-alias-bg-layer-1: #1a212d;
  --dsw-alias-bg-layer-2: #212a38;
  --dsw-specific-sidebar-fill: #10151e;
  --dsw-alias-label-primary: #eef2f8;
  --dsw-alias-label-secondary: #aeb8c9;
  --dsw-alias-label-tertiary: #7f8ca3;
  --dsw-alias-border-l2: rgba(226, 232, 240, 0.11);
  --dsw-alias-border-l3: rgba(226, 232, 240, 0.15);
  --dsw-alias-interactive-bg-hover: rgba(147, 197, 253, 0.09);
  --dsw-alias-state-business-primary: #60a5fa;
}

/* -------- 2. 暖纸书房 (warm-paper) -------- */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="warm-paper"] {
  --dsw-alias-bg-base: #faf8f4;
  --dsw-alias-bg-layer-1: #fffdf9;
  --dsw-alias-bg-layer-2: #f3eee5;
  --dsw-specific-sidebar-fill: #f1ece3;
  --dsw-alias-label-primary: #24211d;
  --dsw-alias-label-secondary: #5c5449;
  --dsw-alias-label-tertiary: #7c7265;
  --dsw-alias-border-l2: rgba(74, 58, 40, 0.11);
  --dsw-alias-border-l3: rgba(74, 58, 40, 0.15);
  --dsw-alias-interactive-bg-hover: rgba(180, 83, 9, 0.075);
  --dsw-alias-state-business-primary: #b45309;
}
html[data-platform="darwin"] body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="warm-paper"] {
  --dsw-specific-sidebar-tint: rgba(243, 236, 224, 0.68);
}
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="warm-paper"] {
  --dsw-alias-bg-base: #1c1916;
  --dsw-alias-bg-layer-1: #24201c;
  --dsw-alias-bg-layer-2: #2d2823;
  --dsw-specific-sidebar-fill: #171412;
  --dsw-alias-label-primary: #eee7dd;
  --dsw-alias-label-secondary: #bcb1a2;
  --dsw-alias-label-tertiary: #8f8476;
  --dsw-alias-border-l2: rgba(238, 224, 205, 0.12);
  --dsw-alias-border-l3: rgba(238, 224, 205, 0.16);
  --dsw-alias-interactive-bg-hover: rgba(229, 169, 82, 0.1);
  --dsw-alias-state-business-primary: #e5a952;
}

/* -------- 3. 星夜石墨 (graphite-night) -------- */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="graphite-night"] {
  --dsw-alias-bg-base: #f5f7fb;
  --dsw-alias-bg-layer-1: #ffffff;
  --dsw-alias-bg-layer-2: #eaeef6;
  --dsw-specific-sidebar-fill: #ebeff7;
  --dsw-alias-label-primary: #141925;
  --dsw-alias-label-secondary: #485368;
  --dsw-alias-label-tertiary: #6a768e;
  --dsw-alias-border-l2: rgba(20, 25, 37, 0.09);
  --dsw-alias-border-l3: rgba(20, 25, 37, 0.13);
  --dsw-alias-interactive-bg-hover: rgba(79, 109, 245, 0.08);
  --dsw-alias-state-business-primary: #4f6df5;
}
html[data-platform="darwin"] body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="graphite-night"] {
  --dsw-specific-sidebar-tint: rgba(235, 239, 247, 0.62);
}
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="graphite-night"] {
  --dsw-alias-bg-base: #13161d;
  --dsw-alias-bg-layer-1: #191d27;
  --dsw-alias-bg-layer-2: #202634;
  --dsw-specific-sidebar-fill: #0f1218;
  --dsw-alias-label-primary: #eef1f8;
  --dsw-alias-label-secondary: #a6b0c4;
  --dsw-alias-label-tertiary: #78849d;
  --dsw-alias-border-l2: rgba(226, 232, 248, 0.11);
  --dsw-alias-border-l3: rgba(226, 232, 248, 0.16);
  --dsw-alias-interactive-bg-hover: rgba(110, 155, 255, 0.11);
  --dsw-alias-state-business-primary: #6e9bff;
}

/* -------- 4. 远山松烟 (pine-mist) -------- */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="pine-mist"] {
  --dsw-alias-bg-base: #f4f7f6;
  --dsw-alias-bg-layer-1: #fbfdfd;
  --dsw-alias-bg-layer-2: #e7efed;
  --dsw-specific-sidebar-fill: #e9f0ee;
  --dsw-alias-label-primary: #182523;
  --dsw-alias-label-secondary: #485e5a;
  --dsw-alias-label-tertiary: #687f7b;
  --dsw-alias-border-l2: rgba(24, 37, 35, 0.1);
  --dsw-alias-border-l3: rgba(24, 37, 35, 0.14);
  --dsw-alias-interactive-bg-hover: rgba(15, 118, 110, 0.08);
  --dsw-alias-state-business-primary: #0f766e;
}
html[data-platform="darwin"] body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="pine-mist"] {
  --dsw-specific-sidebar-tint: rgba(232, 240, 238, 0.64);
}
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="pine-mist"] {
  --dsw-alias-bg-base: #121a19;
  --dsw-alias-bg-layer-1: #182221;
  --dsw-alias-bg-layer-2: #202d2b;
  --dsw-specific-sidebar-fill: #0e1514;
  --dsw-alias-label-primary: #e4efed;
  --dsw-alias-label-secondary: #9fb5b1;
  --dsw-alias-label-tertiary: #738c88;
  --dsw-alias-border-l2: rgba(210, 236, 232, 0.11);
  --dsw-alias-border-l3: rgba(210, 236, 232, 0.16);
  --dsw-alias-interactive-bg-hover: rgba(45, 212, 191, 0.1);
  --dsw-alias-state-business-primary: #2dd4bf;
}

/* -------- 5. 潮汐 (tide) -------- */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="tide"] {
  --dsw-alias-bg-base: #fefefe;
  --dsw-alias-bg-layer-1: #ffffff;
  --dsw-alias-bg-layer-2: #f4f8fb;
  --dsw-alias-bg-layer-3: #ffffff;
  --dsw-alias-bg-overlay: #e9f1f6;
  --dsw-alias-bg-module-platform: #f4f8fb;
  --dsw-alias-bg-multi-select: #f4f8fb;
  --dsw-alias-bg-document-preview: #e6eef3;
  --dsw-alias-border-l1: rgba(18, 54, 80, 0.07);
  --dsw-alias-border-l2: #dfe8ee;
  --dsw-alias-border-l2-darkmode-thin: #dfe8ee;
  --dsw-alias-border-l3: #c8dbe7;
  --dsw-alias-border-l4: #a9c3d3;
  --dsw-alias-label-primary: #122a3e;
  --dsw-alias-label-primary-dimmed: #122a3e;
  --dsw-alias-label-primary-bluish: #122a3e;
  --dsw-alias-label-secondary: #3b5468;
  --dsw-alias-label-tertiary: #526b80;
  --dsw-alias-label-caption: #647b8e;
  --dsw-alias-label-primary-foreground: #ffffff;
  --dsw-alias-label-primary-inverted: #ffffff;
  --dsw-alias-menu-icon: #3b5468;
  --dsw-alias-brand-primary: #14597f;
  --dsw-alias-brand-text: #095e85;
  --dsw-alias-brand-primary-new-colorprimary-new-color: #095e85;
  --dsw-alias-link: #095e85;
  --dsw-alias-label-deep-diving: #0b6f95;
  --dsw-alias-label-deep-diving-shimmer: #58a9c6;
  --dsw-alias-button-primary-fill: #14597f;
  --dsw-alias-button-primary-hover: #1c6c98;
  --dsw-alias-button-primary-dimmed: #e9f1f6;
  --dsw-alias-button-info-fill: #14597f;
  --dsw-alias-button-info-hover: #1c6c98;
  --dsw-alias-button-elevated-fill: #ffffff;
  --dsw-alias-button-floating-fill: #ffffff;
  --dsw-alias-button-floating-hover: #e9f1f6;
  --dsw-alias-button-ghost-active-fill: #ddedf6;
  --dsw-alias-button-ghost-active-hover: #cfe4f0;
  --dsw-alias-button-ghost-active-border: #a9c3d3;
  --dsw-alias-card-fill: #f4f8fb;
  --dsw-alias-card-fill-hover: #e9f1f6;
  --dsw-alias-interactive-bg-hover: rgba(9, 94, 133, 0.075);
  --dsw-alias-interactive-bg-active: rgba(9, 94, 133, 0.13);
  --dsw-alias-interactive-bg-hover-solid: #e9f1f6;
  --dsw-alias-markdown-code-block: #f4f8fb;
  --dsw-alias-markdown-code-block-banner: #f4f8fb;
  --dsw-alias-markdown-inline-code: #e9f1f6;
  --dsw-alias-markdown-citation: #e4f2f9;
  --dsw-alias-markdown-tag: #e4f2f9;
  --dsw-alias-markdown-placeholder: #f4f8fb;
  --dsw-alias-state-business-primary: #095e85;
  --dsw-alias-state-business-tertiary: #e4f2f9;
  --dsw-alias-state-success-primary: #087568;
  --dsw-alias-state-success-tertiary: #ddf4ee;
  --dsw-alias-state-warn-label: #8d5105;
  --dsw-alias-state-warn-primary: #b26a0b;
  --dsw-alias-state-warn-tertiary: #ffeed2;
  --dsw-alias-state-error-primary: #b92d3d;
  --dsw-alias-state-error-secondary: #b92d3d;
  --dsw-alias-code-diff-added: #def5e8;
  --dsw-alias-code-diff-deleted: #fde8e9;
  --dsw-alias-file-diff-added-bg: #def5e8;
  --dsw-alias-file-diff-added-gutter: #ebf9f1;
  --dsw-alias-file-diff-added-marker: #087568;
  --dsw-alias-file-diff-deleted-bg: #fde8e9;
  --dsw-alias-file-diff-deleted-gutter: #fef2f2;
  --dsw-alias-file-diff-deleted-marker: #b92d3d;
  --dsw-alias-scrollbar-bg-l1: #c8dbe7;
  --dsw-alias-scrollbar-bg-l2: #c8dbe7;
  --dsw-alias-scrollbar-hover-l1: #a9c3d3;
  --dsw-alias-scrollbar-hover-l2: #a9c3d3;
  --dsw-specific-bubble: #e4f2f9;
  --dsw-specific-bubble-highlight: #cfe4f0;
  --dsw-specific-input-major: #ffffff;
  --dsw-specific-selector: #f4f8fb;
  --dsw-specific-tip: #f4f8fb;
  --dsw-specific-sidebar-fill: #f1f5f8;
  --dsw-specific-menu: rgba(250, 252, 253, 0.96);
  --dsw-menu-surface-fill: rgba(250, 252, 253, 0.84);
  --dsw-alias-menu-group-header-fill: rgba(250, 252, 253, 0.96);
  --dsw-specific-sidebar-nav-item-active: #ddedf6;
  --dsw-specific-sidebar-nav-item-active-accent: #ddedf6;
  --shiki-foreground: #122a3e;
  --shiki-background: #f4f8fb;
  --shiki-token-constant: #a14a05;
  --shiki-token-string: #177245;
  --shiki-token-string-expression: #177245;
  --shiki-token-comment: #5b7080;
  --shiki-token-keyword: #8b3a9e;
  --shiki-token-parameter: #a14a05;
  --shiki-token-function: #0b5f8a;
  --shiki-token-punctuation: #3b5468;
  --shiki-token-link: #095e85;
}
html[data-platform="darwin"] body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="tide"] {
  --dsw-specific-menu: rgba(250, 252, 253, 0.96);
  --dsw-specific-sidebar-tint: rgba(241, 245, 248, 0.82);
  --dsw-specific-sidebar-wash-top: transparent;
  --dsw-specific-sidebar-wash-bottom: transparent;
}
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="tide"] {
  --dsw-alias-bg-base: #0d1d2c;
  --dsw-alias-bg-layer-1: #14293b;
  --dsw-alias-bg-layer-2: #112334;
  --dsw-alias-bg-layer-3: #1a3247;
  --dsw-alias-bg-overlay: #1a354a;
  --dsw-alias-bg-module-platform: #112334;
  --dsw-alias-bg-multi-select: #112334;
  --dsw-alias-bg-document-preview: #081725;
  --dsw-alias-border-l1: rgba(170, 214, 240, 0.08);
  --dsw-alias-border-l2: #233b4e;
  --dsw-alias-border-l2-darkmode-thin: #233b4e;
  --dsw-alias-border-l3: #314e64;
  --dsw-alias-border-l4: #456780;
  --dsw-alias-label-primary: #e5f0fa;
  --dsw-alias-label-primary-dimmed: #e5f0fa;
  --dsw-alias-label-primary-bluish: #e5f0fa;
  --dsw-alias-label-secondary: #bfd2e0;
  --dsw-alias-label-tertiary: #a1b9cb;
  --dsw-alias-label-caption: #849fb3;
  --dsw-alias-label-primary-foreground: #05263b;
  --dsw-alias-label-primary-inverted: #05263b;
  --dsw-alias-menu-icon: #bfd2e0;
  --dsw-alias-brand-primary: #83cdec;
  --dsw-alias-brand-text: #91dcf8;
  --dsw-alias-brand-primary-new-colorprimary-new-color: #91dcf8;
  --dsw-alias-link: #91dcf8;
  --dsw-alias-label-deep-diving: #7fcdeb;
  --dsw-alias-label-deep-diving-shimmer: #d8f3fd;
  --dsw-alias-button-primary-fill: #83cdec;
  --dsw-alias-button-primary-hover: #a5def5;
  --dsw-alias-button-primary-dimmed: #1a354a;
  --dsw-alias-button-info-fill: #83cdec;
  --dsw-alias-button-info-hover: #a5def5;
  --dsw-alias-button-elevated-fill: #14293b;
  --dsw-alias-button-floating-fill: #14293b;
  --dsw-alias-button-floating-hover: #1a354a;
  --dsw-alias-button-ghost-active-fill: #153d54;
  --dsw-alias-button-ghost-active-hover: #1c4a64;
  --dsw-alias-button-ghost-active-border: #456780;
  --dsw-alias-card-fill: #112334;
  --dsw-alias-card-fill-hover: #1a354a;
  --dsw-alias-interactive-bg-hover: rgba(145, 220, 248, 0.09);
  --dsw-alias-interactive-bg-active: rgba(145, 220, 248, 0.15);
  --dsw-alias-interactive-bg-hover-solid: #1a354a;
  --dsw-alias-markdown-code-block: #112334;
  --dsw-alias-markdown-code-block-banner: #112334;
  --dsw-alias-markdown-inline-code: #1a354a;
  --dsw-alias-markdown-citation: #183b50;
  --dsw-alias-markdown-tag: #183b50;
  --dsw-alias-markdown-placeholder: #112334;
  --dsw-alias-state-business-primary: #91dcf8;
  --dsw-alias-state-business-tertiary: #183b50;
  --dsw-alias-state-success-primary: #65d9c5;
  --dsw-alias-state-success-tertiary: #103935;
  --dsw-alias-state-warn-label: #ffd08a;
  --dsw-alias-state-warn-primary: #f0ba70;
  --dsw-alias-state-warn-tertiary: #402e16;
  --dsw-alias-state-error-primary: #ff929a;
  --dsw-alias-state-error-secondary: #ff929a;
  --dsw-alias-code-diff-added: #153c3b;
  --dsw-alias-code-diff-deleted: #40293a;
  --dsw-alias-file-diff-added-bg: #153c3b;
  --dsw-alias-file-diff-added-gutter: #11302f;
  --dsw-alias-file-diff-added-marker: #65d9c5;
  --dsw-alias-file-diff-deleted-bg: #40293a;
  --dsw-alias-file-diff-deleted-gutter: #32222f;
  --dsw-alias-file-diff-deleted-marker: #ff929a;
  --dsw-alias-scrollbar-bg-l1: #314e64;
  --dsw-alias-scrollbar-bg-l2: #314e64;
  --dsw-alias-scrollbar-hover-l1: #456780;
  --dsw-alias-scrollbar-hover-l2: #456780;
  --dsw-specific-bubble: #183b50;
  --dsw-specific-bubble-highlight: #1c4a64;
  --dsw-specific-input-major: #14293b;
  --dsw-specific-selector: #112334;
  --dsw-specific-tip: #112334;
  --dsw-specific-sidebar-fill: #0a1a29;
  --dsw-specific-menu: rgba(20, 41, 59, 0.96);
  --dsw-menu-surface-fill: rgba(20, 41, 59, 0.84);
  --dsw-alias-menu-group-header-fill: rgba(20, 41, 59, 0.96);
  --dsw-specific-sidebar-nav-item-active: #153d54;
  --dsw-specific-sidebar-nav-item-active-accent: #153d54;
  --shiki-foreground: #e5f0fa;
  --shiki-background: #112334;
  --shiki-token-constant: #f0b77e;
  --shiki-token-string: #94d9a8;
  --shiki-token-string-expression: #94d9a8;
  --shiki-token-comment: #8ea6b8;
  --shiki-token-keyword: #d7a6ee;
  --shiki-token-parameter: #f0b77e;
  --shiki-token-function: #8fd0f0;
  --shiki-token-punctuation: #bfd2e0;
  --shiki-token-link: #91dcf8;
}
html[data-platform="darwin"] body[data-ds-dark-theme][${BODY_SKIN_ATTR}="tide"] {
  --dsw-specific-menu: rgba(20, 41, 59, 0.96);
  --dsw-specific-sidebar-tint: rgba(10, 26, 41, 0.86);
  --dsw-specific-sidebar-wash-top: transparent;
  --dsw-specific-sidebar-wash-bottom: transparent;
}
/* 部分插件沿用官方已不提供的变量名，在此接到现行变量，避免落回写死的备用色 */
html body[${BODY_SKIN_ATTR}="tide"] {
  --dsw-alias-text-primary: var(--dsw-alias-label-primary);
  --dsw-alias-text-secondary: var(--dsw-alias-label-secondary);
  --dsw-alias-text-tertiary: var(--dsw-alias-label-tertiary);
  --dsw-alias-bg-primary: var(--dsw-alias-bg-base);
  --dsw-alias-bg-elevated: var(--dsw-alias-bg-layer-1);
  --dsw-alias-bg-surface: var(--dsw-alias-bg-layer-1);
  --dsw-alias-bg-secondary: var(--dsw-alias-interactive-bg-hover);
  --dsw-alias-bg-subtle: var(--dsw-alias-bg-layer-2);
  --dsw-alias-bg-hover: var(--dsw-alias-interactive-bg-active);
  --dsw-alias-bg-l1: var(--dsw-alias-bg-layer-1);
  --dsw-alias-bg-l2: var(--dsw-alias-bg-layer-2);
  --dsw-alias-state-warning-primary: var(--dsw-alias-state-warn-label);
  --dsw-alias-state-danger-primary: var(--dsw-alias-state-error-primary);
}
html body[${BODY_SKIN_ATTR}="tide"] :is(.dfr-dock .dfr-pill--on, .dol-mini-btn.active, .dol-toast, .dge-model-card.is-selected, .dge-think-btn.is-selected, .dge-seg-btn.is-active.is-web) {
  color: var(--dsw-alias-state-success-primary);
}
html body[${BODY_SKIN_ATTR}="tide"] [class*="_sessionRow"][aria-selected="true"] [class*="_time"] {
  color: var(--dsw-alias-label-secondary);
  opacity: 1;
}

/* -------- 6. 晴空 (sky)：浮板布局 -------- */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="sky"] {
  --dsw-alias-bg-base: #ffffff;
  --dsw-alias-bg-layer-1: #ffffff;
  --dsw-alias-bg-layer-2: #f5f9ff;
  --dsw-alias-bg-layer-3: #ffffff;
  --dsw-alias-bg-overlay: #eaf2ff;
  --dsw-alias-bg-module-platform: #f5f9ff;
  --dsw-alias-bg-multi-select: #f5f9ff;
  --dsw-alias-bg-document-preview: #e6eef3;
  --dsw-alias-border-l1: rgba(39, 80, 138, 0.07);
  --dsw-alias-border-l2: #e0eaf8;
  --dsw-alias-border-l2-darkmode-thin: #e0eaf8;
  --dsw-alias-border-l3: #d3e1f4;
  --dsw-alias-border-l4: #adc4e4;
  --dsw-alias-label-primary: #16243d;
  --dsw-alias-label-primary-dimmed: #16243d;
  --dsw-alias-label-primary-bluish: #16243d;
  --dsw-alias-label-secondary: #3d4d69;
  --dsw-alias-label-tertiary: #586782;
  --dsw-alias-label-caption: #66758f;
  --dsw-alias-label-primary-foreground: #ffffff;
  --dsw-alias-label-primary-inverted: #ffffff;
  --dsw-alias-menu-icon: #3d4d69;
  --dsw-alias-brand-primary: #1f6bff;
  --dsw-alias-brand-text: #1257dc;
  --dsw-alias-brand-primary-new-colorprimary-new-color: #1257dc;
  --dsw-alias-link: #1257dc;
  --dsw-alias-label-deep-diving: #145ce6;
  --dsw-alias-label-deep-diving-shimmer: #8db4ff;
  --dsw-alias-button-primary-fill: #1f6bff;
  --dsw-alias-button-primary-hover: #0f58e6;
  --dsw-alias-button-primary-dimmed: #eaf2ff;
  --dsw-alias-button-info-fill: #1f6bff;
  --dsw-alias-button-info-hover: #0f58e6;
  --dsw-alias-button-elevated-fill: #ffffff;
  --dsw-alias-button-floating-fill: #ffffff;
  --dsw-alias-button-floating-hover: #eaf2ff;
  --dsw-alias-button-ghost-active-fill: #e3edff;
  --dsw-alias-button-ghost-active-hover: #cfe0ff;
  --dsw-alias-button-ghost-active-border: #a9c3d3;
  --dsw-alias-card-fill: #f5f9ff;
  --dsw-alias-card-fill-hover: #eaf2ff;
  --dsw-alias-interactive-bg-hover: rgba(31, 107, 255, 0.07);
  --dsw-alias-interactive-bg-active: rgba(31, 107, 255, 0.13);
  --dsw-alias-interactive-bg-hover-solid: #eaf2ff;
  --dsw-alias-markdown-code-block: #f5f9ff;
  --dsw-alias-markdown-code-block-banner: #f5f9ff;
  --dsw-alias-markdown-inline-code: #eaf2ff;
  --dsw-alias-markdown-citation: #e3edff;
  --dsw-alias-markdown-tag: #e3edff;
  --dsw-alias-markdown-placeholder: #f5f9ff;
  --dsw-alias-state-business-primary: #1257dc;
  --dsw-alias-state-business-tertiary: #e3edff;
  --dsw-alias-state-success-primary: #087568;
  --dsw-alias-state-success-tertiary: #ddf4ee;
  --dsw-alias-state-warn-label: #8d5105;
  --dsw-alias-state-warn-primary: #b26a0b;
  --dsw-alias-state-warn-tertiary: #ffeed2;
  --dsw-alias-state-error-primary: #b92d3d;
  --dsw-alias-state-error-secondary: #b92d3d;
  --dsw-alias-code-diff-added: #def5e8;
  --dsw-alias-code-diff-deleted: #fde8e9;
  --dsw-alias-file-diff-added-bg: #def5e8;
  --dsw-alias-file-diff-added-gutter: #ebf9f1;
  --dsw-alias-file-diff-added-marker: #087568;
  --dsw-alias-file-diff-deleted-bg: #fde8e9;
  --dsw-alias-file-diff-deleted-gutter: #fef2f2;
  --dsw-alias-file-diff-deleted-marker: #b92d3d;
  --dsw-alias-scrollbar-bg-l1: #cbdcf3;
  --dsw-alias-scrollbar-bg-l2: #cbdcf3;
  --dsw-alias-scrollbar-hover-l1: #a9c3d3;
  --dsw-alias-scrollbar-hover-l2: #a9c3d3;
  --dsw-specific-bubble: #1f6bff;
  --dsw-specific-bubble-highlight: #cfe0ff;
  --dsw-specific-input-major: #ffffff;
  --dsw-specific-selector: #f5f9ff;
  --dsw-specific-tip: #f5f9ff;
  --dsw-specific-sidebar-fill: #ffffff;
  --dsw-specific-menu: rgba(250, 252, 253, 0.96);
  --dsw-menu-surface-fill: rgba(250, 252, 253, 0.84);
  --dsw-alias-menu-group-header-fill: rgba(250, 252, 253, 0.96);
  --dsw-specific-sidebar-nav-item-active: #e3edff;
  --dsw-specific-sidebar-nav-item-active-accent: #e3edff;
  --shiki-foreground: #16243d;
  --shiki-background: #f5f9ff;
  --shiki-token-constant: #a14a05;
  --shiki-token-string: #177245;
  --shiki-token-string-expression: #177245;
  --shiki-token-comment: #5b7080;
  --shiki-token-keyword: #8b3a9e;
  --shiki-token-parameter: #a14a05;
  --shiki-token-function: #0b5f8a;
  --shiki-token-punctuation: #3d4d69;
  --shiki-token-link: #1257dc;
}
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="sky"] {
  --dsw-alias-bg-base: #172238;
  --dsw-alias-bg-layer-1: #1e2b45;
  --dsw-alias-bg-layer-2: #1c2840;
  --dsw-alias-bg-layer-3: #263551;
  --dsw-alias-bg-overlay: #293957;
  --dsw-alias-bg-module-platform: #1c2840;
  --dsw-alias-bg-multi-select: #1c2840;
  --dsw-alias-bg-document-preview: #081725;
  --dsw-alias-border-l1: rgba(170, 214, 240, 0.08);
  --dsw-alias-border-l2: #2c3c5b;
  --dsw-alias-border-l2-darkmode-thin: #2c3c5b;
  --dsw-alias-border-l3: #364869;
  --dsw-alias-border-l4: #4c628a;
  --dsw-alias-label-primary: #e5f0fa;
  --dsw-alias-label-primary-dimmed: #e5f0fa;
  --dsw-alias-label-primary-bluish: #e5f0fa;
  --dsw-alias-label-secondary: #bfd2e0;
  --dsw-alias-label-tertiary: #a1b9cb;
  --dsw-alias-label-caption: #849fb3;
  --dsw-alias-label-primary-foreground: #ffffff;
  --dsw-alias-label-primary-inverted: #16243d;
  --dsw-alias-menu-icon: #bfd2e0;
  --dsw-alias-brand-primary: #2f6df0;
  --dsw-alias-brand-text: #8fb6ff;
  --dsw-alias-brand-primary-new-colorprimary-new-color: #8fb6ff;
  --dsw-alias-link: #8fb6ff;
  --dsw-alias-label-deep-diving: #8fb6ff;
  --dsw-alias-label-deep-diving-shimmer: #dbe7ff;
  --dsw-alias-button-primary-fill: #2f6df0;
  --dsw-alias-button-primary-hover: #4680f5;
  --dsw-alias-button-primary-dimmed: #293957;
  --dsw-alias-button-info-fill: #2f6df0;
  --dsw-alias-button-info-hover: #4680f5;
  --dsw-alias-button-elevated-fill: #1e2b45;
  --dsw-alias-button-floating-fill: #1e2b45;
  --dsw-alias-button-floating-hover: #293957;
  --dsw-alias-button-ghost-active-fill: #273d6b;
  --dsw-alias-button-ghost-active-hover: #33508a;
  --dsw-alias-button-ghost-active-border: #456780;
  --dsw-alias-card-fill: #1c2840;
  --dsw-alias-card-fill-hover: #293957;
  --dsw-alias-interactive-bg-hover: rgba(143, 182, 255, 0.09);
  --dsw-alias-interactive-bg-active: rgba(143, 182, 255, 0.16);
  --dsw-alias-interactive-bg-hover-solid: #293957;
  --dsw-alias-markdown-code-block: #1c2840;
  --dsw-alias-markdown-code-block-banner: #1c2840;
  --dsw-alias-markdown-inline-code: #293957;
  --dsw-alias-markdown-citation: #273d6b;
  --dsw-alias-markdown-tag: #273d6b;
  --dsw-alias-markdown-placeholder: #1c2840;
  --dsw-alias-state-business-primary: #8fb6ff;
  --dsw-alias-state-business-tertiary: #273d6b;
  --dsw-alias-state-success-primary: #65d9c5;
  --dsw-alias-state-success-tertiary: #103935;
  --dsw-alias-state-warn-label: #ffd08a;
  --dsw-alias-state-warn-primary: #f0ba70;
  --dsw-alias-state-warn-tertiary: #402e16;
  --dsw-alias-state-error-primary: #ff929a;
  --dsw-alias-state-error-secondary: #ff929a;
  --dsw-alias-code-diff-added: #153c3b;
  --dsw-alias-code-diff-deleted: #40293a;
  --dsw-alias-file-diff-added-bg: #153c3b;
  --dsw-alias-file-diff-added-gutter: #11302f;
  --dsw-alias-file-diff-added-marker: #65d9c5;
  --dsw-alias-file-diff-deleted-bg: #40293a;
  --dsw-alias-file-diff-deleted-gutter: #32222f;
  --dsw-alias-file-diff-deleted-marker: #ff929a;
  --dsw-alias-scrollbar-bg-l1: #3a4d70;
  --dsw-alias-scrollbar-bg-l2: #3a4d70;
  --dsw-alias-scrollbar-hover-l1: #456780;
  --dsw-alias-scrollbar-hover-l2: #456780;
  --dsw-specific-bubble: #2f6df0;
  --dsw-specific-bubble-highlight: #33508a;
  --dsw-specific-input-major: #1e2b45;
  --dsw-specific-selector: #1c2840;
  --dsw-specific-tip: #1c2840;
  --dsw-specific-sidebar-fill: #172238;
  --dsw-specific-menu: rgba(30, 43, 69, 0.97);
  --dsw-menu-surface-fill: rgba(30, 43, 69, 0.97);
  --dsw-alias-menu-group-header-fill: rgba(30, 43, 69, 0.97);
  --dsw-specific-sidebar-nav-item-active: #273d6b;
  --dsw-specific-sidebar-nav-item-active-accent: #273d6b;
  --shiki-foreground: #e5f0fa;
  --shiki-background: #1c2840;
  --shiki-token-constant: #f0b77e;
  --shiki-token-string: #94d9a8;
  --shiki-token-string-expression: #94d9a8;
  --shiki-token-comment: #8ea6b8;
  --shiki-token-keyword: #d7a6ee;
  --shiki-token-parameter: #f0b77e;
  --shiki-token-function: #8fd0f0;
  --shiki-token-punctuation: #bfd2e0;
  --shiki-token-link: #8fb6ff;
}
html body[${BODY_SKIN_ATTR}="sky"] {
  --dsw-alias-text-primary: var(--dsw-alias-label-primary);
  --dsw-alias-text-secondary: var(--dsw-alias-label-secondary);
  --dsw-alias-text-tertiary: var(--dsw-alias-label-tertiary);
  --dsw-alias-bg-primary: var(--dsw-alias-bg-base);
  --dsw-alias-bg-elevated: var(--dsw-alias-bg-layer-1);
  --dsw-alias-bg-surface: var(--dsw-alias-bg-layer-1);
  --dsw-alias-bg-secondary: var(--dsw-alias-interactive-bg-hover);
  --dsw-alias-bg-subtle: var(--dsw-alias-bg-layer-2);
  --dsw-alias-bg-hover: var(--dsw-alias-interactive-bg-active);
  --dsw-alias-bg-l1: var(--dsw-alias-bg-layer-1);
  --dsw-alias-bg-l2: var(--dsw-alias-bg-layer-2);
  --dsw-alias-state-warning-primary: var(--dsw-alias-state-warn-label);
  --dsw-alias-state-danger-primary: var(--dsw-alias-state-error-primary);
}
html body[${BODY_SKIN_ATTR}="sky"] {
  --sky-canvas: radial-gradient(circle at 90% 2%, #ffe3c9 0, transparent 36%), linear-gradient(160deg, #c9e1ff, #e4efff 60%, #dcf2f3);
  --sky-shadow: 0 12px 34px -16px rgba(39, 80, 138, 0.34);
  --sky-gap: 9px;
  --sky-radius: 20px;
  --dsw-specific-sidebar-tint: var(--dsw-specific-sidebar-fill);
  --dsw-specific-sidebar-wash-top: transparent;
  --dsw-specific-sidebar-wash-bottom: transparent;
}
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="sky"] {
  --sky-canvas: radial-gradient(circle at 90% 2%, #3a3354 0, transparent 38%), linear-gradient(160deg, #0b1222, #0f1a30 60%, #0c2030);
  --sky-shadow: 0 14px 34px -16px rgba(0, 0, 0, 0.6);
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"] {
  background: var(--sky-canvas);
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]) [class*="_centerCol"] {
  margin: var(--sky-gap);
  border: 0;
  border-radius: var(--sky-radius);
  background: var(--dsw-alias-bg-base);
  box-shadow: var(--sky-shadow);
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-sidebar-collapsed]) [class*="_centerCol"] {
  margin-left: calc(var(--sky-gap) / 2);
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-sidebar-collapsed]) [class*="_sidebarCol"] {
  margin: var(--sky-gap) calc(var(--sky-gap) / 2) var(--sky-gap) var(--sky-gap);
  border: 0;
  border-radius: var(--sky-radius);
  background: var(--dsw-specific-sidebar-fill);
  box-shadow: var(--sky-shadow);
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer])[data-sidebar-collapsed] [class*="_sidebarCol"] {
  border: 0;
  background: transparent;
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer])[data-sidebar-collapsed] [class*="_sidebarCol"] > [class*="_root"],
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer])[data-sidebar-collapsed] [class*="_sidebarCol"] [class*="_collapsed"] {
  background: transparent;
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-rightbar-collapsed]):not([data-rightbar-fullscreen]) [class*="_centerCol"] {
  margin-right: calc(var(--sky-gap) / 2);
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-rightbar-collapsed]):not([data-rightbar-fullscreen]) [data-rightbar-col] {
  margin: var(--sky-gap) var(--sky-gap) var(--sky-gap) calc(var(--sky-gap) / 2);
  background: transparent;
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-rightbar-collapsed]):not([data-rightbar-fullscreen]) [data-rightbar-col] [style*="--dsh-sidebar-right-panel-width"] {
  width: 100% !important;
  border-radius: var(--sky-radius);
  background: var(--dsw-alias-bg-base);
  box-shadow: var(--sky-shadow);
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-rightbar-collapsed]):not([data-rightbar-fullscreen]) [data-rightbar-col] [class*="_tabCell"]:first-child [class*="_tabHost"][class*="_pane"] {
  border-left: 0;
}

html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-sidebar-collapsed]) [class*="_sidebarCol"] > [class*="_root"],
html body[${BODY_SKIN_ATTR}="sky"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-sidebar-collapsed]) [class*="_sidebarCol"] > [data-slot] > [class*="_root"] {
  width: 100% !important;
}

/* 侧栏：实心新建按钮、宽松会话行、整块选中 */
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [class*="_sidebarCol"] [class*="_root"]:not([class*="_collapsed"]) [class*="_newSession"]:is(button) {
  height: 38px;
  border: 0;
  border-radius: 13px;
  background: var(--dsw-alias-button-primary-fill);
  color: #ffffff;
  font-weight: 600;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [class*="_sidebarCol"] [class*="_root"]:not([class*="_collapsed"]) [class*="_newSession"]:is(button):hover {
  background: var(--dsw-alias-button-primary-hover);
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [class*="_sidebarCol"] [class*="_newSession"]:is(button) :is(span, svg, kbd) {
  color: inherit;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [class*="_sidebarCol"] [class*="_newSessionRow"] {
  height: auto;
  padding-block: 4px 6px;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_MODE_ATTR}="compact"] [class*="_sessionRow"] {
  height: 32px;
  border-radius: 11px;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_MODE_ATTR}="compact"] [class*="_projectRow"] {
  height: 30px;
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_projectRow"] [class*="_title"] {
  color: var(--dsw-alias-label-tertiary);
  font-weight: 650;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [class*="_sessionRow"][aria-selected="true"] {
  border-color: transparent;
  background: var(--dsw-specific-sidebar-nav-item-active);
  box-shadow: none;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [class*="_sessionRow"][aria-selected="true"] [class*="_title"] {
  color: var(--dsw-alias-brand-text);
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [class*="_sessionRow"][aria-selected="true"]::before,
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [class*="_sessionRow"]::before {
  display: none;
}
html body[${BODY_SKIN_ATTR}="sky"] [class*="_sessionRow"][aria-selected="true"] [class*="_time"] {
  color: var(--dsw-alias-label-secondary);
  opacity: 1;
}

/* 顶栏：大标题与胶囊页签 */
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-phase] header[class*="_header"] {
  border-bottom-color: transparent;
  background: transparent;
  backdrop-filter: none;
}
html body[${BODY_SKIN_ATTR}="sky"] [data-phase] header[class*="_header"] [class*="_crumbCurrent"] {
  font-size: 17px;
  font-weight: 700;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-phase] [class*="_viewTabs"] {
  gap: 22px;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-phase] [class*="_viewTabs"] > button[class*="_tab"] {
  min-height: 26px;
  margin-top: -4px;
  padding-block: 5px;
  border-radius: 9px;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-phase] [class*="_viewTabs"] > button[class*="_tab"]::after {
  display: none;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-phase] [class*="_viewTabs"] > button[class*="_tabActive"] {
  background: var(--dsw-specific-sidebar-nav-item-active);
  color: var(--dsw-alias-brand-text);
}

/* 提问：蓝色大气泡 */
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-message-bubble] {
  padding: 11px 18px;
  border: 0;
  border-radius: 20px 20px 6px 20px;
  background: var(--dsw-specific-bubble);
  color: #ffffff;
  box-shadow: 0 8px 20px -12px rgba(31, 107, 255, 0.7);
}
html body[${BODY_SKIN_ATTR}="sky"] [data-message-bubble] :is(span, a, p, li, strong, code) {
  color: inherit;
}
html body[${BODY_SKIN_ATTR}="sky"] [data-message-bubble] code {
  background: rgba(255, 255, 255, 0.18);
}
html body[${BODY_SKIN_ATTR}="sky"] [data-message-bubble] ::selection {
  background: #ffffff;
  color: #0f4fd0;
}

/* 步骤：按类型着色的小卡片 */
html body[${BODY_SKIN_ATTR}="sky"] [data-process-activity] {
  --sky-step: 214 90% 50%;
  min-height: 34px;
  margin-block: 3px;
  padding: 6px 14px 6px 10px;
  border-radius: 12px;
  background: hsl(var(--sky-step) / 0.09);
  color: var(--dsw-alias-label-secondary);
}
html body[${BODY_SKIN_ATTR}="sky"] [data-process-activity]:hover {
  background: hsl(var(--sky-step) / 0.16);
}
html body[${BODY_SKIN_ATTR}="sky"] [data-process-activity] [data-step-process-icon] {
  color: hsl(var(--sky-step));
}
html body[${BODY_SKIN_ATTR}="sky"] [data-process-activity="commands"] {
  --sky-step: 28 92% 42%;
}
html body[${BODY_SKIN_ATTR}="sky"] [data-process-activity="thinking"] {
  --sky-step: 256 62% 56%;
}
html body[${BODY_SKIN_ATTR}="sky"] [data-process-activity*="edit"],
html body[${BODY_SKIN_ATTR}="sky"] [data-process-activity*="write"],
html body[${BODY_SKIN_ATTR}="sky"] [data-process-activity*="file"] {
  --sky-step: 152 74% 32%;
}
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="sky"] [data-process-activity] [data-step-process-icon] {
  filter: brightness(1.55);
}

/* 正文：去掉标题竖条，表格与代码块更圆润 */
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-phase] [class*="_body"] :is(h2, h3) {
  padding-left: 0;
  border-left: 0;
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-phase] [class*="_body"] :is(table, pre) {
  border-radius: 14px;
}

/* 会话面板未展开时，正文与输入框居中 */
html body[${BODY_SKIN_ATTR}="sky"] [data-conversation-content]:has([data-session-panel-probe]:only-child) {
  --dsh-chat-end-inset: 0px;
}

/* 输入框 */
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-composer-card] {
  border-radius: 24px;
  background: var(--dsw-specific-input-major);
  backdrop-filter: none;
  box-shadow: 0 12px 32px -14px rgba(39, 80, 138, 0.42), 0 0 0 1px var(--dsw-alias-border-l3);
}
html body[${BODY_SKIN_ATTR}="sky"][${BODY_SKIN_ATTR}="sky"] [data-composer-card]:focus-within {
  box-shadow: 0 12px 32px -14px rgba(39, 80, 138, 0.42), 0 0 0 2px var(--dsw-alias-brand-primary);
}
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="sky"] [class*="_brandName"] {
  --dsw-alias-label-primary-foreground: #16243d;
}
html body[${BODY_SKIN_ATTR}="sky"] :is(.dfr-dock .dfr-pill--on, .dol-mini-btn.active, .dol-toast, .dge-model-card.is-selected, .dge-think-btn.is-selected, .dge-seg-btn.is-active.is-web) {
  color: var(--dsw-alias-state-success-primary);
}

/* -------- 7. 紫藤与白桃 (wisteria)：四时段淡马卡龙整窗浮板 -------- */
/* 浅色 · 日间默认与 day（09:00–17:00，选定紫藤白桃） */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="wisteria"],
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="wisteria"][${BODY_DAYPART_ATTR}="day"] {
  --dsh-w-bg: #fdfafe;
  --dsh-w-canvas: radial-gradient(circle at 88% 8%, rgba(255, 224, 210, 0.62) 0, transparent 42%), linear-gradient(155deg, #efeaff 0%, #f6f1fa 54%, #fceee8 100%);
  --dsh-w-sidebar-bg: rgba(252, 248, 254, 0.94);
  --dsh-w-surface: rgba(255, 255, 255, 0.88);
  --dsh-w-surface-solid: #ffffff;
  --dsh-w-surface-2: #f6f2fb;
  --dsh-w-soft: rgba(105, 87, 188, 0.065);
  --dsh-w-hover: rgba(105, 87, 188, 0.085);
  --dsh-w-active: rgba(105, 87, 188, 0.14);
  --dsh-w-line: rgba(105, 87, 188, 0.16);
  --dsh-w-hairline: rgba(105, 87, 188, 0.13);
  --dsh-w-shadow: 0 14px 34px -18px rgba(48, 48, 76, 0.22);
  --dsh-w-text: #30304c;
  --dsh-w-sub: #515771;
  --dsh-w-muted: #6c708a;
  --dsh-w-accent: #6957bc;
  --dsh-w-link: #5f4db3;
  --dsh-w-fill: #6957bc;
  --dsh-w-onfill: #ffffff;
  --dsh-w-btn-bg: #dad5ff;
  --dsh-w-btn-hover: #ccc5ff;
  --dsh-w-btn-fg: #30304c;
  --dsh-w-new-bg: rgba(218, 213, 255, 0.34);
  --dsh-w-new-hover: rgba(218, 213, 255, 0.54);
  --dsh-w-new-border: rgba(105, 87, 188, 0.24);
  --dsh-w-new-fg: #30304c;
  --dsh-w-bubble-bg: #ebe6ff;
  --dsh-w-bubble-fg: #30304c;
  --dsh-w-wave: #8576e7;
  --dsh-w-watermark-opacity: 0.88;
  --dsh-w-watermark-filter: none;
  --dsh-w-watermark-blend: multiply;
  --dsh-w-ok: #2d7a5e;
  --dsh-w-ok-bg: rgba(45, 122, 94, 0.1);
  --dsh-w-todo: #7357a4;
  --dsh-w-warn: #8a5319;
  --dsh-w-warn-line: #c9922c;
  --dsh-w-warn-bg: rgba(214, 158, 46, 0.13);
  --dsh-w-info: #4b5c99;
  --dsh-w-info-line: #6957bc;
  --dsh-w-bad: #b8323e;
  --dsh-w-bad-bg: rgba(184, 50, 62, 0.1);
  --dsh-w-scroll: rgba(105, 87, 188, 0.24);
  --dsh-w-scroll-hover: rgba(105, 87, 188, 0.38);
  --dsh-w-code-fg: #30304c;
  --dsh-w-code-bg: #f6f2fb;
  --dsh-w-code-kw: #7d3fa6;
  --dsh-w-code-str: #256f54;
  --dsh-w-code-fn: #4e56a8;
  --dsh-w-code-num: #9b5218;
  --dsh-w-code-cmt: #646985;
}
/* 浅色 · 日出 dawn（05:00–09:00，奶白 + 微薄荷浅粉） */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="wisteria"][${BODY_DAYPART_ATTR}="dawn"] {
  --dsh-w-bg: #fcfbf7;
  --dsh-w-canvas: radial-gradient(circle at 86% 6%, rgba(252, 222, 226, 0.68) 0, transparent 44%), linear-gradient(155deg, #e7f4f0 0%, #f7f6f0 56%, #fbeae9 100%);
  --dsh-w-sidebar-bg: rgba(250, 250, 245, 0.94);
  --dsh-w-surface: rgba(255, 254, 251, 0.88);
  --dsh-w-surface-solid: #fffefc;
  --dsh-w-surface-2: #f1f6f3;
  --dsh-w-soft: rgba(76, 134, 125, 0.07);
  --dsh-w-hover: rgba(76, 134, 125, 0.09);
  --dsh-w-active: rgba(76, 134, 125, 0.145);
  --dsh-w-line: rgba(76, 134, 125, 0.18);
  --dsh-w-hairline: rgba(76, 134, 125, 0.13);
  --dsh-w-shadow: 0 14px 34px -18px rgba(44, 53, 61, 0.2);
  --dsh-w-text: #2c353d;
  --dsh-w-sub: #516068;
  --dsh-w-muted: #5e7075;
  --dsh-w-accent: #36746e;
  --dsh-w-link: #3f766e;
  --dsh-w-fill: #36746e;
  --dsh-w-onfill: #ffffff;
  --dsh-w-btn-bg: #d4ebe5;
  --dsh-w-btn-hover: #c3e2da;
  --dsh-w-btn-fg: #263638;
  --dsh-w-new-bg: rgba(212, 235, 229, 0.38);
  --dsh-w-new-hover: rgba(212, 235, 229, 0.58);
  --dsh-w-new-border: rgba(76, 134, 125, 0.24);
  --dsh-w-new-fg: #263638;
  --dsh-w-bubble-bg: #e3f2ed;
  --dsh-w-bubble-fg: #263638;
  --dsh-w-wave: #6ea59c;
  --dsh-w-watermark-opacity: 0.42;
  --dsh-w-watermark-filter: hue-rotate(-58deg) saturate(0.75);
  --dsh-w-watermark-blend: multiply;
  --dsh-w-todo: #5e7496;
  --dsh-w-info: #4a6f82;
  --dsh-w-info-line: #36746e;
  --dsh-w-scroll: rgba(76, 134, 125, 0.24);
  --dsh-w-scroll-hover: rgba(76, 134, 125, 0.38);
  --dsh-w-code-fg: #2c353d;
  --dsh-w-code-bg: #f1f6f3;
  --dsh-w-code-fn: #3e756d;
  --dsh-w-code-cmt: #586f71;
}
/* 浅色 · 傍晚 dusk（17:00–21:00，杏桃淡薰衣草） */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="wisteria"][${BODY_DAYPART_ATTR}="dusk"] {
  --dsh-w-bg: #fef9f6;
  --dsh-w-canvas: radial-gradient(circle at 88% 8%, rgba(253, 214, 186, 0.72) 0, transparent 44%), linear-gradient(155deg, #f0e6f6 0%, #f8eff2 52%, #fbe4d6 100%);
  --dsh-w-sidebar-bg: rgba(253, 247, 244, 0.94);
  --dsh-w-surface: rgba(255, 251, 248, 0.88);
  --dsh-w-surface-solid: #fffcfb;
  --dsh-w-surface-2: #f9eff0;
  --dsh-w-soft: rgba(154, 93, 123, 0.068);
  --dsh-w-hover: rgba(154, 93, 123, 0.09);
  --dsh-w-active: rgba(154, 93, 123, 0.145);
  --dsh-w-line: rgba(154, 93, 123, 0.18);
  --dsh-w-hairline: rgba(154, 93, 123, 0.13);
  --dsh-w-shadow: 0 14px 34px -18px rgba(61, 48, 60, 0.22);
  --dsh-w-text: #3d303c;
  --dsh-w-sub: #675262;
  --dsh-w-muted: #785e70;
  --dsh-w-accent: #9a5d7b;
  --dsh-w-link: #874d6a;
  --dsh-w-fill: #9a5d7b;
  --dsh-w-onfill: #ffffff;
  --dsh-w-btn-bg: #f6d9cc;
  --dsh-w-btn-hover: #f0cab9;
  --dsh-w-btn-fg: #3d303c;
  --dsh-w-new-bg: rgba(246, 217, 204, 0.4);
  --dsh-w-new-hover: rgba(246, 217, 204, 0.6);
  --dsh-w-new-border: rgba(154, 93, 123, 0.24);
  --dsh-w-new-fg: #3d303c;
  --dsh-w-bubble-bg: #f8e5dc;
  --dsh-w-bubble-fg: #3d303c;
  --dsh-w-wave: #b97d9a;
  --dsh-w-watermark-opacity: 0.46;
  --dsh-w-watermark-filter: hue-rotate(48deg) saturate(0.8);
  --dsh-w-watermark-blend: multiply;
  --dsh-w-todo: #8d5b86;
  --dsh-w-info: #785584;
  --dsh-w-info-line: #9a5d7b;
  --dsh-w-scroll: rgba(154, 93, 123, 0.24);
  --dsh-w-scroll-hover: rgba(154, 93, 123, 0.38);
  --dsh-w-code-fg: #3d303c;
  --dsh-w-code-bg: #f9eff0;
  --dsh-w-code-fn: #884e6b;
  --dsh-w-code-cmt: #775f6e;
}
/* 浅色 · 夜间 night（21:00–次日05:00，柔雾紫与蓝灰，不变黑屏） */
html body:not([data-ds-dark-theme])[${BODY_SKIN_ATTR}="wisteria"][${BODY_DAYPART_ATTR}="night"] {
  --dsh-w-bg: #eef0f7;
  --dsh-w-canvas: radial-gradient(circle at 88% 8%, rgba(203, 211, 238, 0.72) 0, transparent 44%), linear-gradient(155deg, #dde2f1 0%, #e6e8f3 55%, #e4dfee 100%);
  --dsh-w-sidebar-bg: rgba(235, 238, 246, 0.95);
  --dsh-w-surface: rgba(246, 247, 252, 0.9);
  --dsh-w-surface-solid: #f4f5fb;
  --dsh-w-surface-2: #e4e7f2;
  --dsh-w-soft: rgba(86, 99, 168, 0.075);
  --dsh-w-hover: rgba(86, 99, 168, 0.1);
  --dsh-w-active: rgba(86, 99, 168, 0.16);
  --dsh-w-line: rgba(86, 99, 168, 0.2);
  --dsh-w-hairline: rgba(86, 99, 168, 0.14);
  --dsh-w-shadow: 0 14px 34px -18px rgba(43, 48, 72, 0.24);
  --dsh-w-text: #2e334d;
  --dsh-w-sub: #535975;
  --dsh-w-muted: #5b647e;
  --dsh-w-accent: #5663a8;
  --dsh-w-link: #485499;
  --dsh-w-fill: #5663a8;
  --dsh-w-onfill: #ffffff;
  --dsh-w-btn-bg: #d3d9f2;
  --dsh-w-btn-hover: #c3cbea;
  --dsh-w-btn-fg: #2b3048;
  --dsh-w-new-bg: rgba(211, 217, 242, 0.42);
  --dsh-w-new-hover: rgba(211, 217, 242, 0.62);
  --dsh-w-new-border: rgba(86, 99, 168, 0.24);
  --dsh-w-new-fg: #2b3048;
  --dsh-w-bubble-bg: #dce0f4;
  --dsh-w-bubble-fg: #2b3048;
  --dsh-w-wave: #7582c4;
  --dsh-w-watermark-opacity: 0.5;
  --dsh-w-watermark-filter: hue-rotate(-18deg) saturate(0.82);
  --dsh-w-watermark-blend: multiply;
  --dsh-w-todo: #675e9d;
  --dsh-w-info: #4b5d99;
  --dsh-w-info-line: #5663a8;
  --dsh-w-scroll: rgba(86, 99, 168, 0.26);
  --dsh-w-scroll-hover: rgba(86, 99, 168, 0.4);
  --dsh-w-code-fg: #2e334d;
  --dsh-w-code-bg: #e4e7f2;
  --dsh-w-code-fn: #47549a;
  --dsh-w-code-cmt: #555e7c;
}

/* 深色 · 日间默认与 day（仅由宿主 body[data-ds-dark-theme] 控制，时段不覆盖深浅偏好） */
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="wisteria"],
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="wisteria"][${BODY_DAYPART_ATTR}="day"] {
  --dsh-w-bg: #232136;
  --dsh-w-canvas: radial-gradient(circle at 88% 8%, rgba(114, 92, 138, 0.28) 0, transparent 42%), linear-gradient(155deg, #1b1929 0%, #211e33 56%, #282034 100%);
  --dsh-w-sidebar-bg: #1f1d30;
  --dsh-w-surface: #2c2842;
  --dsh-w-surface-solid: #28243d;
  --dsh-w-surface-2: #2b2740;
  --dsh-w-soft: rgba(218, 213, 255, 0.085);
  --dsh-w-hover: rgba(218, 213, 255, 0.11);
  --dsh-w-active: rgba(218, 213, 255, 0.17);
  --dsh-w-line: rgba(218, 213, 255, 0.17);
  --dsh-w-hairline: rgba(218, 213, 255, 0.13);
  --dsh-w-shadow: 0 16px 38px -18px rgba(0, 0, 0, 0.56);
  --dsh-w-text: #f3effd;
  --dsh-w-sub: #cfc8df;
  --dsh-w-muted: #a69fba;
  --dsh-w-accent: #b4a6ff;
  --dsh-w-link: #c0b4ff;
  --dsh-w-fill: #8d7de8;
  --dsh-w-onfill: #1b1829;
  --dsh-w-btn-bg: #dad5ff;
  --dsh-w-btn-hover: #e6e2ff;
  --dsh-w-btn-fg: #28243f;
  --dsh-w-new-bg: rgba(218, 213, 255, 0.16);
  --dsh-w-new-hover: rgba(218, 213, 255, 0.24);
  --dsh-w-new-border: rgba(218, 213, 255, 0.28);
  --dsh-w-new-fg: #f3effd;
  --dsh-w-bubble-bg: #363056;
  --dsh-w-bubble-fg: #f3effd;
  --dsh-w-wave: #a89bff;
  --dsh-w-watermark-opacity: 0.42;
  --dsh-w-watermark-filter: invert(1) hue-rotate(180deg) brightness(2.6);
  --dsh-w-watermark-blend: screen;
  --dsh-w-ok: #8fd7be;
  --dsh-w-ok-bg: rgba(111, 207, 173, 0.14);
  --dsh-w-todo: #d3b2fe;
  --dsh-w-warn: #f4c678;
  --dsh-w-warn-line: #d6a44e;
  --dsh-w-warn-bg: rgba(244, 198, 120, 0.13);
  --dsh-w-info: #a8b7f5;
  --dsh-w-info-line: #9a8bf2;
  --dsh-w-bad: #f6939a;
  --dsh-w-bad-bg: rgba(246, 147, 154, 0.14);
  --dsh-w-scroll: rgba(218, 213, 255, 0.22);
  --dsh-w-scroll-hover: rgba(218, 213, 255, 0.36);
  --dsh-w-code-fg: #f3effd;
  --dsh-w-code-bg: #2b2740;
  --dsh-w-code-kw: #d7a6ee;
  --dsh-w-code-str: #9ad8ae;
  --dsh-w-code-fn: #a9b8f8;
  --dsh-w-code-num: #f0b77e;
  --dsh-w-code-cmt: #9d96b3;
}
/* 深色 · 日出 dawn */
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="wisteria"][${BODY_DAYPART_ATTR}="dawn"] {
  --dsh-w-bg: #1f282a;
  --dsh-w-canvas: radial-gradient(circle at 86% 6%, rgba(145, 108, 118, 0.24) 0, transparent 44%), linear-gradient(155deg, #182122 0%, #1d2429 56%, #272128 100%);
  --dsh-w-sidebar-bg: #1b2325;
  --dsh-w-surface: #273235;
  --dsh-w-surface-solid: #232d30;
  --dsh-w-surface-2: #253033;
  --dsh-w-soft: rgba(143, 201, 190, 0.09);
  --dsh-w-hover: rgba(143, 201, 190, 0.12);
  --dsh-w-active: rgba(143, 201, 190, 0.18);
  --dsh-w-line: rgba(190, 224, 218, 0.17);
  --dsh-w-hairline: rgba(190, 224, 218, 0.13);
  --dsh-w-text: #eef5f3;
  --dsh-w-sub: #c2d2cf;
  --dsh-w-muted: #93a7a3;
  --dsh-w-accent: #8fc9be;
  --dsh-w-link: #a2d5cb;
  --dsh-w-fill: #6ea99f;
  --dsh-w-onfill: #152120;
  --dsh-w-btn-bg: #cbe6df;
  --dsh-w-btn-hover: #dbf0ea;
  --dsh-w-btn-fg: #1e2b2b;
  --dsh-w-new-bg: rgba(203, 230, 223, 0.16);
  --dsh-w-new-hover: rgba(203, 230, 223, 0.24);
  --dsh-w-new-border: rgba(203, 230, 223, 0.28);
  --dsh-w-new-fg: #eef5f3;
  --dsh-w-bubble-bg: #2b3f3f;
  --dsh-w-bubble-fg: #eef5f3;
  --dsh-w-wave: #8fc9be;
  --dsh-w-watermark-opacity: 0.34;
  --dsh-w-watermark-filter: invert(1) hue-rotate(122deg) brightness(2.4);
  --dsh-w-watermark-blend: screen;
  --dsh-w-info-line: #8fc9be;
  --dsh-w-scroll: rgba(190, 224, 218, 0.22);
  --dsh-w-scroll-hover: rgba(190, 224, 218, 0.36);
  --dsh-w-code-fg: #eef5f3;
  --dsh-w-code-bg: #253033;
  --dsh-w-code-fn: #8fc9be;
  --dsh-w-code-cmt: #8da29e;
}
/* 深色 · 傍晚 dusk */
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="wisteria"][${BODY_DAYPART_ATTR}="dusk"] {
  --dsh-w-bg: #2b2129;
  --dsh-w-canvas: radial-gradient(circle at 88% 8%, rgba(162, 108, 92, 0.28) 0, transparent 44%), linear-gradient(155deg, #211a26 0%, #281f27 56%, #312321 100%);
  --dsh-w-sidebar-bg: #241c23;
  --dsh-w-surface: #352933;
  --dsh-w-surface-solid: #30252e;
  --dsh-w-surface-2: #332730;
  --dsh-w-soft: rgba(243, 210, 198, 0.085);
  --dsh-w-hover: rgba(243, 210, 198, 0.115);
  --dsh-w-active: rgba(243, 210, 198, 0.18);
  --dsh-w-line: rgba(243, 210, 198, 0.17);
  --dsh-w-hairline: rgba(243, 210, 198, 0.13);
  --dsh-w-text: #f9eff2;
  --dsh-w-sub: #dbc5cb;
  --dsh-w-muted: #b0979e;
  --dsh-w-accent: #e2a8ba;
  --dsh-w-link: #eab8c7;
  --dsh-w-fill: #c68398;
  --dsh-w-onfill: #24171d;
  --dsh-w-btn-bg: #f3d2c6;
  --dsh-w-btn-hover: #f9e0d6;
  --dsh-w-btn-fg: #312228;
  --dsh-w-new-bg: rgba(243, 210, 198, 0.16);
  --dsh-w-new-hover: rgba(243, 210, 198, 0.24);
  --dsh-w-new-border: rgba(243, 210, 198, 0.28);
  --dsh-w-new-fg: #f9eff2;
  --dsh-w-bubble-bg: #45313c;
  --dsh-w-bubble-fg: #f9eff2;
  --dsh-w-wave: #e2a8ba;
  --dsh-w-watermark-opacity: 0.36;
  --dsh-w-watermark-filter: invert(1) hue-rotate(228deg) brightness(2.4);
  --dsh-w-watermark-blend: screen;
  --dsh-w-info-line: #e2a8ba;
  --dsh-w-scroll: rgba(243, 210, 198, 0.22);
  --dsh-w-scroll-hover: rgba(243, 210, 198, 0.36);
  --dsh-w-code-fg: #f9eff2;
  --dsh-w-code-bg: #332730;
  --dsh-w-code-fn: #e5aec0;
  --dsh-w-code-cmt: #a88f96;
}
/* 深色 · 夜间 night */
html body[data-ds-dark-theme][${BODY_SKIN_ATTR}="wisteria"][${BODY_DAYPART_ATTR}="night"] {
  --dsh-w-bg: #1e2233;
  --dsh-w-canvas: radial-gradient(circle at 88% 8%, rgba(86, 98, 148, 0.3) 0, transparent 44%), linear-gradient(155deg, #161926 0%, #1b1f30 56%, #201d31 100%);
  --dsh-w-sidebar-bg: #191d2c;
  --dsh-w-surface: #262b40;
  --dsh-w-surface-solid: #22273b;
  --dsh-w-surface-2: #24293d;
  --dsh-w-soft: rgba(155, 169, 238, 0.09);
  --dsh-w-hover: rgba(155, 169, 238, 0.12);
  --dsh-w-active: rgba(155, 169, 238, 0.185);
  --dsh-w-line: rgba(207, 214, 245, 0.17);
  --dsh-w-hairline: rgba(207, 214, 245, 0.13);
  --dsh-w-text: #eef0fb;
  --dsh-w-sub: #c3c8df;
  --dsh-w-muted: #969cb8;
  --dsh-w-accent: #9ba9ee;
  --dsh-w-link: #adb9f2;
  --dsh-w-fill: #7888d4;
  --dsh-w-onfill: #171a29;
  --dsh-w-btn-bg: #cfd6f5;
  --dsh-w-btn-hover: #dde2fa;
  --dsh-w-btn-fg: #1f2438;
  --dsh-w-new-bg: rgba(207, 214, 245, 0.16);
  --dsh-w-new-hover: rgba(207, 214, 245, 0.24);
  --dsh-w-new-border: rgba(207, 214, 245, 0.28);
  --dsh-w-new-fg: #eef0fb;
  --dsh-w-bubble-bg: #2f3654;
  --dsh-w-bubble-fg: #eef0fb;
  --dsh-w-wave: #9ba9ee;
  --dsh-w-watermark-opacity: 0.38;
  --dsh-w-watermark-filter: invert(1) hue-rotate(162deg) brightness(2.5);
  --dsh-w-watermark-blend: screen;
  --dsh-w-info-line: #9ba9ee;
  --dsh-w-scroll: rgba(207, 214, 245, 0.22);
  --dsh-w-scroll-hover: rgba(207, 214, 245, 0.36);
  --dsh-w-code-fg: #eef0fb;
  --dsh-w-code-bg: #24293d;
  --dsh-w-code-fn: #a4b2f0;
  --dsh-w-code-cmt: #8e94b0;
}

/* 将 --dsh-w-* 完整映射到 DSH 宿主变量与代码高亮变量 */
html body[${BODY_SKIN_ATTR}="wisteria"] {
  --dsw-alias-bg-base: var(--dsh-w-bg);
  --dsw-alias-bg-layer-1: var(--dsh-w-surface-solid);
  --dsw-alias-bg-layer-2: var(--dsh-w-surface-2);
  --dsw-alias-bg-layer-3: var(--dsh-w-surface-solid);
  --dsw-alias-bg-overlay: var(--dsh-w-surface-2);
  --dsw-alias-bg-module-platform: var(--dsh-w-surface-2);
  --dsw-alias-bg-multi-select: var(--dsh-w-surface-2);
  --dsw-alias-bg-document-preview: var(--dsh-w-surface-2);
  --dsw-alias-border-l1: var(--dsh-w-hairline);
  --dsw-alias-border-l2: var(--dsh-w-line);
  --dsw-alias-border-l2-darkmode-thin: var(--dsh-w-line);
  --dsw-alias-border-l3: var(--dsh-w-line);
  --dsw-alias-border-l4: var(--dsh-w-accent);
  --dsw-alias-label-primary: var(--dsh-w-text);
  --dsw-alias-label-primary-dimmed: var(--dsh-w-text);
  --dsw-alias-label-primary-bluish: var(--dsh-w-text);
  --dsw-alias-label-secondary: var(--dsh-w-sub);
  --dsw-alias-label-tertiary: var(--dsh-w-muted);
  --dsw-alias-label-caption: var(--dsh-w-muted);
  --dsw-alias-label-primary-foreground: var(--dsh-w-btn-fg);
  --dsw-alias-label-primary-inverted: var(--dsh-w-bg);
  --dsw-alias-menu-icon: var(--dsh-w-sub);
  --dsw-alias-brand-primary: var(--dsh-w-accent);
  --dsw-alias-brand-text: var(--dsh-w-accent);
  --dsw-alias-brand-primary-new-colorprimary-new-color: var(--dsh-w-accent);
  --dsw-alias-link: var(--dsh-w-link);
  --dsw-alias-label-deep-diving: var(--dsh-w-accent);
  --dsw-alias-label-deep-diving-shimmer: var(--dsh-w-btn-bg);
  --dsw-alias-button-primary-fill: var(--dsh-w-btn-bg);
  --dsw-alias-button-primary-hover: var(--dsh-w-btn-hover);
  --dsw-alias-button-primary-dimmed: var(--dsh-w-soft);
  --dsw-alias-button-info-fill: var(--dsh-w-btn-bg);
  --dsw-alias-button-info-hover: var(--dsh-w-btn-hover);
  --dsw-alias-button-elevated-fill: var(--dsh-w-surface-solid);
  --dsw-alias-button-floating-fill: var(--dsh-w-surface-solid);
  --dsw-alias-button-floating-hover: var(--dsh-w-hover);
  --dsw-alias-button-ghost-active-fill: var(--dsh-w-active);
  --dsw-alias-button-ghost-active-hover: var(--dsh-w-active);
  --dsw-alias-button-ghost-active-border: var(--dsh-w-line);
  --dsw-alias-card-fill: var(--dsh-w-surface-2);
  --dsw-alias-card-fill-hover: var(--dsh-w-soft);
  --dsw-alias-interactive-bg-hover: var(--dsh-w-hover);
  --dsw-alias-interactive-bg-active: var(--dsh-w-active);
  --dsw-alias-interactive-bg-hover-solid: var(--dsh-w-surface-2);
  --dsw-alias-markdown-code-block: var(--dsh-w-code-bg);
  --dsw-alias-markdown-code-block-banner: var(--dsh-w-code-bg);
  --dsw-alias-markdown-inline-code: var(--dsh-w-soft);
  --dsw-alias-markdown-citation: var(--dsh-w-soft);
  --dsw-alias-markdown-tag: var(--dsh-w-soft);
  --dsw-alias-markdown-placeholder: var(--dsh-w-surface-2);
  --dsw-alias-state-business-primary: var(--dsh-w-accent);
  --dsw-alias-state-business-tertiary: var(--dsh-w-soft);
  --dsw-alias-state-success-primary: var(--dsh-w-ok);
  --dsw-alias-state-success-tertiary: var(--dsh-w-ok-bg);
  --dsw-alias-state-warn-label: var(--dsh-w-warn);
  --dsw-alias-state-warn-primary: var(--dsh-w-warn-line);
  --dsw-alias-state-warn-tertiary: var(--dsh-w-warn-bg);
  --dsw-alias-state-error-primary: var(--dsh-w-bad);
  --dsw-alias-state-error-secondary: var(--dsh-w-bad);
  --dsw-alias-code-diff-added: var(--dsh-w-ok-bg);
  --dsw-alias-code-diff-deleted: var(--dsh-w-bad-bg);
  --dsw-alias-file-diff-added-bg: var(--dsh-w-ok-bg);
  --dsw-alias-file-diff-added-gutter: var(--dsh-w-ok-bg);
  --dsw-alias-file-diff-added-marker: var(--dsh-w-ok);
  --dsw-alias-file-diff-deleted-bg: var(--dsh-w-bad-bg);
  --dsw-alias-file-diff-deleted-gutter: var(--dsh-w-bad-bg);
  --dsw-alias-file-diff-deleted-marker: var(--dsh-w-bad);
  --dsw-alias-scrollbar-bg-l1: var(--dsh-w-scroll);
  --dsw-alias-scrollbar-bg-l2: var(--dsh-w-scroll);
  --dsw-alias-scrollbar-hover-l1: var(--dsh-w-scroll-hover);
  --dsw-alias-scrollbar-hover-l2: var(--dsh-w-scroll-hover);
  --dsw-specific-bubble: var(--dsh-w-bubble-bg);
  --dsw-specific-bubble-highlight: var(--dsh-w-active);
  --dsw-specific-input-major: var(--dsh-w-surface-solid);
  --dsw-specific-selector: var(--dsh-w-surface-2);
  --dsw-specific-tip: var(--dsh-w-surface-2);
  --dsw-specific-sidebar-fill: var(--dsh-w-sidebar-bg);
  --dsw-specific-sidebar-tint: var(--dsh-w-sidebar-bg);
  --dsw-specific-sidebar-wash-top: transparent;
  --dsw-specific-sidebar-wash-bottom: transparent;
  --dsw-specific-menu: var(--dsh-w-surface);
  --dsw-menu-surface-fill: var(--dsh-w-surface);
  --dsw-alias-menu-group-header-fill: var(--dsh-w-surface-solid);
  --dsw-specific-sidebar-nav-item-active: var(--dsh-w-active);
  --dsw-specific-sidebar-nav-item-active-accent: var(--dsh-w-active);
  --shiki-foreground: var(--dsh-w-code-fg);
  --shiki-background: var(--dsh-w-code-bg);
  --shiki-token-constant: var(--dsh-w-code-num);
  --shiki-token-string: var(--dsh-w-code-str);
  --shiki-token-string-expression: var(--dsh-w-code-str);
  --shiki-token-comment: var(--dsh-w-code-cmt);
  --shiki-token-keyword: var(--dsh-w-code-kw);
  --shiki-token-parameter: var(--dsh-w-code-num);
  --shiki-token-function: var(--dsh-w-code-fn);
  --shiki-token-punctuation: var(--dsh-w-sub);
  --shiki-token-link: var(--dsh-w-link);
  --dsw-alias-text-primary: var(--dsw-alias-label-primary);
  --dsw-alias-text-secondary: var(--dsw-alias-label-secondary);
  --dsw-alias-text-tertiary: var(--dsw-alias-label-tertiary);
  --dsw-alias-bg-primary: var(--dsw-alias-bg-base);
  --dsw-alias-bg-elevated: var(--dsw-alias-bg-layer-1);
  --dsw-alias-bg-surface: var(--dsw-alias-bg-layer-1);
  --dsw-alias-bg-secondary: var(--dsw-alias-interactive-bg-hover);
  --dsw-alias-bg-subtle: var(--dsw-alias-bg-layer-2);
  --dsw-alias-bg-hover: var(--dsw-alias-interactive-bg-active);
  --dsw-alias-bg-l1: var(--dsw-alias-bg-layer-1);
  --dsw-alias-bg-l2: var(--dsw-alias-bg-layer-2);
  --dsw-alias-state-warning-primary: var(--dsw-alias-state-warn-label);
  --dsw-alias-state-danger-primary: var(--dsw-alias-state-error-primary);
  --dsh-w-gap: 9px;
  --dsh-w-radius: 20px;
}

/* 浮板布局：沿用 sky 的圆角、间隙和舒适度，但全部走 --dsh-w-* 变量 */
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"] {
  background: var(--dsh-w-canvas);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]) [class*="_centerCol"] {
  margin: var(--dsh-w-gap);
  border: 0;
  border-radius: var(--dsh-w-radius);
  background: var(--dsh-w-bg);
  box-shadow: var(--dsh-w-shadow), inset 0 0 0 1px var(--dsh-w-hairline);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-sidebar-collapsed]) [class*="_centerCol"] {
  margin-left: calc(var(--dsh-w-gap) / 2);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-sidebar-collapsed]) [class*="_sidebarCol"] {
  margin: var(--dsh-w-gap) calc(var(--dsh-w-gap) / 2) var(--dsh-w-gap) var(--dsh-w-gap);
  border: 0;
  border-radius: var(--dsh-w-radius);
  background: var(--dsh-w-sidebar-bg);
  box-shadow: var(--dsh-w-shadow), inset 0 0 0 1px var(--dsh-w-hairline);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer])[data-sidebar-collapsed] [class*="_sidebarCol"],
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer])[data-sidebar-collapsed] [class*="_sidebarCol"] > [class*="_root"],
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer])[data-sidebar-collapsed] [class*="_sidebarCol"] [class*="_collapsed"] {
  border: 0;
  background: transparent;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-rightbar-collapsed]):not([data-rightbar-fullscreen]) [class*="_centerCol"] {
  margin-right: calc(var(--dsh-w-gap) / 2);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-rightbar-collapsed]):not([data-rightbar-fullscreen]) [data-rightbar-col] {
  margin: var(--dsh-w-gap) var(--dsh-w-gap) var(--dsh-w-gap) calc(var(--dsh-w-gap) / 2);
  background: transparent;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-rightbar-collapsed]):not([data-rightbar-fullscreen]) [data-rightbar-col] [style*="--dsh-sidebar-right-panel-width"] {
  width: 100% !important;
  border-radius: var(--dsh-w-radius);
  background: var(--dsh-w-bg);
  box-shadow: var(--dsh-w-shadow), inset 0 0 0 1px var(--dsh-w-hairline);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-rightbar-collapsed]):not([data-rightbar-fullscreen]) [data-rightbar-col] [class*="_tabCell"]:first-child [class*="_tabHost"][class*="_pane"] {
  border-left: 0;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-sidebar-collapsed]) [class*="_sidebarCol"] > [class*="_root"],
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_frame"][style*="grid-template-columns"]:not([data-sidebar-drawer]):not([data-sidebar-collapsed]) [class*="_sidebarCol"] > [data-slot] > [class*="_root"] {
  width: 100% !important;
}

/* 侧栏：新会话按钮弱紫表面 + 细线深字，视觉弱于发送按钮；避免亮蓝白大块 */
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sidebarCol"] [class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"] {
  height: 36px;
  border: 1px solid var(--dsh-w-new-border);
  border-radius: 13px;
  background: var(--dsh-w-new-bg);
  color: var(--dsh-w-new-fg);
  font-weight: 560;
  box-shadow: none;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sidebarCol"] [class*="_root"]:not([class*="_collapsed"]) button[class*="_newSession"]:hover {
  background: var(--dsh-w-new-hover);
  border-color: color-mix(in srgb, var(--dsh-w-accent) 36%, transparent);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sidebarCol"] button[class*="_newSession"] :is(span, svg, kbd) {
  color: inherit;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sidebarCol"] [class*="_newSessionRow"] {
  height: auto;
  padding-block: 4px 6px;
}
html body[${BODY_SKIN_ATTR}="wisteria"][${BODY_MODE_ATTR}="compact"] [class*="_sessionRow"] {
  height: 32px;
  border-radius: 11px;
}
html body[${BODY_SKIN_ATTR}="wisteria"][${BODY_MODE_ATTR}="compact"] [class*="_projectRow"] {
  height: 30px;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_projectRow"] [class*="_title"] {
  color: var(--dsh-w-muted);
  font-weight: 620;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sessionRow"]:hover {
  background: var(--dsh-w-hover);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sessionRow"][aria-selected="true"] {
  border-color: transparent;
  background: var(--dsh-w-active);
  box-shadow: inset 0 0 0 1px var(--dsh-w-hairline);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sessionRow"][aria-selected="true"] [class*="_title"] {
  color: var(--dsh-w-accent);
  font-weight: 560;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sessionRow"]::before,
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sessionRow"][aria-selected="true"]::before {
  display: none;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_sessionRow"][aria-selected="true"] [class*="_time"] {
  color: var(--dsh-w-sub);
  opacity: 1;
}

/* 顶栏与胶囊页签 */
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] header[class*="_header"] {
  border-bottom-color: transparent;
  background: transparent;
  backdrop-filter: none;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] header[class*="_header"] [class*="_crumbCurrent"] {
  font-size: 17px;
  font-weight: 650;
  color: var(--dsh-w-text);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] [class*="_viewTabs"] {
  gap: 20px;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] [class*="_viewTabs"] > button[class*="_tab"] {
  min-height: 26px;
  margin-top: -4px;
  padding-block: 5px;
  border-radius: 9px;
  color: var(--dsh-w-sub);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] [class*="_viewTabs"] > button[class*="_tab"]:hover {
  background: var(--dsh-w-hover);
  color: var(--dsh-w-text);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] [class*="_viewTabs"] > button[class*="_tab"]::after {
  display: none;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] [class*="_viewTabs"] > button[class*="_tabActive"] {
  background: var(--dsh-w-active);
  color: var(--dsh-w-accent);
}

/* 提问气泡与链接：浅马卡龙底 + 深字，清晰柔和 */
html body[${BODY_SKIN_ATTR}="wisteria"] [data-message-bubble] {
  padding: 11px 18px;
  border: 1px solid var(--dsh-w-line);
  border-radius: 20px 20px 6px 20px;
  background: var(--dsh-w-bubble-bg);
  color: var(--dsh-w-bubble-fg);
  box-shadow: 0 6px 18px -14px rgba(48, 48, 76, 0.25);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-message-bubble] :is(span, p, li, strong) {
  color: inherit;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-message-bubble] a {
  color: var(--dsh-w-link);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-message-bubble] code {
  background: var(--dsh-w-soft);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-message-bubble] ::selection {
  background: var(--dsh-w-btn-bg);
  color: var(--dsh-w-btn-fg);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] [class*="_body"] a {
  color: var(--dsh-w-link);
}

/* 步骤标志：柔和低饱和语义色卡片 */
html body[${BODY_SKIN_ATTR}="wisteria"] [data-process-activity] {
  --dsh-w-step-fg: var(--dsh-w-info);
  --dsh-w-step-bg: var(--dsh-w-soft);
  min-height: 34px;
  margin-block: 3px;
  padding: 6px 14px 6px 10px;
  border-radius: 12px;
  background: var(--dsh-w-step-bg);
  color: var(--dsh-w-sub);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-process-activity]:hover {
  background: var(--dsh-w-hover);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-process-activity] [data-step-process-icon] {
  color: var(--dsh-w-step-fg);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-process-activity="commands"] {
  --dsh-w-step-fg: var(--dsh-w-warn);
  --dsh-w-step-bg: var(--dsh-w-warn-bg);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-process-activity="thinking"] {
  --dsh-w-step-fg: var(--dsh-w-accent);
  --dsh-w-step-bg: var(--dsh-w-soft);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-process-activity*="edit"],
html body[${BODY_SKIN_ATTR}="wisteria"] [data-process-activity*="write"],
html body[${BODY_SKIN_ATTR}="wisteria"] [data-process-activity*="file"] {
  --dsh-w-step-fg: var(--dsh-w-ok);
  --dsh-w-step-bg: var(--dsh-w-ok-bg);
}

/* 正文、设置、预览与代码块基底 */
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] [class*="_body"] :is(h2, h3) {
  padding-left: 0;
  border-left: 0;
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-phase] [class*="_body"] :is(table, pre) {
  border-radius: 14px;
  background: var(--dsh-w-code-bg);
  border-color: var(--dsh-w-hairline);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-conversation-content]:has([data-session-panel-probe]:only-child) {
  --dsh-chat-end-inset: 0px;
}

/* 输入框与主发送按钮：发送用实心淡紫按钮 + 深字，清晰强于新会话 */
html body[${BODY_SKIN_ATTR}="wisteria"] [data-composer-card] {
  border-radius: 24px;
  background: var(--dsh-w-surface-solid);
  backdrop-filter: none;
  box-shadow: var(--dsh-w-shadow), 0 0 0 1px var(--dsh-w-line);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-composer-card]:focus-within {
  box-shadow: var(--dsh-w-shadow), 0 0 0 2px var(--dsh-w-accent);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-composer-card] button[type="submit"],
html body[${BODY_SKIN_ATTR}="wisteria"] [data-composer-card] button[data-send-button],
html body[${BODY_SKIN_ATTR}="wisteria"] [data-composer-card] button[aria-label*="发送"] {
  background: var(--dsh-w-btn-bg);
  color: var(--dsh-w-btn-fg);
  border: 1px solid color-mix(in srgb, var(--dsh-w-accent) 22%, transparent);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [data-composer-card] button[type="submit"]:hover,
html body[${BODY_SKIN_ATTR}="wisteria"] [data-composer-card] button[data-send-button]:hover,
html body[${BODY_SKIN_ATTR}="wisteria"] [data-composer-card] button[aria-label*="发送"]:hover {
  background: var(--dsh-w-btn-hover);
}

/* 弹层、菜单、工具箱、焦点与滚动条 */
html body[${BODY_SKIN_ATTR}="wisteria"] :is([role="dialog"], [role="menu"], [role="listbox"], .dcl-tools-popover) {
  background: var(--dsh-w-surface-solid);
  border-color: var(--dsh-w-line);
  color: var(--dsh-w-text);
  box-shadow: var(--dsh-w-shadow);
}
html body[${BODY_SKIN_ATTR}="wisteria"] :is(button, a, input, textarea, select, [tabindex]):focus-visible {
  outline: 2px solid var(--dsh-w-accent);
  outline-offset: 2px;
}
html body[${BODY_SKIN_ATTR}="wisteria"] ::-webkit-scrollbar-thumb {
  background: var(--dsh-w-scroll);
  border-radius: 999px;
}
html body[${BODY_SKIN_ATTR}="wisteria"] ::-webkit-scrollbar-thumb:hover {
  background: var(--dsh-w-scroll-hover);
}
html body[${BODY_SKIN_ATTR}="wisteria"] ::-webkit-scrollbar-track {
  background: transparent;
}
html body[${BODY_SKIN_ATTR}="wisteria"] :is(.dfr-dock .dfr-pill--on, .dol-mini-btn.active, .dol-toast, .dge-model-card.is-selected, .dge-think-btn.is-selected, .dge-seg-btn.is-active.is-web) {
  color: var(--dsh-w-ok);
}
html body[${BODY_SKIN_ATTR}="wisteria"] [class*="_brandName"] {
  --dsw-alias-label-primary-foreground: var(--dsh-w-btn-fg);
}
`;
    }

    function buildSettingsUiCss() {
      return `
.dcl-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.16));
}
.dcl-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.dcl-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1 1 180px;
}
.dcl-title {
  color: var(--dsw-alias-label-primary, inherit);
  font-size: var(--dsw-font-s-14-font-size, 14px);
  line-height: var(--dsw-font-s-14-line-height, 22px);
  font-weight: 600;
}
.dcl-desc {
  color: var(--dsw-alias-label-secondary, rgba(127, 127, 127, 0.9));
  font-size: var(--dsw-font-xxs-12-font-size, 12px);
  line-height: var(--dsw-font-xxs-12-line-height, 18px);
}
.dcl-seg {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, 0.12));
  gap: 2px;
  flex-shrink: 0;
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
.dcl-skin-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(112px, 1fr));
  gap: 8px;
}
.dcl-skin-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.2));
  background: var(--dsw-alias-bg-layer-1, transparent);
  color: var(--dsw-alias-label-primary, inherit);
  text-align: left;
  cursor: pointer;
  transition: border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease;
}
.dcl-skin-card:hover {
  border-color: var(--dsw-alias-state-business-primary, #3b82f6);
}
.dcl-skin-card[data-active="1"] {
  border-color: var(--dsw-alias-state-business-primary, #3b82f6);
  box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b82f6) 35%, transparent);
}
.dcl-swatches {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.dcl-swatch {
  width: 14px;
  height: 14px;
  border-radius: 999px;
  border: 1px solid rgba(127, 127, 127, 0.3);
}
.dcl-skin-name {
  font-size: 12.5px;
  font-weight: 600;
  line-height: 16px;
}
.dcl-skin-sub {
  font-size: 11px;
  line-height: 14px;
  color: var(--dsw-alias-label-tertiary, rgba(127, 127, 127, 0.85));
}
.dcl-toggles {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.dcl-chip {
  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.22));
  background: transparent;
  color: var(--dsw-alias-label-secondary, inherit);
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 16px;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}
.dcl-chip[data-on="1"] {
  border-color: var(--dsw-alias-state-business-primary, #3b82f6);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b82f6) 13%, transparent);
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

/* 引用块右上角一键复制按钮 */
[class*="_body"] blockquote[data-dcl-copy-host="1"] {
  position: relative !important;
  padding-right: 76px !important;
}
.dcl-bq-copy-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.22));
  background: color-mix(
    in srgb,
    var(--dsw-alias-bg-layer-1, #ffffff) 86%,
    transparent
  );
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: var(--dsw-alias-label-secondary, #52525b);
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  user-select: none;
  opacity: 0.78;
  transition: opacity 140ms ease, background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 120ms ease;
}
[class*="_body"] blockquote[data-dcl-copy-host="1"]:hover > .dcl-bq-copy-btn,
.dcl-bq-copy-btn:hover,
.dcl-bq-copy-btn:focus-visible,
.dcl-bq-copy-btn[data-copied="1"] {
  opacity: 1;
}
.dcl-bq-copy-btn:hover {
  border-color: color-mix(
    in srgb,
    var(--dsw-alias-state-business-primary, #3b82f6) 45%,
    transparent
  );
  color: var(--dsw-alias-label-primary, #18181b);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
}
.dcl-bq-copy-btn:active {
  transform: scale(0.96);
}
.dcl-bq-copy-btn[data-copied="1"] {
  border-color: rgba(16, 185, 129, 0.45);
  color: #059669;
  background: color-mix(in srgb, #10b981 12%, var(--dsw-alias-bg-layer-1, #ffffff));
}
.dcl-bq-copy-btn svg {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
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

    function syncBodyAttributes(doc, prefs, daypart) {
      if (!doc || !doc.body) return;
      const setOrRemove = (attr, value) => {
        if (value) doc.body.setAttribute(attr, value);
        else doc.body.removeAttribute(attr);
      };

      if (prefs.mode === "off") {
        doc.body.removeAttribute(BODY_MODE_ATTR);
        doc.body.removeAttribute(BODY_NAV_ATTR);
        doc.body.removeAttribute(BODY_WIDE_ATTR);
      } else {
        doc.body.setAttribute(BODY_MODE_ATTR, prefs.mode);
        doc.body.setAttribute(BODY_NAV_ATTR, prefs.navIconStrip ? "1" : "0");
        doc.body.setAttribute(BODY_WIDE_ATTR, prefs.widenMain ? "1" : "0");
      }

      setOrRemove(BODY_SKIN_ATTR, prefs.themeSkin === "native" ? "" : prefs.themeSkin);
      if (prefs.themeSkin === "wisteria") {
        const dp = VALID_DAYPARTS.includes(daypart) ? daypart : wisteriaDaypart(new Date());
        doc.body.setAttribute(BODY_DAYPART_ATTR, dp);
      } else {
        doc.body.removeAttribute(BODY_DAYPART_ATTR);
      }
      setOrRemove(BODY_TREE_ATTR, prefs.sidebarTree ? "1" : "");
      setOrRemove(BODY_EDITORIAL_ATTR, prefs.editorialRead ? "1" : "");
      setOrRemove(BODY_COMPOSER_ATTR, prefs.floatingComposer ? "1" : "");
      setOrRemove(BODY_ZEN_ATTR, prefs.zenMode ? "1" : "");
      setOrRemove(BODY_MINIMAL_ATTR, usesMinimalChrome(prefs) ? "1" : "");
    }

    /**
     * 采集输入框右下角被极简收纳的第三方/自研插件按钮，统一映射为工具箱菜单项。
     */
    function collectComposerToolItems(doc) {
      if (!doc || typeof doc.querySelector !== "function") return [];
      const items = [];

      const ssBtn = doc.querySelector(".dsh-ss-wrap .dsh-ss-btn");
      if (ssBtn) {
        items.push({
          id: "screenshot-capture",
          group: "截图与取图",
          label: "一键框选截图",
          kbd: "⌥A",
          title: ssBtn.getAttribute?.("title") || "一键框选截图",
          trigger: () => ssBtn.click?.(),
        });
      }
      const ssCaret = doc.querySelector(".dsh-ss-wrap .dsh-ss-caret");
      if (ssCaret) {
        items.push({
          id: "screenshot-options",
          group: "截图与取图",
          label: "截图历史与选项",
          title: ssCaret.getAttribute?.("title") || "截图选项",
          trigger: () => ssCaret.click?.(),
        });
      }

      const dockBtns = doc.querySelectorAll?.(".dfr-dock .dfr-dock-group > button") || [];
      let dockIdx = 0;
      for (const btn of dockBtns) {
        const cls = String(btn?.className || "");
        if (cls.includes("dfr-pill--toggle")) continue;
        const label = String(btn?.textContent || "").trim();
        if (!label) continue;
        items.push({
          id: `dock-${dockIdx++}`,
          group: "快捷指令与工具",
          label,
          title: btn.getAttribute?.("title") || label,
          trigger: () => btn.click?.(),
        });
      }

      return items;
    }

    function createLedgerBadgeLayout(doc) {
      let badge = null;
      let strip = null;
      function place() {
        if (!badge?.isConnected || !strip) return;
        const rows = strip.querySelectorAll('[class*="_panelRow"]');
        const last = rows[rows.length - 1]?.getBoundingClientRect();
        // 以未移动的尾部容器为基准，避免反复测量时累加偏移。
        const origin = badge.closest('[class*="_panelTrailing"]')?.getBoundingClientRect();
        const right = strip.getBoundingClientRect().right - 3;
        if (!last?.width || !origin?.width || right - last.right < origin.width + 1) {
          badge.style.removeProperty("--dcl-usage-visible");
          badge.style.removeProperty("--dcl-usage-offset");
          return;
        }
        const x = right - origin.right;
        const y = last.top + (last.height - origin.height) / 2 - origin.top;
        badge.style.setProperty("--dcl-usage-offset", x + "px " + y + "px");
        badge.style.setProperty("--dcl-usage-visible", "visible");
      }
      const observer = typeof ResizeObserver === "function" ? new ResizeObserver(place) : null;
      return (enabled) => {
        const next = enabled ? doc.querySelector('[class*="_panelList"] .tl-badge-side') : null;
        const nav = next?.closest('[class*="_panelList"]');
        if (badge !== next || strip !== nav) {
          observer?.disconnect();
          badge?.style.removeProperty("--dcl-usage-visible");
          badge?.style.removeProperty("--dcl-usage-offset");
          badge = next;
          strip = nav;
          if (badge && strip) {
            observer?.observe(strip);
            observer?.observe(badge);
          }
        }
        place();
      };
    }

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

    const COPY_ICON_SVG =
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V3.8A1.3 1.3 0 0 0 9.2 2.5H3.8A1.3 1.3 0 0 0 2.5 3.8v5.4a1.3 1.3 0 0 0 1.3 1.3h1.7"/></svg>';
    const CHECK_ICON_SVG =
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>';

    function extractBlockquoteCopyText(el) {
      if (!el) return "";
      let target = el;
      if (typeof el.cloneNode === "function") {
        target = el.cloneNode(true);
        const injected = target.querySelectorAll?.(".dcl-bq-copy-btn") || [];
        for (const btn of injected) {
          btn.remove?.();
        }
      }
      const raw =
        typeof target.innerText === "string" && target.innerText.length > 0
          ? target.innerText
          : String(target.textContent || "");
      return raw.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    }

    async function copyTextToClipboard(text, doc = document) {
      if (!text) return false;
      try {
        if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch {}
      try {
        if (doc && doc.body && typeof doc.createElement === "function") {
          const ta = doc.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          ta.style.pointerEvents = "none";
          doc.body.appendChild(ta);
          ta.select?.();
          const ok = typeof doc.execCommand === "function" ? doc.execCommand("copy") : false;
          ta.remove?.();
          return Boolean(ok);
        }
      } catch {}
      return false;
    }

    function syncBlockquoteCopyButtons(doc, onCopied) {
      if (!doc || typeof doc.querySelectorAll !== "function") return 0;
      const blocks = doc.querySelectorAll('[class*="_body"] blockquote');
      let injectedCount = 0;
      for (const bq of blocks) {
        if (!bq || typeof bq.querySelector !== "function") continue;
        // 跳过嵌套在另一层 blockquote 内部的引用块，避免按钮重叠
        if (bq.parentElement && typeof bq.parentElement.closest === "function" && bq.parentElement.closest("blockquote")) {
          continue;
        }
        if (bq.querySelector(":scope > .dcl-bq-copy-btn")) {
          if (bq.getAttribute?.("data-dcl-copy-host") !== "1") {
            bq.setAttribute?.("data-dcl-copy-host", "1");
          }
          continue;
        }
        bq.setAttribute?.("data-dcl-copy-host", "1");
        const btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "dcl-bq-copy-btn";
        btn.setAttribute("data-dcl-copy-btn", "1");
        btn.setAttribute("title", "一键复制此段引用内容");
        btn.setAttribute("aria-label", "复制引用内容");
        btn.innerHTML = `${COPY_ICON_SVG}<span>复制</span>`;
        let resetTimer = null;
        btn.addEventListener?.("click", async (ev) => {
          ev?.preventDefault?.();
          ev?.stopPropagation?.();
          const text = extractBlockquoteCopyText(bq);
          if (!text) return;
          const ok = await copyTextToClipboard(text, doc);
          if (ok) {
            btn.setAttribute("data-copied", "1");
            btn.innerHTML = `${CHECK_ICON_SVG}<span>已复制</span>`;
            if (resetTimer) clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
              btn.removeAttribute("data-copied");
              btn.innerHTML = `${COPY_ICON_SVG}<span>复制</span>`;
            }, 1600);
            if (typeof onCopied === "function") onCopied(text);
          }
        });
        bq.appendChild(btn);
        injectedCount += 1;
      }
      return injectedCount;
    }

    const SIDEBAR_NAV_SELECTOR = '[class*="_panelList"], [class*="_panelRow"], [class*="_sidebar"], nav, aside';

    function isOwnCopyButtonNode(node) {
      if (!node || node.nodeType !== 1) return false;
      if (node.getAttribute?.("data-dcl-copy-btn") === "1") return true;
      const cls = String(node.className || "");
      if (/\bdcl-bq-copy-btn\b/.test(cls)) return true;
      if (typeof node.closest === "function" && node.closest('[data-dcl-copy-btn="1"], .dcl-bq-copy-btn')) {
        return true;
      }
      return false;
    }

    function nodeTouchesBlockquote(node) {
      if (!node || node.nodeType !== 1) return false;
      if (isOwnCopyButtonNode(node)) return false;
      const tag = String(node.tagName || "").toUpperCase();
      if (tag === "BLOCKQUOTE") return true;
      if (typeof node.querySelector === "function") {
        try {
          if (node.querySelector("blockquote")) return true;
        } catch {}
      }
      if (typeof node.closest === "function") {
        try {
          if (node.closest("blockquote")) return true;
        } catch {}
      }
      return false;
    }

    function nodeTouchesSidebarNav(node) {
      if (!node || node.nodeType !== 1) return false;
      if (isOwnCopyButtonNode(node)) return false;
      if (typeof node.matches === "function") {
        try {
          if (node.matches(SIDEBAR_NAV_SELECTOR)) return true;
        } catch {}
      }
      if (typeof node.querySelector === "function") {
        try {
          if (node.querySelector(SIDEBAR_NAV_SELECTOR)) return true;
        } catch {}
      }
      if (typeof node.closest === "function") {
        try {
          if (node.closest(SIDEBAR_NAV_SELECTOR)) return true;
        } catch {}
      }
      return false;
    }

    function classifyLayoutMutations(mutations) {
      let needCopyButtons = false;
      let needTitles = false;
      if (!mutations || typeof mutations[Symbol.iterator] !== "function") {
        return { needCopyButtons, needTitles };
      }
      for (const m of mutations) {
        if (!m) continue;
        let sawNonOwnMutation = false;
        const added = m.addedNodes;
        if (added && typeof added[Symbol.iterator] === "function") {
          for (const node of added) {
            if (!node || isOwnCopyButtonNode(node)) continue;
            sawNonOwnMutation = true;
            if (!needCopyButtons && nodeTouchesBlockquote(node)) needCopyButtons = true;
            if (!needTitles && nodeTouchesSidebarNav(node)) needTitles = true;
            if (needCopyButtons && needTitles) return { needCopyButtons, needTitles };
          }
        }
        const removed = m.removedNodes;
        if (removed && typeof removed[Symbol.iterator] === "function") {
          for (const node of removed) {
            if (!node || isOwnCopyButtonNode(node)) continue;
            sawNonOwnMutation = true;
            if (!needCopyButtons && nodeTouchesBlockquote(node)) needCopyButtons = true;
            if (!needTitles && nodeTouchesSidebarNav(node)) needTitles = true;
            if (needCopyButtons && needTitles) return { needCopyButtons, needTitles };
          }
        }
        if (sawNonOwnMutation && m.target && m.target.nodeType === 1) {
          if (!needCopyButtons && nodeTouchesBlockquote(m.target)) needCopyButtons = true;
          if (!needTitles && nodeTouchesSidebarNav(m.target)) needTitles = true;
        }
        if (needCopyButtons && needTitles) break;
      }
      return { needCopyButtons, needTitles };
    }

    function cleanupBlockquoteCopyButtons(doc) {
      if (!doc || typeof doc.querySelectorAll !== "function") return;
      for (const btn of doc.querySelectorAll(".dcl-bq-copy-btn")) {
        btn.remove?.();
      }
      for (const bq of doc.querySelectorAll('blockquote[data-dcl-copy-host="1"]')) {
        bq.removeAttribute?.("data-dcl-copy-host");
      }
    }

    /**
     * 判断 portal tooltip 是否因锚点隐藏/卸载导致坐标归零，被钳制到左上角 macOS 红绿灯禁区。
     */
    function isOrphanedPortalTooltipRect(rect) {
      if (!rect || typeof rect !== "object") return false;
      const left = Number(rect.left);
      const top = Number(rect.top);
      const width = Number(rect.width);
      const height = Number(rect.height);
      if (
        !Number.isFinite(left) ||
        !Number.isFinite(top) ||
        !Number.isFinite(width) ||
        !Number.isFinite(height)
      ) {
        return false;
      }
      return width > 0 && height > 0 && left < 76 && top < 28;
    }

    /**
     * 隐藏残留/卡死的原生 portal tooltip（不从 DOM 删除，避免破坏 React portal 卸载）。
     */
    function sweepOrphanedPortalTooltips(doc, options = {}) {
      if (!doc || typeof doc.querySelectorAll !== "function") return 0;
      const force = Boolean(options && options.force);
      let hiddenCount = 0;
      for (const el of doc.querySelectorAll(ORPHAN_TOOLTIP_SELECTOR)) {
        if (!el || typeof el.getAttribute !== "function") continue;
        if (el.getAttribute(ORPHAN_TOOLTIP_ATTR) === "1") continue;
        if (el.hasAttribute?.("data-pinned")) continue;
        if (force) {
          el.setAttribute?.(ORPHAN_TOOLTIP_ATTR, "1");
          hiddenCount += 1;
          continue;
        }
        const rect = typeof el.getBoundingClientRect === "function" ? el.getBoundingClientRect() : null;
        if (isOrphanedPortalTooltipRect(rect)) {
          el.setAttribute?.(ORPHAN_TOOLTIP_ATTR, "1");
          hiddenCount += 1;
        }
      }
      return hiddenCount;
    }

    function cleanupOrphanedTooltipMarks(doc) {
      if (!doc || typeof doc.querySelectorAll !== "function") return;
      for (const el of doc.querySelectorAll(`[${ORPHAN_TOOLTIP_ATTR}="1"]`)) {
        el.removeAttribute?.(ORPHAN_TOOLTIP_ATTR);
      }
    }

    function loadStoredPrefs(fallbackConfig) {
      try {
        const rawV2 = window.localStorage.getItem(STORAGE_KEY);
        if (rawV2) {
          const parsed = JSON.parse(rawV2);
          if (parsed && typeof parsed === "object") {
            return normalizePrefs({ ...fallbackConfig, ...parsed });
          }
        }
        const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (rawV1) {
          const parsed = JSON.parse(rawV1);
          if (parsed && typeof parsed === "object") {
            return normalizePrefs({ ...fallbackConfig, ...parsed });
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
        let copySyncTimer = null;
        let tooltipSweepTimer = null;
        let prefs = loadStoredPrefs(config);
        const syncLedgerBadge = createLedgerBadgeLayout(document);
        const listeners = new Set();
        const wisteriaClock = createWisteriaClockScheduler({
          onDaypart: (dp) => {
            if (disposed || prefs.themeSkin !== "wisteria") return;
            syncBodyAttributes(document, prefs, dp);
          },
        });

        ensureStyleTag(document, LAYOUT_STYLE_ID, buildLayoutCss());
        ensureStyleTag(document, SKIN_STYLE_ID, buildThemeSkinsCss());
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

        function ensureZenPill() {
          if (!document.body) return null;
          let pill = document.getElementById(ZEN_PILL_ID);
          if (!pill) {
            pill = document.createElement("button");
            pill.id = ZEN_PILL_ID;
            pill.type = "button";
            pill.textContent = "退出禅意模式 (⌥⌘Z)";
            pill.addEventListener("click", () => {
              updatePrefs({ zenMode: false }, "已退出禅意专注模式");
            });
            document.body.appendChild(pill);
          }
          return pill;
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
          ensureZenPill();
          if (prefs.themeSkin === "wisteria") {
            wisteriaClock.start();
          } else {
            wisteriaClock.stop();
            syncBodyAttributes(document, prefs);
          }
          syncPanelButtonTitles(document, prefs.mode !== "off" && prefs.navIconStrip);
          syncLedgerBadge(prefs.mode !== "off" && prefs.navIconStrip);
          syncBlockquoteCopyButtons(document, () => showToast("已复制整段内容"));
          sweepOrphanedPortalTooltips(document);
        }

        function scheduleTooltipSweep() {
          if (disposed) return;
          if (tooltipSweepTimer) clearTimeout(tooltipSweepTimer);
          tooltipSweepTimer = setTimeout(() => {
            tooltipSweepTimer = null;
            if (!disposed) {
              sweepOrphanedPortalTooltips(document);
            }
          }, 60);
        }

        function scheduleTitleSync() {
          if (disposed || titleSyncTimer) return;
          titleSyncTimer = setTimeout(() => {
            titleSyncTimer = null;
            if (!disposed) {
              syncPanelButtonTitles(document, prefs.mode !== "off" && prefs.navIconStrip);
              syncLedgerBadge(prefs.mode !== "off" && prefs.navIconStrip);
            }
          }, 120);
        }

        function scheduleCopyButtonsSync() {
          if (disposed || copySyncTimer) return;
          copySyncTimer = setTimeout(() => {
            copySyncTimer = null;
            if (!disposed) {
              syncBlockquoteCopyButtons(document, () => showToast("已复制整段内容"));
            }
          }, 150);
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

        const onKeyDown = (event) => {
          if (disposed || !event) return;
          if (event.key === "Escape") {
            sweepOrphanedPortalTooltips(document, { force: true });
            return;
          }
          if (!event.metaKey || !event.altKey || event.ctrlKey || event.shiftKey) return;
          const code = String(event.code || "");
          const key = String(event.key || "").toLowerCase();
          if (code === "KeyL" || key === "l") {
            event.preventDefault();
            const mode = nextMode(prefs.mode);
            updatePrefs({ mode }, `DSH 排版：${MODE_LABELS[mode]}`);
          } else if (code === "KeyZ" || key === "z") {
            event.preventDefault();
            const nextZen = !prefs.zenMode;
            updatePrefs(
              { zenMode: nextZen },
              nextZen ? "已进入禅意专注模式（⌥⌘Z 退出）" : "已退出禅意专注模式",
            );
          }
        };

        const onGlobalTooltipDismiss = () => {
          if (disposed) return;
          sweepOrphanedPortalTooltips(document, { force: true });
        };

        document.addEventListener("keydown", onKeyDown, true);
        document.addEventListener("pointerdown", onGlobalTooltipDismiss, true);
        document.addEventListener("wheel", onGlobalTooltipDismiss, { capture: true, passive: true });
        window.addEventListener("blur", onGlobalTooltipDismiss);

        let tooltipObserver = null;
        if (typeof MutationObserver === "function" && document.body) {
          tooltipObserver = new MutationObserver((mutations) => {
            for (const m of mutations) {
              if (!m?.addedNodes) continue;
              for (const node of m.addedNodes) {
                if (
                  node &&
                  node.nodeType === 1 &&
                  typeof node.getAttribute === "function" &&
                  node.getAttribute("role") === "tooltip" &&
                  node.getAttribute("data-portal") === "true"
                ) {
                  scheduleTooltipSweep();
                  return;
                }
              }
            }
          });
          tooltipObserver.observe(document.body, { childList: true });
        }

        let domObserver = null;
        if (typeof MutationObserver === "function" && document.body) {
          domObserver = new MutationObserver((mutations) => {
            const { needCopyButtons, needTitles } = classifyLayoutMutations(mutations);
            if (needTitles && prefs.mode !== "off" && prefs.navIconStrip) {
              scheduleTitleSync();
            }
            if (needCopyButtons) {
              scheduleCopyButtonsSync();
            }
          });
          domObserver.observe(document.body, { childList: true, subtree: true });
        }

        // 在「设置 → 通用」注册可视化色卡美学控制台 & 输入框统一工具箱菜单
        let disposeSettingsSlot = null;
        let disposeToolsSlot = null;
        try {
          const ReactMod = require("react");
          let ReactDOM = null;
          try { ReactDOM = require("react-dom"); } catch {}
          const h = ReactMod?.createElement;
          const useState = ReactMod?.useState;
          const useEffect = ReactMod?.useEffect;
          const useRef = ReactMod?.useRef;
          if (
            typeof h === "function" &&
            typeof useState === "function" &&
            typeof useEffect === "function" &&
            ctx?.slots &&
            typeof ctx.slots.inject === "function" &&
            typeof ctx.slots.register === "function"
          ) {
            function ComposerToolsMenu() {
              const [snap, setSnap] = useState(() => getSnapshot());
              const [open, setOpen] = useState(false);
              const [items, setItems] = useState(() => []);
              const [popoverPos, setPopoverPos] = useState({ left: 8, top: 8 });
              const wrapRef = typeof useRef === "function" ? useRef(null) : { current: null };
              const triggerRef = typeof useRef === "function" ? useRef(null) : { current: null };
              const popoverRef = typeof useRef === "function" ? useRef(null) : { current: null };

              useEffect(() => {
                const sub = (next) => setSnap(next);
                listeners.add(sub);
                setSnap(getSnapshot());
                return () => {
                  listeners.delete(sub);
                };
              }, []);

              useEffect(() => {
                if (!open) return;
                const collected = collectComposerToolItems(document);
                setItems((previous) => {
                  const signature = (list) => list.map((item) => `${item.id}:${item.label}:${item.group}`).join("|");
                  return signature(previous) === signature(collected) ? previous : collected;
                });
                const rect = triggerRef.current?.getBoundingClientRect?.();
                if (rect) setPopoverPos({ left: Math.max(8, Math.min(rect.right - 224, window.innerWidth - 256)), top: Math.max(8, rect.top - 8) });
                const floatingMenu = document.createElement("div");
                floatingMenu.className = "dcl-tools-popover";
                floatingMenu.setAttribute("role", "menu");
                floatingMenu.style.position = "fixed";
                floatingMenu.style.left = `${Math.max(8, Math.min((rect?.right || 232) - 224, window.innerWidth - 256))}px`;
                floatingMenu.style.top = `${Math.max(8, (rect?.top || 264) - 8)}px`;
                floatingMenu.style.transform = "translateY(-100%)";
                let lastGroup = null;
                for (const item of items) {
                  if (item.group !== lastGroup) {
                    lastGroup = item.group;
                    const heading = document.createElement("div");
                    heading.className = "dcl-tools-group";
                    heading.textContent = item.group || "快捷工具";
                    floatingMenu.appendChild(heading);
                  }
                  const button = document.createElement("button");
                  button.type = "button";
                  button.className = "dcl-tools-item";
                  button.textContent = item.label;
                  button.title = item.title || item.label;
                  button.addEventListener("click", () => {
                    setOpen(false);
                    try { item.trigger(); } catch {}
                  });
                  floatingMenu.appendChild(button);
                }
                if (!items.length) {
                  const empty = document.createElement("div");
                  empty.className = "dcl-tools-group";
                  empty.textContent = "当前暂无可收纳工具";
                  floatingMenu.appendChild(empty);
                }
                document.body.appendChild(floatingMenu);
                popoverRef.current = floatingMenu;
                const onDocClick = (e) => {
                  if (wrapRef.current?.contains?.(e.target) || popoverRef.current?.contains?.(e.target)) return;
                  setOpen(false);
                };
                const onKey = (e) => {
                  if (e?.key === "Escape") setOpen(false);
                };
                document.addEventListener("mousedown", onDocClick, true);
                document.addEventListener("keydown", onKey, true);
                return () => {
                  document.removeEventListener("mousedown", onDocClick, true);
                  document.removeEventListener("keydown", onKey, true);
                  floatingMenu.remove();
                  if (popoverRef.current === floatingMenu) popoverRef.current = null;
                };
              }, [open, items]);

              if (!usesMinimalChrome(snap.prefs)) return null;

              const grouped = [];
              let lastGroup = null;
              for (const item of items) {
                if (item.group !== lastGroup) {
                  lastGroup = item.group;
                  grouped.push(h("div", { key: `g-${item.group}`, className: "dcl-tools-group" }, item.group));
                }
                grouped.push(
                  h(
                    "button",
                    {
                      key: item.id,
                      type: "button",
                      className: "dcl-tools-item",
                      title: item.title,
                      onClick: () => {
                        setOpen(false);
                        try {
                          item.trigger();
                        } catch {}
                      },
                    },
                    h("span", null, item.label),
                    item.kbd ? h("span", { className: "dcl-tools-kbd" }, item.kbd) : null,
                  ),
                );
              }

              return h(
                "div",
                { className: "dcl-tools-wrap", ref: wrapRef },
                h(
                  "button",
                  {
                    type: "button",
                    className: "dcl-tools-trigger",
                    ref: triggerRef,
                    title: "快捷工具箱（截图 / 快捷指令 / 实时进度）",
                    "aria-label": "快捷工具箱",
                    "aria-expanded": open ? "true" : "false",
                    onClick: () => setOpen((v) => !v),
                  },
                  h(
                    "svg",
                    {
                      width: 16,
                      height: 16,
                      viewBox: "0 0 16 16",
                      fill: "none",
                      stroke: "currentColor",
                      strokeWidth: 1.5,
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                      "aria-hidden": "true",
                    },
                    h("rect", { x: 2.2, y: 2.2, width: 4.6, height: 4.6, rx: 1.2 }),
                    h("rect", { x: 9.2, y: 2.2, width: 4.6, height: 4.6, rx: 1.2 }),
                    h("rect", { x: 2.2, y: 9.2, width: 4.6, height: 4.6, rx: 1.2 }),
                    h("rect", { x: 9.2, y: 9.2, width: 4.6, height: 4.6, rx: 1.2 }),
                  ),
                ),
                null,
              );
            }

            disposeToolsSlot = ctx.slots.inject("conversation.input.right", () =>
              ctx.slots.register(
                {
                  name: "conversation.input.right",
                  id: "dsh-compact-tools-menu",
                  order: 35,
                },
                ComposerToolsMenu,
              ),
            );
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

              const featureToggles = [
                {
                  key: "navIconStrip",
                  label: "导航改图标条",
                  disabled: isOff,
                },
                {
                  key: "widenMain",
                  label: "拓宽主对话区",
                  disabled: isOff,
                },
                {
                  key: "sidebarTree",
                  label: "左栏树形分层",
                  disabled: false,
                },
                {
                  key: "editorialRead",
                  label: "杂志级排版",
                  disabled: false,
                },
                {
                  key: "floatingComposer",
                  label: "浮空毛玻璃输入框",
                  disabled: false,
                },
                {
                  key: "zenMode",
                  label: "禅意专注模式",
                  disabled: false,
                },
                {
                  key: "minimalChrome",
                  label: "极简降噪收纳",
                  disabled: false,
                },
              ];

              return h(
                "div",
                { className: "dcl-panel" },
                h(
                  "div",
                  { className: "dcl-head" },
                  h(
                    "div",
                    { className: "dcl-meta" },
                    h("div", { className: "dcl-title", title: snap.summary }, "主题与排版"),
                    h(
                      "div",
                      { className: "dcl-desc" },
                      "⌥⌘L 切换密度　⌥⌘Z 切换专注",
                    ),
                  ),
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
                          "aria-pressed": snap.prefs.mode === m.id,
                          "data-active": snap.prefs.mode === m.id ? "1" : "0",
                          onClick: () => updatePrefs({ mode: m.id }),
                        },
                        m.label,
                      ),
                    ),
                  ),
                ),
                h(
                  "div",
                  { className: "dcl-skin-grid", role: "group", "aria-label": "主题皮肤" },
                  ...SKIN_CATALOG.map((skin) =>
                    h(
                      "button",
                      {
                        key: skin.id,
                        type: "button",
                        className: "dcl-skin-card",
                        "aria-pressed": snap.prefs.themeSkin === skin.id,
                        "data-active": snap.prefs.themeSkin === skin.id ? "1" : "0",
                        onClick: () =>
                          updatePrefs({ themeSkin: skin.id }, `已切换皮肤：${skin.label}`),
                      },
                      h(
                        "span",
                        { className: "dcl-swatches", "aria-hidden": "true" },
                        ...skin.swatches.map((hex, i) =>
                          h("span", {
                            key: `${skin.id}-${i}`,
                            className: "dcl-swatch",
                            style: { backgroundColor: hex },
                          }),
                        ),
                      ),
                      h("span", { className: "dcl-skin-name" }, skin.label),
                      h("span", { className: "dcl-skin-sub" }, skin.desc),
                    ),
                  ),
                ),
                h(
                  "div",
                  { className: "dcl-toggles" },
                  ...featureToggles.map((item) =>
                    h(
                      "button",
                      {
                        key: item.key,
                        type: "button",
                        className: "dcl-chip",
                        disabled: item.disabled,
                        "data-on": snap.prefs[item.key] ? "1" : "0",
                        onClick: () =>
                          updatePrefs({ [item.key]: !snap.prefs[item.key] }),
                      },
                      snap.prefs[item.key] ? `✓ ${item.label}` : item.label,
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
          if (copySyncTimer) clearTimeout(copySyncTimer);
          if (tooltipSweepTimer) clearTimeout(tooltipSweepTimer);
          wisteriaClock.stop();
          domObserver?.disconnect?.();
          syncLedgerBadge(false);
          tooltipObserver?.disconnect?.();
          document.removeEventListener("keydown", onKeyDown, true);
          document.removeEventListener("pointerdown", onGlobalTooltipDismiss, true);
          document.removeEventListener("wheel", onGlobalTooltipDismiss, true);
          window.removeEventListener("blur", onGlobalTooltipDismiss);
          try {
            if (typeof disposeSettingsSlot === "function") disposeSettingsSlot();
            else disposeSettingsSlot?.dispose?.();
          } catch {}
          try {
            if (typeof disposeToolsSlot === "function") disposeToolsSlot();
            else disposeToolsSlot?.dispose?.();
          } catch {}
          syncPanelButtonTitles(document, false);
          cleanupBlockquoteCopyButtons(document);
          cleanupOrphanedTooltipMarks(document);
          for (const attr of [
            BODY_MODE_ATTR,
            BODY_NAV_ATTR,
            BODY_WIDE_ATTR,
            BODY_SKIN_ATTR,
            BODY_DAYPART_ATTR,
            BODY_TREE_ATTR,
            BODY_EDITORIAL_ATTR,
            BODY_COMPOSER_ATTR,
            BODY_ZEN_ATTR,
            BODY_MINIMAL_ATTR,
          ]) {
            document.body?.removeAttribute(attr);
          }
          document.getElementById(LAYOUT_STYLE_ID)?.remove();
          document.getElementById(SKIN_STYLE_ID)?.remove();
          document.getElementById(UI_STYLE_ID)?.remove();
          document.getElementById(TOAST_ID)?.remove();
          document.getElementById(ZEN_PILL_ID)?.remove();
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
    exports.SKIN_CATALOG = SKIN_CATALOG;
    exports.VALID_DAYPARTS = VALID_DAYPARTS;
    exports.wisteriaDaypart = wisteriaDaypart;
    exports.msUntilNextDaypart = msUntilNextDaypart;
    exports.createWisteriaClockScheduler = createWisteriaClockScheduler;
    exports.normalizePrefs = normalizePrefs;
    exports.nextMode = nextMode;
    exports.describeStatus = describeStatus;
    exports.buildLayoutCss = buildLayoutCss;
    exports.buildThemeSkinsCss = buildThemeSkinsCss;
    exports.syncBodyAttributes = syncBodyAttributes;
    exports.syncPanelButtonTitles = syncPanelButtonTitles;
    exports.extractBlockquoteCopyText = extractBlockquoteCopyText;
    exports.syncBlockquoteCopyButtons = syncBlockquoteCopyButtons;
    exports.cleanupBlockquoteCopyButtons = cleanupBlockquoteCopyButtons;
    exports.classifyLayoutMutations = classifyLayoutMutations;
    exports.collectComposerToolItems = collectComposerToolItems;
    exports.isOrphanedPortalTooltipRect = isOrphanedPortalTooltipRect;
    exports.sweepOrphanedPortalTooltips = sweepOrphanedPortalTooltips;
    return module.exports;
  },
});
