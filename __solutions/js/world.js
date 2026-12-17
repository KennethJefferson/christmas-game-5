window.Winter = (() => {
  const maps = [
    [
      "Pine Hollow",
      [
        [0, 230],
        [225, 230],
        [225, 510],
        [455, 510],
        [455, 185],
        [680, 185],
        [680, 530],
        [865, 530],
        [865, 330],
      ],
      [
        [115, 310],
        [148, 155],
        [300, 303],
        [150, 440],
        [310, 430],
        [384, 590],
        [382, 222],
        [530, 263],
        [530, 450],
        [607, 110],
        [755, 251],
        [604, 500],
        [770, 452],
        [792, 601],
      ],
    ],
    [
      "Frostfall",
      [
        [0, 490],
        [180, 490],
        [180, 175],
        [400, 175],
        [400, 405],
        [620, 405],
        [620, 590],
        [840, 590],
        [840, 200],
      ],
      [
        [95, 405],
        [241, 565],
        [105, 231],
        [258, 252],
        [326, 446],
        [325, 322],
        [482, 245],
        [540, 329],
        [474, 480],
        [550, 575],
        [700, 510],
        [766, 352],
        [705, 650],
        [756, 177],
      ],
    ],
  ];
  // Name, cost, radius, shot interval, damage, description
  const types = [
    ["Snowball", 65, 139, 0.38, 11, "Fast hits push enemies back."],
    ["Candy Prism", 100, 145, 0.1, 4.6, "Peppermint beams pierce armor."],
    ["Hot Cocoa", 85, 135, 1.65, 16, "Cocoa pools slow groups by 48%."],
    ["Ornament", 125, 215, 2.15, 68, "Lobs explosive ornaments at groups."],
    [
      "Jingle Bell",
      90,
      160,
      0,
      0,
      "Boosts nearby range and speed. Kills earn extra coins. Bells do not stack.",
    ],
  ];
  const foes = {
    runner: [50, 84, 7],
    guard: [168, 51, 14],
    bat: [44, 138, 8],
    snow: [113, 61, 10],
    mini: [26, 100, 3],
    boss: [4700, 37, 250],
  };
  const waves = [
    "rrrrrrrr",
    "rrbrrbrrbr",
    "rgrrgrrgrrg",
    "bbbsrrbsrrbs",
    "gbsgrbgsrrbsg",
    "ssbbggssbbggss",
    "ggbsggbsggbsggbs",
    "bbssgbbssgbbssgbbssg",
    "gsgbsggbsggbsggbsggbsg",
    "gbsgbsKbbssggbbssgg",
  ];
  const names = { r: "runner", g: "guard", b: "bat", s: "snow", K: "boss" };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const radius = (t) => types[t.kind][2] + (t.level - 1) * 14;
  function create(index, sound) {
    const [name, path, pads] = maps[index];
    const points = [];
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1],
        [u, v] = path[i],
        len = Math.hypot(u - x, v - y);
      for (let j = 0; j < len; j++)
        points.push({ x: x + ((u - x) * j) / len, y: y + ((v - y) * j) / len });
    }
    const g = {
      name,
      index,
      path,
      points,
      pads: pads.map(([x, y]) => ({ x, y })),
      enemies: [],
      effects: [],
      gold: 240,
      hp: 15,
      wave: 0,
      kills: 0,
      earned: 0,
      time: 0,
      cool: 0,
      wait: 0,
      queue: "",
      spawn: 0,
      over: "",
    };
    const towers = () => g.pads.filter((t) => t.level);
    function aura(p) {
      return Math.max(
        0,
        ...towers()
          .filter((t) => t.kind === 4 && dist(t, p) <= radius(t))
          .map((t) => t.level),
      );
    }
    g.range = (t) => radius(t) * (t.kind === 4 ? 1 : 1 + 0.09 * aura(t));
    function effect(type, p, life, extra = {}) {
      g.effects.push({ type, x: p.x, y: p.y, life, total: life, ...extra });
    }
    function earn(value, p) {
      g.gold += value;
      g.earned += value;
      effect("coin", p, 0.85, { value });
    }
    g.call = () => {
      if (g.wave === 10 || g.queue || g.enemies.length) return;
      if (g.wait) earn(Math.ceil(g.wait * 3), { x: 90, y: 160 });
      g.wait = 0;
      g.queue = waves[g.wave++];
      g.spawn = 0;
      sound("wave");
    };
    function spawn(kind, d = 0) {
      const [hp, speed, reward] = foes[kind],
        max = hp * (kind === "boss" ? 1 : 1 + 0.135 * (g.wave - 1));
      g.enemies.push({
        kind,
        hp: max,
        max,
        speed,
        reward,
        d,
        ...points[d],
        slow: 0,
        flash: 0,
      });
    }
    g.strike = (p) => {
      if (g.cool || !g.enemies.length) return;
      g.cool = 25;
      sound("strike");
      effect("sleigh", p, 1.6);
      for (let i = -2; i <= 2; i++)
        effect("gift", { x: p.x + i * 64, y: p.y }, 0.8 + i * 0.08, {
          damage: 185,
          r: 100,
        });
    };
    function hit(e, amount, pierce = false) {
      e.hp -= amount * (e.kind === "guard" && !pierce ? 0.55 : 1);
      e.flash = 0.08;
      if (e.hp > 0) return;
      g.enemies.splice(g.enemies.indexOf(e), 1);
      g.kills++;
      earn(e.reward + aura(e) * 2, e);
      if (e.kind === "snow") {
        spawn("mini", Math.max(0, Math.floor(e.d) - 12));
        spawn("mini", Math.floor(e.d));
      }
      if (e.kind === "boss") {
        sound("win");
        effect("stars", e, 2);
      }
    }
    function fire(t) {
      const targets = g.enemies.filter((e) => dist(e, t) <= g.range(t));
      if (!targets.length) return;
      const rank = (e) => [e.d, e.hp, -dist(e, t)][t.priority];
      const e = targets.reduce((a, b) => (rank(a) > rank(b) ? a : b));
      const k = t.kind,
        damage = types[k][4] * [0, 1, 1.85, 3.15][t.level];
      t.timer = types[k][3] / (1 + 0.23 * aura(t));
      t.kick = 0.13;
      if (k < 2) {
        effect(k ? "beam" : "bolt", e, 0.11, { from: t });
        if (!k) {
          if (e.kind !== "boss") e.d = Math.max(0, e.d - 4);
          sound("pop");
        }
        hit(e, damage, k === 1);
      } else {
        const aim =
          points[
            Math.min(
              points.length - 1,
              Math.floor(e.d + e.speed * (e.slow ? 0.15 : 0.34)),
            )
          ];
        effect(k === 2 ? "cocoa" : "shell", aim, 0.38, {
          from: t,
          damage,
          r: k === 2 ? 62 : 76,
        });
      }
    }
    g.tick = (dt) => {
      g.time += dt;
      g.cool = Math.max(0, g.cool - dt);
      if (g.over) return;
      if (g.wait && (g.wait -= dt) <= 0) {
        g.wait = 0;
        g.call();
      }
      if (g.queue && (g.spawn -= dt) <= 0) {
        spawn(names[g.queue[0]]);
        g.queue = g.queue.slice(1);
        g.spawn = 0.87 - 0.043 * g.wave;
      }
      for (const f of [...g.effects]) {
        f.life -= dt;
        if (f.type === "pool")
          for (const e of g.enemies) if (dist(e, f) < f.r) e.slow = 0.38;
        if (f.life > 0) continue;
        g.effects.splice(g.effects.indexOf(f), 1);
        if (f.damage) {
          if (f.type === "cocoa") effect("pool", f, 2.6, { r: f.r });
          else sound("boom");
          effect("blast", f, 0.35, { r: f.r });
          for (const e of [...g.enemies])
            if (dist(e, f) < f.r) hit(e, f.damage, true);
        }
      }
      for (const e of [...g.enemies]) {
        e.slow = Math.max(0, e.slow - dt);
        e.flash -= dt;
        e.d += e.speed * dt * (e.slow ? 0.52 : 1);
        if (e.d >= points.length) {
          g.enemies.splice(g.enemies.indexOf(e), 1);
          g.hp = Math.max(
            0,
            g.hp - (e.kind === "boss" ? 15 : e.kind === "guard" ? 2 : 1),
          );
          if (!g.hp) {
            g.over = "Defeat";
            sound("loss");
            return;
          }
        } else Object.assign(e, points[Math.floor(e.d)]);
      }
      for (const t of towers()) {
        t.kick -= dt;
        if (t.kind !== 4 && (t.timer -= dt) <= 0) fire(t);
      }
      if (g.wave && !g.wait && !g.queue && !g.enemies.length) {
        earn(40, { x: 450, y: 325 });
        if (g.wave === 10) {
          g.over = "Victory";
          sound("win");
        } else g.wait = 8;
      }
    };
    return g;
  }
  return { maps, types, create, dist };
})();
