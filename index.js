export const name = "dsh-compact-layout";
export const inject = [];

export const VALID_MODES = Object.freeze(["compact", "ultra", "off"]);

export const DEFAULT_CONFIG = Object.freeze({
  enabled: true,
  mode: "compact",
  navIconStrip: true,
  widenMain: true,
});

export function normalizeCompactLayoutConfig(raw = {}) {
  const enabled = raw?.enabled !== false;
  const mode = VALID_MODES.includes(raw?.mode) ? raw.mode : DEFAULT_CONFIG.mode;
  const navIconStrip =
    typeof raw?.navIconStrip === "boolean" ? raw.navIconStrip : DEFAULT_CONFIG.navIconStrip;
  const widenMain =
    typeof raw?.widenMain === "boolean" ? raw.widenMain : DEFAULT_CONFIG.widenMain;
  return { enabled, mode, navIconStrip, widenMain };
}

export function apply(_ctx, config = {}) {
  normalizeCompactLayoutConfig(config);
}
