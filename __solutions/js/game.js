(() => {
  const W = window.Winter,
    $ = (id) => document.getElementById(id),
    canvas = document.querySelector("canvas");
  let g,
    index = 0,
    pad,
    preview,
    aiming,
    aim,
    paused,
    speed,
    best = 0,
    audio,
    sound = true,
    music = false,
    note = 0;
  try {
    best = Number(localStorage.getItem("winterwatch")) || 0;
  } catch (_) {}
  function unlock() {
    if (!window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
  }
  for (const event of ["pointerdown", "keydown"])
    window.addEventListener(event, unlock, true);
  function tone(hz, delay = 0, volume = 0.05, length = 0.24) {
    if (!audio) return;
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + delay;
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + length);
  }
  function play(key) {
    if (!sound) return;
    const notes = {
      build: [523, 784, 1047],
      pop: [300],
      boom: [78, 49],
      wave: [392, 523],
      strike: [1319, 1760, 1319, 1760, 2093],
      win: [523, 659, 784, 1047, 1568],
      loss: [392, 330, 262, 196],
    };
    notes[key].forEach((n, i) =>
      tone(
        n,
        i * 0.105,
        key === "pop" ? 0.024 : 0.09,
        key === "boom" ? 0.65 : 0.28,
      ),
    );
  }
  setInterval(() => {
    if (music && !paused) {
      let n = [
        659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659, 0, 0, 0,
      ][note++ % 16];
      if (n) tone(n, 0, 0.028, 0.45);
    }
  }, 290);
  $("sound").onclick = () => {
    $("sound").textContent = (sound = !sound) ? "Sound on" : "Sound off";
    play("build");
  };
  $("music").onclick = () => {
    $("music").textContent = (music = !music) ? "Music on" : "Music off";
  };
  function choose() {
    $("map").textContent = W.maps[index][0];
  }
  $("prev").onclick = $("next").onclick = () => {
    index = 1 - index;
    choose();
  };
  function screen(home) {
    g = home ? null : W.create(index, play);
    paused = false;
    speed = 1;
    pad = preview = aim = aiming = null;
    $("title").hidden = !home;
    $("hud").hidden = home;
    $("modal").hidden = true;
    W.background(g);
    if (g) {
      $("village").textContent = g.name;
      $("speed").textContent = "1×";
      panel();
      hud();
    }
  }
  $("home").onclick = () => screen(true);
  $("restart").onclick = $("start").onclick = () => screen(false);
  $("speed").onclick = () => {
    $("speed").textContent = (speed = 3 - speed) + "×";
  };
  function summary() {
    $("modal").hidden = false;
    $("resume").hidden = !!g.over;
    document.querySelector("h2").textContent = g.over || "Paused";
    const cleared =
      g.wave - Number(!!(g.over === "Defeat" || g.queue || g.enemies.length));
    const score = cleared * 500 + g.kills * 10 + g.hp * 20;
    if (g.over && score > best) {
      best = score;
      try {
        localStorage.setItem("winterwatch", best);
      } catch (_) {}
    }
    $("stats").innerHTML = g.over
      ? "Waves cleared " +
        cleared +
        " / 10<br>Enemies defeated " +
        g.kills +
        "<br>Gold earned " +
        g.earned +
        "<br>Score " +
        score +
        " · Best " +
        best
      : "P to resume · R to restart<br>M for sound · N for music";
  }
  $("pause").onclick = $("resume").onclick = () => {
    if (paused) {
      paused = false;
      $("modal").hidden = true;
    } else {
      paused = true;
      summary();
    }
  };
  $("send").onclick = () => {
    g.call();
    hud();
  };
  $("strike").onclick = () => {
    aiming = !aiming;
    pad = preview = aim = null;
    panel();
    hud();
  };
  const priorities = ["First", "Strong", "Close"];
  function hint(text) {
    $("hint").textContent = text;
  }
  function panel() {
    const el = $("panel");
    preview = pad?.kind;
    if (pad?.level) {
      const [name, cost, , , , desc] = W.types[pad.kind],
        price = Math.round(cost * pad.level * 0.85),
        refund = Math.floor(pad.spent * 0.7);
      el.innerHTML =
        "<h3>" +
        name +
        " · Lv " +
        pad.level +
        "</h3><span>Range " +
        Math.round(g.range(pad)) +
        "</span><button id='upgrade'></button><button id='priority'>Target · " +
        priorities[pad.priority] +
        "</button><button id='sell'>Sell +" +
        refund +
        "</button>";
      $("upgrade").textContent =
        pad.level === 3 ? "Max level" : "Upgrade · " + price;
      $("upgrade").disabled = pad.level === 3;
      $("upgrade").onclick = () => {
        if (g.gold < price)
          return hint("Need " + (price - g.gold) + " more coins.");
        g.gold -= price;
        pad.spent += price;
        pad.level++;
        play("build");
        panel();
      };
      $("priority").hidden = pad.kind === 4;
      $("priority").onclick = () => {
        pad.priority = (pad.priority + 1) % 3;
        panel();
      };
      $("sell").onclick = () => {
        g.gold += refund;
        pad.level = 0;
        pad.kind = null;
        panel();
      };
      hint(desc);
      return;
    }
    el.innerHTML = "<h3>" + (pad ? "Build a tower" : "Tower shop") + "</h3>";
    W.types.forEach(([name, cost, , , , desc], kind) => {
      const b = document.createElement("button");
      b.className = "build";
      b.innerHTML =
        '<canvas width="100" height="100"></canvas>' +
        name +
        '<span class="cost">' +
        cost +
        "</span>";
      W.icon(b.firstChild, kind);
      b.onmouseenter = () => {
        if (!aiming) {
          preview = kind;
          hint(desc);
        }
      };
      b.onclick = () => {
        if (!pad) return hint("Choose a + pad on the snow first.");
        if (g.gold < cost)
          return hint("Need " + (cost - g.gold) + " more coins.");
        g.gold -= cost;
        Object.assign(pad, {
          kind,
          level: 1,
          priority: 0,
          timer: 0,
          spent: cost,
          kick: 0,
        });
        play("build");
        panel();
      };
      el.append(b);
    });
    hint(
      aiming
        ? "Click the lane to drop gifts. Esc cancels."
        : pad
          ? "Hover to preview range. Click to build."
          : "Select a + pad, then choose a tower.",
    );
  }
  let lastHud;
  function hud() {
    const state = [
      g.wave,
      g.hp,
      g.gold,
      Math.ceil(g.wait * 3),
      Math.ceil(g.cool),
      !!g.queue,
      !!g.enemies.length,
      aiming,
    ].join();
    if (lastHud === state) return;
    lastHud = state;

    $("wave").textContent = "Wave " + g.wave + " / 10";
    $("hp").textContent = "♥ " + g.hp;
    $("cash").textContent = "● " + g.gold;
    $("send").disabled = !!(g.queue || g.enemies.length || g.wave === 10);
    $("send").textContent = g.wait
      ? "Next wave +" + Math.ceil(g.wait * 3) + " · " + Math.ceil(g.wait) + "s"
      : $("send").disabled
        ? "Wave in progress"
        : "Next wave ▶";
    $("strike").disabled = !!g.cool || !g.enemies.length;
    $("strike").textContent = g.cool
      ? "Sleigh · " + Math.ceil(g.cool) + "s"
      : aiming
        ? "Cancel strike"
        : "Sleigh strike · Space";
    if (aiming && !g.enemies.length) {
      aiming = false;
      aim = null;
      panel();
    }
  }
  function mouse(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * 1200) / rect.width,
      y: ((e.clientY - rect.top) * 720) / rect.height,
    };
  }
  function nearest(p) {
    return g.points.reduce((a, b) => (W.dist(a, p) < W.dist(b, p) ? a : b));
  }
  canvas.onmousemove = (e) => {
    if (!g) return;
    const p = mouse(e);
    if (aiming) aim = nearest(p);
    canvas.style.cursor = aiming
      ? "crosshair"
      : g.pads.some((t) => W.dist(t, p) < 30)
        ? "pointer"
        : "default";
  };
  canvas.onclick = (e) => {
    if (!g || paused || g.over) return;
    const p = mouse(e);
    if (aiming) {
      g.strike(nearest(p));
      aiming = false;
      aim = null;
    } else pad = g.pads.find((t) => W.dist(t, p) < 30);
    panel();
  };
  window.onkeydown = (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === "m" || k === "n") return $(k === "m" ? "sound" : "music").click();
    if (!g) return;
    if (k === " ") e.preventDefault();
    if (k === "r") return screen(false);
    if (g.over) return;
    if (k === "escape" && aiming && !paused) return $("strike").click();
    if (k === "p" || k === "escape") return $("pause").click();
    if (paused) return;
    if (k === "f") $("speed").click();
    if (k === " " && g.enemies.length && !g.cool) {
      g.strike(g.enemies.reduce((a, b) => (a.d > b.d ? a : b)));
      aiming = false;
      aim = null;
      panel();
    }
  };
  let last = performance.now(),
    time = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!paused) {
      time += dt;
      if (g?.over) g.effects = g.effects.filter((f) => (f.life -= dt) > 0);
      if (g && !g.over) {
        for (let i = 0; i < speed && !g.over; i++) g.tick(dt);
        hud();
        if (g.over) summary();
      }
      W.draw(g, time, pad, preview, aim);
    }
    requestAnimationFrame(frame);
  }
  window.onresize = () => {
    W.background(g);
    W.draw(g, time, pad, preview, aim);
  };
  choose();
  screen(true);
  requestAnimationFrame(frame);
})();
