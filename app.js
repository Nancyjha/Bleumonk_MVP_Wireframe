/* BleuMonk wireframe - app engine (reshape v2).
   Built in chunks. Config + helpers first; screens/router appended below. */
(function () {
  'use strict';

  var D = window.BLEUMONK_DATA;
  var PLIST = D.order;
  var P = D.personas;

  /* ---------- new taxonomy: company CATEGORIES (multi-select) ----------
     Each category = example companies (subtext) + multi-criteria profile
     (incl. technology/tools) + which rubric dimensions it weights up. */
  var CATS = {
    consulting: [
      { id: 'mbb', name: 'Elite Strategy (MBB)', examples: ['McKinsey', 'BCG', 'Bain'], comp: 'Top',
        crit: { style: 'Interviewer- & candidate-led cases + serious fit (PEI)', tech: 'Low\u2013mid (structure over modeling)', timing: 'On-cycle: fall FT / winter interns', work: 'Strategy', visa: 'Often sponsors', stack: 'Excel, PowerPoint; light tooling', select: 'Extreme' },
        emphasis: ['structure', 'judgment', 'presence'] },
      { id: 't2', name: 'Tier-2 / Boutique Strategy', examples: ['Strategy&', 'Oliver Wyman', 'L.E.K.', 'Kearney'], comp: 'High',
        crit: { style: 'Candidate-led cases, analytics-heavy', tech: 'Mid', timing: 'On-cycle + rolling', work: 'Strategy', visa: 'Varies', stack: 'Excel, PowerPoint, some analytics', select: 'Very high' },
        emphasis: ['structure', 'quant', 'comms'] },
      { id: 'big4', name: 'Big-4 & Advisory', examples: ['Deloitte S&O', 'EY-Parthenon', 'PwC', 'KPMG'], comp: 'Strong',
        crit: { style: 'Behavioral-heavy + lighter cases', tech: 'Mid', timing: 'Rolling + campus', work: 'Strategy \u2192 implementation', visa: 'Often sponsors', stack: 'Excel, PowerPoint, domain tools', select: 'High' },
        emphasis: ['comms', 'judgment', 'quant'] },
      { id: 'impl', name: 'Specialist / Implementation', examples: ['Accenture', 'IBM'], comp: 'Mid',
        crit: { style: 'Fit + scenario, domain-specific', tech: 'Mid\u2013high (tech-enabled)', timing: 'Rolling', work: 'Implementation, tech-enabled', visa: 'Often sponsors', stack: 'Cloud, data & delivery tooling', select: 'Selective' },
        emphasis: ['comms', 'quant'] }
    ],
    finance: [
      { id: 'bb', name: 'Bulge-Bracket IB', examples: ['Goldman Sachs', 'Morgan Stanley', 'JPMorgan'], comp: 'Top',
        crit: { style: 'Rapid-fire technicals + fit', tech: 'High', timing: 'On-cycle: junior-summer', work: 'Advisory / execution', visa: 'Often sponsors', stack: 'Excel modeling, FactSet', select: 'Extreme' },
        emphasis: ['technical', 'comms'] },
      { id: 'eb', name: 'Elite Boutique IB', examples: ['Evercore', 'Centerview', 'PJT', 'Lazard'], comp: 'Top',
        crit: { style: 'Deep technicals + deal fluency', tech: 'Very high', timing: 'On-cycle, earlier', work: 'M&A / restructuring advisory', visa: 'Varies', stack: 'Excel, LBO/DCF models', select: 'Extreme' },
        emphasis: ['valuation', 'technical', 'modeling'] },
      { id: 'mm', name: 'Middle-Market IB', examples: ['Jefferies', 'Houlihan Lokey', 'William Blair'], comp: 'High',
        crit: { style: 'Technicals + why-firm', tech: 'High', timing: 'Rolling + on-cycle', work: 'M&A, capital markets', visa: 'Varies', stack: 'Excel modeling', select: 'High' },
        emphasis: ['technical', 'commercial', 'comms'] },
      { id: 'pe', name: 'Private Equity', examples: ['Blackstone', 'KKR', 'MM funds'], comp: 'Top',
        crit: { style: 'LBO modeling + investment judgment', tech: 'Very high', timing: 'On-cycle (Mar\u2013Apr) + off-cycle', work: 'Investing / diligence', visa: 'Rarely sponsors', stack: 'Excel, LBO models, data rooms', select: 'Extreme' },
        emphasis: ['modeling', 'valuation', 'commercial'] },
      { id: 'hf', name: 'Hedge Fund / Public Markets', examples: ['Citadel', 'Point72'], comp: 'Top',
        crit: { style: 'Stock pitch + market view', tech: 'High', timing: 'Rolling', work: 'Investing (public)', visa: 'Varies', stack: 'Excel, market data, some Python', select: 'Extreme' },
        emphasis: ['commercial', 'valuation', 'comms'] }
    ],
    entrepreneur: [
      { id: 'accel', name: 'Accelerator', examples: ['Y Combinator', 'Techstars'], comp: '\u2014',
        crit: { style: 'Clarity + growth + default-alive', tech: 'Varies', timing: 'Batch cycles', work: 'Build', visa: 'N/A', stack: 'Your product stack', select: 'Extreme' },
        emphasis: ['problem', 'narrative'] },
      { id: 'seed', name: 'Seed VC', examples: ['Seed funds'], comp: '\u2014',
        crit: { style: 'Market, wedge, why-now', tech: 'Varies', timing: 'Rolling', work: 'Build / raise', visa: 'N/A', stack: 'Your product stack', select: 'Very high' },
        emphasis: ['fmfit', 'investorqa'] },
      { id: 'angel', name: 'Angel / Pre-seed', examples: ['Angels'], comp: '\u2014',
        crit: { style: 'Evidence of a real problem + pull', tech: 'Varies', timing: 'Rolling', work: 'Build', visa: 'N/A', stack: 'Your product stack', select: 'High' },
        emphasis: ['problem', 'traction'] }
    ]
  };
  var CRITLABELS = { style: 'Interview style', tech: 'Technical intensity', comp: 'Comp band', select: 'Selectivity', timing: 'Process timing', work: 'Work type', visa: 'Sponsorship', stack: 'Technology / tools' };
  var COMP_RANK = { 'Top': 4, 'High': 3, 'Strong': 2, 'Mid': 1, '\u2014': 0 };

  /* ---------- frameworks (auto-recommended per question type) ---------- */
  function fw(name, why, sections) { return { name: name, why: why, sections: sections }; }
  function sec(name, overview, time) { return { name: name, overview: overview, time: time }; }
  var FW = {
    consulting: {
      opening: fw('Issue Tree (MECE)', 'Isolates the drivers before you dive in.', [sec('Clarify', 'Restate the objective and the metric that defines success.', '15s'), sec('Structure', 'Break the problem into 3\u20134 MECE buckets.', '45s'), sec('Hypothesis', 'State the first branch you would test and why.', '20s')]),
      sizing: fw('Bottoms-up Estimation', 'A defensible number beats a big top-down guess.', [sec('Approach', 'Pick one clear estimation path.', '15s'), sec('Assumptions', 'State each assumption and round sensibly.', '40s'), sec('Calculate', 'Work it step by step.', '40s'), sec('Sanity-check', 'Is the number reasonable? What is it used for?', '20s')]),
      profit: fw('Profit Tree', 'Splits profit into revenue and cost drivers fast.', [sec('Clarify', 'Confirm the profit metric and the drop.', '15s'), sec('Split', 'Revenue vs cost, then one level deeper.', '45s'), sec('Drill', 'Chase the branch that moves the answer; do the math.', '60s'), sec('Recommend', 'Answer-first + the biggest risk.', '20s')]),
      fullcase: fw('Case Flow', 'Structure \u2192 analyze \u2192 quantify \u2192 recommend.', [sec('Structure', 'Lay out a tailored, hypothesis-led structure.', '45s'), sec('Analyze', 'Prioritize the drivers that matter.', '60s'), sec('Quantify', 'Do the key math and interpret it.', '60s'), sec('Recommend', 'Take a clear stance with risks and next steps.', '30s')]),
      synth: fw('Answer-First (SCR)', 'Situation \u2192 Complication \u2192 Resolution, led by the answer.', [sec('Answer', 'Lead with the recommendation.', '15s'), sec('Reasons', 'Two or three supporting reasons.', '30s'), sec('Risk', 'Name the biggest risk.', '15s'), sec('Next step', 'One concrete next action.', '10s')]),
      fit: fw('STAR', 'Situation \u2192 Task \u2192 Action \u2192 Result, one specific story.', [sec('Situation', 'Set the scene briefly.', '20s'), sec('Task', 'What were you responsible for?', '15s'), sec('Action', 'What you personally did.', '40s'), sec('Result', 'Concrete, quantified outcome.', '20s')])
    },
    finance: {
      threestmt: fw('3-Statement Linkage', 'Follow the change through all three statements.', [sec('Income stmt', 'Start with the P&L impact after tax.', '20s'), sec('Cash flow', 'Follow the cash.', '30s'), sec('Balance sheet', 'Make it balance; confirm cash and equity.', '30s')]),
      dcf: fw('DCF', 'Project cash flows, discount, add terminal value.', [sec('Project FCF', 'Unlevered free cash flow, key drivers.', '30s'), sec('Discount', 'WACC and why that rate.', '25s'), sec('Terminal value', 'Gordon growth or exit multiple.', '25s'), sec('Bridge', 'Enterprise \u2192 equity value.', '20s')]),
      comps: fw('Comparable Analysis', 'Right peers, right multiple, explain the gap.', [sec('Peers', 'Pick genuinely comparable companies.', '20s'), sec('Multiple', 'Choose the multiple and why.', '25s'), sec('Gap', 'Explain premium/discount with growth, margin, risk.', '35s')]),
      lbo: fw('LBO Returns', 'Entry, leverage, value creation, exit.', [sec('Entry', 'Purchase price and equity check.', '20s'), sec('Leverage', 'Debt used and paydown.', '25s'), sec('Value creation', 'EBITDA growth + multiple + deleveraging.', '35s'), sec('Exit / MOIC', 'Exit equity vs entry equity.', '25s')]),
      techq: fw('Concept-first Answer', 'Direct answer, then the mechanism.', [sec('Direct answer', 'State it plainly and confidently.', '15s'), sec('Mechanism', 'Explain why it is true.', '30s'), sec('Example', 'One concrete example.', '15s')]),
      pitch: fw('Stock Pitch', 'Thesis you can defend in the room.', [sec('Thesis', 'Long/short and why now.', '25s'), sec('Why market is wrong', 'The misunderstood insight.', '30s'), sec('Catalyst', 'What proves you right in 6\u201312 months.', '20s'), sec('Valuation', 'What it is worth and how.', '25s'), sec('Risks', 'What would make you wrong.', '20s')]),
      behavioral: fw('STAR (deal-aware)', 'Structured story tied back to the firm.', [sec('Situation', 'Brief context.', '20s'), sec('Action', 'The decision and trade-offs you made.', '40s'), sec('Result', 'Outcome, quantified.', '20s'), sec('Why-firm tie', 'Connect it to the work you want.', '20s')])
    },
    entrepreneur: {
      oneliner: fw('Problem-first One-liner', 'Customer and pain before the clever wording.', [sec('Customer', 'Name the specific customer.', '15s'), sec('Pain', 'The painful, expensive problem.', '20s'), sec('What you do', 'How you solve it, plainly.', '20s')]),
      problemframe: fw('Customer Story', 'Tell it as one real person, not a market.', [sec('Who', 'The specific person.', '15s'), sec('Trigger', 'When the pain hit.', '20s'), sec('Workaround', 'What they did instead of you.', '20s'), sec('Gap', 'Why that is inadequate.', '20s')]),
      decklogic: fw('Bottoms-up Market', 'Customers \u00d7 price \u00d7 frequency beats a top-down number.', [sec('Unit', 'Define one paying customer.', '20s'), sec('Price', 'What they pay.', '15s'), sec('Frequency', 'How often.', '15s'), sec('Build-up', 'Roll it up credibly.', '25s')]),
      demo: fw('Magic-moment Demo', 'Lead with the moment they lean in.', [sec('Hook', 'The one thing that grabs them.', '15s'), sec('Core action', 'Show the core action.', '30s'), sec('Outcome', 'The result it produces.', '15s')]),
      investorqa: fw('Direct + Evidence', 'Address the concern, prove it, turn to strength.', [sec('Address', 'Answer the real concern head-on.', '20s'), sec('Evidence', 'Back it with a signal.', '25s'), sec('Turn', 'Reframe as a strength.', '15s')])
    }
  };
  var BANKFW = {
    consulting: { library: 'fullcase', fitbank: 'fit' },
    finance: { qbank: 'techq', pitch: 'pitch', behavioral: 'behavioral' },
    entrepreneur: { investorqa: 'investorqa' }
  };

  /* ---------- delivery / voice dimensions (spoken mode) ---------- */
  var DELIV = [
    { id: 'clarity', name: 'Clarity / articulation', def: 'Words are crisp and easy to follow.' },
    { id: 'pace', name: 'Pace & timing', def: 'Steady pace; finishes within the time box.' },
    { id: 'filler', name: 'Filler-word density', def: 'Few "um / like / you-know" fillers.' },
    { id: 'vocab', name: 'Vocabulary / precision', def: 'The right term for the idea; no vague filler.' },
    { id: 'signpost', name: 'Structure signposting', def: '"First\u2026 second\u2026 so\u2026" markers guide the listener.' },
    { id: 'modulation', name: 'Voice modulation / confidence', def: 'Tone conveys conviction, not monotone.' }
  ];

  /* ---------- runnable index (gym modules + library/runner bank items) ---------- */
  var RUN = {};
  PLIST.forEach(function (pid) {
    var p = P[pid]; RUN[pid] = {};
    p.practice.modules.forEach(function (m) { RUN[pid]['gym-' + m.id] = wrap(m, p.practice.label); });
    p.banks.forEach(function (b) {
      if (b.kind === 'library' || b.kind === 'runner') {
        b.items.forEach(function (it, i) { RUN[pid][b.id + '-' + i] = wrap(it, b.label); });
      }
    });
    p.diagnosticItems.forEach(function (it) { var d = dimById(pid, it.dim); RUN[pid]['diag-' + it.dim] = { label: (d ? d.name : it.dim) + ' warm-up', question: it.question, hint: '', scoredOn: [it.dim], source: 'Diagnostic' }; });
  });
  function wrap(it, source) { var o = {}; for (var k in it) o[k] = it[k]; o.source = source; return o; }

  /* ---------- UI state ---------- */
  var S = {
    cats: { consulting: ['mbb'], finance: ['bb'], entrepreneur: ['accel'] },
    mode: 'Structured',
    filter: { consulting: 'all', finance: 'all', entrepreneur: 'all' },
    sort: { consulting: 'rec', finance: 'rec', entrepreneur: 'rec' },
    diag: { diff: 'all', status: 'all', order: 'easy' },
    goal: {}
  };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function dedup(a) { var o = [], seen = {}; a.forEach(function (x) { if (!seen[x]) { seen[x] = 1; o.push(x); } }); return o; }
  function scaleOf(pid) { return P[pid].scale; }
  function lvlFor(pid, id) { var n = scaleOf(pid).length, str = pid + id, x = 0; for (var i = 0; i < str.length; i++) x = (x + str.charCodeAt(i)) % 97; return 1 + (x % n); }
  function selectedCats(pid) { var sel = S.cats[pid] || []; var out = CATS[pid].filter(function (c) { return sel.indexOf(c.id) >= 0; }); return out.length ? out : [CATS[pid][0]]; }
  function catEmph(pid) { var e = []; selectedCats(pid).forEach(function (c) { e = e.concat(c.emphasis || []); }); return dedup(e); }
  function catNames(pid) { return selectedCats(pid).map(function (c) { return c.name; }).join(' + '); }
  function dimById(pid, id) { var d = P[pid].rubric.dims; for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i]; return null; }
  function orderedDims(pid) { var e = catEmph(pid); return P[pid].rubric.dims.slice().sort(function (a, b) { return (e.indexOf(a.id) >= 0 ? 0 : 1) - (e.indexOf(b.id) >= 0 ? 0 : 1); }); }
  function practiceForDim(pid, dimId) { var m = RUN[pid]; for (var k in m) { if ((m[k].scoredOn || []).indexOf(dimId) >= 0) return { k: k, label: m[k].label }; } return null; }
  function bankById(pid, id) { var b = P[pid].banks; for (var i = 0; i < b.length; i++) if (b[i].id === id) return b[i]; return null; }
  function avgLevel(pid) { var d = P[pid].rubric.dims, s = 0; d.forEach(function (x) { s += lvlFor(pid, x.id); }); return s / d.length; }
  function baselineLabel(pid) { return scaleOf(pid)[Math.max(0, Math.round(avgLevel(pid)) - 1)]; }
  function fwFor(pid, runId) {
    var key;
    if (runId.indexOf('diag-') === 0) { var dm = runId.slice(5); return (DFRAME[pid] && DFRAME[pid][dm]) || fw('Structured Answer', 'A clear, logical structure.', [sec('Structure', 'Lay out your approach.', '20s'), sec('Answer', 'Work the problem.', '60s')]); }
    if (runId.indexOf('gym-') === 0) key = runId.slice(4);
    else key = (BANKFW[pid] || {})[runId.split('-')[0]];
    return (FW[pid] && FW[pid][key]) || fw('Structured Answer', 'A clear, logical structure.', [sec('Structure', 'Lay out your approach.', '20s'), sec('Answer', 'Work the problem.', '60s'), sec('Recommend', 'Answer-first + next step.', '20s')]);
  }
  function crumb(arr) { return arr.map(esc).join(' <span>/</span> '); }

  /* ================= shared UI components ================= */
  var WHY = {
    home: 'Every placement need for this track in one place. The map must be visible at a glance.',
    goal: 'Set the target in your own words. We convert it into a concrete objective and flag where it does not match a real placement.',
    diagnostic: 'Baseline first. Nothing can be personalized or benchmarked without measuring where you start.',
    readiness: 'The standout. Where you stand versus the level offer-holders reach in your target company categories.',
    plan: 'Turns the gaps from your index into an ordered sequence, aligned to your objective.',
    gym: 'Scored reps on real questions. Framework, mode and rubric are recommended toward your goal, and fully yours to change.',
    bank: 'Real, category-tagged questions to rehearse against the same rubric you are judged on.',
    mock: 'Human judgment on what AI cannot score - composure, nuance, presence - on the same rubric.',
    outcomes: 'Closes the loop and builds verified proof, the asset that makes readiness claims credible.',
    rubric: 'Read exactly how you are scored before you commit, and how each company category re-weights it.'
  };

  function topbar(active) {
    return '<div class="top">'
      + '<a class="logo" href="#/origin">\u25D2 BleuMonk</a>'
      + '<div class="ptabs">'
      + PLIST.map(function (pid) { return '<a class="ptab' + (pid === active ? ' on' : '') + '" href="#/t/' + pid + '/home">' + esc(P[pid].label) + '</a>'; }).join('')
      + '<a class="ptab' + (active === '__admin' ? ' on' : '') + '" href="#/admin">Admin</a>'
      + '</div>'
      + '<div class="top-actions">'
      + '<a class="navlink' + (active === '__map' ? ' on' : '') + '" href="#/map">Screen Map</a>'
      + '</div>'
      + '</div>';
  }

  function railItems(pid) {
    var p = P[pid];
    var list = [['home', 'One-Stop Map'], ['goal', 'Set Goal'], ['diagnostic', 'Diagnostic'], ['readiness', 'Offer-Readiness Index \u2605'], ['plan', 'Prep Plan'], ['gym', p.practice.label]];
    p.banks.forEach(function (b) { list.push(['bank/' + b.id, b.label]); });
    list.push(['mock', p.mockLabel], ['outcomes', 'Outcomes'], ['rubric', 'Rubric & Transparency']);
    return list;
  }
  function rail(pid, cur) {
    return '<div class="rail">' + railItems(pid).map(function (it) {
      return '<a class="rlink' + (cur === it[0] ? ' on' : '') + '" href="#/t/' + pid + '/' + it[0] + '">' + esc(it[1]) + '</a>';
    }).join('') + '</div>';
  }
  function shell(pid, cur, crumbArr, main) {
    return topbar(pid) + '<div class="wrap admin">' + rail(pid, cur)
      + '<div class="main" id="main" tabindex="-1"><div class="crumb">' + crumb(crumbArr) + '</div>' + main + '</div></div>';
  }
  function whyline(k) { return '<p class="muted small" style="margin:-2px 0 12px">' + esc(WHY[k] || '') + '</p>'; }

  /* category multi-select + criteria */
  function catbar(pid) {
    var sel = S.cats[pid] || [];
    return '<div class="firmbar catbar">' + CATS[pid].map(function (c) {
      var on = sel.indexOf(c.id) >= 0;
      return '<button class="cat' + (on ? ' on' : '') + '" data-act="cat" data-pid="' + pid + '" data-cat="' + c.id + '">'
        + '<span class="cat-name">' + esc(c.name) + '</span><span class="cat-sub">e.g. ' + esc(c.examples.join(', ')) + '</span></button>';
    }).join('') + '</div>';
  }
  function critSummary(pid) {
    var sel = selectedCats(pid), keys = ['style', 'tech', 'comp', 'select', 'timing', 'work', 'visa', 'stack'];
    return '<div class="crit-grid">' + keys.map(function (k) {
      var vals = sel.map(function (c) { return k === 'comp' ? c.comp : (c.crit ? c.crit[k] : ''); }).filter(Boolean);
      return '<div class="crit"><span class="crit-k">' + esc(CRITLABELS[k]) + '</span><span class="crit-v">' + esc(dedup(vals).join(' \u00b7 ')) + '</span></div>';
    }).join('') + '</div>';
  }

  function meter(pid, dim, showDef) {
    var s = scaleOf(pid), lvl = lvlFor(pid, dim.id), on = catEmph(pid).indexOf(dim.id) >= 0, segs = '';
    for (var i = 0; i < s.length; i++) segs += '<div class="seg' + (i < lvl ? ' on' : '') + '"></div>';
    return '<div class="meter"><div class="meter-head"><span class="mname">' + esc(dim.name) + '</span>'
      + (on ? '<span class="mtag">Category priority</span>' : '')
      + '<span class="mlvl">' + esc(s[lvl - 1]) + '</span></div><div class="segs">' + segs + '</div>'
      + (showDef ? '<div class="small muted" style="margin-top:8px">' + esc(dim.definition) + '</div>' : '') + '</div>';
  }
  function scoredChips(pid, dimIds, spoken) {
    var out = (dimIds || []).map(function (id) { var d = dimById(pid, id); return '<a class="chip" href="#/t/' + pid + '/rubric">' + esc(d ? d.name : id) + '</a>'; });
    if (spoken) out = out.concat(DELIV.map(function (d) { return '<span class="chip">' + esc(d.name) + '</span>'; }));
    return '<div class="scoredon"><span class="small faint">Scored on</span>' + out.join('') + '</div>';
  }

  /* filter + sort (personalization) */
  function filterSortBar(pid) {
    var f = S.filter[pid], so = S.sort[pid];
    var chips = '<button class="chip' + (f === 'all' ? ' on' : '') + '" data-act="filter" data-pid="' + pid + '" data-val="all">All</button>'
      + P[pid].rubric.dims.map(function (d) { return '<button class="chip' + (f === d.id ? ' on' : '') + '" data-act="filter" data-pid="' + pid + '" data-val="' + d.id + '">' + esc(d.name) + '</button>'; }).join('');
    var sorts = ['rec', 'az'].map(function (v) { return '<button class="opt' + (so === v ? ' on' : '') + '" data-act="sort" data-pid="' + pid + '" data-val="' + v + '">' + (v === 'rec' ? 'Recommended' : 'A\u2013Z') + '</button>'; }).join('');
    return '<div class="sortbar"><span class="lab">Filter</span>' + chips + '</div><div class="sortbar"><span class="lab">Sort</span>' + sorts + '</div>';
  }
  function applyFilterSort(pid, items) {
    var f = S.filter[pid], so = S.sort[pid], e = catEmph(pid), out = items.slice();
    if (f !== 'all') out = out.filter(function (it) { return (it.scoredOn || []).indexOf(f) >= 0; });
    if (so === 'az') out.sort(function (a, b) { return a.label < b.label ? -1 : 1; });
    else out.sort(function (a, b) { var ca = (a.scoredOn || []).filter(function (x) { return e.indexOf(x) >= 0; }).length, cb = (b.scoredOn || []).filter(function (x) { return e.indexOf(x) >= 0; }).length; return cb - ca; });
    return out;
  }

  /* ================= candidate screens A ================= */
  function scHome(pid) {
    var p = P[pid], top = orderedDims(pid).slice(0, 3);
    var groups = [
      ['Assess', [['Set Goal', 'goal'], ['Diagnostic', 'diagnostic'], ['Offer-Readiness Index \u2605', 'readiness']]],
      ['Prepare', [['Prep Plan', 'plan'], [p.practice.label, 'gym']].concat(p.banks.map(function (b) { return [b.label, 'bank/' + b.id]; }))],
      ['Validate', [[p.mockLabel, 'mock'], ['Outcomes', 'outcomes']]],
      ['Trust', [['Rubric & Transparency', 'rubric']]]
    ];
    var map = '<div class="card"><div class="sectiontitle">One-stop map \u2014 everything in this track</div><div class="grid2">'
      + groups.map(function (g) {
        return '<div class="stack"><div><div class="sectiontitle">' + esc(g[0]) + '</div><ul class="list plain">'
          + g[1].map(function (it) { return '<li><a href="#/t/' + pid + '/' + it[1] + '">' + esc(it[0]) + '</a></li>'; }).join('') + '</ul></div></div>';
      }).join('') + '</div></div>';
    var main = '<div class="hero"><div class="hero-head"><span class="tag">One stop \u00b7 ' + esc(p.label) + '</span></div>'
      + '<h2>' + esc(p.tagline) + '</h2>' + whyline('home')
      + '<div class="sectiontitle">Target company categories \u00b7 multi-select</div>' + catbar(pid)
      + '<div class="sectiontitle" style="margin-top:14px">Offer-Readiness Index \u00b7 ' + esc(catNames(pid)) + '</div>'
      + top.map(function (d) { return meter(pid, d, false); }).join('')
      + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/goal">Set your goal</a>'
      + '<a class="btn" href="#/t/' + pid + '/readiness">Open Offer-Readiness Index</a></div></div>' + map;
    return { title: 'One-Stop Map', why: 'home', main: main };
  }

  function ensureGoal(pid) {
    if (!S.goal[pid]) {
      var roles = { consulting: 'Associate / Analyst', finance: 'IB Analyst / PE Associate', entrepreneur: 'Founder' };
      var best = '\u2014', m = 0; selectedCats(pid).forEach(function (c) { var r = COMP_RANK[c.comp] || 0; if (r > m) { m = r; best = c.comp; } });
      S.goal[pid] = { role: roles[pid] || 'Analyst', timeline: 'This cycle', comp: best, visa: 'US \u00b7 no sponsorship needed', backup: (CATS[pid][1] || CATS[pid][0]).id };
    }
    return S.goal[pid];
  }
  function reconcile(pid) {
    var g = ensureGoal(pid), sel = selectedCats(pid), base = avgLevel(pid), n = scaleOf(pid).length, flags = [];
    if (sel.some(function (c) { return /Extreme|Very high/.test(c.crit.select); }) && base <= n - 1)
      flags.push({ warn: true, t: 'Baseline below target selectivity', d: 'Your baseline (' + baselineLabel(pid) + ') is under what ' + catNames(pid) + ' expects. Close the gap, or add an adjacent category as a realistic backup.', fix: ['See realistic path', '#/t/' + pid + '/readiness'] });
    var goalRank = COMP_RANK[g.comp] || 0, bestSel = Math.max.apply(null, sel.map(function (c) { return COMP_RANK[c.comp] || 0; }));
    if (goalRank > bestSel)
      flags.push({ warn: true, t: 'Comp target above selected categories', d: 'You want ' + g.comp + '-band comp, but the selected categories top out lower. Add a higher-comp category or adjust the target.', fix: ['Adjust in Goal', '#/t/' + pid + '/goal'] });
    if (g.timeline === 'Under 4 weeks')
      flags.push({ warn: true, t: 'Short runway', d: 'Under four weeks is tight. Your plan will triage to the highest-return gaps only.', fix: ['Build triage plan', '#/t/' + pid + '/plan'] });
    if (/F-1/.test(g.visa) && sel.some(function (c) { return /Rarely|Varies/.test(c.crit.visa); }))
      flags.push({ warn: true, t: 'Sponsorship risk', d: 'Some selected categories rarely sponsor. Confirm sponsorship before committing a full cycle here.', fix: ['Check category criteria', '#/t/' + pid + '/readiness'] });
    if (base >= n && goalRank && goalRank < 4)
      flags.push({ warn: false, t: 'You may be under-targeting', d: 'Your baseline is strong. Consider stretching to a higher category.', fix: ['Review categories', '#/t/' + pid + '/goal'] });
    if (!flags.length) flags.push({ warn: false, t: 'Objective looks aligned', d: 'Your goal matches the selected categories and your baseline. Proceed to the plan.', fix: ['Build plan', '#/t/' + pid + '/plan'] });
    return flags;
  }
  function goalOpts(pid, field, values) {
    var g = ensureGoal(pid);
    return '<div class="opts">' + values.map(function (v) { return '<button class="opt' + (g[field] === v ? ' on' : '') + '" data-act="goalset" data-pid="' + pid + '" data-field="' + field + '" data-val="' + esc(v) + '">' + esc(v) + '</button>'; }).join('') + '</div>';
  }
  function scGoal(pid) {
    var g = ensureGoal(pid);
    var roleVals = pid === 'finance' ? ['IB Analyst', 'PE Associate', 'Off-cycle Analyst'] : pid === 'entrepreneur' ? ['Founder', 'Co-founder'] : ['Analyst', 'Associate'];
    var backup = '<div class="opts">' + CATS[pid].map(function (c) { return '<button class="opt' + (g.backup === c.id ? ' on' : '') + '" data-act="goalset" data-pid="' + pid + '" data-field="backup" data-val="' + c.id + '">' + esc(c.name) + '</button>'; }).join('') + '</div>';
    var flags = reconcile(pid).map(function (f) {
      return '<div class="flag' + (f.warn ? ' warn' : '') + '"><span class="flag-t">' + (f.warn ? '\u26A0 ' : '\u2713 ') + esc(f.t) + '</span><span class="small muted">' + esc(f.d) + '</span><div class="row"><a class="btn" href="' + f.fix[1] + '">' + esc(f.fix[0]) + '</a></div></div>';
    }).join('');
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Set Goal</span></div>'
      + '<h2>Tell us what you want \u2014 in your words</h2>' + whyline('goal')
      + '<div class="field"><label>Your goal, rough language is fine</label><textarea class="ta" readonly placeholder="e.g. I want a high-paying strategy job this fall \u2014 ideally MBB, but I\u2019d take a strong tier-2. I\u2019m on an F-1 visa."></textarea></div>'
      + '<div class="fwrec"><span class="mtag">Auto</span><span class="small muted">We translate this into the objective below and pre-fill the best recommendation for landing the job. Change anything.</span></div></div>'
      + '<div class="card"><div class="sectiontitle">Objective \u00b7 target company categories (multi-select)</div>' + catbar(pid)
      + '<div class="grid2" style="margin-top:12px">'
      + '<div class="field"><label>Role / level</label>' + goalOpts(pid, 'role', roleVals) + '</div>'
      + '<div class="field"><label>Timeline / cycle</label>' + goalOpts(pid, 'timeline', ['This cycle', 'Next cycle', 'Under 4 weeks']) + '</div>'
      + '<div class="field"><label>Comp target</label>' + goalOpts(pid, 'comp', ['Top', 'High', 'Strong', 'Flexible']) + '</div>'
      + '<div class="field"><label>Geography / visa</label>' + goalOpts(pid, 'visa', ['US \u00b7 no sponsorship needed', 'F-1 \u00b7 needs sponsorship', 'Flexible']) + '</div>'
      + '<div class="field"><label>Baseline (from diagnostic)</label><span class="pill-note">' + esc(baselineLabel(pid)) + '</span></div>'
      + '<div class="field"><label>Backup category</label>' + backup + '</div>'
      + '</div><div class="row"><a class="btn primary" href="#/t/' + pid + '/plan">Save objective \u2192 Prep Plan</a></div></div>'
      + '<div class="card"><div class="sectiontitle">Goal vs reality check</div>' + flags + '</div>';
    return { title: 'Set Goal', why: 'goal', main: main };
  }

  /* diagnostic frameworks: sections tailored per dimension (topic + depth) */
  var DFRAME = {
    consulting: {
      structure: fw('Issue Tree (MECE)', 'Break the ambiguous problem before diving in.', [sec('Clarify', 'Restate the objective and the metric.', '10s'), sec('Buckets', '3\u20134 MECE buckets tailored to the case.', '30s'), sec('First hypothesis', 'The branch you would test first, and why.', '15s')]),
      quant: fw('Estimation & Sanity-check', 'Set it up cleanly, then interpret the number.', [sec('Set up', 'Lay out the calculation.', '15s'), sec('Calculate', 'Do the math, keep units.', '20s'), sec('Compare', 'What would you benchmark it against?', '15s')]),
      judgment: fw('Driver Prioritization', 'Weight the drivers that move the answer.', [sec('Candidate drivers', 'List the plausible drivers.', '20s'), sec('Prioritize', 'Pick the top 2\u20133 and justify.', '25s')]),
      comms: fw('Answer-First Headline', 'Lead with the point, one sentence.', [sec('Headline', 'The one-sentence answer for the partner.', '15s'), sec('Why it matters', 'The single reason it matters.', '15s')]),
      presence: fw('Handle the Challenge', 'Stay composed under pushback.', [sec('Acknowledge', 'Take the challenge seriously.', '10s'), sec('Adapt', 'Adjust without abandoning structure.', '20s'), sec('Reconfirm', 'Restate the sharpened view.', '10s')])
    },
    finance: {
      technical: fw('Concept-first Walk', 'Answer, then the mechanics.', [sec('Direct answer', 'State the impact plainly.', '10s'), sec('Mechanics', 'Walk the statements / logic.', '25s')]),
      valuation: fw('Method Selection', 'Right method for the situation.', [sec('Pick method', 'Which approach and why.', '15s'), sec('Justify', 'Tie it to this company.', '25s')]),
      modeling: fw('Returns Levers', 'Name and rank the drivers.', [sec('Levers', 'The 2\u20133 return drivers.', '20s'), sec('Rank', 'Which matters most and why.', '20s')]),
      commercial: fw('Business Quality', 'A defensible point of view.', [sec('The claim', 'Name the business and your stance.', '15s'), sec('Two reasons', 'Back it with two reasons.', '25s')]),
      comms: fw('Resume Narrative', 'A throughline, not a timeline.', [sec('Throughline', 'The one-line story.', '15s'), sec('Turning points', 'Three decisions with a why.', '30s'), sec('Why now', 'Land on this role.', '10s')])
    },
    entrepreneur: {
      problem: fw('Problem-first', 'Customer and pain before solution.', [sec('Customer', 'Name the specific customer.', '10s'), sec('Pain', 'The painful, expensive problem.', '15s')]),
      fmfit: fw('Earned Insight', 'Why you, why now.', [sec('Why you', 'Your unfair advantage.', '15s'), sec('Why now', 'The shift that makes it possible.', '15s')]),
      narrative: fw('Plain-language', 'Explain it to a smart 12-year-old.', [sec('Analogy', 'A simple analogy.', '15s'), sec('What it does', 'The core in one line.', '15s')]),
      traction: fw('Evidence-first', 'Signals, framed honestly.', [sec('The signal', 'Your strongest evidence.', '15s'), sec('Why real', 'Why it is demand, not noise.', '15s')]),
      investorqa: fw('Direct + Evidence', 'Answer the real concern head-on.', [sec('The concern', 'Name the hard question.', '10s'), sec('Answer + proof', 'Address it with evidence.', '25s')])
    }
  };

  function diffName(n) { return ['Easy', 'Moderate', 'Hard', 'Advanced'][n - 1]; }
  function scDiagnostic(pid) {
    var p = P[pid], f = S.diag;
    var subjects = p.rubric.dims.map(function (d) { return { dim: d.id, name: d.name, qs: [] }; });
    function subj(id) { for (var i = 0; i < subjects.length; i++) if (subjects[i].dim === id) return subjects[i]; return subjects[0]; }
    p.diagnosticItems.forEach(function (it) { subj(it.dim).qs.push({ id: 'diag-' + it.dim, label: 'Warm-up', diff: 1, done: true }); });
    p.practice.modules.forEach(function (m, idx) { var dim = (m.scoredOn || [])[0] || p.rubric.dims[0].id; subj(dim).qs.push({ id: 'gym-' + m.id, label: m.label, diff: (idx % 2 === 0 ? 2 : 3), done: (idx === 0) }); });
    p.banks.forEach(function (b) { if (b.kind === 'library' || b.kind === 'runner') { b.items.forEach(function (it, i) { var dim = (it.scoredOn || [])[0] || p.rubric.dims[0].id; subj(dim).qs.push({ id: b.id + '-' + i, label: it.label, diff: (i % 2 === 0 ? 3 : 4), done: false }); }); } });

    function pass(q) { if (f.diff !== 'all' && diffName(q.diff) !== f.diff) return false; if (f.status === 'done' && !q.done) return false; if (f.status === 'new' && q.done) return false; return true; }
    var total = 0, done = 0;
    subjects.forEach(function (s) { s.qs.forEach(function (q) { total++; if (q.done) done++; }); });

    var diffChips = ['all', 'Easy', 'Moderate', 'Hard', 'Advanced'].map(function (v) { return '<button class="chip' + (f.diff === v ? ' on' : '') + '" data-act="diagf" data-k="diff" data-val="' + v + '">' + (v === 'all' ? 'All levels' : v) + '</button>'; }).join('');
    var statChips = [['all', 'All'], ['done', 'Done'], ['new', 'New']].map(function (v) { return '<button class="chip' + (f.status === v[0] ? ' on' : '') + '" data-act="diagf" data-k="status" data-val="' + v[0] + '">' + v[1] + '</button>'; }).join('');
    var orderOpts = [['easy', 'Easy first'], ['hard', 'Hard first']].map(function (v) { return '<button class="opt' + (f.order === v[0] ? ' on' : '') + '" data-act="diagf" data-k="order" data-val="' + v[0] + '">' + v[1] + '</button>'; }).join('');
    var bar = '<div class="sortbar"><span class="lab">Level</span>' + diffChips + '</div><div class="sortbar"><span class="lab">Status</span>' + statChips + '</div><div class="sortbar"><span class="lab">Sort</span>' + orderOpts + '</div>';
    var legend = '<div class="legend"><span class="pill-note">Easy \u2192 Moderate \u2192 Hard \u2192 Advanced</span><span class="pill-note">Attempted ' + done + ' of ' + total + '</span></div>';

    var tree = subjects.map(function (s) {
      var qs = s.qs.filter(pass).sort(function (a, b) { return f.order === 'hard' ? b.diff - a.diff : a.diff - b.diff; });
      if (!qs.length) return '';
      var leaves = qs.map(function (q) {
        var score = q.done ? scaleOf(pid)[lvlFor(pid, s.dim) - 1] : '';
        var status = q.done ? '<span class="lf-status done">Done \u00b7 ' + esc(score) + '</span>' : '<span class="lf-status">New</span>';
        return '<a class="leaf" href="#/t/' + pid + '/run/' + q.id + '"><span class="diffbadge">' + diffName(q.diff) + '</span><span class="lf-label">' + esc(q.label) + '</span>' + status + '</a>';
      }).join('');
      return '<div class="branch"><h3>' + esc(s.name) + '</h3>' + leaves + '</div>';
    }).join('');

    var main = '<div class="panel"><div class="hero-head"><span class="tag">Diagnostic</span></div>'
      + '<h2>Question map</h2>' + whyline('diagnostic')
      + '<p class="muted small">Browse every question as a tree by subject. Filter by level or status, sort easy-first, and open any node to answer it in tailored sections.</p>'
      + legend + bar + '</div><div class="tree">' + tree + '</div>';
    return { title: 'Diagnostic', why: 'diagnostic', main: main };
  }

  function scReadiness(pid) {
    var dims = orderedDims(pid);
    var moves = dims.slice().sort(function (a, b) { return lvlFor(pid, a.id) - lvlFor(pid, b.id); }).map(function (d) {
      var pr = practiceForDim(pid, d.id);
      return '<li><strong>' + esc(d.name) + '</strong> \u2014 ' + esc(d.definition) + (pr ? ' <a href="#/t/' + pid + '/run/' + pr.k + '">Drill: ' + esc(pr.label) + '</a>' : '') + '</li>';
    }).join('');
    var main = '<div class="hero"><div class="hero-head"><span class="tag">Offer-Readiness Index \u2605</span></div>'
      + '<h2>Where you stand for ' + esc(catNames(pid)) + '</h2>' + whyline('readiness')
      + '<div class="sectiontitle">Target company categories \u00b7 multi-select</div>' + catbar(pid)
      + '<div class="sectiontitle" style="margin-top:12px">Category criteria (drives the weighting)</div>' + critSummary(pid)
      + dims.map(function (d) { return meter(pid, d, true); }).join('') + '</div>'
      + '<div class="card"><div class="sectiontitle">What moves you up</div><ul class="list">' + moves + '</ul>'
      + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/plan">Build Prep Plan</a><a class="btn" href="#/t/' + pid + '/gym">Go to ' + esc(P[pid].practice.label) + '</a></div></div>';
    return { title: 'Offer-Readiness Index', why: 'readiness', main: main };
  }

  function scPlan(pid) {
    var steps = orderedDims(pid).map(function (d) {
      var pr = practiceForDim(pid, d.id), pri = catEmph(pid).indexOf(d.id) >= 0;
      return '<li><strong>' + esc(d.name) + (pri ? ' \u00b7 category priority' : '') + '</strong> \u2014 ' + esc(d.definition)
        + (pr ? ' <a href="#/t/' + pid + '/run/' + pr.k + '">Practice: ' + esc(pr.label) + '</a>' : '') + '</li>';
    }).join('');
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Prep Plan</span></div>'
      + '<h2>Ordered to your objective \u00b7 ' + esc(catNames(pid)) + '</h2>' + whyline('plan')
      + '<p class="muted small">Priority dimensions first, each mapped to the drill that targets it. <a href="#/t/' + pid + '/goal">Edit objective</a>.</p>'
      + '<ol class="steps">' + steps + '</ol>'
      + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/gym">Start today\u2019s drill</a><a class="btn" href="#/t/' + pid + '/readiness">Back to index</a></div></div>';
    return { title: 'Prep Plan', why: 'plan', main: main };
  }

  /* ================= candidate screens B ================= */
  function scGym(pid) {
    var p = P[pid];
    var mods = applyFilterSort(pid, p.practice.modules.map(function (m) { return { id: m.id, label: m.label, question: m.question, scoredOn: m.scoredOn }; }));
    var cards = mods.map(function (m) {
      return '<div class="card"><div class="qlabel">' + esc(m.label) + '</div><p class="qtext">' + esc(m.question) + '</p>'
        + scoredChips(pid, m.scoredOn, false) + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/run/gym-' + m.id + '">Practice</a></div></div>';
    }).join('');
    var main = '<div class="panel"><div class="hero-head"><span class="tag">' + esc(p.practice.label) + '</span></div>'
      + '<h2>Scored reps on real questions</h2>' + whyline('gym') + filterSortBar(pid) + '</div><div class="stack">' + cards + '</div>';
    return { title: p.practice.label, why: 'gym', main: main };
  }

  function backForRun(runId) { if (runId.indexOf('diag-') === 0) return 'diagnostic'; return runId.indexOf('gym-') === 0 ? 'gym' : ('bank/' + runId.split('-')[0]); }
  function scBank(pid, bankId) {
    var b = bankById(pid, bankId); if (!b) return scHome(pid);
    var body;
    if (b.kind === 'library' || b.kind === 'runner') {
      var items = applyFilterSort(pid, b.items.map(function (it, i) { return { i: i, label: it.label, question: it.question, hint: it.hint, scoredOn: it.scoredOn }; }));
      body = filterSortBar(pid) + '<div class="stack">' + items.map(function (it) {
        return '<div class="card"><div class="qlabel">' + esc(it.label) + '</div><p class="qtext">' + esc(it.question) + '</p>'
          + (it.hint ? '<div class="hintbox"><strong>Strong answers:</strong> ' + esc(it.hint) + '</div>' : '')
          + scoredChips(pid, it.scoredOn, false) + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/run/' + b.id + '-' + it.i + '">Practice</a></div></div>';
      }).join('') + '</div>';
    } else if (b.kind === 'builder') {
      body = '<div class="panel"><div class="hintbox"><strong>Prompt:</strong> ' + esc(b.prompt || '') + '</div>'
        + b.items.map(function (it) { return '<div class="field"><label>' + esc(it.label) + ' \u2014 ' + esc(it.question) + '</label><textarea class="ta" readonly placeholder="Wireframe \u2014 draft"></textarea></div>'; }).join('')
        + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/feedback/builder-' + b.id + '">Score readiness</a></div></div>';
    } else {
      body = '<div class="panel"><p class="muted">Accountability pods keep readiness honest \u2014 progress with peers at the same stage, scored on the same rubric.</p><div class="opts">'
        + b.items.map(function (x, i) { return '<button class="opt' + (i === 0 ? ' on' : '') + '" data-act="pick">' + esc(x) + '</button>'; }).join('')
        + '</div><div class="row"><a class="btn primary" href="#/t/' + pid + '/mock">Take it to a mock</a></div></div>';
    }
    var main = '<div class="panel"><div class="hero-head"><span class="tag">' + esc(b.label) + '</span></div><h2>' + esc(b.label) + '</h2>' + whyline('bank') + '<p class="muted small">' + esc(b.hint || '') + '</p></div>' + body;
    return { title: b.label, why: 'bank', main: main, cur: 'bank/' + bankId };
  }

  /* --- redesigned answer / run: mode + auto-framework + multi-section + check-direction --- */
  function scRun(pid, runId) {
    var it = RUN[pid][runId]; if (!it) return scGym(pid);
    var F = fwFor(pid, runId), back = backForRun(runId), spoken = S.mode === 'Spoken';
    var modes = ['Typed', 'Spoken', 'Structured'].map(function (m) { return '<button class="' + (S.mode === m ? 'on' : '') + '" data-act="mode" data-mode="' + m + '">' + m + '</button>'; }).join('');
    var fwOthers = Object.keys(FW[pid]).map(function (k) { var on = FW[pid][k].name === F.name; return '<button class="opt' + (on ? ' on' : '') + '" data-act="pick">' + esc(FW[pid][k].name) + '</button>'; }).join('');
    var sections = F.sections.map(function (s) {
      return '<div class="section"><div class="section-head"><span class="mname">' + esc(s.name) + '</span><span class="timechip">' + esc(s.time) + '</span></div>'
        + '<div class="small muted">' + esc(s.overview) + '</div>'
        + '<div class="assist"><button class="opt on" data-act="pick">Assist me</button><button class="opt" data-act="pick">On my own</button></div>'
        + '<textarea class="ta" readonly placeholder="Wireframe \u2014 ' + esc(s.name) + '"></textarea>'
        + '<button class="btn ghost" data-act="checkdir">Check my direction</button>'
        + '<div class="checknote">On track if you have covered: ' + esc(s.overview) + ' If not, tighten this section before moving on.</div></div>';
    }).join('');
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Practice \u00b7 ' + esc(it.source) + '</span></div>'
      + '<div class="qcard"><div class="qlabel">' + esc(it.source) + '</div><p class="qtext">' + esc(it.question) + '</p></div>'
      + (it.hint ? '<div class="hintbox"><strong>Strong answers:</strong> ' + esc(it.hint) + '</div>' : '')
      + '<div class="sectiontitle">Answer mode \u00b7 changes the rubric</div><div class="modeseg">' + modes + '</div>'
      + (spoken ? '<p class="small muted">Spoken adds delivery scoring: clarity, pace, filler words, vocabulary, signposting, modulation.</p>' : '')
      + '<div class="sectiontitle" style="margin-top:12px">Framework</div>'
      + '<div class="fwrec"><span class="mtag">Recommended</span><strong>' + esc(F.name) + '</strong><span class="small muted">' + esc(F.why) + '</span></div>'
      + '<div class="small faint" style="margin:6px 0">Change framework \u2014 your call:</div><div class="opts">' + fwOthers + '</div>'
      + '<div class="sectiontitle" style="margin-top:14px">Answer by section \u00b7 each shows what goes here</div>' + sections
      + '<div style="margin-top:12px">' + scoredChips(pid, it.scoredOn, spoken) + '</div>'
      + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/feedback/' + runId + '">Score my answer</a><a class="btn" href="#/t/' + pid + '/' + back + '">Back</a></div></div>';
    return { title: it.label, why: 'gym', main: main, cur: back };
  }

  function feedbackDim(pid, d, lvl) {
    var s = scaleOf(pid);
    return '<div class="dimblock"><div class="meter-head"><span class="mname">' + esc(d.name) + '</span><span class="mlvl">' + esc(s[lvl - 1]) + '</span></div>'
      + '<div class="small muted" style="margin:6px 0 10px">' + esc(d.definition) + '</div>'
      + d.levels.map(function (lv, i) { var here = (i === lvl - 1); return '<div class="levelrow"><span class="lvlname">' + esc(s[i]) + '</span>' + (here ? '<span class="mtag">' + esc(lv) + ' \u00b7 you are here</span>' : '<span class="small muted">' + esc(lv) + '</span>') + '</div>'; }).join('') + '</div>';
  }
  function delivBlock(pid, d) { var s = scaleOf(pid), lvl = lvlFor(pid, d.id); return '<div class="dimblock"><div class="meter-head"><span class="mname">' + esc(d.name) + '</span><span class="mlvl">' + esc(s[lvl - 1]) + '</span></div><div class="small muted" style="margin-top:6px">' + esc(d.def) + '</div></div>'; }
  function scFeedback(pid, key) {
    var dims, back, title, item = null, spoken = S.mode === 'Spoken';
    if (key.indexOf('builder-') === 0) { var bid = key.slice(8); dims = P[pid].rubric.dims; back = 'bank/' + bid; title = 'Readiness feedback'; }
    else { item = RUN[pid][key]; if (!item) return scGym(pid); dims = (item.scoredOn || []).map(function (id) { return dimById(pid, id); }); back = backForRun(key); title = item.label; }
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Feedback</span></div><h2>Scored against the published rubric</h2>'
      + '<p class="muted small">Mode: ' + esc(S.mode) + '. Your level is marked on each dimension.' + (spoken ? ' Delivery dimensions included for spoken mode.' : '') + '</p>'
      + dims.map(function (d) { return feedbackDim(pid, d, lvlFor(pid, d.id)); }).join('')
      + (spoken ? ('<div class="sectiontitle">Delivery / voice</div>' + DELIV.map(function (d) { return delivBlock(pid, d); }).join('')) : '')
      + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/plan">Add to Prep Plan</a><a class="btn" href="#/t/' + pid + '/mock">Book a Mock</a>'
      + (item ? '<a class="btn ghost" href="#/t/' + pid + '/run/' + key + '">Practice again</a>' : '') + '</div></div>';
    return { title: title, why: 'rubric', main: main, cur: back };
  }

  var COACHES = { consulting: ['Ex-McKinsey Engagement Manager', 'Ex-BCG Consultant'], finance: ['Ex-Goldman IBD Associate', 'Ex-Buyside (PE) Associate'], entrepreneur: ['Seed-stage VC', 'Two-time Founder'] };
  function mockSteps(on) { return '<div class="stepper">' + ['Book', 'Session', 'Result'].map(function (s) { return '<span class="' + (s === on ? 'on' : '') + '">' + s + '</span>'; }).join('') + '</div>'; }
  function scMock(pid) {
    var coaches = COACHES[pid] || ['Verified expert', 'Verified expert'];
    var cards = '<div class="grid2">' + coaches.map(function (c) { return '<div class="card coach"><h3>' + esc(c) + '</h3><p class="small muted">Runs a live mock and scores it on the published rubric.</p><div class="slots"><span class="chip">Slot A</span><span class="chip">Slot B</span><span class="chip">Slot C</span></div><div class="row"><a class="btn primary" href="#/t/' + pid + '/mocksession">Confirm booking</a></div></div>'; }).join('') + '</div>';
    var main = '<div class="panel"><div class="hero-head"><span class="tag">' + esc(P[pid].mockLabel) + '</span></div><h2>Rehearse with a verified expert</h2>' + whyline('mock') + mockSteps('Book') + '</div>' + cards;
    return { title: P[pid].mockLabel, why: 'mock', main: main, cur: 'mock' };
  }
  function scMockSession(pid) {
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Mock \u00b7 Session</span></div>' + mockSteps('Session') + '<h2>Live session</h2>'
      + '<div class="sectiontitle" style="margin-top:12px">Pre-session packet</div><ul class="list"><li>Target categories: ' + esc(catNames(pid)) + '</li><li>Bring one prompt you want stress-tested</li><li>Recording consent captured before start</li></ul>'
      + '<div class="sectiontitle" style="margin-top:12px">Scored live on</div>' + scoredChips(pid, P[pid].rubric.dims.map(function (d) { return d.id; }), S.mode === 'Spoken')
      + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/mockresult">End session & see result</a></div></div>';
    return { title: 'Mock \u00b7 Session', why: 'mock', main: main, cur: 'mock' };
  }
  function scMockResult(pid) {
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Mock \u00b7 Result</span></div>' + mockSteps('Result') + '<h2>Scored debrief</h2>' + whyline('mock')
      + orderedDims(pid).map(function (d) { return meter(pid, d, false); }).join('')
      + '<div class="hintbox"><strong>Coach note:</strong> Strong on the category-priority dimensions; tighten synthesis and lead with the answer. One more mock before the real round.</div>'
      + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/outcomes">Log outcome</a><a class="btn" href="#/t/' + pid + '/plan">Update plan</a></div></div>';
    return { title: 'Mock \u00b7 Result', why: 'mock', main: main, cur: 'mock' };
  }

  function scOutcomes(pid) {
    var p = P[pid];
    var pipe = '<div class="stepper">' + p.outcomeStages.map(function (s, i) { return '<span class="' + (i === 0 ? 'on' : '') + '">' + esc(s) + '</span>'; }).join('') + '</div>';
    var form = '<div class="field"><label>Stage reached</label><div class="opts">' + p.outcomeStages.map(function (s, i) { return '<button class="opt' + (i === 0 ? ' on' : '') + '" data-act="pick">' + esc(s) + '</button>'; }).join('') + '</div></div>'
      + '<div class="field"><label>Result</label><div class="opts"><button class="opt on" data-act="pick">Advanced</button><button class="opt" data-act="pick">Rejected</button><button class="opt" data-act="pick">Offer</button></div></div>'
      + '<div class="field"><label>Notes</label><textarea class="ta" readonly placeholder="Wireframe \u2014 what happened, which category"></textarea></div>'
      + '<div class="row"><a class="btn primary" href="#/t/' + pid + '/rubric">Submit outcome</a></div>';
    var ledger = '<div class="ledger"><div class="col"><h4>Reported</h4><span class="dot">Self-reported</span></div><div class="col"><h4>Verifying</h4><span class="dot">Offer letter / LinkedIn</span></div><div class="col"><h4>Verified</h4><span class="dot">Counts toward proof</span></div></div>';
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Outcomes</span></div><h2>Close the loop, build the proof</h2>' + whyline('outcomes') + pipe + '</div>'
      + '<div class="card"><div class="sectiontitle">Report an outcome</div>' + form + '</div>'
      + '<div class="card"><div class="sectiontitle">Verification ledger</div>' + ledger + '</div>';
    return { title: 'Outcomes', why: 'outcomes', main: main };
  }

  function scRubric(pid) {
    var r = P[pid].rubric, s = scaleOf(pid);
    var blocks = r.dims.map(function (d) {
      var on = catEmph(pid).indexOf(d.id) >= 0;
      return '<div class="dimblock"><div class="meter-head"><span class="mname">' + esc(d.name) + '</span>' + (on ? '<span class="mtag">Category priority</span>' : '') + '</div>'
        + '<div class="small muted" style="margin:6px 0 10px">' + esc(d.definition) + '</div>'
        + d.levels.map(function (lv, i) { return '<div class="levelrow"><span class="lvlname">' + esc(s[i]) + '</span><span class="small muted">' + esc(lv) + '</span></div>'; }).join('') + '</div>';
    }).join('');
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Rubric & Transparency</span><span class="statuschip live">' + esc(r.status) + '</span></div>'
      + '<h2>' + esc(r.name) + ' \u00b7 ' + esc(r.version) + '</h2>' + whyline('rubric')
      + '<div class="sectiontitle">Target company categories \u00b7 re-weight the rubric</div>' + catbar(pid) + blocks
      + '<div class="row"><a class="btn" href="#/admin/rubrics/' + pid + '">See how this is authored</a></div>'
      + '<p class="small faint" style="margin-top:6px">Heads up: this switches you to the <strong>Admin</strong> persona (authoring view), not your candidate view.</p></div>';
    return { title: 'Rubric & Transparency', why: 'rubric', main: main };
  }

  function renderCandidate(pid, seg) {
    if (!P[pid]) return renderOrigin();
    var screen = seg[0] || 'home', a = seg[1], out;
    switch (screen) {
      case 'goal': out = scGoal(pid); break;
      case 'diagnostic': out = scDiagnostic(pid); break;
      case 'readiness': out = scReadiness(pid); break;
      case 'plan': out = scPlan(pid); break;
      case 'gym': out = scGym(pid); break;
      case 'bank': out = scBank(pid, a); break;
      case 'run': out = scRun(pid, a); break;
      case 'feedback': out = scFeedback(pid, a); break;
      case 'mock': out = scMock(pid); break;
      case 'mocksession': out = scMockSession(pid); break;
      case 'mockresult': out = scMockResult(pid); break;
      case 'outcomes': out = scOutcomes(pid); break;
      case 'rubric': out = scRubric(pid); break;
      default: out = scHome(pid); screen = 'home';
    }
    return shell(pid, out.cur || screen, ['BleuMonk', P[pid].label, out.title], out.main);
  }

  /* ================= admin console ================= */
  var ASECTIONS = [['', 'Overview'], ['categories', 'Categories'], ['frameworks', 'Frameworks'], ['rubrics', 'Rubrics'], ['questions', 'Questions'], ['experience', 'Experience Config'], ['publishing', 'Publishing'], ['roles', 'Roles & Access']];
  function adminRail(cur) {
    return '<div class="rail">' + ASECTIONS.map(function (s) { return '<a class="rlink' + (cur === s[0] ? ' on' : '') + '" href="#/admin' + (s[0] ? '/' + s[0] : '') + '">' + esc(s[1]) + '</a>'; }).join('') + '</div>';
  }
  function adminShell(cur, crumbArr, main) {
    return topbar('__admin') + '<div class="wrap admin">' + adminRail(cur) + '<div class="main" id="main" tabindex="-1"><div class="crumb">' + crumb(crumbArr) + '</div>' + main + '</div></div>';
  }
  function statusChip(s) { return '<span class="statuschip' + (s === 'Published' ? ' live' : '') + '">' + esc(s) + '</span>'; }
  function dimNames(pid, ids) { return (ids || []).map(function (x) { var d = dimById(pid, x); return d ? d.name : x; }); }

  function adminHome() {
    var cards = [
      ['Company categories', 'Clusters, example companies and multi-criteria profiles.', '#/admin/categories'],
      ['Frameworks', 'Recommended answer frameworks and their sections.', '#/admin/frameworks'],
      ['Rubric authoring', 'Dimensions, level descriptors and category weights.', '#/admin/rubrics'],
      ['Question authoring', 'Diagnostics, drills and bank items.', '#/admin/questions'],
      ['Experience config', 'What candidates see and when.', '#/admin/experience'],
      ['Publishing & versioning', 'Draft \u2192 review \u2192 publish.', '#/admin/publishing']
    ];
    var queue = '<div class="card tablecard"><div class="sectiontitle" style="padding:8px 10px 0">Review queue</div><table class="table"><thead><tr><th>Item</th><th>Change</th><th>By</th><th>Status</th></tr></thead><tbody>'
      + D.changelog.map(function (c) { return '<tr class="trow"><td>' + esc(c.item) + '</td><td>' + esc(c.change) + '</td><td>' + esc(c.by) + '</td><td>' + statusChip(c.status) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Admin Console</span></div>'
      + '<h2>Everything candidates see is authored here</h2>'
      + '<p class="muted">Readiness is category-specific. Categories, frameworks, rubrics and questions are content \u2014 adding a category or a criterion is authoring, not code. That is what makes it scalable.</p></div>'
      + '<div class="acards">' + cards.map(function (c) { return '<a class="acard" href="' + c[2] + '"><h3>' + esc(c[0]) + '</h3><p class="small muted">' + esc(c[1]) + '</p></a>'; }).join('') + '</div>' + queue;
    return adminShell('', ['BleuMonk', 'Admin Console', 'Overview'], main);
  }
  function adminCategories() {
    var body = [];
    PLIST.forEach(function (pid) {
      CATS[pid].forEach(function (c) {
        body.push('<tr class="trow"><td>' + esc(P[pid].label) + '</td><td><strong>' + esc(c.name) + '</strong></td><td class="small muted">' + esc(c.examples.join(', ')) + '</td><td>' + esc(c.comp) + '</td><td class="small muted">' + esc(c.crit.tech) + '</td><td class="small muted">' + esc(c.crit.timing) + '</td><td>' + dimNames(pid, c.emphasis).map(function (n) { return '<span class="chip">' + esc(n) + '</span>'; }).join(' ') + '</td></tr>');
      });
    });
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Company Categories</span></div>'
      + '<h2>Clusters, not single firms</h2><p class="muted">Each category carries example companies plus a multi-criteria profile (incl. technology/tools). Category emphasis re-weights the rubric, so readiness is category-specific and multi-select.</p></div>'
      + '<div class="card tablecard"><table class="table"><thead><tr><th>Track</th><th>Category</th><th>Example companies</th><th>Comp</th><th>Technology</th><th>Timing</th><th>Priority dims</th></tr></thead><tbody>' + body.join('') + '</tbody></table></div>';
    return adminShell('categories', ['BleuMonk', 'Admin', 'Categories'], main);
  }
  function adminFrameworks() {
    var body = [];
    PLIST.forEach(function (pid) {
      Object.keys(FW[pid]).forEach(function (k) { var f = FW[pid][k]; body.push('<tr class="trow"><td>' + esc(P[pid].label) + '</td><td><strong>' + esc(f.name) + '</strong></td><td class="small muted">' + esc(f.why) + '</td><td>' + f.sections.map(function (s) { return '<span class="chip">' + esc(s.name) + ' \u00b7 ' + esc(s.time) + '</span>'; }).join(' ') + '</td></tr>'); });
    });
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Frameworks</span></div>'
      + '<h2>Recommended answer frameworks</h2><p class="muted">Each question type maps to a framework with time-boxed sections. Candidates get the best recommendation for their goal, and can override it.</p></div>'
      + '<div class="card tablecard"><table class="table"><thead><tr><th>Track</th><th>Framework</th><th>Why</th><th>Sections</th></tr></thead><tbody>' + body.join('') + '</tbody></table></div>';
    return adminShell('frameworks', ['BleuMonk', 'Admin', 'Frameworks'], main);
  }
  function adminRubrics(pid) {
    if (pid && P[pid]) {
      var r = P[pid].rubric, s = scaleOf(pid);
      var weights = '<div class="opts">' + CATS[pid].map(function (c) { return '<span class="opt">' + esc(c.name) + ': ' + dimNames(pid, c.emphasis).join(', ') + '</span>'; }).join('') + '</div>';
      var blocks = r.dims.map(function (d) {
        return '<div class="dimblock"><div class="field"><label>Dimension name</label><input class="inp" readonly value="' + esc(d.name) + '"></div>'
          + '<div class="field"><label>Definition</label><input class="inp" readonly value="' + esc(d.definition) + '"></div>'
          + d.levels.map(function (lv, i) { return '<div class="levelrow"><span class="lvlname">' + esc(s[i]) + '</span><input class="inp" readonly value="' + esc(lv) + '"></div>'; }).join('') + '</div>';
      }).join('');
      var main = '<div class="panel"><div class="hero-head"><span class="tag">Rubric editor</span>' + statusChip(r.status) + '</div>'
        + '<h2>' + esc(P[pid].label) + ' \u00b7 ' + esc(r.name) + ' \u00b7 ' + esc(r.version) + '</h2>'
        + '<div class="sectiontitle" style="margin-top:8px">Category weights</div>' + weights + blocks
        + '<div class="row"><a class="btn" href="#/admin/rubrics">Back to rubrics</a><span class="addbtn">+ Add dimension</span></div></div>';
      return adminShell('rubrics', ['BleuMonk', 'Admin', 'Rubrics', P[pid].label], main);
    }
    var rows = PLIST.map(function (p) { var r = P[p].rubric; return '<tr class="trow"><td>' + esc(P[p].label) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.author) + '</td><td>' + esc(r.version) + '</td><td>' + statusChip(r.status) + '</td><td><a class="tbtn" href="#/admin/rubrics/' + p + '">Edit</a></td></tr>'; }).join('');
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Rubrics</span></div><h2>Scoring rubrics by track</h2></div>'
      + '<div class="card tablecard"><table class="table"><thead><tr><th>Track</th><th>Rubric</th><th>Author</th><th>Version</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    return adminShell('rubrics', ['BleuMonk', 'Admin', 'Rubrics'], main);
  }
  function adminQuestions() {
    var rows = [];
    PLIST.forEach(function (pid) {
      P[pid].diagnosticItems.forEach(function (it) { rows.push([P[pid].label, 'Diagnostic', dimNames(pid, [it.dim]).join(''), it.question]); });
      P[pid].practice.modules.forEach(function (m) { rows.push([P[pid].label, P[pid].practice.label, dimNames(pid, m.scoredOn).join(', '), m.question]); });
    });
    var body = rows.map(function (r) { return '<tr class="trow"><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td class="small muted">' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td><td>' + statusChip('Published') + '</td></tr>'; }).join('');
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Questions</span></div><h2>Question bank across tracks</h2><p class="muted">Every diagnostic and drill is authored content, tagged to the dimension it scores.</p></div>'
      + '<div class="card tablecard"><table class="table"><thead><tr><th>Track</th><th>Type</th><th>Scores</th><th>Question</th><th>Status</th></tr></thead><tbody>' + body + '</tbody></table></div>';
    return adminShell('questions', ['BleuMonk', 'Admin', 'Questions'], main);
  }
  function adminExperience() {
    var toggles = ['Show strong-answer hints', 'Show scored-on dimensions', 'Mark category-priority dimensions', 'Auto-recommend framework & mode', 'Lock full rubric until purchase', 'Require mock before Interview-ready'];
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Experience Config</span></div><h2>What candidates see, and when</h2>'
      + '<p class="muted">Toggle transparency, recommendation and gating rules without touching code.</p>'
      + '<div class="opts">' + toggles.map(function (t, i) { return '<button class="opt' + (i < 4 ? ' on' : '') + '" data-act="pick">' + esc(t) + '</button>'; }).join('') + '</div></div>';
    return adminShell('experience', ['BleuMonk', 'Admin', 'Experience Config'], main);
  }
  function adminPublishing() {
    var body = D.changelog.map(function (c) { return '<tr class="trow"><td>' + esc(c.item) + '</td><td>' + esc(c.change) + '</td><td>' + statusChip(c.status) + '</td><td><span class="tbtn">' + (c.status === 'Published' ? 'View' : 'Publish') + '</span></td></tr>'; }).join('');
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Publishing</span></div><h2>Draft \u2192 Review \u2192 Publish</h2><p class="muted">Versioned changes. Nothing reaches candidates until published.</p></div>'
      + '<div class="card tablecard"><table class="table"><thead><tr><th>Item</th><th>Change</th><th>Status</th><th></th></tr></thead><tbody>' + body + '</tbody></table></div>';
    return adminShell('publishing', ['BleuMonk', 'Admin', 'Publishing'], main);
  }
  function adminRoles() {
    var body = D.roles.map(function (r) { return '<tr class="trow"><td><strong>' + esc(r.role) + '</strong></td><td class="small muted">' + esc(r.scope) + '</td></tr>'; }).join('');
    var main = '<div class="panel"><div class="hero-head"><span class="tag">Roles & Access</span></div><h2>Who can author and publish</h2></div>'
      + '<div class="card tablecard"><table class="table"><thead><tr><th>Role</th><th>Scope</th></tr></thead><tbody>' + body + '</tbody></table></div>';
    return adminShell('roles', ['BleuMonk', 'Admin', 'Roles & Access'], main);
  }
  function renderAdmin(seg) {
    var section = seg[0] || '';
    if (section === 'categories') return adminCategories();
    if (section === 'frameworks') return adminFrameworks();
    if (section === 'rubrics') return adminRubrics(seg[1]);
    if (section === 'questions') return adminQuestions();
    if (section === 'experience') return adminExperience();
    if (section === 'publishing') return adminPublishing();
    if (section === 'roles') return adminRoles();
    return adminHome();
  }

  /* ================= screen map ================= */
  function renderMap() {
    var cols = ['<div class="mapcol"><h3>Origin & Admin</h3><ul class="list plain"><li><a href="#/origin">Track select (origin)</a></li><li><a href="#/admin">Admin \u00b7 Overview</a></li><li><a href="#/admin/categories">Admin \u00b7 Categories</a></li><li><a href="#/admin/frameworks">Admin \u00b7 Frameworks</a></li><li><a href="#/admin/rubrics">Admin \u00b7 Rubrics</a></li><li><a href="#/admin/questions">Admin \u00b7 Questions</a></li><li><a href="#/admin/experience">Admin \u00b7 Experience</a></li><li><a href="#/admin/publishing">Admin \u00b7 Publishing</a></li><li><a href="#/admin/roles">Admin \u00b7 Roles</a></li></ul></div>'];
    PLIST.forEach(function (pid) {
      var links = railItems(pid).map(function (it) { return '<li><a href="#/t/' + pid + '/' + it[0] + '">' + esc(it[1]) + '</a></li>'; });
      links.push('<li><a href="#/t/' + pid + '/run/gym-' + P[pid].practice.modules[0].id + '">Answer/Run (example)</a></li>');
      links.push('<li><a href="#/t/' + pid + '/feedback/gym-' + P[pid].practice.modules[0].id + '">Feedback (example)</a></li>');
      links.push('<li><a href="#/t/' + pid + '/mocksession">Mock \u00b7 Session</a></li>', '<li><a href="#/t/' + pid + '/mockresult">Mock \u00b7 Result</a></li>');
      cols.push('<div class="mapcol"><h3>' + esc(P[pid].label) + '</h3><ul class="list plain">' + links.join('') + '</ul></div>');
    });
    return topbar('__map') + '<div class="mapwrap"><h2>Screen Map</h2><p class="muted">Every screen in the prototype, for a full-capability walkthrough.</p><div class="mapgrid">' + cols.join('') + '</div></div>';
  }

  /* ================= origin (track select) ================= */
  function renderOrigin() {
    var cards = PLIST.map(function (pid) { return '<a class="ocard" href="#/t/' + pid + '/home"><span class="tag">Track</span><h3>' + esc(P[pid].label) + '</h3><p class="muted">' + esc(P[pid].tagline) + '</p><span class="btn primary">Enter</span></a>'; }).join('');
    var admin = '<a class="ocard editor" href="#/admin"><span class="tag">Behind the scenes</span><h3>Admin Console</h3><p class="muted">Author the categories, frameworks, rubrics and questions that power every track.</p><span class="btn">Open console</span></a>';
    return topbar(null) + '<div class="origin"><h1>\u25D2 BleuMonk</h1>'
      + '<p class="lead">One place to land a high-paying consulting or finance offer. Pick a track \u2014 each is customized end to end, on the same engine.</p>'
      + '<div class="ocards">' + cards + admin + '</div>'
      + '<p class="small muted">Ideation wireframe \u00b7 neumorphic grayscale \u00b7 no live data.</p></div>';
  }

  /* ================= router + interactions ================= */
  function render() {
    var app = document.getElementById('app');
    var hash = location.hash || '#/origin';
    var parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    var html;
    if (parts[0] === 't') html = renderCandidate(parts[1], parts.slice(2));
    else if (parts[0] === 'admin') html = renderAdmin(parts.slice(1));
    else if (parts[0] === 'map') html = renderMap();
    else html = renderOrigin();
    app.innerHTML = html;
    window.scrollTo(0, 0);
    var m = document.getElementById('main'); if (m) m.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'cat') {
      e.preventDefault();
      var pid = t.getAttribute('data-pid'), id = t.getAttribute('data-cat'), arr = S.cats[pid] || [], i = arr.indexOf(id);
      if (i >= 0) arr.splice(i, 1); else arr.push(id);
      S.cats[pid] = arr; render(); return;
    }
    if (act === 'mode') { e.preventDefault(); S.mode = t.getAttribute('data-mode'); render(); return; }
    if (act === 'goalset') { e.preventDefault(); ensureGoal(t.getAttribute('data-pid'))[t.getAttribute('data-field')] = t.getAttribute('data-val'); render(); return; }
    if (act === 'filter') { e.preventDefault(); S.filter[t.getAttribute('data-pid')] = t.getAttribute('data-val'); render(); return; }
    if (act === 'sort') { e.preventDefault(); S.sort[t.getAttribute('data-pid')] = t.getAttribute('data-val'); render(); return; }
    if (act === 'diagf') { e.preventDefault(); S.diag[t.getAttribute('data-k')] = t.getAttribute('data-val'); render(); return; }
    if (act === 'checkdir') { e.preventDefault(); var note = t.nextElementSibling; if (note && note.classList.contains('checknote')) note.classList.toggle('on'); return; }
    if (act === 'pick') { e.preventDefault(); var g = t.parentElement, sib = g.querySelectorAll('.opt'); for (var j = 0; j < sib.length; j++) sib[j].classList.remove('on'); t.classList.add('on'); return; }
  });

  window.addEventListener('hashchange', render);
  render();
})();
