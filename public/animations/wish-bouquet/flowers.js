/* Models the whole bouquet once, as plain triangles. Every corner has a "bud" place and an "open" place. */
'use strict';
function buildBouquet() {
  const TAU = Math.PI * 2,
    GOLD = 2.399963,
    { sin, cos, pow, min, max, abs, sqrt, hypot, exp, PI } = Math;
  let seed = 20261224;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = (a, b) => a + (b - a) * rnd(),
    mix = (a, b, t) => a + (b - a) * t,
    clamp = (x, a = 0, b = 1) => min(b, max(a, x));
  const smooth = (a, b, x) => {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const hex = (h) => [1, 3, 5].map((i) => pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)),
    mix3 = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const unit = (v) => {
      const l = hypot(...v) || 1;
      return v.map((x) => x / l);
    },
    cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];

  const vert = [],
    index = [],
    objects = []; // vert: 20 numbers per corner
  const PETAL = 0,
    GREEN = 1,
    SATIN = 2,
    CORE = 3,
    BERRY = 5,
    WING = 6,
    LOOSE = 7;
  // an object = one flower, leaf or sprig. at: place, up: where it looks, delay: when it grows
  function object(at, up, scale, delay, kind = 0, turn = R(0, TAU)) {
    const y = unit(up),
      x0 = unit(cross(abs(y[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], y)),
      z0 = cross(x0, y),
      c = cos(turn),
      s = sin(turn);
    const x = x0.map((v, i) => v * c + z0[i] * s),
      z = cross(x, y);
    objects.push({ at, delay, kind, sway: rnd() * TAU });
    return {
      id: objects.length - 1,
      put: (p) => [0, 1, 2].map((i) => scale * (x[i] * p[0] + y[i] * p[1] + z[i] * p[2])),
    };
  }
  // one curved sheet. open/bud: (s, v) -> [x, y, z]; paint: (s, v) -> [r, g, b, shade]
  function sheet(o, mat, rows, cols, open, bud, paint) {
    const first = vert.length / 20,
      P = [open, bud || open].map((f) => {
        const a = [];
        for (let i = 0; i <= rows; i++)
          for (let j = 0; j <= cols; j++) a.push(o.put(f(i / rows, (j / cols) * 2 - 1)));
        return a;
      });
    const id = (i, j) => i * (cols + 1) + j,
      same = !bud;
    const normal = (a, i, j) => {
      const at = a[id(i, 0)],
        far = a[id(i, cols >> 1)];
      if (
        rows > 2 &&
        hypot(...at.map((x, k) => x - far[k])) < 1e-6 &&
        hypot(...at.map((x, k) => x - a[id(i, cols >> 2)][k])) < 1e-6
      )
        i = i == 0 ? 1 : i == rows ? rows - 1 : i;
      const u = a[id(min(rows, i + 1), j)],
        d = a[id(max(0, i - 1), j)],
        r = a[id(i, min(cols, j + 1))],
        l = a[id(i, max(0, j - 1))];
      return unit(
        cross(
          u.map((x, k) => x - d[k]),
          r.map((x, k) => x - l[k]),
        ),
      );
    };
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        const k = id(i, j),
          n = normal(P[0], i, j),
          c = paint(i / rows, (j / cols) * 2 - 1);
        vert.push(
          ...P[0][k],
          ...P[1][k],
          ...n,
          ...(same ? n : normal(P[1], i, j)),
          c[0],
          c[1],
          c[2],
          c[3],
          i / rows,
          (j / cols) * 2 - 1,
          mat,
          o.id,
        );
      }
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const a = first + id(i, j),
          b = a + cols + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
  }
  // a petal that stands out from the middle like a tongue
  function tongue(o, p) {
    const line = (lean) => {
      const c = [[p.base || 0, p.y || 0, lean]];
      let r = c[0][0],
        y = c[0][1];
      const n = p.rows || 8;
      for (let i = 0; i < n; i++) {
        for (let k = 0; k < 4; k++) {
          const s = (i + (k + 0.5) / 4) / n,
            t = lean[0] + lean[1] * pow(s, 1.5);
          r += (sin(t) * p.len) / n / 4;
          y += (cos(t) * p.len) / n / 4;
        }
        c.push([r, y, lean]);
      }
      return c;
    };
    const make = (lean, cup, size) => {
      const c = line(lean),
        n = p.rows || 8,
        ph = p.a * 7;
      return (s, v) => {
        const [r, y] = c[Math.round(s * n)],
          th = lean[0] + lean[1] * pow(s, 1.5),
          peak = p.peak || 1,
          w =
            p.wide *
            size *
            (0.12 * (1 - s) + pow(max(0, sin(PI * pow(s * 0.985, peak))), p.tip || 0.8));
        const lift =
          cup * w * v * v +
          (p.ruffle || 0) * v * v * smooth(0.1, 0.7, s) * sin(s * 13 + ph + (v > 0 ? 1.7 : 0)) -
          (p.crease || 0) * exp(-v * v * 40) * (1 - s);
        const notch = 1 - (p.notch || 0) * exp(-v * v * 14) * pow(s, 6),
          rr = (r - cos(th) * lift) * notch,
          yy = y + sin(th) * lift,
          a = p.a,
          tw = (p.twist || 0) * s * v * w;
        return [rr * sin(a) + cos(a) * w * v, yy + tw, rr * cos(a) - sin(a) * w * v];
      };
    };
    sheet(
      o,
      p.mat === undefined ? PETAL : p.mat,
      p.rows || 8,
      p.cols || 6,
      make([p.lean, p.curl || 0], p.cup || 0, 1),
      p.still ? null : make(p.bud || [0.12, -0.25], (p.cup || 0) + 0.8, 0.6),
      p.paint,
    );
  }
  // a petal that wraps round the middle, as in a rose
  function wrap(o, p) {
    const make = (wide, up) => (s, v) => {
      const q = p.q,
        t = s * (1 - 0.16 * pow(abs(v), 2.6)),
        e = smooth(0.68, 1, t),
        half =
          p.half * pow(s * 0.94 + 0.06, 0.42) * sqrt(max(0.05, 1 - pow(abs(s - 0.1) * 1.03, 7)));
      let r = p.r0 + (p.r1 * wide - p.r0) * pow(sin((t * PI) / 2), p.fat || 0.85),
        y = -0.1 * q + p.h * up * pow(t, mix(0.85, 1.35, q));
      r += p.roll * e * wide;
      y -= p.roll * 1.15 * e * e * wide;
      const f = p.ruffle * smooth(0.35, 1, s);
      r += f * sin(v * 8 + p.a * 5);
      y += f * 0.8 * sin(v * 11 + p.a * 3) - (p.notch || 0) * exp(-v * v * 30) * e;
      r *= 1 + 0.07 * v;
      const a = p.a + v * half * mix(1, 1.25, 1 - wide);
      return [r * sin(a), y, r * cos(a)];
    };
    sheet(o, PETAL, p.rows || 9, p.cols || 8, make(1, 1), make(0.36, 1.12), p.paint);
  }
  const petalPaint =
    (deep, body, rim, q = 1, k = {}) =>
    (s, v) => {
      const edge = max(smooth(0.8, 1, s), smooth(0.74, 1, abs(v)) * smooth(0.12, 0.4, s)),
        n = 0.92 + 0.1 * sin(v * 9 + q * 31 + s * 3);
      let c = mix3(deep, body, smooth(k.from || 0, k.to || 0.7, s));
      c = mix3(c, rim, edge * (k.rim === undefined ? 0.7 : k.rim));
      return [
        c[0] * n,
        c[1] * n,
        c[2] * n,
        mix(k.dark || 0.22, 1, pow(s, 0.8)) * mix(k.inner || 0.55, 1, q),
      ];
    };
  function ball(o, at, r, mat, color, squash = 1, rows = 6, cols = 8, bump = 0) {
    sheet(
      o,
      mat,
      rows,
      cols,
      (s, v) => {
        const t = s * PI,
          a = v * PI,
          k = r * (1 + bump * sin(a * 7) * sin(t * 9));
        return [
          at[0] + k * sin(t) * sin(a),
          at[1] + k * squash * cos(t),
          at[2] + k * sin(t) * cos(a),
        ];
      },
      null,
      (s) => [...color, mix(1, 0.45, s)],
    );
  }
  function tube(o, points, r0, r1, color, mat = GREEN, sides = 6) {
    const n = points.length - 1;
    sheet(
      o,
      mat,
      n,
      sides,
      (s, v) => {
        const i = Math.round(s * n),
          a = points[max(0, i - 1)],
          b = points[min(n, i + 1)],
          t = unit(b.map((x, k) => x - a[k])),
          x = unit(cross(t, [0.31, 0.12, 0.94])),
          y = cross(t, x),
          r = mix(r0, r1, s),
          c = cos(v * PI) * r,
          d = sin(v * PI) * r;
        return points[i].map((p, k) => p + x[k] * c + y[k] * d);
      },
      null,
      (s) => [
        ...mix3(
          color,
          color.map((c) => c * 1.35),
          s,
        ),
        0.8,
      ],
    );
  }

  /* ---------- the flowers ---------- */
  const green = hex('#4f6b3c'),
    greenDeep = hex('#22402f'),
    greenPale = hex('#a9bd84');
  function sepals(o, r = 0.2, y = -0.12) {
    for (let i = 0; i < 5; i++)
      tongue(o, {
        a: (TAU * i) / 5,
        len: 0.42,
        wide: 0.09,
        lean: 1.5,
        curl: 0.5,
        base: r * 0.4,
        y,
        rows: 5,
        cols: 2,
        mat: GREEN,
        still: true,
        paint: (s) => [...mix3(greenDeep, green, s), 0.7],
      });
  }
  function rose(o, c, n = 30, k = {}) {
    for (let i = 0; i < n; i++) {
      const q = (i + 0.5) / n;
      wrap(o, {
        q,
        a: i * GOLD,
        half: mix(1.75, 0.6, pow(q, 0.7)),
        r0: 0.015 + 0.1 * q,
        r1: 0.055 + 0.74 * pow(q, 1.12),
        h: mix(0.6, 0.46, q) - 0.22 * smooth(0.6, 1, q),
        roll: mix(0.012, 0.15, q),
        ruffle: (k.ruffle || 0.012) * (0.4 + q),
        notch: k.notch,
        rows: 9,
        cols: 10,
        paint: petalPaint(c[0], mix3(c[1], c[2], q * 0.55), c[3], q, {
          dark: 0.12,
          inner: 0.55,
          to: 0.8,
          rim: k.rim || 0.6,
        }),
      });
    }
    sepals(o);
  }
  const peony = (o, c) => {
    rose(o, c, 34, { ruffle: 0.017, notch: 0.03, rim: 0.5 });
  };
  function tulip(o, c) {
    for (let i = 0; i < 6; i++) {
      const q = i < 3 ? 0.5 : 1,
        a = (TAU * (i % 3)) / 3 + (i < 3 ? 0 : PI / 3),
        shape = (w, h) => (s, v) => {
          const r =
              (0.085 + 0.36 * w * pow(sin(PI * min(1, 0.06 + s * 0.7)), 0.75)) *
              mix(0.9, 1.04, q) *
              (1 - 0.1 * v * v * s),
            half = 0.98 * pow(max(0, sin(PI * pow(s * 0.95 + 0.03, 0.7))), 0.62),
            y = 1.08 * h * s - 0.06 * v * v;
          return [r * sin(a + v * half), y, r * cos(a + v * half)];
        };
      sheet(
        o,
        PETAL,
        12,
        8,
        shape(1, 1),
        shape(0.62, 0.86),
        petalPaint(c[0], c[1], c[2], q, { rim: 0.55, dark: 0.45, inner: 0.5, to: 0.55 }),
      );
    }
  }
  function lily(o, c) {
    const spots = (s, v, q) => {
      let k = 0;
      for (let i = 0; i < 9; i++) {
        const a = sin(i * 17.3 + q) * 0.5,
          b = 0.14 + i * 0.052;
        k = max(k, 1 - smooth(0.03, 0.075, hypot((v - a) * 0.6, s - b)));
      }
      return k;
    };
    for (let i = 0; i < 6; i++) {
      const inner = i % 2,
        base = petalPaint(c[0], c[1], c[2], 1, { rim: 0.9, dark: 0.4, to: 0.35 });
      tongue(o, {
        a: (TAU * i) / 6,
        len: 1.22,
        wide: inner ? 0.3 : 0.23,
        lean: 0.55,
        curl: 1.45,
        cup: 0.34,
        ruffle: 0.06,
        crease: 0.05,
        base: 0.03,
        peak: 0.86,
        tip: 0.85,
        rows: 16,
        cols: 10,
        bud: [0.04, 0.16],
        paint: (s, v) => {
          const p = base(s, v),
            k = max(spots(s, v, i), exp(-v * v * 55) * smooth(1, 0.3, s) * 0.55);
          return [...mix3(p.slice(0, 3), c[3], k * 0.8), p[3]];
        },
      });
    }
    for (let i = 0; i < 6; i++) {
      const a = (TAU * (i + 0.5)) / 6,
        p = [];
      for (let k = 0; k <= 5; k++) {
        const s = k / 5,
          r = 0.05 + 0.26 * pow(s, 1.5);
        p.push([r * sin(a), 0.78 * s, r * cos(a)]);
      }
      tube(o, p, 0.014, 0.01, greenPale, CORE, 4);
      ball(o, p[5], 0.045, CORE, hex('#a4401c'), 0.55, 4, 6);
    }
    tube(
      o,
      [
        [0, 0, 0],
        [0, 0.45, 0.02],
        [0, 0.92, 0.05],
      ],
      0.02,
      0.014,
      greenPale,
      CORE,
      4,
    );
    ball(o, [0, 0.94, 0.05], 0.035, CORE, hex('#7d2b4a'), 0.8, 4, 6);
  }
  function daisy(o, c, n = 17, heart = '#e39a1e', wide = 0.115, size = 0.27) {
    for (let ring = 0; ring < 2; ring++)
      for (let i = 0; i < n; i++)
        tongue(o, {
          a: (TAU * (i + ring * 0.5)) / n + R(-0.05, 0.05),
          len: R(0.7, 0.8) * (ring ? 1 : 0.88),
          wide,
          lean: ring ? 1.42 : 1.22,
          curl: R(-0.1, 0.5),
          cup: 0.25,
          crease: 0.02,
          base: size * 0.75,
          y: ring ? -0.02 : 0.03,
          peak: 0.72,
          tip: 0.5,
          rows: 7,
          cols: 4,
          paint: petalPaint(c[0], c[1], c[2], ring ? 0.8 : 1, { rim: 0.5, dark: 0.35, to: 0.4 }),
        });
    const h = hex(heart);
    sheet(
      o,
      CORE,
      9,
      18,
      (s, v) => {
        const r = size * s,
          a = v * PI;
        return [
          r * sin(a),
          0.15 * sqrt(max(0, 1 - s * s)) -
            0.035 * exp(-s * s * 14) +
            0.012 * sin(a * 9 + s * 22) * s,
          r * cos(a),
        ];
      },
      null,
      (s) => [
        ...mix3(mix3(h, hex('#4a1c0c'), smooth(0.45, 0, s)), h, smooth(0.2, 0.8, s)),
        mix(0.55, 1, s),
      ],
    );
  }
  const sunflower = (o, c) => {
    daisy(o, c, 19, '#5a2a10', 0.12, 0.4);
  };
  function anemone(o, c) {
    for (let ring = 0; ring < 2; ring++)
      for (let i = 0; i < 6; i++)
        tongue(o, {
          a: (TAU * (i + ring * 0.5)) / 6 + R(-0.08, 0.08),
          len: 0.82 * (ring ? 1 : 0.88),
          wide: 0.36,
          lean: ring ? 1.25 : 1.0,
          curl: -0.35,
          cup: 0.32,
          ruffle: 0.035,
          base: 0.06,
          y: ring ? -0.03 : 0.02,
          peak: 0.62,
          tip: 0.62,
          rows: 9,
          cols: 8,
          paint: petalPaint(c[0], c[1], c[2], ring ? 0.75 : 1, { rim: 0.6, dark: 0.42, to: 0.5 }),
        });
    ball(o, [0, 0.08, 0], 0.13, CORE, hex('#1c1526'), 0.8, 6, 10, 0.08);
    for (let i = 0; i < 34; i++) {
      const a = i * GOLD,
        r = R(0.19, 0.31),
        h = R(0.1, 0.2);
      tube(
        o,
        [
          [0.08 * sin(a), 0.06, 0.08 * cos(a)],
          [r * sin(a), h, r * cos(a)],
        ],
        0.006,
        0.005,
        hex('#2b1d33'),
        CORE,
        3,
      );
      ball(o, [r * sin(a), h, r * cos(a)], 0.022, CORE, hex('#2a1c38'), 1, 3, 5);
    }
  }
  function blossom(o, at, up, size, c) {
    // small five-petal flower on a twig
    const y = unit(up),
      x = unit(cross(y, [0.3, 0.2, 0.9])),
      z = cross(x, y),
      q = {
        id: o.id,
        put: (p) =>
          o.put([0, 1, 2].map((i) => at[i] + size * (x[i] * p[0] + y[i] * p[1] + z[i] * p[2]))),
      },
      a0 = rnd() * TAU;
    for (let i = 0; i < 5; i++)
      tongue(q, {
        a: a0 + (TAU * i) / 5,
        len: 1,
        wide: 0.5,
        lean: 1.15,
        curl: -0.2,
        cup: 0.3,
        base: 0.05,
        peak: 0.66,
        tip: 0.6,
        notch: 0.16,
        rows: 5,
        cols: 4,
        paint: petalPaint(c[0], c[1], c[2], 1, { rim: 0.6, dark: 0.6, to: 0.5 }),
      });
    ball(q, [0, 0.1, 0], 0.17, CORE, hex('#f0b04a'), 0.8, 3, 6);
  }
  function twig(o, c, n = 11) {
    const at = (s) => [0.16 * sin(s * 3.1), 1.75 * s - 0.75, 0.1 * sin(s * 4.4)],
      main = [];
    for (let i = 0; i <= 9; i++) main.push(at(i / 9));
    tube(o, main, 0.026, 0.009, hex('#5b3b33'), GREEN, 5);
    for (let i = 0; i < n; i++) {
      const s = 0.42 + (0.58 * i) / (n - 1),
        a = i * GOLD,
        b = at(s),
        d = R(0.1, 0.22),
        e = [b[0] + d * sin(a), b[1] + 0.09, b[2] + d * cos(a)];
      tube(o, [b, e], 0.009, 0.006, hex('#5b3b33'), GREEN, 3);
      if (i % 4 == 3) ball(o, e, 0.05, PETAL, c[1], 1.3, 4, 6);
      else blossom(o, e, [sin(a), 0.7, cos(a)], R(0.12, 0.165), c);
    }
  }
  function lavender(o) {
    const at = (s) => [0.1 * s * s, 1.85 * s - 0.8, 0.03 * sin(s * 5)],
      stem = [];
    for (let i = 0; i <= 8; i++) stem.push(at(i / 8));
    tube(o, stem, 0.015, 0.009, hex('#6f8560'), GREEN, 4);
    const a1 = hex('#5a3f9c'),
      a2 = hex('#a98bea');
    for (let i = 0; i < 74; i++) {
      const s = i / 73,
        a = i * GOLD,
        b = at(0.5 + 0.5 * s),
        r = 0.066 * (1 - 0.62 * s * s) * (i % 9 < 7 ? 1 : 0.5);
      const k = R(0, 1);
      ball(
        o,
        [b[0] + r * sin(a), b[1], b[2] + r * cos(a)],
        0.033 * (1 - 0.35 * s),
        PETAL,
        mix3(a1, a2, k),
        1.5,
        3,
        5,
      );
    }
  }
  function bells(o) {
    // lily of the valley
    const at = (s) => [0.55 * s * s, 1.45 * s - 0.5, 0.06 * sin(s * 4)],
      stem = [];
    for (let i = 0; i <= 10; i++) stem.push(at(i / 10));
    tube(o, stem, 0.015, 0.008, hex('#7f9c58'), GREEN, 4);
    for (let i = 0; i < 9; i++) {
      const s = 0.42 + (0.58 * i) / 8,
        b = at(s),
        z = i % 2 ? 0.1 : -0.08,
        size = 0.105 * (1.15 - 0.5 * (s - 0.4)),
        c = [b[0] + 0.07, b[1] - 0.05, b[2] + z];
      tube(
        o,
        [b, [b[0] + 0.05, b[1] + 0.03, b[2] + z * 0.7], c],
        0.006,
        0.005,
        hex('#8fab66'),
        GREEN,
        3,
      );
      sheet(
        o,
        PETAL,
        6,
        12,
        (t, v) => {
          const a = v * PI,
            r =
              size *
              (0.95 * pow(sin((min(1, t * 1.15) * PI) / 2), 0.7) +
                0.3 * smooth(0.75, 1, t) * (0.7 + 0.3 * cos(a * 6)));
          return [c[0] + r * sin(a), c[1] - size * 1.55 * t, c[2] + r * cos(a)];
        },
        null,
        (t) => [...mix3(hex('#e9efd2'), hex('#fffdf2'), t), mix(0.75, 1, t)],
      );
    }
  }
  function berries(o) {
    for (let i = 0; i < 9; i++) {
      const a = i * GOLD,
        r = 0.055 * sqrt(i + 0.4) * 1.15,
        e = [r * sin(a) * 1.35, 0.16 - r * 0.3 + R(-0.03, 0.04), r * cos(a) * 1.35];
      tube(
        o,
        [[0, -0.5, 0], [e[0] * 0.5, -0.1, e[2] * 0.5], e],
        0.01,
        0.007,
        hex('#5b4a32'),
        GREEN,
        3,
      );
      ball(o, e, R(0.062, 0.078), BERRY, mix3(hex('#b01226'), hex('#5e0c24'), rnd()), 1, 7, 10);
    }
  }
  function leaf(o, len, wide, tone, curl = 0.7) {
    tongue(o, {
      a: 0,
      len,
      wide,
      lean: 0.35,
      curl,
      cup: -0.28,
      crease: 0.06,
      peak: 0.78,
      tip: 0.95,
      rows: 11,
      cols: 6,
      mat: GREEN,
      bud: [0.05, 0.1],
      paint: (s, v) => {
        const c = mix3(
            mix3(greenDeep, green, tone),
            greenPale,
            smooth(0.82, 1, abs(v)) * 0.35 + exp(-v * v * 90) * 0.45,
          ),
          k = 0.86 + 0.14 * sin((s * 1.2 - abs(v) * 0.35) * 60);
        return [c[0] * k, c[1] * k, c[2] * k, mix(0.35, 1, s)];
      },
    });
  }
  function eucalyptus(o) {
    const at = (s) => [0.25 * s * s, 1.6 * s - 0.5, 0.05 * sin(s * 5)],
      stem = [];
    for (let i = 0; i <= 8; i++) stem.push(at(i / 8));
    tube(o, stem, 0.016, 0.007, hex('#7a6a5a'), GREEN, 4);
    for (let i = 0; i < 16; i++) {
      const s = 0.28 + (0.72 * i) / 15,
        b = at(s),
        a = (i % 2 ? PI : 0) + i * 0.5,
        size = mix(0.2, 0.09, s),
        side = [sin(a), 0.35, cos(a)],
        n = unit(cross(unit(side), [0.2, 1, 0.1])),
        u = unit(side);
      sheet(
        o,
        GREEN,
        5,
        5,
        (t, v) => {
          const w = size * 0.62 * sqrt(max(0, 1 - pow(2 * t - 1, 2))) * v;
          return [0, 1, 2].map(
            (k) => b[k] + u[k] * size * 1.3 * t + n[k] * w + (k == 1 ? 0.25 * w * v : 0),
          );
        },
        null,
        (t, v) => [...mix3(hex('#5f8076'), hex('#a5bfae'), abs(v) * 0.5 + t * 0.3), 0.9],
      );
    }
  }

  /* ---------- colours: an old Dutch flower painting ---------- */
  const C = Object.fromEntries(
    Object.entries({
      blush: ['#b8164a', '#ff6f8c', '#ffa3a6', '#ffe0d6'],
      apricot: ['#c02f12', '#ff8a3a', '#ffb870', '#ffeac4'],
      wine: ['#4a0616', '#b01238', '#d62c50', '#ff9a9c'],
      ivory: ['#e8764e', '#ffcfa6', '#ffe6cc', '#fff8ec'],
      coral: ['#a81f2c', '#ee5a4f', '#f98b70', '#ffd9c2'],
      tulip: ['#f0b040', '#ee3a5c', '#ffcdb8'],
      parrot: ['#8a1a58', '#c23a8c', '#ffc0dc'],
      lily: ['#dfe3a0', '#e8558c', '#fff0f0', '#8c0f3c'],
      white: ['#a9ac72', '#ded6c4', '#f6efe0'],
      daisy: ['#c2b27c', '#e4dcc9', '#fbf5e6'],
      sun: ['#b5520c', '#f0a214', '#ffe07a'],
      sakura: ['#c03e68', '#ee9db2', '#ffdfe2'],
      mauve: ['#5a2478', '#a566d2', '#cc9aea', '#f6e2ff'],
    }).map(([k, v]) => [k, v.map(hex)]),
  );

  /* ---------- the arrangement: [round, height, species, colour, size] ---------- */
  const heart = [0, 2.02, 0];
  const place = (az, el, r) => {
    const a = (az * PI) / 180,
      e = (el * PI) / 180;
    return [r * 1.02 * cos(e) * sin(a), heart[1] + r * 1.06 * sin(e), r * 1.0 * cos(e) * cos(a)];
  };
  const looks = (az, el, k = 0.18) => {
    const p = place(az, el, 1);
    return unit([p[0], p[1] - heart[1] + k, p[2]]);
  };
  const grow = (az, el) => 0.15 + ((90 - el) / 90) * 1.1 + rnd() * 0.5;
  const big = [
    [-10, 17, rose, C.apricot, 0.7],
    [-58, 27, peony, C.blush, 0.68],
    [41, 25, peony, C.ivory, 0.66],
    [-24, 58, peony, C.coral, 0.6],
    [84, 16, rose, C.wine, 0.6],
    [-100, 10, rose, C.wine, 0.56],
    [30, 64, rose, C.wine, 0.56],
    [30, -10, anemone, C.white, 0.44],
    [-40, -9, daisy, C.daisy, 0.4],
    [62, -8, rose, C.blush, 0.4],
    [-72, -9, rose, C.apricot, 0.38],
    [6, -15, rose, C.mauve, 0.36],
    [124, 32, rose, C.blush, 0.66],
    [168, 18, peony, C.apricot, 0.66],
    [-138, 28, rose, C.ivory, 0.64],
    [-168, 58, peony, C.coral, 0.58],
    [118, 66, rose, C.apricot, 0.54],
    [-100, 56, rose, C.blush, 0.56],
    [-122, -8, daisy, C.daisy, 0.42],
    [116, -8, anemone, C.white, 0.42],
    [-158, -8, rose, C.mauve, 0.42],
    [180, -14, daisy, C.daisy, 0.38],
    [146, -8, rose, C.wine, 0.4],
  ];
  for (const [az, el, make, c, size] of big)
    make(
      object(
        place(az, el, el < 0 ? 1.0 : 1.02),
        looks(az, el, el < 0 ? 0.42 : -0.04),
        size,
        grow(az, el),
      ),
      c,
    );
  for (const [az, el, r, make, c, size] of [
    [4, 44, 1.24, lily, C.lily, 0.5],
    [-40, 66, 1.3, tulip, C.parrot, 0.44],
    [58, 74, 1.3, tulip, C.tulip, 0.46],
    [-112, 62, 1.28, tulip, C.parrot, 0.44],
    [168, 60, 1.4, lily, C.lily, 0.48],
    [104, 70, 1.26, tulip, C.tulip, 0.44],
    [-82, 40, 1.22, sunflower, C.sun, 0.36],
    [104, 42, 1.22, sunflower, C.sun, 0.36],
    [24, 80, 1.4, daisy, C.daisy, 0.33],
    [-150, 66, 1.4, daisy, C.daisy, 0.34],
    [68, 42, 1.24, daisy, C.daisy, 0.3],
    [-34, 40, 1.3, daisy, C.daisy, 0.24],
    [16, -2, 1.18, daisy, C.daisy, 0.23],
  ])
    make(object(place(az, el, r), looks(az, el, 0.35), size, grow(az, el) + 0.35), c);
  for (const [az, el] of [
    [-24, 74],
    [30, 62],
    [-68, 50],
    [84, 42],
    [120, 56],
    [-140, 50],
    [170, 74],
    [-100, 40],
    [4, 84],
    [52, 50],
  ])
    lavender(object(place(az, el, 1.16), looks(az, el, 0.6), 0.7, grow(az, el) + 0.5));
  for (const [az, el] of [
    [-58, 62],
    [96, 34],
    [36, 78],
    [-124, 44],
    [150, 46],
    [-96, 26],
  ])
    twig(object(place(az, el, 1.16), looks(az, el, 0.35), 0.74, grow(az, el) + 0.45), C.sakura);
  for (const [az, el] of [
    [52, 8],
    [-104, 34],
    [-10, 6],
    [134, 10],
    [-148, 14],
    [-70, 26],
  ].filter((b) => b[0] != -10))
    bells(object(place(az, el, 1.1), looks(az, el, 0.9), 0.66, grow(az, el) + 0.5, 0));
  for (const [az, el] of [
    [17, 2],
    [62, 8],
    [100, 34],
    [-80, 12],
    [-150, 6],
    [146, 42],
    [-34, 8],
  ])
    berries(object(place(az, el, 1.12), looks(az, el), 0.92, grow(az, el) + 0.4));
  for (let i = 0; i < 9; i++) {
    const az = i * 40 + 20 + R(-8, 8),
      el = R(6, 40);
    eucalyptus(object(place(az, el, 0.98), looks(az, el, 0.75), 0.66, grow(az, el) + 0.2));
  }
  for (let i = 0; i < 40; i++) {
    const az = i * 137.5,
      el = i < 24 ? R(-34, -20) : R(10, 70);
    leaf(
      object(
        place(az, el, i < 24 ? 0.8 : 0.62),
        looks(az, el, i < 24 ? 0.22 : 0.1),
        R(0.46, 0.78),
        grow(az, el) - 0.1,
      ),
      1,
      R(0.2, 0.27),
      rnd(),
      R(0.3, 1),
    );
  }

  /* ---------- stems under the bow ---------- */
  {
    const o = object([0, 0, 0], [0, 1, 0], 1, 0.45, 1, 0);
    for (let i = 0; i < 26; i++) {
      const a = i * GOLD,
        k = sqrt((i + 0.5) / 26),
        end = -R(0.86, 1.12),
        p = [];
      for (let j = 0; j <= 7; j++) {
        const s = j / 7,
          r = k * mix(0.13, 0.4, s * s * 0.8 + s * 0.2);
        p.push([r * sin(a + s * 0.55), mix(0.45, end, s), r * cos(a + s * 0.55)]);
      }
      tube(o, p, 0.03, 0.026, mix3(greenDeep, green, 0.15 + 0.8 * rnd()), GREEN, 6);
    }
  }

  /* ---------- satin bow ---------- */
  {
    const o = object([0, 0.3, 0.2], [0, 1, 0], 1, 0.8, 2, 0),
      wine = hex('#6a0c24'),
      rose2 = hex('#b81f45'),
      satin = (s, v) => [...mix3(wine, rose2, 0.5 + 0.5 * sin(v * 2.2 + s * 4)), 1];
    const loop = (side, w, h, tilt, z) =>
      sheet(
        o,
        SATIN,
        30,
        8,
        (s, v) => {
          const a = s * PI,
            out = pow(sin(a), 0.72),
            half = 0.055 + h * pow(sin(a), 1.25),
            front = cos(a),
            fold = 0.034 * sin(v * 8 + 1 + s * 2) * (1 - out * 0.55);
          return [
            side * (w * out * (1 - 0.2 * v * v) + 0.02),
            v * half + tilt * out + 0.035 * sin(a * 2) * v,
            z + 0.15 * front * pow(sin(a), 0.5) + 0.05 + fold - 0.1 * out * out + 0.03 * v * v,
          ];
        },
        null,
        satin,
      );
    loop(-1, 0.7, 0.215, 0.13, 0.04);
    loop(1, 0.74, 0.225, 0.1, 0.04);
    loop(-1, 0.5, 0.16, -0.09, 0.1);
    loop(1, 0.47, 0.15, -0.1, 0.1);
    const tail = (side, len, w, sweep) =>
      sheet(
        o,
        SATIN,
        34,
        8,
        (s, v) => {
          const cut = s * (1 - 0.085 * (1 - abs(v)) * smooth(0.8, 1, s)),
            wave = sin(cut * 6.2 + side);
          return [
            side * (0.05 + sweep * cut + 0.11 * wave * cut) +
              v * w * (0.45 + 0.55 * smooth(0, 0.35, cut)) * cos(0.55 * wave),
            -0.02 - len * cut + 0.02 * v * wave,
            0.12 +
              0.16 * sin(cut * 3) +
              0.06 * wave +
              v * w * 0.75 * sin(0.9 * wave) +
              0.022 * sin(v * 8 + cut * 3) * (1 - 0.5 * cut),
          ];
        },
        null,
        satin,
      );
    tail(-1, 1.34, 0.125, 0.5);
    tail(1, 1.2, 0.125, 0.62);
    ball(o, [0, 0, 0.13], 0.115, SATIN, mix3(wine, rose2, 0.4), 0.95, 10, 12, 0.05);
    sheet(
      o,
      SATIN,
      4,
      36,
      (s, v) => {
        const a = v * PI,
          r = 0.245 + 0.012 * sin(a * 11);
        return [r * sin(a), (s - 0.5) * 0.17, -0.2 + r * cos(a)];
      },
      null,
      satin,
    );
  }

  /* ---------- butterflies and loose petals (moved by the drawing code) ---------- */
  const wingEdge = [
    [0, 0],
    [0.35, 0.55],
    [0.78, 0.86],
    [1, 0.7],
    [0.92, 0.3],
    [0.62, 0.02],
    [0.7, -0.3],
    [0.58, -0.62],
    [0.3, -0.7],
    [0.1, -0.35],
    [0, 0],
  ];
  function butterfly(at, size, dark, light, delay) {
    const o = object(at, [0, 1, 0], size, delay, WING, 0),
      rim = (k) => {
        const f = k * (wingEdge.length - 1),
          i = min(wingEdge.length - 2, f | 0),
          t = f - i,
          a = wingEdge[i],
          b = wingEdge[i + 1];
        return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
      };
    for (const side of [-1, 1])
      sheet(
        o,
        WING,
        7,
        30,
        (s, v) => {
          const [x, y] = rim(v * 0.5 + 0.5);
          return [side * (x * s + 0.025), y * s, 0.05 * s * s];
        },
        null,
        (s, v) => {
          const vein = pow(abs(sin(v * 19)), 0.35),
            c = mix3(
              mix3(light, dark, 0.25 + 0.3 * s),
              hex('#0a0d1c'),
              max(smooth(0.8, 0.93, s), (1 - vein) * 0.75),
            );
          return [...c, 1];
        },
      );
    sheet(
      o,
      CORE,
      8,
      5,
      (s, v) => {
        const r = 0.045 * sin(PI * (s * 0.9 + 0.06));
        return [r * sin(v * PI), 0.42 - 0.85 * s, r * cos(v * PI)];
      },
      null,
      () => [...hex('#20160f'), 1],
    );
  }
  butterfly([-1.02, 3.28, 0.75], 0.3, hex('#1d49c8'), hex('#73c4ff'), 2.6);
  butterfly([1.28, 2.72, 0.55], 0.22, hex('#d86a1a'), hex('#ffcf6a'), 3.0);
  butterfly([0.5, 3.55, -0.5], 0.18, hex('#5a4bd0'), hex('#c7b8ff'), 3.4);
  for (let i = 0; i < 30; i++) {
    const c = [C.blush, C.apricot, C.coral, C.ivory, C.wine][i % 5],
      o = object([R(-1.7, 1.7), R(0, 1), R(-1, 1.2)], [0, 1, 0], R(0.09, 0.16), 2.2, LOOSE, 0);
    tongue(o, {
      a: 0,
      len: 1.5,
      wide: 0.55,
      lean: 1.2,
      curl: 0.8,
      cup: 0.5,
      y: 0,
      base: -0.7,
      peak: 0.7,
      tip: 0.6,
      rows: 6,
      cols: 5,
      mat: LOOSE,
      still: true,
      paint: petalPaint(c[0], c[2], c[3], 1, { dark: 0.8 }),
    });
  }

  const data = new Float32Array(objects.length * 8);
  objects.forEach((o, i) => data.set([...o.at, o.delay, o.sway, o.kind, 0, 0], i * 8));
  return {
    vert: new Float32Array(vert),
    index: new Uint32Array(index),
    objects: data,
    count: objects.length,
  };
}
