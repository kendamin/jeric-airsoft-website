// One continuous topographic-map field behind the whole page (fixed canvas).
// Contour lines of slowly drifting noise, ~12 fps, half resolution, paused when the tab is hidden.
// Reduced motion: drawn once, never animated. Colour comes from --topo on <html>.
(() => {
  const c = document.getElementById("topo"); if (!c) return;
  const ctx = c.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const save = navigator.connection && navigator.connection.saveData;
  // small value-noise
  const P = new Uint8Array(512); { const p = [...Array(256).keys()]; let s = 7; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
  const fade = t => t * t * (3 - 2 * t);
  const h = (x, y) => P[(P[x & 255] + y) & 511] / 255;
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = fade(xf), v = fade(yf);
    const a = h(xi, yi), b = h(xi + 1, yi), d = h(xi, yi + 1), e = h(xi + 1, yi + 1);
    return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v; };
  const field = (x, y, t) => vn(x * .9 + t, y * .9) * .62 + vn(x * 2.1 - t * .6, y * 2.1 + 3.7) * .28 + vn(x * 4.3, y * 4.3 - t) * .1;
  let W, H, cols, rows, cell = 26, vals, color;
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 1.5);
    W = c.width = Math.round(innerWidth * r); H = c.height = Math.round(innerHeight * r);
    cell = Math.round((innerWidth < 700 ? 22 : 28) * r);
    cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1; vals = new Float32Array(cols * rows);
    color = getComputedStyle(document.documentElement).getPropertyValue("--topo").trim() || "rgba(120,160,200,.12)";
  };
  const draw = t => {
    const sy = (scrollY / innerHeight) * .35;            // the map drifts a little with the page
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) vals[j * cols + i] = field(i * cell / 420, j * cell / 420 + sy, t);
    ctx.clearRect(0, 0, W, H); ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, cell / 26);
    ctx.beginPath();
    for (let lv = .3; lv < .78; lv += .06) {
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = vals[j * cols + i], b = vals[j * cols + i + 1], d = vals[(j + 1) * cols + i + 1], e = vals[(j + 1) * cols + i];
        const k = (a > lv) | ((b > lv) << 1) | ((d > lv) << 2) | ((e > lv) << 3);
        if (k === 0 || k === 15) continue;
        const x = i * cell, y = j * cell;
        const T = [x + cell * (lv - a) / (b - a), y], R = [x + cell, y + cell * (lv - b) / (d - b)],
              B = [x + cell * (lv - e) / (d - e), y + cell], L = [x, y + cell * (lv - a) / (e - a)];
        const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
        switch (k) { case 1: case 14: seg(L, T); break; case 2: case 13: seg(T, R); break; case 3: case 12: seg(L, R); break;
          case 4: case 11: seg(R, B); break; case 5: seg(L, T); seg(R, B); break; case 6: case 9: seg(T, B); break;
          case 7: case 8: seg(L, B); break; case 10: seg(T, R); seg(L, B); break; }
      }
    }
    ctx.stroke();
  };
  size(); draw(0);
  addEventListener("resize", () => { size(); draw(t0); });
  let t0 = 0, last = 0;
  if (still || save) { addEventListener("scroll", () => requestAnimationFrame(() => draw(t0)), { passive: true }); return; }
  const loop = now => { if (now - last > 80) { last = now; t0 = now / 38000; draw(t0); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
