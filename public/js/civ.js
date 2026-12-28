(() => {
  // src/shared/scoring.ts
  function playerTotalVp(p, cityCount) {
    return p.ast_level + p.adv_points + (cityCount ?? 0) + (p.late_iron_age_bonus ? 5 : 0);
  }
  function makeScoreEntry(p, cityVp) {
    return {
      total: playerTotalVp(p, cityVp),
      ast_level: p.ast_level,
      adv_6vp: p.adv_6vp,
      adv_3vp: p.adv_3vp,
      rank_order: p.rank_order,
      civ_number: p.civ_number
    };
  }
  function compareScores(a, b, final = true) {
    if (b.total !== a.total)
      return b.total - a.total;
    if (final) {
      if (b.ast_level !== a.ast_level)
        return b.ast_level - a.ast_level;
      if (b.adv_6vp !== a.adv_6vp)
        return b.adv_6vp - a.adv_6vp;
      if (b.adv_3vp !== a.adv_3vp)
        return b.adv_3vp - a.adv_3vp;
    }
    return (a.rank_order || a.civ_number) - (b.rank_order || b.civ_number);
  }
  function sameScoreGroup(a, b, final = true) {
    if (a.total !== b.total)
      return false;
    if (!final)
      return true;
    return a.ast_level === b.ast_level && a.adv_6vp === b.adv_6vp && a.adv_3vp === b.adv_3vp;
  }
  function sortCensusOrder(players) {
    return [...players].sort((a, b) => {
      if (a.military !== b.military)
        return a.military - b.military;
      const pa = a.census?.population ?? -Infinity;
      const pb = b.census?.population ?? -Infinity;
      if (pa !== pb)
        return pb - pa;
      return a.civ_number - b.civ_number;
    });
  }
  function ordinal(n) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return s[(v - 20) % 10] ?? s[v] ?? "th";
  }

  // src/civs.ts
  var setup = (civNumbers, regionOverrides = {}, note) => ({ civNumbers, regionOverrides, ...note ? { note } : {} });
  var FE = { mongol: 1.5, majapahit: 3.5, heian: 5.5, daiViet: 7.5, ming: 9.5, srivijaya: 11.5, tang: 13.5, khmer: 15.5, song: 17.5, sulawesi: 19.5, tibet: 21.5 };
  var ZHANGZHUNG = 20;
  var NORTH_SCENARIOS = {
    3: setup([FE.mongol, FE.heian, FE.ming]),
    4: setup([FE.mongol, FE.heian, FE.ming, FE.song]),
    5: setup([FE.mongol, FE.heian, FE.ming, FE.song, FE.tang])
  };
  var SOUTH_SCENARIOS = {
    3: setup([FE.daiViet, FE.khmer, FE.srivijaya]),
    4: setup([FE.daiViet, FE.khmer, FE.srivijaya, FE.majapahit]),
    5: setup([FE.daiViet, FE.khmer, FE.srivijaya, FE.majapahit, FE.sulawesi])
  };
  var FAR_EAST_6 = [FE.ming, FE.song, FE.tang, FE.daiViet, FE.khmer, FE.srivijaya];
  var FAR_EAST_8 = [...FAR_EAST_6, FE.mongol, FE.majapahit];
  var FAR_EAST_SCENARIOS = {
    6: setup(FAR_EAST_6),
    7: setup([FE.mongol, FE.heian, FE.ming, FE.song, FE.tang, FE.daiViet, FE.khmer]),
    8: setup(FAR_EAST_8),
    9: setup([...FAR_EAST_8, FE.heian]),
    10: setup([...FAR_EAST_8, FE.heian, FE.sulawesi]),
    11: setup([...FAR_EAST_8, FE.heian, FE.sulawesi, FE.tibet])
  };
  var SILK_12 = [ZHANGZHUNG, 10, 4, 18, 16, 8, FE.tang, FE.song, FE.tibet, FE.daiViet, FE.khmer, FE.srivijaya];
  var SILK_ADDED = [FE.ming, 12, FE.majapahit, 6, FE.mongol, 2, FE.heian, 14];
  var SILK_22 = [
    15,
    9,
    1,
    3,
    17,
    6,
    18,
    ZHANGZHUNG,
    10,
    4,
    16,
    8,
    12,
    2,
    FE.tang,
    FE.song,
    FE.ming,
    FE.tibet,
    FE.daiViet,
    FE.khmer,
    FE.srivijaya,
    FE.majapahit
  ];
  var SILK_24 = [...SILK_22, 11, 7];
  var SILK_28 = [...SILK_24, FE.mongol, 14, 5, FE.heian];
  var SILK_ROAD_SCENARIOS = {
    ...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [12 + i, setup([...SILK_12, ...SILK_ADDED.slice(0, i)])])),
    21: setup(SILK_22.filter((n) => n !== FE.majapahit), { 6: "west", 18: "west" }, "Babylon + Parthia → West"),
    22: setup(SILK_22, { 6: "west", 18: "west" }, "Babylon + Parthia → West"),
    23: setup([...SILK_22, 14], { 6: "west", 14: "west" }, "Babylon + Nubia → West"),
    24: setup(SILK_24, { 6: "west" }, "Babylon → West"),
    25: setup([...SILK_24, FE.mongol], { 6: "west" }, "Babylon → West"),
    26: setup([...SILK_24, FE.mongol, 14], { 6: "west" }, "Babylon → West"),
    27: setup([...SILK_24, FE.mongol, 14, 5], { 6: "west" }, "Babylon → West"),
    28: setup(SILK_28, { 6: "west" }, "Babylon → West"),
    29: setup([...SILK_28, 13]),
    30: setup([...SILK_28, 13, FE.sulawesi], { 6: "west", [FE.tibet]: "east" }, "Babylon → West, Tibet → East")
  };
  var LATE_BRONZE_BASIC = new Set([1, 2, 3.5, 19.5]);
  var LATE_BRONZE_EXPERT = new Set([1, 2, 10, 13, 1.5, 3.5, 5.5, 19.5]);
  var LATE_START = new Set([5, 7, 13, 18, 1.5]);
  var NORMAL_IN_SMALL_GAME = new Set([10, 18]);
  function getCivAstProfile(civNumber, expert, playerCount) {
    if ((playerCount === 3 || playerCount === 4) && NORMAL_IN_SMALL_GAME.has(civNumber))
      return { stoneEnd: 20, ebaEnd: 35 };
    if (expert) {
      if (LATE_BRONZE_EXPERT.has(civNumber))
        return { stoneEnd: 25, ebaEnd: 35 };
      return { stoneEnd: 20, ebaEnd: 35 };
    } else {
      if (LATE_BRONZE_BASIC.has(civNumber))
        return { stoneEnd: 25, ebaEnd: 40 };
      if (LATE_START.has(civNumber))
        return { stoneEnd: 20, ebaEnd: 40 };
      return { stoneEnd: 20, ebaEnd: 35 };
    }
  }

  // src/shared/ast-pure.ts
  var AST_LEVELS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80];
  function maxAstLevel(expert) {
    return expert ? 80 : 75;
  }
  function boardLevels(expert) {
    return AST_LEVELS.filter((l) => l <= maxAstLevel(expert));
  }
  var AGE_TABLE = [
    {
      name: "Start",
      shortName: "",
      levels: [0],
      cls: "age-start",
      req: { expert: null, basic: null }
    },
    {
      name: "Stone Age",
      shortName: "S.A.",
      levels: [5, 10, 15, 20],
      cls: "age-stone",
      req: { expert: null, basic: null }
    },
    {
      name: "Early Bronze Age",
      shortName: "E.B.",
      levels: [25, 30, 35],
      cls: "age-ebronze",
      req: {
        expert: { cities: 3 },
        basic: { cities: 2 }
      }
    },
    {
      name: "Middle Bronze Age",
      shortName: "M.B.",
      levels: [40, 45, 50],
      cls: "age-mbronze",
      req: {
        expert: { cities: 3, advVpTotal: 5 },
        basic: { cities: 3, advCount: 3, advTier: "any" }
      }
    },
    {
      name: "Late Bronze Age",
      shortName: "L.B.",
      levels: [55, 60, 65],
      cls: "age-lbronze",
      req: {
        expert: { cities: 4, advCount: 12, advTier: "any" },
        basic: { cities: 3, advCount: 3, advTier: "medium" }
      }
    },
    {
      name: "Early Iron Age",
      shortName: "E.I.",
      levels: [70],
      cls: "age-eiron",
      req: {
        expert: { cities: 5, advCount: 10, advTier: "cheap", totalVp: 38 },
        basic: { cities: 4, advCount: 2, advTier: "expensive" }
      }
    },
    {
      name: "Late Iron Age",
      shortName: "L.I.",
      levels: [75, 80],
      cls: "age-liron",
      req: {
        expert: { cities: 6, advCount: 17, advTier: "cheap", totalVp: 56 },
        basic: { cities: 5, advCount: 3, advTier: "expensive" }
      },
      farEast: { expert: { cities: 6, advCount: 15, advTier: "cheap", totalVp: 56 } }
    }
  ];
  function ageRequirement(band, expert, region) {
    if (expert && region === "fareast" && band.farEast)
      return band.farEast.expert;
    return band.req[expert ? "expert" : "basic"];
  }
  function ageOfLevel(level) {
    return AGE_TABLE.find((b) => b.levels.includes(level)) ?? AGE_TABLE[AGE_TABLE.length - 1];
  }
  function requirementFor(level, expert, region) {
    const next = level + 5;
    if (next > maxAstLevel(expert))
      return { cities: 0, impossible: true };
    return ageRequirement(ageOfLevel(next), expert, region);
  }
  var TIER_LABEL = {
    any: (n) => `${n} Advances`,
    medium: (n) => `${n} Adv ≥100`,
    expensive: (n) => `${n} Adv ≥200`,
    cheap: (n) => `${n} Adv <100`
  };
  function requirementParts(req) {
    if (!req || req.impossible)
      return [];
    const parts = [];
    if (req.cities > 0)
      parts.push({ type: "cities", n: req.cities, label: `${req.cities} Cities` });
    if (req.advVpTotal !== undefined)
      parts.push({ type: "vp", n: req.advVpTotal, label: `${req.advVpTotal} VP in Advances` });
    if (req.advCount !== undefined) {
      const tier = req.advTier ?? "any";
      parts.push({ type: "adv", n: req.advCount, tier, label: TIER_LABEL[tier](req.advCount) });
    }
    if (req.totalVp !== undefined)
      parts.push({ type: "vp", n: req.totalVp, label: `${req.totalVp} VP` });
    return parts;
  }
  function describeRequirement(req) {
    if (req?.impossible)
      return "N/A";
    const parts = requirementParts(req);
    return parts.length ? parts.map((p) => p.label).join(" + ") : "No requirements";
  }
  function astNodeTitle(level, expert, region) {
    const band = ageOfLevel(level);
    return level === 0 ? band.name : `${band.name}: ${describeRequirement(ageRequirement(band, expert, region))}`;
  }
  function ageRequirements(expert, region) {
    return AGE_TABLE.filter((b) => b.cls !== "age-start").map((b) => ({ cls: b.cls, name: b.name, parts: requirementParts(ageRequirement(b, expert, region)) }));
  }
  function renderAgeRequirementsList(player, cityCount, expert) {
    const effCities = cityCount == null ? null : cityCount + (player.wonder ? 1 : 0);
    return ageRequirements(expert, player.region).map((line) => {
      const dot = `<span class="ab-legend-dot ${line.cls}"></span><strong>${line.name}:</strong>`;
      if (!line.parts.length) {
        return `<li>${dot} <span class="req-part-none">No requirements</span></li>`;
      }
      const parts = line.parts.map((part) => {
        let met;
        if (part.type === "cities")
          met = effCities == null ? null : effCities >= part.n;
        else if (part.type === "adv")
          met = advancesOfTier(player, part.tier) >= part.n;
        else
          met = player.adv_points >= part.n;
        const state = met == null ? "unknown" : met ? "ok" : "fail";
        return `<span class="req-part req-part-${state}">${part.label}</span>`;
      }).join('<span class="req-sep"> + </span>');
      return `<li>${dot} ${parts}</li>`;
    }).join("");
  }
  function civBandClass(civNumber, level, expert, playerCount) {
    if (level === 0)
      return "age-start";
    const { stoneEnd, ebaEnd } = getCivAstProfile(civNumber, expert, playerCount);
    if (level <= stoneEnd)
      return "age-stone";
    if (level <= ebaEnd)
      return "age-ebronze";
    if (level <= 50)
      return "age-mbronze";
    if (level <= 65)
      return "age-lbronze";
    if (level === 70)
      return "age-eiron";
    return "age-liron";
  }
  function civAgeOfLevel(civNumber, level, expert, playerCount) {
    const cls = civBandClass(civNumber, level, expert, playerCount);
    return AGE_TABLE.find((b) => b.cls === cls);
  }
  function advancesOfTier(player, tier) {
    switch (tier) {
      case "expensive":
        return player.adv_6vp;
      case "medium":
        return player.adv_3vp + player.adv_6vp;
      case "cheap":
        return player.adv_1vp;
      default:
        return player.adv_1vp + player.adv_3vp + player.adv_6vp;
    }
  }
  function civRequirementFor(civNumber, level, expert, playerCount, region) {
    const { stoneEnd, ebaEnd } = getCivAstProfile(civNumber, expert, playerCount);
    if (stoneEnd > 20 && level < stoneEnd)
      return null;
    if (!expert && (level === 35 || level === 40) && level < ebaEnd)
      return { cities: 2 };
    return requirementFor(level, expert, region);
  }
  function getAdvanceRequirement(player, expert) {
    return civRequirementFor(player.civ_number, player.ast_level, expert, player.player_count, player.region);
  }

  // src/shared/html.ts
  function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  // src/shared/far-east-advances.ts
  var FAR_EAST_ADVANCES = [
    { id: "astrology", name: "Astrology", cost: 50, vp: 1, groups: ["religion"], credits: { civics: 5, religion: 10 }, special: { "performing-arts": 10 } },
    { id: "performing-arts", name: "Performing Arts", cost: 160, vp: 3, groups: ["arts"], credits: { arts: 10, crafts: 5 }, special: { "religious-conversion": 20 } },
    { id: "religious-conversion", name: "Religious Conversion", cost: 240, vp: 6, groups: ["religion"], credits: { science: 5, religion: 20 }, special: {} },
    { id: "hydraulic-engineering", name: "Hydraulic Engineering", cost: 50, vp: 1, groups: ["science"], credits: { science: 10, arts: 5 }, special: { "pound-lock": 10 } },
    { id: "pound-lock", name: "Pound Lock", cost: 120, vp: 3, groups: ["science"], credits: { science: 10, civics: 5 }, special: { "silk-routes": 20 } },
    { id: "silk-routes", name: "Silk Routes", cost: 260, vp: 6, groups: ["crafts"], credits: { crafts: 20, religion: 5 }, special: {} },
    { id: "syllabic-script", name: "Syllabic Script", cost: 50, vp: 1, groups: ["arts"], credits: { arts: 10, crafts: 5, religion: 5 }, special: { "movable-type-printing": 10 } },
    { id: "movable-type-printing", name: "Movable Type Printing", cost: 160, vp: 3, groups: ["science"], credits: { science: 10, religion: 5 }, special: { standardization: 20 }, choiceCredits: 10, choiceKind: "one-colour" },
    { id: "standardization", name: "Standardization", cost: 250, vp: 6, groups: ["crafts"], credits: { science: 5, crafts: 20 }, special: {} },
    { id: "urban-planning", name: "Urban Planning", cost: 50, vp: 1, groups: ["civics"], credits: { science: 5, crafts: 5, civics: 10 }, special: { "temple-construction": 10 } },
    { id: "temple-construction", name: "Temple Construction", cost: 130, vp: 3, groups: ["arts"], credits: { arts: 10, religion: 5 }, special: { "the-pinnacle-temple": 20 } },
    { id: "the-pinnacle-temple", name: "The Pinnacle Temple", cost: 280, vp: 6, groups: ["religion"], credits: { crafts: 5, religion: 20 }, special: {} },
    { id: "water-conservation", name: "Water Conservation", cost: 50, vp: 1, groups: ["crafts"], credits: { arts: 5, crafts: 10, civics: 5 }, special: { pharmacology: 10 } },
    { id: "pharmacology", name: "Pharmacology", cost: 150, vp: 3, groups: ["science"], credits: { science: 10, crafts: 5 }, special: { "sanitation-system": 20 } },
    { id: "sanitation-system", name: "Sanitation System", cost: 230, vp: 6, groups: ["science"], credits: { science: 20, civics: 5 }, special: {} },
    { id: "nomadic-lifestyle", name: "Nomadic Lifestyle", cost: 60, vp: 1, groups: ["religion"], credits: { science: 5, arts: 5, religion: 10 }, special: { horsemanship: 10 } },
    { id: "horsemanship", name: "Horsemanship", cost: 150, vp: 3, groups: ["crafts"], credits: { crafts: 10, religion: 5 }, special: { "postal-system": 20 } },
    { id: "postal-system", name: "Postal System", cost: 220, vp: 6, groups: ["civics"], credits: { civics: 20, religion: 5 }, special: {} },
    { id: "rigging-and-knotting", name: "Rigging and Knotting", cost: 60, vp: 1, groups: ["crafts"], credits: { science: 5, crafts: 10 }, special: { metallurgy: 10 } },
    { id: "metallurgy", name: "Metallurgy", cost: 160, vp: 3, groups: ["crafts"], credits: { crafts: 10, civics: 5 }, special: { "treasure-voyages": 20 } },
    { id: "treasure-voyages", name: "Treasure Voyages", cost: 260, vp: 6, groups: ["civics"], credits: { crafts: 5, civics: 20 }, special: {} },
    { id: "administrative-system", name: "Administrative System", cost: 70, vp: 1, groups: ["civics"], credits: { civics: 10, religion: 5 }, special: { "paper-money": 10 } },
    { id: "paper-money", name: "Paper Money", cost: 140, vp: 3, groups: ["crafts"], credits: { arts: 5, crafts: 10 }, special: { "advanced-tax-system": 20 }, choiceCredits: 10, choiceKind: "one-colour" },
    { id: "advanced-tax-system", name: "Advanced Tax System", cost: 240, vp: 6, groups: ["civics"], credits: { arts: 5, civics: 20 }, special: {} },
    { id: "primal-philosophy", name: "Primal Philosophy", cost: 70, vp: 1, groups: ["science"], credits: { science: 10, civics: 5, religion: 5 }, special: { alchemy: 10 } },
    { id: "alchemy", name: "Alchemy", cost: 150, vp: 3, groups: ["religion"], credits: { arts: 5, religion: 10 }, special: { gunpowder: 20 } },
    { id: "gunpowder", name: "Gunpowder", cost: 270, vp: 6, groups: ["science"], credits: { science: 20, crafts: 5 }, special: {} },
    { id: "theater", name: "Theater", cost: 70, vp: 1, groups: ["arts"], credits: { science: 5, arts: 10 }, special: { "peaceful-integration": 10 } },
    { id: "peaceful-integration", name: "Peaceful Integration", cost: 170, vp: 3, groups: ["religion"], credits: { civics: 5, religion: 10 }, special: { "esoteric-doctrine": 20 } },
    { id: "esoteric-doctrine", name: "Esoteric Doctrine", cost: 230, vp: 6, groups: ["arts"], credits: { arts: 20, religion: 5 }, special: {}, choiceCredits: 10, choiceKind: "swap-each-round" },
    { id: "magnetic-compass", name: "Magnetic Compass", cost: 80, vp: 1, groups: ["science"], credits: { science: 10, crafts: 5 }, special: { "maritime-dominance": 10 } },
    { id: "maritime-dominance", name: "Maritime Dominance", cost: 130, vp: 3, groups: ["civics"], credits: { science: 5, civics: 10 }, special: { "political-influence": 20 } },
    { id: "political-influence", name: "Political Influence", cost: 240, vp: 6, groups: ["arts"], credits: { arts: 20, civics: 5 }, special: {} },
    { id: "shamanism", name: "Shamanism", cost: 80, vp: 1, groups: ["religion"], credits: { crafts: 5, religion: 10 }, special: { "spiritual-guidance": 10 } },
    { id: "spiritual-guidance", name: "Spiritual Guidance", cost: 140, vp: 3, groups: ["religion"], credits: { science: 5, religion: 10 }, special: { "the-four-arts": 20 } },
    { id: "the-four-arts", name: "The Four Arts", cost: 260, vp: 6, groups: ["arts"], credits: { science: 5, arts: 20 }, special: {}, choiceCredits: 10, choiceKind: "give-up" },
    { id: "literature", name: "Literature", cost: 90, vp: 1, groups: ["arts"], credits: { arts: 10, civics: 5 }, special: { "court-culture": 10 }, choiceCredits: 5, choiceKind: "one-colour" },
    { id: "court-culture", name: "Court Culture", cost: 150, vp: 3, groups: ["arts"], credits: { science: 5, arts: 10 }, special: { "school-of-principle": 20 } },
    { id: "school-of-principle", name: "School of Principle", cost: 220, vp: 6, groups: ["religion"], credits: { civics: 5, religion: 20 }, special: {} },
    { id: "martial-arts", name: "Martial Arts", cost: 90, vp: 1, groups: ["civics"], credits: { arts: 5, civics: 10 }, special: { "military-strategy": 10 } },
    { id: "military-strategy", name: "Military Strategy", cost: 170, vp: 3, groups: ["civics"], credits: { arts: 5, civics: 10 }, special: { "the-great-wall": 20 } },
    { id: "the-great-wall", name: "The Great Wall", cost: 240, vp: 6, groups: ["crafts"], credits: { arts: 5, crafts: 20 }, special: {} },
    { id: "paddy-field-farming", name: "Paddy Field Farming", cost: 90, vp: 1, groups: ["crafts"], credits: { crafts: 10, religion: 5 }, special: { feudalism: 10 } },
    { id: "feudalism", name: "Feudalism", cost: 150, vp: 3, groups: ["civics"], credits: { crafts: 5, civics: 10 }, special: { "mechanical-clock": 20 } },
    { id: "mechanical-clock", name: "Mechanical Clock", cost: 260, vp: 6, groups: ["science"], credits: { science: 20, arts: 5 }, special: {}, choiceCredits: 10, choiceKind: "each-round" }
  ];
  var FAR_EAST_SPECIAL_ABILITY_IDS = [
    "advanced-tax-system",
    "alchemy",
    "esoteric-doctrine",
    "maritime-dominance",
    "mechanical-clock",
    "peaceful-integration",
    "performing-arts",
    "political-influence",
    "primal-philosophy",
    "religious-conversion",
    "standardization",
    "the-great-wall",
    "treasure-voyages"
  ];

  // src/shared/advances.ts
  var ADVANCE_GROUPS = ["science", "arts", "crafts", "civics", "religion"];
  var ADVANCES = [
    { id: "mysticism", name: "Mysticism", cost: 50, vp: 1, groups: ["arts", "religion"], credits: { arts: 5, religion: 5 }, special: { monument: 10 } },
    { id: "monument", name: "Monument", cost: 180, vp: 3, groups: ["crafts", "religion"], credits: { crafts: 10, religion: 10 }, special: { "wonder-of-the-world": 20 }, choiceCredits: 20 },
    { id: "wonder-of-the-world", name: "Wonder of the World", cost: 290, vp: 6, groups: ["arts", "crafts"], credits: { arts: 20, crafts: 20 }, special: {} },
    { id: "sculpture", name: "Sculpture", cost: 50, vp: 1, groups: ["arts"], credits: { arts: 10, civics: 5 }, special: { architecture: 10 } },
    { id: "architecture", name: "Architecture", cost: 140, vp: 3, groups: ["arts"], credits: { science: 5, arts: 10 }, special: { mining: 20 } },
    { id: "mining", name: "Mining", cost: 230, vp: 6, groups: ["crafts"], credits: { science: 5, crafts: 20 }, special: {} },
    { id: "cloth-making", name: "Cloth Making", cost: 50, vp: 1, groups: ["crafts"], credits: { arts: 5, crafts: 10 }, special: { "naval-warfare": 10 } },
    { id: "naval-warfare", name: "Naval Warfare", cost: 160, vp: 3, groups: ["civics"], credits: { crafts: 5, civics: 10 }, special: { diaspora: 20 } },
    { id: "diaspora", name: "Diaspora", cost: 270, vp: 6, groups: ["religion"], credits: { arts: 5, religion: 20 }, special: {} },
    { id: "urbanism", name: "Urbanism", cost: 50, vp: 1, groups: ["civics"], credits: { science: 5, civics: 10 }, special: { diplomacy: 10 } },
    { id: "diplomacy", name: "Diplomacy", cost: 160, vp: 3, groups: ["arts"], credits: { arts: 10, civics: 5 }, special: { "provincial-empire": 20 } },
    { id: "provincial-empire", name: "Provincial Empire", cost: 260, vp: 6, groups: ["civics"], credits: { civics: 20, religion: 5 }, special: {} },
    { id: "monarchy", name: "Monarchy", cost: 60, vp: 1, groups: ["civics"], credits: { civics: 10, religion: 5 }, special: { law: 10 } },
    { id: "law", name: "Law", cost: 150, vp: 3, groups: ["civics"], credits: { civics: 10, religion: 5 }, special: { "cultural-ascendancy": 20 } },
    { id: "cultural-ascendancy", name: "Cultural Ascendancy", cost: 280, vp: 6, groups: ["arts"], credits: { arts: 20, religion: 5 }, special: {} },
    { id: "written-record", name: "Written Record", cost: 60, vp: 1, groups: ["civics", "science"], credits: { science: 5, civics: 5 }, special: { cartography: 10 }, choiceCredits: 10 },
    { id: "cartography", name: "Cartography", cost: 160, vp: 3, groups: ["science"], credits: { science: 10, arts: 5 }, special: { library: 20 } },
    { id: "library", name: "Library", cost: 220, vp: 6, groups: ["science"], credits: { science: 20, arts: 5 }, special: {} },
    { id: "pottery", name: "Pottery", cost: 60, vp: 1, groups: ["crafts"], credits: { arts: 5, crafts: 10 }, special: { agriculture: 10 } },
    { id: "agriculture", name: "Agriculture", cost: 120, vp: 3, groups: ["crafts"], credits: { science: 5, crafts: 10 }, special: { democracy: 20 } },
    { id: "democracy", name: "Democracy", cost: 220, vp: 6, groups: ["civics"], credits: { arts: 5, civics: 20 }, special: {} },
    { id: "masonry", name: "Masonry", cost: 60, vp: 1, groups: ["crafts"], credits: { science: 5, crafts: 10 }, special: { engineering: 10 } },
    { id: "engineering", name: "Engineering", cost: 160, vp: 3, groups: ["crafts", "science"], credits: { science: 10, crafts: 10 }, special: { roadbuilding: 20 } },
    { id: "roadbuilding", name: "Roadbuilding", cost: 220, vp: 6, groups: ["crafts"], credits: { science: 5, crafts: 20 }, special: {} },
    { id: "mythology", name: "Mythology", cost: 60, vp: 1, groups: ["religion"], credits: { arts: 5, religion: 10 }, special: { literacy: 10 } },
    { id: "literacy", name: "Literacy", cost: 110, vp: 3, groups: ["arts", "civics"], credits: { science: 5, arts: 10, crafts: 5, civics: 10, religion: 5 }, special: { mathematics: 20 } },
    { id: "mathematics", name: "Mathematics", cost: 250, vp: 6, groups: ["arts", "science"], credits: { science: 20, arts: 20, crafts: 10, civics: 10, religion: 10 }, special: {} },
    { id: "empiricism", name: "Empiricism", cost: 60, vp: 1, groups: ["science"], credits: { science: 10, arts: 5, crafts: 5, civics: 5, religion: 5 }, special: { medicine: 10 } },
    { id: "medicine", name: "Medicine", cost: 140, vp: 3, groups: ["science"], credits: { science: 10, crafts: 5 }, special: { anatomy: 20 } },
    { id: "anatomy", name: "Anatomy", cost: 270, vp: 6, groups: ["science"], credits: { science: 20, crafts: 5 }, special: {} },
    { id: "deism", name: "Deism", cost: 70, vp: 1, groups: ["religion"], credits: { crafts: 5, religion: 10 }, special: { fundamentalism: 10 } },
    { id: "fundamentalism", name: "Fundamentalism", cost: 150, vp: 3, groups: ["religion"], credits: { arts: 5, religion: 10 }, special: { monotheism: 20 } },
    { id: "monotheism", name: "Monotheism", cost: 240, vp: 6, groups: ["religion"], credits: { civics: 5, religion: 20 }, special: {} },
    { id: "theocracy", name: "Theocracy", cost: 80, vp: 1, groups: ["civics", "religion"], credits: { civics: 5, religion: 5 }, special: { "universal-doctrine": 10 } },
    { id: "universal-doctrine", name: "Universal Doctrine", cost: 160, vp: 3, groups: ["religion"], credits: { civics: 5, religion: 10 }, special: { theology: 20 } },
    { id: "theology", name: "Theology", cost: 250, vp: 6, groups: ["religion"], credits: { science: 5, religion: 20 }, special: {} },
    { id: "drama-and-poetry", name: "Drama and Poetry", cost: 80, vp: 1, groups: ["arts"], credits: { arts: 10, religion: 5 }, special: { rhetoric: 10 } },
    { id: "rhetoric", name: "Rhetoric", cost: 130, vp: 3, groups: ["arts"], credits: { arts: 10, civics: 5 }, special: { politics: 20 } },
    { id: "politics", name: "Politics", cost: 230, vp: 6, groups: ["arts"], credits: { arts: 20, religion: 5 }, special: {} },
    { id: "music", name: "Music", cost: 80, vp: 1, groups: ["arts"], credits: { arts: 10, religion: 5 }, special: { enlightenment: 10 } },
    { id: "enlightenment", name: "Enlightenment", cost: 160, vp: 3, groups: ["religion"], credits: { crafts: 5, religion: 10 }, special: { philosophy: 20 } },
    { id: "philosophy", name: "Philosophy", cost: 220, vp: 6, groups: ["religion", "science"], credits: { science: 20, religion: 20 }, special: {} },
    { id: "astronavigation", name: "Astronavigation", cost: 80, vp: 1, groups: ["science"], credits: { science: 10, religion: 5 }, special: { calendar: 10 } },
    { id: "calendar", name: "Calendar", cost: 180, vp: 3, groups: ["science"], credits: { science: 10, civics: 5 }, special: { "public-works": 20 } },
    { id: "public-works", name: "Public Works", cost: 230, vp: 6, groups: ["civics"], credits: { crafts: 5, civics: 20 }, special: {} },
    { id: "coinage", name: "Coinage", cost: 90, vp: 1, groups: ["science"], credits: { science: 10, civics: 5 }, special: { "trade-routes": 10 } },
    { id: "trade-routes", name: "Trade Routes", cost: 180, vp: 3, groups: ["crafts"], credits: { crafts: 10, religion: 5 }, special: { "trade-empire": 20 } },
    { id: "trade-empire", name: "Trade Empire", cost: 260, vp: 6, groups: ["crafts"], credits: { crafts: 20, civics: 5 }, special: {} },
    { id: "metalworking", name: "Metalworking", cost: 90, vp: 1, groups: ["crafts"], credits: { crafts: 10, civics: 5 }, special: { military: 10 } },
    { id: "military", name: "Military", cost: 170, vp: 3, groups: ["civics"], credits: { crafts: 5, civics: 10 }, special: { "advanced-military": 20 } },
    { id: "advanced-military", name: "Advanced Military", cost: 240, vp: 6, groups: ["civics"], credits: { science: 5, civics: 20 }, special: {} }
  ];
  var ADVANCE_BY_ID = new Map([...ADVANCES, ...FAR_EAST_ADVANCES].map((a) => [a.id, a]));
  function advancesFor(region) {
    return region === "fareast" ? FAR_EAST_ADVANCES : ADVANCES;
  }
  var SPECIAL_ABILITY_IDS = [
    "diaspora",
    "fundamentalism",
    "monotheism",
    "politics",
    "provincial-empire",
    "trade-routes",
    "universal-doctrine"
  ];
  var hasSpecialAbility = (id) => SPECIAL_ABILITY_IDS.includes(id) || FAR_EAST_SPECIAL_ABILITY_IDS.includes(id);
  function cardsInEffect(held, game) {
    return held.filter((h) => !game.active || h.round < game.current_round).map((h) => h.id);
  }
  var added = (choice = {}) => Object.values(choice).reduce((sum, n) => sum + Math.max(0, n), 0);
  var isPerRoundChoice = (card) => card.choiceKind === "each-round" || card.choiceKind === "swap-each-round";
  function perRoundCreditsLeft(card, held, round) {
    return Math.max(0, card.choiceCredits * (round - held.round) - added(held.choice));
  }
  function creditChoiceOpen(held, round, confirmed = 0) {
    const card = ADVANCE_BY_ID.get(held.id);
    if (card && isPerRoundChoice(card))
      return perRoundCreditsLeft(card, held, round) > 0;
    return !held.choice || held.round === round && confirmed < round;
  }
  function advanceLocked(held, round, confirmed = 0) {
    return held.round < round || held.round <= confirmed;
  }
  function nothingToGiveUp(card, round, held, start = 0) {
    if (card.choiceKind !== "give-up")
      return false;
    const had = colourCredits(held, round, start);
    return ADVANCE_GROUPS.every((g) => had[g] < card.choiceCredits);
  }
  function pickColour(card, saved, draft, g) {
    const amount = card.choiceCredits;
    const plus = (c, group, n) => ({ ...c, [group]: (c[group] ?? 0) + n });
    switch (card.choiceKind) {
      case "give-up":
        return { choice: Object.fromEntries(ADVANCE_GROUPS.map((x) => [x, x === g ? -amount : amount])), done: true };
      case "each-round":
        return { choice: plus(saved ?? {}, g, amount), done: true };
      case "swap-each-round":
        return draft ? { choice: plus(draft, g, amount), done: true } : { choice: plus(saved ?? {}, g, -amount), done: false };
      default:
        return { choice: { [g]: amount }, done: true };
    }
  }
  function advanceTotals(ids, catalogue = ADVANCE_BY_ID) {
    const t = { adv_1vp: 0, adv_3vp: 0, adv_6vp: 0, adv_points: 0 };
    for (const id of new Set(ids)) {
      const card = catalogue.get(id);
      if (!card)
        continue;
      if (card.vp === 1)
        t.adv_1vp++;
      else if (card.vp === 3)
        t.adv_3vp++;
      else
        t.adv_6vp++;
      t.adv_points += card.vp;
    }
    return t;
  }
  var cheapCardCount = (region) => advancesFor(region).filter((c) => c.vp === 1).length;
  function startingCredits(playerCount) {
    return { 3: 10, 4: 5, 5: 10, 6: 5, 12: 5 }[playerCount] ?? 0;
  }
  function colourCredits(held, round = Infinity, start = 0, catalogue = ADVANCE_BY_ID) {
    const total = { science: start, arts: start, crafts: start, civics: start, religion: start };
    for (const h of held) {
      const card = catalogue.get(h.id);
      if (!card || !(h.round < round || h.free && h.round === round))
        continue;
      for (const g of ADVANCE_GROUPS)
        total[g] += (card.credits[g] ?? 0) + (h.choice?.[g] ?? 0);
    }
    for (const g of ADVANCE_GROUPS)
      total[g] = Math.max(0, total[g]);
    return total;
  }
  function advanceCost(cardId, held, round, start = 0, catalogue = ADVANCE_BY_ID) {
    const card = catalogue.get(cardId);
    if (!card)
      throw new Error(`Unknown advance: ${cardId}`);
    const others = held.filter((h) => h.id !== cardId);
    const groupCredit = colourCredits(others, round, start, catalogue);
    let special = 0;
    for (const h of others) {
      if (h.round < round)
        special += catalogue.get(h.id)?.special[cardId] ?? 0;
    }
    const bestGroup = Math.max(0, ...card.groups.map((g) => groupCredit[g]));
    return Math.max(0, card.cost - bestGroup - special);
  }
  var LIBRARY_ID = "library";
  var ANATOMY_ID = "anatomy";
  var LIBRARY_DISCOUNT = 40;
  var ANATOMY_FREE_BELOW = 100;
  function purchaseCost(held, round, start = 0, catalogue = ADVANCE_BY_ID) {
    const fresh = held.filter((h) => h.round === round && catalogue.has(h.id)).map((h) => h.id);
    const taken = new Set(held.filter((h) => h.free).map((h) => h.id));
    const prices = new Map(fresh.map((id) => [id, taken.has(id) ? 0 : advanceCost(id, held, round, start, catalogue)]));
    const anatomyPicks = fresh.includes(ANATOMY_ID) ? fresh.filter((id) => id !== ANATOMY_ID && catalogue.get(id).groups.includes("science") && catalogue.get(id).cost < ANATOMY_FREE_BELOW) : [];
    let best = { saving: 0, free: undefined, library: undefined };
    for (const free of [undefined, ...anatomyPicks]) {
      let saving = free ? prices.get(free) : 0;
      let library;
      if (fresh.includes(LIBRARY_ID)) {
        for (const id of fresh) {
          if (id === LIBRARY_ID || id === free)
            continue;
          if (!library || prices.get(id) > prices.get(library))
            library = id;
        }
        if (library)
          saving += Math.min(LIBRARY_DISCOUNT, prices.get(library));
      }
      if (saving > best.saving)
        best = { saving, free, library };
    }
    if (best.free)
      prices.set(best.free, 0);
    if (best.library)
      prices.set(best.library, Math.max(0, prices.get(best.library) - LIBRARY_DISCOUNT));
    return { total: [...prices.values()].reduce((a, b) => a + b, 0), prices };
  }
  var PRIMAL_PHILOSOPHY_ID = "primal-philosophy";
  function freeCardOffer(playerId, players, advances, round) {
    const before = (id) => (advances[id] ?? []).filter((h) => h.round < round);
    const me = players.find((p) => p.id === playerId);
    if (!me || !before(playerId).some((h) => h.id === PRIMAL_PHILOSOPHY_ID))
      return null;
    const mine = before(playerId).length;
    const rivals = players.filter((p) => p.id !== playerId && p.region === me.region).map((p) => ({ name: p.civ_name, count: before(p.id).length })).filter((r) => r.count <= mine).sort((a, b) => a.count - b.count || a.name.localeCompare(b.name));
    return { open: rivals.length === 0, mine, rivals };
  }
  var freeCardChoices = (held, round, region) => advancesFor(region).filter((c) => c.vp === 1 && !held.some((h) => h.id === c.id && h.round < round));
  function priceList(held, round, start = 0, cards = ADVANCES) {
    const now = purchaseCost(held, round, start);
    const out = new Map;
    for (const c of cards) {
      const h = held.find((x) => x.id === c.id);
      if (h)
        out.set(c.id, h.round < round ? c.cost : now.prices.get(c.id) ?? c.cost);
      else
        out.set(c.id, purchaseCost([...held, { id: c.id, round }], round, start).total - now.total);
    }
    return out;
  }

  // src/shared/advance-text.ts
  var ADVANCE_TEXT = {
    monument: [
      "Acquire 20 additional points of credit tokens in any combination of colors."
    ],
    "wonder-of-the-world": [
      "During the Trade cards acquisition phase, you may acquire 1 additional trade card for free from a stack number that is higher than your number of cities in play.",
      "Wonder of the World counts as a city during the A.S.T.-alteration phase."
    ],
    architecture: [
      "Once per turn, when constructing a city you may choose to pay up to half of the required number of tokens from treasury."
    ],
    mining: [
      "During the Trade cards acquisition phase, you may acquire additional trade cards from stack 6 and/or stack 8 for 13 treasury tokens per card.",
      "Treasury tokens are worth 2 points when purchasing Civilization Advances."
    ],
    "cloth-making": [
      "Your ships are allowed to move 5 steps."
    ],
    "naval-warfare": [
      "Your ships are allowed to carry 6 tokens.",
      "In conflicts, you may choose to remove ships from the conflict area instead of tokens. After each round of token removal a new check for token majority must be made."
    ],
    diaspora: [
      "You may choose to take up to 5 of your tokens from the board and place them anywhere on the board, providing that no population limits are exceeded."
    ],
    urbanism: [
      "Once per turn, when constructing a wilderness city you may choose to use up to 4 tokens from areas adjacent by land."
    ],
    diplomacy: [
      "Players are not allowed to move tokens into areas containing your cities, except for areas where a conflict situation already occurs. This does not count for players holding Diplomacy or Military."
    ],
    "provincial-empire": [
      "You may choose to select up to 5 players that have units adjacent by land or water to your units. These players must choose and give you a commodity card with a face value of at least 2. Players holding Provincial Empire or Public Works may not be selected."
    ],
    monarchy: [
      "You may choose to increase your tax rate by 1."
    ],
    "cultural-ascendancy": [
      "Players are not allowed to cause conflict in areas containing your units, except for areas where a conflict situation already occurs. This does not count for players holding Cultural Ascendancy or Advanced Military.",
      "Your units are protected against the effect of Politics.",
      "Your default city support rate is increased by 1."
    ],
    "written-record": [
      "Acquire 10 additional points of credit tokens in any combination of colors."
    ],
    cartography: [
      "During the Trade cards acquisition phase, you may acquire additional trade cards from stack 2 for 5 treasury tokens and/or from stack 7 for 13 treasury tokens per card."
    ],
    library: [
      "You may discount the cost of 1 other Civilization Advance that you purchase in the same turn as Library by 40 points."
    ],
    agriculture: [
      "The population limit of ‘0’, ‘1’, and ‘2’ areas on the board is increased by 1 for you as long as these areas do not contain any other player’s units or barbarian tokens."
    ],
    democracy: [
      "During the Tax collection phase you collect tax as usual but your cities do not revolt as a result of a shortage in tax collection."
    ],
    engineering: [
      "Other players or barbarians require 8 tokens to successfully attack your cities. Your cities are then replaced with 7 tokens. This does not apply when the attacking player also holds Engineering.",
      "You require 6 tokens to successfully attack other player’s cities or pirate cities. Their cities are then replaced with 5 tokens. This does not apply when the defending player also holds Engineering."
    ],
    roadbuilding: [
      "When moving over land, your tokens may move 2 areas. Tokens that are in a conflict situation after one step are not allowed to move any further.",
      "Your hand limit of trade cards is increased by 1."
    ],
    anatomy: [
      "Upon purchase, you may choose to acquire 1 science card with an undiscounted cost price of less than 100 for free."
    ],
    fundamentalism: [
      "You may choose to destroy all units in an area adjacent by land to your units. Barbarian tokens, pirate cities and units belonging to players holding Fundamentalism or Philosophy are unaffected."
    ],
    monotheism: [
      "You may choose to annex all units in an area adjacent by land to your units. Barbarian tokens, pirate cities, and units belonging to players holding Monotheism or Theology are unaffected."
    ],
    "universal-doctrine": [
      "You may choose to annex 1 pirate city or up to 5 barbarian tokens anywhere on the board."
    ],
    theology: [
      "Your units are protected against the effect of Monotheism."
    ],
    rhetoric: [
      "During the Trade cards acquisition phase, you may acquire additional trade cards from stack 3 for 9 treasury tokens per card."
    ],
    politics: [
      "You may choose one of two options:",
      "1) Gain up to 5 treasury tokens from stock.",
      "2) Annex all units in an area adjacent by land to your units. Pay treasury tokens equal to the number of unit points annexed, or the effect is canceled. Barbarian tokens, pirate cities, and units belonging to players holding Politics or Cultural Ascendancy are unaffected."
    ],
    philosophy: [
      "Your units are protected against the effect of Fundamentalism."
    ],
    astronavigation: [
      "Your ships are allowed to move through open sea areas."
    ],
    "public-works": [
      "Areas containing your cities may also contain 1 of your tokens.",
      "You are protected against the effect of Provincial Empire."
    ],
    coinage: [
      "You may choose to increase or decrease your tax rate by 1."
    ],
    "trade-routes": [
      "You may choose to discard any number of commodity cards to gain treasury tokens at twice the face value of the commodity cards discarded this way."
    ],
    "trade-empire": [
      "Once per turn, you may choose to use 1 substitute commodity card of at least the same face value when turning in an incomplete set of commodity cards."
    ],
    metalworking: [
      "In conflicts, for each round of token removal all other players not holding Metalworking must remove their token first."
    ],
    military: [
      "Your movement phase is after all other players not holding Military have moved.",
      "You are allowed to move tokens into areas containing cities belonging to players holding Diplomacy."
    ],
    "advanced-military": [
      "In conflicts, you may choose to remove tokens from areas adjacent by land. After each round of token removal a new check for token majority must be made. You may decide to wait for other token conflicts to be resolved first.",
      "You are allowed to cause conflict in areas containing units belonging to players holding Cultural Ascendancy."
    ]
  };

  // src/shared/far-east-text.ts
  var FAR_EAST_TEXT = {
    "administrative-system": [
      "You may raise your tax rate by 1, for all your cities, even if that causes a tax revolt."
    ],
    "advanced-tax-system": [
      "Take up to 10 treasury tokens from stock.",
      "Your cities don’t revolt when you can’t pay all your tax."
    ],
    alchemy: [
      "Once per turn: name a commodity, pay treasury tokens equal to its face value and look at the top card of a trade card stack you pick. If it is the card you named, show it and take it; if not, put it back unseen by the others."
    ],
    astrology: [
      "Once per turn, when trade cards are dealt: discard a commodity card to draw 1 extra trade card from a stack with the same number or lower."
    ],
    "court-culture": [
      "When trade cards are dealt, you may buy extra cards from stack 7 and/or 8 for 14 treasury tokens each. If you do, you also get 1 card from stack 1 for free (one in total)."
    ],
    "esoteric-doctrine": [
      "Swap one of your 10-point credit tokens for a 10-point token in another colour, for good.",
      "Special abilities can’t annex your cities and tokens, except Political Influence."
    ],
    feudalism: [
      "When you successfully attack a city, first place up to 2 extra tokens from stock in the area. Not against a player who also holds Feudalism."
    ],
    gunpowder: [
      "You attack a city with 5 tokens and may attack any city, whatever cards its owner holds. After a successful attack the defender removes 2 of their tokens before the token conflict.",
      "Your tokens may cross walls. Political Influence can’t be used on you."
    ],
    horsemanship: [
      "Your tokens may move 2 steps over land, unless they are in a conflict after the first.",
      "Your trade card hand limit is 1 lower."
    ],
    "hydraulic-engineering": [
      "When trade cards are dealt, you may buy up to 2 Water cards for 1 treasury token each.",
      "When you buy Advances, up to 2 Water cards count for 3 points each."
    ],
    literature: [
      "When you buy it, take an extra 5-point credit token in a colour of your choice.",
      "Extra trade cards cost you 1 treasury token less each (at least 1)."
    ],
    "magnetic-compass": [
      "Your ships may move through open sea areas, but not end their move there.",
      "Over land, 1 of your tokens that enters an area with printed limit 0 on its first step may take a second step, unless it is in a conflict."
    ],
    "maritime-dominance": [
      "Move any number of pirate ships up to 3 steps, from areas with your units or coasts with your ships to coastal areas, and add 3 barbarian tokens in each area they reach.",
      "Your ships may carry 6 tokens. Treasure Voyages can’t be used on you."
    ],
    "martial-arts": [
      "In a conflict with your tokens, other players and the barbarians remove 2 tokens instead of 1 in the first round of removal; then check the majority again. Players who hold Martial Arts are not affected."
    ],
    "mechanical-clock": [
      "Take a 10-point credit token in one colour of your choice. You may do this every turn."
    ],
    metallurgy: [
      "When trade cards are dealt, you may buy extra cards from stack 6 for 12 treasury tokens each.",
      "If you buy Advances without paying treasury tokens, you may take 5 treasury tokens from stock."
    ],
    "military-strategy": [
      "You move after all players who don’t hold Military Strategy."
    ],
    "movable-type-printing": [
      "When you buy it, take an extra 10-point credit token in one colour of your choice.",
      "When trade cards are dealt, you may buy extra cards from stack 2 for 5 treasury tokens each and from stack 3 for 9 each."
    ],
    "nomadic-lifestyle": [
      "The printed population limit is 1 higher for you in areas without other players’ units or barbarians.",
      "Against barbarians, they always remove their token first."
    ],
    "paddy-field-farming": [
      "The printed population limit is 1 higher for you in areas without other players’ units or barbarians.",
      "Each new city costs you 1 more token."
    ],
    "paper-money": [
      "When you buy it, take an extra 10-point credit token in one colour of your choice.",
      "Your trade card hand limit is 1 higher."
    ],
    "peaceful-integration": [
      "Annex up to 3 tokens from areas next to yours by land, at most 1 from each player or the barbarians. Not from players who hold Peaceful Integration or Esoteric Doctrine.",
      "Religious Conversion can’t annex your cities."
    ],
    "performing-arts": [
      "Annex up to 5 barbarian tokens from areas next to your units by land."
    ],
    pharmacology: [
      "Once per turn, during calamities: discard commodity cards to prevent secondary damage up to their total face value."
    ],
    "political-influence": [
      "Annex all units of one player in an area next to your units by land or water, or in an area with your ship. Give that player a commodity card with face value 2 or more. Not from players who hold Political Influence or Gunpowder."
    ],
    "postal-system": [
      "Your tokens that move 2 steps may take the second step even out of a conflict.",
      "Your trade card hand limit is 1 higher."
    ],
    "pound-lock": [
      "Your tokens may use river movement upstream as well as downstream."
    ],
    "primal-philosophy": [
      "If you alone have the fewest Advances, take one worth 1 VP for free. Its credits count at once."
    ],
    "religious-conversion": [
      "Annex 1 city next to your units by land; a pirate city counts too. Not from players who hold Religious Conversion, Esoteric Doctrine or Peaceful Integration."
    ],
    "rigging-and-knotting": [
      "Your ships may move 5 steps."
    ],
    "sanitation-system": [
      "During population expansion, place 1 token from stock in each of up to 3 areas with your cities. These don’t expand this turn.",
      "No tokens may stay beside your cities when surplus population is checked.",
      "The printed population limit is 1 higher for you in areas without other players’ units or barbarians."
    ],
    "school-of-principle": [
      "2 of your cities need no city support, and you collect no tax from 2 of your cities.",
      "Attackers need 2 more tokens to take your cities, unless they hold Gunpowder."
    ],
    shamanism: [
      "Once per turn, at the start of the conflict phase, pick an area: in its token conflict your first token is not removed. Then check the majority again."
    ],
    "silk-routes": [
      "Once per turn, when you buy Advances, 1 commodity card may stand in for 1 card missing from a set, if its face value is higher."
    ],
    standardization: [
      "Once per turn, pay 5 treasury tokens to build a city on a city site where you have at least 1 token. Not where there is a city, barbarians or another player’s token.",
      "Each new city costs you 1 token less."
    ],
    "temple-construction": [
      "For each city you build, 1 of the tokens may come from your treasury."
    ],
    "the-four-arts": [
      "When you buy it, hand in a 10-point credit token of one colour and take one in each of the four other colours. You must have had the token before this purchase."
    ],
    "the-great-wall": [
      "Build 1 wall on the land border of an area with your units.",
      "When you buy it, build up to 7 walls on land borders of areas with your units. Tokens can’t cross walls, except those of players who hold The Great Wall or Gunpowder. Special abilities don’t reach across a wall."
    ],
    "the-pinnacle-temple": [
      "When trade cards are dealt, you may buy 1 extra card from any stack for 5 treasury tokens.",
      "Counts as a city for the A.S.T. requirements."
    ],
    "treasure-voyages": [
      "Pick any players with units next to your units or ships. Each discards a commodity card with face value 2 or more, and you may take treasury tokens up to twice their total face value. Not players who hold Treasure Voyages or Maritime Dominance.",
      "Your treasury tokens are worth 2 points each when you buy Advances."
    ],
    "urban-planning": [
      "Wilderness cities cost you 2 fewer tokens."
    ],
    "water-conservation": [
      "2 Water cards don’t count towards your trade card hand limit."
    ]
  };

  // src/shared/silk-road-text.ts
  var MOVES_LAST = "Players holding Military and players holding Military Strategy all move last, in census order among themselves.";
  var SILK_ROAD_NOTES = {
    "cultural-ascendancy": "Players holding Gunpowder may cause conflict in your areas too.",
    diplomacy: "Players holding Gunpowder may move into your city areas too. Military Strategy, unlike Military, does not allow it.",
    engineering: "Attackers holding Gunpowder don’t need the 8 tokens either.",
    military: MOVES_LAST,
    monotheism: "You can’t annex units of players holding Esoteric Doctrine either.",
    politics: "You can’t annex units of players holding Esoteric Doctrine either. Political Influence and Politics don’t protect against each other.",
    "military-strategy": MOVES_LAST,
    "primal-philosophy": "You are only compared with the players of your own block.",
    "spiritual-guidance": "Against Regression, only the players of your own block count."
  };

  // src/shared/blocks.ts
  var BLOCK_LABEL = { west: "West", east: "East", fareast: "Far East" };
  function mixesCardSets(regions) {
    const far = new Set(Array.from(regions, (r) => r === "fareast"));
    return far.size === 2;
  }

  // src/shared/far-east-calamities.ts
  var FAR_EAST_CALAMITIES = [
    { name: "Monsoon", stack: 2, kind: "minor", text: ["Destroy all your ships and take 1 damage for each."] },
    { name: "Bribery", stack: 3, kind: "minor", text: ["Return half of your treasury tokens to stock, rounded up."] },
    { name: "Wildfires", stack: 4, kind: "minor", text: ["Take 5 damage. You may pay 1 treasury token per damage to prevent it."] },
    { name: "Deforestation", stack: 5, kind: "minor", text: ["Reduce 1 of your cities, or pay 5 treasury tokens to prevent it."] },
    { name: "Locust Swarm", stack: 6, kind: "minor", text: ["Take 5 damage."] },
    { name: "Flash Floods", stack: 7, kind: "minor", text: ["Take 5 damage in total from areas with a river."] },
    { name: "Trade Disruption", stack: 8, kind: "minor", text: ["Discard 2 commodity cards of your choice, or pay 5 treasury tokens to prevent it."] },
    { name: "Anarchy", stack: 9, kind: "minor", text: ["In one area with the most of your tokens, all your tokens become barbarian tokens."] },
    { name: "Seismic Activity", stack: 2, kind: "non-tradeable", text: ["Destroy 1 of your cities, with any tokens in its area. You may reduce 1 city of another player in an area next to it by land or water."] },
    { name: "Betrayal", stack: 2, kind: "tradeable", text: ["The beneficiary picks 1 area and annexes all your units there, city and tokens."] },
    { name: "Drought", stack: 3, kind: "non-tradeable", text: ["Reduce 2 of your cities. Pick 3 other players (1 with 3–4 players), who each reduce 1.", "After that you and they each take 5 damage from areas with a printed population limit of 1 or 2."] },
    { name: "Rebellion", stack: 3, kind: "tradeable", text: ["With 4–5 cities, reduce 1 of them. With 6–7, reduce 2. With 8–9, reduce 3."] },
    { name: "Raging River", stack: 4, kind: "non-tradeable", text: ["On the river system with the most of your unit points, take 10 damage in total. Every other player with units downstream of that damage takes 5 damage from the same system."] },
    { name: "Superstition", stack: 4, kind: "tradeable", text: ["Reduce 3 of your cities."] },
    { name: "Splintered Empire", stack: 5, kind: "non-tradeable", text: ["The beneficiary annexes unit points equal to twice your number of cities. You pick the units: neighbouring areas, and all your units in each area you pick."] },
    { name: "Barbarian Hordes", stack: 5, kind: "tradeable", text: ["The beneficiary places 15 barbarian tokens in one of your cities, a wilderness city if possible, and they attack it. Barbarians above the population limit move on to a neighbouring area with your units and fight there, until none are left over. If they have nowhere to go, the surplus is destroyed."] },
    { name: "Typhoon", stack: 6, kind: "non-tradeable", text: ["Take the open sea area with the most of your cities beside it. Reduce 3 of your cities beside it; every other player reduces 1 of theirs there. No effect if none of your cities is beside an open sea area."] },
    { name: "Epidemic", stack: 6, kind: "tradeable", text: ["Take 15 damage. Pick 2 other players (1 with 3–4 players), not the beneficiary, who take 10 damage each."] },
    { name: "Intrigue", stack: 7, kind: "non-tradeable", text: ["The beneficiary annexes unit points equal to twice your number of cities, and picks the units: neighbouring areas, and all your units in each area they pick."] },
    { name: "Civil Disorder", stack: 7, kind: "tradeable", text: ["Reduce all but 3 of your cities."] },
    { name: "Extortion", stack: 8, kind: "non-tradeable", text: ["Discard commodity cards worth at least 15 points; a set counts at its set value."] },
    { name: "Iconoclasm", stack: 8, kind: "tradeable", text: ["Reduce 4 of your cities. Pick 2 other players (1 with 3–4 players), not the beneficiary, who reduce 1 city each."] },
    { name: "Regression", stack: 9, kind: "non-tradeable", text: ["Your marker on the A.S.T. moves 1 step back."] },
    { name: "Pirate Invasion", stack: 9, kind: "tradeable", text: ["The beneficiary turns 2 of your cities into pirate cities, and 1 more if you have a city in an area with a pirate ship. Then you turn 1 city each of 2 other players (1 with 3–4 players), not the beneficiary, into pirate cities.", "Cities in areas with a river or a pirate ship go first; without any, cities in coastal areas."] }
  ];
  var TRADED = "the player who traded the calamity to you. If you drew it yourself, or no one can tell who traded it: the player with the most cities in stock (tie: most tokens in stock, then A.S.T. ranking).";
  var STOCK = "the player with the most cities in stock (tie: most tokens in stock, then A.S.T. ranking). Never the primary victim.";
  var reduce = (none) => (n) => n > 0 ? `Reduce ${n} of your cities.` : none;
  var damage = (none = "No damage.") => (n) => n > 0 ? `Take ${n} damage.` : none;
  var FAR_EAST_ROLES = {
    ...Object.fromEntries(FAR_EAST_CALAMITIES.filter((c) => c.kind === "minor").map((c) => [c.name, { primary: { say: () => c.text[0] } }])),
    "Seismic Activity": {
      primary: { say: () => "Destroy 1 of your cities, with any tokens in its area." },
      others: "You may reduce one of their cities next to the destroyed one."
    },
    Betrayal: {
      primary: { n: 1, say: (n) => `The beneficiary annexes all your units in ${n} ${n === 1 ? "area" : "areas"}.` },
      beneficiary: `${TRADED} They pick the area.`
    },
    Drought: {
      primary: { n: 2, say: (n) => `${n > 0 ? `Reduce ${n} of your cities` : "No city is reduced"}, then take 5 damage from areas with a printed limit of 1 or 2.` },
      secondary: { n: 1, who: "3 players the primary victim picks, 1 with 3–4 players", say: (n) => `${n > 0 ? `Reduce ${n} of your cities` : "No city is reduced"}, then take 5 damage from areas with a printed limit of 1 or 2.` }
    },
    Rebellion: { primary: { say: () => "With 4–5 cities reduce 1, with 6–7 reduce 2, with 8–9 reduce 3." } },
    "Raging River": {
      primary: { n: 10, say: (n) => n > 0 ? `Take ${n} damage from the river system with the most of your unit points.` : "No damage." },
      secondary: { n: 5, who: "every other player with units downstream of that damage", say: (n) => n > 0 ? `Take ${n} damage from that river system.` : "No damage." }
    },
    Superstition: { primary: { n: 3, say: reduce("No city is reduced.") } },
    "Splintered Empire": {
      primary: { say: () => "The beneficiary annexes unit points equal to twice your number of cities; you pick them, in neighbouring areas." },
      beneficiary: `${STOCK} They annex the units.`
    },
    "Barbarian Hordes": {
      primary: { n: 15, say: (n) => `${n} barbarian tokens attack one of your cities and keep attacking your units while they exceed a population limit.` },
      beneficiary: `${TRADED} They pick the city (a wilderness city if possible) and move the barbarians.`
    },
    Typhoon: {
      primary: { n: 3, say: (n) => n > 0 ? `Reduce ${n} of your cities beside the open sea area with the most of your cities.` : "No city is reduced." },
      secondary: { n: 1, who: "every other player with cities beside that sea area", say: (n) => n > 0 ? `Reduce ${n} of your cities beside it.` : "No city is reduced." }
    },
    Epidemic: {
      primary: { n: 15, say: damage() },
      secondary: { n: 10, who: "2 other players the primary victim picks, 1 with 3–4 players, not the beneficiary", say: damage() },
      beneficiary: `${TRADED} They can’t be picked as a secondary victim.`
    },
    Intrigue: {
      primary: { say: () => "The beneficiary annexes unit points equal to twice your number of cities, in neighbouring areas." },
      beneficiary: `${STOCK} They pick the units and annex them.`
    },
    "Civil Disorder": { primary: { n: 3, say: (n) => `Reduce all but ${n} of your cities.` }, higherIsBetter: true },
    Extortion: { primary: { n: 15, say: (n) => n > 0 ? `Discard commodity cards worth at least ${n} points.` : "Nothing to discard." } },
    Iconoclasm: {
      primary: { n: 4, say: reduce("No city is reduced. It still hits the secondary victims.") },
      secondary: { n: 1, who: "2 other players the primary victim picks, 1 with 3–4 players, not the beneficiary", say: reduce("No city is reduced.") },
      beneficiary: `${TRADED} They can’t be picked as a secondary victim.`
    },
    Regression: { primary: { n: 1, say: (n) => n > 0 ? `Your A.S.T. marker moves ${n} ${n === 1 ? "step" : "steps"} back.` : "Your A.S.T. marker stays." } },
    "Pirate Invasion": {
      primary: { n: 2, say: (n) => `The beneficiary turns ${n} of your cities into pirate cities, and 1 more if you have a city in an area with a pirate ship.` },
      secondary: { who: "2 other players the primary victim picks, 1 with 3–4 players, not the beneficiary", say: () => "1 of your cities becomes a pirate city." },
      beneficiary: `${TRADED} They pick your cities and can’t be picked as a secondary victim.`
    }
  };
  var fewer = (n) => `Reduce ${n} fewer ${n === 1 ? "city" : "cities"}.`;
  var MORE_CITY = "Reduce 1 more city.";
  var primary = (s) => `As the primary victim: ${s[0].toLowerCase()}${s.slice(1)}`;
  var annexed = (sign) => `5 ${sign} of your unit points are annexed.`;
  var FAR_EAST_CARD_CALAMITIES = {
    "administrative-system": [{ calamity: "Extortion", effect: "hurt", text: "Discard 5 more points.", delta: 5 }],
    "advanced-tax-system": [{ calamity: "Civil Disorder", effect: "hurt", text: MORE_CITY, delta: -1 }],
    alchemy: [
      { calamity: "Epidemic", effect: "help", text: "As a secondary victim: prevent 5 damage.", role: "secondary", delta: -5 },
      { calamity: "Intrigue", effect: "help", text: annexed("fewer") }
    ],
    "court-culture": [
      { calamity: "Superstition", effect: "help", text: fewer(1), delta: -1 },
      { calamity: "Extortion", effect: "hurt", text: "Discard 5 more points.", delta: 5 }
    ],
    "esoteric-doctrine": [{ calamity: "Iconoclasm", effect: "hurt", text: primary(MORE_CITY), role: "primary", delta: 1 }],
    feudalism: [
      { calamity: "Splintered Empire", effect: "help", text: annexed("fewer") },
      { calamity: "Intrigue", effect: "hurt", text: annexed("more") }
    ],
    gunpowder: [{ calamity: "Splintered Empire", effect: "hurt", text: annexed("more") }],
    horsemanship: [
      { calamity: "Raging River", effect: "help", text: "Prevent 5 damage.", delta: -5 },
      { calamity: "Epidemic", effect: "hurt", text: "As the primary victim: take 5 more damage.", role: "primary", delta: 5 }
    ],
    literature: [{ calamity: "Civil Disorder", effect: "help", text: fewer(2), delta: 2 }],
    "maritime-dominance": [{ calamity: "Typhoon", effect: "hurt", text: "As the primary victim: all your cities beside that sea area are reduced, less what your other cards save.", role: "primary" }],
    "mechanical-clock": [{ calamity: "Betrayal", effect: "hurt", text: "The beneficiary annexes 1 more area.", delta: 1 }],
    "military-strategy": [
      { calamity: "Pirate Invasion", effect: "help", text: "As the primary victim: 1 fewer city is replaced. You can’t be picked as a secondary victim.", role: "primary", delta: -1, noSecondary: true },
      { calamity: "Splintered Empire", effect: "hurt", text: annexed("more") }
    ],
    "movable-type-printing": [{ calamity: "Iconoclasm", effect: "hurt", text: primary(MORE_CITY), role: "primary", delta: 1 }],
    "paper-money": [{ calamity: "Extortion", effect: "help", text: "Discard 5 fewer points.", delta: -5 }],
    "peaceful-integration": [{ calamity: "Superstition", effect: "hurt", text: MORE_CITY, delta: 1 }],
    "performing-arts": [
      { calamity: "Splintered Empire", effect: "help", text: annexed("fewer") },
      { calamity: "Iconoclasm", effect: "help", text: fewer(1), delta: -1 }
    ],
    pharmacology: [
      { calamity: "Typhoon", effect: "help", text: fewer(1), delta: -1 },
      { calamity: "Epidemic", effect: "help", text: "Prevent 5 damage.", delta: -5 }
    ],
    "political-influence": [{ calamity: "Intrigue", effect: "hurt", text: annexed("more") }],
    "postal-system": [{ calamity: "Barbarian Hordes", effect: "hurt", text: "5 more barbarian tokens.", delta: 5 }],
    "pound-lock": [
      { calamity: "Drought", effect: "help", text: `${fewer(1)} The damage stays.`, delta: -1 },
      { calamity: "Raging River", effect: "help", text: "Prevent 5 damage.", delta: -5 }
    ],
    "primal-philosophy": [{ calamity: "Epidemic", effect: "help", text: "As the primary victim: prevent 5 damage.", role: "primary", delta: -5 }],
    "religious-conversion": [{ calamity: "Barbarian Hordes", effect: "hurt", text: "5 more barbarian tokens.", delta: 5 }],
    "rigging-and-knotting": [{ calamity: "Typhoon", effect: "help", text: primary(fewer(1)), role: "primary", delta: -1 }],
    shamanism: [
      { calamity: "Superstition", effect: "help", text: fewer(1), delta: -1 },
      { calamity: "Civil Disorder", effect: "help", text: fewer(1), delta: 1 }
    ],
    "silk-routes": [{ calamity: "Epidemic", effect: "hurt", text: "As the primary victim: take 5 more damage.", role: "primary", delta: 5 }],
    "spiritual-guidance": [
      { calamity: "Civil Disorder", effect: "help", text: fewer(1), delta: 1 },
      { calamity: "Iconoclasm", effect: "help", text: fewer(1), delta: -1 },
      { calamity: "Regression", effect: "help", text: "Your marker stays if any other player is further ahead on the A.S.T." }
    ],
    standardization: [{ calamity: "Regression", effect: "help", text: "Your marker stays.", delta: -1 }],
    "syllabic-script": [
      { calamity: "Superstition", effect: "help", text: fewer(1), delta: -1 },
      { calamity: "Iconoclasm", effect: "help", text: primary(fewer(1)), role: "primary", delta: -1 }
    ],
    "temple-construction": [{ calamity: "Seismic Activity", effect: "help", text: "Your city is reduced instead of destroyed.", role: "primary" }],
    "the-four-arts": [{ calamity: "Intrigue", effect: "help", text: annexed("fewer") }],
    "the-great-wall": [{ calamity: "Rebellion", effect: "hurt", text: "Reduce 1 more city, also with 1–3 cities." }],
    "the-pinnacle-temple": [{ calamity: "Pirate Invasion", effect: "hurt", text: "As the primary victim: 1 more city is replaced.", role: "primary", delta: 1 }],
    theater: [
      { calamity: "Rebellion", effect: "help", text: fewer(1) },
      { calamity: "Splintered Empire", effect: "help", text: annexed("fewer") }
    ],
    "treasure-voyages": [{ calamity: "Typhoon", effect: "hurt", text: "Your cities are destroyed instead of reduced." }],
    "water-conservation": [{ calamity: "Drought", effect: "help", text: "Prevent 5 damage. The cities are still reduced." }]
  };

  // src/shared/calamities.ts
  var CALAMITIES = [
    { name: "Tempest", stack: 2, kind: "minor", text: ["Take 2 damage in total from coastal areas of your choice and lose 5 treasury tokens."] },
    { name: "Squandered Wealth", stack: 3, kind: "minor", text: ["Lose 10 treasury tokens."] },
    { name: "City Riots", stack: 4, kind: "minor", text: ["Reduce 1 of your cities and lose 5 treasury tokens."] },
    { name: "City in Flames", stack: 5, kind: "minor", text: ["Destroy 1 of your cities. You may choose to pay 10 treasury tokens to prevent this."] },
    { name: "Tribal Conflict", stack: 6, kind: "minor", text: ["Take 5 damage."] },
    { name: "Minor Uprising", stack: 7, kind: "minor", text: ["Destroy 1 of your cities."] },
    { name: "Banditry", stack: 8, kind: "minor", text: ["Discard 2 commodity cards of your choice. For each card you must discard, you may choose to pay 4 treasury tokens to prevent it."] },
    { name: "Coastal Migration", stack: 9, kind: "minor", text: ["Destroy 1 of your coastal cities and lose 5 treasury tokens."] },
    { name: "Volcanic Eruption", stack: 2, kind: "non-tradeable", alias: "Earthquake", text: [
      "Only if you have a city on a volcano this calamity is a Volcanic Eruption, otherwise this is an Earthquake.",
      "Volcanic Eruption: Destroy all units (irrespective of ownership) in the area(s) touched by the volcano. If you have cities in more than one area with a volcano, select the one volcano that would affect the most of your unit points.",
      "Earthquake: Select and destroy 1 of your cities and select and reduce 1 city adjacent by land or water (irrespective of ownership)."
    ] },
    { name: "Treachery", stack: 2, kind: "tradeable", text: ["The beneficiary selects and annexes 1 of your cities."] },
    { name: "Famine", stack: 3, kind: "non-tradeable", text: ["Take 10 damage and select 3 other players who must take 5 damage as well."] },
    { name: "Slave Revolt", stack: 3, kind: "tradeable", text: ["Immediately perform an additional check for city support, during which your city support rate is increased by 2. Reduce cities until you have sufficient support."] },
    { name: "Flood", stack: 4, kind: "non-tradeable", text: ["Only if you have any units on a flood plain, take 15 damage from the flood plain. If you have units on more than one flood plain, select the one flood plain where the most of your units would be affected. All other players with units on the same flood plain take 5 damage from that flood plain as well. Cities built on black city sites are not considered to be on the flood plain. If you have no units on a flood plain, take 5 damage in total from coastal areas of your choice instead."] },
    { name: "Superstition", stack: 4, kind: "tradeable", text: ["Reduce 3 of your cities."] },
    { name: "Civil War", stack: 5, kind: "non-tradeable", text: ["The beneficiary annexes all your units in excess of 35 unit points. You select the units. Count all units points that you have on the board and select units in excess of 35. All units selected this way must be in areas adjacent to each other if possible, and in each of these areas all of your units must be selected. If you have 35 unit points or less there is no Civil War."] },
    { name: "Barbarian Hordes", stack: 5, kind: "tradeable", text: ["One of your cities is attacked by 15 barbarian tokens, which will continue attacking your units until there are no areas with barbarian tokens in which the population limit is exceeded. Place 15 barbarian tokens in one of your cities selected by the beneficiary (if possible a wilderness city) and resolve a city attack. After this conflict, the beneficiary moves all remaining barbarian tokens in excess of the population limit to an area adjacent by land or water that contains any of your units and conflict is resolved again. The beneficiary may only move barbarian tokens into an area that contains a city if the attack would be successful. This process is repeated until no population limit is exceeded by the barbarian tokens or no new area can be chosen legally. Any barbarian tokens in excess of a population limit are then destroyed."] },
    { name: "Cyclone", stack: 6, kind: "non-tradeable", text: ["Select and reduce 3 of your cities adjacent to the one open sea area that has the largest number of your cities directly adjacent to it. All other players with cities directly adjacent to the same open sea area must select and reduce 2 of such cities as well."] },
    { name: "Epidemic", stack: 6, kind: "tradeable", text: ["Take 15 damage and select 2 other players who must take 10 damage as well. The beneficiary may not be selected as a secondary victim."] },
    { name: "Tyranny", stack: 7, kind: "non-tradeable", text: ["The beneficiary selects and annexes 15 of your unit points. All units selected this way must be in areas adjacent to each other if possible, and in each of these areas all of your units must be selected."] },
    { name: "Civil Disorder", stack: 7, kind: "tradeable", text: ["Reduce all but 3 of your cities."] },
    { name: "Corruption", stack: 8, kind: "non-tradeable", text: ["Discard commodity cards with a total face value (not set value) of at least 10 points."] },
    { name: "Iconoclasm and Heresy", stack: 8, kind: "tradeable", text: ["Reduce 4 of your cities and select 2 other players who must reduce 1 of their cities as well. The beneficiary may not be selected as a secondary victim."] },
    { name: "Regression", stack: 9, kind: "non-tradeable", text: ["Your succession marker on the A.S.T. is moved 1 step backward."] },
    { name: "Piracy", stack: 9, kind: "tradeable", text: ["The beneficiary selects 2 of your coastal cities, which are replaced by pirate cities. Then you select from 2 other players 1 coastal city each, which are also replaced by pirate cities. The beneficiary may not be selected as a secondary victim."] }
  ];
  function calamitiesFor(region) {
    return region === "fareast" ? FAR_EAST_CALAMITIES : CALAMITIES;
  }
  function affects(e, cal) {
    return e.calamity === cal.name || e.calamity === cal.alias;
  }
  function rolesOf(cal) {
    return (FAR_EAST_CALAMITIES.includes(cal) ? FAR_EAST_ROLES : CALAMITY_ROLES)[cal.name];
  }
  function cardCalamities(id) {
    return CARD_CALAMITIES[id] ?? FAR_EAST_CARD_CALAMITIES[id] ?? [];
  }
  var plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  var TRADED_BENEFICIARY = "the player who traded the calamity to you. If you drew it yourself, or no one can tell who traded it: the player with the most cities in stock (tie: most tokens in stock, then A.S.T. ranking).";
  var STOCK_BENEFICIARY = "the player with the most cities in stock (tie: most tokens in stock, then A.S.T. ranking). Never the primary victim.";
  var CALAMITY_ROLES = {
    Tempest: { primary: { say: () => "Take 2 damage in total from coastal areas of your choice and lose 5 treasury tokens." } },
    "Squandered Wealth": { primary: { say: () => "Lose 10 treasury tokens." } },
    "City Riots": { primary: { say: () => "Reduce 1 of your cities and lose 5 treasury tokens." } },
    "City in Flames": { primary: { say: () => "Destroy 1 of your cities, or pay 10 treasury tokens to prevent it." } },
    "Tribal Conflict": { primary: { say: () => "Take 5 damage." } },
    "Minor Uprising": { primary: { say: () => "Destroy 1 of your cities." } },
    Banditry: { primary: { say: () => "Discard 2 commodity cards of your choice; pay 4 treasury tokens per card to keep it." } },
    "Coastal Migration": { primary: { say: () => "Destroy 1 of your coastal cities and lose 5 treasury tokens." } },
    "Volcanic Eruption": {
      primary: { say: () => "With a city on a volcano: all units in the area(s) the volcano touches are destroyed. Otherwise an Earthquake: destroy 1 of your cities and reduce 1 city next to it by land or water." },
      others: "Their units in the volcano’s area(s) are destroyed too. An Earthquake may reduce one of their cities next to the destroyed one."
    },
    Treachery: {
      primary: { n: 1, say: (n) => `The beneficiary annexes ${n} of your cities.` },
      beneficiary: `${TRADED_BENEFICIARY} They pick the cities and annex them.`
    },
    Famine: {
      primary: { n: 10, say: (n) => n > 0 ? `Take ${n} damage.` : "No damage. Famine still hits the secondary victims." },
      secondary: { n: 5, who: "3 players the primary victim picks", say: (n) => n > 0 ? `Take ${n} damage.` : "No damage." }
    },
    "Slave Revolt": {
      primary: { n: 2, say: (n) => n > 0 ? `An extra city support check with your support rate raised by ${n}. Reduce cities until they are supported.` : "An extra city support check at your normal support rate. Reduce cities until they are supported." }
    },
    Flood: {
      primary: { n: 15, say: (n) => {
        const coastal = Math.max(0, n - 10);
        return `With units on a flood plain: ${n > 0 ? `take ${n} damage there` : "no damage"}. With none: ${coastal > 0 ? `take ${coastal} damage in total from coastal areas` : "no damage"}.`;
      } },
      secondary: { n: 5, who: "every other player with units on the same flood plain", say: (n) => n > 0 ? `Take ${n} damage from that flood plain.` : "No damage." }
    },
    Superstition: {
      primary: { n: 3, say: (n) => n > 0 ? `Reduce ${n} of your cities.` : "No city is reduced." }
    },
    "Civil War": {
      primary: { n: 35, say: (n) => `The beneficiary annexes all your units beyond ${n} unit points; you pick them, in neighbouring areas. With ${n} unit points or less: no Civil War.` },
      beneficiary: `${STOCK_BENEFICIARY} They annex the units.`,
      higherIsBetter: true
    },
    "Barbarian Hordes": {
      primary: { n: 15, say: (n) => `${n} barbarian tokens attack one of your cities and keep attacking your units while they exceed a population limit.` },
      beneficiary: `${TRADED_BENEFICIARY} They pick the city (a wilderness city if possible) and move the barbarians.`
    },
    Cyclone: {
      primary: { n: 3, say: (n) => n > 0 ? `Reduce ${n} of your cities next to the open sea area with the most of your cities beside it.` : "No city is reduced." },
      secondary: { n: 2, who: "every other player with cities next to that sea area", say: (n) => n > 0 ? `Reduce ${n} of your cities next to it.` : "No city is reduced." }
    },
    Epidemic: {
      primary: { n: 15, say: (n) => n > 0 ? `Take ${n} damage.` : "No damage." },
      secondary: { n: 10, who: "2 other players the primary victim picks, not the beneficiary", say: (n) => n > 0 ? `Take ${n} damage.` : "No damage." },
      beneficiary: `${TRADED_BENEFICIARY} They can’t be picked as a secondary victim.`
    },
    Tyranny: {
      primary: { n: 15, say: (n) => `The beneficiary annexes ${n} of your unit points, in neighbouring areas.` },
      beneficiary: `${STOCK_BENEFICIARY} They pick the units and annex them.`
    },
    "Civil Disorder": {
      primary: { n: 3, say: (n) => `Reduce all but ${n} of your cities.` },
      higherIsBetter: true
    },
    Corruption: {
      primary: { n: 10, say: (n) => n > 0 ? `Discard commodity cards with a face value of at least ${n}.` : "Nothing to discard." }
    },
    "Iconoclasm and Heresy": {
      primary: { n: 4, say: (n) => n > 0 ? `Reduce ${n} of your cities.` : "No city is reduced. It still hits the secondary victims." },
      secondary: { n: 1, who: "2 other players the primary victim picks, not the beneficiary", say: (n) => n > 0 ? `Reduce ${n} of your cities.` : "No city is reduced." },
      beneficiary: `${TRADED_BENEFICIARY} They can’t be picked as a secondary victim.`
    },
    Regression: {
      primary: { n: 1, say: (n) => n > 0 ? `Your A.S.T. marker moves ${plural(n, "step")} back.` : "Your A.S.T. marker stays." }
    },
    Piracy: {
      primary: { n: 2, say: (n) => n > 0 ? `The beneficiary turns ${n} of your coastal cities into pirate cities.` : "None of your cities becomes a pirate city." },
      secondary: { who: "2 other players the primary victim picks, not the beneficiary", say: () => "1 of your coastal cities becomes a pirate city." },
      beneficiary: `${TRADED_BENEFICIARY} They pick your cities and can’t be picked as a secondary victim.`
    }
  };
  function roleResult(cal, role, heldIds) {
    const roles = rolesOf(cal);
    const outcome = roles?.[role];
    if (!outcome)
      return null;
    const changes = [];
    const notes = [];
    let immune;
    for (const id of new Set(heldIds)) {
      for (const e of cardCalamities(id)) {
        if (!affects(e, cal))
          continue;
        if (role === "secondary" && e.noSecondary)
          immune = id;
        if (e.role && e.role !== role)
          continue;
        if (e.delta !== undefined && outcome.n !== undefined)
          changes.push({ card: id, delta: e.delta, effect: e.effect });
        else if (e.delta === undefined)
          notes.push({ card: id, e });
      }
    }
    changes.sort((a, b) => a.effect === b.effect ? a.card.localeCompare(b.card) : a.effect === "help" ? -1 : 1);
    const n = outcome.n === undefined ? 0 : Math.max(0, outcome.n + changes.reduce((sum, c) => sum + c.delta, 0));
    return { text: outcome.say(n), base: outcome.n, changes, notes, ...immune ? { immune } : {} };
  }
  function minorCalamitiesInPlay(playerCount) {
    return playerCount === 9 || playerCount === 10 || playerCount === 11 || playerCount >= 15;
  }
  var CARD_CALAMITIES = {
    "advanced-military": [
      { calamity: "Civil Disorder", effect: "hurt", text: "Reduce 1 additional city.", delta: -1 }
    ],
    agriculture: [
      { calamity: "Famine", effect: "hurt", text: "If you are the primary victim, take 5 additional damage.", role: "primary", delta: 5 }
    ],
    anatomy: [
      { calamity: "Epidemic", effect: "help", text: "If you are a secondary victim, prevent 5 damage.", role: "secondary", delta: -5 }
    ],
    calendar: [
      { calamity: "Famine", effect: "help", text: "Prevent 5 damage.", delta: -5 },
      { calamity: "Cyclone", effect: "help", text: "Reduce 2 less selected cities.", delta: -2 }
    ],
    cartography: [
      { calamity: "Piracy", effect: "hurt", text: "If you are the primary victim, the beneficiary selects and replaces 1 additional coastal city.", role: "primary", delta: 1 }
    ],
    coinage: [
      { calamity: "Corruption", effect: "hurt", text: "Discard 5 additional points of face value.", delta: 5 }
    ],
    deism: [
      { calamity: "Superstition", effect: "help", text: "Reduce 1 less city.", delta: -1 }
    ],
    democracy: [
      { calamity: "Civil War", effect: "help", text: "Select 10 less unit points.", delta: 10 },
      { calamity: "Civil Disorder", effect: "help", text: "Reduce 1 less city.", delta: 1 }
    ],
    diplomacy: [
      { calamity: "Treachery", effect: "hurt", text: "The beneficiary selects and annexes 1 additional city.", delta: 1 }
    ],
    "drama-and-poetry": [
      { calamity: "Civil War", effect: "help", text: "Select 5 less unit points.", delta: 5 },
      { calamity: "Civil Disorder", effect: "help", text: "Reduce 1 less city.", delta: 1 }
    ],
    engineering: [
      { calamity: "Earthquake", effect: "help", text: "Your city is reduced instead of destroyed.", role: "primary" },
      { calamity: "Flood", effect: "help", text: "Prevent 5 damage.", delta: -5 }
    ],
    enlightenment: [
      { calamity: "Superstition", effect: "help", text: "Reduce 1 less city.", delta: -1 },
      { calamity: "Slave Revolt", effect: "help", text: "Your city support rate is decreased by 1 during the resolution of Slave Revolt.", delta: -1 },
      { calamity: "Epidemic", effect: "help", text: "If you are the primary victim, prevent 5 damage.", role: "primary", delta: -5 },
      { calamity: "Regression", effect: "help", text: "For each step backward, you may choose to prevent the effect by destroying 2 of your cities (if possible non-coastal)." }
    ],
    fundamentalism: [
      { calamity: "Regression", effect: "hurt", text: "Your marker is moved backward 1 additional step.", delta: 1 }
    ],
    law: [
      { calamity: "Tyranny", effect: "help", text: "The beneficiary selects and annexes 5 less unit points.", delta: -5 },
      { calamity: "Civil Disorder", effect: "help", text: "Reduce 1 less city.", delta: 1 },
      { calamity: "Corruption", effect: "help", text: "Discard 5 less points of face value.", delta: -5 }
    ],
    library: [
      { calamity: "Regression", effect: "help", text: "Your marker is moved backward 1 less step.", delta: -1 }
    ],
    masonry: [
      { calamity: "Cyclone", effect: "help", text: "Reduce 1 less of your selected cities.", delta: -1 }
    ],
    medicine: [
      { calamity: "Epidemic", effect: "help", text: "Prevent 5 damage.", delta: -5 }
    ],
    military: [
      { calamity: "Civil War", effect: "hurt", text: "Select 5 additional unit points.", delta: -5 }
    ],
    mining: [
      { calamity: "Slave Revolt", effect: "hurt", text: "Your city support rate is increased by 1 during the resolution of Slave Revolt.", delta: 1 }
    ],
    monarchy: [
      { calamity: "Barbarian Hordes", effect: "help", text: "5 less barbarian tokens are used.", delta: -5 },
      { calamity: "Tyranny", effect: "hurt", text: "The beneficiary selects and annexes 5 additional unit points.", delta: 5 }
    ],
    monotheism: [
      { calamity: "Iconoclasm and Heresy", effect: "hurt", text: "Reduce 1 additional city.", delta: 1 }
    ],
    music: [
      { calamity: "Civil War", effect: "help", text: "Select 5 less unit points.", delta: 5 },
      { calamity: "Civil Disorder", effect: "help", text: "Reduce 1 less city.", delta: 1 }
    ],
    mysticism: [
      { calamity: "Superstition", effect: "help", text: "Reduce 1 less city.", delta: -1 }
    ],
    mythology: [
      { calamity: "Slave Revolt", effect: "help", text: "Your city support rate is decreased by 1 during the resolution of Slave Revolt.", delta: -1 }
    ],
    "naval-warfare": [
      { calamity: "Piracy", effect: "help", text: "If you are the primary victim, the beneficiary selects and replaces 1 less coastal city. You may not be selected as a secondary victim.", role: "primary", delta: -1, noSecondary: true },
      { calamity: "Civil Disorder", effect: "hurt", text: "Reduce 1 additional city.", delta: -1 }
    ],
    philosophy: [
      { calamity: "Iconoclasm and Heresy", effect: "help", text: "Reduce 2 less cities.", delta: -2 },
      { calamity: "Civil War", effect: "hurt", text: "Select 5 additional unit points.", delta: -5 }
    ],
    politics: [
      { calamity: "Barbarian Hordes", effect: "hurt", text: "5 additional barbarian tokens are used.", delta: 5 }
    ],
    pottery: [
      { calamity: "Famine", effect: "help", text: "Prevent 5 damage.", delta: -5 }
    ],
    "provincial-empire": [
      { calamity: "Barbarian Hordes", effect: "hurt", text: "5 additional barbarian tokens are used.", delta: 5 },
      { calamity: "Tyranny", effect: "hurt", text: "The beneficiary selects and annexes 5 additional unit points.", delta: 5 }
    ],
    roadbuilding: [
      { calamity: "Epidemic", effect: "hurt", text: "If you are the primary victim, take 5 additional damage.", role: "primary", delta: 5 }
    ],
    sculpture: [
      { calamity: "Tyranny", effect: "help", text: "The beneficiary selects and annexes 5 less unit points.", delta: -5 }
    ],
    theocracy: [
      { calamity: "Iconoclasm and Heresy", effect: "help", text: "You may choose to discard 2 commodity cards to prevent the city reduction effect for you." }
    ],
    theology: [
      { calamity: "Iconoclasm and Heresy", effect: "help", text: "Reduce 3 less cities.", delta: -3 }
    ],
    "trade-empire": [
      { calamity: "Cyclone", effect: "hurt", text: "Select and reduce 1 additional city adjacent to the open sea area.", delta: 1 },
      { calamity: "Epidemic", effect: "hurt", text: "If you are the primary victim, take 5 additional damage.", role: "primary", delta: 5 }
    ],
    "universal-doctrine": [
      { calamity: "Superstition", effect: "hurt", text: "Reduce 1 additional city.", delta: 1 }
    ],
    "wonder-of-the-world": [
      { calamity: "Corruption", effect: "hurt", text: "Discard 5 additional points of face value.", delta: 5 }
    ]
  };

  // src/shared/advance-picker.ts
  var GROUP_LABEL = {
    science: "Science",
    arts: "Arts",
    crafts: "Crafts",
    civics: "Civics",
    religion: "Religion"
  };
  function renderChooser(card, values) {
    const total = card.choiceCredits;
    const sum = ADVANCE_GROUPS.reduce((n, g) => n + (values[g] ?? 0), 0);
    const rows = ADVANCE_GROUPS.map((g) => `<div class="adv-choice-row adv-${g}">` + `<span class="adv-choice-group">${GROUP_LABEL[g]}</span>` + `<button type="button" class="adv-btn" data-choice-step="-5" data-group="${g}" aria-label="5 less ${GROUP_LABEL[g]}">−</button>` + `<output class="adv-choice-val" data-group="${g}">${values[g] ?? 0}</output>` + `<button type="button" class="adv-btn" data-choice-step="5" data-group="${g}" aria-label="5 more ${GROUP_LABEL[g]}">+</button>` + `</div>`).join("");
    return `<div class="adv-choice" data-choice-for="${card.id}" data-total="${total}">` + `<p class="adv-choice-intro"><strong>${escapeHtml(card.name)}</strong>: choose the colours of ${total} extra credits. You keep them all game.</p>` + rows + `<button type="button" class="btn-submit adv-choice-save"${sum === total ? "" : " disabled"}>Save <span class="adv-choice-sum">${sum}</span> of ${total}</button>` + `</div>`;
  }
  function renderColourButtons(card, h, draft, round, have) {
    const n = card.choiceCredits;
    const name = `<strong>${escapeHtml(card.name)}</strong>`;
    const giving = card.choiceKind === "give-up" || card.choiceKind === "swap-each-round" && !draft;
    const from = draft && ADVANCE_GROUPS.find((g) => (draft[g] ?? 0) < (h.choice?.[g] ?? 0));
    const intro = card.choiceKind === "one-colour" ? `${name}: choose the colour of ${n} extra credits. You keep them all game.` : card.choiceKind === "give-up" ? `${name}: hand in ${n} credits of one colour to get ${n} in each of the four others. Which colour do you hand in?` : card.choiceKind === "each-round" ? `${name}: choose the colour of ${n} credits (${perRoundCreditsLeft(card, h, round) / n} to take).` : giving ? `${name}: you may swap ${n} credits this round. Which colour do you give?` : `${name}: ${n} ${GROUP_LABEL[from]} for ${n} in which colour?`;
    const buttons = ADVANCE_GROUPS.map((g) => `<button type="button" class="adv-choice-colour adv-${g}" data-choice-colour="${g}"` + `${giving && have[g] < n || g === from ? " disabled" : ""}>${GROUP_LABEL[g]}</button>`).join("");
    return `<div class="adv-choice" data-choice-for="${card.id}"><p class="adv-choice-intro">${intro}</p>` + `<div class="adv-choice-colours">${buttons}</div>` + (from ? `<button type="button" class="adv-choice-change" data-choice-cancel="${card.id}">Cancel</button>` : "") + `</div>`;
  }
  var CARD_SORTS = ["group", "name", "cost", "vp", "value"];
  var DEFAULT_DIR = { group: "asc", name: "asc", cost: "asc", vp: "asc", value: "desc" };
  var isCardSort = (s) => CARD_SORTS.includes(s);
  var isSortDir = (s) => s === "asc" || s === "desc";
  var isReversible = (s) => s !== "group" && s !== "value";
  var SORT_LABEL = {
    group: { asc: ["Colour", "By colour, cheapest first"], desc: ["Colour", "By colour, cheapest first"] },
    name: { asc: ["A–Z", "A to Z"], desc: ["Z–A", "Z to A"] },
    cost: { asc: ["Cost ↑", "Cheapest first, after credits"], desc: ["Cost ↓", "Dearest first, after credits"] },
    vp: { asc: ["VP ↑", "Fewest VP first"], desc: ["VP ↓", "Most VP first"] },
    value: { asc: ["VP/cost", "Most VP for the money first, after credits"], desc: ["VP/cost", "Most VP for the money first, after credits"] }
  };
  var sortLabel = (sort, dir) => SORT_LABEL[sort][dir];
  var groupCards = (all, g) => all.filter((c) => c.groups[0] === g).sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  var priceHtml = (c, price) => price < c.cost ? `<s>${c.cost}</s> <strong class="adv-price">${price}</strong>` : `${c.cost}`;
  function sections(all, sort, dir, price) {
    if (sort === "group")
      return ADVANCE_GROUPS.map((g) => ({ group: g, cards: groupCards(all, g) }));
    const byName = (a, b) => a.name.localeCompare(b.name);
    const byPrice = (a, b) => price.get(a.id) - price.get(b.id);
    const byValue = (a, b) => a.vp * price.get(b.id) - b.vp * price.get(a.id);
    const primary = sort === "name" ? byName : sort === "cost" ? byPrice : sort === "vp" ? (a, b) => a.vp - b.vp : byValue;
    const sign = (isReversible(sort) ? dir : DEFAULT_DIR[sort]) === "desc" ? -1 : 1;
    return [{ cards: [...all].sort((a, b) => sign * primary(a, b) || byPrice(a, b) || byName(a, b)) }];
  }
  var section = (group, inner) => group ? `<section class="adv-group adv-${group}"><h4>${GROUP_LABEL[group]}</h4>${inner}</section>` : `<section class="adv-group">${inner}</section>`;
  function pickSummary(held, hint) {
    const t = advanceTotals(held.map((h) => h.id));
    return `<p class="adv-pick-summary"><strong>${held.length}</strong> cards · <strong>${t.adv_points}</strong> VP` + ` <span class="adv-pick-tiers">(${t.adv_1vp} × 1 · ${t.adv_3vp} × 3 · ${t.adv_6vp} × 6)</span></p>` + `<p class="adv-pick-hint">${hint}</p>`;
  }
  function chooserFor(c, h, round, drafts, gm, held, startCredits, confirmed = 0) {
    if (!h || !c.choiceCredits)
      return "";
    if (isPerRoundChoice(c)) {
      const reset = gm && Object.values(h.choice ?? {}).some(Boolean) ? `<button type="button" class="adv-choice-change" data-choice-reset="${c.id}">Clear all picks of ${escapeHtml(c.name)}</button>` : "";
      return (creditChoiceOpen(h, round) ? renderColourButtons(c, h, drafts.get(c.id), round, colourCredits(held, round, startCredits)) : "") + reset;
    }
    if (!(gm || creditChoiceOpen(h, round, confirmed)))
      return "";
    if (!h.choice && nothingToGiveUp(c, h.round, held, startCredits))
      return "";
    if (c.choiceKind && (!h.choice || drafts.has(c.id))) {
      return renderColourButtons(c, h, undefined, round, colourCredits(held, h.round, startCredits));
    }
    if (!h.choice || drafts.has(c.id))
      return renderChooser(c, drafts.get(c.id) ?? h.choice ?? {});
    return `<button type="button" class="adv-choice-change" data-choice-change="${c.id}">Change colours</button>`;
  }
  function freeCardPanel(held, round, offer, o) {
    const box = (inner) => `<div class="adv-free" role="group" aria-label="Primal Philosophy">${inner}</div>`;
    const say = (text) => `<p class="adv-choice-intro"><strong>Primal Philosophy</strong>: ${text}</p>`;
    const taken = held.find((h) => h.free && h.round === round);
    if (taken) {
      const c = ADVANCE_BY_ID.get(taken.id);
      return box(say(`<strong class="adv-basket-card adv-${c.groups[0]}">${escapeHtml(c.name)}</strong> is your free card this round. Its colour credits already count in the prices below.`) + o.chooser(c, taken) + (o.canBuy && !o.done ? '<button type="button" class="adv-choice-change" data-free-card="">Pick another card, or none</button>' : ""));
    }
    const choices = freeCardChoices(held, round, o.region);
    if (o.done || !choices.length)
      return "";
    const where = o.mixed && o.region ? ` in the ${BLOCK_LABEL[o.region]} block` : "";
    if (!offer.open) {
      const shown = offer.rivals.slice(0, 3).map((r) => `${escapeHtml(r.name)} has ${r.count}`);
      const more = offer.rivals.length - shown.length;
      return box(say(`no free card this round. You get one when you alone have the fewest Advances${where}. You have ${offer.mine}; ${[...shown, ...more ? [`${more} more ${more === 1 ? "player has" : "players have"} ${offer.mine} or fewer`] : []].join(", ")}.`));
    }
    const why = `you alone have the fewest Advances${where} (${offer.mine})`;
    if (!o.canBuy)
      return box(say(`${why}, so you can take one 1 VP card for free after calamities.`));
    const tiles = choices.map((c) => `<button type="button" class="adv-pick adv-${c.groups[0]}${dual(c)}" data-free-card="${c.id}">` + `<span class="adv-pick-name">${escapeHtml(c.name)}</span>` + `<span class="adv-pick-meta"><s>${c.cost}</s> free · ${ADVANCE_GROUPS.filter((g) => c.credits[g]).map((g) => `${c.credits[g]} ${GROUP_LABEL[g]}`).join(", ")}` + `${c.choiceCredits ? `, ${c.choiceCredits} of your choice` : ""}</span></button>`).join("");
    return box(say(`${why}. <strong>Take one of these for free.</strong> The credits it gives count at once, so pick it before you buy other cards.`) + `<div class="adv-pick-grid">${tiles}</div>`);
  }
  function renderCardList(held, round, { canBuy: buyingOpen = true, drafts = new Map, sort = "group", dir = DEFAULT_DIR[sort], open = new Set, confirmed = 0, over = false, startCredits = 0, region, freeCard = null, mixed = false } = {}) {
    const all = advancesFor(region);
    const canBuy = buyingOpen && !over;
    const done = confirmed >= round;
    const heldById = new Map(held.map((h) => [h.id, h]));
    const prices = priceList(held, round, startCredits, all);
    const list = sections(all, sort, dir, prices).map(({ group, cards }) => {
      const rows = cards.map((c) => {
        const h = heldById.get(c.id);
        const fresh = !!h && !advanceLocked(h, round, confirmed);
        const action = h && !(fresh && canBuy) ? `<span class="adv-ref-held">✓ ${h.round === round ? "Bought" : "Owned"}</span>` : canBuy && !done ? `<button type="button" class="adv-buy" data-advance="${c.id}" aria-pressed="${fresh}"${fresh ? ' title="Tap to undo"' : ""}>${fresh ? h.free ? "✓ Free" : "✓ Buying" : "Buy"}</button>` : "";
        return `<details class="adv-ref-item adv-${c.groups[0]}${dual(c)}${h ? " adv-held" : ""}" data-advance-ref="${c.id}"${open.has(c.id) ? " open" : ""}>` + `<summary><span class="adv-ref-name">${escapeHtml(c.name)}</span>` + `<span class="adv-ref-end"><span class="adv-ref-meta">${priceHtml(c, prices.get(c.id))} · ${c.vp} VP</span>${action}</span>` + `</summary>${cardBody(c, h, mixed)}</details>` + (over || freeCard && h?.free && h.round === round ? "" : chooserFor(c, h, round, drafts, false, held, startCredits, confirmed));
      }).join("");
      return section(group, `<div class="adv-ref-list">${rows}</div>`);
    }).join("");
    const free = freeCard && !over ? freeCardPanel(held, round, freeCard, {
      canBuy,
      done,
      region,
      mixed,
      chooser: (c, h) => chooserFor(c, h, round, drafts, false, held, startCredits, confirmed)
    }) : "";
    const fresh = held.filter((h) => h.round === round);
    const onlyFree = fresh.length === 1 && fresh[0].free ? ADVANCE_BY_ID.get(fresh[0].id)?.name : undefined;
    const freeLeft = canBuy && !done && !!freeCard?.open && !held.some((h) => h.free && h.round === round) && !!freeCardChoices(held, round, region).length;
    return pickSummary(held, over ? "The game is over. Check that your cards are right; the GM can correct them. Tap a card to read it." : done ? "Your cards for this round are confirmed; ask the GM if one needs correcting. Tap a card to read it." : canBuy ? `Tap Buy on the cards you buy this round, then Confirm. Prices include ${startCredits ? `your starting credits (${startCredits} in every colour) and ` : ""}credits from cards bought in earlier rounds. Tap a card to read it.` : "Cards are bought after calamities are resolved. Tap a card to read it.") + free + list + (over ? "" : basket(held, round, startCredits, done ? { done: "✓ Confirmed" } : canBuy ? { buttons: `<button type="button" class="adv-basket-confirm"${freeLeft ? " data-free-left" : ""}${onlyFree ? ` data-only-free="${escapeHtml(onlyFree)}"` : ""}>Confirm</button>${CLEAR}` } : {}));
  }
  var CLEAR = `<button type="button" class="adv-basket-clear">Clear</button>`;
  function basket(held, round, startCredits, { buttons = "", done }) {
    const fresh = held.filter((h) => h.round === round && ADVANCE_BY_ID.has(h.id));
    if (!fresh.length && !done)
      return "";
    const cost = purchaseCost(held, round, startCredits).total;
    const vp = fresh.reduce((sum, h) => sum + ADVANCE_BY_ID.get(h.id).vp, 0);
    const names = fresh.map((h) => ADVANCE_BY_ID.get(h.id)).map((c) => `<span class="adv-basket-card adv-${c.groups[0]}">${escapeHtml(c.name)}</span>${held.some((h) => h.free && h.id === c.id) ? " (free)" : ""}`).join(" · ");
    return `<div class="adv-basket" role="status"><div class="adv-basket-text">` + (fresh.length ? `<p>${done ? "Bought" : "Buying"} this round: <strong>${fresh.length}</strong> ${fresh.length === 1 ? "card" : "cards"}` + ` · <strong class="adv-basket-cost">${cost}</strong> · <span class="adv-basket-vp">+${vp} VP</span></p>` + `<p class="adv-basket-names">${names}</p>` + (!done && fresh.every((h) => h.free) ? "<p>Buying more cards? Pick them before you confirm.</p>" : "") : "<p>No cards bought this round</p>") + `</div>` + (done ? `<p class="adv-basket-done">${done}</p>` : "") + (buttons ? `<div class="adv-basket-buttons">${buttons}</div>` : "") + `</div>`;
  }
  function nextAgeCardRequirement({ level, civNumber, expert, playerCount, region }) {
    const here = civAgeOfLevel(civNumber, level, expert, playerCount);
    for (const from of AST_LEVELS.filter((l) => l >= level)) {
      const age = civAgeOfLevel(civNumber, from + 5, expert, playerCount);
      if (age === here || from + 5 > AST_LEVELS.at(-1))
        continue;
      const parts = requirementParts(getAdvanceRequirement({ ast_level: from, civ_number: civNumber, player_count: playerCount, region }, expert)).filter((p) => p.type !== "cities");
      if (parts.length)
        return { age: age.name, parts };
    }
    return null;
  }
  function renderCardOverview(held, round, ast, startCredits = 0) {
    const now = colourCredits(held, round, startCredits);
    const next = colourCredits(held, Infinity, startCredits);
    const chips = ADVANCE_GROUPS.map((g) => `<span class="adv-credit-total adv-${g}"><span class="adv-credit-name">${GROUP_LABEL[g]}</span> <strong>${now[g]}</strong>` + (next[g] > now[g] ? ` → ${next[g]}` : "") + `</span>`).join("");
    const credits = `<p class="adv-credit-totals" aria-label="Colour credits">${chips}</p>`;
    const req = ast && nextAgeCardRequirement(ast);
    if (!req)
      return credits;
    const t = advanceTotals(held.map((h) => h.id));
    const label = `A.S.T. Req. ${req.age}:`;
    const texts = req.parts.map((p) => {
      const have = p.type === "adv" ? advancesOfTier(t, p.tier) : t.adv_points;
      return { p, have, text: `${p.label} (${have})` };
    });
    const parts = texts.map(({ p, have }) => `<span class="adv-req ${have >= p.n ? "adv-req-met" : "adv-req-unmet"}">${escapeHtml(p.label)} <span class="adv-req-have">(${have})</span></span>`).join(" + ");
    const chars = [label, ...texts.map((x) => x.text)].join(" + ").length + 1;
    return credits + `<p class="adv-overview-line adv-next-age" style="--chars: ${chars}"><span class="adv-overview-label">${escapeHtml(label)}</span>${parts}</p>`;
  }
  var dual = (c) => c.groups[1] ? ` adv-dual adv-2-${c.groups[1]}` : "";
  var CREDITS_FROM = (() => {
    const m = new Map;
    for (const from of ADVANCE_BY_ID.values()) {
      for (const [id, n] of Object.entries(from.special))
        m.set(id, [...m.get(id) ?? [], { from, n }]);
    }
    return m;
  })();
  var credit = (g, text) => `<span class="adv-ref-credit adv-${g}">${escapeHtml(text)}</span>`;
  var line = (label, items) => items.length ? `<p class="adv-ref-credits">${label}: ${items.join(" · ")}</p>` : "";
  function cardBody(c, held, mixed = false) {
    const text = ADVANCE_TEXT[c.id] ?? FAR_EAST_TEXT[c.id] ?? [];
    const attrs = text.map((t, i) => `<p>${i === 0 && hasSpecialAbility(c.id) ? "<strong>Special ability:</strong> " : ""}${escapeHtml(t)}</p>`).join("");
    const cals = cardCalamities(c.id).map((e) => `<p class="adv-ref-cal cal-${e.effect}">` + `<span class="cal-mark" aria-label="${e.effect === "help" ? "helps" : "hurts"}">${e.effect === "help" ? "＋" : "−"}</span>` + `<span><strong>${escapeHtml(e.calamity)}:</strong> ${escapeHtml(e.text)}</span></p>`).join("");
    const choice = held?.choice;
    const chosen = choice ? ADVANCE_GROUPS.filter((g) => choice[g]).map((g) => credit(g, `${choice[g] < 0 ? "−" : ""}${Math.abs(choice[g])} ${GROUP_LABEL[g]}`)) : [];
    const unchosen = c.choiceKind === "give-up" ? `${c.choiceCredits} in four colours for ${c.choiceCredits} of the fifth, chosen once` : c.choiceKind === "each-round" ? `${c.choiceCredits} in one colour, every round` : c.choiceKind === "swap-each-round" ? `swap ${c.choiceCredits} from one colour to another, every round` : `${c.choiceCredits}, chosen once`;
    const note = mixed && SILK_ROAD_NOTES[c.id];
    return attrs + cals + (note ? `<p><strong>With the blocks combined:</strong> ${escapeHtml(note)}</p>` : "") + line("Credits", ADVANCE_GROUPS.filter((g) => c.credits[g]).map((g) => credit(g, `${c.credits[g]} ${GROUP_LABEL[g]}`))) + (c.choiceCredits ? line("Credits of your choice", chosen.length ? chosen : [unchosen]) : "") + line("Card credit", Object.entries(c.special).flatMap(([id, n]) => {
      const to = ADVANCE_BY_ID.get(id);
      return to ? [credit(to.groups[0], `${n} to ${to.name}`)] : [];
    })) + line("Cheaper with", (CREDITS_FROM.get(c.id) ?? []).map(({ from, n }) => credit(from.groups[0], `${from.name} −${n}`))) + (held ? `<p class="adv-ref-bought">${held.free ? "Free with Primal Philosophy" : "Bought"} in round ${held.round}</p>` : "");
  }

  // src/client/picker.ts
  function bindPicker(picker, b) {
    picker.addEventListener("click", async (e) => {
      const target = e.target;
      const chooser = target.closest(".adv-choice");
      if (chooser) {
        await onChooserClick(chooser, target, b);
        return;
      }
      const free = target.closest("[data-free-card]");
      if (free) {
        free.disabled = true;
        const res = await mettPost(`/api/players/${b.playerId()}/advances/free`, { card: free.dataset.freeCard || null });
        if (!res.ok)
          free.disabled = false;
        return;
      }
      const change = target.closest("[data-choice-change]");
      if (change) {
        const id = change.dataset.choiceChange;
        b.drafts.set(id, { ...b.held().find((h) => h.id === id)?.choice ?? {} });
        b.rerender();
        return;
      }
      const reset = target.closest("[data-choice-reset]");
      if (reset) {
        const id = reset.dataset.choiceReset;
        b.drafts.delete(id);
        await mettPost(`/api/players/${b.playerId()}/advances/${id}/choice`, { choice: {} });
        return;
      }
      const confirmBtn = target.closest(".adv-basket-confirm");
      if (confirmBtn) {
        const left = "freeLeft" in confirmBtn.dataset ? `You have not taken your free card from Primal Philosophy.

` : "";
        const { onlyFree } = confirmBtn.dataset;
        if (!confirm(onlyFree ? `Take only your free card, ${onlyFree}, and buy nothing else this round?

Confirming ends your buying for this round. To buy more cards, cancel and pick them first.` : left + "Confirm this round’s cards? After this only the GM can change them."))
          return;
        await mettPost(`/api/players/${b.playerId()}/advances/confirm`, { confirm: true });
        return;
      }
      if (target.closest(".adv-basket-reopen")) {
        await mettPost(`/api/players/${b.playerId()}/advances/confirm`, { confirm: false });
        return;
      }
      if (target.closest(".adv-basket-clear")) {
        await mettPost(`/api/players/${b.playerId()}/advances`, { remove: b.held().filter((h) => h.round === b.round()).map((h) => h.id) });
        return;
      }
      const btn = target.closest(".adv-pick, .adv-buy");
      if (!btn)
        return;
      e.preventDefault();
      const on = btn.getAttribute("aria-pressed") !== "true";
      flip(btn, on);
      const res = await mettPost(`/api/players/${b.playerId()}/advances`, { [on ? "add" : "remove"]: [btn.dataset.advance] });
      if (!res.ok)
        flip(btn, !on);
    });
  }
  function flip(btn, on) {
    btn.setAttribute("aria-pressed", String(on));
    btn.closest(".adv-pick, .adv-ref-item")?.classList.toggle("adv-held", on);
    if (btn.classList.contains("adv-buy"))
      btn.textContent = on ? "✓ Buying" : "Buy";
  }
  async function onChooserClick(chooser, target, b) {
    const cardId = chooser.dataset.choiceFor;
    const colour = target.closest("[data-choice-colour]");
    if (colour) {
      await onColourClick(cardId, colour, b);
      return;
    }
    if (target.closest("[data-choice-cancel]")) {
      b.drafts.delete(cardId);
      b.rerender();
      return;
    }
    const total = Number(chooser.dataset.total);
    const read = () => Object.fromEntries(Array.from(chooser.querySelectorAll(".adv-choice-val")).map((o) => [o.dataset.group, Number(o.textContent)]).filter(([, n]) => n));
    const step = target.closest("[data-choice-step]");
    if (step) {
      const out = chooser.querySelector(`.adv-choice-val[data-group="${step.dataset.group}"]`);
      const sum = Object.values(read()).reduce((a, n) => a + (n ?? 0), 0);
      const delta = Number(step.dataset.choiceStep);
      const next = Number(out.textContent) + delta;
      if (next < 0 || sum + delta > total)
        return;
      out.textContent = String(next);
      b.drafts.set(cardId, read());
      const newSum = sum + delta;
      chooser.querySelector(".adv-choice-sum").textContent = String(newSum);
      chooser.querySelector(".adv-choice-save").disabled = newSum !== total;
      return;
    }
    const save = target.closest(".adv-choice-save");
    if (!save)
      return;
    save.disabled = true;
    const res = await mettPost(`/api/players/${b.playerId()}/advances/${cardId}/choice`, { choice: read() });
    if (!res.ok) {
      save.disabled = false;
      return;
    }
    b.drafts.delete(cardId);
    b.rerender();
  }
  async function onColourClick(cardId, btn, b) {
    const saved = b.held().find((h) => h.id === cardId)?.choice;
    const { choice, done } = pickColour(ADVANCE_BY_ID.get(cardId), saved, b.drafts.get(cardId), btn.dataset.choiceColour);
    if (!done) {
      b.drafts.set(cardId, choice);
      b.rerender();
      return;
    }
    btn.disabled = true;
    const res = await mettPost(`/api/players/${b.playerId()}/advances/${cardId}/choice`, { choice });
    if (!res.ok) {
      btn.disabled = false;
      return;
    }
    b.drafts.delete(cardId);
    b.rerender();
  }

  // src/shared/civ-summary.ts
  function renderCivSummary(player, totalVp) {
    return `<div class="civ-summary" id="civ-summary">` + `<span class="civ-sum-item">A.S.T. <strong>${player.ast_level === 0 ? "S" : player.ast_level}</strong></span>` + `<span class="civ-sum-item"><strong>${totalVp}</strong> VP</span>` + `</div>`;
  }

  // src/shared/events.ts
  var PIRATE_INCURSION_ROUND = 6;
  function pirateIncursion({ game, players, prevCensus }) {
    if (!game.active || game.census_revealed || game.current_round !== PIRATE_INCURSION_ROUND)
      return null;
    const far = players.filter((p) => p.region === "fareast");
    if (!far.length)
      return null;
    const census = new Map(prevCensus.map((c) => [c.player_id, c.population]));
    const pop = (p) => census.get(p.id) ?? null;
    const order = far.some((p) => pop(p) === null) ? null : [...far].sort((a, b) => pop(a) - pop(b) || b.civ_number - a.civ_number);
    return { order, mixed: mixesCardSets(players.map((p) => p.region)) };
  }
  var ORDER_RULE = `Lowest census from round ${PIRATE_INCURSION_ROUND - 1} first`;
  function renderPirateNote(state, playerId) {
    const event = pirateIncursion(state);
    if (!event)
      return "";
    const me = state.players.find((p) => p.id === playerId);
    const section = (body) => `<section class="civ-section event-note"><h3>Pirate Incursion</h3>${body}</section>`;
    const rule = "Move one pirate ship 1 step, to a coast where a player has tokens or a city. If none can, to a coast without. Each ship moves only once.";
    if (me?.region !== "fareast") {
      return section(`<p>Only with the Pirate Ships Expansion do you take part. ${ORDER_RULE}. ${rule}</p>`);
    }
    const i = event.order?.findIndex((p) => p.id === playerId) ?? -1;
    const turn = i < 0 ? `${ORDER_RULE}.` : `You are <strong>${i + 1}${ordinal(i + 1)}</strong> of ${event.order.length}${i > 0 ? `, after ${escapeHtml(event.order[i - 1].civ_name)}` : ""}.`;
    return section(`<p>${turn} ${rule}</p><small>Before the census. ${i < 0 ? "" : `${ORDER_RULE}.`}${event.mixed ? " With the Pirate Ships Expansion, West and East take part too." : ""}</small>`);
  }

  // src/shared/calamity-panel.ts
  var KIND_LABEL = {
    minor: "Tradeable",
    "non-tradeable": "Non tradeable",
    tradeable: "Tradeable"
  };
  var mark = (effect) => `<span class="cal-mark" aria-label="${effect === "help" ? "helps" : "hurts"}">${effect === "help" ? "＋" : "−"}</span>`;
  var cardName = (id) => escapeHtml(ADVANCE_BY_ID.get(id)?.name ?? id);
  function roleLines(cal, role, held) {
    const r = roleResult(cal, role, held);
    if (!r)
      return "";
    const roles = rolesOf(cal);
    const label = role === "primary" ? "Primary victim" : `Secondary victims <span class="cal-who">(${escapeHtml(roles.secondary.who)})</span>`;
    if (r.immune) {
      return `<p class="cal-role"><span class="cal-role-name">${label}:</span> <span class="cal-help">You can’t be picked (${cardName(r.immune)}).</span></p>`;
    }
    const calc = r.changes.length ? ` <span class="cal-calc">${r.base}${r.changes.map((c) => ` <span class="cal-${c.effect}">${c.delta > 0 ? "+" : "−"}${Math.abs(c.delta)} ${cardName(c.card)}</span>`).join("")}</span>` : "";
    return `<p class="cal-role"><span class="cal-role-name">${label}:</span> ${escapeHtml(r.text)}${calc}</p>` + r.notes.map(({ card, e }) => `<p class="cal-role-note cal-${e.effect}">${mark(e.effect)}<span><strong>${cardName(card)}:</strong> ${escapeHtml(e.text)}</span></p>`).join("");
  }
  function renderRoles(cal, held) {
    const roles = rolesOf(cal);
    return `<div class="cal-roles"><p class="cal-result-head">Your result</p>` + roleLines(cal, "primary", held) + roleLines(cal, "secondary", held) + (roles?.others ? `<p class="cal-role"><span class="cal-role-name">Other players:</span> ${escapeHtml(roles.others)}</p>` : "") + (roles?.beneficiary ? `<p class="cal-role"><span class="cal-role-name">Beneficiary:</span> ${escapeHtml(roles.beneficiary[0].toUpperCase() + roles.beneficiary.slice(1))}</p>` : "") + `</div>`;
  }
  function heldMarks(cal, held, region) {
    const mine = cardsFor(cal, region).filter((c) => held.has(c.id)).map((c) => c.e.effect);
    return ["help", "hurt"].filter((f) => mine.includes(f)).map((f) => `<span class="cal-check cal-check-${f}" aria-label="your cards ${f === "help" ? "help" : "hurt"}">✓</span>`).join("");
  }
  function cardsFor(cal, region) {
    const out = [];
    for (const card of advancesFor(region)) {
      for (const e of cardCalamities(card.id)) {
        if (affects(e, cal))
          out.push({ id: card.id, e });
      }
    }
    return [...out.filter((c) => c.e.effect === "help"), ...out.filter((c) => c.e.effect === "hurt")];
  }
  function renderCalamityReference(heldIds, playerCount, open = new Set, region, regions = []) {
    const held = new Set(heldIds);
    const own = calamitiesFor(region);
    const mixed = mixesCardSets(regions);
    const item = (cal) => {
      const mods = cardsFor(cal, region).map(({ id, e }) => `<li class="cal-${e.effect}${held.has(id) ? " cal-held" : ""}">` + mark(e.effect) + `<span><span class="cal-mod-card">${cardName(id)}:</span> ${escapeHtml(e.text)}${mixed && id === "spiritual-guidance" && cal.name === "Regression" ? ` ${escapeHtml(SILK_ROAD_NOTES[id])}` : ""}</span>` + (held.has(id) ? '<span class="cal-check" aria-label="you hold this card">✓</span>' : "") + `</li>`).join("");
      return `<details class="cal-ref-item" data-calamity="${escapeHtml(cal.name)}"${open.has(cal.name) ? " open" : ""}>` + `<summary><span class="cal-stack">${cal.stack}</span><span class="cal-ref-name">${escapeHtml(cal.name)}</span>${heldMarks(cal, held, region)}` + `<span class="cal-kind cal-kind-${cal.kind}">${KIND_LABEL[cal.kind]}</span></summary>` + cal.text.map((t) => `<p class="cal-chart">${escapeHtml(t)}</p>`).join("") + (mods ? `<ul class="cal-mods">${mods}</ul>` : "") + renderRoles(cal, held) + `</details>`;
    };
    const list = (title, cals) => `<h4>${title}</h4><div class="cal-ref-list">${cals.map(item).join("")}</div>`;
    const minors = minorCalamitiesInPlay(playerCount);
    const major = list("Major calamities", own.filter((c) => c.kind !== "minor"));
    const traded = mixed ? list(`Traded from ${region === "fareast" ? "West or East" : `the ${BLOCK_LABEL.fareast}`}`, calamitiesFor(region === "fareast" ? "west" : "fareast").filter((c) => c.kind === "tradeable" || c.kind === "minor" && minors).filter((c) => !own.some((o) => o.name === c.name))) : "";
    return minors ? list("Minor calamities", own.filter((c) => c.kind === "minor")) + major + traded : major + traded + `<p class="cal-none">Minor calamities are not used with ${playerCount} players, only with 9–11 or 15 and up.</p>`;
  }

  // src/client/civ.ts
  var civEl = document.getElementById("civ-content");
  if (civEl) {
    let bindCensus = function() {
      const submitBtn = document.getElementById("submit-census");
      const popInput = document.getElementById("pop-input");
      if (!submitBtn || !popInput)
        return;
      submitBtn.addEventListener("click", async () => {
        let value = parseInt(popInput.value, 10);
        if (isNaN(value)) {
          popInput.focus();
          return;
        }
        if (value < 0)
          value = 55 + value;
        if (value < 1 || value > 55) {
          popInput.focus();
          return;
        }
        popInput.value = String(value);
        submitBtn.disabled = true;
        const res = await mettPost(`/api/players/${playerId}/census`, { population: value });
        submitBtn.disabled = false;
        if (res.ok)
          mettFlash(submitBtn.closest(".civ-section"));
      });
      popInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter")
          submitBtn.click();
      });
    }, bindCity = function() {
      const cityInput = document.getElementById("city-input");
      const cityBtn = document.getElementById("submit-city");
      if (!cityInput || !cityBtn)
        return;
      if (cityInput.dataset.serverValue !== "") {
        cityInput.value = cityInput.dataset.serverValue;
      }
      document.getElementById("city-dec")?.addEventListener("click", () => {
        const cur = parseInt(cityInput.value, 10);
        const next = isNaN(cur) ? 0 : cur - 1;
        if (next >= 0)
          cityInput.value = String(next);
      });
      document.getElementById("city-inc")?.addEventListener("click", () => {
        const cur = parseInt(cityInput.value, 10);
        const next = isNaN(cur) ? 0 : cur + 1;
        if (next <= 9)
          cityInput.value = String(next);
      });
      cityBtn.addEventListener("click", async () => {
        const value = parseInt(cityInput.value, 10);
        if (isNaN(value) || value < 0 || value > 9)
          return;
        cityBtn.disabled = true;
        const res = await mettPost(`/api/players/${playerId}/city-count`, { city_count: value });
        cityBtn.disabled = false;
        if (res.ok)
          mettFlash(cityBtn.closest(".civ-section"));
      });
    }, bindTabs = function() {
      const tabs = Array.from(document.querySelectorAll(".civ-tab"));
      const show = (tab, focus = false) => {
        for (const t of tabs) {
          const on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          const panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel)
            panel.hidden = !on;
        }
        if (focus)
          tab.focus();
        history.replaceState(null, "", `#${tab.id.replace("tab-btn-", "")}`);
      };
      for (const t of tabs) {
        t.addEventListener("click", () => show(t));
        t.addEventListener("keydown", (e) => {
          const i = tabs.indexOf(t);
          const next = e.key === "ArrowRight" ? tabs[(i + 1) % tabs.length] : e.key === "ArrowLeft" ? tabs[(i + tabs.length - 1) % tabs.length] : null;
          if (next) {
            e.preventDefault();
            show(next, true);
          }
        });
      }
      const fromHash = document.getElementById(`tab-btn-${location.hash.slice(1)}`);
      if (fromHash && tabs.includes(fromHash))
        show(fromHash);
    }, bindCards = function() {
      const picker = document.getElementById("adv-picker");
      if (!picker)
        return;
      bindPicker(picker, {
        playerId: () => playerId,
        held: () => lastState?.advances[playerId] ?? [],
        round: () => lastState?.game.current_round ?? 0,
        rerender: () => {
          if (lastState)
            syncPicker(lastState.advances[playerId] ?? [], lastState.game);
        },
        drafts: choiceDrafts
      });
      const bar = document.querySelector(".adv-sort");
      bar?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-card-sort]");
        const sort = btn?.dataset.cardSort;
        if (!isCardSort(sort))
          return;
        if (sort === cardSort && isReversible(sort))
          cardDir = cardDir === "asc" ? "desc" : "asc";
        else {
          cardSort = sort;
          cardDir = DEFAULT_DIR[sort];
        }
        try {
          localStorage.setItem(CARD_SORT_KEY, `${cardSort}:${cardDir}`);
        } catch {}
        showCardSort();
        if (lastState)
          syncPicker(lastState.advances[playerId] ?? [], lastState.game);
      });
      showCardSort();
    }, showCardSort = function() {
      document.querySelectorAll("[data-card-sort]").forEach((b) => {
        const sort = b.dataset.cardSort;
        const [label, title] = sortLabel(sort, sort === cardSort ? cardDir : DEFAULT_DIR[sort]);
        b.setAttribute("aria-pressed", String(sort === cardSort));
        b.textContent = label;
        b.title = title;
      });
    }, bindMov = function() {
      const movBtn = document.getElementById("mov-toggle");
      if (!movBtn)
        return;
      movBtn.addEventListener("click", async () => {
        if (movBtn.disabled)
          return;
        movBtn.disabled = true;
        const res = await mettPost(`/api/players/${playerId}/move`);
        if (!res.ok)
          movBtn.disabled = false;
      });
    }, renderFromState = function(state) {
      if (!state?.game || !state?.players)
        return;
      lastState = state;
      const player = state.players.find((p) => p.id === playerId);
      if (!player) {
        location.reload();
        return;
      }
      if (String(state.game.active) !== civEl.dataset.gameActive) {
        location.reload();
        return;
      }
      const census = state.census.find((c) => c.player_id === playerId) ?? null;
      const game = state.game;
      const expert = game.expert === 1;
      const revealed = game.census_revealed === 1;
      const citiesPhase = game.cities_phase === 1;
      const submitted = census != null && census.population != null;
      const cityCountSubmitted = census != null && census.city_count != null;
      const roundEl = document.getElementById("census-round");
      if (roundEl)
        roundEl.textContent = String(game.current_round);
      const eventNote = document.getElementById("event-note");
      if (eventNote)
        eventNote.innerHTML = renderPirateNote(state, playerId);
      syncSummary(player, census, game);
      syncCensus(player, census, submitted, revealed, citiesPhase, state);
      syncCity(census, cityCountSubmitted, citiesPhase, revealed);
      syncPicker(state.advances[playerId] ?? [], game);
      const overview = document.getElementById("adv-overview");
      if (overview)
        overview.innerHTML = renderCardOverview(state.advances[playerId] ?? [], game.current_round, !game.active ? undefined : { level: player.ast_level, civNumber: player.civ_number, expert, playerCount: player.player_count, region: player.region }, startingCredits(player.player_count));
      syncCalamities(cardsInEffect(state.advances[playerId] ?? [], game), player, state.players);
      syncAst(player, census, game, state, expert);
    }, syncCalamities = function(heldIds, player, players) {
      rerenderKeepingOpen("cal-ref", "calamity", (open) => renderCalamityReference(heldIds, players.length, open, player.region, players.map((p) => p.region)));
    }, syncSummary = function(player, census, game) {
      const el = document.getElementById("civ-summary");
      if (el)
        el.outerHTML = renderCivSummary(player, playerTotalVp(player, game.active ? null : census?.city_count));
    }, syncPicker = function(held, game) {
      const focused = document.activeElement?.dataset?.advance;
      const me = lastState?.players.find((p) => p.id === playerId);
      rerenderKeepingOpen("adv-picker", "advanceRef", (open) => renderCardList(held, game.current_round, {
        canBuy: game.cities_phase === 1,
        drafts: choiceDrafts,
        sort: cardSort,
        dir: cardDir,
        open,
        over: !game.active,
        startCredits: startingCredits(lastState?.players.length ?? 0),
        confirmed: me?.cards_confirmed ?? 0,
        region: me?.region,
        freeCard: lastState && freeCardOffer(playerId, lastState.players, lastState.advances, game.current_round),
        mixed: mixesCardSets((lastState?.players ?? []).map((p) => p.region))
      }));
      if (focused)
        document.querySelector(`#adv-picker [data-advance="${focused}"]`)?.focus();
    }, rerenderKeepingOpen = function(id, key, render) {
      const el = document.getElementById(id);
      if (!el)
        return;
      const open = new Set(Array.from(el.querySelectorAll("details[open]"), (d) => d.dataset[key] ?? ""));
      el.innerHTML = render(open);
    }, syncCensus = function(player, census, submitted, revealed, citiesPhase, state) {
      const formEl = document.getElementById("census-form");
      if (!formEl)
        return;
      const popInputEl = document.getElementById("pop-input");
      if (popInputEl)
        popInputEl.disabled = citiesPhase;
      const submitBtn = document.getElementById("submit-census");
      if (submitBtn)
        submitBtn.disabled = citiesPhase;
      const movRow = formEl.querySelector(".mov-row");
      if (movRow)
        movRow.hidden = citiesPhase;
      const movBtn = document.getElementById("mov-toggle");
      if (movBtn) {
        const moved = !!census?.moved;
        movBtn.disabled = !revealed;
        movBtn.classList.toggle("mov-on", moved);
        movBtn.classList.toggle("mov-off", !moved);
        movBtn.textContent = moved ? "✓ Units moved — neighbours can start" : "⊙ Mark units moved";
        const movHint = formEl.querySelector(".mov-hint");
        if (movHint) {
          movHint.textContent = revealed ? "Let your neighbours know your units are placed." : "Available once the census is revealed.";
        }
      }
      const statusEl = formEl.querySelector(".census-submitted, .census-pending");
      if (statusEl) {
        if (submitted) {
          statusEl.className = "census-submitted";
          statusEl.innerHTML = "✓ Submitted: <strong>" + escapeHtml(String(census.population)) + "</strong>";
        } else {
          statusEl.className = "census-pending";
          statusEl.textContent = "Not yet submitted";
        }
      }
      const popInput = document.getElementById("pop-input");
      if (popInput && document.activeElement !== popInput) {
        popInput.value = submitted ? String(census.population) : "";
      }
      const hint = formEl.querySelector(".census-hint");
      if (!submitted && !hint) {
        const row = formEl.querySelector(".census-input-row");
        if (row) {
          const h = document.createElement("small");
          h.className = "census-hint";
          h.textContent = "Tip: -27 = 28 tokens remaining";
          row.after(h);
        }
      } else if (submitted && hint) {
        hint.remove();
      }
      const existing = formEl.querySelector(".move-order");
      if (revealed && submitted) {
        const playersWithCensus = state.players.map((p) => ({
          ...p,
          census: state.census.find((c) => c.player_id === p.id) ?? null
        }));
        const sorted = sortCensusOrder(playersWithCensus);
        const pos = sorted.findIndex((p) => p.id === player.id) + 1;
        const html = `You move <strong>${pos}${ordinal(pos)}</strong> of ${sorted.length} this round.`;
        if (existing)
          existing.innerHTML = html;
        else {
          const p = document.createElement("p");
          p.className = "move-order";
          p.innerHTML = html;
          formEl.appendChild(p);
        }
      } else if (existing) {
        existing.remove();
      }
    }, syncCity = function(census, submitted, citiesPhase, revealed) {
      const phaseEl = document.querySelector(".phase-hint");
      if (phaseEl) {
        phaseEl.textContent = citiesPhase ? "Enter your cities after special abilities and the city support check. This count decides your A.S.T. move." : "Enter city count before buying trade cards. You will re‑enter after calamities resolve.";
      }
      const phaseBadge = document.querySelector(".phase-badge");
      if (phaseBadge) {
        phaseBadge.textContent = citiesPhase ? "Phase 2 of 2 — post-calamity" : "Phase 1 of 2 — pre-trade";
      }
      const cityInput = document.getElementById("city-input");
      if (!cityInput)
        return;
      const formEl = cityInput.closest(".census-form");
      if (!formEl)
        return;
      const statusEl = formEl.querySelector(".census-submitted, .census-pending");
      if (statusEl) {
        if (submitted) {
          statusEl.className = "census-submitted";
          statusEl.innerHTML = "✓ Cities: <strong>" + escapeHtml(String(census.city_count)) + "</strong>";
        } else {
          statusEl.className = "census-pending";
          statusEl.textContent = "Not yet entered";
        }
      }
      if (document.activeElement !== cityInput && submitted) {
        cityInput.value = String(census.city_count);
      }
      cityInput.dataset.serverValue = submitted ? String(census.city_count) : "";
      cityInput.disabled = !revealed;
      for (const id of ["city-dec", "city-inc", "submit-city"]) {
        const el = document.getElementById(id);
        if (el)
          el.disabled = !revealed;
      }
      const cityHint = formEl.querySelector(".city-hint");
      if (cityHint)
        cityHint.hidden = revealed;
    }, syncAst = function(player, census, game, state, expert) {
      const sec = document.querySelector(".ast-section");
      if (!sec)
        return;
      sec.innerHTML = buildAstSectionInner(player, census, game, state, expert);
    }, computeLbInfo = function(player, state) {
      const game = state.game;
      const censusByPlayer = new Map(state.census.map((c) => [c.player_id, c.city_count ?? 0]));
      const finalRanking = !game.active;
      const cityVp = (p) => game.active ? 0 : censusByPlayer.get(p.id) ?? 0;
      const sorted = [...state.players].sort((a, b) => compareScores(makeScoreEntry(a, cityVp(a)), makeScoreEntry(b, cityVp(b)), finalRanking));
      const idx = sorted.findIndex((p) => p.id === player.id);
      if (idx === -1)
        return { pos: 1, tied: false, resolved: false };
      const myScore = makeScoreEntry(player, cityVp(player));
      let groupStart = idx;
      while (groupStart > 0 && sameScoreGroup(makeScoreEntry(sorted[groupStart - 1], cityVp(sorted[groupStart - 1])), myScore, finalRanking))
        groupStart--;
      let groupEnd = idx;
      while (groupEnd + 1 < sorted.length && sameScoreGroup(myScore, makeScoreEntry(sorted[groupEnd + 1], cityVp(sorted[groupEnd + 1])), finalRanking))
        groupEnd++;
      const tied = groupEnd > idx || idx > groupStart;
      const resolved = tied && sorted.slice(groupStart, groupEnd + 1).every((p) => p.rank_order !== 0);
      const pos = resolved ? idx + 1 : groupStart + 1;
      return { pos, tied, resolved };
    }, buildAstSectionInner = function(player, census, game, state, expert) {
      const cityCount = census ? census.city_count : null;
      const prevCityCount = state.prevCensus?.find((c) => c.player_id === player.id)?.city_count ?? null;
      const legendCityCount = cityCount ?? prevCityCount;
      const lb = computeLbInfo(player, state);
      const finalRank = game.active === 0 && game.started_at ? lb.pos : null;
      const lbValue = (lb.tied && !lb.resolved ? "=" : "") + lb.pos + ordinal(lb.pos);
      const totalVp = playerTotalVp(player, game.active ? null : cityCount);
      const lia = player.late_iron_age_bonus ? `<div class="ast-current lia-bonus-row"><span class="ast-level-label">LIA bonus:</span> <span class="lia-bonus-chip">★ +5 VP at game end</span></div>` : "";
      const curIdx = AST_LEVELS.indexOf(player.ast_level);
      const nextLevel = curIdx >= 0 ? AST_LEVELS[curIdx + 1] ?? null : null;
      const stoneEnd = getCivAstProfile(player.civ_number, expert, player.player_count).stoneEnd;
      let middle = "";
      if (nextLevel !== null && game.active) {
        const effectiveCities = legendCityCount != null ? legendCityCount + (player.wonder ? 1 : 0) : null;
        const inStoneAge = player.ast_level <= stoneEnd;
        if (expert && effectiveCities === 0 && !inStoneAge && curIdx > 0) {
          const regressLevel = AST_LEVELS[curIdx - 1] ?? 0;
          middle = `<div class="ast-next req-not-met">
          <h4>To advance to ${nextLevel}:</h4>
          <p class="ast-warn-regress">⚠ 0 cities — will regress to ${regressLevel} next round</p>
        </div>`;
        } else {
          const advReq = getAdvanceRequirement(player, expert);
          middle = renderRequirementBlock(player, { city_count: legendCityCount }, advReq, effectiveCities, nextLevel);
        }
      } else {
        if (finalRank === 1)
          middle = '<p class="ast-complete">\uD83E\uDD47 Gold!</p>';
        else if (finalRank === 2)
          middle = '<p class="ast-complete">\uD83E\uDD48 Silver!</p>';
        else if (finalRank === 3)
          middle = '<p class="ast-complete">\uD83E\uDD49 Bronze!</p>';
        else if (nextLevel === null)
          middle = '<p class="ast-complete">Maximum A.S.T. position reached!</p>';
      }
      const bar = renderAstBar(player, expert);
      return `
      <div class="ast-current">
        <span class="ast-level-label">Leaderboard position:</span>
        <span class="ast-level-value">${lbValue}</span>
        <span class="ast-era">of ${state.players.length}</span>
      </div>
      <div class="ast-current">
        <span class="ast-level-label">Total VP:</span>
        <span class="ast-level-value">${totalVp}</span>
      </div>
      ${lia}
      ${middle}
      ${bar}
      <ul class="ab-legend ast-req-legend">${renderAgeRequirementsList(player, legendCityCount, expert)}</ul>
    `;
    }, renderRequirementBlock = function(player, census, advReq, effectiveCities, nextLevelNum) {
      if (!advReq) {
        return `<div class="ast-next">
        <h4>To advance to ${nextLevelNum}:</h4>
        <p class="ast-req-text">None</p>
      </div>`;
      }
      if (advReq.impossible) {
        return `<div class="ast-next">
        <h4>To advance to ${nextLevelNum}:</h4>
        <p class="ast-req-text">N/A</p>
      </div>`;
      }
      const cityCount = census ? census.city_count : null;
      const rows = [];
      let allMet = true;
      if (advReq.cities > 0) {
        const meetsCities = effectiveCities != null ? effectiveCities >= advReq.cities : null;
        if (meetsCities === null) {
          rows.push(`<span class="req-row req-unknown">? ${advReq.cities} cities <span class="req-have">(not yet submitted)</span></span>`);
        } else {
          const note = player.wonder && cityCount != null && effectiveCities != null && cityCount < effectiveCities ? `${cityCount} + ★` : `${effectiveCities}`;
          rows.push(`<span class="req-row${meetsCities ? " req-ok" : " req-fail"}">${meetsCities ? "✓" : "✗"} ${advReq.cities} cities <span class="req-have">(you have ${note})</span></span>`);
          if (!meetsCities)
            allMet = false;
        }
      }
      if (advReq.advCount !== undefined) {
        const haveAdv = advancesOfTier(player, advReq.advTier);
        const meetsAdv = haveAdv >= advReq.advCount;
        if (!meetsAdv)
          allMet = false;
        const tierLabel = advReq.advTier === "cheap" ? " cheap (<100)" : advReq.advTier === "medium" ? " mid (≥100)" : advReq.advTier === "expensive" ? " expensive (≥200)" : "";
        rows.push(`<span class="req-row${meetsAdv ? " req-ok" : " req-fail"}">${meetsAdv ? "✓" : "✗"} ${advReq.advTier === "cheap" && advReq.advCount === cheapCardCount(player.region) ? `all ${advReq.advCount}` : advReq.advCount} advances${tierLabel} <span class="req-have">(you have ${haveAdv})</span></span>`);
      }
      if (advReq.advVpTotal !== undefined) {
        const meets = player.adv_points >= advReq.advVpTotal;
        if (!meets)
          allMet = false;
        rows.push(`<span class="req-row${meets ? " req-ok" : " req-fail"}">${meets ? "✓" : "✗"} ${advReq.advVpTotal} VP in advances <span class="req-have">(you have ${player.adv_points})</span></span>`);
      }
      if (advReq.totalVp !== undefined) {
        const meets = player.adv_points >= advReq.totalVp;
        if (!meets)
          allMet = false;
        rows.push(`<span class="req-row${meets ? " req-ok" : " req-fail"}">${meets ? "✓" : "✗"} ${advReq.totalVp} total VP <span class="req-have">(you have ${player.adv_points})</span></span>`);
      }
      const borderClass = rows.length ? allMet ? " req-all-ok" : " req-not-met" : "";
      const body = rows.length ? `<div class="ast-req-status">${rows.join("")}</div>` : `<p class="ast-req-text">None</p>`;
      return `<div class="ast-next${borderClass}">
      <h4>To advance to ${nextLevelNum}:</h4>
      ${body}
    </div>`;
    }, renderAstBar = function({ ast_level: currentLevel, region }, expert) {
      const filtered = boardLevels(expert);
      const N = filtered.length;
      const nodes = filtered.map((l) => {
        const cls = l === currentLevel ? "ast-node active" : l < currentLevel ? "ast-node past" : "ast-node future";
        const label = l === 0 ? "S" : l;
        return `<div class="${cls}" title="${astNodeTitle(l, expert, region)}">${label}</div>`;
      }).join("");
      const existing = document.querySelector(".ast-bar-wrap .ast-progress-grid");
      if (existing) {
        const labels = Array.from(existing.children).filter((el) => el.classList.contains("ast-age-label")).map((el) => el.outerHTML).join("");
        const cols = existing.style.gridTemplateColumns || `repeat(${N},minmax(0,1fr))`;
        return `<div class="ast-bar-wrap"><div class="ast-progress-grid" style="grid-template-columns:${cols}">${labels}${nodes}</div></div>`;
      }
      return `<div class="ast-bar-wrap"><div class="ast-progress-grid" style="grid-template-columns:repeat(${N},minmax(0,1fr))">${nodes}</div></div>`;
    };
    const playerId = Number(civEl.dataset.playerId) || window.PLAYER_ID;
    const choiceDrafts = new Map;
    const CARD_SORT_KEY = "mett.cardSort";
    let cardSort = "group";
    let cardDir = "asc";
    try {
      const [sort, dir] = (localStorage.getItem(CARD_SORT_KEY) ?? "").split(":");
      if (isCardSort(sort)) {
        cardSort = sort;
        cardDir = isSortDir(dir) && isReversible(sort) ? dir : DEFAULT_DIR[sort];
      }
    } catch {}
    bindTabs();
    bindCensus();
    bindCity();
    bindCards();
    bindMov();
    window.addEventListener("mett:my-state", (e) => {
      try {
        renderFromState(e.detail);
      } catch (err) {
        console.error("[civ.ts] renderFromState failed", err);
      }
    });
    let lastState = null;
  }
})();
