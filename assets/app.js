// Renders the page from data/profile.json. Edit that file, not this one.
// Translatable values in the data are {"en": ..., "ko": ...}; plain values are shared by both languages.
(function () {
  const root = document.getElementById("app");
  const LANGS = ["en", "ko"];
  document.documentElement.classList.add("js");

  const UI = {
    en: {
      home: "Home", research: "Research", projects: "Projects", experience: "Experience", contact: "Contact",
      awards: "Awards", certs: "Certifications", education: "Education",
      short: { awards: "Awards", certs: "Certs", education: "Education" }, join: " & ",
      featured: "Featured", all: "All findings", starsAsOf: (d) => `GitHub stars as of ${d}`, target: "TARGET", vector: "VECTOR", impact: "IMPACT",
      credited: "Credited", writeup: "write-up", updated: "Last updated", scroll: "scroll ↓",
      stats: { cve: "CVEs", credited: "Credited findings", bounty: "Bug bounties", pending: "Pending disclosure" },
      bounties: "Bug Bounty",
      platforms: "Platforms",
      lbRank: "Monthly rank",
      lbBoard: "Leaderboard",
      lbProfile: "Profile",
      lbMonth: (y, m) => new Date(y, m - 1).toLocaleString("en", { month: "short", year: "numeric" }),
      bounty: "Bounty",
      pending: (n, b) => `+ <b>${n}</b> more confirmed by vendors, pending publication${b ? ` (${b} of them rewarded)` : ""}.`,
      back: "← All projects", why: "Why I built it", features: "Features", flow: "How it works", principles: "Principles",
      prev: "Previous", next: "Next", open: "Details",
      langLabel: "Language", navLabel: "Sections",
      error: "Could not load profile data. Check that data/profile.json exists and is valid JSON.",
    },
    ko: {
      home: "홈", research: "연구", projects: "프로젝트", experience: "경력", contact: "연락처",
      awards: "수상", certs: "자격증", education: "학력",
      short: { awards: "수상", certs: "자격", education: "학력" }, join: "·",
      featured: "대표 사례", all: "전체 목록", starsAsOf: (d) => `GitHub star 수, ${d} 기준`, target: "TARGET", vector: "공격 경로", impact: "영향",
      featuredCopy: {
        "CVE-2026-158521": {
          vector: "로그인 없이 악의적으로 조작된 데이터를 서버에 전송",
          impact: "서버에서 임의의 코드를 실행할 수 있어 웹사이트 장악 가능",
        },
        "CVE-2026-123800": {
          vector: "하나의 서비스에 발급된 API 키로 전체 인증 시스템의 접근 설정을 변경",
          impact: "동일한 인증 시스템을 사용하는 다른 서비스까지 장악 가능",
        },
      },
      credited: "크레딧", writeup: "분석 글", updated: "최종 수정", scroll: "스크롤 ↓",
      stats: { cve: "CVE", credited: "크레딧", bounty: "버그바운티", pending: "공개 대기" },
      bounties: "버그바운티",
      platforms: "플랫폼",
      lbRank: "월간 순위",
      lbBoard: "리더보드",
      lbProfile: "프로필",
      lbMonth: (y, m) => `${y}년 ${m}월`,
      bounty: "바운티",
      pending: (n, b) => `+ 벤더 확인을 마치고 공개를 기다리는 건이 <b>${n}</b>건 더 있다${b ? ` (그중 바운티 ${b}건)` : ""}.`,
      back: "← 프로젝트 목록", why: "만든 이유", features: "주요 기능", flow: "동작 흐름", principles: "원칙",
      prev: "이전", next: "다음", open: "자세히",
      langLabel: "언어", navLabel: "섹션",
      error: "프로필 데이터를 불러오지 못했다. data/profile.json 파일이 있는지, JSON 형식이 맞는지 확인할 것.",
    },
  };

  // Choice order: ?lang= in the URL, then the saved choice, then the browser language.
  function initialLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    try {
      const saved = localStorage.getItem("lang");
      if (LANGS.includes(saved)) return saved;
    } catch (e) {}
    return /^ko\b/i.test(navigator.language || "") ? "ko" : "en";
  }

  let lang = initialLang();
  let data = null;

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (v) => (v && typeof v === "object" && !Array.isArray(v) && ("en" in v || "ko" in v) ? v[lang] ?? v.en : v);
  const ext = (url, html, cls) =>
    url ? `<a href="${esc(url)}" target="_blank" rel="noopener"${cls ? ` class="${cls}"` : ""}>${html}</a>` : html;
  // Entries still marked [TODO ...] are not published.
  const ready = (s) => !/\[TODO/.test(t(s) || "");

  // Logo artwork lives in assets/logo.png (transparent PNG).
  const MARK = `<img class="mark" src="assets/logo.png" width="391" height="640" alt="GrayOM logo">`;

  // Lucide icons (ISC license): mail, github, pen-line. Decorative, so hidden from screen readers.
  const ICON = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths}</svg>`;
  const ICONS = {
    mail: ICON('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
    github: ICON('<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>'),
    blog: ICON('<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>'),
  };

  function applyMetrics(d, metrics) {
    if (!metrics) return;
    const entries = [...d.research.groups.flatMap(g => g.items || []), ...(d.bounties || [])];
    for (const f of entries) {
      if (metrics.stars?.[f.target]) f.stars = metrics.stars[f.target];
      const plugin = metrics.wordpress?.[f.pluginSlug];
      if (plugin?.activeInstalls) {
        f.activeInstalls = plugin.activeInstalls;
        f.installsAsOf = plugin.date;
      }
    }
    if (metrics.starsAsOf) d.research.stars_asof = metrics.starsAsOf;
    d.sefirot = metrics.sefirot;
  }
  function snapshotDate(date) {
    return lang === "ko" ? date.replaceAll("-", ".") + " 기준"
      : "As of " + new Date(date + "T00:00:00Z").toLocaleDateString("en-US", {
          month: "short", day: "numeric", year: "numeric", timeZone: "UTC"
        });
  }
  const starIcon = ICON(`
    <path fill="#ffc658" d="M11 2.4a1.12 1.12 0 0 1 2 0l2.86 5.85 6.45.94a1.12 1.12 0 0 1 .62 1.91l-4.67 4.53 1.1 6.41a1.1 1.1 0 0 1-1.61 1.16L12 20.17 6.25 23.2a1.1 1.1 0 0 1-1.61-1.16l1.1-6.41-4.67-4.53a1.12 1.12 0 0 1 .62-1.91l6.45-.94Z"/>
    <path fill="#ffebad" d="M12 2.9V13L2 10.2l6.9-1Z"/>
    <path fill="#e79c30" d="M12 13l6.1 8.9-6.1-3.2-6.1 3.2Z"/>
  `);
  const usageBadge = (f) => {
    if (f.activeInstalls) {
      const label = lang === "ko" ? "활성 설치" : "Active installs";
      const source = "WordPress.org · " + f.installsAsOf;
      return `<span class="stars installs" title="${esc(source)}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>${label} ${esc(f.activeInstalls)}</span>`;
    }
    if (f.stars == null || f.stars === "") return "";
    const date = data.research?.stars_asof;
    const label = date ? UI[lang].starsAsOf(date) : "GitHub stars";
    return `<span class="stars" role="img" aria-label="${esc(label)} · ${esc(f.stars)}" title="${esc(label)}">${starIcon}${esc(f.stars)}</span>`;
  };
  // Keep the reported rating independent of the score. Some records omit the CVSS version.
  const levels = new Map([["critical", 4], ["high", 3], ["medium", 2], ["moderate", 2], ["low", 1]]);
  function badges(f) {
    const level = levels.get(f.severity?.toLowerCase()) || 0;
    const meter = level ? `<span class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i></span>` : "";
    const severity = f.severity ? `<span class="severity">${meter}${esc(f.severity)}</span>` : "";
    const parts = /^(CVSS(?:\s+v?\d+\.\d+)?)\s+(\d+(?:\.\d+)?)$/i.exec(f.cvss || "");
    const score = parts ? `${esc(parts[1])} <strong>${esc(parts[2])}</strong>` : esc(f.cvss ?? "");
    const cvss = score ? `<span class="cvss">${score}</span>` : "";
    const rating = severity || cvss ? `<span class="rating" data-level="${level}">${severity}${cvss}</span>` : "";
    const bounty = f.bounty ? `<span class="badge bounty">${esc(UI[lang].bounty)}</span>` : "";
    return `<span class="badges">${rating}${bounty}</span>`;
  }

  const head = (title, desc) =>
    `<div class="heading"><h2>${esc(title)}</h2>${desc ? `<p class="desc">${esc(desc)}</p>` : ""}</div>`;

  // ?p=<slug> opens a project's detail view; everything else is the one-page index.
  const currentSlug = () => new URLSearchParams(location.search).get("p");
  const pageUrl = (slug, hash) => `./?${slug ? `p=${encodeURIComponent(slug)}&` : ""}lang=${lang}${hash ? `#${hash}` : ""}`;

  function navHtml(ids, detail) {
    const ui = UI[lang];
    return `<nav class="pill" aria-label="${esc(ui.navLabel)}">
      <div class="nav-inner">
        <a class="brand" href="${detail ? pageUrl("", "home") : "#home"}" aria-label="GrayOM">${MARK}</a>
        <div class="links">${ids
          .map((id) => `<a href="${detail ? pageUrl("", id) : `#${id}`}" data-id="${id}">${esc(ui[id])}</a>`)
          .join("")}</div>
        <div class="lang" role="group" aria-label="${esc(ui.langLabel)}">${LANGS.map(
          (l) => `<button type="button" data-lang="${l}" aria-pressed="${l === lang}"${l === lang ? ' class="on"' : ""}>${l.toUpperCase()}</button>`
        ).join('<span aria-hidden="true">/</span>')}</div>
      </div>
    </nav>`;
  }

  // The map and the small project emblems share the same artwork coordinates.
  const treeWidth = 1671, treeHeight = 941;
  const constellations = [
    { slug: "oss-lab", name: "윤도(輪圖)", x: 164, y: 842, path: "M164 797 C170 710 275 735 366 710 S464 637 541 658 S652 629 710 592 Q814 530 836 421" },
    { slug: "valefor", name: "Valefor", x: 434, y: 846, path: "M434 805 C432 716 522 742 631 689 S755 650 782 602 Q850 510 836 421" },
    { slug: "mobile", name: "Belphegor", x: 700, y: 850, path: "M700 805 C684 722 719 731 808 678 S875 530 836 421" },
    { slug: "cs-finder", name: "Ose", x: 963, y: 846, path: "M963 802 C987 704 892 751 881 646 Q843 510 836 421" },
    { slug: "belial", name: "Belial", x: 1236, y: 834, path: "M1236 776 C1226 693 1112 737 993 666 S932 525 836 421" },
    { slug: "leviathan", name: "Leviathan", x: 1499, y: 840, path: "M1499 795 C1490 701 1391 738 1300 679 S1188 679 1111 670 Q962 660 836 421" }
  ];

  // Follow the six roots in the home card artwork. Illustrative, not telemetry.
  function collectionFlow() {
    const roots = [
      "M81 398 C82 343 170 375 220 343 S285 349 340 293 Q401 260 418 211",
      "M217 403 C216 334 290 371 324 337 S407 338 418 211",
      "M350 403 C330 343 409 363 409 314 S388 256 418 211",
      "M482 400 C493 341 437 380 447 323 S395 287 418 211",
      "M617 395 C618 335 529 385 479 309 S396 296 418 211",
      "M749 402 C750 338 683 376 638 335 S559 373 480 302 Q449 280 418 211"
    ];
    return `<svg class="collection-flow" viewBox="0 0 835 470" aria-hidden="true" focusable="false">
      <radialGradient id="collection-light"><stop stop-color="#fff8dc"/><stop offset=".28" stop-color="#ffba54" stop-opacity=".64"/><stop offset="1" stop-color="#ffac44" stop-opacity="0"/></radialGradient>
      ${roots.map((d,i) => `<path d="${d}" pathLength="100" style="animation-delay:-${[2.5,.7,3.7,1.4,4.6,3.1][i]}s"/>`).join("")}
      <circle cx="418" cy="211" r="32" fill="url(#collection-light)"/>
    </svg>`;
  }

  function projectHint(slug) {
    const star = constellations.find((item) => item.slug === slug);
    if (!star) return "";
    // Frame the symbol in a 120px square. Background position uses the remaining image width/height.
    const size = 120;
    const x = 100 * (star.x - size / 2) / (treeWidth - size);
    const y = 100 * (star.y - size / 2) / (treeHeight - size);
    return `<span class="project-hint" aria-hidden="true" style="background-size:${100 * treeWidth / size}% auto;background-position:${x}% ${y}%"></span>`;
  }

  function sefirotMap(projects) {
    const title = lang === "ko" ? "세계수의 별자리에서 프로젝트 열기" : "Explore projects through the World Tree";
    const belial = constellations.find((star) => star.slug === "belial").name;
    const api = lang === "ko" ? "API 진단" : "API security assessment";
    const links = constellations.map(({ slug, name, x, y, path }, index) => {
      const project = projects.find((item) => item.slug === slug);
      if (!project && slug !== "belial") return "";
      const label = `<span class="tree-name">${name}</span>`;
      const pos = `left:${100 * x / treeWidth}%;top:${100 * y / treeHeight}%;--delay:${-1.47 * index}s`;
      const control = project
        ? `<a class="tree-star" href="${pageUrl(slug)}" aria-label="${name}" style="${pos}">${label}</a>`
        : `<button class="tree-star" type="button" popovertarget="belial-info" aria-label="${name} · ${api}" style="${pos}">${label}</button>`;
      return `${control}
      <svg class="tree-path" viewBox="0 0 1671 941" aria-hidden="true"><path d="${path}"/></svg>`;
    }).join("");
    return `<nav class="sefirot-map" aria-label="${title}">
      <img src="assets/sefirot.webp?v=40" width="1671" height="941" alt="">
      <span class="tree-core" aria-hidden="true"></span>
      ${links}
      <div id="belial-info" popover>
        <button type="button" popovertarget="belial-info" popovertargetaction="hide" aria-label="${lang === 'ko' ? '닫기' : 'Close'}">×</button>
        <strong>${belial}</strong><p>${api}</p>
      </div>
    </nav>`;
  }

  function renderProject(d, list, i) {
    const ui = UI[lang];
    const p = list[i];
    const pad = (n) => String(n).padStart(2, "0");
    document.documentElement.lang = lang;
    document.title = `${t(p.name)} · ${d.handle}`;
    const links = (p.links || []).map((l) => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(t(l.label))} ↗</a>`).join("");
    const block = (label, html) => (html ? `<section class="dsec"><h2 class="sub">${esc(label)}</h2>${html}</section>` : "");
    const why = (t(p.why) || []).map((x) => `<p>${esc(x)}</p>`).join("");
    const feats = (p.features || []).length
      ? `<div class="fgrid">${p.features
          .map((f) => `<div class="card feat-item"><h3>${esc(t(f.title))}</h3><p>${esc(t(f.text))}</p></div>`)
          .join("")}</div>`
      : "";
    const flow = (t(p.flow) || []).length
      ? `<ol class="flow">${t(p.flow).map((x, k) => `<li><span class="k">${pad(k + 1)}</span><span>${esc(x)}</span></li>`).join("")}</ol>`
      : "";
    const principles = (t(p.principles) || []).length ? `<ul class="principles">${t(p.principles).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
    const prev = list[i - 1], next = list[i + 1];
    const pager = `<div class="pager">${
      prev ? `<a class="card" href="${pageUrl(prev.slug)}"><span class="l"><span aria-hidden="true">←</span> ${esc(ui.prev)}</span>${esc(t(prev.name))}</a>` : "<span></span>"
    }${next ? `<a class="card next" href="${pageUrl(next.slug)}"><span class="l">${esc(ui.next)} <span aria-hidden="true">→</span></span>${esc(t(next.name))}</a>` : "<span></span>"}</div>`;

    root.innerHTML = `${navHtml(["home", "research", "projects", "experience", "contact"], true)}
      <main class="wrap detail">
        <a class="back" href="${pageUrl("", "projects")}">${esc(ui.back)}</a>
        <header class="dhead">
          <div class="label">PROJECT ${pad(i + 1)} / ${pad(list.length)}</div>
          <h1>${esc(t(p.name))}</h1>
          <p class="lede">${esc(t(p.summary))}</p>
          ${p.tags && p.tags.length ? `<div class="tags">${p.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>` : ""}
          ${links ? `<div class="btns">${links}</div>` : ""}
        </header>
        ${p.slug === "sefirot" ? sefirotMap(list) : ""}
        ${block(ui.why, why)}
        ${block(ui.features, feats)}
        ${block(ui.flow, flow)}
        ${block(ui.principles, principles)}
        ${pager}
        <footer><span>${esc(d.copyright || "")}</span><span>${esc(ui.updated)} ${esc(d.updated)}</span></footer>
      </main>`;
    for (const a of root.querySelectorAll(".pill .links a")) a.classList.toggle("on", a.dataset.id === "projects");
  }

  // The scale runs from first place on the left to last place on the right.
  function rankScale(rank, total, position) {
    const label = (n) => lang === "ko" ? n + "위" : "#" + n;
    const ticks = Array.from({ length: total }, (_, i) => {
      if (i + 1 === rank) return ""; // The glowing marker is the tick for this rank.
      const tall = i % 10 === 0 || i === total - 1;
      const x = (900 * i / (total - 1)).toFixed(2);
      return `<path class="${i < rank ? "ahead" : "rest"}" d="M${x} 57v-${tall ? 33 : 19}"/>`;
    }).join("");
    return `<div class="lb-scale" aria-hidden="true" style="--position:${(position * 100).toFixed(4)}%">
      <div class="lb-ruler">
        <svg viewBox="0 0 900 57" preserveAspectRatio="none">${ticks}</svg>
        <span class="lb-pin"></span>
      </div>
      <div class="lb-axis">
        ${position > .06 ? `<span class="lb-first${position < .15 ? " lb-edge" : ""}">${label(1)}</span>` : ""}
        <strong>${label(rank)}</strong>
        ${position < .92 ? `<span class="lb-last${position > .82 ? " lb-edge" : ""}">${label(total)}</span>` : ""}
      </div>
    </div>`;
  }

  function render() {
    const d = data;
    {
      const list = (d.projects || []).filter((p) => ready(p.summary));
      const i = list.findIndex((p) => p.slug && p.slug === currentSlug());
      if (i >= 0) return renderProject(d, list, i);
    }
    const ui = UI[lang];
    const r = d.research || { groups: [] };
    const items = (r.groups || []).flatMap((g) => g.items || []);
    const projects = (d.projects || []).filter((p) => ready(p.summary));
    const secDesc = (k) => t((d.sections || {})[k]) || "";

    document.documentElement.lang = lang;
    document.title = d.handle;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && d.description) meta.setAttribute("content", t(d.description));

    // ── home
    const cves = [...items, ...(d.bounties || [])].filter((f) => /^CVE-/.test(f.id)).length;
    const stats = [
      [cves, ui.stats.cve, true],
      [items.length, ui.stats.credited],
      [(d.bounties || []).length + (r.pending_rewarded || 0), ui.stats.bounty],
      [r.pending || 0, ui.stats.pending],
    ];
    const overview = `<div id="overview">
      <div class="stats">${stats
        .map(([n, l, a]) => `<div><div class="n${a ? " accent" : ""}">${esc(n)}</div><div class="l">${esc(l)}</div></div>`)
        .join("")}</div>
      ${(t(d.about) || []).length ? `<div class="lead">${t(d.about).map((p) => `<p>${esc(p)}</p>`).join("")}</div>` : ""}
    </div>`;

    const home = `<section class="home wrap" id="home">
      <div class="portrait"><img class="metal" src="assets/grayom-metal.webp" width="1536" height="1024" alt="" fetchpriority="high"></div>
      <canvas class="signals" aria-hidden="true"></canvas>
      <div class="identity">
        <h1>${esc(d.handle)}</h1>
        <div class="role"><strong>${esc(t(d.name))}</strong><span>${esc(t(d.tagline))}</span></div>
        <div class="social">${(d.contact?.links || [])
          .map((l) => ext(l.url, (ICONS[l.icon] || "") + esc(t(l.label)) + '<span aria-hidden="true">↗</span>'))
          .join("")}</div>
        ${overview}
      </div>
    </section>`;

    // ── research
    const feat = [...items, ...(d.bounties || [])]
      .filter((f) => f.featured)
      .sort((a, b) => (a.featured.order ?? 99) - (b.featured.order ?? 99))
      .slice(0, 3);
    const featHtml = feat.length
      ? `<div class="feat">${feat
          .map(
            (f) => `<article class="card">
              <div class="top">${ext(f.url, `${esc(f.id)} <span aria-hidden="true">↗</span>`)}${badges(f)}</div>
              <dl>
                <div><dt>${ui.target}</dt><dd class="target"><span>${esc(f.target)}</span>${usageBadge(f)}</dd></div>
                <div><dt>${esc(t(f.featured.contextLabel) || ui.vector)}</dt><dd>${esc(ui.featuredCopy?.[f.id]?.vector ?? t(f.featured.vector))}</dd></div>
                <div><dt>${ui.impact}</dt><dd>${esc(ui.featuredCopy?.[f.id]?.impact ?? t(f.featured.impact))}</dd></div>
              </dl>
            </article>`
          )
          .join("")}</div>`
      : "";
    const row = (f) => `<div class="row">
              <div class="id">${ext(f.url, `${esc(f.id === "Credited" ? ui.credited : f.id)}${f.url ? ' <span aria-hidden="true">↗</span>' : ""}`)}</div>
              <div class="finding"><span class="repo"><span>${esc(f.target)}</span>${usageBadge(f)}</span><span class="what">${esc(t(f.summary))}</span>${
                (f.refs || []).map((x) => ` ${ext(x.url, `${esc(t(x.label))} <span aria-hidden="true">↗</span>`)}`).join("")}${f.writeup ? ` ${ext(f.writeup, esc(ui.writeup))}` : ""
              }</div>
              ${badges(f)}
            </div>`;
    // Monthly leaderboard rank: newest month large, earlier months as a short list. Each links to the official board.
    const lb = (d.leaderboard || [])
      .filter(({ rank, of }) => Number.isInteger(rank) && Number.isInteger(of) && rank > 0 && rank <= of)
      .sort((a, b) => b.month.localeCompare(a.month));
    const month = (e) => ui.lbMonth(...e.month.split("-").map(Number));
    const lbHtml = lb.length
      ? (() => {
          const e = lb[0];
          const top = Number((100 * e.rank / e.of).toFixed(1));
          const place = lang === "ko" ? `${e.of}명 중 ${e.rank}위` : `Rank ${e.rank} of ${e.of}`;
          const pos = (e.rank - 1) / Math.max(1, e.of - 1);
          return `<article class="card lb">
            <header class="lb-head">
              <div class="lb-p"><strong>${esc(e.platform)}</strong><span>${esc(t(e.program))}</span></div>
              <div class="lb-k">${esc(month(e))} ${esc(ui.lbRank)}</div>
            </header>
            <div class="lb-body">
              <div class="lb-rank" role="img" aria-label="${esc(place)}"><span class="hash">#</span>${esc(e.rank)}<span class="lb-of">/ ${esc(e.of)}</span></div>
              <strong class="lb-top">TOP ${top || "&lt;0.1"}%</strong>
            </div>
            <div class="lb-chart${pos > .29 && pos < .71 ? " lb-stacked" : ""}">
              ${rankScale(e.rank, e.of, pos)}
              <div class="lb-links">${ext(e.url, `${esc(ui.lbBoard)} <span aria-hidden="true">↗</span>`)}${e.profile ? ext(e.profile, `${esc(ui.lbProfile)} <span aria-hidden="true">↗</span>`) : ""}</div>
            </div>
            ${lb.length > 1 ? `<ul class="lb-hist">${lb.slice(1).map((h) => `<li>${ext(h.url, `${esc(month(h))} · #${esc(h.rank)}`)}</li>`).join("")}</ul>` : ""}
          </article>`;
        })()
      : "";
    const bountyHtml = (d.bounties || []).length ? `<div class="group">${d.bounties.map(row).join("")}</div>` : "";
    const table = `<div class="sub">${r.stars_asof ? `<span class="asof">${starIcon}${esc(ui.starsAsOf(r.stars_asof))}</span>` : ""}</div><div class="groups">${(r.groups || [])
      .map(
        (g) => `<div class="group"><h3>${esc(t(g.title))}</h3>${(g.items || [])
          .map(
            row
          )
          .join("")}</div>`
      )
      .join("")}</div>`;

    const viewSwitch = featHtml
      ? `<div class="view-switch" role="group" aria-label="${esc(ui.research)}">
           <button type="button" data-view="featured" aria-controls="featured" aria-pressed="true">${esc(ui.featured)}</button>
           <button type="button" data-view="all" aria-controls="all" aria-pressed="false">${esc(ui.all)}</button>
         </div>`
      : "";
    const researchHtml = featHtml
      ? `<div id="featured">${featHtml}</div><div id="all" hidden>${table}</div>`
      : table;

    // ── projects
    const treeStats = d.sefirot || { date: "2026-12-28", total: 4183, lessons: 390 };
    const projHtml = `<div class="grid">${projects
      .map(
        (p, k) => `<a class="card proj${p.slug === "sefirot" ? " lead-tree" : ""}" href="${pageUrl(p.slug)}">
          ${p.slug === "sefirot" ? collectionFlow() : projectHint(p.slug)}
          <div class="num">${String(k + 1).padStart(2, "0")}${p.slug === "sefirot" ? `<span class="lead-model">${lang === "ko" ? "최상위 모델" : "Lead models"} <strong>Mythos 5.2 · Astra 6.3</strong></span>` : ""}</div>
          <div class="h"><span>${esc(t(p.name))}</span><span class="arr" aria-hidden="true">→</span></div>
          <p>${esc(t(p.summary))}</p>
          ${p.slug === "sefirot" ? `<div class="collection-stats">
            <div class="collection-metric">
              ${lang === "ko" ? "통합 데이터" : "Total records"}
              <div class="collection-total"><strong>${esc(treeStats.total.toLocaleString("en-US"))}</strong>${lang === "ko" ? "건" : ""}</div>
            </div>
            <div class="collection-metric">
              ${lang === "ko" ? "정제된 지식" : "Curated lessons"}
              <div class="collection-total"><strong>${esc(treeStats.lessons.toLocaleString("en-US"))}</strong>${lang === "ko" ? "건" : ""}</div>
            </div>
            <div class="collection-meta">
              <span class="collection-status">${lang === "ko" ? "데이터 수집 및 정제 중" : "Collecting and refining data"}</span>
              <time datetime="${esc(treeStats.date)}">${esc(snapshotDate(treeStats.date))}</time>
            </div>
          </div>` : ""}
          ${p.tags && p.tags.length ? `<div class="tags">${p.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>` : ""}
        </a>`
      )
      .join("")}</div>`;

    // ── experience
    const det = d.experience_detail;
    const expHtml = `<div class="tl">${(d.experience || [])
      .map(
        (e) => `<div class="item"><div><span class="org">${esc(t(e.org))}</span>${t(e.role) ? ` <span class="role">${esc(t(e.role))}</span>` : ""}</div><div class="period">${esc(
          t(e.period)
        )}</div></div>`
      )
      .join("")}</div>${
      det ? `<p class="note">${det.url ? ext(det.url, esc(t(det.label))) : esc(t(det.label))}</p>` : ""
    }`;

    // ── credentials: each block appears only when it has entries; the title follows what is shown
    const clean = (arr) => (arr || []).filter((a) => a && t(a.title) && ready(a.title));
    const blocks = [
      ["awards", clean(d.awards)],
      ["certs", clean(d.certs)],
      ["education", clean(d.education)],
    ].filter(([, list]) => list.length);
    const shown = blocks.map(([k]) => k);
    const credKeys = shown.includes("awards") ? shown.filter((k) => k !== "education") : shown;
    const credTitle = credKeys.map((k) => ui.short[k]).join(ui.join);
    const credHtml = blocks.length
      ? `<div class="creds">${blocks
          .map(
            ([k, list]) => `<div class="card"><h3>${esc(ui[k])}</h3><ul>${list
              .map((a) => `<li><span>${esc(t(a.title))}${a.detail ? ` <span class="yr">${esc(t(a.detail))}</span>` : ""}</span><span class="yr">${esc(a.year)}</span></li>`)
              .join("")}</ul></div>`
          )
          .join("")}</div>`
      : "";

    // ── contact
    const c = d.contact || {};
    const contactHtml = `<div class="contact">${
      c.email ? `<a class="card" href="mailto:${esc(c.email)}">${ICONS.mail}${esc(c.email)}</a>` : ""
    }${(c.links || [])
      .map((l) => `<a class="card" href="${esc(l.url)}" target="_blank" rel="noopener">${ICONS[l.icon] || ""}${esc(t(l.label))}</a>`)
      .join("")}</div>`;

    // Only display sections with published entries.
    const secs = [
      ["research", ui.research, researchHtml, items.length],
      ["bounties", ui.bounties, bountyHtml, (d.bounties || []).length],
      ["platforms", ui.platforms, lbHtml, lb.length],
      ["projects", ui.projects, projHtml, projects.length],
      ["experience", ui.experience, expHtml, (d.experience || []).length],
      ["credentials", credTitle, credHtml, blocks.length],
      ["contact", ui.contact, contactHtml, 1],
    ].filter((s) => s[3]);
    const body = secs
      .map(
        ([id, title, html]) =>
          `<section class="sec" id="${id}">
             <header class="section-head">${head(title, secDesc(id))}${id === "research" ? viewSwitch : ""}</header>
             <div class="body">${html}</div>
           </section>`
      )
      .join("");

    const navIds = ["home", ...["research", "projects", "experience", "contact"].filter((id) => secs.some((s) => s[0] === id))];
    const nav = navHtml(navIds, false);

    root.innerHTML = `${nav}${home}<main class="wrap">${body}
      <footer><span>${esc(d.copyright || "")}</span><span>${esc(ui.updated)} ${esc(d.updated)}</span></footer></main>`;
    markActive();
    mountSignals();
  }

  // Rebind the canvas after a language change without leaving an old loop running.
  let stopSignals;
  function mountSignals() {
    stopSignals?.();
    const canvas = root.querySelector(".signals");
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    const home = canvas.parentElement;
    const mark = home.querySelector(".portrait");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true, frame = 0, previous = 0, seconds = 0;
    let width, height, x, y, scale;

    function paint() {
      drawSignals(ctx, seconds, width, height, x, y, scale);
    }

    function measure() {
      const bounds = home.getBoundingClientRect();
      const rect = mark.getBoundingClientRect();
      width = document.documentElement.clientWidth;
      height = home.offsetHeight;
      if (!width || !height || !rect.width || !rect.height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(3200000 / (width * height)));
      canvas.style.width = width + "px";
      canvas.style.left = -bounds.left + "px";
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2 - bounds.top;
      scale = Math.min(rect.width / 840, rect.height / 560);
      paint();
    }

    function tick(now) {
      if (!previous || now - previous >= 1000 / 60 - 1) {
        if (previous) seconds += Math.min(.1, (now - previous) / 1000);
        previous = now;
        if (scale) paint();
      }
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
    }

    const view = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resize = window.ResizeObserver && new ResizeObserver(measure);
    view?.observe(home);
    resize?.observe(home);
    resize?.observe(mark);
    window.addEventListener("resize", measure);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener?.("change", sync);
    measure();
    sync();
    stopSignals = () => {
      cancelAnimationFrame(frame);
      view?.disconnect();
      resize?.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener?.("change", sync);
    };
  }

  function drawSignals(c,t,W,H,cx,cy,unit){
    const {sin,cos,PI,abs,exp,min,max,hypot}=Math,TAU=2*PI;
    const small=W<=760,k=small?min(2.3,.80/unit):min(1.4,1/unit);
    const mint='119,255,209',frost='201,232,255',green='70,219,179';
    const clamp=v=>min(1,max(0,v));
    const smooth=v=>(v=clamp(v),v*v*(3-2*v));
    let seed=557;
    function random(){return ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
    c.clearRect(0,0,W,H); c.save();c.translate(cx,cy);c.scale(unit,unit);
    c.translate(6,-42);
    const left=(-cx/unit)-6,top=(-cy/unit)+42;
    function haze(x,y,rx,ry,ang,rgb,a) {
      c.save();c.translate(x,y);c.rotate(ang);c.scale(rx,ry);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba('+rgb+','+a+')');
      g.addColorStop(.22,'rgba('+rgb+','+(.57*a)+')');
      g.addColorStop(.58,'rgba('+rgb+','+(.16*a)+')');
      g.addColorStop(1,'rgba('+rgb+',0)');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    function pen(col,a,b){
      c.lineWidth=b;c.strokeStyle='rgba('+col+','+a+')';c.stroke();
    }
    c.globalCompositeOperation='lighter';
    haze(-248,88,413,125,-.46,'40,175,136',.10);
    haze(276,-98,363,114,-.4,'40,175,136',.1);
    // occlude the streams under the polished rim, then let them reappear inside it
    c.save();c.beginPath();c.rect(left-3,top-3,W/unit+6,H/unit+6);
    c.moveTo(58,-134);c.bezierCurveTo(-89,-157,-226,-30,-171,78);
    c.bezierCurveTo(-124,184,85,175,163,52);
    c.bezierCurveTo(222,-38,160,-116,58,-134);c.closePath();
    c.moveTo(45,-96);c.bezierCurveTo(-47,-107,-159,-27,-123,47);
    c.bezierCurveTo(-81,132,74,117,122,33);
    c.bezierCurveTo(159,-37,104,-83,45,-96);c.closePath();
    c.clip('evenodd');
    // Distribute the incoming streams around the mark, following the available
    // space in the masthead. Each cubic ends at the same optical centre.
    const count=16;
    const L=min(630,-left*.64), R=min(615,left+W/unit+22);
    const T=min(430,-top+20), B=min(465,top+H/unit+18);
    const feeds=Array.from({length:count},(_,i)=>{
      const angle=TAU*(i+.11+.055*sin(2.7*i))/count;
      const ax=cos(angle),ay=sin(angle);
      const radius=min((ax<0?L:R)/abs(ax),(ay<0?T:B)/abs(ay));
      const turn=.16*sin(1.51*i+.4)+.10*cos(.8*i);
      const reach=radius*.72;
      const inner=radius*.45;
      return [ax*radius,ay*radius,
              reach*cos(angle+turn),reach*sin(angle+turn),
              inner*cos(angle-.64*turn),inner*sin(angle-.64*turn)];
    });
    let power=0;
    feeds.forEach(([x,y,bx,by,dx,dy],i)=>{
      const m=hypot(x,y),nx=-y/m,ny=x/m,col=i%3===0?frost:mint;
      function pos(p,spread){
        const q=1-p;
        const offset=spread*q*(1.14+.36*cos(p*5+i));
        return [q*q*q*x+3*q*q*p*bx+3*q*p*p*dx+nx*offset,
                q*q*q*y+3*q*q*p*by+3*q*p*p*dy+ny*offset];
      }
      function trail(p,len,spread,col,alpha,width,graded){
        const start=max(0,p-len),a=pos(start,spread),b=pos(p,spread);
        c.beginPath();c.moveTo(...a);
        const steps=len>.4?38:7;
        for(let j=1;j<=steps;j++)c.lineTo(...pos(start+(p-start)*j/steps,spread));
        if(graded){
          const g=c.createLinearGradient(...a,...b);
          g.addColorStop(0,'rgba('+col+',0)');g.addColorStop(.65,'rgba('+col+','+alpha*.38+')');
          g.addColorStop(1,'rgba('+col+','+alpha+')');c.lineWidth=width;c.strokeStyle=g;c.stroke();
        }else pen(col,alpha,width);
      }
      for(let lane=0;lane<(small?3:6);lane++){
        const spread=(random()-.5)*min(92,m*.22);
        trail(.988,.98,spread,col,.044+random()*.078,.72*k,false);
        const speed=(3+((i+lane)%3))/12;
        const p=(random()+speed*t)%1;
        const value=random();
        const light=(.24+.72*value)*smooth(p*6)*smooth((1-p)*8);
        if(light>.006){
          const [X,Y]=pos(p,spread),[prevX,prevY]=pos(p-.004,spread);
          const r=(.65+value*1.22)*k;
          c.save();c.translate(X,Y);c.rotate(Math.atan2(Y-prevY,X-prevX));
          c.fillStyle='rgba('+col+','+light+')';c.fillRect(-r*(1+2*value),-r/2,r*(1+2*value),r);
          if(value>.69)c.fillRect(-r*5,-r/2,r,r);
          c.restore();
        }
      }
      // The tail follows the same curve as the head, with one stream entering the core per beat.
      const period=4, t0=period*((i*7)%count)/count;
      const p=((t+period-t0)%period)/period;
      if(i%2===0)power+=exp(-p*period*5.5)*smooth(p*period*10)*1.68;
      for(let j=0;j<(small?1:2);j++){
        const q=(p+j*(.395+.05*sin(i*1.7)))%1,offset=j===0?0:((i%2)*2-1)*min(30,m*.068);
        const [X,Y]=pos(q,offset),[xp,yp]=pos(q-.002,offset);
        const theta=Math.atan2(Y-yp,X-xp);
        const e=smooth(q*6)*smooth((1-q)*31)*(j?.48:1);
        if(e<.005)continue;
        const v=k*(j?.83:1);
        trail(q,.145,offset,col,.20*e,5*v,true);
        trail(q,.16,offset,col,.94*e,1.45*v,true);
        haze(X,Y,24*v,7*v,theta,col,.45*e);
        c.save();c.translate(X,Y);c.rotate(theta);
        c.fillStyle='rgba(227,255,251,'+e+')';c.fillRect(-6*v,-1.1*v,7*v,2.2*v);
        c.fillStyle='rgba('+col+','+.76*e+')';c.fillRect(-12*v,-v,3*v,2*v);
        c.restore();
      }
    });
    c.restore();
    // A short optical response at the actual four-point centre.
    const beat=min(1,power);
    haze(0,0,94,85,0,green,.18+.34*beat);
    haze(0,0,41,37,0,mint,.24+.45*beat);
    haze(0,0,80,2.6,.18,mint,.16+.40*beat);
    haze(0,0,3.2,69,.44,frost,.15+.24*beat);
    haze(0,0,11,10,0,frost,.52+.32*beat);
    // Fade where the author's copy sits; all animation stays within the masthead.
    c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(left,0,0,0);
    for(const [q,a] of [[0,0],[.33,.035],[.49,.08],[.62,.94],[.74,1],[1,1]])fade.addColorStop(q,'rgba(0,0,0,'+a+')');
    c.fillStyle=fade;c.fillRect(left-2,top-2,W/unit+4,H/unit+4);
    const vertical=c.createLinearGradient(0,top,0,top+H/unit);
    for(const [q,a] of [[0,0],[.095,1],[.85,1],[1,0]])vertical.addColorStop(q,'rgba(0,0,0,'+a+')');
    c.fillStyle=vertical;c.fillRect(left-2,top-2,W/unit+4,H/unit+4);
    c.restore();
  }

  // Reveal below-the-fold sections once, leaving all content visible without JS animation support.
  let sectionObserver;
  function revealSections() {
    sectionObserver?.disconnect();
    if (!window.IntersectionObserver || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    sectionObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add("entered");
      }
    });
    for (const el of root.querySelectorAll(".sec, .dsec")) {
      if (el.getBoundingClientRect().top >= window.innerHeight) sectionObserver.observe(el);
    }
  }

  // ── active pill item follows the section under the upper third of the screen
  function markActive() {
    if (root.querySelector(".detail")) return;
    const links = [...root.querySelectorAll(".pill .links a")];
    const target = links.find(a => a.hash === location.hash);
    let current = "home";
    for (const a of links) {
      const el = document.getElementById(a.dataset.id);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = a.dataset.id;
    }
    // At the very bottom the last section wins even if it is short.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && links.length) {
      current = target && document.getElementById(target.dataset.id).getBoundingClientRect().top >= 0
        ? target.dataset.id : links[links.length - 1].dataset.id;
    }
    for (const a of links) {
      const on = a.dataset.id === current;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
  }
  window.addEventListener("hashchange", markActive);
  window.addEventListener("resize", markActive);
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        markActive();
      });
    },
    { passive: true }
  );

  function showResearch(view) {
    for (const button of root.querySelectorAll(".view-switch button")) {
      const selected = button.dataset.view === view;
      button.setAttribute("aria-pressed", String(selected));
      document.getElementById(button.dataset.view).hidden = !selected;
    }
  }

  function setLang(next) {
    if (!LANGS.includes(next) || next === lang) return;
    lang = next;
    try {
      localStorage.setItem("lang", lang);
    } catch (e) {}
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    const view = root.querySelector('.view-switch [aria-pressed="true"]')?.dataset.view;
    // The English mobile header has two rows. Keep the same item below it after re-rendering.
    const readingOrder = ".section-head, .feat .card, .row, .proj, .lb, .tl, .contact, .dhead, .dsec, .pager";
    const visibleItems = () => [...root.querySelectorAll(readingOrder)].filter(el => el.offsetHeight);
    const headerHeight = () => root.querySelector(".pill").offsetHeight;
    const items = visibleItems();
    const top = headerHeight();
    const index = items.findIndex(el => el.getBoundingClientRect().bottom > top);
    const offset = items[index]?.getBoundingClientRect().top - top;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    render();
    if (view) showResearch(view);
    if (atEnd) window.scrollTo(0, document.documentElement.scrollHeight);
    else if (index >= 0 && window.scrollY > 0) {
      const item = visibleItems()[index];
      if (item) window.scrollBy(0, item.getBoundingClientRect().top - headerHeight() - offset);
    }
    revealSections();
    markActive();
    const btn = root.querySelector(`.pill .lang button[data-lang="${lang}"]`);
    if (btn) btn.focus({ preventScroll: true });
  }

  root.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill .lang button");
    if (btn) setLang(btn.dataset.lang);
    const view = e.target.closest(".view-switch button");
    if (view) showResearch(view.dataset.view);
  });

  document.documentElement.lang = lang;
  async function loadJSON(path) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }

  Promise.all([
    loadJSON("data/profile.json"),
    loadJSON("data/disclosures.json").catch(() => []),
    loadJSON("data/bounties.json").catch(() => []),
    loadJSON("data/metrics.json").catch(() => null),
  ])
    .then(([profile, disclosures, bounties, metrics]) => {
      data = profile;
      data.research.groups.unshift(...disclosures);
      data.bounties = [...bounties, ...(data.bounties || [])];
      applyMetrics(data, metrics);
      render();
      // Arriving with #section in the URL: land there once content exists.
      if (location.hash) {
        const el = document.getElementById(location.hash.slice(1));
        if (el) el.scrollIntoView();
      }
      revealSections();
    })
    .catch(() => {
      root.innerHTML = `<p style="padding:24px">${esc(UI[lang].error)}</p>`;
    });
})();
