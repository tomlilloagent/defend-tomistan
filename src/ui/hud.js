// @ts-check
// Plain HTML/CSS HUD (docs/09 §8). Values update at 10 Hz and write to the DOM only on change; it
// never reads layout. The HUD only dispatches commands (through the app callbacks) and reads the
// view the app hands it.
import './hud.css';
import { PHASE } from '../sim/constants.js';

/** Plural enemy names by archetype id (0 = hero, unused). */
const PLURAL = ['', 'Raiders', 'Sappers', 'Bowmen', 'Shieldmen'];

const CONTROLS_DAY = [
  ['1–4', 'pick palisade / stone / gate / tower'],
  ['Drag', 'lay a line (cost shown before release)'],
  ['Right click / X', 'undo or demolish'],
  ['WASD / wheel', 'pan / zoom'],
  ['H', 'Sound the Horn'],
];
const CONTROLS_NIGHT = [
  ['WASD', 'move'],
  ['Mouse', 'aim'],
  ['Hold Space (or left click)', 'attack (every 3rd swing knocks back)'],
  ['Q / 1', 'Shield Wall'],
  ['R / 2', 'Rally: nearby towers fire faster'],
  ['Hold E', 'repair (stand still)'],
  ['Hold Shift', 'tactical view (½ speed)'],
  ['Esc', 'pause'],
];

/**
 * @param {string} tag @param {string} [cls] @param {HTMLElement} [parent] @param {string} [text]
 */
function el(tag, cls, parent, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

/** @param {string[][]} rows */
function controlsTable(rows) {
  return (
    '<table class="controls">' +
    rows.map(([k, v]) => `<tr><td><kbd>${k}</kbd></td><td>${v}</td></tr>`).join('') +
    '</table>'
  );
}

/**
 * @param {HTMLElement} root
 * @param {{selectTool:(i:number)=>void, command:(c:any)=>void, start:(m:'run'|'perf')=>void, pause:()=>void,
 *   settings:{volume:number, muted:boolean, shake:boolean, hitStop:boolean}, setSetting:(k:string, v:any)=>void,
 *   dismissHints:()=>void}} app
 */
export function createHud(root, app) {
  root.innerHTML = '';
  const vignette = el('div', 'vignette', root);
  let vigPulse = 0,
    vigBase = 0,
    vigShown = -1;
  const hud = el('div', 'hud hidden', root);
  /** @type {Map<HTMLElement, string>} */
  const last = new Map();
  /** @param {HTMLElement} e @param {string} s */
  function text(e, s) {
    if (last.get(e) !== s) {
      last.set(e, s);
      e.textContent = s;
    }
  }
  /** @param {HTMLElement} e @param {string} k @param {string} v */
  function style(e, k, v) {
    const key = '§' + k;
    // @ts-ignore cached per element
    if (e[key] !== v) {
      // @ts-ignore
      e[key] = v;
      e.style.setProperty(k, v);
    }
  }
  /** @param {HTMLElement} e @param {boolean} on */
  function show(e, on) {
    style(e, 'display', on ? '' : 'none');
  }

  // ---- top bar
  const top = el('div', 'top', hud);
  const resBox = el('div', 'res', top);
  el('span', 'label', resBox, 'Supplies');
  const supEl = el('span', 'sup', resBox);
  const supSub = el('span', 'supsub', resBox);
  const phaseEl = el('div', 'phase', top);
  const keepBox = el('div', 'keep', top);
  el('span', 'label', keepBox, 'Keep');
  const keepBar = el('div', 'bar', keepBox);
  const keepFill = el('div', 'fill', keepBar);
  const keepText = el('span', 'val', keepBox);
  const enemyEl = el('div', 'enemies', top);
  const boonsEl = el('div', 'held', top);
  // ---- day: tonight's threat preview (docs/12 F6)
  const tonightEl = el('div', 'tonight', hud);
  let tonightKey = '';
  let boonsKey = '';

  // ---- banner, toasts, alerts, arrows
  const banner = el('div', 'banner', hud);
  const toastEl = el('div', 'toast', hud);
  const alertsEl = el('div', 'alerts', hud);
  const arrowsEl = el('div', 'arrows', hud);

  // ---- day: cost tag beside the ghost (what this placement costs and what is left)
  const tag = el('div', 'costtag', hud);
  const tagMain = el('div', 'main', tag);
  const tagSub = el('div', 'sub', tag);

  // ---- day: build bar
  const build = el('div', 'build', hud);
  /** @type {HTMLButtonElement[]} */
  const toolBtns = [];
  /** cheapest use of each tool (an upgrade can be cheaper than a new one), and the full price */
  /** @type {number[]} */
  const toolCost = [];
  /** @type {number[]} */
  const toolFull = [];
  /** @type {string[]} */
  const toolName = [];
  const toolRow = el('div', 'tools', build);
  const costLine = el('div', 'costline', build);
  const horn = /** @type {HTMLButtonElement} */ (el('button', 'horn', build, 'Sound the Horn (H)'));
  horn.onclick = () => app.command({ t: 'soundHorn' });

  // ---- night: hero bar
  const heroBar = el('div', 'herobar', hud);
  const heroBox = el('div', 'heroHp', heroBar);
  el('span', 'label', heroBox, 'Captain');
  const heroHpBar = el('div', 'bar', heroBox);
  const heroFill = el('div', 'fill', heroHpBar);
  const heroText = el('span', 'val', heroBox);
  const ability = el('div', 'ability', heroBar);
  const abilityName = el('span', 'name', ability, 'Shield Wall');
  const abilityKey = el('kbd', '', ability, 'Q');
  const abilityCd = el('div', 'cd', ability);
  const rallyEl = el('div', 'ability', heroBar);
  el('span', 'name', rallyEl, 'Rally');
  el('kbd', '', rallyEl, 'R');
  const rallyCdEl = el('div', 'cd', rallyEl);
  const nightHint = el('div', 'hint', heroBar);
  void abilityName;
  void abilityKey;

  const help = el('div', 'help', hud);

  // ---- first-run coaching hint (docs/12 F2)
  const hintBox = el('div', 'coach', hud);
  const hintText = el('span', '', hintBox);
  const hintX = el('button', 'x', hintBox, '✕');
  hintX.title = 'Hide tips';
  hintX.onclick = () => app.dismissHints();
  let hintShown = '';

  // ---- panels
  const panel = el('div', 'panel hidden', root);
  const pause = el('div', 'pause hidden', root);
  pause.innerHTML = `<div>Paused</div><small>Esc or click outside to resume</small>
    <div class="settings">
      <label>Volume <input type="range" min="0" max="100" data-k="volume"></label>
      <label><input type="checkbox" data-k="muted"> Mute</label>
      <label><input type="checkbox" data-k="shake"> Screen shake</label>
      <label><input type="checkbox" data-k="hitStop"> Hit-stop on kills</label>
    </div>`;
  pause.onclick = (e) => {
    if (!(/** @type {HTMLElement} */ (e.target).closest('.settings'))) app.pause();
  };
  pause.querySelectorAll('input').forEach((inp) => {
    const k = /** @type {string} */ (inp.dataset.k);
    const sync = () => {
      // @ts-ignore keyed settings
      const v = app.settings[k];
      if (inp.type === 'range') inp.value = String(Math.round(v * 100));
      else inp.checked = !!v;
    };
    sync();
    inp.oninput = () => app.setSetting(k, inp.type === 'range' ? Number(inp.value) / 100 : inp.checked);
  });

  function showMenu() {
    panel.className = 'panel menu';
    panel.innerHTML = `
      <h1>Defend Tomistan</h1>
      <p class="sub">Greybox · seven nights · hold the keep</p>
      <div class="btns"><button class="go" data-a="run">Start run</button>
      <button data-a="perf">Perf scene (500 units)</button></div>
      <div class="cols"><div><h3>Day</h3>${controlsTable(CONTROLS_DAY)}</div>
      <div><h3>Night</h3>${controlsTable(CONTROLS_NIGHT)}</div></div>
      <p class="sub">The keep's HP carries across nights. Damaged walls are repaired free at dawn; rubble must be rebuilt.</p>`;
    panel.querySelectorAll('button').forEach((b) => {
      b.onclick = () => app.start(/** @type {'run'|'perf'} */ (b.dataset.a));
    });
  }
  showMenu();

  /** @type {{text:string, icon:string, x:number, y:number, t:number, el:HTMLElement, arrow:HTMLElement}[]} */
  const alerts = [];
  let toastT = 0,
    bannerT = 0,
    lastUpdate = 0,
    shownPanel = '';
  let world = /** @type {any} */ (null);

  /** @param {any} w */
  function buildTools(w) {
    toolRow.innerHTML = '';
    toolBtns.length = 0;
    toolCost.length = 0;
    toolFull.length = 0;
    toolName.length = 0;
    const menu = w.content.buildMenu;
    menu.forEach((/** @type {number} */ kind, /** @type {number} */ i) => {
      const k = w.content.kinds[kind];
      const b = /** @type {HTMLButtonElement} */ (el('button', 'tool', toolRow));
      const up =
        k.upgradeFrom >= 0
          ? `<small>upgrade a ${w.content.kinds[k.upgradeFrom].name.toLowerCase()}: ${k.upgradeCost}</small>`
          : '<small>&nbsp;</small>';
      b.innerHTML = `<span class="tname"><kbd>${i + 1}</kbd> ${k.name}</span><span class="price">${k.cost}</span>${up}<small class="fit"></small>`;
      b.onclick = () => app.selectTool(i);
      toolBtns.push(b);
      toolCost.push(k.upgradeFrom >= 0 ? Math.min(k.cost, k.upgradeCost) : k.cost);
      toolFull.push(k.cost);
      toolName.push(k.name);
    });
    const d = /** @type {HTMLButtonElement} */ (el('button', 'tool', toolRow));
    d.innerHTML =
      '<span class="tname"><kbd>X</kbd> Demolish</span><span class="price refund">½</span><small>all back if built today</small><small>rubble: free</small>';
    d.onclick = () => app.selectTool(99);
    toolBtns.push(d);
  }

  function summaryHtml(/** @type {any} */ s) {
    const lost = s.lost.length;
    return `<table class="sum">
      <tr><td>Enemies slain</td><td>${s.kills} / ${s.planned}</td></tr>
      <tr><td>· by towers / keep / Captain / blasts</td><td>${s.killsTower} / ${s.killsKeep} / ${s.killsHero} / ${s.killsBlast}</td></tr>
      <tr><td>Structures lost (rubble)</td><td>${lost}</td></tr>
      <tr><td>Keep damage</td><td>${Math.round(s.keepDamage)}</td></tr>
      <tr><td>HP repaired by the Captain</td><td>${Math.round(s.repaired)}</td></tr>
      <tr><td>Captain fell</td><td>${s.heroFalls}×</td></tr>
      <tr><td>Night length</td><td>${Math.round(s.seconds)} s</td></tr></table>`;
  }

  /** @param {any} w */
  function showPanel(w) {
    const p = w.phase;
    const key = `${p}:${w.night}:${w.log.length}`;
    // (the draft and threat picks re-render the dawn panel)
    const key2 = key + ':' + (w.draft ? w.draft.picked : '') + ':' + (w.threat ? w.threat.picked : '');
    if (key2 === shownPanel) return;
    shownPanel = key2;
    if (p === PHASE.DAWN) {
      const s = w.log[w.log.length - 1];
      const d = w.draft;
      const needPick = d && d.offer.length > 0 && d.picked < 0;
      const threatHtml = threatCards(w);
      const needThreat = threatHtml !== '' && w.threat && w.threat.picked < 0;
      const cards = d
        ? d.offer
            .map((/** @type {number} */ id) => {
              const b = w.content.boons[id];
              const cls = `card ${b.rarity}${d.picked === id ? ' picked' : d.picked >= 0 ? ' dim' : ''}`;
              return `<button class="${cls}" data-boon="${id}"><span class="rar">${b.rarity}</span>
                <span class="cname">${b.name}</span><span class="tags">${b.tags.join(' · ')}</span>
                <span class="ctext">${b.text}</span><i>${b.flavour}</i></button>`;
            })
            .join('')
        : '';
      const go = needPick
        ? 'Choose a boon'
        : needThreat
          ? 'Choose tonight’s road'
          : `Continue to day ${w.night + 1}`;
      panel.className = 'panel dawn';
      panel.innerHTML = `<h2>Dawn after night ${s.night}</h2>
        <div class="dawncols"><div class="dawnsum">${summaryHtml(s)}
        <p>Free dawn repair: <b>${s.repaired}</b> damaged structure${s.repaired === 1 ? '' : 's'} restored. Rubble stays (rebuild at 50%).</p>
        <p>Keep +${Math.round(s.keepHealed)} → <b>${Math.round(s.keepHpAfter)}</b> / ${w.structures[w.keepId].maxHp}. </p>
        <p class="income">Supplies <b>+${s.income.total}</b> = ${s.income.stipend} dawn delivery + ${s.income.loot} loot from kills${s.income.reward ? ` + ${s.income.reward} road reward` : ''} → <b>${w.supplies}</b> to build with on day ${w.night + 1}.</p></div>
        <div class="dawnpick">${cards ? `<h3>Choose a boon <small>it lasts the whole run</small>${w.rerolls > 0 && d && d.picked < 0 ? ` <button class="reroll">Reroll (${w.rerolls})</button>` : ''}</h3><div class="cards">${cards}</div>` : ''}
        ${threatHtml}</div></div>
        <div class="btns"><button class="go" ${needPick || needThreat ? 'disabled' : ''}>${go}</button></div>`;
      panel.querySelectorAll('[data-boon]').forEach((b) => {
        /** @type {HTMLButtonElement} */ (b).onclick = () =>
          app.command({ t: 'draftPick', id: Number(/** @type {HTMLElement} */ (b).dataset.boon) });
      });
      panel.querySelectorAll('[data-threat]').forEach((b) => {
        /** @type {HTMLButtonElement} */ (b).onclick = () =>
          app.command({ t: 'threatPick', card: Number(/** @type {HTMLElement} */ (b).dataset.threat) });
      });
      /** @type {HTMLButtonElement} */ (panel.querySelector('button.go')).onclick = () =>
        app.command({ t: 'continue' });
      const rr = /** @type {HTMLButtonElement|null} */ (panel.querySelector('button.reroll'));
      if (rr) rr.onclick = () => app.command({ t: 'draftReroll' });
    } else if (p === PHASE.VICTORY || p === PHASE.DEFEAT) {
      const win = p === PHASE.VICTORY;
      const rows = w.log
        .map(
          (/** @type {any} */ s) =>
            `<tr><td>${s.night}</td><td>${s.kills}/${s.planned}</td><td>${s.lost.length}</td><td>${Math.round(
              s.keepDamage,
            )}</td><td>${Math.round(s.keepHp)}</td><td>${s.outcome}</td></tr>`,
        )
        .join('');
      panel.className = 'panel end ' + (win ? 'win' : 'loss');
      panel.innerHTML = `<h1>${win ? 'Victory' : 'Defeat'}</h1>
        <p class="sub">${win ? `${w.rules.run.nights} nights held. Tomistan stands.` : `The keep fell on night ${w.night}.`}</p>
        <table class="sum"><tr><th>Night</th><th>Slain</th><th>Lost</th><th>Keep dmg</th><th>Keep HP</th><th></th></tr>${rows}</table>
        <div class="btns"><button class="go" data-a="run">New run</button><button data-a="menu">Main menu</button></div>`;
      panel.querySelectorAll('button').forEach((b) => {
        b.onclick = () => (b.dataset.a === 'menu' ? showMenu() : app.start('run'));
      });
    } else {
      panel.className = 'panel hidden';
    }
  }

  /**
   * "12 Raiders · 4 Bowmen" lines per active route of a night plan.
   * @param {any} w @param {any} plan
   */
  function compositionHtml(w, plan) {
    const keys = w.mapInfo.routeKeys;
    let out = '';
    for (let r = 0; r < keys.length; r++) {
      if (!(plan.routeMask & (1 << r))) continue;
      const parts = [];
      for (let a = 1; a < plan.counts[r].length; a++)
        if (plan.counts[r][a] > 0)
          parts.push(`<b>${plan.counts[r][a]}</b> ${PLURAL[a] || w.content.arch[a].name}`);
      out += `<span><span class="rt">${w.map.routes[keys[r]].name}:</span> ${parts.join(' · ')}</span>`;
    }
    return `<div class="comp">${out}</div>`;
  }

  /** The threat draft cards (docs/12 F6). @param {any} w */
  function threatCards(w) {
    const th = w.threat;
    if (!th) return '';
    const cards = th.cards
      .map((/** @type {any} */ plan, /** @type {number} */ c) => {
        const rw = th.rewards[c];
        const cls = `card road${c === 1 ? ' heavy' : ''}${th.picked === c ? ' picked' : th.picked >= 0 ? ' dim' : ''}`;
        const reward = `+${rw.supplies} supplies${rw.reroll ? ' and a boon reroll' : ''}`;
        return `<button class="${cls}" data-threat="${c}"><span class="rar">${rw.kind} road · ×${(plan.mul / 100).toFixed(2)}</span>
          <span class="cname">${plan.title}</span><span class="tags">New: ${plan.debutText}</span>
          ${compositionHtml(w, plan)}<span class="road">${plan.total} enemies${plan.crowned ? ` · ${plan.crowned} Crowned` : ''}</span>
          <span class="reward">Reward at dawn if you hold: ${reward}</span></button>`;
      })
      .join('');
    return `<h3>Choose tonight’s road <small>night ${th.cards[0].night}: the heavier road pays more</small></h3><div class="cards">${cards}</div>`;
  }

  /** Held boons as chips in the top bar (tooltip = rules text). @param {any} w */
  function heldBoons(w) {
    let key = '';
    for (let b = 0; b < w.boons.length; b++) key += w.boons[b];
    if (key === boonsKey) return;
    boonsKey = key;
    const held = w.content.boons.filter((/** @type {any} */ b) => w.boons[b.id]);
    boonsEl.innerHTML = held
      .map(
        (/** @type {any} */ b) =>
          `<span class="chip ${b.rarity}" title="${b.name}: ${b.text}">${b.name}</span>`,
      )
      .join('');
    show(boonsEl, held.length > 0);
  }

  return {
    /** Red edge pulse (keep or hero hurt). @param {number} amount 0..1 */
    hurt(amount) {
      vigPulse = Math.min(0.9, vigPulse + amount);
    },
    /** Show a coaching hint, or hide it with ''. @param {string} s */
    hint(s) {
      if (s === hintShown) return;
      hintShown = s;
      hintText.innerHTML = s;
      hintBox.classList.toggle('on', s !== '');
    },
    /** Screen point the bounty coins fly to (the Supplies number). */
    coinTarget() {
      const r = supEl.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    },
    /** @param {any} w */
    reset(w) {
      world = w;
      alerts.forEach((a) => {
        a.el.remove();
        a.arrow.remove();
      });
      alerts.length = 0;
      shownPanel = '';
      boonsKey = '';
      tonightKey = '';
      panel.className = 'panel hidden';
      hud.className = 'hud';
      buildTools(w);
      lastUpdate = 0;
    },
    /** @param {string} s */
    toast(s) {
      text(toastEl, s);
      toastEl.classList.add('on');
      toastT = performance.now() + 2200;
    },
    /** @param {string} s */
    banner(s) {
      text(banner, s);
      banner.classList.add('on');
      bannerT = performance.now() + 2600;
    },
    /** @param {string} txt @param {string} icon @param {number} x @param {number} y */
    alert(txt, icon, x, y) {
      // the same alert again refreshes the existing one (and moves it to newest)
      for (let k = 0; k < alerts.length; k++) {
        const a = alerts[k];
        if (a.text === txt) {
          a.t = performance.now() + 6000;
          a.x = x;
          a.y = y;
          alerts.splice(k, 1);
          alerts.push(a);
          alertsEl.appendChild(a.el);
          return;
        }
      }
      // newest wins, at most 3
      if (alerts.length >= 3) {
        const old = /** @type {any} */ (alerts.shift());
        old.el.remove();
        old.arrow.remove();
      }
      const e = el('div', 'alert', alertsEl);
      e.innerHTML = `<b>${icon}</b> ${txt}`;
      const arrow = el('div', 'arrow', arrowsEl, '➤');
      alerts.push({ text: txt, icon, x, y, t: performance.now() + 6000, el: e, arrow });
    },
    /** @param {any} view @param {number} now */
    update(view, now) {
      const w = view.world;
      if (!w || w !== world) return;
      // hurt vignette: pulses decay; a low keep or a low hero keeps a faint glow
      vigPulse = Math.max(0, vigPulse - 0.03);
      const op = Math.min(0.95, vigBase + vigPulse);
      const opQ = Math.round(op * 50) / 50;
      if (opQ !== vigShown) {
        vigShown = opQ;
        vignette.style.opacity = String(opQ);
      }
      if (toastT && now > toastT) {
        toastEl.classList.remove('on');
        toastT = 0;
      }
      if (bannerT && now > bannerT) {
        banner.classList.remove('on');
        bannerT = 0;
      }
      // edge arrows every frame (cheap: ≤ 3)
      const W = window.innerWidth,
        H = window.innerHeight;
      for (let k = alerts.length - 1; k >= 0; k--) {
        const a = alerts[k];
        if (now > a.t) {
          a.el.remove();
          a.arrow.remove();
          alerts.splice(k, 1);
          continue;
        }
        const p = view.project(a.x, a.y);
        const m = 36;
        const inside = p.on && p.x > m && p.x < W - m && p.y > m && p.y < H - m;
        show(a.arrow, !inside);
        if (!inside) {
          let dx = p.x - W / 2,
            dy = p.y - H / 2;
          if (!p.on) {
            dx = -dx;
            dy = -dy;
          }
          const s = Math.min((W / 2 - m) / Math.abs(dx || 1e-6), (H / 2 - m) / Math.abs(dy || 1e-6));
          const ax = W / 2 + dx * s,
            ay = H / 2 + dy * s;
          style(
            a.arrow,
            'transform',
            `translate(${ax.toFixed(0)}px, ${ay.toFixed(0)}px) rotate(${Math.atan2(dy, dx).toFixed(2)}rad)`,
          );
        }
      }
      // cost tag follows the ghost every frame
      const t = view.tool;
      const tagShow = w.phase === PHASE.DAY && t.sel !== -1 && t.tagOn && (t.ghostCount > 0 || t.sel === 99);
      show(tag, tagShow);
      if (tagShow) {
        style(tag, 'transform', `translate(${t.tagX.toFixed(0)}px, ${t.tagY.toFixed(0)}px)`);
        let main,
          sub = '',
          cls = 'costtag';
        if (t.sel === 99) {
          if (t.count === 0) main = 'Nothing to remove';
          else {
            main = `Remove ${t.count}`;
            sub = t.refund > 0 ? `+${t.refund} supplies back` : 'rubble: free to clear';
            cls += ' refund';
          }
        } else {
          const name = toolName[t.sel];
          const verb =
            t.action === 'upgrade' ? 'Upgrade to ' + name : t.action === 'rebuild' ? 'Rebuild ' + name : name;
          if (t.count === 0) {
            main = name;
            sub = t.reason || 'Cannot build here';
            cls += ' bad';
          } else {
            main = `${verb} ×${t.count}  ·  ${t.cost}`;
            if (t.cost <= w.supplies) sub = `${w.supplies - t.cost} supplies left`;
            else {
              sub = `need ${t.cost}, have ${w.supplies}${t.affordable > 0 ? ` · ${t.affordable} will be built` : ''}`;
              cls += ' bad';
            }
            if (t.reason && t.count > 0) sub += ` · some tiles: ${t.reason.toLowerCase()}`;
          }
        }
        text(tagMain, main);
        text(tagSub, sub);
        if (tag.className !== cls) tag.className = cls;
      }
      if (now - lastUpdate < 100) return;
      lastUpdate = now;
      const perf = w.phase === PHASE.PERF;
      const day = w.phase === PHASE.DAY;
      const night = w.phase === PHASE.NIGHT;
      text(supEl, String(w.supplies));
      text(
        supSub,
        night ? `+${w.loot} loot tonight` : day ? `+${w.rules.run.dawnSupplies} + loot at next dawn` : '',
      );
      show(resBox, !perf);
      const phaseName = perf
        ? `Perf scene · ${w.units.pool.count} units · click to place/remove blocks`
        : day
          ? `Day ${w.night} of ${w.rules.run.nights} · build, then sound the horn`
          : night
            ? `Night ${w.night} of ${w.rules.run.nights}${view.clock.tactical ? ' · tactical (½ speed)' : ''}`
            : w.phase === PHASE.DAWN
              ? `Dawn ${w.night}`
              : w.phase === PHASE.VICTORY
                ? 'Victory'
                : 'Defeat';
      text(phaseEl, phaseName + (view.clock.debugSpeed !== 1 ? ` · ×${view.clock.debugSpeed}` : ''));
      const k = w.structures[w.keepId];
      {
        const kf = k.hp / k.maxHp;
        const hu = w.hero.unit;
        const hf = night && hu >= 0 && !w.hero.down ? w.units.hp[hu] / w.units.maxHp[hu] : 1;
        vigBase = (kf < 0.35 ? (0.35 - kf) * 0.9 : 0) + (hf < 0.3 ? (0.3 - hf) * 1.2 : 0);
      }
      show(keepBox, !perf);
      style(keepFill, 'width', `${((100 * Math.max(0, k.hp)) / k.maxHp).toFixed(1)}%`);
      text(keepText, `${Math.max(0, Math.ceil(k.hp))} / ${k.maxHp}`);
      const d = w.director;
      show(enemyEl, night);
      if (night) text(enemyEl, `Enemies: ${w.enemiesAlive} alive · ${d.n - d.next} to come`);

      show(build, day);
      if (day) {
        const t = view.tool;
        for (let i = 0; i < toolBtns.length; i++) {
          const demo = i === toolBtns.length - 1;
          const sel = demo ? t.sel === 99 : t.sel === i;
          const cant = !demo && w.supplies < toolCost[i];
          const c = 'tool' + (sel ? ' sel' : '') + (cant ? ' cant' : '');
          if (toolBtns[i].className !== c) toolBtns[i].className = c;
          if (!demo) {
            const fit = /** @type {HTMLElement} */ (toolBtns[i].querySelector('.fit'));
            text(fit, cant ? 'not enough' : `${Math.floor(w.supplies / toolFull[i])} affordable`);
          }
        }
        let line;
        if (t.sel === 99) line = 'Click or drag over structures to remove them. Rubble is cleared for free.';
        else if (t.sel >= 0)
          line =
            'Click to place, drag to lay a line. Release to build. The orange path lines preview where enemies will go.';
        else
          line =
            'Pick something to build (1–4). Orange lines: enemy paths. Red ring: where they will break in.';
        text(costLine, line);
      }
      show(heroBar, night);
      if (night) {
        const u = w.units;
        const h = w.hero;
        const i = h.unit;
        const hpF = h.down ? 0 : u.hp[i] / u.maxHp[i];
        style(heroFill, 'width', `${(100 * hpF).toFixed(1)}%`);
        text(heroText, h.down ? `down · ${Math.ceil(h.downT)} s` : `${Math.ceil(u.hp[i])} / ${u.maxHp[i]}`);
        const sw = w.content.hero.abilities.shieldWall;
        const cdF = h.shieldT > 0 ? 1 : Math.max(0, h.shieldCd) / sw.cooldown;
        style(abilityCd, 'width', `${(100 * (1 - cdF)).toFixed(0)}%`);
        ability.className =
          h.shieldT > 0 ? 'ability active' : h.shieldCd > 0 ? 'ability cooling' : 'ability ready';
        const rl = w.content.hero.abilities.rally;
        const rF = h.rallyT > 0 ? 1 : Math.max(0, h.rallyCd) / rl.cooldown;
        style(rallyCdEl, 'width', `${(100 * (1 - rF)).toFixed(0)}%`);
        rallyEl.className =
          h.rallyT > 0 ? 'ability active' : h.rallyCd > 0 ? 'ability cooling' : 'ability ready';
        text(
          nightHint,
          h.repairing
            ? 'Repairing…'
            : h.repairOn
              ? 'Stand next to a damaged wall to repair'
              : 'Hold E by a damaged wall to repair',
        );
      }
      text(
        help,
        day
          ? 'H: horn · X: demolish · Esc: cancel/pause'
          : night
            ? 'Space: attack · Q: Shield Wall · R: Rally · E: repair · Shift: tactical · Esc: pause'
            : '',
      );
      showPanel(w);
      heldBoons(w);
      show(tonightEl, day && !!w.tonight);
      if (day && w.tonight) {
        const pl = w.tonight;
        const key = `${w.night}:${pl.cost}:${pl.mul}`;
        if (key !== tonightKey) {
          tonightKey = key;
          tonightEl.innerHTML = `<div class="tt">Tonight · night ${w.night}: <b>${pl.title}</b></div>
            <div class="new">New: ${pl.debutText}</div>${compositionHtml(w, pl)}
            <div class="road">${pl.total} enemies${pl.crowned ? ` · ${pl.crowned} Crowned elite` : ''}${w.roadReward ? ` · ${w.roadReward.kind} road: +${w.roadReward.supplies}${w.roadReward.reroll ? ' and a reroll' : ''} at dawn if you hold` : ''}</div>`;
        }
      }
      pause.className = view.clock.paused ? 'pause' : 'pause hidden';
    },
  };
}
