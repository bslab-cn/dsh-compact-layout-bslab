export const name = "dsh-compact-layout-bslab";
export const inject = [];

export const VALID_MODES = Object.freeze(["compact", "ultra", "off"]);
export const VALID_SKINS = Object.freeze([
  "native",
  "glass-white",
  "warm-paper",
  "graphite-night",
  "pine-mist",
  "tide",
  "sky",
  "wisteria",
]);

export const DEFAULT_CONFIG = Object.freeze({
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

export function normalizeCompactLayoutConfig(raw = {}) {
  const enabled = raw?.enabled !== false;
  const mode = VALID_MODES.includes(raw?.mode) ? raw.mode : DEFAULT_CONFIG.mode;
  const themeSkin = VALID_SKINS.includes(raw?.themeSkin)
    ? raw.themeSkin
    : DEFAULT_CONFIG.themeSkin;
  const boolOr = (val, fallback) => (typeof val === "boolean" ? val : fallback);

  return {
    enabled,
    mode,
    navIconStrip: boolOr(raw?.navIconStrip, DEFAULT_CONFIG.navIconStrip),
    widenMain: boolOr(raw?.widenMain, DEFAULT_CONFIG.widenMain),
    themeSkin,
    sidebarTree: boolOr(raw?.sidebarTree, DEFAULT_CONFIG.sidebarTree),
    editorialRead: boolOr(raw?.editorialRead, DEFAULT_CONFIG.editorialRead),
    floatingComposer: boolOr(raw?.floatingComposer, DEFAULT_CONFIG.floatingComposer),
    zenMode: boolOr(raw?.zenMode, DEFAULT_CONFIG.zenMode),
  };
}

export function apply(_ctx, config = {}) {
  normalizeCompactLayoutConfig(config);
}
