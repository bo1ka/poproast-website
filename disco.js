const clamp = (v, l = 0, r = 1) => Math.min(r, Math.max(l, v)), pi = Math.PI, ta = pi * 2;
const hash = (s) => {
  let v = Math.sin(23.321 * s + 3.72) * 44611.49;
  return v - Math.floor(v);
};
const mirrors = [];
const bands = 17;
for (let band = 0; band < bands; band++) {
  const mid = -pi / 2 + pi * (band + .5) / bands;
  const count = Math.max(6, Math.round(34 * Math.cos(mid) / 2) * 2), gap = .044;
  for (let j = 0; j < count; j++) {
    const u = (j + .5) * ta / count, du = ta / count * (.5 - gap), dv = pi / bands * (.5 - gap);
    const xyz = (l, m) => [Math.cos(m) * Math.sin(l), Math.sin(m), Math.cos(m) * Math.cos(l)];
    mirrors.push({
      c: xyz(u, mid),
      corners: [xyz(u - du, mid - dv), xyz(u + du, mid - dv), xyz(u + du, mid + dv), xyz(u - du, mid + dv)],
      seed: hash(j + band * 67),
      grain: hash(j * 19 + band * 141),
    });
  }
}
const ramp = [
  [54, 15, 62],
  [92, 28, 63],
  [150, 50, 59],
  [208, 81, 49],
  [247, 133, 44],
  [255, 182, 68],
  [255, 218, 122],
  [255, 241, 185],
  [255, 254, 241],
];
function gold(z) {
  z = clamp(z) * 7.999;
  let a = Math.floor(z), f = z - a;
  return "rgb(" + ramp[a].map((p, i) => Math.round(p + (ramp[a + 1][i] - p) * f)).join(",") + ")";
}

const palette = Array.from({ length: 256 }, (_, i) => gold(i / 255));

function spin(badge) {
  const still = badge.querySelector("img");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = canvas.height = Math.round(112 * scale);
  ctx.scale(canvas.width / 112, canvas.height / 112);

  function haze(x, y, rx, ry, rgb, a, ang = 0) {
    if (a <= .001 || rx <= 0 || ry <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let [q, v] of [[0, 1], [.24, .76], [.55, .29], [.83, .057], [1, 0]]) {
      g.addColorStop(q, "rgba(" + rgb + "," + (a * v) + ")");
    }
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function star(x, y, r, light) {
    if (light < .03) return;
    haze(x, y, r * 1.6, r * 1.6, "255,169,61", light * .65);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.12);
    ctx.globalAlpha *= light;
    ctx.fillStyle = "#fff6cb";
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.28);
    ctx.quadraticCurveTo(r * .07, -r * .09, r, 0);
    ctx.quadraticCurveTo(r * .08, r * .08, 0, r * 1.28);
    ctx.quadraticCurveTo(-r * .08, r * .08, -r, 0);
    ctx.quadraticCurveTo(-r * .08, -r * .08, 0, -r * 1.28);
    ctx.fill();
    ctx.restore();
  }
  function globe(x, y, r, t) {
    const spin = t * ta / 14,
      ca = Math.cos(spin),
      sa = Math.sin(spin),
      tilt = -.245,
      ct = Math.cos(tilt),
      st = Math.sin(tilt);
    const rot = (v) => {
      let z = v[2] * ca - v[0] * sa;
      return [v[0] * ca + v[2] * sa, v[1] * ct - z * st, v[1] * st + z * ct];
    };
    ctx.save();
    ctx.fillStyle = "#f4b65d";
    ctx.fillRect(x - 3.1, y - r - 4, 6.2, 6);
    ctx.fillStyle = "#fff9ce";
    ctx.fillRect(x - 1.6, y - r - 4, 1.5, 5);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, ta);
    ctx.fillStyle = "#4a183eff";
    ctx.fill();
    ctx.clip();
    let hot = [];
    for (const m of mirrors) {
      const [a, b, c] = rot(m.c);
      if (c < .003) continue;
      const u = 2 * a * c, v = 2 * b * c, z = 2 * c * c - 1;
      const s1 = Math.exp(-((u + .58) ** 2 * 5 + (v + .63) ** 2 * 8 + (z - .42) ** 2 * 3));
      const s2 = Math.exp(-((u - .92) ** 2 * 6 + (v - .11) ** 2 * 12 + (z - .21) ** 2 * 4));
      const s3 = Math.exp(-((u + .13) ** 2 * 7 + (v - .9) ** 2 * 24 + (z + .31) ** 2 * 4));
      const stripe = Math.pow(Math.max(0, Math.cos(u * 6.2 + v * 1.5 + z * 3.1 + m.seed * .35)), 7);
      let val = .31 - .11 * b + .18 * (1 - c) + .63 * s1 + .52 * s2 + .52 * s3 + .14 * stripe + .36 * (m.seed - .5) +
        .2 * (m.grain - .5);
      const sparkle = Math.pow(Math.max(0, Math.sin(t * 2.7 + m.seed * 47 + v * 4)), 17) * Math.pow(m.grain, 4);
      val += .36 * sparkle;
      if (c > .2 && val > .8) hot.push([x + a * r, y + b * r, val]);
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const q = rot(m.corners[k]);
        if (!k) ctx.moveTo(x + q[0] * r, y + q[1] * r);
        else ctx.lineTo(x + q[0] * r, y + q[1] * r);
      }
      ctx.closePath();
      ctx.fillStyle = palette[Math.round(clamp(val) * 255)];
      ctx.fill();
    }
    ctx.restore();
    ctx.lineWidth = .85;
    ctx.strokeStyle = "#ffd595cc";
    ctx.beginPath();
    ctx.arc(x, y, r - .15, 0, ta);
    ctx.stroke();
    for (let [a, b, p] of [[-.43, -.51, 0], [.64, .13, 2.8], [-.16, .83, 4.4], [-.84, .22, 1.75], [.32, -.87, 3.8]]) {
      let v = .35 + .65 * Math.pow(Math.max(0, Math.cos(t * 2.5 + p)), 4);
      if (hot.length) {
        let best = hot.reduce((prev, pt) =>
          Math.hypot(pt[0] - x - a * r, pt[1] - y - b * r) < Math.hypot(prev[0] - x - a * r, prev[1] - y - b * r)
            ? pt
            : prev
        );
        if (Math.hypot(best[0] - x - a * r, best[1] - y - b * r) < r * .24) star(best[0], best[1], 3 + 8 * v, v);
      }
    }
    star(x - r * .74, y - r * .68, 9 + 4 * Math.cos(t * 2), .82);
    star(x + r * .86, y + r * .48, 9 + 2 * Math.sin(t * 2), .74);
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let frame = null;
  let last = null;
  let time = 6.25;

  function paint(now) {
    frame = requestAnimationFrame(paint);
    if (last !== null && now - last < 1000 / 24 - 1) return;
    if (last !== null) time += Math.min(now - last, 100) / 1000;
    last = now;
    ctx.clearRect(0, 0, 112, 112);
    globe(56, 56, 41.5, time);
    if (!canvas.isConnected) still.replaceWith(canvas);
  }

  function update() {
    if (visible && !document.hidden && !calm.matches) {
      if (frame === null) frame = requestAnimationFrame(paint);
    } else {
      cancelAnimationFrame(frame);
      frame = last = null;
      if (calm.matches && canvas.isConnected) canvas.replaceWith(still);
    }
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(badge);
  document.addEventListener("visibilitychange", update);
  calm.addEventListener("change", update);
}

const badge = document.querySelector(".chip-disco");
if (badge && "IntersectionObserver" in window) spin(badge);
