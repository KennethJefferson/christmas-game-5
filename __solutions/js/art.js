(() => {
  const W = window.Winter,
    canvas = document.querySelector("canvas");
  let c, back, seed;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ice = "#f2fcff",
    ink = "#102844",
    gold = "#ffd26b",
    red = "#db3841";
  function box(x, y, w, h, color, r = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function dot(x, y, r, color, h = r) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, 7);
    c.fill();
  }
  function line(coords, color, width = 1, fill = false) {
    c.beginPath();
    c.lineJoin = c.lineCap = "round";
    c.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2)
      c.lineTo(coords[i], coords[i + 1]);
    if (fill) {
      c.fillStyle = color;
      c.fill();
    } else {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function at(x, y, s, draw) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    draw();
    c.restore();
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    dot(x, y, r, g);
  }
  function gradient(y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function star(x, y, r, color = gold) {
    at(x, y, r, () =>
      line(
        [
          0, -1, 0.2, -0.2, 0.8, 0, 0.2, 0.2, 0, 1, -0.2, 0.2, -0.8, 0, -0.2,
          -0.2,
        ],
        color,
        1,
        true,
      ),
    );
  }
  function tree(x, y, s, lights = false) {
    at(x, y, s, () => {
      dot(0, 0, 31, "#243f7744", 8);
      box(-5, -24, 10, 24, "#563744");
      for (let i = 0; i < 4; i++) {
        let w = 34 - i * 5,
          b = -9 - i * 18;
        line(
          [-w, b, 0, b - 48, w, b, w * 0.4, b - 3, 0, b + 5, -w * 0.5, b - 2],
          "#103850",
          1,
          true,
        );
        line(
          [
            -w,
            b - 7,
            0,
            b - 48,
            w,
            b - 7,
            w * 0.5,
            b - 10,
            0,
            b - 4,
            -w * 0.6,
            b - 11,
          ],
          "#328088",
          1,
          true,
        );
        line(
          [
            -w + 2,
            b - 10,
            0,
            b - 49,
            w - 2,
            b - 10,
            w * 0.45,
            b - 16,
            w * 0.18,
            b - 11,
            -w * 0.25,
            b - 18,
            -w * 0.65,
            b - 11,
          ],
          "#b1d6f6",
          1,
          true,
        );
        line(
          [-w + 2, b - 10, 0, b - 49, 5, b - 29, -w * 0.33, b - 20],
          ice,
          1,
          true,
        );
        if (lights)
          for (let j = -2; j <= 2; j++) {
            let a = j * w * 0.33,
              d = b - Math.abs(j) * 3;
            glow(a, d, 9, "#ffb438");
            dot(a, d, 2.1, j % 2 ? gold : "#ff5141");
          }
      }
      if (lights) {
        glow(0, -113, 22, "#ffb834");
        star(0, -113, 12);
      }
    });
  }
  function house(x, y, s, gate = false) {
    at(x, y, s, () => {
      dot(0, 1, 76, "#39528866", 15);
      box(-53, -66, 106, 68, "#713641", 4);
      for (let i = -58; i < 0; i += 9) box(-51, i, 102, 6, "#a74e3c");
      box(26, -106, 16, 43, "#80404c");
      box(22, -109, 24, 8, ice, 4);
      line([-64, -53, 0, -110, 64, -53], ink, 17);
      line([-54, -54, 0, -105, 54, -54], "#883739", 1, true);
      line([-66, -60, 0, -117, 66, -60], "#b0d4f6", 16);
      line([-66, -65, 0, -121, 66, -65], ice, 11);
      for (let i = -5; i <= 5; i++) {
        let b = -102 + Math.abs(i) * 10;
        glow(i * 11, b, 9, "#ffad37");
        dot(i * 11, b, 2.5, i % 2 ? gold : "#ff6350");
      }
      box(-17, -49, 34, 51, ink, 12);
      box(-13, -45, 26, 47, gate ? gold : "#592738", 10);
      for (let a of [-35, 35]) {
        box(a - 12, -42, 24, 30, ink, 3);
        box(a - 9, -39, 18, 24, "#ffbe51");
        glow(a, -28, 34, "#ffad34bd");
        box(a - 1, -40, 2, 26, "#933f29");
        box(a - 10, -29, 20, 2, "#933f29");
        box(a - 14, -16, 28, 5, ice, 3);
      }
      dot(0, -69, 12, "#164f41");
      dot(0, -69, 6, gold);
      dot(0, -60, 4, red);
      if (gate) glow(0, -16, 58, "#ffdc65ca");
      box(-58, -3, 42, 8, ice, 4);
      box(16, -3, 42, 8, ice, 4);
    });
  }
  function lamp(x, y, s) {
    at(x, y, s, () => {
      box(-3, -42, 6, 42, ink);
      box(-8, -4, 16, 6, ink, 2);
      box(-9, -57, 18, 21, ink, 3);
      box(-6, -54, 12, 15, gold);
      box(-11, -60, 22, 6, ice, 3);
      glow(0, -45, 42, "#ffbd32cd");
      dot(0, -46, 4, "#fffbd3", 7);
    });
  }
  function title() {
    box(0, 0, 1200, 720, gradient(0, 540, "#081836", "#1c4774", "#cc9ab0"));
    for (let i = 0; i < 310; i++) {
      const x = rand() * 1200,
        y = rand() * 400;
      if (i % 13) dot(x, y, rand() * 1.4, ice);
      else star(x, y, 4, ice);
    }
    glow(928, 154, 203, "#fff9d982");
    dot(928, 154, 73, "#fff5cd");
    for (let i = 0; i < 3; i++) {
      for (let x = -150; x < 1350; x += 120) {
        let y = 210 + i * 80 + rand() * 90;
        line(
          [x - 245, 550, x - 75, y + 65, x, y, x + 200, 550],
          ["#6585a8", "#365882", "#203f68"][i],
          1,
          true,
        );
        line(
          [
            x - 75,
            y + 65,
            x,
            y,
            x + 48,
            y + 84,
            x + 9,
            y + 47,
            x - 7,
            y + 63,
            x - 8,
            y + 30,
          ],
          "#bbd6ec88",
          1,
          true,
        );
      }
    }
    for (let x = 0; x < 1250; x += 14) tree(x, 514, 0.55 + rand() * 0.8);
    dot(670, 690, 1050, "#96bde5", 221);
    house(628, 508, 0.74);
    house(1135, 488, 1.15);
    house(776, 492, 1);
    dot(950, 717, 830, "#c1def6", 224);
    house(939, 553, 2.17, true);
    tree(761, 569, 2.25, true);
    tree(1121, 552, 2.9, true);
    dot(1060, 779, 650, "#ebf9ff", 211);
    line([930, 559, 975, 587, 871, 651, 942, 730], "#95b6df", 51);
    lamp(834, 638, 2.2);
    lamp(1033, 594, 1.45);
    tree(1201, 719, 3.5);
    tree(625, 700, 2.1);
    const shade = c.createLinearGradient(0, 0, 810, 0);
    shade.addColorStop(0, "#061731de");
    shade.addColorStop(0.65, "#10294dbf");
    shade.addColorStop(1, "transparent");
    box(0, 0, 1200, 720, shade);
    tree(29, 742, 2.3, true);
    tree(132, 768, 1.7);
  }
  function village(g) {
    box(0, 0, 1200, 720, gradient(0, 720, "#90badd", "#ddf4ff"));
    for (let i = 0; i < 490; i++)
      dot(rand() * 950, rand() * 720, rand() * 25, "#ffffff35", rand() * 7);
    const lane = g.path.flat();
    for (const [w, color] of [
      [84, "#679bc5"],
      [78, ice],
      [65, "#ad99a0"],
      [60, "#dac7ba"],
    ])
      line(lane, color, w);
    for (let i = 0; i < g.points.length; i += 11) {
      const p = g.points[i];
      dot(p.x + rand() * 39 - 20, p.y + rand() * 39 - 20, 6, "#98767540", 4);
    }
    for (let i = 60; i < g.points.length - 100; i += 300) {
      const p = g.points[i],
        q = g.points[i + 1];
      at(p.x, p.y, 1, () => {
        c.rotate(Math.atan2(q.y - p.y, q.x - p.x));
        line([-5, -8, 4, 0, -5, 8], "#fff9e4", 4);
      });
    }
    const end = g.points.at(-1);
    const props = [];
    for (let y = 110; y < 770; y += 50)
      for (let x = 5; x < 960; x += 48) {
        const p = { x: x + rand() * 25, y: y + rand() * 23 };
        if (
          rand() < 0.31 ||
          W.dist(p, end) < 125 ||
          g.pads.some((t) => W.dist(t, p) < 64) ||
          g.points.some((q, i) => i % 16 === 0 && W.dist(q, p) < 69)
        )
          continue;
        props.push(p);
      }
    for (const p of props) tree(p.x, p.y, 0.55 + rand() * 0.52, rand() < 0.18);
    for (const [x, y] of g.index
      ? [
          [88, 662],
          [517, 192],
          [339, 640],
        ]
      : [
          [83, 587],
          [314, 166],
          [551, 650],
        ])
      house(x, y, 0.81);
    house(end.x, end.y, 1.08, true);

    for (const [x, y] of g.index
      ? [
          [43, 449],
          [441, 353],
          [778, 551],
        ]
      : [
          [45, 189],
          [412, 466],
          [814, 491],
        ])
      lamp(x, y, 0.88);
  }
  W.background = (g) => {
    seed = 371;
    const scale = Math.max(
      1,
      (window.devicePixelRatio * canvas.clientWidth) / 1200,
    );
    back = document.createElement("canvas");
    canvas.width = back.width = Math.round(1200 * scale);
    canvas.height = back.height = Math.round(720 * scale);
    c = back.getContext("2d");
    c.scale(scale, scale);
    if (g) village(g);
    else title();
    c = canvas.getContext("2d");
    c.scale(scale, scale);
  };

  function label(value, x, y, size, color = ice) {
    c.font = "bold " + size + "px Segoe UI";
    c.textAlign = "center";
    c.lineWidth = 3;
    c.strokeStyle = ink;
    c.strokeText(value, x, y);
    c.fillStyle = color;
    c.fillText(value, x, y);
  }
  function tower(k) {
    dot(0, 10, 22, ink, 10);
    box(-22, 0, 44, 11, "#506886");
    dot(0, 0, 22, "#96adbe", 10);
    if (k === 0) {
      dot(0, -7, 18, "#458fc0");
      dot(0, -12, 15, ice);
      dot(6, -16, 11, ink);
      dot(7, -17, 7, "#85dffe");
    }
    if (k === 1) {
      line([-7, 2, -7, -23, 0, -30, 9, -28, 13, -20], ink, 16);
      line([-7, 2, -7, -23, 0, -30, 9, -28, 13, -20], ice, 12);
      for (let i = 0; i < 3; i++) line([-11, -i * 9, -3, -5 - i * 9], red, 5);
      dot(12, -23, 6, red);
    }
    if (k === 2) {
      dot(0, -6, 21, ink, 16);
      dot(0, -14, 22, gold, 10);
      dot(0, -14, 19, "#853c24", 7);
      for (let i = -1; i <= 1; i++) box(i * 10 - 4, -21 + i, 8, 7, ice, 2);
    }
    if (k === 3) {
      box(-5, -31, 10, 12, gold);
      dot(0, -10, 20, "#892542");
      dot(0, -13, 18, red);
      star(-7, -20, 7, ice);
      line([-16, -6, 0, -2, 16, -6], gold, 4);
    }
    if (k === 4) {
      dot(0, 3, 6, "#b56623");
      dot(0, -12, 16, gold, 19);
      box(-21, -6, 42, 9, "#efa22d", 4);
      star(-6, -16, 7, ice);
      dot(-7, -28, 7, red);
      dot(7, -28, 7, red);
    }
  }
  W.icon = (el, k) => {
    const old = c;
    c = el.getContext("2d");
    at(50, 63, 1.8, () => tower(k));
    c = old;
  };
  function enemy(e, time) {
    const k = e.kind;
    dot(0, 12, 18, "#21396544", 6);
    if (k === "runner") {
      for (let i of [-1, 1]) {
        line([0, 0, i * 12, -4], "#984225", 7);
        line([0, 0, i * 6, 11 + i * Math.sin(time * 16) * 3], "#984225", 8);
      }
      dot(0, -11, 12, "#8d4024");
      dot(0, -12, 10, "#df853b");
      dot(0, 1, 3, red);
    } else if (k === "guard") {
      box(-11, -7, 22, 22, red, 3);
      box(-10, -19, 20, 16, "#ffc899");
      box(-13, -30, 26, 16, ink, 3);
      box(-14, -17, 28, 4, gold);
      box(-11, 6, 22, 5, ink);
      dot(11, 0, 9, "#687990", 12);
      star(11, 0, 6);
    } else if (k === "bat") {
      for (const i of [-1, 1]) {
        const y = Math.sin(time * 19) * 11;
        line(
          [
            0,
            -4,
            i * 15,
            -12 + y,
            i * 25,
            -7 + y,
            i * 18,
            1 + y,
            i * 11,
            5 + y,
            0,
            2,
          ],
          "#542674",
          1,
          true,
        );
      }
      dot(0, -4, 10, "#37205e");
      dot(-4, -5, 2, gold);
      dot(4, -5, 2, gold);
      return;
    } else if (k === "boss") {
      line([-10, -13, -21, -17, -22, -27], gold, 6);
      line([10, -13, 21, -17, 22, -27], gold, 6);
      box(-19, -18, 38, 35, ink, 6);
      box(-15, -16, 30, 19, "#932039", 4);
      box(-11, -10, 22, 5, gold);
      box(-6, 9, 12, 5, "#ff562b");
      for (const i of [-1, 1]) dot(i * 19, 7, 7, "#455276");
      return;
    } else {
      dot(0, 2, 15, ink);
      dot(0, 2, 13, ice);
      dot(0, -12, 11, ink);
      dot(0, -12, 10, ice);
      box(-12, -5, 24, 5, red);
      box(-11, -24, 22, 5, ink);
      box(-7, -31, 14, 9, ink);
    }
    for (let i of [-4, 4]) dot(i, -10, 2, ink);
  }
  function fx(f) {
    const a = f.life / f.total,
      b = 1 - a;
    at(f.x, f.y, 1, () => {
      if (f.type === "coin") {
        c.globalAlpha = Math.min(1, a * 3);
        label("+" + f.value, 0, -35 - b * 38, 18, gold);
      }
      if (f.type === "pool") dot(0, 0, f.r, "#97372166");
      if (f.type === "blast") {
        c.globalAlpha = a;
        dot(0, 0, b * f.r, "#ff9b35ac");
        c.strokeStyle = ice;
        c.lineWidth = 5;
        c.stroke();
      }
      if (f.from) {
        const x = f.from.x - f.x,
          y = f.from.y - f.y - 12;
        if (f.type === "beam" || f.type === "bolt") {
          line([x, y, 0, 0], f.type === "beam" ? red : "#65c0ed", 6);
          line([x, y, 0, 0], ice, 2);
          star(0, 0, 12 * a);
        } else
          for (let i = 4; i >= 0; i--) {
            const u = Math.min(1, a + i * 0.036);
            dot(
              x * u,
              y * u - 60 * Math.sin(u * Math.PI),
              10 - i * 2,
              i ? gold : f.type === "shell" ? red : "#8f4225",
            );
          }
      }
      if (f.type === "gift")
        at(0, -350 * a * a, 1, () => {
          box(-12, -12, 24, 24, red);
          box(-3, -12, 6, 24, gold);
          box(-12, -3, 24, 6, gold);
        });
      if (f.type === "sleigh")
        at((b - 0.5) * 2100, -165, 1, () => {
          line([-58, 24, 44, 24, 61, 9], gold, 5);
          line([-55, -15, -42, 13, 37, 13, 54, -2], red, 14);
          dot(-10, -15, 20, red);
          dot(-7, -38, 16, ice);
          dot(-3, -42, 11, "#ffc199");
          line([-24, -47, -11, -61, 6, -51], red, 12);
          dot(-27, -48, 6, ice);
          for (let i = 0; i < 12; i++) star(-65 - i * 14, Math.sin(i) * 11, 6);
        });
      if (f.type === "stars")
        for (let i = 0; i < 54; i++)
          star(
            Math.cos(i) * b * 205,
            Math.sin(i) * b * 205,
            12 * a,
            i % 2 ? gold : red,
          );
    });
  }
  W.draw = (g, time, p, preview, aim) => {
    c.drawImage(back, 0, 0, 1200, 720);
    if (g) {
      for (const f of g.effects) if (f.type === "pool") fx(f);
      if (p && preview != null) {
        dot(
          p.x,
          p.y,
          g.range({ ...p, kind: preview, level: p.level || 1 }),
          "#137d9240",
        );
        c.lineWidth = 2;
        c.strokeStyle = "#25839b";
        c.stroke();
      }
      for (const t of g.pads)
        at(t.x, t.y, 1, () => {
          dot(0, 4, 27, "#425777");
          dot(0, 0, 27, p === t ? gold : ice);
          dot(0, 0, 23, "#7595b3");
          if (t.level) {
            at(0, 0, t.kick > 0 ? 1.09 : 1, () => tower(t.kind));
            for (let i = 0; i < t.level; i++)
              star(i * 9 - (t.level - 1) * 4.5, 18, 6);
          } else {
            line([-9, 0, 9, 0], ice, 5);
            line([0, -9, 0, 9], ice, 5);
            dot(-17, 17, 6, "#207353");
            dot(-11, 21, 4, red);
          }
        });
      for (const e of g.enemies) {
        const s = e.kind === "boss" ? 2 : e.kind === "mini" ? 0.62 : 1;
        at(e.x, e.y, s, () => {
          enemy(e, time);
          if (e.slow || e.flash > 0)
            dot(0, -6, 20, e.flash > 0 ? "#ffffffab" : "#39cfff88");
        });
        box(e.x - 17, e.y - 37 * s, 34, 5, ink);
        box(e.x - 16, e.y - 37 * s + 1, (32 * e.hp) / e.max, 3, "#ff5050");
        if (e.kind === "boss") {
          box(267, 86, 400, 29, ink, 8);
          box(271, 90, (392 * e.hp) / e.max, 21, red, 5);
          label("KRAMPUS MECH", 467, 106, 16);
        }
      }
      for (const f of g.effects) if (f.type !== "pool") fx(f);
      if (aim) {
        dot(aim.x, aim.y, 100, "#f637353d");
        c.strokeStyle = red;
        c.stroke();
      }
    }
    for (let i = 1; i < 122; i++)
      dot(
        (i * 711 + Math.sin(time + i) * 25) % 1200,
        (i * 191 + time * (17 + (i % 36))) % 720,
        1 + (i % 3) * 0.65,
        "#ffffffaa",
      );
    if (g?.over === "Victory")
      for (let i = 0; i < 130; i++)
        star(
          (i * 371) % 1200,
          (i * 63 + time * 133) % 720,
          8,
          i % 2 ? red : gold,
        );
  };
})();
