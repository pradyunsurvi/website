/* ==========================================================================
   Biodegradable vs. Plastic Lab — Shared Client-Side Script
   Pure vanilla JS (no build step, no external libraries, relative links)
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Static Scientific Reference Dataset (12 everyday specimens)
     All timeframes stored as [minDays, midDays, maxDays] for consistent math.
     ------------------------------------------------------------------------ */
  const ENV_META = {
    compost: {
      label: "Home compost",
      short: "Home compost",
      summary: "Active condition: Home compost (moist, aerated, 20–35 °C)"
    },
    soil: {
      label: "Garden soil",
      short: "Soil",
      summary: "Active condition: Garden soil (ambient temperature, buried 10 cm)"
    },
    marine: {
      label: "Marine water",
      short: "Marine",
      summary: "Active condition: Marine water (saline, cool, UV surface exposure)"
    },
    landfill: {
      label: "Anaerobic landfill",
      short: "Landfill",
      summary: "Active condition: Anaerobic landfill (compacted, low oxygen & light)"
    }
  };

  const CATEGORY_META = {
    organic: {
      label: "Biodegradable organic",
      short: "Organic",
      tagClass: "class-tag--bio",
      barClass: "bar-fill--bio",
      stroke: "#1a6642",
      fill: "#e2f0e8"
    },
    bioplastic: {
      label: "Compostable bioplastic",
      short: "Bioplastic",
      tagClass: "class-tag--compost",
      barClass: "bar-fill--compost",
      stroke: "#8a510c",
      fill: "#f6ecde"
    },
    plastic: {
      label: "Synthetic plastic",
      short: "Synthetic",
      tagClass: "class-tag--plastic",
      barClass: "bar-fill--plastic",
      stroke: "#244a75",
      fill: "#e4ecf5"
    }
  };

  const MATERIALS = [
    {
      id: "banana-peel",
      code: "S-01",
      name: "Banana Peel",
      category: "organic",
      featured: true,
      shortDesc: "High-moisture fruit rind rich in cellulose, starch, and potassium.",
      feedstock: "Plant fruit biomass (renewable)",
      bond: "Glycosidic & pectin ester bonds",
      mechanism: "Rapid microbial & fungal digestion",
      microplasticRisk: "None (0% synthetic residue)",
      microRank: 0,
      endOfLife: "Home compost, municipal organics, or worm bin.",
      industrialNote: "Breaks down even faster in hot composting (~7–14 days).",
      misconception: "Even fruit peels slow down drastically if buried inside a sealed, airless plastic trash bag.",
      times: {
        compost: [14, 28, 42],
        soil: [21, 35, 60],
        marine: [28, 45, 70],
        landfill: [180, 540, 730]
      }
    },
    {
      id: "kraft-paper",
      code: "S-02",
      name: "Unbleached Kraft Paper",
      category: "organic",
      featured: true,
      shortDesc: "Uncoated wood-pulp paper made with minimal bleaching chemicals.",
      feedstock: "Softwood cellulose pulp (renewable)",
      bond: "Beta-1,4 glycosidic cellulose links",
      mechanism: "Cellulase enzyme hydrolysis",
      microplasticRisk: "None (uncoated fibers only)",
      microRank: 0,
      endOfLife: "Paper recycling if clean; home compost if food-soiled.",
      industrialNote: "Shredding and dampening halves decomposition time.",
      misconception: "Glossy magazines and polyethylene-lined paper cups behave very differently from plain kraft paper.",
      times: {
        compost: [14, 30, 60],
        soil: [30, 45, 90],
        marine: [42, 60, 120],
        landfill: [90, 240, 730]
      }
    },
    {
      id: "bagasse",
      code: "S-03",
      name: "Sugarcane Bagasse Plate",
      category: "organic",
      featured: true,
      shortDesc: "Molded food tray pressed from dry fibrous sugarcane residue.",
      feedstock: "Agricultural sugarcane fiber (renewable)",
      bond: "Cellulose & hemicellulose ester matrix",
      mechanism: "Fungal & bacterial fiber breakdown",
      microplasticRisk: "None (check for PFAS-free label)",
      microRank: 0,
      endOfLife: "Home or industrial compost (avoid waxy coatings).",
      industrialNote: "Typically disappears within 45–60 days in commercial composters.",
      misconception: "Bagasse is molded from crop waste that would otherwise be burned after sugar milling.",
      times: {
        compost: [30, 60, 90],
        soil: [60, 90, 150],
        marine: [90, 140, 210],
        landfill: [180, 420, 900]
      }
    },
    {
      id: "jute-twine",
      code: "S-04",
      name: "Raw Jute Twine",
      category: "organic",
      featured: false,
      shortDesc: "Coarse twisted bast fiber widely used for packaging and gardening.",
      feedstock: "Corchorus plant stems (renewable)",
      bond: "Lignin-reinforced cellulose bundles",
      mechanism: "Slow fungal lignin & cellulose decay",
      microplasticRisk: "None (natural plant fiber)",
      microRank: 0,
      endOfLife: "Reuse in garden, then compost once frayed.",
      industrialNote: "Higher lignin makes jute slightly slower than tissue paper.",
      misconception: "Check labels carefully: shiny twine sold in hardware aisles is often polypropylene, not jute.",
      times: {
        compost: [60, 120, 180],
        soil: [90, 150, 240],
        marine: [120, 210, 300],
        landfill: [240, 540, 1095]
      }
    },
    {
      id: "cardboard",
      code: "S-05",
      name: "Corrugated Cardboard",
      category: "organic",
      featured: false,
      shortDesc: "Layered fluted paperboard used for shipping cartons.",
      feedstock: "Recycled & virgin wood fiber (renewable)",
      bond: "Glycosidic cellulose links + starch glue",
      mechanism: "Moisture softening & fungal colonization",
      microplasticRisk: "None after removing plastic tape",
      microRank: 0,
      endOfLife: "Flatten and recycle; wet/greasy sections can be composted.",
      industrialNote: "Removing packing tape and glossy labels speeds composting.",
      misconception: "Dense dry cardboard takes years in oxygen-starved landfills despite being fully biodegradable.",
      times: {
        compost: [45, 75, 120],
        soil: [60, 120, 210],
        marine: [60, 120, 180],
        landfill: [180, 540, 1460]
      }
    },
    {
      id: "cotton-fabric",
      code: "S-06",
      name: "Pure Cotton Fabric",
      category: "organic",
      featured: true,
      shortDesc: "Unblended woven cellulose textile with no synthetic dyes or elastane.",
      feedstock: "Gossypium seed fibers (renewable)",
      bond: "Crystalline cellulose chains",
      mechanism: "Microbial enzyme cleavage after wetting",
      microplasticRisk: "None (when 100% cotton & undyed)",
      microRank: 0,
      endOfLife: "Repair, donate, or compost shredded 100% cotton scraps.",
      industrialNote: "Heavy denim weaves take noticeably longer than thin muslin.",
      misconception: "Most commercial T-shirts use polyester sewing thread that stays behind after the cotton vanishes.",
      times: {
        compost: [60, 150, 180],
        soil: [90, 180, 365],
        marine: [150, 240, 365],
        landfill: [365, 912, 1825]
      }
    },
    {
      id: "cornstarch-bag",
      code: "S-07",
      name: "Cornstarch Film Bag",
      category: "bioplastic",
      featured: false,
      shortDesc: "Thin flexible liner blended from thermoplastic starch and compostable esters.",
      feedstock: "Cornstarch + biodegradable co-polyester",
      bond: "Amylose glycosidic & aliphatic ester links",
      mechanism: "Hydrolysis followed by microbial uptake",
      microplasticRisk: "Low (certified grades fully mineralize)",
      microRank: 1,
      endOfLife: "Certified home/industrial compost depending on stamp.",
      industrialNote: "Verify EN 13432 or OK Compost Home certification marks.",
      misconception: "Thin starch bags soften quickly in damp bins, so store spares dry and away from sunlight.",
      times: {
        compost: [90, 150, 240],
        soil: [150, 270, 420],
        marine: [365, 730, 1095],
        landfill: [730, 1825, 3650]
      }
    },
    {
      id: "pbat-mailer",
      code: "S-08",
      name: "PBAT Compostable Mailer",
      category: "bioplastic",
      featured: false,
      shortDesc: "Flexible opaque shipping pouch formulated for toughness in transit.",
      feedstock: "PBAT co-polyester + starch filler",
      bond: "Mixed aromatic-aliphatic ester bonds",
      mechanism: "Slow enzymatic ester cleavage",
      microplasticRisk: "Low under proper composting conditions",
      microRank: 1,
      endOfLife: "Compost stream only; never mix into LDPE film recycling.",
      industrialNote: "Performs reliably in 58 °C industrial tunnels within 12–24 weeks.",
      misconception: "PBAT blends are partly fossil-derived yet engineered to break apart into biomass under microbial heat.",
      times: {
        compost: [120, 210, 365],
        soil: [210, 365, 730],
        marine: [730, 1460, 2555],
        landfill: [1825, 5475, 10950]
      }
    },
    {
      id: "pla-cup",
      code: "S-09",
      name: "PLA Bioplastic Cup",
      category: "bioplastic",
      featured: true,
      shortDesc: "Clear rigid cold-drink cup polymerized from fermented corn lactic acid.",
      feedstock: "Fermented plant sugars (renewable)",
      bond: "Aliphatic polyester (ester) backbone",
      mechanism: "Heat-driven hydrolysis then microbes",
      microplasticRisk: "Low in industrial compost; persistent if cold",
      microRank: 1,
      endOfLife: "Industrial composting facility (not home bin or PET bin).",
      industrialNote: "Meets ASTM D6400 at 58–60 °C inside commercial composters (60–90 days).",
      misconception: "A clear PLA cup placed into regular PET recycling can contaminate the entire batch.",
      times: {
        compost: [365, 1095, 1825],
        soil: [730, 1825, 3650],
        marine: [3650, 7300, 18250],
        landfill: [36500, 109500, 182500]
      }
    },
    {
      id: "ldpe-bag",
      code: "S-10",
      name: "LDPE Carrier Bag",
      category: "plastic",
      featured: true,
      shortDesc: "Lightweight flexible film bag extruded from low-density polyethylene.",
      feedstock: "Petroleum / natural gas ethylene (fossil)",
      bond: "Branched carbon–carbon (C–C) backbone",
      mechanism: "UV embrittlement & mechanical shredding",
      microplasticRisk: "High (sheds persistent film fragments)",
      microRank: 2,
      endOfLife: "Clean dry store drop-off film recycling; best avoided by reuse.",
      industrialNote: "Does not biodegrade in industrial composters.",
      misconception: "So-called 'oxo-degradable' additives mainly accelerate cracking into invisible microplastics.",
      times: {
        compost: [3650, 7300, 18250],
        soil: [3650, 10950, 36500],
        marine: [5475, 14600, 36500],
        landfill: [7300, 36500, 182500]
      }
    },
    {
      id: "pet-bottle",
      code: "S-11",
      name: "PET Water Bottle",
      category: "plastic",
      featured: true,
      shortDesc: "Clear rigid beverage bottle valued for strength and gas barrier properties.",
      feedstock: "Petroleum terephthalic acid + ethylene glycol",
      bond: "Aromatic polyester chain (high crystallinity)",
      mechanism: "Extremely slow UV & hydrolytic weathering",
      microplasticRisk: "High (fragments accumulate in waterways)",
      microRank: 2,
      endOfLife: "Clean curbside rigid recycling (resin code #1).",
      industrialNote: "Cannot break down in home or commercial compost systems.",
      misconception: "Crushing a PET bottle reduces bin volume only; the polymer itself persists for roughly 450 years.",
      times: {
        compost: [91250, 164250, 182500],
        soil: [109500, 164250, 219000],
        marine: [109500, 164250, 219000],
        landfill: [146000, 164250, 273750]
      }
    },
    {
      id: "polystyrene",
      code: "S-12",
      name: "Expanded Polystyrene Foam",
      category: "plastic",
      featured: true,
      shortDesc: "Rigid air-filled insulating foam used for takeaway boxes and protective packing.",
      feedstock: "Petroleum styrene monomer (fossil)",
      bond: "Carbon–carbon chain with aromatic rings",
      mechanism: "Breaks into lightweight static foam beads",
      microplasticRisk: "Very high (easily ingested by wildlife)",
      microRank: 2,
      endOfLife: "Specialized densification recycling; rarely accepted curbside.",
      industrialNote: "Zero breakdown in organic or industrial composting facilities.",
      misconception: "Because foam is mostly trapped air, wind carries broken beads kilometers away from disposal sites.",
      times: {
        compost: [146000, 182500, 365000],
        soil: [182500, 255500, 365000],
        marine: [182500, 255500, 365000],
        landfill: [182500, 310250, 365000]
      }
    }
  ];

  const MAX_DAYS_LOG = 365000; // 1,000 years on log axis
  const MIN_DAYS_LOG = 1;

  /* ------------------------------------------------------------------------
     2. Shared Utility Helpers
     ------------------------------------------------------------------------ */
  function byId(id) {
    return MATERIALS.find((m) => m.id === id) || MATERIALS[0];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDuration(days) {
    if (days < 1) return "< 1 day";
    if (days < 14) return Math.round(days) + (Math.round(days) === 1 ? " day" : " days");
    if (days < 60) {
      const wks = Math.round(days / 7);
      return wks + (wks === 1 ? " week" : " weeks");
    }
    if (days < 365) {
      const mo = Math.round(days / 30.4);
      return mo + (mo === 1 ? " month" : " months");
    }
    const yrs = days / 365;
    if (yrs < 10) return yrs.toFixed(1).replace(/\.0$/, "") + " yrs";
    return Math.round(yrs).toLocaleString("en-US") + " yrs";
  }

  function formatRange(range) {
    return formatDuration(range[0]) + " – " + formatDuration(range[2]);
  }

  function scalePercent(days, scaleMode, linearMaxDays) {
    const clamped = Math.max(MIN_DAYS_LOG, Math.min(days, scaleMode === "log" ? MAX_DAYS_LOG : linearMaxDays));
    if (scaleMode === "linear") {
      return Math.max(0.8, (clamped / linearMaxDays) * 100);
    }
    const logVal = Math.log10(clamped);
    const logMax = Math.log10(MAX_DAYS_LOG);
    return Math.max(2, (logVal / logMax) * 100);
  }

  function scrubToDays(sliderVal) {
    if (sliderVal <= 0) return 0;
    const ratio = sliderVal / 100;
    return Math.pow(10, ratio * Math.log10(MAX_DAYS_LOG));
  }

  // Smooth S-shaped decay curve so mass drops realistically around midDays
  function remainingMassPct(material, envKey, elapsedDays) {
    if (elapsedDays <= 0) return 100;
    const [minD, midD, maxD] = material.times[envKey];
    if (elapsedDays >= maxD) return 0;
    const logT = Math.log10(Math.max(0.5, elapsedDays));
    const logMid = Math.log10(midD);
    const span = Math.max(0.22, (Math.log10(maxD) - Math.log10(minD)) * 0.42);
    const z = (logT - logMid) / span;
    const frac = 1 / (1 + Math.exp(z * 2.4));
    // Clamp gently to show 100% very early and 0% after maxD
    return Math.max(0, Math.min(100, frac * 100));
  }

  function stageCaption(material, remainingPct, elapsedDays) {
    if (elapsedDays <= 0) return "Intact specimen entering test medium.";
    if (remainingPct >= 92) {
      return material.category === "plastic"
        ? "Surface unchanged; polymer chain resists microbial enzymes."
        : "Initial moisture absorption; microbes begin colonizing edges.";
    }
    if (remainingPct >= 60) {
      return material.category === "plastic"
        ? "Early surface abrasion and crazing from light or friction."
        : "Visible softening and tearing as structural fibers loosen.";
    }
    if (remainingPct >= 20) {
      return material.category === "plastic"
        ? "Cracking into brittle fragments and persistent micro-shards."
        : "Active breakdown into dark organic humus fragments.";
    }
    if (remainingPct > 2) {
      return material.category === "plastic"
        ? "Mostly dispersed microplastics remaining in medium."
        : "Nearly mineralized into carbon dioxide, water, and compost.";
    }
    return material.category === "plastic"
      ? "Macro piece gone, though trace micro-polymers linger."
      : "Fully returned to soil nutrients with zero synthetic residue.";
  }

  function triggerBarAnimation(container) {
    if (!container) return;
    container.classList.remove("is-animated", "is-pulsing");
    void container.offsetWidth; // Force clean reflow for replay
    requestAnimationFrame(() => {
      container.classList.add("is-animated", "is-pulsing");
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Toggle (All Pages)
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const btn = document.querySelector("[data-menu-toggle]");
    const panel = document.getElementById("mobile-nav");
    if (!btn || !panel) return;

    btn.addEventListener("click", () => {
      const open = panel.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    });
  }

  /* ------------------------------------------------------------------------
     4. INDEX PAGE — Interactive Animated Decomposition Timeline
     ------------------------------------------------------------------------ */
  function initIndexTimeline() {
    const instrument = document.querySelector("[data-timeline-instrument]");
    if (!instrument) return;

    const rulerEl = instrument.querySelector("[data-ruler-track]");
    const rowsEl = instrument.querySelector("[data-timeline-rows]");
    const noteEl = instrument.querySelector("[data-timeline-note]");
    const envBtns = instrument.querySelectorAll("[data-env]");
    const scaleBtns = instrument.querySelectorAll("[data-scale]");
    const replayBtn = instrument.querySelector("[data-replay-timeline]");

    let activeEnv = "compost";
    let activeScale = "log";
    let selectedId = "bagasse";

    const featured = MATERIALS.filter((m) => m.featured);

    function renderRuler(linearMaxDays) {
      const ticks =
        activeScale === "log"
          ? [
              { label: "1 d", days: 1, cls: "ruler-tick--start" },
              { label: "1 mo", days: 30, cls: "" },
              { label: "1 yr", days: 365, cls: "" },
              { label: "10 yr", days: 3650, cls: "" },
              { label: "100 yr", days: 36500, cls: "" },
              { label: "1,000 yr", days: 365000, cls: "ruler-tick--end" }
            ]
          : [
              { label: "0", days: 0, cls: "ruler-tick--start" },
              { label: formatDuration(linearMaxDays * 0.25), days: linearMaxDays * 0.25, cls: "" },
              { label: formatDuration(linearMaxDays * 0.5), days: linearMaxDays * 0.5, cls: "" },
              { label: formatDuration(linearMaxDays * 0.75), days: linearMaxDays * 0.75, cls: "" },
              { label: formatDuration(linearMaxDays), days: linearMaxDays, cls: "ruler-tick--end" }
            ];

      rulerEl.innerHTML = ticks
        .map((t) => {
          const left =
            activeScale === "log"
              ? t.days <= 1
                ? 0
                : (Math.log10(t.days) / Math.log10(MAX_DAYS_LOG)) * 100
              : (t.days / linearMaxDays) * 100;
          return `<span class="ruler-tick ${t.cls}" style="left:${left.toFixed(2)}%">${escapeHtml(t.label)}</span>`;
        })
        .join("");
    }

    function updateNote(material) {
      const range = material.times[activeEnv];
      noteEl.innerHTML = `
        <span><strong>${escapeHtml(material.name)}</strong> &mdash; ${escapeHtml(material.bond)}. ${escapeHtml(material.endOfLife)}
        <a class="inline-link" href="compare.html?a=${encodeURIComponent(material.id)}&amp;b=pet-bottle&amp;env=${encodeURIComponent(activeEnv)}">Compare in lab &rarr;</a></span>
        <span class="tabular">${escapeHtml(ENV_META[activeEnv].label)}: ${escapeHtml(formatRange(range))}</span>
      `;
    }

    function renderRows() {
      const sorted = [...featured].sort((a, b) => a.times[activeEnv][1] - b.times[activeEnv][1]);
      const linearMaxDays = Math.max(...sorted.map((m) => m.times[activeEnv][2]), 365);

      renderRuler(linearMaxDays);

      rowsEl.innerHTML = sorted
        .map((m, i) => {
          const [minD, midD, maxD] = m.times[activeEnv];
          const w = scalePercent(midD, activeScale, linearMaxDays);
          const minX = activeScale === "log" ? scalePercent(minD, "log", linearMaxDays) : (minD / linearMaxDays) * 100;
          const maxX = activeScale === "log" ? scalePercent(maxD, "log", linearMaxDays) : (maxD / linearMaxDays) * 100;
          const cat = CATEGORY_META[m.category];
          const delay = i * 65;

          return `
            <div class="timeline-row" tabindex="0" role="button" data-row-id="${escapeHtml(m.id)}" aria-label="${escapeHtml(m.name)}: approximately ${escapeHtml(formatDuration(midD))} in ${escapeHtml(ENV_META[activeEnv].label)}">
              <div class="row-specimen">
                <span class="row-name">${escapeHtml(m.name)}</span>
                <span class="row-sub">${escapeHtml(cat.short)} &middot; ${escapeHtml(m.code)}</span>
              </div>
              <div class="bar-stage">
                <div class="bar-fill ${cat.barClass}" style="--bar-width:${w.toFixed(2)}%; --bar-delay:${delay}ms;"></div>
                <span class="bar-range-marker" style="left:${minX.toFixed(2)}%; width:${Math.max(0.8, maxX - minX).toFixed(2)}%;" aria-hidden="true"></span>
              </div>
              <div class="row-value">
                ${escapeHtml(formatDuration(midD))}
                <span class="row-range">${escapeHtml(formatRange(m.times[activeEnv]))}</span>
              </div>
            </div>
          `;
        })
        .join("");

      rowsEl.querySelectorAll("[data-row-id]").forEach((row) => {
        const selectRow = () => {
          selectedId = row.getAttribute("data-row-id");
          updateNote(byId(selectedId));
        };
        row.addEventListener("mouseenter", selectRow);
        row.addEventListener("focus", selectRow);
        row.addEventListener("click", selectRow);
        row.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectRow();
          }
        });
      });

      updateNote(byId(selectedId));
      triggerBarAnimation(instrument);
    }

    envBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeEnv = btn.getAttribute("data-env");
        envBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        renderRows();
      });
    });

    scaleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeScale = btn.getAttribute("data-scale");
        scaleBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        renderRows();
      });
    });

    replayBtn.addEventListener("click", () => {
      triggerBarAnimation(instrument);
    });

    renderRows();
  }

  /* ------------------------------------------------------------------------
     5. COMPARE PAGE — Side-by-Side Scientific Comparator
     ------------------------------------------------------------------------ */
  function initComparePage() {
    const selectA = document.querySelector("[data-select-a]");
    const selectB = document.querySelector("[data-select-b]");
    const envSelect = document.querySelector("[data-compare-env]");
    if (!selectA || !selectB || !envSelect) return;

    const swapBtn = document.querySelector("[data-swap-pair]");
    const presetBtns = document.querySelectorAll("[data-preset]");
    const playBtn = document.querySelector("[data-timelapse-play]");
    const resetBtn = document.querySelector("[data-timelapse-reset]");
    const scrubber = document.querySelector("[data-timelapse-scrubber]");
    const elapsedLabel = document.querySelector("[data-elapsed-label]");
    const raceWrap = document.querySelector("[data-compare-bars-wrap]");
    const raceBody = document.querySelector("[data-compare-bars]");
    const replayRaceBtn = document.querySelector("[data-replay-compare-bars]");
    const chartSvg = document.querySelector("[data-decay-chart]");
    const chartProbe = document.querySelector("[data-chart-probe]");
    const matrixBody = document.querySelector("[data-spec-matrix]");

    // Populate dropdowns
    const optionsMarkup = MATERIALS.map(
      (m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(CATEGORY_META[m.category].short)})</option>`
    ).join("");
    selectA.innerHTML = optionsMarkup;
    selectB.innerHTML = optionsMarkup;

    // Read query params if launched from Materials/Index
    const params = new URLSearchParams(window.location.search);
    const paramA = params.get("a");
    const paramB = params.get("b");
    const paramEnv = params.get("env");

    selectA.value = MATERIALS.some((m) => m.id === paramA) ? paramA : "bagasse";
    selectB.value = MATERIALS.some((m) => m.id === paramB) ? paramB : "polystyrene";
    if (ENV_META[paramEnv]) envSelect.value = paramEnv;

    let rafId = null;
    let isPlaying = false;
    let playStartTs = 0;
    let startVal = 0;

    function stopPlayback() {
      isPlaying = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      playBtn.textContent = "Play time-lapse";
    }

    function drawJarSvg(svgEl, material, massPct) {
      const cat = CATEGORY_META[material.category];
      const lostFrac = 1 - massPct / 100;
      const specWidth = Math.max(12, 48 * Math.sqrt(massPct / 100));
      const specHeight = Math.max(8, 30 * Math.sqrt(massPct / 100));
      const specX = 56 - specWidth / 2;
      const specY = 76 - specHeight / 2 + lostFrac * 10;

      // Tiny specks: humus crumbs for bio, floating micro-shards for plastic
      const specksCount = material.category === "plastic" ? Math.round(lostFrac * 18) : Math.round(lostFrac * 12);
      const speckColor = material.category === "plastic" ? "#244a75" : "#493728";
      let specks = "";
      for (let i = 0; i < specksCount; i++) {
        const sx = 24 + ((i * 23) % 64);
        const sy =
          material.category === "plastic"
            ? 44 + ((i * 17) % 64)
            : 86 + ((i * 13) % 24);
        const r = material.category === "plastic" ? 2.1 : 2.6;
        specks += `<rect x="${sx}" y="${sy}" width="${r * 1.6}" height="${r}" rx="0.5" fill="${speckColor}" opacity="0.72" />`;
      }

      svgEl.innerHTML = `
        <rect x="28" y="10" width="56" height="12" rx="2" fill="#d7dfd9" stroke="#7c8c82" stroke-width="1.5" />
        <rect x="16" y="22" width="80" height="98" rx="8" fill="#f7faf7" stroke="#7c8c82" stroke-width="1.8" />
        <rect x="19" y="84" width="74" height="33" rx="5" fill="#d9e0d7" />
        ${specks}
        ${
          massPct > 1.5
            ? `<rect x="${specX.toFixed(1)}" y="${specY.toFixed(1)}" width="${specWidth.toFixed(1)}" height="${specHeight.toFixed(1)}" rx="3" fill="${cat.fill}" stroke="${cat.stroke}" stroke-width="2" />`
            : `<text x="56" y="72" text-anchor="middle" font-size="9" font-weight="700" fill="${cat.stroke}">${material.category === "plastic" ? "micro-shards" : "humus"}</text>`
        }
        <line x1="25" y1="30" x2="25" y2="78" stroke="#ffffff" stroke-width="3" opacity="0.8" stroke-linecap="round" />
      `;
    }

    function updateChambers(elapsedDays) {
      const a = byId(selectA.value);
      const b = byId(selectB.value);
      const env = envSelect.value;

      elapsedLabel.textContent = elapsedDays <= 0.1 ? "Day 0" : formatDuration(elapsedDays);

      const pairs = [
        { key: "a", mat: a },
        { key: "b", mat: b }
      ];

      pairs.forEach(({ key, mat }) => {
        const cat = CATEGORY_META[mat.category];
        const mass = remainingMassPct(mat, env, elapsedDays);

        const tagEl = document.querySelector(`[data-chamber-tag-${key}]`);
        tagEl.className = `class-tag ${cat.tagClass}`;
        tagEl.textContent = cat.label;

        document.querySelector(`[data-chamber-name-${key}]`).textContent = mat.name;
        document.querySelector(`[data-chamber-code-${key}]`).textContent = mat.code;
        document.querySelector(`[data-mass-${key}]`).textContent = Math.round(mass) + "%";

        const fillEl = document.querySelector(`[data-mass-bar-${key}]`);
        fillEl.style.background = cat.stroke;
        fillEl.style.transform = `scaleX(${(mass / 100).toFixed(3)})`;

        document.querySelector(`[data-stage-${key}]`).textContent = stageCaption(mat, mass, elapsedDays);
        drawJarSvg(document.querySelector(`[data-jar-${key}]`), mat, mass);
      });
    }

    function renderRaceBars(a, b, env) {
      const midA = a.times[env][1];
      const midB = b.times[env][1];
      const catA = CATEGORY_META[a.category];
      const catB = CATEGORY_META[b.category];

      const wLogA = scalePercent(midA, "log", MAX_DAYS_LOG);
      const wLogB = scalePercent(midB, "log", MAX_DAYS_LOG);

      const linMax = Math.max(midA, midB, 1);
      const wLinA = Math.max(1.2, (midA / linMax) * 100);
      const wLinB = Math.max(1.2, (midB / linMax) * 100);

      document.querySelector("[data-compare-race-caption]").textContent =
        `Environment: ${ENV_META[env].label} · Log (1 d–1,000 yr) vs. Linear (0–${formatDuration(linMax)})`;

      raceBody.innerHTML = `
        <div class="stack-md">
          <div>
            <div class="meta-line" style="margin-bottom:8px;"><strong>Logarithmic scale</strong> <span class="meta-sep">&middot;</span> <span>Reveals orders of magnitude clearly</span></div>
            <div class="timeline-rows">
              <div class="timeline-row">
                <div class="row-specimen"><span class="row-name">${escapeHtml(a.name)}</span><span class="row-sub">Specimen A</span></div>
                <div class="bar-stage"><div class="bar-fill ${catA.barClass}" style="--bar-width:${wLogA.toFixed(2)}%; --bar-delay:0ms;"></div></div>
                <div class="row-value">${escapeHtml(formatDuration(midA))}<span class="row-range">${escapeHtml(formatRange(a.times[env]))}</span></div>
              </div>
              <div class="timeline-row">
                <div class="row-specimen"><span class="row-name">${escapeHtml(b.name)}</span><span class="row-sub">Specimen B</span></div>
                <div class="bar-stage"><div class="bar-fill ${catB.barClass}" style="--bar-width:${wLogB.toFixed(2)}%; --bar-delay:120ms;"></div></div>
                <div class="row-value">${escapeHtml(formatDuration(midB))}<span class="row-range">${escapeHtml(formatRange(b.times[env]))}</span></div>
              </div>
            </div>
          </div>

          <div style="padding-top:14px; border-top:1px solid var(--border);">
            <div class="meta-line" style="margin-bottom:8px;"><strong>Linear proportion</strong> <span class="meta-sep">&middot;</span> <span>0 to ${escapeHtml(formatDuration(linMax))}</span></div>
            <div class="timeline-rows">
              <div class="timeline-row">
                <div class="row-specimen"><span class="row-name">${escapeHtml(a.name)}</span><span class="row-sub">Specimen A</span></div>
                <div class="bar-stage"><div class="bar-fill ${catA.barClass}" style="--bar-width:${wLinA.toFixed(2)}%; --bar-delay:180ms;"></div></div>
                <div class="row-value">${escapeHtml(((midA / linMax) * 100).toFixed(1))}%</div>
              </div>
              <div class="timeline-row">
                <div class="row-specimen"><span class="row-name">${escapeHtml(b.name)}</span><span class="row-sub">Specimen B</span></div>
                <div class="bar-stage"><div class="bar-fill ${catB.barClass}" style="--bar-width:${wLinB.toFixed(2)}%; --bar-delay:280ms;"></div></div>
                <div class="row-value">${escapeHtml(((midB / linMax) * 100).toFixed(1))}%</div>
              </div>
            </div>
          </div>
        </div>
      `;

      triggerBarAnimation(raceWrap);
    }

    function renderDecayChart(a, b, env) {
      const catA = CATEGORY_META[a.category];
      const catB = CATEGORY_META[b.category];

      const legA = document.querySelector("[data-curve-legend-a]");
      const legB = document.querySelector("[data-curve-legend-b]");
      legA.className = `class-tag ${catA.tagClass}`;
      legA.textContent = `${a.name} (solid)`;
      legB.className = `class-tag ${catB.tagClass}`;
      legB.textContent = `${b.name} (dashed)`;

      const W = 820;
      const H = 260;
      const padL = 48;
      const padR = 24;
      const padT = 20;
      const padB = 36;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const xForDays = (d) => padL + (Math.log10(Math.max(1, d)) / Math.log10(MAX_DAYS_LOG)) * plotW;
      const yForPct = (p) => padT + ((100 - p) / 100) * plotH;

      const buildPath = (mat) => {
        const pts = [];
        for (let i = 0; i <= 100; i++) {
          const d = Math.pow(10, (i / 100) * Math.log10(MAX_DAYS_LOG));
          const p = remainingMassPct(mat, env, d);
          pts.push(`${i === 0 ? "M" : "L"}${xForDays(d).toFixed(1)},${yForPct(p).toFixed(1)}`);
        }
        return pts.join(" ");
      };

      const yTicks = [0, 25, 50, 75, 100]
        .map((v) => {
          const y = yForPct(v);
          return `
            <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8e3" stroke-width="1" />
            <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#566860">${v}%</text>
          `;
        })
        .join("");

      const xTickData = [
        { lbl: "1 d", d: 1 },
        { lbl: "1 mo", d: 30 },
        { lbl: "1 yr", d: 365 },
        { lbl: "10 yr", d: 3650 },
        { lbl: "100 yr", d: 36500 },
        { lbl: "1,000 yr", d: 365000 }
      ];
      const xTicks = xTickData
        .map((t) => {
          const x = xForDays(t.d);
          return `
            <line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="#eef2ee" stroke-width="1" />
            <text x="${x}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#566860">${t.lbl}</text>
          `;
        })
        .join("");

      chartSvg.innerHTML = `
        ${yTicks}
        ${xTicks}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#94a398" stroke-width="1.2" />
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#94a398" stroke-width="1.2" />
        <path d="${buildPath(a)}" fill="none" stroke="${catA.stroke}" stroke-width="3" stroke-linejoin="round" />
        <path d="${buildPath(b)}" fill="none" stroke="${catB.stroke}" stroke-width="3" stroke-dasharray="7 5" stroke-linejoin="round" />
        <line id="probe-line" x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#17231e" stroke-width="1" stroke-dasharray="3 3" opacity="0" />
        <circle id="probe-dot-a" cx="${padL}" cy="${padT}" r="5" fill="${catA.stroke}" stroke="#fff" stroke-width="1.5" opacity="0" />
        <circle id="probe-dot-b" cx="${padL}" cy="${padT}" r="5" fill="${catB.stroke}" stroke="#fff" stroke-width="1.5" opacity="0" />
      `;

      const pLine = chartSvg.querySelector("#probe-line");
      const dotA = chartSvg.querySelector("#probe-dot-a");
      const dotB = chartSvg.querySelector("#probe-dot-b");

      chartSvg.onpointermove = (evt) => {
        const rect = chartSvg.getBoundingClientRect();
        const relX = ((evt.clientX - rect.left) / rect.width) * W;
        const clampedX = Math.max(padL, Math.min(W - padR, relX));
        const frac = (clampedX - padL) / plotW;
        const days = Math.pow(10, frac * Math.log10(MAX_DAYS_LOG));
        const mA = remainingMassPct(a, env, days);
        const mB = remainingMassPct(b, env, days);

        pLine.setAttribute("x1", clampedX);
        pLine.setAttribute("x2", clampedX);
        pLine.setAttribute("opacity", "0.65");
        dotA.setAttribute("cx", clampedX);
        dotA.setAttribute("cy", yForPct(mA));
        dotA.setAttribute("opacity", "1");
        dotB.setAttribute("cx", clampedX);
        dotB.setAttribute("cy", yForPct(mB));
        dotB.setAttribute("opacity", "1");

        chartProbe.textContent = `${formatDuration(days)}: ${a.name} ${Math.round(mA)}% · ${b.name} ${Math.round(mB)}%`;
      };

      chartSvg.onpointerleave = () => {
        pLine.setAttribute("opacity", "0");
        dotA.setAttribute("opacity", "0");
        dotB.setAttribute("opacity", "0");
      };
    }

    function renderAll() {
      const a = byId(selectA.value);
      const b = byId(selectB.value);
      const env = envSelect.value;

      const midA = a.times[env][1];
      const midB = b.times[env][1];
      const ratio = midA === midB ? 1 : Math.max(midA, midB) / Math.min(midA, midB);
      const slower = midA > midB ? a : b;
      const faster = midA > midB ? b : a;

      document.querySelector("[data-delta-ratio]").textContent =
        ratio < 1.15 ? "Similar pace" : `${ratio >= 100 ? Math.round(ratio).toLocaleString("en-US") : ratio.toFixed(1)}× longer`;
      document.querySelector("[data-delta-ratio-sub]").textContent =
        midA === midB ? "Identical estimated midpoints" : `${slower.name} persists longer than ${faster.name}`;

      document.querySelector("[data-delta-micro]").textContent =
        a.microRank === b.microRank
          ? "Same tier"
          : a.microRank > b.microRank
            ? `${a.name} higher`
            : `${b.name} higher`;
      document.querySelector("[data-delta-micro-sub]").textContent =
        a.microRank === b.microRank ? a.microplasticRisk : `${CATEGORY_META[a.category].short} vs. ${CATEGORY_META[b.category].short}`;

      const diffDays = Math.abs(midB - midA);
      document.querySelector("[data-delta-years]").textContent = diffDays < 1 ? "0 days" : formatDuration(diffDays);
      document.querySelector("[data-delta-env-sub]").textContent = `In ${ENV_META[env].label.toLowerCase()}`;

      document.querySelector("[data-th-a]").textContent = a.name;
      document.querySelector("[data-th-b]").textContent = b.name;

      const rows = [
        ["Category", CATEGORY_META[a.category].label, CATEGORY_META[b.category].label],
        ["Raw feedstock", a.feedstock, b.feedstock],
        ["Primary bond structure", a.bond, b.bond],
        ["Breakdown mechanism", a.mechanism, b.mechanism],
        ["Home compost range", formatRange(a.times.compost), formatRange(b.times.compost)],
        ["Garden soil range", formatRange(a.times.soil), formatRange(b.times.soil)],
        ["Marine water range", formatRange(a.times.marine), formatRange(b.times.marine)],
        ["Anaerobic landfill range", formatRange(a.times.landfill), formatRange(b.times.landfill)],
        ["Microplastic risk", a.microplasticRisk, b.microplasticRisk],
        ["Recommended disposal", a.endOfLife, b.endOfLife]
      ];

      matrixBody.innerHTML = rows
        .map(
          ([prop, va, vb]) => `
            <tr>
              <th scope="row" style="font-weight:600; color:var(--ink-muted);">${escapeHtml(prop)}</th>
              <td>${escapeHtml(va)}</td>
              <td>${escapeHtml(vb)}</td>
            </tr>
          `
        )
        .join("");

      renderRaceBars(a, b, env);
      renderDecayChart(a, b, env);
      updateChambers(scrubToDays(parseFloat(scrubber.value)));
    }

    selectA.addEventListener("change", renderAll);
    selectB.addEventListener("change", renderAll);
    envSelect.addEventListener("change", renderAll);

    swapBtn.addEventListener("click", () => {
      const tmp = selectA.value;
      selectA.value = selectB.value;
      selectB.value = tmp;
      renderAll();
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const [pa, pb] = btn.getAttribute("data-preset").split(",");
        selectA.value = pa;
        selectB.value = pb;
        stopPlayback();
        scrubber.value = "0";
        renderAll();
      });
    });

    scrubber.addEventListener("input", () => {
      if (isPlaying) stopPlayback();
      updateChambers(scrubToDays(parseFloat(scrubber.value)));
    });

    playBtn.addEventListener("click", () => {
      if (isPlaying) {
        stopPlayback();
        return;
      }
      if (parseFloat(scrubber.value) >= 99) scrubber.value = "0";
      isPlaying = true;
      playStartTs = performance.now();
      startVal = parseFloat(scrubber.value);
      playBtn.textContent = "Pause time-lapse";

      const durationMs = 7500 * ((100 - startVal) / 100);
      const tick = (now) => {
        if (!isPlaying) return;
        const pct = Math.min(1, (now - playStartTs) / Math.max(400, durationMs));
        const val = startVal + (100 - startVal) * pct;
        scrubber.value = val.toFixed(1);
        updateChambers(scrubToDays(val));
        if (pct < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          stopPlayback();
        }
      };
      rafId = requestAnimationFrame(tick);
    });

    resetBtn.addEventListener("click", () => {
      stopPlayback();
      scrubber.value = "0";
      updateChambers(0);
    });

    replayRaceBtn.addEventListener("click", () => {
      triggerBarAnimation(raceWrap);
    });

    renderAll();
  }

  /* ------------------------------------------------------------------------
     6. MATERIALS PAGE — Filterable 12-Specimen Archive & Detail Drawer
     ------------------------------------------------------------------------ */
  function initMaterialsPage() {
    const output = document.querySelector("[data-materials-output]");
    if (!output) return;

    const catBtns = document.querySelectorAll("[data-category]");
    const viewBtns = document.querySelectorAll("[data-view]");
    const searchInput = document.querySelector("[data-material-search]");
    const envSelect = document.querySelector("[data-material-env]");
    const sortSelect = document.querySelector("[data-material-sort]");
    const countEl = document.querySelector("[data-result-count]");

    const drawer = document.querySelector("[data-specimen-drawer]");
    const backdrop = document.querySelector("[data-drawer-backdrop]");
    const closeBtns = document.querySelectorAll("[data-drawer-close]");
    const drawerBody = document.querySelector("[data-drawer-body]");
    const drawerCompareLink = document.querySelector("[data-drawer-compare-link]");

    let activeCategory = "all";
    let activeView = "cards";
    let lastFocused = null;

    function openDrawer(materialId) {
      const m = byId(materialId);
      const cat = CATEGORY_META[m.category];
      lastFocused = document.activeElement;

      drawer.querySelector("#drawer-title").textContent = m.name;
      drawer.querySelector("[data-drawer-code]").textContent = `${m.code} · ${cat.label}`;
      const clsEl = drawer.querySelector("[data-drawer-class]");
      clsEl.className = `class-tag ${cat.tagClass}`;
      clsEl.textContent = cat.label;

      const envRows = Object.keys(ENV_META)
        .map((envKey, idx) => {
          const [minD, midD, maxD] = m.times[envKey];
          const w = scalePercent(midD, "log", MAX_DAYS_LOG);
          return `
            <div class="drawer-env-row">
              <div class="drawer-env-top">
                <span>${escapeHtml(ENV_META[envKey].label)}</span>
                <strong>${escapeHtml(formatDuration(midD))} <span style="font-weight:400; color:var(--ink-subtle);">(${escapeHtml(formatDuration(minD))}–${escapeHtml(formatDuration(maxD))})</span></strong>
              </div>
              <div class="bar-stage" style="height:14px;">
                <div class="bar-fill ${cat.barClass}" style="--bar-width:${w.toFixed(2)}%; --bar-delay:${idx * 70}ms;"></div>
              </div>
            </div>
          `;
        })
        .join("");

      const partnerId = m.category === "plastic" ? "bagasse" : "pet-bottle";
      drawerCompareLink.href = `compare.html?a=${encodeURIComponent(m.id)}&b=${encodeURIComponent(partnerId)}&env=${encodeURIComponent(envSelect.value)}`;
      drawerCompareLink.textContent =
        m.category === "plastic" ? "Compare vs. Bagasse Plate" : "Compare vs. PET Bottle";

      drawerBody.innerHTML = `
        <p class="body-copy">${escapeHtml(m.shortDesc)}</p>
        <div class="drawer-envs">${envRows}</div>
        <dl class="drawer-dl">
          <div><dt>Raw feedstock</dt><dd>${escapeHtml(m.feedstock)}</dd></div>
          <div><dt>Backbone chemistry</dt><dd>${escapeHtml(m.bond)}</dd></div>
          <div><dt>Mechanism</dt><dd>${escapeHtml(m.mechanism)}</dd></div>
          <div><dt>Microplastic risk</dt><dd>${escapeHtml(m.microplasticRisk)}</dd></div>
        </dl>
        <div class="drawer-note">
          <strong>Disposal &amp; composting note:</strong> ${escapeHtml(m.endOfLife)} ${escapeHtml(m.industrialNote)}
        </div>
        <div class="drawer-note">
          <strong>Common misconception:</strong> ${escapeHtml(m.misconception)}
        </div>
      `;

      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      triggerBarAnimation(drawerBody);
      drawer.querySelector(".drawer-close").focus();
    }

    function closeDrawer() {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }

    closeBtns.forEach((b) => b.addEventListener("click", closeDrawer));
    backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) closeDrawer();
    });

    function renderCatalogue() {
      const env = envSelect.value;
      const sort = sortSelect.value;
      const q = searchInput.value.trim().toLowerCase();

      const filtered = MATERIALS.filter((m) => {
        if (activeCategory !== "all" && m.category !== activeCategory) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.shortDesc.toLowerCase().includes(q) ||
          m.bond.toLowerCase().includes(q) ||
          m.code.toLowerCase().includes(q)
        );
      });

      filtered.sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        if (sort === "slowest") return b.times[env][1] - a.times[env][1];
        return a.times[env][1] - b.times[env][1];
      });

      countEl.textContent = `Showing ${filtered.length} of ${MATERIALS.length} specimens · ${ENV_META[env].label}`;

      if (!filtered.length) {
        output.innerHTML = `<div class="empty-state">No specimens match &ldquo;${escapeHtml(searchInput.value.trim())}&rdquo;. Try another keyword or switch category to All.</div>`;
        return;
      }

      if (activeView === "cards") {
        output.innerHTML = `
          <div class="specimen-cards-grid">
            ${filtered
              .map((m, idx) => {
                const cat = CATEGORY_META[m.category];
                const midD = m.times[env][1];
                const w = scalePercent(midD, "log", MAX_DAYS_LOG);
                return `
                  <button class="specimen-card" type="button" data-open-specimen="${escapeHtml(m.id)}">
                    <div class="specimen-card-top">
                      <span class="class-tag ${cat.tagClass}">${escapeHtml(cat.short)}</span>
                      <span class="specimen-code">${escapeHtml(m.code)}</span>
                    </div>
                    <h3>${escapeHtml(m.name)}</h3>
                    <p class="specimen-card-desc">${escapeHtml(m.shortDesc)}</p>
                    <div class="specimen-card-metric">
                      <div class="specimen-metric-row">
                        <span style="color:var(--ink-subtle);">${escapeHtml(ENV_META[env].short)} estimate</span>
                        <strong>${escapeHtml(formatDuration(midD))}</strong>
                      </div>
                      <div class="bar-stage" style="height:10px;">
                        <div class="bar-fill ${cat.barClass}" style="--bar-width:${w.toFixed(2)}%; --bar-delay:${Math.min(idx * 35, 320)}ms;"></div>
                      </div>
                    </div>
                  </button>
                `;
              })
              .join("")}
          </div>
        `;
      } else {
        output.innerHTML = `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Material</th>
                  <th>Class</th>
                  <th class="num">${escapeHtml(ENV_META[env].label)}</th>
                  <th>Log bar</th>
                  <th>Microplastic risk</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${filtered
                  .map((m, idx) => {
                    const cat = CATEGORY_META[m.category];
                    const midD = m.times[env][1];
                    const w = scalePercent(midD, "log", MAX_DAYS_LOG);
                    return `
                      <tr>
                        <td class="tabular" style="color:var(--ink-subtle);">${escapeHtml(m.code)}</td>
                        <td style="font-weight:600;">${escapeHtml(m.name)}</td>
                        <td><span class="class-tag ${cat.tagClass}">${escapeHtml(cat.short)}</span></td>
                        <td class="num"><strong>${escapeHtml(formatDuration(midD))}</strong></td>
                        <td>
                          <div class="table-mini-bar">
                            <div class="table-mini-fill ${cat.barClass}" style="--bar-width:${w.toFixed(2)}%; --bar-delay:${Math.min(idx * 35, 300)}ms;"></div>
                          </div>
                        </td>
                        <td>${escapeHtml(m.microplasticRisk.split("(")[0].trim())}</td>
                        <td><button class="btn btn-ghost" type="button" data-open-specimen="${escapeHtml(m.id)}">Inspect</button></td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        `;
      }

      output.querySelectorAll("[data-open-specimen]").forEach((el) => {
        el.addEventListener("click", () => openDrawer(el.getAttribute("data-open-specimen")));
      });

      triggerBarAnimation(output);
    }

    catBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-category");
        catBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        renderCatalogue();
      });
    });

    viewBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeView = btn.getAttribute("data-view");
        viewBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        renderCatalogue();
      });
    });

    searchInput.addEventListener("input", renderCatalogue);
    envSelect.addEventListener("change", renderCatalogue);
    sortSelect.addEventListener("change", renderCatalogue);

    renderCatalogue();
  }

  /* ------------------------------------------------------------------------
     7. ABOUT PAGE — Swap Estimator, Classroom Checklist & FAQ Accordion
     ------------------------------------------------------------------------ */
  function initAboutPage() {
    // Swap Estimator
    const estWrap = document.querySelector("[data-swap-estimator]");
    if (estWrap) {
      const bags = document.getElementById("est-bags");
      const bottles = document.getElementById("est-bottles");
      const foam = document.getElementById("est-foam");

      const updateEst = () => {
        const bCount = parseInt(bags.value, 10);
        const pCount = parseInt(bottles.value, 10);
        const fCount = parseInt(foam.value, 10);

        document.querySelector("[data-est-bags-val]").textContent = String(bCount);
        document.querySelector("[data-est-bottles-val]").textContent = String(pCount);
        document.querySelector("[data-est-foam-val]").textContent = String(fCount);

        const annualItems = (bCount + pCount + fCount) * 52;
        const annualKg = ((bCount * 6 + pCount * 18 + fCount * 20) * 52) / 1000;
        const weightedYears =
          annualItems === 0
            ? 0
            : (bCount * 20 + pCount * 450 + fCount * 700) / (bCount + pCount + fCount);

        document.querySelector("[data-est-total-items]").textContent =
          `${annualItems.toLocaleString("en-US")} items`;
        document.querySelector("[data-est-total-kg]").textContent = `${annualKg.toFixed(1)} kg / year`;
        document.querySelector("[data-est-plastic-yrs]").textContent =
          weightedYears === 0 ? "0 yrs" : `~${Math.round(weightedYears).toLocaleString("en-US")} yrs`;

        const pct = weightedYears === 0 ? 0 : Math.min(100, (Math.log10(weightedYears * 365) / Math.log10(MAX_DAYS_LOG)) * 100);
        document.querySelector("[data-est-bar-plastic]").style.setProperty("--bar-width", `${pct.toFixed(1)}%`);
      };

      bags.addEventListener("input", updateEst);
      bottles.addEventListener("input", updateEst);
      foam.addEventListener("input", updateEst);
      updateEst();
    }

    // Classroom Soil-Jar Checklist (localStorage persisted)
    const checklist = document.querySelector("[data-protocol-list]");
    if (checklist) {
      const STORAGE_KEY = "bvp_lab_protocol_v1";
      let saved = {};
      try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      } catch (_e) {
        saved = {};
      }

      const saveState = () => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        } catch (_e) {
          /* ignore storage errors in restricted iframes */
        }
      };

      checklist.querySelectorAll("input[type='checkbox']").forEach((box) => {
        const id = box.getAttribute("data-check-id");
        const row = box.closest(".protocol-item");
        if (saved[id]) {
          box.checked = true;
          row.classList.add("is-done");
        }
        box.addEventListener("change", () => {
          saved[id] = box.checked;
          row.classList.toggle("is-done", box.checked);
          saveState();
        });
      });

      const resetBtn = document.querySelector("[data-reset-checklist]");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          saved = {};
          saveState();
          checklist.querySelectorAll("input[type='checkbox']").forEach((box) => {
            box.checked = false;
            box.closest(".protocol-item").classList.remove("is-done");
          });
        });
      }
    }

    // FAQ Accordion
    const faqList = document.querySelector("[data-faq-list]");
    if (faqList) {
      faqList.querySelectorAll(".faq-trigger").forEach((trigger) => {
        trigger.addEventListener("click", () => {
          const expanded = trigger.getAttribute("aria-expanded") === "true";
          const panel = trigger.nextElementSibling;
          const icon = trigger.querySelector(".faq-icon");
          trigger.setAttribute("aria-expanded", String(!expanded));
          panel.hidden = expanded;
          icon.textContent = expanded ? "+" : "−";
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    const page = document.body.getAttribute("data-page");
    if (page === "index") initIndexTimeline();
    if (page === "compare") initComparePage();
    if (page === "materials") initMaterialsPage();
    if (page === "about") initAboutPage();
  });
})();
