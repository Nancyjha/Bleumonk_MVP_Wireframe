/* BleuMonk wireframe - content model (illustrative sample content).
   Everything a candidate sees is DATA, authored by the Admin / Program Editor role:
   target firms, rubrics (with real level descriptors), and real practice questions.
   Adding a new firm, rubric, or question = adding data here (or via the Admin Console),
   not changing code. That is what makes it scalable. */
window.BLEUMONK_DATA = {
  order: ['consulting', 'finance', 'entrepreneur'],

  /* who can do what on the platform */
  roles: [
    { role: 'Candidate', scope: 'Practices drills, books mocks, tracks their own outcomes.' },
    { role: 'Coach (Mock Interviewer)', scope: 'Runs live mocks and scores them against the published rubric.' },
    { role: 'Program Editor (Admin)', scope: 'Authors rubrics, questions and firm profiles; controls what candidates see.' },
    { role: 'Owner', scope: 'All editor rights, plus publishing, versioning and inviting other editors.' }
  ],

  /* recent authoring activity (drives the Admin review queue) */
  changelog: [
    { item: 'Consulting - Case & Fit rubric', change: 'Reworded the Structure level descriptors', status: 'Published', by: 'Program Editor' },
    { item: 'Finance - LBO Quick Math', change: 'Added new practice question', status: 'In Review', by: 'Program Editor' },
    { item: 'Entrepreneur - Investor Q&A: Moat', change: 'Edited the guidance note', status: 'Draft', by: 'Program Editor' },
    { item: 'McKinsey firm profile', change: 'Raised emphasis on Presence for the PEI', status: 'Published', by: 'Owner' }
  ],

  personas: {
    /* ============================ CONSULTING ============================ */
    consulting: {
      id: 'consulting',
      label: 'Consulting',
      tagline: 'Case & fit interviews for MBB and Tier 2 firms',
      scale: ['Novice', 'Developing', 'Strong', 'Interview-ready'],

      firms: [
        { id: 'mck', name: 'McKinsey', short: 'McKinsey', note: 'Interviewer-led cases and a serious Personal Experience Interview.', emphasis: ['structure', 'presence'] },
        { id: 'bcg', name: 'BCG', short: 'BCG', note: 'Candidate-led cases; rewards analytical rigor and comfort with ambiguity.', emphasis: ['structure', 'quant'] },
        { id: 'bain', name: 'Bain', short: 'Bain', note: 'Answer-first style; warmth, teamwork and a results orientation.', emphasis: ['comms', 'judgment'] }
      ],

      rubric: {
        id: 'consulting-case-fit', name: 'Case & Fit', author: 'Program Editor', status: 'Published', version: 'v3',
        dims: [
          { id: 'structure', name: 'Structure', definition: 'Breaks an ambiguous problem into a clear, MECE, hypothesis-led structure before diving in.',
            levels: ['Lists random areas; no clear buckets or hypothesis.',
                     'Reasonable buckets, but overlapping or generic; hypothesis is vague.',
                     'MECE structure tailored to the case, with a clear first hypothesis.',
                     'Crisp, tailored structure that leads with a hypothesis and sequences the analysis.'] },
          { id: 'quant', name: 'Quantitative', definition: 'Sets up the math cleanly, estimates sensibly, sanity-checks, and states the "so what".',
            levels: ['Freezes on the math or sets it up wrong; no sanity check.',
                     'Gets there slowly; drops units or forgets to interpret the number.',
                     'Accurate, well-structured math with a clear takeaway.',
                     'Fast and accurate; always ties the number back to the recommendation.'] },
          { id: 'judgment', name: 'Business Judgment', definition: 'Prioritizes the big drivers and brings real business intuition, not textbook buckets.',
            levels: ['Generic frameworks; cannot tell what matters most.',
                     'Spots some real drivers but weights them poorly.',
                     'Focuses on the drivers that move the answer; practical instincts.',
                     'Immediately zeroes in on what matters and defends the prioritization.'] },
          { id: 'comms', name: 'Communication', definition: 'Answer-first, concise and easy to follow; signposts the thinking.',
            levels: ['Rambling; the interviewer has to dig for the point.',
                     'Understandable, but buries the headline.',
                     'Top-down and clear; signposts each step.',
                     'Executive-ready: leads with the answer, tight and confident.'] },
          { id: 'presence', name: 'Presence', definition: 'Stays composed under pushback and adapts without losing structure.',
            levels: ['Rattled by challenge; abandons the structure.',
                     'Recovers slowly; visibly thrown.',
                     'Takes pushback well and adjusts calmly.',
                     'Invites challenge; adapts smoothly and stays in control.'] }
        ]
      },

      diagnosticItems: [
        { dim: 'structure', question: 'A regional airline wants to know why its profits are falling. Give me the structure you would use - top-down.' },
        { dim: 'quant', question: 'A store sells 400 units a day at $6 each and is open 350 days a year. What is its annual revenue, and what would you compare it against?' },
        { dim: 'judgment', question: 'Same airline: both costs and revenue are moving. Which two or three drivers would you look at first, and why those?' },
        { dim: 'comms', question: 'In one sentence, summarize the airline problem the way you would open with a partner.' },
        { dim: 'presence', question: 'The interviewer says "I do not think that structure works." How do you respond?' }
      ],

      practice: {
        id: 'gym', label: 'Case Gym',
        modules: [
          { id: 'opening', label: 'Structured Opening',
            question: 'A national coffee-shop chain has had flat same-store sales for two years, even though it keeps opening new locations. Take 60 seconds: how would you structure figuring out what is going on?',
            hint: 'Lead with the answer-shape, use 3-4 MECE buckets, and end with the first hypothesis you would test.',
            scoredOn: ['structure', 'comms', 'judgment'] },
          { id: 'sizing', label: 'Market Sizing',
            question: 'Estimate how many paid parking spaces there are at one large US airport. Walk me through your assumptions out loud.',
            hint: 'Pick one clear path, round sensibly, and say what the number would actually be used for.',
            scoredOn: ['quant', 'comms'] },
          { id: 'profit', label: 'Profitability',
            question: 'A regional grocery chain\u2019s profit fell about 15% last year while revenue stayed flat. How would you find the driver?',
            hint: 'Split profit into revenue and cost, then go one level deeper before you start guessing.',
            scoredOn: ['structure', 'quant', 'judgment'] },
          { id: 'fullcase', label: 'Full Case',
            question: 'PharmaCo makes a branded drug that loses patent protection next year. Management is thinking about buying a generic-drug manufacturer to soften the blow. Should they? Work it end to end.',
            hint: 'Structure first, then quantify the patent-cliff impact, then take a clear stance with the key risks.',
            scoredOn: ['structure', 'quant', 'judgment', 'comms'] },
          { id: 'synth', label: 'Synthesis',
            question: 'You have found that about 70% of the margin drop comes from rising last-mile delivery costs, and a competitor just cut its delivery fees. Give the CEO your recommendation in 60 seconds.',
            hint: 'Answer-first, two or three reasons, name the biggest risk, and one next step.',
            scoredOn: ['comms', 'judgment', 'presence'] }
        ]
      },

      banks: [
        { id: 'library', label: 'Case Library', kind: 'library', hint: 'Full case briefs. Read the setup, then practice it end to end.',
          items: [
            { label: 'Profitability - Grocery Chain', question: 'A regional grocery chain\u2019s profit fell ~15% on flat revenue. Find the driver and recommend a fix.', hint: 'Isolate revenue vs. cost, then drill into the cost side.', scoredOn: ['structure', 'quant', 'judgment'] },
            { label: 'Market Entry - Streaming in India', question: 'A US streaming service is deciding whether to launch in India. Should it, and how?', hint: 'Market attractiveness, ability to win, economics, then a clear go / no-go.', scoredOn: ['structure', 'judgment', 'comms'] },
            { label: 'M&A - PharmaCo Patent Cliff', question: 'Should PharmaCo acquire a generics maker before its patent expires?', hint: 'Quantify the cliff, then weigh the deal against the alternatives.', scoredOn: ['structure', 'quant', 'judgment'] },
            { label: 'Market Sizing - Airport Parking', question: 'Size the annual revenue of parking at one large US airport.', hint: 'Bottoms-up: spaces, turnover, price, utilization.', scoredOn: ['quant', 'comms'] },
            { label: 'Growth - Boutique Gym Chain', question: 'A boutique gym chain has stalled at 20 locations. Where is the next leg of growth?', hint: 'Same-store vs. new units vs. new formats.', scoredOn: ['judgment', 'structure', 'comms'] }
          ] },
        { id: 'fitbank', label: 'Fit / PEI', kind: 'runner', hint: 'Personal Experience questions. Answer with one specific story, well structured.',
          items: [
            { label: 'Personal Impact', question: 'Tell me about a time you persuaded a group to change course when they initially disagreed with you.', hint: 'One story, situation-action-result, and make the impact concrete.', scoredOn: ['presence', 'comms'] },
            { label: 'Leadership', question: 'Describe a time you led a team through a setback. What did you do, and how did it end?', hint: 'Show the decision you made under pressure, not just the happy ending.', scoredOn: ['presence', 'comms'] },
            { label: 'Failure', question: 'Walk me through a time you failed at something that mattered. What did you take from it?', hint: 'Own it plainly, then show the change it caused in you.', scoredOn: ['presence', 'comms'] },
            { label: 'Drive', question: 'Tell me about a goal others thought was unrealistic and how you went after it.', hint: 'Quantify the ambition and the result if you can.', scoredOn: ['presence', 'comms'] }
          ] }
      ],

      mockLabel: 'Mock Interview - ex-MBB',
      outcomeStages: ['Applied', 'First Round', 'Final Round', 'Offer']
    },

    /* ============================ FINANCE ============================ */
    finance: {
      id: 'finance',
      label: 'Finance',
      tagline: 'Investment banking & private equity recruiting',
      scale: ['Novice', 'Developing', 'Strong', 'Interview-ready'],

      firms: [
        { id: 'gs', name: 'Goldman Sachs', short: 'GS', note: 'Rapid-fire technicals plus a genuine culture-fit read.', emphasis: ['technical', 'comms'] },
        { id: 'ms', name: 'Morgan Stanley', short: 'MS', note: 'Markets awareness and a convincing "why banking" story.', emphasis: ['commercial', 'comms'] },
        { id: 'pe', name: 'PE / Buyside (On-Cycle)', short: 'PE', note: 'LBO fluency and real investment judgment - would you buy it?', emphasis: ['valuation', 'modeling', 'commercial'] }
      ],

      rubric: {
        id: 'finance-tech-fit', name: 'Technical & Fit', author: 'Program Editor', status: 'Published', version: 'v2',
        dims: [
          { id: 'technical', name: 'Technical Accuracy', definition: 'Accounting and finance mechanics are correct and confident - no hand-waving.',
            levels: ['Core mechanics wrong or guessed.',
                     'Roughly right but hesitant; misses second-order effects.',
                     'Accurate and confident on standard technicals.',
                     'Airtight; handles curveballs and second-order effects cleanly.'] },
          { id: 'valuation', name: 'Valuation Fluency', definition: 'Moves comfortably across DCF, comps and precedents, and knows when each applies.',
            levels: ['Confuses the methods or misuses multiples.',
                     'Knows the methods but not the trade-offs.',
                     'Applies the right method and explains why.',
                     'Fluent across methods; reconciles them into a single view.'] },
          { id: 'modeling', name: 'Modeling Logic', definition: 'Builds clean, defensible logic and flags assumptions out loud.',
            levels: ['Logic breaks or assumptions are invisible.',
                     'Works, but messy and assumptions unstated.',
                     'Clean, well-labeled logic with stated assumptions.',
                     'Elegant, pressure-tested logic that anticipates sensitivities.'] },
          { id: 'commercial', name: 'Commercial Sense', definition: 'Has a point of view on the business or the deal, not just the math.',
            levels: ['Only mechanics; no view on the business.',
                     'Generic commentary; no real stance.',
                     'A clear, defensible view on the deal or company.',
                     'Sharp investment judgment; weighs risk and reward like an investor.'] },
          { id: 'comms', name: 'Communication', definition: 'The "walk me through" is clear, structured and confident.',
            levels: ['Loses the thread; the interviewer has to steer.',
                     'Understandable but meandering.',
                     'Structured, confident walk-through.',
                     'Crisp and senior; could present to the deal team.'] }
        ]
      },

      diagnosticItems: [
        { dim: 'technical', question: 'Depreciation goes up by $10 with a 25% tax rate. What happens to net income?' },
        { dim: 'valuation', question: 'When would you value a company on EV/EBITDA instead of P/E?' },
        { dim: 'modeling', question: 'In an LBO, what are the two or three levers that drive returns?' },
        { dim: 'commercial', question: 'Name a company you think is a good business and tell me why in two sentences.' },
        { dim: 'comms', question: 'Walk me through your resume in about a minute.' }
      ],

      practice: {
        id: 'gym', label: 'Modeling Lab',
        modules: [
          { id: 'threestmt', label: 'Three-Statement Flow',
            question: 'Depreciation increases by $10 and the tax rate is 25%. Walk me through how the income statement, balance sheet and cash-flow statement all change.',
            hint: 'Start at the income statement, follow the cash, then make the balance sheet balance.',
            scoredOn: ['technical', 'comms'] },
          { id: 'dcf', label: 'DCF',
            question: 'Walk me through a DCF. For unlevered free cash flow, what discount rate do you use, and why that one?',
            hint: 'Project FCF, discount at WACC, add terminal value, then bridge to equity value.',
            scoredOn: ['valuation', 'technical', 'comms'] },
          { id: 'comps', label: 'Comps & Multiples',
            question: 'Company A trades at 8x EV/EBITDA and Company B at 12x. Give me three reasons the gap might be justified.',
            hint: 'Growth, margins, risk, capital intensity - tie each reason back to the multiple.',
            scoredOn: ['valuation', 'commercial', 'comms'] },
          { id: 'lbo', label: 'LBO Quick Math',
            question: 'A sponsor buys a business for 10x EBITDA using 6x of debt. Five years later it exits at the same multiple, EBITDA is up 40%, and half the debt is repaid. Roughly what is the MOIC?',
            hint: 'Compare entry equity with exit equity: grow EBITDA, then subtract the remaining debt.',
            scoredOn: ['modeling', 'valuation', 'commercial'] }
        ]
      },

      banks: [
        { id: 'qbank', label: 'Technical Q Bank', kind: 'runner', hint: 'Rapid-fire technicals. Answer out loud, concisely.',
          items: [
            { label: 'One Statement', question: 'If you could only see one of the three financial statements to judge a company\u2019s health, which would you pick and why?', hint: 'Most people say cash flow - be ready to defend it.', scoredOn: ['technical', 'comms'] },
            { label: 'EV vs. Equity', question: 'Why do we pair enterprise value with EBITDA, but equity value with net income?', hint: 'Line up who each metric belongs to: all capital vs. shareholders.', scoredOn: ['technical', 'valuation'] },
            { label: 'Terminal Growth', question: 'What happens to a DCF value if you raise the terminal growth rate, and what is the risk?', hint: 'It rises fast - explain why terminal value dominates.', scoredOn: ['valuation', 'technical'] },
            { label: 'Working Capital', question: 'How can a growing company with negative working capital fund itself?', hint: 'Customers pay before suppliers do - name a business that does this.', scoredOn: ['technical', 'commercial'] },
            { label: 'Goodwill', question: 'Where does goodwill come from, and what happens when it is impaired?', hint: 'Purchase price above fair value; impairment hits the income statement.', scoredOn: ['technical', 'comms'] }
          ] },
        { id: 'pitch', label: 'Stock Pitch', kind: 'builder', hint: 'Build a pitch you would actually defend in the room.',
          prompt: 'Pitch me a long you genuinely believe in.',
          items: [
            { label: 'Thesis', question: 'In two sentences, why is this a buy right now?' },
            { label: 'Why the market is wrong', question: 'What does the market misunderstand about this company?' },
            { label: 'Catalyst', question: 'What happens in the next 6-12 months that proves you right?' },
            { label: 'Valuation', question: 'What is it worth, and how did you get there?' },
            { label: 'Risks', question: 'What would make you wrong, and how would you spot it early?' }
          ] },
        { id: 'behavioral', label: 'Behavioral', kind: 'runner', hint: 'Story-driven answers. Be specific, not generic.',
          items: [
            { label: 'Resume Walk', question: 'Walk me through your resume - hit the decisions, not the timeline.', hint: 'Three or four turning points, each with a "why".', scoredOn: ['commercial', 'comms'] },
            { label: 'Why Banking', question: 'Why investment banking, and why our firm specifically?', hint: 'Connect a real experience to the work - avoid the prestige answer.', scoredOn: ['commercial', 'comms'] },
            { label: 'Pressure', question: 'Tell me about a time you delivered under brutal deadlines. What did you actually do?', hint: 'Show the trade-offs you made, not just the hours.', scoredOn: ['commercial', 'comms'] },
            { label: 'In the News', question: 'Tell me about a deal or company in the news you have been following and what you make of it.', hint: 'Have a view, and a reason for it.', scoredOn: ['commercial', 'comms'] }
          ] }
      ],

      mockLabel: 'Mock Interview - ex-IB / PE',
      outcomeStages: ['Applied', 'First Round', 'Superday', 'Offer']
    },

    /* ============================ ENTREPRENEUR ============================ */
    entrepreneur: {
      id: 'entrepreneur',
      label: 'Entrepreneur',
      tagline: 'Pitch, traction & investor readiness',
      scale: ['Rough', 'Developing', 'Sharp', 'Investor-ready'],

      firms: [
        { id: 'yc', name: 'Y Combinator', short: 'YC', note: 'Clarity, growth and default-alive thinking. Talk like a human.', emphasis: ['problem', 'narrative'] },
        { id: 'seed', name: 'Seed VC', short: 'Seed', note: 'Market, wedge, why-now and founder-market fit.', emphasis: ['fmfit', 'investorqa'] },
        { id: 'angel', name: 'Angel / Pre-seed', short: 'Angel', note: 'Evidence of a real problem and early pull.', emphasis: ['problem', 'traction'] }
      ],

      rubric: {
        id: 'venture-readiness', name: 'Venture Readiness', author: 'Program Editor', status: 'In Review', version: 'v1',
        dims: [
          { id: 'problem', name: 'Problem Clarity', definition: 'Names a real, specific, painful problem for a specific customer.',
            levels: ['Vague problem; no clear customer.',
                     'A real problem, but broad or "nice to have".',
                     'A specific, painful problem for a named customer.',
                     'An urgent, expensive problem the customer already tries to solve.'] },
          { id: 'fmfit', name: 'Founder-Market Fit', definition: 'Shows why this founder, and why now - an earned insight.',
            levels: ['No particular reason it is this team.',
                     'Some relevant background; the insight is thin.',
                     'Clear founder-market fit and a real insight.',
                     'An unfair advantage and an insight others do not have.'] },
          { id: 'narrative', name: 'Narrative & Persuasion', definition: 'Tells a crisp, memorable story without jargon.',
            levels: ['Jargon salad; hard to follow.',
                     'Understandable but forgettable.',
                     'A clear, well-sequenced story.',
                     'Memorable and sharp; you could repeat it back.'] },
          { id: 'traction', name: 'Traction Evidence', definition: 'Backs claims with real signals and frames momentum honestly.',
            levels: ['No evidence, or vanity metrics only.',
                     'Some signal, but framed loosely.',
                     'Real signals, framed honestly.',
                     'Compelling momentum with credible proof.'] },
          { id: 'investorqa', name: 'Investor Q&A', definition: 'Handles hard questions - moat, why-now, competition - without deflecting.',
            levels: ['Deflects or gets defensive.',
                     'Answers, but misses the real concern.',
                     'Addresses the concern directly.',
                     'Turns hard questions into strengths.'] }
        ]
      },

      diagnosticItems: [
        { dim: 'problem', question: 'In one sentence, what problem do you solve and for whom?' },
        { dim: 'fmfit', question: 'Why are you the right person to build this, and why now?' },
        { dim: 'narrative', question: 'Explain what you do to a smart 12-year-old in two sentences.' },
        { dim: 'traction', question: 'What is the single strongest piece of evidence that people want this?' },
        { dim: 'investorqa', question: 'What is the hardest question investors ask you, and how do you answer it?' }
      ],

      practice: {
        id: 'gym', label: 'Pitch Studio',
        modules: [
          { id: 'oneliner', label: 'The One-Liner',
            question: 'In two sentences, what do you do and who is it for? Say it the way you would to an investor who gives you 30 seconds in an elevator.',
            hint: 'Name the customer and the pain first; save the clever wording for later.',
            scoredOn: ['problem', 'narrative'] },
          { id: 'problemframe', label: 'Problem Framing',
            question: 'Describe the last time your target customer hit this problem. What did they actually do instead of using you?',
            hint: 'Tell it as a real story about one person, not a market.',
            scoredOn: ['problem', 'narrative', 'traction'] },
          { id: 'decklogic', label: 'Deck Logic',
            question: 'Your deck says the market is $50B. An investor asks how you got there. Walk through your bottoms-up build.',
            hint: 'Customers times price times frequency beats a top-down billion-dollar number.',
            scoredOn: ['narrative', 'investorqa'] },
          { id: 'demo', label: 'Demo Narrative',
            question: 'Give a 60-second walkthrough of your product as if the investor has never seen it. Lead with the one thing that makes them lean in.',
            hint: 'Show the magic moment first; skip the settings menu.',
            scoredOn: ['narrative', 'traction'] }
        ]
      },

      banks: [
        { id: 'traction', label: 'Traction Story', kind: 'builder', hint: 'Assemble an honest momentum story, section by section.',
          prompt: 'Frame your progress as momentum - without overstating it.',
          items: [
            { label: 'Where we started', question: 'Where was this three months ago?' },
            { label: 'What changed', question: 'What did you ship or learn that moved things?' },
            { label: 'The number that matters', question: 'What is the one metric you would stake your credibility on?' },
            { label: 'What it means', question: 'Why does that signal real demand, not noise?' },
            { label: 'Use of funds', question: 'What will the next dollars actually buy?' }
          ] },
        { id: 'investorqa', label: 'Investor Q&A', kind: 'runner', hint: 'The hard questions. Answer them straight.',
          items: [
            { label: 'Moat', question: 'What stops a big incumbent from copying this the day after you prove it works?', hint: 'Name a durable advantage - data, distribution, switching cost - not "we execute faster".', scoredOn: ['investorqa', 'narrative'] },
            { label: 'Why Now', question: 'Why could this not have been built five years ago, and why is it too late in two?', hint: 'Point to a specific shift - cost, behavior, regulation - that just happened.', scoredOn: ['investorqa', 'fmfit'] },
            { label: 'Market', question: 'Walk me through your bottoms-up market size, not the top-down number.', hint: 'Start from real customers and what they would pay.', scoredOn: ['investorqa', 'narrative'] },
            { label: 'Competition', question: 'Who is the competitor you least like talking about, and why?', hint: 'Naming it honestly builds more trust than pretending you have none.', scoredOn: ['investorqa', 'narrative'] },
            { label: 'Team', question: 'Why is this the team that wins this market?', hint: 'Tie each founder to a concrete reason you will out-execute.', scoredOn: ['investorqa', 'fmfit'] }
          ] },
        { id: 'peerpod', label: 'Founder Pod', kind: 'pod', hint: 'Your accountability pod - shared readiness keeps you honest.',
          items: ['Pod - Idea stage', 'Pod - Building', 'Pod - Raising', 'Pod - Launched'] }
      ],

      mockLabel: 'Investor Mock - Operator / VC',
      outcomeStages: ['Outreach', 'First Meeting', 'Partner Meeting', 'Term Sheet / Admit']
    }
  }
};
