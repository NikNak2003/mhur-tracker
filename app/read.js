/* Screenshot reader for the MHUR results screen ("Rating" tab).
   prep(): runs in the app window. Crops the BATTLE and SUPPORT rows and the
   title out of a screenshot and turns them into clean black-on-white strips.
   parse(): turns the text read from those strips into stats.
   Only reads what the results screen already shows the player. */
(function (root) {
  // Layout of the Rating tab at 1920x1080. Other 16:9 sizes scale from this;
  // wider or taller screens use the centred 16:9 area.
  const REF = {
    rows: [318, 390, 462, 534, 606, 678, 750, 822], half: 19,
    battle: [100, 662], support: [757, 1322],
    title: [880, 1900, 14, 100]
  };
  const DARK = 100;      // a pixel is "text" when its brightest channel is under this
  const OUT = 2;         // strips come out at twice the 1080p size

  function area(w, h) {
    let bw = w, bh = h, ox = 0, oy = 0;
    if (w / h > 16 / 9 + 0.01) { bw = h * 16 / 9; ox = (w - bw) / 2 }
    else if (w / h < 16 / 9 - 0.01) { bh = w * 9 / 16; oy = (h - bh) / 2 }
    return { s: bh / 1080, ox, oy };
  }

  // Black text on white, everything else (pink/blue panels, confetti) gone.
  function mask(id, dark) {
    const d = id.data, lim = dark || DARK; let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.max(d[i], d[i + 1], d[i + 2]) < lim ? 0 : 255;
      if (!v) n++;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    return n;
  }

  // Erase dark shapes touching the left or right edge: the rounded ends of the
  // row's border, which otherwise read as "[" or "(" next to the first digit.
  function clearEdges(id) {
    const { width: w, height: h, data: d } = id, seen = new Uint8Array(w * h), st = [];
    const dark = p => d[p * 4] === 0;
    for (let y = 0; y < h; y++) for (const x of [0, 1, w - 2, w - 1]) { const p = y * w + x; if (dark(p) && !seen[p]) { seen[p] = 1; st.push(p) } }
    let n = 0;
    while (st.length) {
      const p = st.pop(), x = p % w, y = (p - x) / w;
      d[p * 4] = d[p * 4 + 1] = d[p * 4 + 2] = 255; n++;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx; if (!seen[q] && dark(q)) { seen[q] = 1; st.push(q) }
      }
    }
    return n;
  }

  function cut(img, A, x0, x1, y0, y1, edges, scale, dark) {
    const k = scale || OUT;
    const sx = A.ox + x0 * A.s, sy = A.oy + y0 * A.s, sw = (x1 - x0) * A.s, sh = (y1 - y0) * A.s;
    const w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    x.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    const id = x.getImageData(0, 0, w, h); let n = mask(id, dark); if (edges) n -= clearEdges(id); x.putImageData(id, 0, 0);
    return { c, n };
  }

  function stack(parts) {
    const pad = 20, gap = 24;
    const w = Math.max(...parts.map(p => p.width)) + pad * 2;
    const h = parts.reduce((t, p) => t + p.height, 0) + gap * (parts.length - 1) + pad * 2;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    let y = pad; for (const p of parts) { x.drawImage(p, pad, y); y += p.height + gap }
    return c;
  }

  const toPng = c => new Promise((ok, no) => c.toBlob(b => b ? b.arrayBuffer().then(a => ok(new Uint8Array(a)), no) : no(new Error('png')), 'image/png'));

  // img: a decoded image (HTMLImageElement or ImageBitmap)
  // returns { battle, support, title } as PNG bytes (null when a panel looks empty)
  async function prep(img) {
    const A = area(img.width, img.height), out = { rows: {} };
    for (const k of ['battle', 'support']) {
      const [x0, x1] = REF[k], rows = [];
      out.rows[k] = [];
      REF.rows.forEach((y, i) => {
        const r = cut(img, A, x0, x1, y - REF.half, y + REF.half, true);
        if (r.n > 200) { rows.push(r.c); out.rows[k].push(i) }
      });
      out[k] = rows.length ? await toPng(stack(rows)) : null;
    }
    const [tx0, tx1, ty0, ty1] = REF.title, t = cut(img, A, tx0, tx1, ty0, ty1);
    out.title = t.n > 200 ? await toPng(stack([t.c])) : null;
    return out;
  }

  // One BATTLE row cut a few different ways, for a second look when the
  // damage number and its points don't agree (confetti, odd fonts).
  const LOOKS = [[1.5, 100], [2, 80], [2.5, 80], [3, 100]];
  async function rowLooks(img, i, k = 'battle') {
    const A = area(img.width, img.height), [x0, x1] = REF[k], y = REF.rows[i], out = [];
    for (const [k, d] of LOOKS) out.push(await toPng(stack([cut(img, A, x0, x1, y - REF.half, y + REF.half, true, k, d).c])));
    return out;
  }
  async function rowPng(img, k, i) {
    const A = area(img.width, img.height), [x0, x1] = REF[k], y = REF.rows[i];
    return toPng(stack([cut(img, A, x0, x1, y - REF.half, y + REF.half, true).c]));
  }

  /* ---------- reading the text ---------- */
  const digits = s => (s || '').replace(/[^\d]/g, '');
  const num = s => { const d = digits(s); return d ? Number(d) : null };
  const nums = s => (s.match(/\d(?:[\d,.]*\d)?/g) || []).map(num).filter(v => v != null);
  // true when every digit of a appears, in order, inside b (confetti hid some of a)
  function inside(a, b) {
    a = String(a); b = String(b); let i = 0;
    for (const ch of b) if (ch === a[i]) i++;
    return i === a.length;
  }
  const lines = t => (t || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);

  const okDmg = (d, P) => d != null && P != null && Math.floor(d * 1.5) === P;
  // "11,611 Damage 17416": label number before "Dam", points after it
  function damageLine(line) {
    const l = line.replace(/[‘’'`"“”]/g, '');
    const m = l.match(/(\d(?:[\d,.]*\d)?)\s*D\s*a\s*m/i);
    if (!m) return null;
    const after = nums(l.slice(m.index + m[0].length));
    return { L: num(m[1]), P: after.length ? after[after.length - 1] : null };
  }
  // Decide the damage from one or more reads of the row.
  // ok: the label and points agree. fixed: a hidden digit was recovered from the points.
  function settleDamage(pairs) {
    pairs = pairs.filter(Boolean);
    const tally = a => { const c = new Map(); for (const v of a) c.set(v, (c.get(v) || 0) + 1); return [...c].sort((x, y) => y[1] - x[1]).map(x => x[0]) };
    const direct = tally(pairs.filter(p => okDmg(p.L, p.P)).map(p => p.L));
    if (direct.length) return { v: direct[0], ok: true };
    const L = tally(pairs.map(p => p.L).filter(v => v != null))[0] ?? null;
    const Ds = tally(pairs.filter(p => p.P != null && okDmg(Math.ceil(p.P / 1.5), p.P)).map(p => Math.ceil(p.P / 1.5)));
    const D = Ds.find(d => L == null || (d > L && inside(L, d)));
    if (D != null) return { v: D, ok: true, fixed: true };
    return { v: L, ok: false };
  }

  const CONFETTI = 'Confetti covered part of the damage number, so it was worked out from the points next to it.';
  function settle(r, pairs) {
    const d = settleDamage(pairs);
    r.damage = d.v; r.dmgOk = !!d.ok;
    r.notes = r.notes.filter(n => n !== CONFETTI); r.check = r.check.filter(k => k !== 'dmg');
    if (d.fixed) r.notes.push(CONFETTI);
    if (d.v != null && !d.ok && pairs.some(p => p.P != null)) r.check.push('dmg');
  }
  // A second look at the damage row: texts from rowLooks()
  // A second look at one row (several ways), to confirm a number whose points
  // confetti hid: the last number on the row is the points.
  const POINTS = { kos: v => v * 1000, survived: v => v * 3, recovered: v => v };
  const OKKEY = { kos: 'kosOk', survived: 'survOk', recovered: 'recOk' };
  function confirmRow(r, field, texts) {
    const want = POINTS[field](r[field]);
    for (const t of texts) { const n = nums((t || '').replace(/[‘’'`"“”]/g, '')); if (n.length && n[n.length - 1] === want) { r[OKKEY[field]] = true; return true } }
    return false;
  }
  function recheckDamage(r, texts) {
    const pairs = [r.dmgRead, ...texts.map(t => lines(t).map(damageLine).find(Boolean))];
    settle(r, pairs);
    return r;
  }

  function parse(t) {
    const B = lines(t.battle), S = lines(t.support), T = (t.title || '').replace(/\s+/g, ' ').trim();
    const r = { champion: null, kos: null, damage: null, recovered: null, survived: null, title: T, mode: null, check: [], notes: [], found: 0 };

    const tail = l => { const n = nums(l); return n.length ? n[n.length - 1] : null };
    for (const [bi, line] of B.entries()) {
      const l = line.replace(/[‘’'`"“”]/g, '');
      const pts = tail(l);
      if (pts != null) r.battleMin = r.battleMin == null ? pts : Math.min(r.battleMin, pts);
      // a row we can't name whose points look like K.O.s (x1000): maybe a K.O. row confetti covered
      if (pts && pts % 1000 === 0 && !/ch?amp|ampion|d\s*a\s*m|surv|level|lev|item|acqu|achiev|phase|top|used|assist|\bK\W{0,3}[O0Q]{1,2}\W{0,3}[xX×*]/i.test(l)) r.koLike = true;
      if (/ch?amp|hampi|ampion/i.test(l)) { r.champion = true; r.found++; continue }
      const dl = damageLine(l);
      if (dl && r.damage == null) {
        r.dmgRead = dl; r.dmgLine = bi; settle(r, [dl]);
        if (r.damage != null) r.found++;
        continue;
      }
      let m;
      if (/achiev|assist|phase|top/i.test(l)) continue;
      m = l.match(/\bK\s*[.,:]?\s*[O0Q]{1,2}\s*[.,:]?\s*[xX×*]\s*(\d{1,2})\b/);
      if (m && r.kos == null) {
        const L = Number(m[1]), after = nums(l.slice(m.index + m[0].length)), P = after.length ? after[after.length - 1] : null;
        let v = L;
        if (P != null && P % 1000 === 0 && P > 0 && P / 1000 !== L) {
          const k = P / 1000;
          if (k > L && inside(L, k)) { v = k; r.notes.push('Confetti covered part of the K.O. number, so it was worked out from the points.') }
          else r.check.push('kos');
        }
        r.kos = v; r.kosOk = P != null && P % 1000 === 0 && P / 1000 === v; r.kosLine = bi; r.found++; continue;
      }
      // "Survived for 18 m 33 s 3339": points are always the seconds x 3
      if (/surv\w*\s*f?or/i.test(l) && r.survived == null) {
        m = l.match(/surv\w*\s*f?or\s*(\d{1,2})\s*m\D{0,3}(\d{1,2})/i);
        const P = pts != null && pts % 3 === 0 && pts >= 30 ? pts / 3 : null;
        let v = m && Number(m[2]) < 60 ? Number(m[1]) * 60 + Number(m[2]) : null;
        if (v == null || (P != null && P !== v && P > v && inside(Math.floor(v / 60), Math.floor(P / 60)))) v = P;
        r.survived = v; r.survOk = P != null && v === P; r.survLine = bi; r.found++; continue;
      }
    }

    for (const [si, line] of S.entries()) {
      const l = line.replace(/[‘’'`"“”]/g, '');
      if (/phase|top|rescu/i.test(l)) continue;
      if (/cov|vere/i.test(l)) r.recLike = true;
      // "Teammates Recovered: 812" (confetti can eat letters: "Teammat fFec vered: 132")
      const m = l.match(/(?:re\s*c\w*|\w*ver\w*)\s*[.:;,]?\s*(?=\d)/i);
      if (!m || !/tea|mat/i.test(l.slice(0, m.index + 3))) continue;
      const ns = nums(l.slice(m.index + m[0].length));
      if (!ns.length) continue;
      let L = ns[0], P = ns.length > 1 ? ns[ns.length - 1] : null;
      let v = L;
      if (P != null && P > L && inside(L, P)) { v = P; r.notes.push('Confetti covered part of the Teammates Recovered number, so it was taken from the points.') }
      r.recovered = v; r.recOk = P != null && v === P; r.recLine = si; r.found++; break;
    }

    r.battleLines = B.length; r.supportLines = S.length;
    if (r.found && r.champion == null) r.champion = false;
    if (T) r.mode = modeOf(T);
    return r;
  }

  // Edit distance, for words the OCR got slightly wrong ("Unrankcd", "Rankd").
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  // The title reads "Team Battle - Ranked Match" or "Team Battle - Unranked Match".
  // "Unranked" contains "ranked", so compare whole words, letting the OCR be off by a
  // letter or two. Anything else that still reads like a results title is Other.
  // Returns null when the title is too garbled to tell.
  function modeOf(title) {
    const w = title.toLowerCase().replace(/[^a-z]+/g, ' ').trim().split(' ').filter(Boolean);
    const words = [...w, ...w.slice(1).map((x, i) => w[i] + x)];   // also "un ranked" -> "unranked"
    let best = null;
    for (const x of words) {
      if (x.length < 4 || x.length > 10) continue;
      const u = lev(x, 'unranked'), k = lev(x, 'ranked'), d = Math.min(u, k);
      if (d > 2 || (k <= u && k > 1)) continue;   // "ranked" itself must be close: it's short
      const m = u <= k ? 'Unranked' : 'Ranked';
      if (!best || d < best.d || (d === best.d && m === 'Unranked')) best = { m, d };
    }
    if (best) return best.m;
    return /battle|match|attle|atch|team|event|custom|training|tutorial|private|practice/.test(title.toLowerCase()) ? 'Other' : null;
  }

  // The results only show a K.O. row if you got one, and a Teammates Recovered
  // row if you healed someone. When the row isn't there, the stat is 0, as long
  // as the list couldn't have scrolled it out of view (rows are sorted by points).
  function fillZeros(r, n) {
    r.zeroed = [];
    if (!r.found) return r;
    const full = REF.rows.length;
    if (r.kos == null && !r.koLike && (n.battle < full || (r.battleMin != null && r.battleMin < 1000))) { r.kos = 0; r.kosOk = true; r.zeroed.push('kos') }
    if (r.recovered == null && !r.recLike && n.support < full) { r.recovered = 0; r.recOk = true; r.zeroed.push('recovered') }
    return r;
  }

  // Is this picture the Rating tab of the results screen? Checks the colour of
  // 8 spots that always look the same there (panel headers, the pink and blue
  // panels, the Rating tab, the yellow background). Confetti can cover a spot
  // or two, so 6 of 8 is enough. Cheap: works on a 480-wide copy, about a
  // millisecond, once a second.
  const SPOTS = [
    [110, 200, 236, 262, [91, 38, 48]], [560, 650, 236, 262, [91, 38, 48]],
    [712, 800, 236, 262, [49, 74, 103]], [1230, 1320, 236, 262, [49, 74, 103]],
    [72, 90, 300, 830, [238, 45, 95]], [728, 746, 300, 830, [80, 167, 227]],
    [90, 180, 120, 160, [68, 59, 7]], [700, 850, 20, 60, [255, 215, 3]]
  ];
  let small = null;
  function isResults(src, w, h) {
    w = w || src.width; h = h || src.height;
    if (!w || !h) return { hit: false, score: 0 };
    const A = area(w, h), t = 0.25 / A.s;
    const cw = Math.max(1, Math.round(w * t)), ch = Math.max(1, Math.round(h * t));
    if (!small) small = document.createElement('canvas');
    if (small.width !== cw || small.height !== ch) { small.width = cw; small.height = ch }
    const x = small.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, 0, 0, cw, ch);
    const ox = A.ox * t, oy = A.oy * t;
    let score = 0, bright = 0;
    for (const [x0, x1, y0, y1, want] of SPOTS) {
      const sx = Math.round(ox + x0 * .25), sy = Math.round(oy + y0 * .25);
      const sw = Math.max(1, Math.round((x1 - x0) * .25)), sh = Math.max(1, Math.round((y1 - y0) * .25));
      const d = x.getImageData(sx, sy, sw, sh).data, ch3 = [[], [], []];
      for (let i = 0; i < d.length; i += 4) { ch3[0].push(d[i]); ch3[1].push(d[i + 1]); ch3[2].push(d[i + 2]) }
      const med = ch3.map(a => { a.sort((p, q) => p - q); return a[a.length >> 1] });
      const dist = Math.hypot(med[0] - want[0], med[1] - want[1], med[2] - want[2]);
      if (dist <= 45) score++;
      bright += med[0] + med[1] + med[2];
    }
    // blank: every spot is near black, as when Windows can't see a full-screen game
    return { hit: score >= 6, score, blank: bright / (SPOTS.length * 3) < 8 };
  }

  const api = { fillZeros, prep, parse, modeOf, rowLooks, rowPng, recheckDamage, confirmRow, damageLine, area, REF, isResults };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MHURReader = api;
})(typeof window !== 'undefined' ? window : globalThis);
