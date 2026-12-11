(() => {
  if (window.__ecellExpChartInitialized) return;
  window.__ecellExpChartInitialized = true;

  const fallbackTimelineNodes = [
    {
      badge: "Sep 2025",
      period: "Sep 2025",
      role: "Technical Member",
      title: "Joined Tech Team",
      org: "E-Cell, Datta Meghe College of Engineering",
      summary:
        "Started as a technical member at E-Cell, DMCE, learning how a group collaborates on GitHub in a single project, picking up React, and contributing a bit to the E-Cell page.",
      highlights: [
        "Learned how a group uses GitHub to contribute together on a single codebase.",
        "Learned React and contributed a bit to the E-Cell page.",
      ],
      impact:
        "Built a strong starting base in team workflows, component structure, and responsive UI delivery.",
    },
    {
      badge: "ENSPIRE · Mar 2026",
      period: "Mar 2026",
      role: "Core Technical Team · Frontend Developer",
      title: "ENSPIRE Event Website",
      org: "E-Cell, Datta Meghe College of Engineering",
      summary:
        "Stepped into the 7-member core technical team in March 2026 to build pages for the ENSPIRE college event where attendees explored sessions and bought passes.",
      highlights: [
        "Became part of the 7-member core technical team in March 2026 building the ENSPIRE event site for pass bookings and event discovery.",
        "Structured reusable React components to cut development time across future E-Cell web properties.",
      ],
      impact:
        "Supported live college event pass bookings and attendee discovery while speeding up future E-Cell frontend builds.",
    },
    {
      badge: "Apr 2026",
      period: "Apr 2026",
      role: "Hackathon Team",
      title: "3rd Place · Quantum Hacks",
      org: "Organized by RKDemy",
      summary:
        "Competed in Quantum Hacks, building and pitching a working IoT + website solution under tight time constraints.",
      highlights: [
        "Won 3rd Place at Quantum Hacks organized by RKDemy.",
        "Practiced rapid scoping, team coordination, and concise pitching under strict deadlines while building an IoT + website project fast.",
      ],
      impact:
        "Proved our team could turn an idea into a pitched prototype fast under hackathon pressure—and helped me learn how to confidently pitch and manage time to build an IoT + website solution in a short period.",
    },
    {
      badge: "Jun 2026",
      period: "Jun 2026",
      role: "Hackathon Team",
      title: "2nd Place · Neural Nexus Hackathon",
      org: "Shah & Anchor Kutchhi Engineering College",
      summary:
        "Secured 2nd Place at Neural Nexus Hackathon, sharpening fast execution, debugging under pressure, and team presentation.",
      highlights: [
        "Won 2nd Place at Neural Nexus Hackathon hosted at Shah & Anchor Kutchhi Engineering College.",
        "Strengthened teamwork, trade-off decisions, and live pitching with time limits.",
      ],
      impact:
        "Built confidence shipping under competition pressure and presenting technical work clearly to judges.",
    },
    {
      badge: "Nov 2026",
      period: "Nov 2026",
      role: "Hackathon Team",
      title: "Smart India Hackathon 2026",
      org: "Internal Selection",
      summary:
        "Selected at the internal level for Smart India Hackathon 2026, competing against a large number of groups while thinking through and building a solution for an India-level problem.",
      highlights: [
        "Selected at the internal level for Smart India Hackathon 2026 amid competition with a large number of groups.",
        "Deepened structured problem framing, architecture, teamwork, and pitching within tight evaluation windows while building for an India-level problem.",
      ],
      impact:
        "Levelled up structured pitching, architecture clarity, and high-pressure execution with a team—while getting to think through and build a solution for an India-level problem against a large number of groups.",
    },
    {
      badge: "Next",
      period: "Ongoing & Upcoming",
      role: "More Experience Ahead",
      title: "Growing Further",
      org: "Full-Stack, Systems & Next Opportunities",
      summary:
        "Moving past foundational milestones with more real-world builds, roles, and competitions ahead.",
      highlights: [
        "Continuing to build end-to-end applications across frontend, backend, and connected hardware/software.",
        "Open to new engineering roles, team builds, and upcoming hackathons.",
      ],
      impact:
        "Keeps the timeline open-ended—treating past wins and E-Cell work as a launchpad rather than the ceiling.",
      upcoming: true,
    },
  ];

  const STYLE_ID = "xp-timeline-styles";

  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );

  const isPodium = (item) => /\b(1st|2nd|3rd)\b/i.test(item.title || "");

  const CSS = `
.xp{
  --xp-ink:#f3f1ea;
  --xp-mute:rgba(243,241,234,.68);
  --xp-line:rgba(243,241,234,.12);
  --xp-lime:#d8e878;
  --xp-leaf:#8fd175;
  --xp-deep:#0b2219;
  position:relative;
  margin-top:1.5rem;
  padding:clamp(1rem,2.4vw,1.75rem);
  color:var(--xp-ink);
  text-align:left;
  border:1px solid var(--xp-line);
  border-radius:22px;
  background:
    radial-gradient(110% 80% at 88% 0%,rgba(143,209,117,.11),transparent 55%),
    linear-gradient(180deg,rgba(18,48,38,.94),rgba(9,28,21,.97));
  box-shadow:0 34px 60px -34px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.05);
  overflow:hidden;
}
.xp *,.xp *::before,.xp *::after{box-sizing:border-box}
.xp::before{
  content:"";position:absolute;inset:0;pointer-events:none;
  background-image:radial-gradient(rgba(243,241,234,.08) 1px,transparent 1px);
  background-size:22px 22px;
  -webkit-mask-image:linear-gradient(180deg,#000,transparent 65%);
  mask-image:linear-gradient(180deg,#000,transparent 65%);
}
.xp > *{position:relative}
.xp .xp-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.75rem 1.5rem}
.xp .xp-stats{display:flex;flex-wrap:wrap;gap:.35rem 1.75rem;margin:0;padding:0;list-style:none}
.xp .xp-stats li{margin:0;font-size:.9rem;color:var(--xp-mute)}
.xp .xp-stats strong{margin-right:.4rem;font-size:1.4rem;font-weight:700;color:var(--xp-ink);font-variant-numeric:tabular-nums}
.xp .xp-actions{display:flex;align-items:center;gap:.5rem}
.xp .xp-iconbtn{
  display:grid;place-items:center;width:38px;height:38px;padding:0;
  border:1px solid var(--xp-line);border-radius:50%;
  background:rgba(255,255,255,.04);color:var(--xp-ink);cursor:pointer;
  transition:border-color .25s,color .25s,background .25s,opacity .25s;
}
.xp .xp-iconbtn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.xp .xp-iconbtn:hover:not(:disabled){border-color:var(--xp-lime);color:var(--xp-lime)}
.xp .xp-iconbtn:disabled{opacity:.3;cursor:default}
.xp .xp-toggle{
  height:38px;padding:0 1.05rem;border-radius:999px;
  border:1px solid rgba(216,232,120,.45);background:rgba(143,209,117,.12);
  color:var(--xp-ink);font:inherit;font-size:.85rem;cursor:pointer;
  transition:background .25s,color .25s,border-color .25s;
}
.xp .xp-toggle:hover{border-color:var(--xp-lime)}
.xp .xp-toggle[aria-pressed="true"]{background:var(--xp-lime);border-color:var(--xp-lime);color:var(--xp-deep);font-weight:600}
.xp button:focus-visible{outline:2px solid var(--xp-lime);outline-offset:3px}
.xp .xp-chart{position:relative;margin-top:.5rem}
.xp .xp-svg{display:block;overflow:visible}
.xp .xp-axis{stroke:rgba(243,241,234,.16);stroke-width:1}
.xp .xp-drop{stroke:rgba(243,241,234,.14);stroke-width:1;stroke-dasharray:2 5;transition:stroke .35s}
.xp .xp-drop.is-lit{stroke:rgba(143,209,117,.55)}
.xp .xp-base{fill:none;stroke:rgba(243,241,234,.2);stroke-width:2.5;stroke-linecap:round}
.xp .xp-dashed{fill:none;stroke:rgba(216,232,120,.65);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:1 9}
.xp .xp-glow{fill:none;stroke-width:10;stroke-linecap:round;opacity:.4}
.xp .xp-progress{fill:none;stroke-width:3.5;stroke-linecap:round}
.xp .xp-head-halo{fill:rgba(216,232,120,.3)}
.xp .xp-head-core{fill:#fffbd1}
.xp .xp-tick{
  position:absolute;transform:translateX(-50%);text-align:center;
  font-size:.74rem;line-height:1.25;color:var(--xp-mute);
  transition:color .3s;
}
.xp .xp-tick.is-active{color:var(--xp-lime);font-weight:600}
.xp .xp-node{
  position:absolute;z-index:2;width:44px;height:44px;margin:-22px 0 0 -22px;padding:0;
  border:0;border-radius:50%;background:none;cursor:pointer;
  -webkit-tap-highlight-color:transparent;
}
.xp .xp-node:hover{z-index:4}
.xp .xp-node.is-active{z-index:3}
.xp .xp-node:focus-visible{outline:2px solid var(--xp-lime);outline-offset:-4px}
.xp .xp-node__dot{
  position:absolute;left:50%;top:50%;width:14px;height:14px;border-radius:50%;
  transform:translate(-50%,-50%);
  background:var(--xp-deep);border:2px solid rgba(243,241,234,.5);
  transition:background .35s,border-color .35s,box-shadow .35s,width .3s,height .3s;
}
.xp .xp-node--podium .xp-node__dot{width:18px;height:18px;box-shadow:0 0 0 4px rgba(216,232,120,.16)}
.xp .xp-node.is-lit .xp-node__dot{background:var(--xp-leaf);border-color:var(--xp-leaf)}
.xp .xp-node.is-active .xp-node__dot{
  width:18px;height:18px;background:var(--xp-lime);border-color:var(--xp-lime);
  box-shadow:0 0 0 5px rgba(216,232,120,.18),0 0 20px rgba(216,232,120,.65);
}
.xp .xp-node--podium.is-active .xp-node__dot{width:22px;height:22px}
.xp .xp-node--future .xp-node__dot{background:transparent;border-style:dashed;border-color:rgba(216,232,120,.7)}
.xp .xp-node--future.is-active .xp-node__dot{background:rgba(216,232,120,.25)}
.xp .xp-node.is-active .xp-node__dot::after{
  content:"";position:absolute;inset:-7px;border-radius:50%;
  border:1.5px solid var(--xp-lime);
  animation:xp-pulse 2.6s ease-out infinite;
}
@keyframes xp-pulse{0%{transform:scale(.7);opacity:.9}100%{transform:scale(1.8);opacity:0}}
.xp .xp-node__tag{
  --tx:-50%;--ty:6px;
  position:absolute;left:50%;bottom:calc(50% + 20px);z-index:3;
  width:max-content;max-width:180px;padding:.4rem .65rem;border-radius:8px;
  background:var(--xp-ink);color:var(--xp-deep);
  font-size:.76rem;line-height:1.3;font-weight:600;text-align:center;
  box-shadow:0 8px 20px rgba(0,0,0,.35);
  opacity:0;pointer-events:none;
  transform:translate(var(--tx),var(--ty));
  transition:opacity .22s,transform .22s;
}
.xp .xp-node--first .xp-node__tag{--tx:-10px;text-align:left}
.xp .xp-node--last .xp-node__tag{--tx:calc(-100% + 10px);text-align:right}
.xp .xp-node:hover .xp-node__tag,
.xp .xp-node:focus-visible .xp-node__tag,
.xp .xp-node.is-active .xp-node__tag{opacity:1;--ty:0px}
.xp .xp-panel,.xp .xp-all{margin-top:.75rem;padding-top:1.6rem;border-top:1px solid var(--xp-line)}
.xp .xp-all[hidden],.xp .xp-panel[hidden]{display:none}
.xp .xp-all .xp-card + .xp-card{margin-top:1.75rem;padding-top:1.75rem;border-top:1px solid var(--xp-line)}
.xp .xp-card{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.5fr);gap:1.5rem 2.5rem;align-items:start}
.xp .xp-card--swap{animation:xp-swap .42s cubic-bezier(.2,.7,.2,1) both}
@keyframes xp-swap{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.xp .xp-card__lead{padding-right:2rem;border-right:1px solid var(--xp-line)}
.xp .xp-card__meta{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .75rem;margin:0 0 .6rem}
.xp .xp-card__step{margin:0;font-size:.8rem;color:var(--xp-mute);font-variant-numeric:tabular-nums}
.xp .xp-pill{padding:.18rem .6rem;border-radius:999px;font-size:.72rem;font-weight:600}
.xp .xp-pill--podium{background:var(--xp-lime);color:var(--xp-deep)}
.xp .xp-pill--next{border:1px dashed rgba(216,232,120,.7);color:var(--xp-lime)}
.xp .xp-card__period{margin:0;font-size:clamp(1.5rem,3.2vw,2.15rem);font-weight:700;line-height:1.1;letter-spacing:-.02em;color:var(--xp-lime)}
.xp .xp-card__title{margin:.9rem 0 .35rem;font-size:1.2rem;font-weight:600;line-height:1.3;letter-spacing:0;color:var(--xp-ink)}
.xp .xp-card__org{margin:0;font-size:.92rem;line-height:1.5;color:var(--xp-mute)}
.xp .xp-card__role{display:inline-block;margin:.95rem 0 0;padding:.3rem .75rem;border-radius:999px;border:1px solid rgba(143,209,117,.4);font-size:.8rem;line-height:1.3;color:var(--xp-leaf)}
.xp .xp-card__summary{max-width:62ch;margin:0 0 1rem;font-size:1rem;line-height:1.65;color:var(--xp-ink)}
.xp .xp-card__list{margin:0;padding:0;list-style:none;display:grid;gap:.6rem;max-width:62ch}
.xp .xp-card__list li{display:flex;gap:.65rem;margin:0;font-size:.95rem;line-height:1.55;color:var(--xp-mute)}
.xp .xp-card__list svg{flex:none;width:16px;height:16px;margin-top:.22rem;fill:none;stroke:var(--xp-leaf);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.xp .xp-card__impact{max-width:62ch;margin-top:1.25rem;padding:.9rem 1.1rem;border-left:3px solid var(--xp-lime);border-radius:0 12px 12px 0;background:rgba(216,232,120,.07)}
.xp .xp-card__impact-label{margin:0 0 .25rem;font-size:.82rem;font-weight:700;color:var(--xp-lime)}
.xp .xp-card__impact-text{margin:0;font-size:.95rem;line-height:1.6;color:var(--xp-ink)}
@media (max-width:760px){
  .xp .xp-card{grid-template-columns:1fr}
  .xp .xp-card__lead{padding:0 0 1.25rem;border-right:0;border-bottom:1px solid var(--xp-line)}
}
@media (max-width:640px){
  .xp .xp-node__tag{max-width:150px;font-size:.7rem}
  .xp .xp-tick{font-size:.68rem}
}
@media (prefers-reduced-motion:reduce){
  .xp *,.xp *::after{animation:none !important;transition:none !important}
}
`;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function renderNodeCard(item, idx, total, { swap = false } = {}) {
    const bullets =
      Array.isArray(item.highlights) && item.highlights.length
        ? `<ul class="xp-card__list">${item.highlights
            .map(
              (b) =>
                `<li><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg><span>${esc(b)}</span></li>`
            )
            .join("")}</ul>`
        : "";

    const status = item.upcoming
      ? `<span class="xp-pill xp-pill--next">Upcoming</span>`
      : isPodium(item)
      ? `<span class="xp-pill xp-pill--podium">Podium finish</span>`
      : "";

    return `
    <article class="xp-card${swap ? " xp-card--swap" : ""}">
      <div class="xp-card__lead">
        <div class="xp-card__meta">
          <p class="xp-card__step">${idx + 1} of ${total}</p>
          ${status}
        </div>
        <p class="xp-card__period">${esc(item.period || item.badge)}</p>
        <h3 class="xp-card__title">${esc(item.title)}</h3>
        <p class="xp-card__org">${esc(item.org)}</p>
        ${item.role ? `<span class="xp-card__role">${esc(item.role)}</span>` : ""}
      </div>
      <div class="xp-card__body">
        <p class="xp-card__summary">${esc(item.summary)}</p>
        ${bullets}
        ${
          item.impact
            ? `<div class="xp-card__impact"><p class="xp-card__impact-label">Impact</p><p class="xp-card__impact-text">${esc(
                item.impact
              )}</p></div>`
            : ""
        }
      </div>
    </article>
  `;
  }

  function renderWavyTimeline(container) {
    if (!container) return;
    injectStyles();

    let items = fallbackTimelineNodes;
    if (container.dataset.timeline) {
      try {
        const parsed = JSON.parse(container.dataset.timeline);
        if (Array.isArray(parsed) && parsed.length > 0) items = parsed;
      } catch {
        items = fallbackTimelineNodes;
      }
    }

    const n = items.length;
    if (n === 0) return;

    const uid = `xp${Math.random().toString(36).slice(2, 7)}`;
    const reduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const upcomingLast = !!items[n - 1].upcoming;
    const solidSegs = Math.max(0, upcomingLast ? n - 2 : n - 1);

    let activeIdx = Math.max(0, items.map((i) => !i.upcoming).lastIndexOf(true));
    let showAll = false;
    let introDone = reduced || !("IntersectionObserver" in window);
    let raf = 0;
    let curLen = 0;
    let lastW = 0;

    let pts = [];
    let lens = [];
    let total = 0;
    let els = null;

    const stats = [
      [items.filter((i) => !i.upcoming).length, "milestone", "milestones"],
      [items.filter((i) => /hackathon/i.test(i.role || "")).length, "hackathon", "hackathons"],
      [items.filter(isPodium).length, "podium finish", "podium finishes"],
    ].filter(([count]) => count > 0);

    container.innerHTML = `
    <section class="xp" aria-label="Experience and hackathon timeline">
      <div class="xp-head">
        <ul class="xp-stats">
          ${stats
            .map(
              ([count, one, many]) =>
                `<li><strong>${count}</strong>${count === 1 ? one : many}</li>`
            )
            .join("")}
        </ul>
        <div class="xp-actions">
          <button type="button" class="xp-iconbtn" data-act="prev" aria-label="Previous milestone">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>
          </button>
          <button type="button" class="xp-iconbtn" data-act="next" aria-label="Next milestone">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>
          </button>
          <button type="button" class="xp-toggle" data-act="all" aria-pressed="false">View all</button>
        </div>
      </div>
      <div class="xp-chart"></div>
      <div class="xp-panel" aria-live="polite"></div>
      <div class="xp-all" hidden></div>
    </section>
  `;

    const root = container.querySelector(".xp");
    const chart = root.querySelector(".xp-chart");
    const panel = root.querySelector(".xp-panel");
    const allList = root.querySelector(".xp-all");
    const prevBtn = root.querySelector('[data-act="prev"]');
    const nextBtn = root.querySelector('[data-act="next"]');
    const toggleBtn = root.querySelector('[data-act="all"]');

    allList.innerHTML = items.map((it, i) => renderNodeCard(it, i, n)).join("");

    const targetLen = (i) => (Number.isFinite(lens[i]) ? lens[i] : total);

    const applyLen = (len) => {
      curLen = len;
      if (!els || !pts.length) return;
      const dash = `${len.toFixed(1)} ${(total + 40).toFixed(1)}`;
      els.progress.style.strokeDasharray = dash;
      els.glow.style.strokeDasharray = dash;

      const pt =
        total > 0
          ? els.base.getPointAtLength(Math.min(len, total))
          : { x: pts[0].x, y: pts[0].y };
      els.head.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      els.clip.setAttribute("width", Math.max(0, pt.x).toFixed(1));

      els.nodes.forEach((node, i) => node.classList.toggle("is-lit", lens[i] <= len + 0.5));
      els.drops.forEach((drop, i) => drop.classList.toggle("is-lit", lens[i] <= len + 0.5));
    };

    const animateTo = (target, instant = false) => {
      cancelAnimationFrame(raf);
      if (instant || reduced || Math.abs(target - curLen) < 1) {
        applyLen(target);
        return;
      }
      const from = curLen;
      const dist = Math.abs(target - from);
      const duration = Math.min(1900, Math.max(520, dist * 2.2));
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        applyLen(from + (target - from) * eased);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const markActive = () => {
      if (!els) return;
      els.nodes.forEach((node, i) => {
        node.classList.toggle("is-active", i === activeIdx && !showAll);
        if (i === activeIdx) node.setAttribute("aria-current", "step");
        else node.removeAttribute("aria-current");
      });
      els.ticks.forEach((tick, i) => tick.classList.toggle("is-active", i === activeIdx));
    };

    const syncUi = (swap) => {
      markActive();
      panel.innerHTML = renderNodeCard(items[activeIdx], activeIdx, n, {
        swap: swap && !reduced,
      });
      panel.hidden = showAll;
      allList.hidden = !showAll;
      toggleBtn.textContent = showAll ? "Focus selected" : "View all";
      toggleBtn.setAttribute("aria-pressed", String(showAll));
      prevBtn.disabled = activeIdx <= 0;
      nextBtn.disabled = activeIdx >= n - 1;
    };

    const select = (idx) => {
      const next = Math.max(0, Math.min(n - 1, idx));
      const changed = next !== activeIdx || showAll;
      activeIdx = next;
      showAll = false;
      introDone = true;
      syncUi(changed);
      animateTo(targetLen(activeIdx));
    };

    const draw = () => {
      const w = Math.round(chart.clientWidth);
      if (w < 10) return;
      lastW = w;
      cancelAnimationFrame(raf);

      const compact = w < 640;
      const h = compact ? 268 : 296;
      const padX = compact ? 34 : 70;
      const padTop = compact ? 76 : 80;
      const baseY = h - (compact ? 44 : 48);
      const amp = compact ? 14 : 22;
      const yLow = baseY - 28 - amp;
      const yHigh = padTop + amp;
      const stepX = n > 1 ? (w - padX * 2) / (n - 1) : 0;
      const f = (v) => v.toFixed(1);

      pts = items.map((_, i) => {
        const t = n > 1 ? i / (n - 1) : 0.5;
        const sign = i % 2 === 0 ? 1 : -1;
        return {
          x: n > 1 ? padX + i * stepX : w / 2,
          y: yLow + (yHigh - yLow) * t + sign * amp,
        };
      });

      const seg = (i) => {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(n - 1, i + 2)];
        const k = 1 / 6;
        return `C ${f(p1.x + (p2.x - p0.x) * k)} ${f(p1.y + (p2.y - p0.y) * k)}, ${f(
          p2.x - (p3.x - p1.x) * k
        )} ${f(p2.y - (p3.y - p1.y) * k)}, ${f(p2.x)} ${f(p2.y)}`;
      };
      const pathFor = (count) => {
        let d = `M ${f(pts[0].x)} ${f(pts[0].y)}`;
        for (let i = 0; i < count; i++) d += ` ${seg(i)}`;
        return d;
      };

      const solidD = pathFor(solidSegs);
      const dashedD =
        upcomingLast && n > 1 ? `M ${f(pts[n - 2].x)} ${f(pts[n - 2].y)} ${seg(n - 2)}` : "";
      const areaD =
        solidSegs > 0
          ? `${solidD} L ${f(pts[solidSegs].x)} ${f(baseY)} L ${f(pts[0].x)} ${f(baseY)} Z`
          : "";

      const tickW = Math.max(48, Math.floor(stepX - 6));
      const gx2 = n > 1 ? pts[n - 1].x : pts[0].x + 1;

      chart.style.height = `${h}px`;
      chart.innerHTML = `
      <svg class="xp-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="${uid}-stroke" gradientUnits="userSpaceOnUse" x1="${f(pts[0].x)}" y1="0" x2="${f(gx2)}" y2="0">
            <stop offset="0" stop-color="#8fd175"/>
            <stop offset="1" stop-color="#d8e878"/>
          </linearGradient>
          <linearGradient id="${uid}-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#8fd175" stop-opacity=".26"/>
            <stop offset="1" stop-color="#8fd175" stop-opacity="0"/>
          </linearGradient>
          <filter id="${uid}-blur" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="5"/>
          </filter>
          <clipPath id="${uid}-clip"><rect x="0" y="0" width="0" height="${h}"/></clipPath>
        </defs>

        <line class="xp-axis" x1="${f(padX - 28)}" y1="${f(baseY)}" x2="${f(w - padX + 28)}" y2="${f(baseY)}"/>
        ${pts
          .map(
            (p) =>
              `<line class="xp-drop" x1="${f(p.x)}" y1="${f(p.y + 12)}" x2="${f(p.x)}" y2="${f(baseY)}"/>`
          )
          .join("")}

        ${areaD ? `<path d="${areaD}" fill="url(#${uid}-area)" clip-path="url(#${uid}-clip)"/>` : ""}
        <path class="xp-base" d="${solidD}"/>
        ${dashedD ? `<path class="xp-dashed" d="${dashedD}"/>` : ""}
        <path class="xp-glow" d="${solidD}" stroke="url(#${uid}-stroke)" filter="url(#${uid}-blur)"/>
        <path class="xp-progress" d="${solidD}" stroke="url(#${uid}-stroke)"/>
        <g class="xp-head"><circle class="xp-head-halo" r="11"/><circle class="xp-head-core" r="4.5"/></g>
      </svg>

      ${items
        .map(
          (it, i) =>
            `<span class="xp-tick" style="left:${f(pts[i].x)}px;top:${f(baseY + 12)}px;width:${tickW}px">${esc(
              it.badge
            )}</span>`
        )
        .join("")}

      ${items
        .map((it, i) => {
          const cls = [
            "xp-node",
            it.upcoming && "xp-node--future",
            isPodium(it) && "xp-node--podium",
            i === 0 && "xp-node--first",
            i === n - 1 && "xp-node--last",
          ]
            .filter(Boolean)
            .join(" ");
          return `<button type="button" class="${cls}" data-idx="${i}" style="left:${f(pts[i].x)}px;top:${f(
            pts[i].y
          )}px" aria-label="${esc(it.title)}, ${esc(it.period || it.badge)}">
            <span class="xp-node__dot"></span>
            <span class="xp-node__tag">${esc(it.title)}</span>
          </button>`;
        })
        .join("")}
    `;

      const svg = chart.querySelector(".xp-svg");
      els = {
        base: svg.querySelector(".xp-base"),
        glow: svg.querySelector(".xp-glow"),
        progress: svg.querySelector(".xp-progress"),
        head: svg.querySelector(".xp-head"),
        clip: svg.querySelector(`#${uid}-clip rect`),
        drops: [...svg.querySelectorAll(".xp-drop")],
        nodes: [...chart.querySelectorAll(".xp-node")],
        ticks: [...chart.querySelectorAll(".xp-tick")],
      };

      total = els.base.getTotalLength();
      lens = [0];
      for (let k = 1; k <= solidSegs; k++) {
        const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
        probe.setAttribute("d", pathFor(k));
        svg.appendChild(probe);
        lens[k] = probe.getTotalLength();
        probe.remove();
      }
      if (upcomingLast && n > 1) lens[n - 1] = Infinity;

      applyLen(introDone ? targetLen(activeIdx) : 0);
      markActive();
    };

    root.addEventListener("click", (e) => {
      const node = e.target.closest(".xp-node");
      if (node) {
        select(Number(node.dataset.idx));
        return;
      }
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === "prev") select(activeIdx - 1);
      if (act === "next") select(activeIdx + 1);
      if (act === "all") {
        showAll = !showAll;
        syncUi(false);
      }
    });

    root.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (!chart.contains(document.activeElement)) return;
      e.preventDefault();
      const next = Math.max(0, Math.min(n - 1, activeIdx + (e.key === "ArrowRight" ? 1 : -1)));
      select(next);
      const node = chart.querySelector(`.xp-node[data-idx="${next}"]`);
      if (node) node.focus();
    });

    draw();
    syncUi(false);

    if (!introDone) {
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((en) => en.isIntersecting)) return;
          io.disconnect();
          if (introDone) return;
          introDone = true;
          animateTo(targetLen(activeIdx));
        },
        { threshold: 0.4 }
      );
      io.observe(chart);
    }

    const onResize = () => {
      if (Math.abs(chart.clientWidth - lastW) > 1) draw();
    };
    if ("ResizeObserver" in window) new ResizeObserver(onResize).observe(chart);
    else window.addEventListener("resize", onResize);
  }

  const mount = () => {
    renderWavyTimeline(document.querySelector("#ecell-experience-root"));
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();