// @ts-check
// The app: owns the world, the command queue, the clock and the presentation, and wires
// input → commands → sim → events → render/HUD (docs/09 §3.1–3.2). Debug registers itself via
// `game.hooks` (never imported from here).
import * as THREE from 'three';
import { createWorld } from '../sim/world.js';
import { step } from '../sim/tick.js';
import { CommandQueue } from '../sim/commands.js';
import { placementCost, lineTiles } from '../sim/applyCommands.js';
import { createPreviewScratch, previewLines } from '../sim/pathLines.js';
import {
  PHASE,
  MODE,
  KIND_KEYS,
  EV,
  ALERT,
  REJECT,
  REJECT_TEXT,
  ARCH,
  SSTATE,
  KIND,
} from '../sim/constants.js';
import { SRC } from '../sim/combat.js';
import { BUILD_MENU } from '../data/buildings.js';
import { createRenderer } from '../render/renderer.js';
import { createCameraRig, RIG } from '../render/camera.js';
import { buildTerrain, buildDayOverlay } from '../render/terrain.js';
import { createUnitMeshes } from '../render/units.js';
import { createStructureMeshes } from '../render/structures.js';
import { createOverlays } from '../render/overlays.js';
import { worldToScreen } from '../render/picking.js';
import { createInput } from '../input/input.js';
import { createHud } from '../ui/hud.js';
import { createFloaters, FLOAT } from '../ui/floaters.js';
import { createAudio } from '../audio/audio.js';
import { createClock, advance, runLoop } from './loop.js';
import { loadSettings, saveSettings } from './settings.js';

export const TOOL_NONE = -1;
export const TOOL_DEMOLISH = 99;
const GHOST_CAP = 256;

/**
 * @param {HTMLCanvasElement} canvas
 * @param {HTMLElement} uiRoot
 */
export function createGame(canvas, uiRoot) {
  const gfx = createRenderer(canvas);
  const litMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  /** @type {any} */
  let world = null;
  let queue = new CommandQueue();
  const clock = createClock();
  /** @type {THREE.Object3D[]} per-world static meshes */
  let statics = [];
  /** @type {THREE.Mesh|null} */
  let dayOverlay = null;
  /** @type {ReturnType<typeof createCameraRig>} */
  let rig = createCameraRig(gfx.camera, 48, 48);
  /** @type {ReturnType<typeof createUnitMeshes>|null} */
  let units = null;
  /** @type {ReturnType<typeof createStructureMeshes>|null} */
  let structs = null;
  /** @type {ReturnType<typeof createOverlays>|null} */
  let overlays = null;
  /** @type {ReturnType<typeof createPreviewScratch>|null} */
  let scratch = null;

  // ---- build tool state
  const tool = {
    sel: TOOL_NONE,
    hoverX: -1,
    hoverY: -1,
    dragging: false,
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0,
    tiles: new Int32Array(GHOST_CAP * 2),
    ghost: new Int32Array(GHOST_CAP),
    ghostCount: 0,
    placeTiles: new Int32Array(GHOST_CAP),
    placeCount: 0,
    ok: true,
    /** total Supplies for the hovered / dragged placement */
    cost: 0,
    /** placeable tiles, and how many of them the current Supplies cover */
    count: 0,
    affordable: 0,
    /** demolish preview: Supplies returned */
    refund: 0,
    /** why some tiles cannot be built ('' if none) */
    reason: '',
    lineKey: '',
    tagOn: false,
    tagX: 0,
    tagY: 0,
    action: '',
    key: '',
    previewKey: '',
    previewValid: false,
  };
  const aim = { x: 0, y: 0, valid: false };
  let lastPerfTile = -1;
  let time = 0;
  let fpsAcc = 0,
    fpsFrames = 0;
  const stats = { fps: 0, frameMs: 0, simMs: 0, calls: 0, triangles: 0, units: 0, steps: 0 };

  const settings = loadSettings();
  const audio = createAudio();
  audio.setVolume(settings.volume);
  audio.setMuted(settings.muted);
  const hud = createHud(uiRoot, {
    selectTool: (i) => selectTool(i),
    command: (c) => command(c),
    start: (mode) => start(mode),
    pause: () => togglePause(),
    settings,
    setSetting: (k, v) => {
      // @ts-ignore keyed settings
      settings[k] = v;
      audio.setVolume(settings.volume);
      audio.setMuted(settings.muted);
      saveSettings(settings);
    },
    dismissHints: () => {
      if (!settings.hintsSeen.includes('firstRun')) settings.hintsSeen.push('firstRun');
      saveSettings(settings);
    },
  });
  const coach = { repairAt: -1 };
  /**
   * First-run coaching (docs/12 F2): one short hint at a time on day 1 and night 1. Each goes away
   * when the player does the thing; all of them stop after the first night (or on ✕).
   * @param {any} w
   */
  function coachHint(w) {
    if (settings.hintsSeen.includes('firstRun') || w.mode !== MODE.RUN) return '';
    if (w.night > 1 || w.phase === PHASE.VICTORY || w.phase === PHASE.DEFEAT || w.phase === PHASE.DAWN) {
      settings.hintsSeen.push('firstRun');
      saveSettings(settings);
      return '';
    }
    if (w.phase === PHASE.DAY) {
      let walls = 0,
        towers = 0;
      for (const s of w.structures) {
        if (s.removed) continue;
        if (s.kind === KIND.TOWER) towers++;
        else if (s.kind !== KIND.KEEP) walls++;
      }
      if (walls < 3)
        return 'Enemies follow the <b>orange path lines</b> to the keep. Press <kbd>1</kbd> and <b>drag</b> across a gap to wall it off.';
      if (towers === 0)
        return 'Walls only slow them. Press <kbd>4</kbd> and put a <b>tower</b> behind a wall: it shoots anything in range.';
      return 'Wall the other gap too if you can afford it. When you are ready, press <kbd>H</kbd> to <b>sound the horn</b>.';
    }
    if (w.phase === PHASE.NIGHT) {
      const t = w.nightStats.ticks / 30;
      if (t < 9)
        return '<kbd>WASD</kbd> to move, <b>hold</b> <kbd>Space</kbd> to swing. Every third swing in a row knocks them back.';
      if (coach.repairAt < 0)
        for (const s of w.structures)
          if (!s.removed && s.kind !== KIND.KEEP && s.state === SSTATE.DAMAGED) {
            coach.repairAt = t;
            break;
          }
      if (coach.repairAt >= 0 && t - coach.repairAt < 7)
        return "A wall is damaged. Stand next to it and <b>hold</b> <kbd>E</kbd> to repair (you can't move while repairing).";
      if (t < 16) return 'Hold <kbd>Shift</kbd> for the tactical view: the whole map at half speed.';
    }
    return '';
  }
  const floaters = createFloaters(uiRoot);
  let lastHitStop = 0;
  // sapper call-outs (docs/12 F7): the route a sapper walks lights up red for a few seconds
  const sapperAlarm = new Float64Array(8);
  const projF = { x: 0, y: 0, on: false };
  /** @param {number} x @param {number} y @param {number} h */
  function projectH(x, y, h) {
    projF.on = worldToScreen(gfx.camera, x, y, h, canvas.clientWidth, canvas.clientHeight, scr);
    projF.x = scr.x;
    projF.y = scr.y;
    return projF;
  }
  /** Shake scaled by distance from the camera's focus. @param {number} amount @param {number} x @param {number} y */
  function shakeAt(amount, x, y) {
    if (!settings.shake) return;
    const d = Math.hypot(x - rig.state.lx, y - rig.state.ly);
    const f = d < 8 ? 1 : d > 30 ? 0.15 : 1 - ((d - 8) / 22) * 0.85;
    rig.addShake(amount * f);
  }

  /** @param {import('../sim/commands.js').Command} c */
  function command(c) {
    if (world) queue.push(c);
  }
  /** @param {number} i */
  function selectTool(i) {
    tool.sel = tool.sel === i ? TOOL_NONE : i;
    tool.key = '';
  }
  function togglePause() {
    if (!world) return;
    if (world.phase === PHASE.VICTORY || world.phase === PHASE.DEFEAT) return;
    clock.paused = !clock.paused;
  }

  const input = createInput({
    canvas,
    camera: () => gfx.camera,
    mode: () => {
      if (!world || clock.paused) return 'other';
      if (world.phase === PHASE.DAY) return 'day';
      if (world.phase === PHASE.NIGHT) return 'night';
      if (world.phase === PHASE.PERF) return 'perf';
      return 'other';
    },
    tick: () => (world ? world.tick : 0),
    command,
    hover: (x, y) => {
      tool.hoverX = x;
      tool.hoverY = y;
    },
    drag: (x0, y0, x1, y1, active) => {
      tool.dragging = active && tool.sel !== TOOL_NONE;
      tool.x0 = x0;
      tool.y0 = y0;
      tool.x1 = x1;
      tool.y1 = y1;
    },
    dragEnd: (x0, y0, x1, y1) => {
      if (tool.sel === TOOL_NONE) return;
      if (tool.sel === TOOL_DEMOLISH) {
        const n = lineTiles(x0, y0, x1, y1, tool.tiles);
        for (let k = 0; k < n; k++) {
          const tx = tool.tiles[k * 2],
            ty = tool.tiles[k * 2 + 1];
          if (world.grid.building[ty * world.grid.W + tx] >= 0) command({ t: 'demolish', x: tx, y: ty });
        }
        return;
      }
      const b = BUILD_MENU[tool.sel];
      if (x0 === x1 && y0 === y1) command({ t: 'place', b, x: x0, y: y0 });
      else command({ t: 'placeLine', b, x0, y0, x1, y1 });
    },
    demolish: (x, y) => command({ t: 'demolish', x, y }),
    perfPaint: (x, y) => {
      const t = y * world.grid.W + x;
      if (t === lastPerfTile) return;
      lastPerfTile = t;
      command({ t: 'toggleBlock', x, y });
    },
    selectTool,
    cancel: () => {
      if (tool.sel !== TOOL_NONE) tool.sel = TOOL_NONE;
      else togglePause();
    },
    pause: togglePause,
    tactical: (on) => {
      clock.tactical = on;
    },
    pan: (dx, dy) => rig.pan(dx, dy),
    zoom: (f) => rig.zoom(f),
    aimAt: (x, y) => {
      aim.x = x;
      aim.y = y;
      aim.valid = true;
    },
  });
  window.addEventListener('mouseup', () => (lastPerfTile = -1));

  /**
   * Start a run or the perf scene.
   * @param {'run'|'perf'} mode
   * @param {{seed?: string|number, n?: number}} [opts]
   */
  function start(mode, opts = {}) {
    const perf = mode === 'perf';
    const seed = opts.seed ?? (perf ? 'perf' : (Date.now() >>> 0) % 100000);
    world = createWorld({ seed, mode: perf ? MODE.PERF : MODE.RUN, perfN: opts.n ?? 500 });
    queue = new CommandQueue();
    clock.paused = false;
    sapperAlarm.fill(0);
    clock.acc = 0;
    clock.tactical = false;
    tool.sel = TOOL_NONE;
    tool.key = '';
    input.releaseAll();
    floaters.clear();
    coach.repairAt = -1;
    if (units) units.clearCorpses();
    for (const m of statics) {
      gfx.scene.remove(m);
      if (m instanceof THREE.Mesh) m.geometry.dispose();
    }
    const terrain = buildTerrain(world, litMat);
    dayOverlay = buildDayOverlay(world);
    statics = [terrain, dayOverlay];
    gfx.scene.add(terrain, dayOverlay);
    if (!units) {
      units = createUnitMeshes(gfx.scene, litMat, world.rules.unitCap);
      structs = createStructureMeshes(gfx.scene, litMat, 512);
      overlays = createOverlays(gfx.scene, litMat, {
        unitCap: world.rules.unitCap,
        projectileCap: world.rules.projectileCap,
      });
    }
    scratch = createPreviewScratch(world);
    rig = createCameraRig(gfx.camera, world.grid.W, world.grid.H);
    if (perf) rig.state.dayDist = 70;
    gfx.setPreset('day', true);
    hud.reset(world);
    const ct = hud.coinTarget();
    floaters.setCoinTarget(ct.x, ct.y);
    game.world = world;
    game.queue = queue;
  }

  // ---- ghost, cost tag and preview path lines (day)
  /** Tiles under the hover point, or the drag line. Returns the count (0 = nothing hovered). */
  function toolTiles() {
    let x0 = tool.hoverX,
      y0 = tool.hoverY,
      x1 = x0,
      y1 = y0;
    if (tool.dragging) {
      x0 = tool.x0;
      y0 = tool.y0;
      x1 = tool.x1;
      y1 = tool.y1;
    }
    if (x0 < 0) return 0;
    tool.lineKey = `${x0},${y0},${x1},${y1}`;
    return Math.min(GHOST_CAP, lineTiles(x0, y0, x1, y1, tool.tiles));
  }

  function updateGhost() {
    tool.ghostCount = 0;
    tool.placeCount = 0;
    tool.cost = 0;
    tool.count = 0;
    tool.affordable = 0;
    tool.refund = 0;
    tool.reason = '';
    tool.ok = true;
    tool.action = '';
    if (!world || world.phase !== PHASE.DAY || tool.sel === TOOL_NONE) {
      tool.previewValid = false;
      return;
    }
    const n = toolTiles();
    if (n === 0) {
      tool.previewValid = false;
      return;
    }
    const W = world.grid.W;
    const H = world.grid.H;
    let lastTile = -1;
    if (tool.sel === TOOL_DEMOLISH) {
      // preview what removing the structures under the line gives back
      tool.ok = false; // red ghost = removal
      tool.previewValid = false;
      for (let k = 0; k < n; k++) {
        const tx = tool.tiles[k * 2],
          ty = tool.tiles[k * 2 + 1];
        if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
        const sid = world.grid.building[ty * W + tx];
        if (sid < 0 || sid === world.keepId) continue;
        const st = world.structures[sid];
        tool.ghost[tool.ghostCount++] = ty * W + tx;
        lastTile = ty * W + tx;
        tool.count++;
        if (st.state !== SSTATE.RUBBLE)
          tool.refund += Math.floor(
            st.paid * (st.dayPlaced === world.night ? 1 : world.rules.costs.demolishRefundFrac),
          );
      }
      setTag(lastTile);
      return;
    }
    const kind = KIND_KEYS.indexOf(BUILD_MENU[tool.sel]);
    let budget = world.supplies;
    for (let k = 0; k < n; k++) {
      const tx = tool.tiles[k * 2],
        ty = tool.tiles[k * 2 + 1];
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
      const pc = placementCost(world, kind, tx, ty);
      if (pc.reject === REJECT.OCCUPIED && n > 1) continue; // skipped by placeLine
      tool.ghost[tool.ghostCount++] = ty * W + tx;
      lastTile = ty * W + tx;
      if (pc.reject) {
        tool.ok = false;
        if (!tool.reason) tool.reason = REJECT_TEXT[pc.reject];
        continue;
      }
      tool.count++;
      tool.action = tool.action && tool.action !== pc.action ? 'mixed' : pc.action;
      tool.cost += pc.cost;
      if (pc.cost <= budget) {
        budget -= pc.cost;
        tool.affordable++;
      }
      if (pc.action !== 'upgrade') tool.placeTiles[tool.placeCount++] = ty * W + tx;
    }
    if (tool.count === 0 || tool.cost > world.supplies) tool.ok = false;
    setTag(lastTile);
    // re-run the preview fields only when the hovered placement changes
    const key = `${tool.sel}:${tool.lineKey}:${world.grid.version}`;
    if (key !== tool.previewKey) {
      tool.previewKey = key;
      if (tool.placeCount > 0 && scratch) {
        previewLines(world, scratch, kind, tool.placeTiles, tool.placeCount);
        tool.previewValid = true;
      } else tool.previewValid = false;
    }
  }

  /** Screen position for the cost tag: just above the last tile of the ghost. @param {number} t */
  function setTag(t) {
    tool.tagOn = t >= 0;
    if (t < 0) return;
    const W = world.grid.W;
    worldToScreen(
      gfx.camera,
      (t % W) + 0.5,
      ((t / W) | 0) + 0.5,
      1.4,
      canvas.clientWidth,
      canvas.clientHeight,
      scr,
    );
    tool.tagX = scr.x;
    tool.tagY = scr.y;
  }

  // ---- events → HUD alerts / fx
  const scr = { x: 0, y: 0 };
  /** @param {any} ev */
  function consumeEvents(ev) {
    const w = world;
    const u = w.units;
    const heroI = w.hero.unit;
    for (let k = 0; k < ev.count; k++) {
      const t = ev.type[k];
      feel(w, ev, k, t, u, heroI);
      if (t === EV.ALERT) {
        const kind = ev.b[k];
        const sid = ev.a[k];
        const g = ev.v[k] | 0;
        const place = g > 0 ? w.mapInfo.gapNames[g - 1] : 'The walls';
        let text = '';
        let icon = '!';
        if (kind === ALERT.HP50 || kind === ALERT.HP25) {
          const s = w.structures[sid];
          text = `${place}: ${w.content.kinds[s.kind].name.toLowerCase()} ${Math.max(0, Math.round((100 * s.hp) / s.maxHp))}%`;
          icon = kind === ALERT.HP25 ? '!!' : '!';
        } else if (kind === ALERT.RUBBLE) {
          const s = w.structures[sid];
          text = `${place}: ${w.content.kinds[s.kind].name.toLowerCase()} destroyed`;
          icon = '✖';
        } else if (kind === ALERT.GAP_BREACHED) {
          text = g > 0 ? `${place}: breached — enemies inside` : 'Enemies inside the walls';
          icon = '⚠';
        } else if (kind === ALERT.KEEP_HIT) {
          text = 'The keep is under attack';
          icon = '♜';
        } else if (kind === ALERT.FUSE) {
          text = `${place}: sapper fuse lit`;
          icon = '✹';
        } else if (kind === ALERT.CHEST) {
          text = 'A Crowned fell — the Captain must grab its chest';
          icon = '♛';
        }
        if (text) hud.alert(text, icon, ev.x[k], ev.y[k]);
      } else if (t === EV.SPAWN && ev.b[k] === ARCH.SAPPER) {
        const r = u.route[ev.a[k]];
        if (time > sapperAlarm[r]) {
          const name = w.map.routes[w.mapInfo.routeKeys[r]].name;
          hud.alert(`Sappers on ${name}`, '✹', ev.x[k], ev.y[k]);
          audio.ui('horn', 0.35);
        }
        sapperAlarm[r] = time + 4;
      } else if (t === EV.CHEST_LOST) {
        hud.toast('A Crowned chest was lost');
      } else if (t === EV.REJECT) {
        hud.toast(REJECT_TEXT[ev.a[k]] || 'Not allowed');
      } else if (t === EV.HERO_FELL) {
        hud.toast(`The Captain has fallen — back in ${Math.ceil(ev.v[k])} s`);
      } else if (t === EV.HERO_REVIVED) {
        hud.toast('The Captain is back on her feet');
      } else if (t === EV.PHASE) {
        const p = ev.a[k];
        if (p === PHASE.NIGHT) hud.banner(`Night ${ev.b[k]} — the horn sounds`);
        else if (p === PHASE.DAY) hud.banner(`Day ${ev.b[k]}`);
        else if (p === PHASE.DAWN) hud.banner('Dawn — the fort holds');
        clock.tactical = false;
        input.releaseAll();
        tool.sel = TOOL_NONE;
      }
    }
  }

  /**
   * Feel pass (docs/12 F1): numbers, corpses, sounds, shake and hit-stop from one event.
   * @param {any} w @param {any} ev @param {number} k @param {number} t @param {any} u @param {number} heroI
   */
  function feel(w, ev, k, t, u, heroI) {
    const x = ev.x[k],
      y = ev.y[k];
    if (t === EV.DAMAGE) {
      const i = ev.a[k],
        src = ev.b[k],
        v = ev.v[k];
      if (i === heroI) {
        floaters.spawn(FLOAT.HURT, x, y, v, -2);
        audio.at('hurt', x, y);
        hud.hurt(Math.min(0.35, v / 60));
        if (v >= 10) shakeAt(0.12, x, y);
      } else if (src === SRC.HERO) {
        floaters.spawn(FLOAT.HERO_DEALT, x, y, v, i);
        audio.at('hitFlesh', x, y, 0.8);
      } else if (src === SRC.BLAST) floaters.spawn(FLOAT.BIG, x, y, v, i);
      else {
        floaters.spawn(FLOAT.TOWER, x, y, v, i);
        audio.at('boltHit', x, y, 0.5);
      }
    } else if (t === EV.DEATH) {
      const i = ev.a[k],
        src = ev.v[k];
      if (units) units.addCorpse(ev.b[k], x, y, u.fx[i], u.fy[i]);
      audio.at('death', x, y, 0.7, ev.b[k] === ARCH.HERO ? 0.6 : 1);
      const bounty = w.content.arch[ev.b[k]].bounty;
      if (bounty > 0 && src !== SRC.BLAST) {
        floaters.spawn(FLOAT.COIN, x, y, bounty, -1);
        audio.at('coin', x, y, 0.35);
      }
      if (src === SRC.HERO && settings.hitStop && time - lastHitStop > 0.18) {
        lastHitStop = time;
        clock.freeze = 0.045;
        shakeAt(0.06, x, y);
      }
    } else if (t === EV.FIRE) audio.at(ev.a[k] === -2 ? 'arrow' : 'boltFire', x, y, 0.45);
    else if (t === EV.STRUCTURE_DAMAGE) {
      if (structs) structs.hit(ev.a[k]);
      const kind = ev.b[k];
      if (kind !== KIND.KEEP)
        audio.at(kind === KIND.PALISADE || kind === KIND.GATE ? 'hitWood' : 'hitStone', x, y, 0.55);
    } else if (t === EV.KEEP_DAMAGE) {
      floaters.spawn(FLOAT.KEEP, x, y, ev.v[k], -3);
      audio.at('keepHit', x, y, 0.8);
      hud.hurt(Math.min(0.4, ev.v[k] / 40));
      shakeAt(0.05, x, y);
    } else if (t === EV.STRUCTURE_STATE) {
      if (ev.b[k] === SSTATE.RUBBLE) {
        audio.at('wallBreak', x, y);
        shakeAt(0.32, x, y);
      } else if (w.phase === PHASE.DAY && ev.b[k] === SSTATE.INTACT && ev.a[k] >= 0) audio.ui('build', 0.6);
    } else if (t === EV.EXPLODE) {
      audio.at('blast', x, y);
      shakeAt(0.5, x, y);
    } else if (t === EV.HERO_SWING) {
      audio.at('swing', x, y, ev.b[k] > 0 ? 0.9 : 0.6, ev.v[k] > 0 ? 0.75 : 1);
      if (ev.v[k] > 0 && ev.b[k] > 0) shakeAt(0.1, x, y);
    } else if (t === EV.HORN) audio.ui('horn');
    else if (t === EV.REPAIR) floaters.spawn(FLOAT.HEAL, x, y, ev.v[k] * 10, ev.a[k] + 100000);
    else if (t === EV.REJECT) audio.ui('reject');
    else if (t === EV.ABILITY) audio.at(ev.a[k] === 1 ? 'rally' : 'hitStone', x, y);
    else if (t === EV.PHASE && ev.a[k] === PHASE.DAWN) audio.ui('dawn');
    else if (t === EV.BOON) {
      audio.ui('card');
      hud.toast(`${w.content.boons[ev.a[k]].name}: yours for the rest of the run`);
    } else if (t === EV.BURN) audio.at('hitWood', x, y, 0.25, 1.6);
    else if (t === EV.CHEST_DROP) audio.at('coin', x, y, 0.8, 0.7);
    else if (t === EV.CHEST_TAKEN) {
      floaters.spawn(FLOAT.COIN, x, y, ev.v[k], -1);
      audio.at('coin', x, y, 1, 1.3);
    }
  }

  /** HUD view (one reused object). */
  const view = {
    world: /** @type {any} */ (null),
    tool,
    clock,
    stats,
    /** @param {number} x @param {number} y @returns {{x:number,y:number,on:boolean}} */
    project: (x, y) => {
      const on = worldToScreen(gfx.camera, x, y, 0.5, canvas.clientWidth, canvas.clientHeight, scr);
      return { x: scr.x, y: scr.y, on };
    },
  };
  const heroPos = { x: 0, y: 0 };
  const ovView = {
    world: /** @type {any} */ (null),
    alpha: 0,
    time: 0,
    dt: 0,
    camera: gfx.camera,
    showLines: false,
    lines: /** @type {any} */ (null),
    linesSeek: false,
    alarm: false,
    routeMask: 0,
    ghostTiles: tool.ghost,
    ghostCount: 0,
    ghostOk: true,
    ghostHeight: 1,
    aim: /** @type {{x:number,y:number}|null} */ (null),
  };

  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    gfx.resize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  /** @param {number} dt @param {number} now */
  function frame(dt, now) {
    const f0 = performance.now();
    time += dt;
    fpsAcc += dt;
    fpsFrames++;
    if (fpsAcc >= 0.5) {
      stats.fps = fpsFrames / fpsAcc;
      fpsAcc = 0;
      fpsFrames = 0;
    }
    if (!world) {
      gfx.update(dt);
      rig.update(dt, null, null);
      gfx.render();
      return;
    }
    input.poll(dt);
    const w = world;
    const alpha = advance(
      clock,
      dt,
      () => {
        queue.drainInto(w);
        step(w);
      },
      () => w.phase !== PHASE.VICTORY && w.phase !== PHASE.DEFEAT,
    );
    stats.simMs = clock.simMs;
    stats.steps = clock.steps;
    stats.units = w.units.pool.count;

    // presentation consumes events once per frame, then the ring is cleared
    /** @type {any} */ (overlays).consume(w.events);
    consumeEvents(w.events);
    for (const fn of game.hooks.events) fn(w.events);
    w.events.clear();

    // lighting + camera rig by phase
    const night = w.phase === PHASE.NIGHT || w.phase === PHASE.DEFEAT;
    gfx.setPreset(night ? 'night' : 'day');
    gfx.update(dt);
    const h = w.hero;
    let hp = null;
    if (h.unit >= 0) {
      const u = w.units;
      const i = h.unit;
      heroPos.x = u.px[i] + (u.x[i] - u.px[i]) * alpha;
      heroPos.y = u.py[i] + (u.y[i] - u.py[i]) * alpha;
      hp = heroPos;
    }
    if (w.phase === PHASE.NIGHT) rig.setRig(clock.tactical || h.down ? RIG.TACTICAL : RIG.BATTLE);
    else rig.setRig(RIG.DAY);
    if (w.phase === PHASE.NIGHT && rig.state.rig === RIG.BATTLE) rig.focus(heroPos.x, heroPos.y);
    rig.shake.enabled = settings.shake;
    rig.update(dt, hp, aim.valid ? aim : null);
    if (w.phase === PHASE.NIGHT && hp) audio.setListener(hp.x, hp.y, 26);
    else audio.setListener(rig.state.lx, rig.state.ly, 40);

    // world presentation
    updateGhost();
    /** @type {any} */ (units).update(w, alpha, time);
    /** @type {any} */ (structs).update(w, time);
    const day = w.phase === PHASE.DAY;
    if (dayOverlay) dayOverlay.visible = day || w.phase === PHASE.PERF;
    const plan = w.tonight;
    const mask = w.phase === PHASE.PERF ? 1 : plan ? plan.routeMask : 0;
    ovView.world = w;
    ovView.alpha = alpha;
    ovView.time = time;
    ovView.dt = dt;
    ovView.showLines = day || w.phase === PHASE.PERF || (w.phase === PHASE.NIGHT && clock.tactical);
    ovView.lines = tool.previewValid && scratch ? scratch.lines : w.lines;
    ovView.linesSeek = !!(plan && plan.sappers);
    ovView.routeMask = mask;
    if (w.phase === PHASE.NIGHT && !clock.tactical) {
      let alarm = 0;
      for (let r = 0; r < sapperAlarm.length; r++) if (sapperAlarm[r] > time) alarm |= 1 << r;
      if (alarm) {
        ovView.showLines = true;
        ovView.linesSeek = true;
        ovView.routeMask = alarm;
        ovView.alarm = true;
      } else ovView.alarm = false;
    } else ovView.alarm = false;
    ovView.ghostCount = tool.ghostCount;
    ovView.ghostOk = tool.ok;
    ovView.ghostHeight = tool.sel === 3 ? 2.2 : 1.1;
    ovView.aim = w.phase === PHASE.NIGHT && aim.valid && !clock.tactical ? aim : null;
    /** @type {any} */ (overlays).update(ovView);

    view.world = w;
    hud.hint(coachHint(w));
    floaters.update(dt, projectH);
    hud.update(view, now);
    for (const fn of game.hooks.frame) fn(dt);
    gfx.render();
    const info = gfx.renderer.info.render;
    stats.calls = info.calls;
    stats.triangles = info.triangles;
    stats.frameMs = performance.now() - f0;
  }

  const game = {
    gfx,
    clock,
    stats,
    tool,
    /** @type {any} */ world: null,
    queue,
    start,
    command,
    hooks: {
      /** @type {((dt:number) => void)[]} */ frame: [],
      /** @type {((ev:any) => void)[]} */ events: [],
    },
    /** Replay of the current run (seed + commands). */
    audio,
    settings,
    replay() {
      return queue.toReplay(world.seed, world.mode, world.perfN);
    },
    heroArch: ARCH.HERO,
    /** Tile centre → screen CSS px (smoke tests, tutorials). @param {number} tx @param {number} ty */
    tileToScreen(tx, ty) {
      worldToScreen(gfx.camera, tx + 0.5, ty + 0.5, 0, canvas.clientWidth, canvas.clientHeight, scr);
      return { x: scr.x, y: scr.y };
    },
  };
  runLoop(clock, frame);
  return game;
}
