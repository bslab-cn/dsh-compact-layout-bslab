import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

import {
  name as serverName,
  normalizeCompactLayoutConfig,
} from "./index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadClientExports() {
  const source = fs.readFileSync(path.join(__dirname, "client.js"), "utf8");
  let loaded = null;
  const sandbox = {
    window: {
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
  };
  vm.runInNewContext(source, sandbox, { filename: "client.js" });
  assert.ok(loaded && typeof loaded.factory === "function", "client.js 必须通过 __ModuleLoader__.load 注册");
  return loaded.factory(() => ({}));
}

test("服务端配置标准化：合法值保留，非法值回落默认", () => {
  assert.equal(serverName, "dsh-compact-layout");
  assert.deepEqual(normalizeCompactLayoutConfig({}), {
    enabled: true,
    mode: "compact",
    navIconStrip: true,
    widenMain: true,
  });
  assert.deepEqual(
    normalizeCompactLayoutConfig({
      enabled: false,
      mode: "ultra",
      navIconStrip: false,
      widenMain: false,
    }),
    {
      enabled: false,
      mode: "ultra",
      navIconStrip: false,
      widenMain: false,
    },
  );
  assert.equal(normalizeCompactLayoutConfig({ mode: "unknown" }).mode, "compact");
});

test("客户端偏好标准化与快捷键三档循环", () => {
  const mod = loadClientExports();
  assert.equal(mod.name, "dsh-compact-layout");
  assert.deepEqual({ ...mod.normalizePrefs({ mode: "bad", navIconStrip: "yes" }) }, {
    mode: "compact",
    navIconStrip: true,
    widenMain: true,
  });
  assert.equal(mod.nextMode("compact"), "ultra");
  assert.equal(mod.nextMode("ultra"), "off");
  assert.equal(mod.nextMode("off"), "compact");
  assert.match(mod.describeStatus({ mode: "compact", navIconStrip: true, widenMain: true }), /舒适紧凑/);
  assert.match(mod.describeStatus({ mode: "off", navIconStrip: true, widenMain: true }), /原生默认/);
});

test("生成的 CSS 覆盖左栏瘦身、折叠保护、图标条、工作区行高与主区拓宽，且绝不使用 zoom", () => {
  const mod = loadClientExports();
  const css = mod.buildLayoutCss();
  assert.ok(!/\bzoom\s*:/i.test(css), "禁止使用 CSS zoom，避免弹窗偏移");
  assert.match(css, /:not\(\[class\*="_collapsed"\]\)/, "必须保护侧边栏折叠态");
  assert.match(css, /\[class\*="_topStrip"\]/, "应压缩顶部红绿灯栏");
  assert.match(css, /\[class\*="_logoRow"\]/, "应压缩品牌标题行");
  assert.match(css, /\[class\*="_newSession"\]/, "应压缩新会话按钮");
  assert.match(css, /\[class\*="_panelList"\]/, "应支持导航区图标条");
  assert.match(css, /\[class\*="_projectRow"\]/, "应压缩工作区项目行高");
  assert.match(css, /\[class\*="_sessionRow"\]/, "应压缩会话行高");
  assert.match(css, /--dsh-chat-content-width/, "应支持主对话区拓宽");
  assert.match(css, /--dsh-chat-user-width/, "应尊重用户手动拖拽宽度覆盖");
});

test("DOM 属性同步与导航图标悬停提示补全及清理", () => {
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

  mod.syncBodyAttributes(fakeDoc, { mode: "compact", navIconStrip: true, widenMain: true });
  assert.equal(attrs.get("data-dsh-compact-mode"), "compact");
  assert.equal(attrs.get("data-dsh-compact-nav"), "1");
  assert.equal(attrs.get("data-dsh-compact-wide"), "1");

  mod.syncPanelButtonTitles(fakeDoc, true);
  assert.equal(btnAttrs.get("title"), "插件市场");
  assert.equal(btnAttrs.get("data-dcl-title"), "1");

  mod.syncPanelButtonTitles(fakeDoc, false);
  assert.equal(btnAttrs.has("title"), false);

  mod.syncBodyAttributes(fakeDoc, { mode: "off", navIconStrip: true, widenMain: true });
  assert.equal(attrs.size, 0);
});
