import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

import {
  name as serverName,
  VALID_SKINS,
  normalizeCompactLayoutConfig,
} from "./index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadClientExports(globals = {}) {
  const source = fs.readFileSync(path.join(__dirname, "client.js"), "utf8");
  let loaded = null;
  const sandbox = {
    window: {
      addEventListener() {},
      removeEventListener() {},
      __ModuleLoader__: {
        load(spec) {
          loaded = spec;
        },
      },
      localStorage: {
        _store: new Map(),
        getItem(k) {
          return this._store.has(k) ? this._store.get(k) : null;
        },
        setItem(k, v) {
          this._store.set(k, String(v));
        },
      },
    },
    document: {},
    console,
    setTimeout,
    clearTimeout,
    ...globals,
  };
  vm.runInNewContext(source, sandbox, { filename: "client.js" });
  assert.ok(loaded && typeof loaded.factory === "function", "client.js 必须通过 __ModuleLoader__.load 注册");
  return loaded.factory(() => ({}));
}

test("服务端配置标准化：支持全部 v0.2 美学参数与非法值回落", () => {
  assert.equal(serverName, "dsh-compact-layout-bslab");
  assert.equal(VALID_SKINS.length, 8);
  assert.equal(normalizeCompactLayoutConfig({ themeSkin: "wisteria" }).themeSkin, "wisteria");
  assert.deepEqual(normalizeCompactLayoutConfig({}), {
    enabled: true,
    mode: "compact",
    navIconStrip: true,
    widenMain: true,
    themeSkin: "glass-white",
    sidebarTree: true,
    editorialRead: true,
    floatingComposer: true,
    zenMode: false,
  });
  const custom = normalizeCompactLayoutConfig({
    enabled: true,
    mode: "ultra",
    themeSkin: "warm-paper",
    sidebarTree: false,
    editorialRead: true,
    floatingComposer: false,
    zenMode: true,
  });
  assert.equal(custom.mode, "ultra");
  assert.equal(custom.themeSkin, "warm-paper");
  assert.equal(custom.sidebarTree, false);
  assert.equal(custom.zenMode, true);
  assert.equal(normalizeCompactLayoutConfig({ themeSkin: "invalid-skin" }).themeSkin, "glass-white");
});

test("客户端偏好标准化、色卡清单与三档密度循环", () => {
  const mod = loadClientExports();
  assert.equal(mod.name, "dsh-compact-layout-bslab");
  assert.equal(mod.SKIN_CATALOG.length, 8);
  for (const skin of mod.SKIN_CATALOG) {
    assert.equal(skin.swatches.length, 3, `${skin.id} 必须提供 3 枚预览色块`);
  }
  assert.deepEqual(
    { ...mod.normalizePrefs({ mode: "bad", themeSkin: "bad", zenMode: "nope" }) },
    {
      mode: "compact",
      navIconStrip: false,
      widenMain: true,
      themeSkin: "glass-white",
      sidebarTree: true,
      editorialRead: true,
      floatingComposer: true,
      zenMode: false,
      minimalChrome: false,
    },
  );
  assert.equal(mod.nextMode("compact"), "ultra");
  assert.equal(mod.nextMode("ultra"), "off");
  assert.equal(mod.nextMode("off"), "compact");
  const status = mod.describeStatus({
    mode: "compact",
    navIconStrip: true,
    widenMain: true,
    themeSkin: "warm-paper",
    sidebarTree: true,
    editorialRead: true,
    floatingComposer: true,
    zenMode: false,
  });
  assert.match(status, /舒适紧凑/);
  assert.match(status, /暖纸书房/);
  assert.match(status, /杂志排版/);
});

test("布局与美学 CSS 覆盖五轮全部特性，保护折叠态且绝不使用 zoom", () => {
  const mod = loadClientExports();
  const css = mod.buildLayoutCss();
  assert.ok(!/\bzoom\s*:/i.test(css), "严禁使用 CSS zoom");
  assert.match(css, /:not\(\[class\*="_collapsed"\]\)/, "必须保护侧边栏折叠态");
  assert.match(css, /\[class\*="_sessionRow"\]\[class\*="_selected"\]::before/, "应包含第1轮左侧柔光竖条");
  assert.match(css, /tabular-nums/, "应包含第2轮等宽数字对齐");
  assert.match(css, /tbody tr:nth-child\(even\)/, "应包含第2轮表格斑马纹");
  assert.match(css, /\[class\*="_userRow"\]/, "应包含第2轮用户气泡锚点");
  assert.match(css, /\[data-composer-card\]:focus-within/, "应包含第4轮浮空输入框聚焦光晕");
  assert.match(css, /data-dsh-compact-zen="1"/, "应包含第4轮禅意专注模式");
  assert.match(css, /data-dsh-compact-minimal="1"/, "应包含第6轮极简降噪收纳模式");
  assert.match(css, /\.dcl-tools-popover/, "应包含统一输入框工具箱样式");
  assert.match(css, /--dsh-chat-user-width/, "应尊重原生宽度拖拽手柄");
});

test("极简降噪收纳：统一采集截图与快捷指令按钮并转发点击", () => {
  const mod = loadClientExports();
  const clicked = [];
  const makeBtn = (id, label, cls = "dfr-pill", title = label) => ({
    className: cls,
    textContent: label,
    getAttribute: (k) => (k === "title" ? title : null),
    click: () => clicked.push(id),
  });
  const ssBtn = makeBtn("ss-cap", "", "dsh-ss-btn", "微信式一键截图（Option + A）");
  const ssCaret = makeBtn("ss-opt", "", "dsh-ss-caret", "截图选项");
  const dockCompact = makeBtn("dock-compact", "压缩上下文");
  const dockRadar = makeBtn("dock-radar", "实时进度");
  const dockToggle = makeBtn("dock-toggle", "▾", "dfr-pill dfr-pill--toggle");

  const fakeDoc = {
    querySelector: (sel) => {
      if (sel === ".dsh-ss-wrap .dsh-ss-btn") return ssBtn;
      if (sel === ".dsh-ss-wrap .dsh-ss-caret") return ssCaret;
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === ".dfr-dock .dfr-dock-group > button") {
        return [dockCompact, dockRadar, dockToggle];
      }
      return [];
    },
  };

  const items = mod.collectComposerToolItems(fakeDoc);
  assert.deepEqual(
    [...items.map((x) => x.label)],
    ["一键框选截图", "截图历史与选项", "压缩上下文", "实时进度"],
  );
  items[0].trigger();
  items[2].trigger();
  assert.deepEqual(clicked, ["ss-cap", "dock-compact"]);
});

test("6 套高定主题皮肤全部内置浅色/深色双态护栏，绝不反色穿帮", () => {
  const mod = loadClientExports();
  const skinCss = mod.buildThemeSkinsCss();
  assert.ok(!/\bzoom\s*:/i.test(skinCss), "皮肤 CSS 严禁使用 zoom");
  for (const skinId of ["glass-white", "warm-paper", "graphite-night", "pine-mist", "tide", "sky", "wisteria"]) {
    assert.match(
      skinCss,
      new RegExp(`body:not\\(\\[data-ds-dark-theme\\]\\)\\[data-dsh-compact-skin="${skinId}"\\]`),
      `${skinId} 必须定义浅色态护栏`,
    );
    assert.match(
      skinCss,
      new RegExp(`body\\[data-ds-dark-theme\\]\\[data-dsh-compact-skin="${skinId}"\\]`),
      `${skinId} 必须定义深色态护栏`,
    );
  }
});

test("DOM 属性同步、皮肤切换、禅意开关与全量清理", () => {
  const mod = loadClientExports();
  const attrs = new Map();
  const btnAttrs = new Map([["aria-label", "插件市场"]]);
  const fakeBtn = {
    getAttribute: (k) => (btnAttrs.has(k) ? btnAttrs.get(k) : null),
    setAttribute: (k, v) => btnAttrs.set(k, String(v)),
    removeAttribute: (k) => btnAttrs.delete(k),
  };
  const fakeDoc = {
    body: {
      setAttribute: (k, v) => attrs.set(k, String(v)),
      removeAttribute: (k) => attrs.delete(k),
    },
    querySelectorAll: () => [fakeBtn],
  };

  mod.syncBodyAttributes(fakeDoc, {
    mode: "compact",
    navIconStrip: true,
    widenMain: true,
    themeSkin: "pine-mist",
    sidebarTree: true,
    editorialRead: true,
    floatingComposer: true,
    zenMode: true,
  });
  assert.equal(attrs.get("data-dsh-compact-mode"), "compact");
  assert.equal(attrs.get("data-dsh-compact-skin"), "pine-mist");
  assert.equal(attrs.get("data-dsh-compact-tree"), "1");
  assert.equal(attrs.get("data-dsh-compact-editorial"), "1");
  assert.equal(attrs.get("data-dsh-compact-composer"), "1");
  assert.equal(attrs.get("data-dsh-compact-zen"), "1");

  mod.syncPanelButtonTitles(fakeDoc, true);
  assert.equal(btnAttrs.get("title"), "插件市场");

  mod.syncPanelButtonTitles(fakeDoc, false);
  assert.equal(btnAttrs.has("title"), false);

  mod.syncBodyAttributes(fakeDoc, {
    mode: "off",
    navIconStrip: false,
    widenMain: false,
    themeSkin: "native",
    sidebarTree: false,
    editorialRead: false,
    floatingComposer: false,
    zenMode: false,
  });
  assert.equal(attrs.size, 0, "全关后 body 不应残留任何属性");
});

function mountLedgerStrip(t, prefs = {}) {
  // 从桌面实测的 255px 图标条取值，账本在第二位，末个按钮为“更多”。
  const nav = { right: 270 };
  const last = { right: 212, top: 125, width: 30, height: 28 };
  const origin = { right: 80, top: 125, width: 44.5, height: 19 };
  const box = (rect) => ({ getBoundingClientRect: () => rect });
  const strip = {
    ...box(nav),
    querySelectorAll: (sel) => sel.includes("_panelRow") ? [box(origin), box(last)] : [],
  };
  const styles = new Map();
  const badge = {
    isConnected: true,
    closest: (sel) => sel.includes("_panelList") ? strip : sel.includes("_panelTrailing") ? box(origin) : null,
    style: { setProperty: (k, v) => styles.set(k, v), removeProperty: (k) => styles.delete(k) },
  };
  const observed = new Set();
  let resize, mutations, pending, dispose;
  const mod = loadClientExports({
    document: {
      body: { setAttribute() {}, removeAttribute() {} },
      addEventListener() {}, removeEventListener() {},
      getElementById: () => ({ remove() {} }),
      querySelectorAll: () => [],
      querySelector: (sel) => sel.includes(".tl-badge-side") && badge.isConnected ? badge : null,
    },
    ResizeObserver: class {
      constructor(fn) { resize = fn; }
      observe(node) { observed.add(node); }
      disconnect() { observed.clear(); }
    },
    MutationObserver: class {
      constructor(fn) { this.fn = fn; }
      observe(_, options) { if (options.subtree) mutations = this.fn; }
      disconnect() {}
    },
    setTimeout(fn) { pending = fn; return 1; },
    clearTimeout() { pending = null; },
  });
  mod.apply({ effect(install) { dispose = install(); } }, { mode: "compact", navIconStrip: true, ...prefs });
  t.after(dispose);
  function toggleStrip(connected) {
    badge.isConnected = connected;
    const node = { nodeType: 1, tagName: "NAV", matches: (sel) => sel.includes("nav") };
    mutations([connected ? { addedNodes: [node] } : { removedNodes: [node] }]);
    const callback = pending;
    pending = null;
    callback();
  }
  return { nav, last, origin, styles, observed, resize, toggleStrip, dispose, badge, strip, css: mod.buildLayoutCss() };
}

test("总账用量在末个按钮右侧居中，数字变长或侧栏收窄时不与图标重叠", (t) => {
  const { nav, last, origin, styles, resize, css } = mountLedgerStrip(t);
  const rule = css.match(/\.tl-badge-side\s*\{([^{}]*)\}/)?.[1] ?? "";
  assert.match(rule, /white-space:\s*nowrap/);
  assert.match(rule, /translate:\s*var\(--dcl-usage-offset/);
  assert.match(rule, /visibility:\s*var\(--dcl-usage-visible,\s*hidden\)/);
  const offset = () => styles.get("--dcl-usage-offset");
  assert.equal(styles.get("--dcl-usage-visible"), "visible");
  assert.equal(offset(), "187px 4.5px");
  origin.width = 51.3;
  resize();
  assert.equal(offset(), "187px 4.5px", "长数字仍保持右对齐");
  nav.right = 260;
  resize();
  assert.equal(styles.size, 0, "余宽不足时收起读数");
  origin.width = 44;
  resize();
  assert.equal(offset(), "177px 4.5px", "留足间距时恢复读数");
  origin.top -= 54;
  last.top -= 54;
  resize();
  assert.equal(offset(), "177px 4.5px", "工具栏整体滚动不改变用量与按钮的相对位置");
  last.top += 31;
  last.right = 47;
  resize();
  resize();
  assert.equal(offset(), "177px 35.5px", "跟随末行按钮，多次测量不累加位移");
});

test("总账随图标条重新挂载，卸载后不残留定位和尺寸监听", (t) => {
  const { observed, badge, strip, styles, toggleStrip, dispose } = mountLedgerStrip(t, { mode: "ultra" });
  assert.deepEqual(observed, new Set([strip, badge]));
  toggleStrip(false);
  assert.equal(observed.size, 0);
  assert.equal(styles.size, 0);
  toggleStrip(true);
  assert.deepEqual(observed, new Set([strip, badge]));
  assert.equal(styles.get("--dcl-usage-visible"), "visible");
  dispose();
  assert.equal(observed.size, 0);
  assert.equal(styles.size, 0);
});

test("停用紧凑布局或改回文字导航时不接管总账位置", (t) => {
  for (const prefs of [{ mode: "off" }, { navIconStrip: false }]) {
    const { observed, styles } = mountLedgerStrip(t, prefs);
    assert.equal(observed.size, 0);
    assert.equal(styles.size, 0);
  }
});

test("引用块右上角一键复制：去重注入、跳过嵌套、纯净提取与卸载清理", () => {
  const mod = loadClientExports();

  function makeBq(text, nested = false) {
    const attrs = new Map();
    const children = [];
    const node = {
      textContent: text,
      parentElement: nested ? { closest: (sel) => (sel === "blockquote" ? {} : null) } : null,
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      setAttribute: (k, v) => attrs.set(k, String(v)),
      removeAttribute: (k) => attrs.delete(k),
      querySelector: (sel) =>
        sel === ":scope > .dcl-bq-copy-btn"
          ? children.find((c) => c.className === "dcl-bq-copy-btn") || null
          : null,
      appendChild: (c) => {
        children.push(c);
        c.remove = () => {
          const i = children.indexOf(c);
          if (i >= 0) children.splice(i, 1);
        };
      },
      cloneNode: () => ({
        textContent: text,
        querySelectorAll: () => [],
      }),
      _children: children,
      _attrs: attrs,
    };
    return node;
  }

  const topBq = makeBq("  第一行\r\n\r\n\r\n第二行  ", false);
  const nestedBq = makeBq("嵌套引用", true);
  const createdBtns = [];
  const fakeDoc = {
    querySelectorAll: (sel) => {
      if (sel === '[class*="_body"] blockquote') return [topBq, nestedBq];
      if (sel === ".dcl-bq-copy-btn") return [...createdBtns];
      if (sel === 'blockquote[data-dcl-copy-host="1"]') {
        return topBq.getAttribute("data-dcl-copy-host") === "1" ? [topBq] : [];
      }
      return [];
    },
    createElement: (tag) => {
      const btnAttrs = new Map();
      const btn = {
        tagName: tag.toUpperCase(),
        className: "",
        innerHTML: "",
        setAttribute: (k, v) => btnAttrs.set(k, String(v)),
        getAttribute: (k) => btnAttrs.get(k) || null,
        removeAttribute: (k) => btnAttrs.delete(k),
        addEventListener: () => {},
        remove: () => {},
      };
      createdBtns.push(btn);
      return btn;
    },
  };

  assert.equal(mod.syncBlockquoteCopyButtons(fakeDoc), 1, "应仅给顶层引用块注入 1 个复制按钮");
  assert.equal(topBq.getAttribute("data-dcl-copy-host"), "1");
  assert.equal(topBq._children.length, 1);
  assert.equal(topBq._children[0].getAttribute("data-dcl-copy-btn"), "1", "注入按钮应标记 data-dcl-copy-btn 防止自激循环");
  assert.equal(nestedBq._children.length, 0, "嵌套引用块不应重复注入按钮");
  assert.equal(mod.syncBlockquoteCopyButtons(fakeDoc), 0, "二次同步不应重复注入");
  assert.equal(mod.extractBlockquoteCopyText(topBq), "第一行\n\n第二行");

  mod.cleanupBlockquoteCopyButtons(fakeDoc);
  assert.equal(topBq.getAttribute("data-dcl-copy-host"), null, "卸载清理后不应残留属性");
  assert.equal(topBq._children.length, 0, "卸载清理后不应残留复制按钮");
});

test("classifyLayoutMutations 在流式吐字与自有按钮变更下零触发全页扫描，精准命中引用块与侧栏", () => {
  const mod = loadClientExports();
  const makeEl = ({ tag = "DIV", cls = "", attrs = {}, hasBqDesc = false, inBq = false, isNav = false, hasNavDesc = false, inNav = false } = {}) => ({
    nodeType: 1,
    tagName: tag.toUpperCase(),
    className: cls,
    getAttribute: (k) => (Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null),
    matches: (sel) => isNav && sel.includes("_panelRow"),
    querySelector: (sel) => {
      if (sel === "blockquote" && hasBqDesc) return {};
      if (sel.includes("_panelRow") && hasNavDesc) return {};
      return null;
    },
    closest: (sel) => {
      if (sel === "blockquote" && inBq) return {};
      if (sel.includes("dcl-bq-copy-btn") && (attrs["data-dcl-copy-btn"] === "1" || cls.includes("dcl-bq-copy-btn"))) return {};
      if (sel.includes("_panelRow") && inNav) return {};
      return null;
    },
  });

  // 1) 高频普通流式吐字（文本节点、span、p）应零触发
  const streamingMutations = [
    { target: makeEl({ tag: "P" }), addedNodes: [{ nodeType: 3, textContent: "hello " }], removedNodes: [] },
    { target: makeEl({ tag: "DIV" }), addedNodes: [makeEl({ tag: "SPAN" })], removedNodes: [] },
    { target: makeEl({ tag: "DIV" }), addedNodes: [makeEl({ tag: "P" })], removedNodes: [] },
  ];
  assert.deepEqual(
    { ...mod.classifyLayoutMutations(streamingMutations) },
    { needCopyButtons: false, needTitles: false },
  );

  // 2) 插件自身注入或移除复制按钮节点应完全忽略，即使 target 是 blockquote
  const ownBtnMutations = [
    {
      target: makeEl({ tag: "BLOCKQUOTE" }),
      addedNodes: [makeEl({ tag: "BUTTON", cls: "dcl-bq-copy-btn", attrs: { "data-dcl-copy-btn": "1" } })],
      removedNodes: [],
    },
    {
      target: makeEl({ tag: "BLOCKQUOTE" }),
      addedNodes: [],
      removedNodes: [makeEl({ tag: "BUTTON", cls: "dcl-bq-copy-btn" })],
    },
  ];
  assert.deepEqual(
    { ...mod.classifyLayoutMutations(ownBtnMutations) },
    { needCopyButtons: false, needTitles: false },
  );

  // 3) 真新增 blockquote 或包含 blockquote 子节点的容器，应触发 copy button 同步
  assert.deepEqual(
    { ...mod.classifyLayoutMutations([{ target: makeEl(), addedNodes: [makeEl({ tag: "BLOCKQUOTE" })], removedNodes: [] }]) },
    { needCopyButtons: true, needTitles: false },
  );
  assert.deepEqual(
    { ...mod.classifyLayoutMutations([{ target: makeEl(), addedNodes: [makeEl({ tag: "DIV", hasBqDesc: true })], removedNodes: [] }]) },
    { needCopyButtons: true, needTitles: false },
  );
  // 4) blockquote 内新增普通内容节点（非自有按钮），也应触发
  assert.deepEqual(
    { ...mod.classifyLayoutMutations([{ target: makeEl({ tag: "DIV", inBq: true }), addedNodes: [makeEl({ tag: "P" })], removedNodes: [] }]) },
    { needCopyButtons: true, needTitles: false },
  );

  // 5) 侧栏/导航变动仅触发标题同步，不误扫全页 blockquote
  assert.deepEqual(
    { ...mod.classifyLayoutMutations([{ target: makeEl(), addedNodes: [makeEl({ tag: "BUTTON", isNav: true })], removedNodes: [] }]) },
    { needCopyButtons: false, needTitles: true },
  );
  assert.deepEqual(
    { ...mod.classifyLayoutMutations([{ target: makeEl(), addedNodes: [makeEl({ tag: "DIV", hasNavDesc: true })], removedNodes: [] }]) },
    { needCopyButtons: false, needTitles: true },
  );
});

test("潮汐皮肤：深浅两态覆盖同一组变量，服务端与客户端清单一致", () => {
  const mod = loadClientExports();
  const clientIds = [...(mod.VALID_SKINS ?? mod.SKIN_CATALOG.map((s) => s.id))];
  assert.deepEqual(clientIds, [...VALID_SKINS]);
  assert.ok(clientIds.includes("wisteria"), "客户端皮肤清单应新增 wisteria");
  const css = mod.buildThemeSkinsCss();
  const names = (scheme) => {
    const start = css.indexOf(`html body${scheme}[data-dsh-compact-skin="tide"] {`);
    assert.ok(start >= 0);
    return [...css.slice(start, css.indexOf("}", start)).matchAll(/(--[\w-]+):/g)].map((m) => m[1]);
  };
  const light = names(":not([data-ds-dark-theme])");
  assert.deepEqual(light, names("[data-ds-dark-theme]"));
  assert.ok(light.includes("--shiki-token-keyword") && light.includes("--dsw-alias-file-diff-added-bg"));
});

test("潮汐皮肤接管插件遗留变量名，图标条尾部状态位不占宽", () => {
  const mod = loadClientExports();
  const skin = mod.buildThemeSkinsCss();
  for (const name of ["text-primary", "text-secondary", "bg-surface", "bg-elevated", "bg-hover"]) {
    assert.match(skin, new RegExp(`--dsw-alias-${name}: var\\(--dsw-alias-`));
  }
  const existing = skin.slice(0, skin.indexOf("7. 紫藤与白桃"));
  assert.equal((existing.match(/--dsw-alias-label-deep-diving:/g) || []).length, 4);
  assert.match(skin.slice(existing.length), /--dsw-alias-label-deep-diving:/);
  const layout = fs.readFileSync(new URL("./client.js", import.meta.url), "utf8");
  assert.match(layout, /_panelTrailing"\] \{\s+position: absolute;/);
});

test("晴空皮肤：浮板避开抽屉与全屏右栏，选中时自动收纳输入框工具", () => {
  const css = loadClientExports().buildThemeSkinsCss();
  const skyStart = css.indexOf("6. 晴空");
  const wisteriaStart = css.indexOf("7. 紫藤与白桃");
  const sky = css.slice(skyStart, wisteriaStart > skyStart ? wisteriaStart : css.length);
  assert.match(sky, /:not\(\[data-sidebar-drawer\]\) \[class\*="_centerCol"\]/);
  assert.match(sky, /:not\(\[data-rightbar-fullscreen\]\) \[data-rightbar-col\]/);
  assert.match(sky, /\[data-message-bubble\]/);
  assert.match(fs.readFileSync(new URL("./client.js", import.meta.url), "utf8"), /prefs\.minimalChrome \|\| prefs\.themeSkin === "sky"/);
});

test("紫藤与白桃皮肤：共享变量、四时段区分、日间定稿色值与新会话按钮克制", () => {
  const mod = loadClientExports();
  const entry = mod.SKIN_CATALOG.find((s) => s.id === "wisteria");
  assert.ok(entry, "SKIN_CATALOG 必须包含 wisteria");
  assert.equal(entry.label, "紫藤与白桃");

  const css = mod.buildThemeSkinsCss();
  const wisteria = css.slice(css.indexOf("7. 紫藤与白桃"));
  assert.ok(!/\bzoom\s*:/i.test(wisteria), "严禁使用 CSS zoom");
  assert.ok(!/\bfilter\s*:\s*[^;]*hue-rotate/i.test(wisteria.replace(/--dsh-w-watermark-filter:[^;]+;/g, "")), "禁止给整窗或正文图片施加全局滤镜");
  for (const dp of ["dawn", "day", "dusk", "night"]) {
    assert.match(wisteria, new RegExp(`body:not\\(\\[data-ds-dark-theme\\]\\)\\[data-dsh-compact-skin="wisteria"\\]\\[data-dsh-daypart="${dp}"\\]`));
    assert.match(wisteria, new RegExp(`body\\[data-ds-dark-theme\\]\\[data-dsh-compact-skin="wisteria"\\]\\[data-dsh-daypart="${dp}"\\]`));
  }
  assert.match(wisteria, /--dsh-w-bg:\s*#fdfafe/i);
  assert.match(wisteria, /--dsh-w-text:\s*#30304c/i);
  assert.match(wisteria, /--dsh-w-sub:\s*#515771/i);
  assert.match(wisteria, /--dsh-w-accent:\s*#6957bc/i);
  assert.match(wisteria, /--dsh-w-btn-bg:\s*#dad5ff/i);
  assert.match(wisteria, /button\[class\*="_newSession"\]/);
  assert.match(wisteria, /--dsh-w-new-bg/);
  assert.match(wisteria, /--dsh-w-new-border/);
  assert.match(wisteria, /--dsh-w-code-bg/);
  assert.match(wisteria, /::-webkit-scrollbar-thumb/);

  // 确认四个时段浅色底色与强调色有真实区分
  const blockProp = (dp, prop) => {
    const marker = `body:not([data-ds-dark-theme])[data-dsh-compact-skin="wisteria"][data-dsh-daypart="${dp}"]`;
    const start = wisteria.indexOf(marker);
    assert.ok(start >= 0, `缺少 ${dp} 浅色块`);
    const body = wisteria.slice(start, wisteria.indexOf("}", start));
    const match = body.match(new RegExp(`${prop}:\\s*([^;]+);`));
    assert.ok(match, `${dp} 缺少 ${prop}`);
    return match[1].trim();
  };
  assert.equal(new Set(["dawn", "day", "dusk", "night"].map((dp) => blockProp(dp, "--dsh-w-bg"))).size, 4);
  assert.equal(new Set(["dawn", "day", "dusk", "night"].map((dp) => blockProp(dp, "--dsh-w-accent"))).size, 4);
});

test("wisteriaDaypart 纯函数边界、跨午夜与默认回退", () => {
  const mod = loadClientExports();
  const at = (h, m = 0, s = 0) => new Date(2026, 5, 15, h, m, s);
  assert.equal(mod.wisteriaDaypart(at(4, 59, 59)), "night");
  assert.equal(mod.wisteriaDaypart(at(5, 0, 0)), "dawn");
  assert.equal(mod.wisteriaDaypart(at(8, 59, 59)), "dawn");
  assert.equal(mod.wisteriaDaypart(at(9, 0, 0)), "day");
  assert.equal(mod.wisteriaDaypart(at(16, 59, 59)), "day");
  assert.equal(mod.wisteriaDaypart(at(17, 0, 0)), "dusk");
  assert.equal(mod.wisteriaDaypart(at(20, 59, 59)), "dusk");
  assert.equal(mod.wisteriaDaypart(at(21, 0, 0)), "night");
  assert.equal(mod.wisteriaDaypart(at(23, 59, 59)), "night");
  assert.equal(mod.wisteriaDaypart(at(0, 0, 0)), "night");
  assert.equal(mod.wisteriaDaypart(at(3, 30, 0)), "night");

  assert.equal(mod.msUntilNextDaypart(at(4, 59, 0)), 60 * 1000);
  assert.equal(mod.msUntilNextDaypart(at(23, 30, 0)), 5.5 * 3600 * 1000);
  assert.equal(mod.msUntilNextDaypart(at(9, 0, 0)), 8 * 3600 * 1000);
  assert.equal(mod.normalizePrefs({}).themeSkin, "glass-white");
});

test("createWisteriaClockScheduler：边界触发、唤醒重算、换肤回切与清理", () => {
  const mod = loadClientExports();
  let currentMs = new Date(2026, 5, 15, 8, 59, 0).getTime();
  let nextTimerId = 1;
  const timers = new Map();
  const listeners = new Map();
  const seen = [];

  const scheduler = mod.createWisteriaClockScheduler({
    now: () => new Date(currentMs),
    setTimeout: (fn, ms) => {
      const id = nextTimerId++;
      timers.set(id, { fn, ms });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    addListener: (name, fn) => listeners.set(name, fn),
    removeListener: (name, fn) => {
      if (listeners.get(name) === fn) listeners.delete(name);
    },
    onDaypart: (dp) => seen.push(dp),
  });

  assert.equal(scheduler.start(), "dawn");
  assert.deepEqual(seen, ["dawn"]);
  assert.equal(timers.size, 1, "只应挂一个边界定时器，绝不每秒轮询");
  const [firstId, firstTimer] = [...timers.entries()][0];
  assert.equal(firstTimer.ms, 60 * 1000);
  assert.ok(listeners.has("focus") && listeners.has("pageshow") && listeners.has("visibilitychange"));

  // 推进到 09:00 边界
  currentMs = new Date(2026, 5, 15, 9, 0, 0).getTime();
  timers.delete(firstId);
  firstTimer.fn();
  assert.deepEqual(seen, ["dawn", "day"]);
  assert.equal(timers.size, 1);

  // 睡眠唤醒跨午夜到次日 02:00
  currentMs = new Date(2026, 5, 16, 2, 0, 0).getTime();
  listeners.get("focus")();
  assert.deepEqual(seen, ["dawn", "day", "night"]);

  // 停用清理定时器与监听器
  scheduler.stop();
  assert.equal(timers.size, 0);
  assert.equal(listeners.size, 0);

  // 重新启动（模拟从其他皮肤切回 wisteria）
  currentMs = new Date(2026, 5, 16, 18, 0, 0).getTime();
  assert.equal(scheduler.start(), "dusk");
  assert.deepEqual(seen, ["dawn", "day", "night", "dusk"]);
  scheduler.dispose();
  assert.equal(timers.size, 0);
  assert.equal(listeners.size, 0);
});

test("syncBodyAttributes 在 wisteria 下写 data-dsh-daypart，切回其他皮肤或关闭时清理", () => {
  const mod = loadClientExports();
  const attrs = new Map();
  const fakeDoc = {
    body: {
      setAttribute: (k, v) => attrs.set(k, String(v)),
      removeAttribute: (k) => attrs.delete(k),
    },
  };
  mod.syncBodyAttributes(fakeDoc, mod.normalizePrefs({ themeSkin: "wisteria" }), "dusk");
  assert.equal(attrs.get("data-dsh-compact-skin"), "wisteria");
  assert.equal(attrs.get("data-dsh-daypart"), "dusk");

  mod.syncBodyAttributes(fakeDoc, mod.normalizePrefs({ themeSkin: "sky" }), "dawn");
  assert.equal(attrs.get("data-dsh-compact-skin"), "sky");
  assert.equal(attrs.has("data-dsh-daypart"), false);

  mod.syncBodyAttributes(fakeDoc, mod.normalizePrefs({ themeSkin: "native" }));
  assert.equal(attrs.has("data-dsh-compact-skin"), false);
  assert.equal(attrs.has("data-dsh-daypart"), false);
});

test("四时段的八套配色都能区分文字、按钮与代码注释", () => {
  const css = loadClientExports().buildThemeSkinsCss();
  function luma(hex) {
    assert.match(hex, /^#[0-9a-f]{6}$/i);
    const rgb = hex.slice(1).match(/../g).map((part) => {
      const c = Number.parseInt(part, 16) / 255;
      return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
    });
    return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
  }
  for (const scheme of [":not([data-ds-dark-theme])", "[data-ds-dark-theme]"]) {
    const colors = new Set();
    for (const part of ["dawn", "day", "dusk", "night"]) {
      const key = 'body' + scheme + '[data-dsh-compact-skin="wisteria"][data-dsh-daypart="' + part + '"]';
      const start = css.indexOf(key);
      assert.notEqual(start, -1);
      const rule = css.slice(start, css.indexOf("}", start));
      const map = new Map([...rule.matchAll(/--dsh-w-([\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v]));
      colors.add(map.get("btn-bg"));
      for (const [fg, bg] of [
        ["text", "bg"], ["sub", "bg"], ["muted", "bg"], ["accent", "bg"],
        ["link", "bg"], ["new-fg", "surface-solid"], ["btn-fg", "btn-bg"],
        ["onfill", "fill"], ["bubble-fg", "bubble-bg"], ["code-cmt", "code-bg"],
      ]) {
        const a = luma(map.get(fg)), b = luma(map.get(bg));
        const contrast = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
        assert.ok(contrast >= 4.5, [scheme, part, fg, bg, contrast.toFixed(2)].join(" "));
      }
    }
    assert.equal(colors.size, 4);
  }
});

test("本地四个整点前一毫秒只等一毫秒；宿主传入的时间戳和 Date 一致", () => {
  const mod = loadClientExports();
  for (const [hour, part] of [[5, "dawn"], [9, "day"], [17, "dusk"], [21, "night"]]) {
    const date = new Date(2026, 11, 30, hour);
    assert.equal(mod.msUntilNextDaypart(date.getTime() - 1), 1);
    assert.equal(mod.wisteriaDaypart(date), part);
    assert.equal(mod.wisteriaDaypart(date.getTime()), part);
  }
});

test("新会话按钮的规则只作用于按钮本身，不改动按钮内的图标与文字容器", () => {
  const mod = loadClientExports();
  const css = `${mod.buildLayoutCss()}\n${mod.buildThemeSkinsCss()}`;
  const bare = [...css.matchAll(/^.*\[class\*="_newSession"\](?!:is\(button\)).*$/gm)]
    .map((m) => m[0])
    .filter((line) => !/button\[class\*="_newSession"\]/.test(line));
  assert.deepEqual(bare, []);
});

test("孤儿 portal tooltip 检测与清理：命中左上角红绿灯区自动隐藏，跳过正常位置与 pinned", () => {
  const mod = loadClientExports();
  const css = mod.buildLayoutCss();
  assert.match(css, /\[role="tooltip"\]\[data-portal="true"\]\[data-dcl-orphaned-tooltip="1"\]/);

  assert.equal(mod.isOrphanedPortalTooltipRect({ left: 12, top: 8, width: 64, height: 26 }), true);
  assert.equal(mod.isOrphanedPortalTooltipRect({ left: 120, top: 8, width: 64, height: 26 }), false);
  assert.equal(mod.isOrphanedPortalTooltipRect({ left: 12, top: 44, width: 64, height: 26 }), false);
  assert.equal(mod.isOrphanedPortalTooltipRect({ left: 0, top: 0, width: 0, height: 0 }), false);

  const makeTip = (rect, { pinned = false } = {}) => {
    const attrs = new Map([
      ["role", "tooltip"],
      ["data-portal", "true"],
    ]);
    if (pinned) attrs.set("data-pinned", "true");
    return {
      getAttribute: (k) => attrs.get(k) ?? null,
      hasAttribute: (k) => attrs.has(k),
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getBoundingClientRect: () => rect,
      attrs,
    };
  };

  const stuckTip = makeTip({ left: 12, top: 8, width: 64, height: 26 });
  const normalTip = makeTip({ left: 220, top: 180, width: 64, height: 26 });
  const pinnedTip = makeTip({ left: 12, top: 8, width: 64, height: 26 }, { pinned: true });
  const fakeDoc = {
    querySelectorAll: () => [stuckTip, normalTip, pinnedTip],
  };

  assert.equal(mod.sweepOrphanedPortalTooltips(fakeDoc), 1);
  assert.equal(stuckTip.attrs.get("data-dcl-orphaned-tooltip"), "1");
  assert.equal(normalTip.attrs.has("data-dcl-orphaned-tooltip"), false);
  assert.equal(pinnedTip.attrs.has("data-dcl-orphaned-tooltip"), false);

  assert.equal(mod.sweepOrphanedPortalTooltips(fakeDoc, { force: true }), 1);
  assert.equal(normalTip.attrs.get("data-dcl-orphaned-tooltip"), "1");
  assert.equal(pinnedTip.attrs.has("data-dcl-orphaned-tooltip"), false);
});
