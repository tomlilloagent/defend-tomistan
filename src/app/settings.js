// @ts-check
// Player settings (docs/12 F1): volume, mute, screen shake, hit-stop and first-day hints seen.
// Stored in localStorage; a missing or broken entry falls back to defaults.

const KEY = 'defend-tomistan.settings.v1';

/** @typedef {{volume:number, muted:boolean, shake:boolean, hitStop:boolean, hintsSeen:string[]}} Settings */

/** @returns {Settings} */
export function defaultSettings() {
  // hintsSeen: first-day hints already shown (docs/12 F2)
  return { volume: 0.7, muted: false, shake: true, hitStop: true, hintsSeen: [] };
}

/** @returns {Settings} */
export function loadSettings() {
  const s = defaultSettings();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const o = JSON.parse(raw);
      if (typeof o.volume === 'number') s.volume = Math.max(0, Math.min(1, o.volume));
      if (typeof o.muted === 'boolean') s.muted = o.muted;
      if (typeof o.shake === 'boolean') s.shake = o.shake;
      if (typeof o.hitStop === 'boolean') s.hitStop = o.hitStop;
      if (Array.isArray(o.hintsSeen)) s.hintsSeen = o.hintsSeen.filter((x) => typeof x === 'string');
    }
  } catch {
    // private mode or corrupt entry: defaults
  }
  return s;
}

/** @param {Settings} s */
export function saveSettings(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // storage full or blocked: settings last for this session only
  }
}
