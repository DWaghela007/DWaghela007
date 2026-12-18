// GitHub profile visuals: "The Signed-off Spec".
// A QA specification sheet in paper & ink, annotated by a reviewer's red pen.
// Every visual is generated twice (light "paper" / dark "ink") and README.md picks
// the right one with <picture> + prefers-color-scheme, matching the viewer's GitHub theme.
//
// Run from the github-profile folder:  node tools/generate.mjs
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith(".svg")) rmSync(join(OUT, f)); // regenerate cleanly

const THEMES = {
  light: {
    sheet: "#FBFAF6", ink: "#16181D", muted: "#555B66", faint: "#8A8F98",
    rule: "#E6E1D5", ruled: "#EEEAE0", pen: "#D9412B", tick: "#16834A", border: "#E2DDD1",
  },
  dark: {
    sheet: "#10151E", ink: "#ECE9E2", muted: "#A2A8B3", faint: "#6E7582",
    rule: "#273041", ruled: "#171E2A", pen: "#FF6A55", tick: "#3DD68C", border: "#283142",
  },
};

const SERIF = `Georgia, 'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', 'Times New Roman', 'DejaVu Serif', serif`;
const SANS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, 'DejaVu Sans', sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, 'Cascadia Code', Consolas, 'Liberation Mono', 'DejaVu Sans Mono', monospace`;
const EASE = "cubic-bezier(.2,.7,.2,1)";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const delay = (s) => `style="animation-delay:${s}s"`;
const f1 = (n) => n.toFixed(1);

// Visible by default; animations only play *into* that state, so reduced motion simply shows everything.
const BASE_CSS = `
  .serif{font-family:${SERIF}} .sans{font-family:${SANS}} .mono{font-family:${MONO}}
  @keyframes up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
  @keyframes fade{from{opacity:0}to{opacity:1}}
  @keyframes draw{from{stroke-dashoffset:1.02}to{stroke-dashoffset:0}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
  @keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .up{animation:up .9s ${EASE} both}
  .fade{animation:fade 1s ease both}
  /* dash 1 + gap 2, starting just past the path: no round-cap "dot" shows before the stroke draws */
  .pen{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 2;stroke-dashoffset:0;animation:draw 1s ease-out both}
  .blink{animation:blink 1.1s steps(1) infinite}
  .bar{transform-box:fill-box;transform-origin:0 0;animation:bar 1.1s ${EASE} both}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
`;

function write(name, w, h, label, body, css = "") {
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${BASE_CSS}${css}</style>
${body}
</svg>
`;
  writeFileSync(join(OUT, name), doc);
  console.log("wrote", name);
}

// ── hand-drawn red-pen helpers ───────────────────────────────────────────
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function smooth(pts) {
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d;
}
/** A reviewer's pen circle: slightly wobbly and overshooting its start. */
function penCircle(cx, cy, rx, ry, seed = 1) {
  const r = rng(seed), pts = [];
  const start = -2.6, sweep = 2 * Math.PI + 0.55;
  for (let i = 0; i <= 22; i++) {
    const a = start + (sweep * i) / 22, j = 1 + (r() - 0.5) * 0.07 + i * 0.0025;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  return smooth(pts);
}
function penUnderline(x1, x2, y, seed = 2) {
  const r = rng(seed), pts = [];
  const n = Math.max(6, Math.round((x2 - x1) / 40));
  for (let i = 0; i <= n; i++) pts.push([x1 + ((x2 - x1) * i) / n, y + (r() - 0.5) * 4 - (i / n) * 3]);
  return smooth(pts);
}
const tick = (x, y, s = 1) => `M${f1(x)} ${f1(y)} l${f1(5 * s)} ${f1(6.5 * s)} l${f1(12 * s)} ${f1(-16 * s)}`;
const pen = (d, t, w, at, dur = 1) =>
  `<path class="pen" pathLength="1" d="${d}" stroke="${t.pen}" stroke-width="${w}" style="animation-delay:${at}s;animation-duration:${dur}s"/>`;
const penTick = (d, t, w, at) =>
  `<path class="pen" pathLength="1" d="${d}" stroke="${t.tick}" stroke-width="${w}" style="animation-delay:${at}s;animation-duration:.45s"/>`;

function sheet(t, w, h, ruled = true) {
  const lines = ruled
    ? Array.from({ length: Math.floor(h / 30) }, (_, i) => `<line x1="0" y1="${30 + i * 30}" x2="${w}" y2="${30 + i * 30}" stroke="${t.ruled}"/>`).join("")
    : "";
  return `<defs><clipPath id="clip"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="16"/></clipPath></defs>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="16" fill="${t.sheet}" stroke="${t.border}"/>
<g clip-path="url(#clip)">${lines}</g>`;
}

function seal(t, cx, cy, r, text, at = 0) {
  const ring = r - 16;
  return `<defs><path id="ring" d="M${cx - ring} ${cy} a${ring} ${ring} 0 1 1 ${2 * ring} 0 a${ring} ${ring} 0 1 1 ${-2 * ring} 0"/></defs>
<g class="fade" ${delay(at)}>
  <g transform="rotate(-9 ${cx} ${cy})">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.pen}" stroke-width="2.2" opacity=".9"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 30}" fill="none" stroke="${t.pen}" stroke-width="1.2" opacity=".75"/>
    <g class="ring"><text class="mono" font-size="12.5" font-weight="700" fill="${t.pen}" letter-spacing="2.2"><textPath href="#ring" textLength="${f1(2 * Math.PI * ring - 6)}" lengthAdjust="spacing">${esc(text)}</textPath></text></g>
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" class="serif" font-size="${r > 90 ? 40 : 32}" font-weight="700" fill="${t.pen}">QA</text>
    <text x="${cx}" y="${cy + 24}" text-anchor="middle" class="mono" font-size="${r > 90 ? 10.5 : 9}" letter-spacing="2" fill="${t.pen}">SINCE 2017</text>
  </g>
</g>`;
}
const sealCss = (cx, cy) => `.ring{transform-box:view-box;transform-origin:${cx}px ${cy}px;animation:spin 48s linear infinite}`;

// ── 1. HERO ──────────────────────────────────────────────────────────────
function hero(theme) {
  const t = THEMES[theme], W = 1000, H = 470, scx = 868, scy = 186;
  const checks = [["9+ years in QA", 84], ["20+ member QA team led", 300], ["ISTQB CTFL · PSM I", 584]];
  const checkEls = checks.map(([label, x], i) => `
<g class="up" ${delay(1.1 + i * 0.15)}>
  <rect x="${x}" y="377" width="22" height="22" rx="3" fill="none" stroke="${t.ink}" stroke-width="1.6"/>
  <text x="${x + 34}" y="394" class="sans" font-size="17" fill="${t.ink}">${esc(label)}</text>
</g>
${penTick(tick(x + 3, 388, 1.05), t, 3, 1.35 + i * 0.2)}`).join("");

  const body = `
${sheet(t, W, H)}
<line x1="62" y1="1" x2="62" y2="${H - 1}" stroke="${t.pen}" stroke-opacity=".28"/>
<g class="fade">
  <text x="84" y="52" class="mono" font-size="12.5" letter-spacing="2" fill="${t.faint}">DOC QA-001  ·  PROFILE SPECIFICATION</text>
  <text x="${W - 40}" y="52" text-anchor="end" class="mono" font-size="12.5" letter-spacing="2" fill="${t.faint}">REV 2026.12  ·  AHMEDABAD, IN</text>
</g>
<text class="serif up" ${delay(0.15)} x="80" y="158" font-size="76" font-weight="700" letter-spacing="-1.5" fill="${t.ink}">Dhaval Vaghela</text>
${pen(penUnderline(354, 668, 178, 7), t, 3.2, 0.9, 0.8)}
<text class="serif up" ${delay(0.35)} x="84" y="232" font-size="30" font-style="italic" fill="${t.ink}">QA Manager, Scrum Master &amp; Product Builder</text>
<text class="sans up" ${delay(0.5)} x="84" y="280" font-size="18" fill="${t.muted}">I lead QA teams that ship on time, with zero critical production</text>
<text class="sans up" ${delay(0.55)} x="84" y="306" font-size="18" fill="${t.muted}">defects for 18+ months. I bring AI into testing, and I built Sparrow.</text>
<line x1="84" y1="346" x2="${W - 40}" y2="346" stroke="${t.rule}"/>
${checkEls}
${seal(t, scx, scy, 96, "QUALITY ASSURED · REVIEWED · TESTED · SIGNED OFF · ", 0.6)}
<text class="mono fade" ${delay(1.8)} x="${W - 40}" y="438" text-anchor="end" font-size="12" letter-spacing="1.5" fill="${t.faint}">STATUS: <tspan fill="${t.tick}" font-weight="700">APPROVED</tspan><tspan class="blink" fill="${t.pen}"> ▍</tspan></text>`;
  write(`hero-${theme}.svg`, W, H,
    "Dhaval Vaghela — QA Manager, Scrum Master & Product Builder. I lead QA teams that ship on time, with zero critical production defects for 18+ months. I bring AI into testing, and I built Sparrow. 9+ years in QA, 20+ member QA team led, ISTQB CTFL and PSM I.",
    body, sealCss(scx, scy));
}

// ── 2. PROJECT CARDS ─────────────────────────────────────────────────────
function projectCard(theme, kind) {
  const t = THEMES[theme], W = 500, H = 360;
  const isPw = kind === "playwright";
  const meta = isPw ? "PROJECT 01  ·  TYPESCRIPT" : "PROJECT 02  ·  PYTHON";
  const title = isPw ? ["Playwright E2E", "Framework"] : ["Test Garden", ""];
  const desc = isPw
    ? ["Page objects, fixtures, data-driven tests,", "cross-browser CI and a live report."]
    : ["Turns a Playwright run into an animated", "garden: failures wilt, flaky tests flicker."];
  let viz = "";
  if (isPw) {
    const rows = ["chromium", "firefox", "webkit", "mobile-chrome"];
    viz = rows.map((b, i) => {
      const y = 222 + i * 24;
      return `<g class="up" ${delay(0.4 + i * 0.12)}>
  <text x="34" y="${y}" class="mono" font-size="14" fill="${t.ink}">${b}</text>
  <rect x="170" y="${y - 10}" width="220" height="8" rx="4" fill="${t.rule}"/>
  <rect class="bar" ${delay(0.5 + i * 0.12)} x="170" y="${y - 10}" width="220" height="8" rx="4" fill="${t.tick}"/>
  <text x="404" y="${y}" class="mono" font-size="13" fill="${t.muted}">26/26</text>
</g>`;
    }).join("");
  } else {
    const flowers = [[60, 70, "#4d8dff"], [112, 92, "wilt"], [178, 60, "#f59e0b"], [230, 84, "#e879a6"], [282, 44, "bud"], [334, 76, "#8b7cff"], [386, 88, "#4d8dff"], [438, 66, "#e879a6"]];
    // Living garden: each stem grows, its head blooms, then every plant sways at its own pace.
    // Wilted flower drops its petal, the flaky one flickers, the bud swells. Static end state = finished garden.
    const FLAKY = 5;
    const o = (x, y) => `transform-origin:${f1(x)}px ${f1(y)}px`;
    viz = `<line x1="34" y1="292" x2="466" y2="292" stroke="${t.rule}" stroke-width="2"/>` + flowers.map(([x, h, c], i) => {
      const top = 292 - h, t0 = 0.45 + i * 0.11;
      const sway = `style="animation:sway ${f1(2.6 + (i % 3) * 0.7)}s ease-in-out ${f1(-i * 0.55)}s infinite alternate;${o(x, 292)}"`;
      const grow = `style="animation:grow .8s ${EASE} ${f1(t0)}s both;${o(x, 292)}"`;
      if (c === "wilt") {
        const hy = 292 - h * 0.5 + 8, drop = f1(292 - hy - 6);
        return `<g ${sway}><path pathLength="1" class="pen" style="animation-delay:${f1(t0)}s;stroke-width:2.2" d="M${x} 292 Q${x + 2} ${top} ${x + 26} ${292 - h * 0.5}" stroke="${t.faint}"/>
  <ellipse cx="${x + 27}" cy="${f1(hy)}" rx="4" ry="7" fill="${t.pen}" opacity=".75" style="animation:petal 5.5s ease-in ${f1(t0 + 1)}s infinite both;${o(x + 27, hy)};--d:${drop}px"/></g>`;
      }
      if (c === "bud") {
        return `<g ${sway}><line ${grow} x1="${x}" y1="292" x2="${x}" y2="${top}" stroke="${t.tick}" stroke-width="2.2"/><ellipse cx="${x}" cy="${top - 5}" rx="3.6" ry="7" fill="${t.tick}" opacity=".6" style="animation:bloom .6s ease-out ${f1(t0 + 0.6)}s both, bud 1.8s ease-in-out ${f1(t0 + 1.3)}s infinite alternate;${o(x, top + 2)}"/></g>`;
      }
      const petals = Array.from({ length: 6 }, (_, k) => {
        const a = (k * Math.PI) / 3, px = x + Math.cos(a) * 9, py = top + Math.sin(a) * 9;
        return `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="7" ry="4" transform="rotate(${k * 60} ${f1(px)} ${f1(py)})" fill="${c}"/>`;
      }).join("");
      const head = `<g style="animation:bloom .75s ease-out ${f1(t0 + 0.6)}s both;${o(x, top)}">${petals}<circle cx="${x}" cy="${top}" r="4.2" fill="#fcd34d"/></g>`;
      const flick = i === FLAKY ? `<g style="animation:flick 3.8s linear ${f1(t0 + 2)}s infinite">${head}</g>` : head;
      return `<g ${sway}><line ${grow} x1="${x}" y1="292" x2="${x}" y2="${top}" stroke="${t.tick}" stroke-width="2.2"/>${flick}</g>`;
    }).join("");
  }
  const footer = isPw ? "104 tests  ·  4 browsers  ·  0 flaky" : "5 flower states  ·  22 unit tests";
  // Red-pen mark on the headline number of each card.
  const ann = isPw
    ? pen(penCircle(279, 333, 46, 15, 11), t, 2.4, 1.3, 0.9)
    : pen(penUnderline(34, 156, 344, 5), t, 2.6, 1.3, 0.7);
  const body = `
${sheet(t, W, H, false)}
<text class="mono fade" x="34" y="46" font-size="12" letter-spacing="2" fill="${t.faint}">${meta}</text>
<text class="mono fade" x="${W - 34}" y="46" text-anchor="end" font-size="15" fill="${t.pen}">→</text>
<text class="serif up" ${delay(0.1)} x="32" y="94" font-size="34" font-weight="700" letter-spacing="-.5" fill="${t.ink}">${esc(title[0])}</text>
${title[1] ? `<text class="serif up" ${delay(0.15)} x="32" y="132" font-size="34" font-weight="700" letter-spacing="-.5" fill="${t.ink}">${esc(title[1])}</text>` : ""}
<text class="sans up" ${delay(0.25)} x="34" y="${isPw ? 168 : 130}" font-size="15.5" fill="${t.muted}">${esc(desc[0])}</text>
<text class="sans up" ${delay(0.3)} x="34" y="${isPw ? 189 : 151}" font-size="15.5" fill="${t.muted}">${esc(desc[1])}</text>
${viz}
<line x1="34" y1="312" x2="${W - 34}" y2="312" stroke="${t.rule}"/>
<text class="mono fade" ${delay(0.8)} x="34" y="338" font-size="13" letter-spacing="1" fill="${t.ink}">${esc(footer)}</text>
${ann}`;
  const label = isPw
    ? "Project 01: Playwright E2E Framework in TypeScript. Page objects, fixtures, data-driven tests, cross-browser CI and a live report. 104 tests across Chromium, Firefox, WebKit and mobile Chrome, 0 flaky."
    : "Project 02: Test Garden in Python. Turns a Playwright run into an animated garden where failures wilt and flaky tests flicker. 5 flower states, 22 unit tests.";
  const gardenCss = isPw ? "" : `
  @keyframes sway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
  @keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
  @keyframes bloom{0%{transform:scale(0) rotate(-120deg)}70%{transform:scale(1.15) rotate(8deg)}100%{transform:scale(1) rotate(0)}}
  @keyframes bud{from{transform:scale(1)}to{transform:scale(1.15,1.3)}}
  @keyframes flick{0%,7%,11%,15%,100%{opacity:1}8%,10%{opacity:.15}12%,14%{opacity:.3}}
  @keyframes petal{0%{opacity:0;transform:translateY(-6px)}12%,55%{opacity:.75;transform:none}82%{opacity:.75;transform:translate(6px,var(--d)) rotate(80deg)}100%{opacity:0;transform:translate(6px,var(--d)) rotate(90deg)}}`;
  write(`project-${kind}-${theme}.svg`, W, H, label, body, gardenCss);
}

// ── 3. IMPACT SCORECARD ──────────────────────────────────────────────────
function impact(theme) {
  const t = THEMES[theme], W = 1000, H = 392;
  const tiles = [
    ["18+", "months with zero critical", "production defects", "NUWAVE · 5+ AGILE PROJECTS"],
    ["+45%", "defect detection accuracy", "with AI-augmented QA", "COPILOT · CLAUDE AI · ROVO"],
    ["−40%", "production defects via quality", "gates and shift-left", "STLC IN EVERY SPRINT"],
    ["−30%", "manual regression effort", "with Playwright + TypeScript", "BUILT WITH GITHUB COPILOT"],
    ["99%", "pre-production detection", "on a 100K+ user platform", "ECLINICALWORKS · HIPAA"],
    ["0", "major findings across", "2 external ISO audits", "ISO 9001 · ISO 27001"],
  ];
  const cw = 333, ch = 186;
  const els = tiles.map(([v, a, b, src], i) => {
    const x = (i % 3) * cw, y = Math.floor(i / 3) * ch + 10;
    return `<g class="up" ${delay(0.1 + i * 0.1)}>
  <text x="${x + 34}" y="${y + 82}" class="serif" font-size="62" font-weight="700" letter-spacing="-2" fill="${t.ink}">${esc(v)}</text>
  <text x="${x + 36}" y="${y + 114}" class="sans" font-size="15.5" fill="${t.muted}">${esc(a)}</text>
  <text x="${x + 36}" y="${y + 135}" class="sans" font-size="15.5" fill="${t.muted}">${esc(b)}</text>
  <text x="${x + 36}" y="${y + 162}" class="mono" font-size="11" letter-spacing="1.4" fill="${t.faint}">${esc(src)}</text>
</g>`;
  }).join("");
  const grid = `
<line x1="${cw}" y1="26" x2="${cw}" y2="${H - 26}" stroke="${t.rule}"/>
<line x1="${2 * cw}" y1="26" x2="${2 * cw}" y2="${H - 26}" stroke="${t.rule}"/>
<line x1="26" y1="${ch + 10}" x2="${W - 26}" y2="${ch + 10}" stroke="${t.rule}"/>`;
  const marks =
    pen(penCircle(90, 70, 74, 42, 3), t, 2.6, 1.0, 0.9) + // circle "18+"
    pen(penUnderline(366, 522, 104, 9), t, 2.6, 1.4, 0.6) + // underline "+45%"
    penTick(tick(752, 254, 1.3), t, 3.2, 1.8); // tick beside "0" major findings
  const body = `
${sheet(t, W, H, false)}
${grid}
${els}
${marks}`;
  write(`impact-${theme}.svg`, W, H,
    "Impact: 18+ months with zero critical production defects; +45% defect detection accuracy with AI-augmented QA; −40% production defects through quality gates and shift-left; −30% manual regression effort with Playwright and TypeScript; 99% pre-production detection on a 100K+ user platform; 0 major findings across 2 external ISO audits.",
    body);
}

// ── 4. SIGN-OFF ──────────────────────────────────────────────────────────
function signoff(theme) {
  const t = THEMES[theme], W = 1000, H = 200, scx = 880, scy = 100;
  const body = `
${sheet(t, W, H)}
<line x1="62" y1="1" x2="62" y2="${H - 1}" stroke="${t.pen}" stroke-opacity=".28"/>
<text class="mono fade" x="84" y="52" font-size="12.5" letter-spacing="2" fill="${t.faint}">REVIEW  ·  FINAL SIGN-OFF</text>
<text class="serif up" ${delay(0.1)} x="82" y="106" font-size="40" font-weight="700" letter-spacing="-.8" fill="${t.ink}">Reviewed, tested &amp; <tspan fill="${t.pen}" font-style="italic">signed off.</tspan></text>
${pen(penUnderline(466, 676, 122, 4), t, 2.8, 0.7, 0.6)}
${pen(penUnderline(490, 664, 131, 8), t, 2.2, 1.15, 0.5)}
<text class="mono fade" ${delay(1.2)} x="84" y="164" font-size="12.5" letter-spacing="1.6" fill="${t.muted}">DHAVAL VAGHELA  ·  QA MANAGER</text>
${seal(t, scx, scy, 84, "QUALITY ASSURED · SHIP WITH CONFIDENCE · ", 0.4)}`;
  write(`signoff-${theme}.svg`, W, H, "Reviewed, tested & signed off. — Dhaval Vaghela, QA Manager", body, sealCss(scx, scy));
}

// ── shared: sheet header line ────────────────────────────────────────────
const sheetHead = (t, W, left, right) => `
<g class="fade">
  <text x="44" y="46" class="mono" font-size="12.5" letter-spacing="2" fill="${t.faint}">${esc(left)}</text>
  <text x="${W - 44}" y="46" text-anchor="end" class="mono" font-size="12.5" letter-spacing="2" fill="${t.faint}">${esc(right)}</text>
</g>
<line x1="44" y1="64" x2="${W - 44}" y2="64" stroke="${t.rule}"/>`;

// ── 5. EXPERIENCE: revision history ──────────────────────────────────────
function experience(theme) {
  const t = THEMES[theme], W = 1000;
  const rows = [
    ["2023 – NOW", "QA Manager", "Nuwave Communication, Inc", ["Led a 20+ member QA team across", "5+ Agile projects, 100% on-time releases"]],
    ["2022 – 2023", "Senior QA", "Ikigai Infotech", ["−35% customer-reported defects", "on a SaaS email outreach platform"]],
    ["2019 – 2022", "Quality Analyst", "eClinicalWorks", ["99% pre-production detection,", "zero HIPAA compliance violations"]],
    ["2019", "QA Engineer", "Amar Infotech", ["50+ critical UI/UX defects found", "on travel & e-commerce platforms"]],
    ["2017 – 2019", "Jr. QA Engineer", "FireFly Batteries Pvt Ltd", ["Firmware validation for embedded", "battery management systems"]],
  ];
  const top = 112, RH = 88, H = top + rows.length * RH + 20;
  const railX = 64;
  const els = rows.map(([period, role, company, result], i) => {
    const y = top + i * RH, cur = i === 0;
    return `<g class="up" ${delay(0.15 + i * 0.12)}>
  <circle cx="${railX}" cy="${y + 30}" r="11" fill="${t.sheet}" stroke="${cur ? t.tick : t.rule}" stroke-width="1.8"/>
  <text x="96" y="${y + 36}" class="mono" font-size="13" letter-spacing="1" fill="${cur ? t.ink : t.muted}" font-weight="${cur ? 700 : 400}">${esc(period)}</text>
  <text x="252" y="${y + 36}" class="serif" font-size="25" font-weight="700" fill="${t.ink}">${esc(role)}</text>
  <text x="253" y="${y + 60}" class="mono" font-size="12" letter-spacing="1" fill="${t.faint}">${esc(company.toUpperCase())}</text>
  <text x="590" y="${y + 30}" class="sans" font-size="16" fill="${t.ink}">${esc(result[0])}</text>
  <text x="590" y="${y + 52}" class="sans" font-size="16" fill="${t.muted}">${esc(result[1])}</text>
  ${i < rows.length - 1 ? `<line x1="96" y1="${y + RH - 6}" x2="${W - 44}" y2="${y + RH - 6}" stroke="${t.rule}"/>` : ""}
</g>
${penTick(tick(railX - 7, y + 30, 0.72), t, 2.6, 0.5 + i * 0.15)}`;
  }).join("");
  const body = `
${sheet(t, W, H, false)}
${sheetHead(t, W, "REVISION HISTORY  ·  2017 → PRESENT", "5 ROLES  ·  9+ YEARS")}
<text class="mono fade" x="96" y="94" font-size="11" letter-spacing="2" fill="${t.faint}">PERIOD</text>
<text class="mono fade" x="253" y="94" font-size="11" letter-spacing="2" fill="${t.faint}">ROLE</text>
<text class="mono fade" x="590" y="94" font-size="11" letter-spacing="2" fill="${t.faint}">SIGNATURE RESULT</text>
<line x1="${railX}" y1="${top + 30}" x2="${railX}" y2="${top + (rows.length - 1) * RH + 30}" stroke="${t.rule}" stroke-width="2"/>
${els}
${pen(penCircle(332, top + 27, 98, 24, 21), t, 2.4, 1.3, 0.9)}`;
  write(`experience-${theme}.svg`, W, H,
    "Experience, revision history 2017 to present: QA Manager at Nuwave Communication (2023–now), led a 20+ member QA team across 5+ Agile projects with 100% on-time releases; Senior QA at Ikigai Infotech (2022–2023), −35% customer-reported defects; Quality Analyst at eClinicalWorks (2019–2022), 99% pre-production detection and zero HIPAA violations; QA Engineer at Amar Infotech (2019), 50+ critical UI/UX defects found; Jr. QA Engineer at FireFly Batteries (2017–2019), embedded firmware validation.",
    body);
}

// ── 6. AI IN THE TESTING LOOP ────────────────────────────────────────────
function aiLoop(theme) {
  const t = THEMES[theme], W = 1000, H = 400;
  const steps = [
    ["GitHub Copilot", ["Maps every area a", "change can affect"], "TECH LEADS CONFIRM"],
    ["Rovo in Jira", ["Turns the story into", "test scenarios"], "QA REVIEWS & ADDS"],
    ["Claude + Copilot", ["Playwright + TypeScript", "automation"], "CODE REVIEW"],
    ["My bug agent", ["Screenshot or title to a", "complete Jira bug report"], "TESTER RE-RUNS IT"],
  ];
  const colW = (W - 88) / 4;
  const els = steps.map(([tool, job, check], i) => {
    const x = 44 + i * colW, cx = x + 30;
    return `<g class="up" ${delay(0.15 + i * 0.15)}>
  <text x="${cx}" y="128" text-anchor="middle" class="serif" font-size="22" font-weight="700" fill="${t.pen}">${i + 1}</text>
  <text x="${x}" y="190" class="serif" font-size="24" font-weight="700" fill="${t.ink}">${esc(tool)}</text>
  <text x="${x}" y="218" class="sans" font-size="15" fill="${t.muted}">${esc(job[0])}</text>
  <text x="${x}" y="239" class="sans" font-size="15" fill="${t.muted}">${esc(job[1])}</text>
  <text x="${x}" y="262" class="mono" font-size="11" letter-spacing="1" fill="${t.tick}">✓ ${esc(check)}</text>
</g>
${pen(penCircle(cx, 121, 21, 19, 30 + i), t, 2.2, 0.3 + i * 0.15, 0.6)}
${i < 3 ? `<line class="flow" x1="${cx + 34}" y1="121" x2="${cx + colW - 40}" y2="121" stroke="${t.faint}" stroke-width="1.6" stroke-dasharray="4 6"/>
<path d="M${cx + colW - 46} 115 l7 6 -7 6" fill="none" stroke="${t.faint}" stroke-width="1.6" stroke-linecap="round"/>` : ""}`;
  }).join("");
  const body = `
${sheet(t, W, H, false)}
${sheetHead(t, W, "PROCESS  ·  AI-AUGMENTED QA", "HUMANS DECIDE  ·  AI ACCELERATES")}
${els}
<line x1="44" y1="280" x2="${W - 44}" y2="280" stroke="${t.rule}"/>
<text class="mono fade" ${delay(0.9)} x="44" y="312" font-size="12" letter-spacing="2" fill="${t.faint}">RESULT</text>
${[["+45%", "defect detection accuracy"], ["−30%", "test design time"], ["−30%", "manual regression effort"]].map(([v, k], i) => `
<g class="up" ${delay(0.9 + i * 0.12)}>
  <text x="${190 + i * 260}" y="324" class="serif" font-size="34" font-weight="700" fill="${t.ink}">${v}</text>
  <text x="${191 + i * 260}" y="352" class="sans" font-size="15.5" fill="${t.muted}">${esc(k)}</text>
</g>`).join("")}
${pen(penUnderline(188, 296, 334, 12), t, 2.6, 1.3, 0.6)}`;
  const css = `@keyframes flow{to{stroke-dashoffset:-20}} .flow{animation:flow 1.2s linear infinite}`;
  write(`ai-${theme}.svg`, W, H,
    "AI in the testing loop, humans decide and AI accelerates: 1. GitHub Copilot maps every area a change can affect, confirmed by tech leads; 2. Rovo in Jira turns the story into test scenarios, reviewed by QA; 3. Claude AI and GitHub Copilot speed up Playwright + TypeScript automation, with code review; 4. A bug agent I built turns a screenshot or title into a complete Jira bug report, re-run by the tester. Result: +45% defect detection accuracy, −30% test design time, −30% manual regression effort.",
    body, css);
}

// ── 7. TOOLKIT: spec table with typewriter tags ──────────────────────────
function toolkit(theme) {
  const t = THEMES[theme], W = 1000;
  const groups = [
    ["Leading QA teams", ["Hiring & interviews", "Team leadership", "Mentoring", "Stakeholder management", "Scrum (PSM I)", "Sprint planning"]],
    ["AI-augmented testing", ["GitHub Copilot", "Claude AI", "Rovo", "AI bug-report agent", "Change impact analysis"]],
    ["Quality & release", ["Test strategy", "Release planning", "Quality gates", "Go / no-go", "Risk-based testing", "Shift-left"]],
    ["Quality metrics", ["Defect leakage", "Escape rate", "Defect removal efficiency", "Root cause analysis", "Defect triage"]],
    ["Automation & CI", ["Playwright", "TypeScript", "Postman", "Swagger", "GitLab CI/CD", "GitHub Actions", "Flaky-test analytics"]],
    ["Test management", ["Jira", "Confluence", "TestRail", "TestMo", "HP ALM", "Bugzilla", "Mantis"]],
    ["Product", ["Product strategy", "Roadmapping", "Pricing", "Go-to-market", "Chrome Web Store launch"]],
    ["Compliance", ["ISO 9001", "ISO 27001", "HIPAA", "Audit readiness", "Traceability"]],
  ];
  const X0 = 300, X1 = W - 44, CH = 30, GAP = 8, CW = 7.6; // mono 13px ≈ 7.2px per glyph; padded estimate
  let y = 92, rows = "", playwright = null;
  groups.forEach(([area, tools], gi) => {
    let x = X0, line = 0, chips = "";
    tools.forEach((tool) => {
      const w = Math.round(tool.length * CW + 26);
      if (x + w > X1) { x = X0; line++; }
      const cy = y + line * (CH + GAP);
      chips += `<rect x="${x}" y="${cy}" width="${w}" height="${CH}" rx="6" fill="none" stroke="${t.rule}" stroke-width="1.4"/>
<text x="${x + w / 2}" y="${cy + 20}" text-anchor="middle" class="mono" font-size="13" fill="${t.ink}">${esc(tool)}</text>`;
      if (tool === "Playwright") playwright = [x + w / 2, cy + CH / 2, w / 2 + 12];
      x += w + GAP;
    });
    const rowH = (line + 1) * (CH + GAP) + 22;
    rows += `<g class="up" ${delay(0.1 + gi * 0.1)}>
  <text x="44" y="${y + 21}" class="serif" font-size="19" font-weight="700" fill="${t.ink}">${esc(area)}</text>
  ${chips}
</g>
${gi < groups.length - 1 ? `<line x1="44" y1="${y + rowH - 14}" x2="${W - 44}" y2="${y + rowH - 14}" stroke="${t.rule}"/>` : ""}`;
    y += rowH;
  });
  const H = y + 12;
  const body = `
${sheet(t, W, H, false)}
${sheetHead(t, W, "TOOLKIT  ·  SPECIFICATION", `${groups.length} AREAS  ·  ${groups.reduce((n, g) => n + g[1].length, 0)} TOOLS & PRACTICES`)}
${rows}
${pen(penCircle(playwright[0], playwright[1], playwright[2], 22, 41), t, 2.4, 1.1, 0.8)}`;
  write(`toolkit-${theme}.svg`, W, H,
    "Toolkit. Leading QA teams: hiring and interviews, team leadership, mentoring, stakeholder management, Scrum (PSM I), sprint planning. AI-augmented testing: GitHub Copilot, Claude AI, Rovo, an AI bug-report agent, change impact analysis. Quality and release: test strategy, release planning, quality gates, go/no-go, risk-based testing, shift-left. Quality metrics: defect leakage, escape rate, defect removal efficiency, root cause analysis, defect triage. Automation and CI: Playwright, TypeScript, Postman, Swagger, GitLab CI/CD, GitHub Actions, flaky-test analytics. Test management: Jira, Confluence, TestRail, TestMo, HP ALM, Bugzilla, Mantis. Product: product strategy, roadmapping, pricing, go-to-market, Chrome Web Store launch. Compliance: ISO 9001, ISO 27001, HIPAA, audit readiness, traceability.",
    body);
}

// ── 8. CREDENTIALS: certificate register ─────────────────────────────────
function credentials(theme) {
  const t = THEMES[theme], W = 1000;
  const cols = [
    ["QUALITY, AGILE & DELIVERY", [["Professional Scrum Master I", "Scrum.org"], ["ISTQB® Certified Tester", "ISTQB · Foundation Level"], ["Google Project Management", "Google"], ["Agile with Atlassian Jira", "Atlassian University"]]],
    ["PROCESS, CLOUD & DATA", [["Six Sigma Green & Yellow Belt", "University of Georgia"], ["AWS Fundamentals & DevOps", "Amazon Web Services"], ["IBM Data Analyst", "IBM"], ["Version Control with Git", "Atlassian"]]],
  ];
  const RH = 70, top = 112, H = top + 4 * RH + 16, colW = (W - 88) / 2;
  const els = cols.map(([head, items], c) => {
    const x = 44 + c * (colW + 0);
    return `<text class="mono fade" x="${x}" y="94" font-size="11" letter-spacing="2" fill="${t.faint}">${esc(head)}</text>` + items.map(([name, issuer], i) => {
      const y = top + i * RH, sx = x + 20, sy = y + 26, k = c * 4 + i;
      return `<g class="up" ${delay(0.1 + k * 0.07)}>
  <circle cx="${sx}" cy="${sy}" r="17" fill="none" stroke="${t.tick}" stroke-width="1.6" stroke-dasharray="3 3"/>
  <text x="${x + 52}" y="${y + 24}" class="serif" font-size="19" font-weight="700" fill="${t.ink}">${esc(name)}</text>
  <text x="${x + 53}" y="${y + 47}" class="mono" font-size="11.5" letter-spacing="1.2" fill="${t.faint}">${esc(issuer.toUpperCase())}</text>
  ${i < 3 ? `<line x1="${x}" y1="${y + RH - 8}" x2="${x + colW - 24}" y2="${y + RH - 8}" stroke="${t.rule}"/>` : ""}
</g>
${penTick(tick(sx - 8, sy, 0.75), t, 2.6, 0.5 + k * 0.1)}`;
    }).join("");
  }).join("");
  const body = `
${sheet(t, W, H, false)}
${sheetHead(t, W, "CREDENTIALS  ·  REGISTER", "8 CERTIFICATIONS")}
<line x1="${44 + colW - 12}" y1="84" x2="${44 + colW - 12}" y2="${H - 24}" stroke="${t.rule}"/>
${els}
${pen(penUnderline(96, 356, top + 34, 14), t, 2.4, 1.2, 0.6)}
${pen(penUnderline(96, 330, top + RH + 34, 15), t, 2.4, 1.5, 0.6)}`;
  write(`credentials-${theme}.svg`, W, H,
    "Credentials: Professional Scrum Master I (Scrum.org); ISTQB Certified Tester Foundation Level; Google Project Management (Google); Agile with Atlassian Jira (Atlassian University); Six Sigma Green and Yellow Belt (University of Georgia); AWS Fundamentals and DevOps on AWS (Amazon); IBM Data Analyst (IBM); Version Control with Git (Atlassian).",
    body);
}

// ── 9. EDUCATION: diploma sheet ──────────────────────────────────────────
function education(theme) {
  const t = THEMES[theme], W = 1000, H = 190;
  const body = `
${sheet(t, W, H)}
<line x1="62" y1="1" x2="62" y2="${H - 1}" stroke="${t.pen}" stroke-opacity=".28"/>
<text class="mono fade" x="84" y="50" font-size="12.5" letter-spacing="2" fill="${t.faint}">EDUCATION  ·  DEGREE</text>
<text class="serif up" ${delay(0.1)} x="82" y="106" font-size="40" font-weight="700" letter-spacing="-.6" fill="${t.ink}">B.E. Electrical</text>
<text class="sans up" ${delay(0.25)} x="84" y="142" font-size="17" fill="${t.muted}">Gujarat Technological University  ·  Ahmedabad, India</text>
<text class="serif up" ${delay(0.35)} x="${W - 70}" y="118" text-anchor="end" font-size="58" font-weight="700" letter-spacing="-1" fill="${t.ink}">2015</text>
${pen(penCircle(W - 138, 98, 92, 40, 51), t, 2.6, 0.9, 0.9)}`;
  write(`education-${theme}.svg`, W, H, "Education: B.E. Electrical, Gujarat Technological University, Ahmedabad, India, 2015.", body);
}

// ── 10. PRODUCT: Sparrow ─────────────────────────────────────────────────
function product(theme) {
  const t = THEMES[theme], W = 1000, H = 340;
  const chips = ["Basic", "Pro", "Excel · CSV · Testmo", "Playwright"];
  let cx = 44;
  const chipEls = chips.map((c, i) => {
    const w = Math.round(c.length * 7.6 + 26), x = cx; cx += w + 8;
    return `<g class="up" ${delay(0.45 + i * 0.08)}><rect x="${x}" y="262" width="${w}" height="30" rx="6" fill="none" stroke="${t.rule}" stroke-width="1.4"/>
<text x="${x + w / 2}" y="282" text-anchor="middle" class="mono" font-size="13" fill="${t.ink}">${esc(c)}</text></g>`;
  }).join("");
  const steps = [
    ["Navigate to “Shop Demo”", "URL"],
    ["Enter “qa@x.com” in Email", "95"],
    ["Select “USA” from Country", "90"],
    ["Click “Place order”", "95"],
  ];
  const PX = 560, PY = 88, PW = W - 44 - PX, PH = 216;
  const rows = steps.map(([step, score], i) => {
    const y = PY + 72 + i * 36;
    return `<g class="up" ${delay(0.5 + i * 0.14)}>
  <circle cx="${PX + 30}" cy="${y - 5}" r="11" fill="${t.sheet}" stroke="${t.rule}" stroke-width="1.6"/>
  <text x="${PX + 30}" y="${y - 0.5}" text-anchor="middle" class="mono" font-size="11.5" fill="${t.muted}">${i + 1}</text>
  <text x="${PX + 54}" y="${y}" class="sans" font-size="15" fill="${t.ink}">${esc(step)}</text>
  <rect x="${PX + PW - 62}" y="${y - 17}" width="44" height="22" rx="5" fill="none" stroke="${t.tick}" stroke-width="1.3"/>
  <text x="${PX + PW - 40}" y="${y - 1.5}" text-anchor="middle" class="mono" font-size="12" font-weight="700" fill="${t.tick}">${score}</text>
</g>`;
  }).join("");
  const body = `
${sheet(t, W, H, false)}
${sheetHead(t, W, "PRODUCT  ·  BROWSER EXTENSION", "V3.0.0  ·  CHROME WEB STORE")}
<text class="serif up" ${delay(0.1)} x="42" y="138" font-size="56" font-weight="700" letter-spacing="-1.2" fill="${t.ink}">Sparrow</text>
${pen(penUnderline(46, 250, 156, 17), t, 3, 0.8, 0.7)}
<text class="mono fade" ${delay(0.2)} x="46" y="186" font-size="12" letter-spacing="1.6" fill="${t.faint}">SPARROW’S TESTCASE RECORDER</text>
<text class="sans up" ${delay(0.3)} x="44" y="220" font-size="16.5" fill="${t.muted}">Turns manual testing into ready test cases</text>
<text class="sans up" ${delay(0.35)} x="44" y="243" font-size="16.5" fill="${t.muted}">and self-healing Playwright scripts.</text>
${chipEls}
<rect class="fade" ${delay(0.3)} x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="10" fill="none" stroke="${t.border}" stroke-width="1.4"/>
<text class="mono fade" ${delay(0.35)} x="${PX + 20}" y="${PY + 30}" font-size="12" letter-spacing="1.4" fill="${t.faint}">SHOP FLOW  ·  4 STEPS</text>
<text class="mono fade" ${delay(0.35)} x="${PX + PW - 18}" y="${PY + 30}" text-anchor="end" font-size="11" letter-spacing="1.2" fill="${t.faint}">LOCATOR SCORE</text>
<line x1="${PX}" y1="${PY + 44}" x2="${PX + PW}" y2="${PY + 44}" stroke="${t.rule}"/>
${rows}
<text class="mono fade" ${delay(1.2)} x="${W - 44}" y="${H - 18}" text-anchor="end" font-size="12" letter-spacing="1.5" fill="${t.faint}">STATUS: <tspan fill="${t.tick}" font-weight="700">APPROVED</tspan></text>`;
  write(`product-sparrow-${theme}.svg`, W, H,
    "Product: Sparrow, a browser extension I designed, built and launched. It turns manual testing into ready test cases and self-healing Playwright scripts. Basic and Pro plans; exports to Excel, CSV, Testmo and Playwright. Version 3.0.0, approved on the Chrome Web Store.",
    body);
}

for (const theme of Object.keys(THEMES)) {
  experience(theme);
  aiLoop(theme);
  toolkit(theme);
  credentials(theme);
  education(theme);
  hero(theme);
  projectCard(theme, "playwright");
  projectCard(theme, "garden");
  impact(theme);
  signoff(theme);
  product(theme);
}
