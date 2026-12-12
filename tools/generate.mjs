// Generates the animated SVG cards used by README.md.
// Run:  node tools/generate.mjs   (from the github-profile folder)
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");
mkdirSync(OUT, { recursive: true });

const C = {
  bg: "#0b0b0e", card: "#131318", card2: "#18181f", line: "#2a2a33",
  fg: "#f3efe8", muted: "#a29e96", dim: "#6f6b65",
  accent: "#ffb347", pass: "#3ddc84", blue: "#4d8dff", violet: "#8b7cff",
};
const SANS = `'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, 'Cascadia Code', Consolas, 'Liberation Mono', monospace`;
const EASE = "cubic-bezier(.2,.7,.2,1)";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Elements are visible by default; animations only play *into* that state,
// so with prefers-reduced-motion everything is simply shown.
const BASE_CSS = `
  .sans{font-family:${SANS}} .mono{font-family:${MONO}}
  @keyframes up{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
  @keyframes fade{from{opacity:0}to{opacity:1}}
  @keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
  .up{animation:up 1s ${EASE} both}
  .fade{animation:fade 1.2s ease both}
  .blink{animation:blink 1.1s steps(1) infinite}
  .pulse{animation:pulse 2.4s ease-in-out infinite}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
`;

function svg(name, w, h, title, body, css = "") {
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${BASE_CSS}${css}</style>
${body}
</svg>
`;
  writeFileSync(join(OUT, name), doc);
  console.log("wrote", name);
}

const d = (s) => `style="animation-delay:${s}s"`;
const frame = (w, h, extra = "") =>
  `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="22" fill="${C.bg}" stroke="${C.line}" ${extra}/>`;

// ───────────────────────── HERO ─────────────────────────
function hero() {
  const W = 1000, H = 460;
  const chips = ["PSM I", "ISTQB CTFL", "9+ YEARS", "SAAS · HEALTHCARE · TELECOM"];
  let cx = 56;
  const chipEls = chips.map((t, i) => {
    const w = Math.round(t.length * 8.2 + 30);
    const el = `<g class="up" ${d(1.1 + i * 0.12)}>
      <rect x="${cx}" y="392" width="${w}" height="34" rx="17" fill="${C.card2}" stroke="${C.line}"/>
      <text x="${cx + w / 2}" y="414" text-anchor="middle" class="mono" font-size="13" letter-spacing="1" fill="${i === 2 ? C.accent : C.fg}">${esc(t)}</text></g>`;
    cx += w + 10;
    return el;
  }).join("");

  const body = `
<defs>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="${C.accent}" stop-opacity=".55"/>
    <stop offset=".45" stop-color="${C.accent}" stop-opacity=".12"/>
    <stop offset="1" stop-color="${C.accent}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glass" cx="45%" cy="40%" r="60%">
    <stop offset="0" stop-color="#fff6dc"/>
    <stop offset=".5" stop-color="${C.accent}"/>
    <stop offset="1" stop-color="#c76a10"/>
  </radialGradient>
  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
    <path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity=".035"/>
  </pattern>
  <clipPath id="clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22"/></clipPath>
</defs>
${frame(W, H)}
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <circle class="flicker" cx="850" cy="190" r="300" fill="url(#glow)"/>
  <g class="bulb">
    <line x1="850" y1="0" x2="850" y2="118" stroke="#55524c" stroke-width="2"/>
    <rect x="836" y="112" width="28" height="30" rx="4" fill="#8a6a3a"/>
    <path d="M836 120h28M836 128h28M836 136h28" stroke="#5d4626" stroke-width="2"/>
    <circle cx="850" cy="184" r="44" fill="url(#glass)"/>
    <path d="M838 176c4-10 8 10 12 0s8 10 12 0" fill="none" stroke="#fff8e6" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M842 150v26M858 150v26" stroke="#ffe2a8" stroke-width="1.5" opacity=".7"/>
    <ellipse cx="835" cy="170" rx="8" ry="13" fill="#fff" opacity=".35"/>
  </g>
</g>

<g class="fade" ${d(0.1)}>
  <circle class="pulse" cx="62" cy="66" r="5" fill="${C.pass}"/>
  <text x="76" y="71" class="mono" font-size="14" letter-spacing="2" fill="${C.muted}">QA MANAGER  ·  AHMEDABAD, INDIA</text>
</g>

<text class="sans up" ${d(0.25)} x="48" y="196" font-size="118" font-weight="800" letter-spacing="-4" fill="${C.fg}">Dhaval</text>
<text class="sans up" ${d(0.45)} x="48" y="310" font-size="118" font-weight="800" letter-spacing="-4" fill="${C.fg}">Vaghela</text>
<g class="up" ${d(0.75)}>
  <rect x="512" y="238" width="124" height="74" rx="37" fill="${C.pass}" fill-opacity=".12" stroke="${C.pass}" stroke-width="2"/>
  <path class="draw" d="M550 276l14 14 28-30" fill="none" stroke="${C.pass}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
</g>

<text class="sans up" ${d(0.9)} x="56" y="364" font-size="22" font-style="italic" fill="${C.muted}">I break things on purpose — so your users never do.</text>
${chipEls}

<g class="fade" ${d(1.6)}>
  <text x="944" y="418" text-anchor="end" class="mono" font-size="13" fill="${C.dim}">quality.status: <tspan fill="${C.pass}">all checks passing</tspan><tspan class="blink" fill="${C.accent}"> ▍</tspan></text>
</g>`;

  const css = `
  @keyframes sway{0%,100%{transform:rotate(2.5deg)}50%{transform:rotate(-2.5deg)}}
  @keyframes flicker{0%,100%{opacity:1}45%{opacity:.8}50%{opacity:.62}55%{opacity:.85}}
  @keyframes draw{from{stroke-dashoffset:70}to{stroke-dashoffset:0}}
  .bulb{transform-box:view-box;transform-origin:850px 0;animation:sway 6s ease-in-out infinite}
  .flicker{animation:flicker 5s ease-in-out infinite}
  .draw{stroke-dasharray:70;animation:draw 1s ${EASE} 1.2s both}`;

  svg("hero.svg", W, H,
    "Dhaval Vaghela — QA Manager, Ahmedabad, India. I break things on purpose — so your users never do. PSM I, ISTQB CTFL, 9+ years across SaaS, healthcare and telecom.",
    body, css);
}

// ───────────────────── SECTION TITLES ─────────────────────
function title(n, heading, sub) {
  const W = 1000, H = 132;
  const body = `
${frame(W, H)}
<text class="mono fade" x="30" y="44" font-size="15" letter-spacing="2" fill="${C.accent}">(0${n})</text>
<text class="mono fade" x="${W - 30}" y="44" text-anchor="end" font-size="14" letter-spacing="2" fill="${C.dim}">${esc(sub.toUpperCase())}</text>
<text class="sans up" ${d(0.1)} x="28" y="96" font-size="42" font-weight="750" letter-spacing="-1.2" fill="${C.fg}">${esc(heading)}</text>
<rect class="grow" x="30" y="112" width="${W - 60}" height="2" fill="${C.accent}"/>`;
  const css = `@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(.12)}}
  .grow{transform-box:fill-box;transform-origin:0 0;transform:scaleX(.12);animation:grow 1.4s ${EASE} .2s both}`;
  svg(`title-0${n}.svg`, W, H, `(0${n}) ${heading}`, body, css);
}

// ───────────────────────── ABOUT ─────────────────────────
function about() {
  const W = 1000, H = 348;
  const lines = [
    "QA Manager and Certified Scrum Master (PSM I,",
    "ISTQB CTFL) with 9+ years steering enterprise-grade",
    "quality programs across SaaS, healthcare and telecom.",
    "I lead 20+ member QA teams, pioneer AI-augmented",
    "testing, and turn quality strategy into measurable",
    "business value — faster releases, lower rework costs",
    "and stakeholder confidence.",
  ];
  const para = lines.map((l, i) =>
    `<text class="sans up" ${d(0.05 * i)} x="34" y="${70 + i * 31}" font-size="19.5" fill="${i < 3 ? C.fg : C.muted}">${esc(l)}</text>`).join("");

  const stats = [
    ["9+", "Years in QA"],
    ["20+", "Member QA team led"],
    ["18+", "Months, zero critical", "prod defects"],
    ["95%", "Test coverage", "achieved"],
  ];
  const tw = 178, th = 150, x0 = 600, y0 = 18;
  const tiles = stats.map(([v, a, b], i) => {
    const x = x0 + (i % 2) * (tw + 16), y = y0 + Math.floor(i / 2) * (th + 16);
    return `<g class="up" ${d(0.3 + i * 0.12)}>
      <rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="18" fill="${C.card}" stroke="${C.line}"/>
      <text x="${x + 20}" y="${y + 70}" class="sans" font-size="52" font-weight="800" letter-spacing="-2" fill="${i === 3 ? C.pass : C.accent}">${v}</text>
      <text x="${x + 20}" y="${y + 104}" class="sans" font-size="15" fill="${C.muted}">${esc(a)}</text>
      ${b ? `<text x="${x + 20}" y="${y + 124}" class="sans" font-size="15" fill="${C.muted}">${esc(b)}</text>` : ""}
    </g>`;
  }).join("");

  const body = `
<rect x="1" y="18" width="570" height="316" rx="18" fill="${C.card}" stroke="${C.line}"/>
${para}
<text class="mono fade" ${d(0.6)} x="34" y="306" font-size="13" letter-spacing="1" fill="${C.dim}">DOMAINS  <tspan fill="${C.accent}">›</tspan> <tspan fill="${C.fg}">Telecom · Healthcare · SaaS · E-commerce · Embedded</tspan></text>
${tiles}`;
  svg("about.svg", W, H,
    "About: QA Manager and Certified Scrum Master (PSM I, ISTQB CTFL) with 9+ years steering enterprise-grade quality programs across SaaS, healthcare and telecom. 9+ years in QA, 20+ member QA team led, 18+ months with zero critical production defects, 95% test coverage achieved.",
    body);
}

// ─────────────────────── IMPACT CARDS ───────────────────────
function impact() {
  const cards = [
    ["Zero Critical Defects Program", "QUALITY GATES · SHIFT-LEFT · STLC", [["18+", "Months, zero critical defects"], ["100%", "On-time releases"]], C.pass],
    ["AI-Augmented QA Workflows", "CHATGPT · CLAUDE AI · ROVO · JIRA", [["+45%", "Defect detection accuracy"], ["−30%", "Test design time"]], C.violet],
    ["Playwright + TypeScript Automation", "PLAYWRIGHT · TYPESCRIPT · COPILOT", [["−30%", "Manual regression effort"], ["−30%", "Regression cycle time"]], C.accent],
    ["API Testing Framework", "POSTMAN · SWAGGER · API TESTING", [["10→30%", "API coverage"], ["−20%", "Integration escapes"]], C.blue],
    ["HIPAA-Compliant Healthcare QA", "HEALTHCARE · HIPAA · UAT", [["100K+", "Users served"], ["99%", "Pre-prod detection rate"]], C.pass],
    ["ISO 9001 / 27001 Audit Readiness", "ISO 9001 · ISO 27001 · TESTMO", [["2", "External audits cleared"], ["0", "Major findings"]], C.accent],
  ];
  const W = 1000, cw = 490, ch = 168, gx = 20, gy = 20;
  const H = 3 * ch + 2 * gy + 2;
  const els = cards.map(([t, tags, m, col], i) => {
    const x = 1 + (i % 2) * (cw + gx), y = 1 + Math.floor(i / 2) * (ch + gy);
    return `<g class="up" ${d(0.1 + i * 0.1)}>
      <rect x="${x}" y="${y}" width="${cw - 2}" height="${ch}" rx="18" fill="${C.card}" stroke="${C.line}"/>
      <rect x="${x + 24}" y="${y}" width="56" height="3" rx="1.5" fill="${col}"/>
      <text x="${x + 24}" y="${y + 34}" class="mono" font-size="12" letter-spacing="1.2" fill="${C.dim}">${esc(tags)}</text>
      <text x="${x + 24}" y="${y + 66}" class="sans" font-size="22" font-weight="700" fill="${C.fg}">${esc(t)}</text>
      ${m.map(([v, k], j) => `
        <text x="${x + 24 + j * 230}" y="${y + 122}" class="sans" font-size="36" font-weight="800" letter-spacing="-1" fill="${col}">${esc(v)}</text>
        <text x="${x + 24 + j * 230}" y="${y + 148}" class="sans" font-size="14.5" fill="${C.muted}">${esc(k)}</text>`).join("")}
    </g>`;
  }).join("");
  svg("impact.svg", W, H,
    "Impact: Zero Critical Defects Program — 18+ months with zero critical defects, 100% on-time releases. AI-Augmented QA Workflows — +45% defect detection accuracy, −30% test design time. Playwright + TypeScript Automation — −30% manual regression effort and regression cycle time. API Testing Framework — API coverage 10% to 30%, −20% integration escapes. HIPAA-Compliant Healthcare QA — 100K+ users, 99% pre-production detection rate. ISO 9001/27001 Audit Readiness — 2 external audits cleared, 0 major findings.",
    els);
}

// ─────────────────── EXPERIENCE AS A TEST RUN ───────────────────
function terminal() {
  const W = 1000;
  const jobs = [
    ["2017–19", "FireFly Batteries", "Jr. QA Engineer", "embedded firmware validation"],
    ["2019", "Amar Infotech", "QA Engineer", "50+ critical UI/UX defects found"],
    ["2019–22", "eClinicalWorks", "Quality Analyst", "99% pre-prod detection · HIPAA"],
    ["2022–23", "Ikigai Infotech", "Senior QA", "−35% customer-reported defects"],
    ["2023–now", "Nuwave Communication", "QA Manager", "20+ team · 18+ mo zero critical"],
  ];
  const rows = [
    { t: `<tspan fill="${C.accent}">$</tspan> npx playwright test <tspan fill="${C.fg}">career.spec.ts</tspan> --reporter=list`, c: C.muted },
    { t: `Running 5 tests using 1 worker`, c: C.dim },
    { t: "", c: C.dim },
    ...jobs.map(([p, co, role, note], i) => ({
      t: `<tspan fill="${C.pass}">  ✓</tspan><tspan fill="${C.dim}">  ${i + 1} </tspan><tspan fill="${C.accent}">[${esc(p)}]</tspan> <tspan fill="${C.fg}">${esc(co)}</tspan><tspan fill="${C.dim}"> › </tspan><tspan fill="${C.fg}">${esc(role)}</tspan><tspan fill="${C.dim}"> › ${esc(note)}</tspan>`,
      c: C.fg,
    })),
    { t: "", c: C.dim },
    { t: `<tspan fill="${C.pass}" font-weight="700">  5 passed</tspan><tspan fill="${C.dim}"> (9+ years)  ·  0 failed  ·  0 flaky</tspan>`, c: C.fg },
    { t: `<tspan fill="${C.accent}">$</tspan> <tspan class="blink" fill="${C.fg}">▍</tspan>`, c: C.fg },
  ];
  const LH = 28, top = 84, H = top + rows.length * LH + 22;
  const CYCLE = 16;
  let css = "";
  const lines = rows.map((r, i) => {
    const start = (0.4 + i * 0.55) / CYCLE * 100;
    css += `@keyframes l${i}{0%,${start.toFixed(1)}%{opacity:0;transform:translateX(-8px)}${(start + 2).toFixed(1)}%,93%{opacity:1;transform:none}97%,100%{opacity:0}}
  .l${i}{animation:l${i} ${CYCLE}s ${EASE} infinite}\n`;
    return `<text class="mono l${i}" x="34" y="${top + i * LH}" font-size="15.5" fill="${r.c}" xml:space="preserve">${r.t}</text>`;
  }).join("\n");

  const body = `
${frame(W, H)}
<path d="M1 23a22 22 0 0 1 22-22h954a22 22 0 0 1 22 22v21H1z" fill="${C.card2}"/>
<line x1="1" y1="44" x2="${W - 1}" y2="44" stroke="${C.line}"/>
<circle cx="28" cy="23" r="6" fill="#ff5f57"/><circle cx="48" cy="23" r="6" fill="#febc2e"/><circle cx="68" cy="23" r="6" fill="#28c840"/>
<text x="${W / 2}" y="28" text-anchor="middle" class="mono" font-size="13" fill="${C.dim}">career.spec.ts — playwright</text>
${lines}`;
  svg("experience.svg", W, H,
    "Experience as a passing test run: FireFly Batteries, Jr. QA Engineer (2017–2019); Amar Infotech, QA Engineer (2019); eClinicalWorks, Quality Analyst (2019–2022); Ikigai Infotech, Senior QA (2022–2023); Nuwave Communication, QA Manager (2023–present). 5 passed, 9+ years.",
    body, css);
}

// ───────────────────────── AI WORKFLOW ─────────────────────────
function ai() {
  const W = 1000, H = 330;
  const steps = [
    ["Claude AI", ["Requirement analysis &", "edge-case discovery"]],
    ["ChatGPT", ["Test case generation"]],
    ["GitHub Copilot", ["Playwright + TypeScript", "automation"]],
    ["Rovo", ["Jira defect triage &", "root cause analysis"]],
  ];
  const nw = 222, nh = 132, gap = (W - 4 * nw - 2) / 3;
  const nodes = steps.map(([tool, job], i) => {
    const x = 1 + i * (nw + gap);
    return `<g class="up" ${d(0.1 + i * 0.15)}>
      <rect x="${x}" y="1" width="${nw}" height="${nh}" rx="18" fill="${C.card}" stroke="${C.line}"/>
      <text x="${x + 20}" y="32" class="mono" font-size="12" letter-spacing="1.5" fill="${C.accent}">STEP 0${i + 1}</text>
      <text x="${x + 20}" y="66" class="sans" font-size="22" font-weight="700" fill="${C.fg}">${esc(tool)}</text>
      ${job.map((j, k) => `<text x="${x + 20}" y="${94 + k * 20}" class="sans" font-size="14.5" fill="${C.muted}">${esc(j)}</text>`).join("")}
    </g>`;
  }).join("");
  const links = [0, 1, 2].map((i) => {
    const x1 = 1 + i * (nw + gap) + nw + 4, x2 = x1 + gap - 8;
    return `<line class="flow" x1="${x1}" y1="67" x2="${x2 - 4}" y2="67" stroke="${C.accent}" stroke-width="2" stroke-dasharray="4 5"/>
      <path d="M${x2 - 8} 61l7 6-7 6" fill="none" stroke="${C.accent}" stroke-width="2" stroke-linecap="round"/>`;
  }).join("");
  const results = [["+45%", "Defect detection accuracy", C.pass], ["−30%", "Test design time", C.accent], ["−30%", "Manual regression effort", C.accent]];
  const rw = (W - 2 - 2 * 20) / 3;
  const res = results.map(([v, k, col], i) => {
    const x = 1 + i * (rw + 20);
    return `<g class="up" ${d(0.8 + i * 0.12)}>
      <rect x="${x}" y="168" width="${rw}" height="150" rx="18" fill="${C.card2}" stroke="${C.line}"/>
      <text x="${x + 24}" y="250" class="sans" font-size="58" font-weight="800" letter-spacing="-2" fill="${col}">${v}</text>
      <text x="${x + 24}" y="290" class="sans" font-size="16" fill="${C.muted}">${esc(k)}</text>
    </g>`;
  }).join("");
  const css = `@keyframes flow{to{stroke-dashoffset:-18}} .flow{animation:flow 1s linear infinite}`;
  svg("ai-workflow.svg", W, H,
    "AI-augmented QA workflow: Claude AI for requirement analysis and edge-case discovery, ChatGPT for test case generation, GitHub Copilot for Playwright + TypeScript automation, Rovo for Jira defect triage and root cause analysis. Results: +45% defect detection accuracy, −30% test design time, −30% manual regression effort.",
    nodes + links + res, css);
}

// ───────────────────────── TOOLKIT ─────────────────────────
function toolkit() {
  const groups = [
    ["QA Leadership & Strategy", 95, ["QA Strategy", "Team Mentoring", "Stakeholder Management", "Quality KPIs", "Root Cause Analysis", "Resource Planning"]],
    ["AI-Augmented Testing", 90, ["GitHub Copilot", "ChatGPT", "Claude AI", "Rovo (Atlassian AI)", "Kimi AI", "AI Test Prioritization"]],
    ["Automation & API", 85, ["Playwright", "TypeScript", "Postman", "Swagger", "GitLab CI/CD", "SQL"]],
    ["Core QA & Testing", 96, ["Functional · Regression", "Integration · UAT", "Exploratory", "Risk-Based", "End-to-End"]],
    ["Agile & Scrum", 92, ["Scrum Master (PSM I)", "Sprint Planning", "Backlog Grooming", "Retrospectives", "User Stories", "PRD / BRD / FRS"]],
    ["Compliance & Tooling", 90, ["ISO 9001 · ISO 27001", "AS9100 · HIPAA", "Jira · Confluence", "TestRail · TestMo"]],
  ];
  const W = 1000, cw = 320, ch = 250, g = (W - 2 - 3 * cw) / 2, H = 2 * ch + 20 + 2;
  const els = groups.map(([t, lvl, items], i) => {
    const x = 1 + (i % 3) * (cw + g), y = 1 + Math.floor(i / 3) * (ch + 20);
    const bw = cw - 48;
    return `<g class="up" ${d(0.1 + i * 0.08)}>
      <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="18" fill="${C.card}" stroke="${C.line}"/>
      <text x="${x + 24}" y="${y + 38}" class="sans" font-size="18" font-weight="700" fill="${C.fg}">${esc(t)}</text>
      <rect x="${x + 24}" y="${y + 54}" width="${bw}" height="4" rx="2" fill="${C.line}"/>
      <rect class="bar" ${d(0.5 + i * 0.08)} x="${x + 24}" y="${y + 54}" width="${Math.round(bw * lvl / 100)}" height="4" rx="2" fill="${C.accent}"/>
      ${items.map((it, k) => `<text x="${x + 24}" y="${y + 90 + k * 26}" class="sans" font-size="15" fill="${C.muted}"><tspan fill="${C.accent}">›</tspan>  ${esc(it)}</text>`).join("")}
    </g>`;
  }).join("");
  const css = `@keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .bar{transform-box:fill-box;transform-origin:0 0;animation:bar 1.4s ${EASE} both}`;
  svg("toolkit.svg", W, H,
    "Toolkit: QA leadership and strategy; AI-augmented testing with GitHub Copilot, ChatGPT, Claude AI, Rovo and Kimi AI; automation and API with Playwright, TypeScript, Postman, Swagger, GitLab CI/CD and SQL; core QA and testing; Agile and Scrum; compliance and tooling with ISO 9001, ISO 27001, AS9100, HIPAA, Jira, Confluence, TestRail and TestMo.",
    els, css);
}

// ─────────────────────── CERTIFICATIONS ───────────────────────
function certs() {
  const list = [
    ["Professional Scrum Master I (PSM I)", "Scrum.org"],
    ["ISTQB® Certified Tester Foundation Level", "ISTQB"],
    ["Google Project Management", "Google"],
    ["Six Sigma Green Belt & Yellow Belt", "University of Georgia"],
    ["AWS Fundamentals & DevOps on AWS", "Amazon"],
    ["IBM Data Analyst", "IBM"],
    ["Agile with Atlassian Jira", "Atlassian University"],
    ["Version Control with Git", "Atlassian"],
  ];
  const W = 1000, cw = 490, rh = 76, H = 4 * (rh + 12) + 112;
  const rows = list.map(([n, iss], i) => {
    const x = 1 + (i % 2) * (cw + 20), y = 1 + Math.floor(i / 2) * (rh + 12);
    return `<g class="up" ${d(0.05 + i * 0.07)}>
      <rect x="${x}" y="${y}" width="${cw - 2}" height="${rh}" rx="16" fill="${C.card}" stroke="${C.line}"/>
      <circle cx="${x + 38}" cy="${y + rh / 2}" r="17" fill="${C.pass}" fill-opacity=".12" stroke="${C.pass}" stroke-opacity=".6"/>
      <path d="M${x + 30} ${y + rh / 2}l6 6 11-12" fill="none" stroke="${C.pass}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="${x + 70}" y="${y + 33}" class="sans" font-size="16.5" font-weight="650" fill="${C.fg}">${esc(n)}</text>
      <text x="${x + 70}" y="${y + 56}" class="mono" font-size="12.5" letter-spacing="1" fill="${C.dim}">${esc(iss.toUpperCase())}</text>
    </g>`;
  }).join("");
  const ey = 4 * (rh + 12) + 8;
  const edu = `<g class="up" ${d(0.7)}>
    <rect x="1" y="${ey}" width="${W - 2}" height="96" rx="18" fill="${C.card2}" stroke="${C.line}"/>
    <text x="28" y="${ey + 38}" class="mono" font-size="12.5" letter-spacing="2" fill="${C.accent}">EDUCATION</text>
    <text x="28" y="${ey + 70}" class="sans" font-size="21" font-weight="700" fill="${C.fg}">B.E. Electrical <tspan font-weight="400" fill="${C.muted}">— Gujarat Technological University, Ahmedabad</tspan></text>
    <text x="${W - 28}" y="${ey + 70}" text-anchor="end" class="sans" font-size="34" font-weight="800" fill="${C.dim}">2015</text>
  </g>`;
  svg("certifications.svg", W, H,
    "Certifications: Professional Scrum Master I (Scrum.org); ISTQB Certified Tester Foundation Level; Google Project Management; Six Sigma Green Belt and Yellow Belt (University of Georgia); AWS Fundamentals and DevOps on AWS (Amazon); IBM Data Analyst; Agile with Atlassian Jira (Atlassian University); Version Control with Git (Atlassian). Education: B.E. Electrical, Gujarat Technological University, Ahmedabad, 2015.",
    rows + edu);
}

// ─────────────────────── FEATURED PROJECT ───────────────────────
function project() {
  const W = 1000, H = 330;
  const stats = [["26", "Scenarios"], ["4", "Browsers"], ["313/313", "Stress runs"], ["0", "Flaky tests"]];
  const statEls = stats.map(([v, k], i) => `
    <g class="up" ${d(0.5 + i * 0.1)}>
      <text x="${34 + i * 138}" y="262" class="sans" font-size="30" font-weight="800" letter-spacing="-1" fill="${i === 3 ? C.pass : C.accent}">${esc(v)}</text>
      <text x="${34 + i * 138}" y="288" class="mono" font-size="12" letter-spacing="1" fill="${C.dim}">${esc(k.toUpperCase())}</text>
    </g>`).join("");
  const runs = [["chromium", "26"], ["firefox", "26"], ["webkit", "26"], ["mobile-chrome", "26"]];
  const tx = 640, ty = 34;
  const runEls = runs.map(([b, n], i) => `
    <text class="mono up" ${d(0.6 + i * 0.18)} x="${tx + 24}" y="${ty + 92 + i * 30}" font-size="14.5" fill="${C.fg}" xml:space="preserve"><tspan fill="${C.pass}">✓</tspan> ${b.padEnd(14)}<tspan fill="${C.dim}">${n} passed</tspan></text>`).join("");
  const body = `
${frame(W, H)}
<rect x="1" y="1" width="6" height="${H - 2}" rx="3" fill="${C.pass}"/>
<text class="mono fade" x="34" y="52" font-size="12.5" letter-spacing="1.5" fill="${C.dim}">OPEN SOURCE  ·  PLAYWRIGHT  ·  TYPESCRIPT  ·  GITHUB ACTIONS</text>
<text class="sans up" ${d(0.1)} x="32" y="98" font-size="32" font-weight="800" letter-spacing="-1" fill="${C.fg}">Playwright + TypeScript</text>
<text class="sans up" ${d(0.18)} x="32" y="136" font-size="32" font-weight="800" letter-spacing="-1" fill="${C.fg}">E2E Framework</text>
<text class="sans up" ${d(0.3)} x="34" y="176" font-size="16" fill="${C.muted}">Page Object Model · custom fixtures · data-driven tests ·</text>
<text class="sans up" ${d(0.34)} x="34" y="200" font-size="16" fill="${C.muted}">root-caused flake fixes · live report published by CI</text>
${statEls}
<g class="up" ${d(0.4)}>
  <rect x="${tx}" y="${ty}" width="326" height="262" rx="16" fill="${C.card}" stroke="${C.line}"/>
  <circle cx="${tx + 22}" cy="${ty + 22}" r="5" fill="#ff5f57"/><circle cx="${tx + 38}" cy="${ty + 22}" r="5" fill="#febc2e"/><circle cx="${tx + 54}" cy="${ty + 22}" r="5" fill="#28c840"/>
  <text x="${tx + 24}" y="${ty + 60}" class="mono" font-size="13.5" fill="${C.muted}"><tspan fill="${C.accent}">$</tspan> npx playwright test</text>
</g>
${runEls}
<text class="mono up" ${d(1.4)} x="${tx + 24}" y="${ty + 228}" font-size="15" font-weight="700" fill="${C.pass}">104 passed <tspan font-weight="400" fill="${C.dim}">· 0 failed</tspan><tspan class="blink" fill="${C.accent}"> ▍</tspan></text>`;
  svg("project-playwright.svg", W, H,
    "Featured project: Playwright + TypeScript E2E Framework. Page Object Model, custom fixtures, data-driven tests, root-caused flake fixes and a live report published by CI. 26 scenarios, 4 browsers, 313 of 313 stress runs passed, 0 flaky tests.",
    body);
}

// ─────────────────────── TEST GARDEN PROJECT ───────────────────────
function flower(cx, ground, h, colour, kind, i) {
  const top = ground - h;
  const stemCol = kind === "failed" ? "#6e683e" : "#3f8f5a";
  let head = "";
  const petals = (col, r = 11) => Array.from({ length: 6 }, (_, k) => {
    const a = (k * 60 * Math.PI) / 180;
    return `<ellipse cx="${(cx + Math.cos(a) * r * 0.95).toFixed(1)}" cy="${(top + Math.sin(a) * r * 0.95).toFixed(1)}" rx="${(r * 0.75).toFixed(1)}" ry="${(r * 0.42).toFixed(1)}" transform="rotate(${k * 60} ${(cx + Math.cos(a) * r * 0.95).toFixed(1)} ${(top + Math.sin(a) * r * 0.95).toFixed(1)})" fill="${col}"/>`;
  }).join("") + `<circle cx="${cx}" cy="${top}" r="${r * 0.45}" fill="#ffcf70"/>`;
  if (kind === "passed") head = petals(colour);
  if (kind === "flaky") head = `<g class="flick">${petals(colour)}</g><circle cx="${cx}" cy="${top}" r="20" fill="none" stroke="${C.accent}" stroke-width="1.6" stroke-dasharray="5 6" class="spin"/>`;
  if (kind === "known") head = petals("#f3efe8") + `<circle cx="${cx + 9}" cy="${top - 6}" r="4.6" fill="#e5383b"/><circle cx="${cx + 9}" cy="${top - 10}" r="2.4" fill="#0e0c0c"/><circle cx="${cx + 7.4}" cy="${top - 5}" r="1" fill="#0e0c0c"/><circle cx="${cx + 10.8}" cy="${top - 5}" r="1" fill="#0e0c0c"/>`;
  if (kind === "skipped") head = `<ellipse cx="${cx}" cy="${top - 4}" rx="3.8" ry="7.5" fill="#608068"/>`;
  if (kind === "failed") {
    const hx = cx + h * 0.45, hy = ground - h * 0.55;
    return `<g>
      <path d="M${cx} ${ground} Q${cx + 2} ${ground - h * 0.95} ${hx} ${hy}" fill="none" stroke="${stemCol}" stroke-width="2.6" stroke-linecap="round"/>
      ${[0, 1, 2, 3].map((k) => { const a = Math.PI / 2 + (k - 1.5) * 0.55; return `<ellipse cx="${(hx + Math.cos(a) * 8).toFixed(1)}" cy="${(hy + Math.sin(a) * 8).toFixed(1)}" rx="6.5" ry="3.2" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${(hx + Math.cos(a) * 8).toFixed(1)} ${(hy + Math.sin(a) * 8).toFixed(1)})" fill="#8a5c56"/>`; }).join("")}
      <ellipse class="fall" cx="${hx + 3}" cy="${hy + 14}" rx="3.4" ry="1.7" fill="#8a5c56"/>
    </g>`;
  }
  return `<g class="sway" style="transform-origin:${cx}px ${ground}px;animation-delay:${(i * -0.7).toFixed(1)}s">
    <path d="M${cx} ${ground} Q${cx} ${ground - h * 0.55} ${cx} ${top}" fill="none" stroke="${stemCol}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="${cx - 9}" cy="${ground - h * 0.35}" rx="8" ry="2.6" transform="rotate(-30 ${cx - 9} ${ground - h * 0.35})" fill="#4ea868"/>
    ${head}
  </g>`;
}

function projectGarden() {
  const W = 1000, H = 330;
  const gx = 610, ground = 252;
  const kinds = [
    ["passed", "#4d8dff", 100, "passed"], ["failed", "", 92, "failed"], ["flaky", "#ffb347", 110, "flaky"],
    ["known", "", 96, "defect"], ["skipped", "", 52, "skipped"], ["passed", "#ff7eb6", 118, ""],
  ];
  const step = 56;
  const plants = kinds.map(([k, col, h, label], i) => {
    const cx = gx + 38 + i * step;
    return flower(cx, ground, h, col, k, i) + (label ? `<text x="${cx}" y="${ground + 34}" text-anchor="middle" class="mono" font-size="11" fill="${C.dim}">${label}</text>` : "");
  }).join("");
  const stats = [["5", "Flower states"], ["22", "Unit tests"], ["2×2", "OS × Python CI"], ["Live", "Every CI run"]];
  const statEls = stats.map(([v, k], i) => `
    <g class="up" ${d(0.5 + i * 0.1)}>
      <text x="${34 + i * 138}" y="262" class="sans" font-size="30" font-weight="800" letter-spacing="-1" fill="${i === 3 ? C.pass : C.accent}">${esc(v)}</text>
      <text x="${34 + i * 138}" y="288" class="mono" font-size="12" letter-spacing="1" fill="${C.dim}">${esc(k.toUpperCase())}</text>
    </g>`).join("");
  const body = `
${frame(W, H)}
<rect x="1" y="1" width="6" height="${H - 2}" rx="3" fill="${C.accent}"/>
<defs><radialGradient id="gg" cx="50%" cy="100%" r="60%"><stop offset="0" stop-color="${C.accent}" stop-opacity=".16"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient></defs>
<rect x="${gx}" y="34" width="356" height="262" rx="16" fill="${C.card}" stroke="${C.line}"/>
<rect x="${gx}" y="34" width="356" height="262" rx="16" fill="url(#gg)"/>
<rect x="${gx + 16}" y="${ground}" width="324" height="8" rx="4" fill="#241b15"/>
${plants}
<text class="mono fade" x="34" y="52" font-size="12.5" letter-spacing="1.5" fill="${C.dim}">OPEN SOURCE  ·  PYTHON  ·  PILLOW  ·  PLAYWRIGHT REPORTS</text>
<text class="sans up" ${d(0.1)} x="32" y="104" font-size="40" font-weight="800" letter-spacing="-1.4" fill="${C.fg}">Test Garden</text>
<text class="sans up" ${d(0.3)} x="34" y="148" font-size="16" fill="${C.muted}">Turns a Playwright run into an animated garden:</text>
<text class="sans up" ${d(0.34)} x="34" y="172" font-size="16" fill="${C.muted}">passing tests bloom, failures wilt, flaky tests flicker,</text>
<text class="sans up" ${d(0.38)} x="34" y="196" font-size="16" fill="${C.muted}">known defects carry a ladybug.</text>
${statEls}`;
  const css = `
  @keyframes sway{0%,100%{transform:rotate(2.5deg)}50%{transform:rotate(-2.5deg)}}
  @keyframes flick{0%,60%{opacity:1}70%{opacity:.35}80%{opacity:1}88%{opacity:.5}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes fall{0%{transform:translate(0,0);opacity:1}100%{transform:translate(6px,34px);opacity:0}}
  .sway{animation:sway 4.5s ease-in-out infinite}
  .flick{animation:flick 1.6s steps(1) infinite}
  .spin{transform-box:fill-box;transform-origin:center;animation:spin 6s linear infinite}
  .fall{animation:fall 2.4s ease-in infinite}`;
  svg("project-test-garden.svg", W, H,
    "Featured project: Test Garden. Turns a Playwright run into an animated garden: passing tests bloom, failures wilt, flaky tests flicker, known defects carry a ladybug. 5 flower states, 22 unit tests, CI on 2 operating systems and 2 Python versions, and it runs live on every CI run of the Playwright framework.",
    body, css);
}

// ───────────────────────── FOOTER ─────────────────────────
function footer() {
  const W = 1000, H = 250;
  const body = `
<defs>
  <radialGradient id="fg" cx="500" cy="0" r="520" gradientUnits="userSpaceOnUse" gradientTransform="translate(500 0) scale(1 .5) translate(-500 0)">
    <stop offset="0" stop-color="${C.accent}" stop-opacity=".3"/>
    <stop offset=".5" stop-color="${C.accent}" stop-opacity=".08"/>
    <stop offset="1" stop-color="${C.accent}" stop-opacity="0"/>
  </radialGradient>
</defs>
${frame(W, H)}
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22" fill="url(#fg)"/>
<text class="sans up" x="${W / 2}" y="104" text-anchor="middle" font-size="58" font-weight="800" letter-spacing="-2" fill="${C.fg}">Let's ship something</text>
<text class="sans up" ${d(0.2)} x="${W / 2}" y="170" text-anchor="middle" font-size="58" font-weight="800" letter-spacing="-2" fill="none" stroke="${C.accent}" stroke-width="1.6">bug-free.</text>
<text class="mono fade" ${d(0.6)} x="${W / 2}" y="214" text-anchor="middle" font-size="14" letter-spacing="2" fill="${C.dim}">— DHAVAL VAGHELA · QA MANAGER<tspan class="blink" fill="${C.accent}"> ▍</tspan></text>`;
  svg("footer.svg", W, H, "Let's ship something bug-free. — Dhaval Vaghela, QA Manager", body);
}

hero();
title(1, "Quality is a leadership discipline.", "About");
title(2, "Proof, measured.", "Impact");
title(3, "Quality you can inspect.", "Open-source work");
title(4, "Nine years. Every test green.", "Experience");
title(5, "AI in the testing loop.", "AI workflow");
title(6, "The tools I reach for.", "Toolkit");
title(7, "Certified across quality, agile & cloud.", "Credentials");
project();
projectGarden();
about();
impact();
terminal();
ai();
toolkit();
certs();
footer();
