const deck = await artifactSession.run(async ({ presentation }) => {
  const W = 1280;
  const H = 720;
  const C = {
    ink: '#1F1C35',
    muted: '#6D6880',
    purple: '#6846E8',
    violet: '#8A63F2',
    lavender: '#EEE9FF',
    cloud: '#F8F7FC',
    blue: '#DFF1FF',
    sky: '#77BDEB',
    coral: '#FF8E7C',
    green: '#46B99A',
    white: '#FFFFFF',
    line: '#DCD7EA',
  };
  const lineNone = { style: 'solid', fill: 'none', width: 0 };
  const lineSoft = { style: 'solid', fill: C.line, width: 1 };
  const assetRoot = '/Users/abhijithutla/UTD_Fall2026/HCI/HomeHearts_DP4/.codex-deck-assets';

  function box(slide, name, x, y, w, h, fill, radius = 24, line = lineNone) {
    return slide.shapes.add({ name, geometry: 'roundRect', position: { left: x, top: y, width: w, height: h }, fill, line, borderRadius: radius });
  }
  function rect(slide, name, x, y, w, h, fill, line = lineNone) {
    return slide.shapes.add({ name, geometry: 'rect', position: { left: x, top: y, width: w, height: h }, fill, line });
  }
  function circle(slide, name, x, y, d, fill, line = lineNone) {
    return slide.shapes.add({ name, geometry: 'ellipse', position: { left: x, top: y, width: d, height: d }, fill, line });
  }
  function txt(slide, name, value, x, y, w, h, size = 20, color = C.ink, bold = false, align = 'left') {
    const shape = slide.shapes.add({ name, geometry: 'textbox', position: { left: x, top: y, width: w, height: h }, fill: 'none', line: lineNone });
    shape.text = value;
    const pointSize = `${Math.round(Number(size) * 0.75 * 2) / 2}pt`;
    shape.text.style = { typeface: 'Aptos', fontSize: pointSize, color, bold, alignment: align };
    return shape;
  }
  function label(slide, name, value, x, y, w, color = C.purple) {
    return txt(slide, name, value.toUpperCase(), x, y, w, 24, 13, color, true);
  }
  function rule(slide, x, y, w, color = C.line) {
    rect(slide, `rule-${x}-${y}`, x, y, w, 2, color);
  }
  function arrow(slide, x, y, color = C.purple) {
    txt(slide, `arrow-${x}-${y}`, '→', x, y, 40, 40, 29, color, true, 'center');
  }
  function footer(slide, page, section = 'DP6 / HOMEHEARTS') {
    rule(slide, 64, 678, 1152, C.line);
    txt(slide, 'footer-section', section, 64, 688, 480, 18, 10, C.muted, true);
    txt(slide, 'footer-page', String(page).padStart(2, '0'), 1150, 688, 66, 18, 10, C.muted, true, 'right');
  }
  function addImage(slide, name, path, x, y, w, h, fit = 'contain', radius = 0) {
    return slide.images.add({ name, path, alt: name, fit, position: { left: x, top: y, width: w, height: h }, ...(radius ? { geometry: 'roundRect', borderRadius: radius } : {}) });
  }

  // 01 — cover
  {
    const s = presentation.slides.add();
    s.background.fill = C.cloud;
    circle(s, 'cover-orb', 850, 0, 420, C.lavender);
    circle(s, 'cover-orb-small', 1065, 485, 210, C.blue);
    label(s, 'cover-kicker', 'DP6 FINAL PROTOTYPE', 72, 80, 360, C.purple);
    txt(s, 'cover-title', 'A calmer way\nforward', 72, 132, 640, 180, 58, C.ink, true);
    txt(s, 'cover-subtitle', 'HomeHearts helps renters move from\nuncertainty to one clear next step', 76, 338, 520, 72, 24, C.muted, false);
    box(s, 'cover-pill', 76, 448, 300, 54, C.purple, 27);
    txt(s, 'cover-pill-text', 'Dallas-first housing help', 96, 464, 260, 24, 16, C.white, true);
    txt(s, 'cover-team', 'Abhijith Utla  ·  Krishang Mandala  ·  Sreyasri Surapaneni  ·  AJ Yaseen', 76, 620, 710, 22, 12, C.muted, false);
    box(s, 'cover-logo-frame', 810, 132, 350, 350, C.white, 42, lineSoft);
    addImage(s, 'cover-logo', `${assetRoot}/home.png`, 845, 167, 280, 280, 'contain', 36);
    label(s, 'cover-tag', 'MOBILE-FIRST  /  LOCAL-FIRST  /  EXPLAINABLE', 812, 520, 400, C.purple);
    footer(s, 1, 'HOMEHEARTS / DP6 FINAL');
  }

  // 02 — product POV and three tasks
  {
    const s = presentation.slides.add();
    s.background.fill = C.white;
    label(s, 'pov-kicker', 'THE PRODUCT POV', 64, 52, 320);
    txt(s, 'pov-title', 'A housing crisis is already\nenough to carry.', 64, 86, 720, 90, 38, C.ink, true);
    txt(s, 'pov-copy', 'HomeHearts keeps the interface calm, the claims honest, and the next action visible.', 66, 196, 710, 32, 18, C.muted);
    box(s, 'pov-card', 64, 260, 460, 188, C.lavender, 28);
    label(s, 'pov-card-label', 'WHO IT IS FOR', 92, 290, 250, C.purple);
    txt(s, 'pov-card-copy', 'Renters facing a rent increase, eviction, utility shutoff, homelessness, or a move — often on a phone and under time pressure.', 92, 330, 382, 90, 20, C.ink, true);
    box(s, 'principle-card', 552, 260, 664, 188, C.blue, 28);
    label(s, 'principle-label', 'DESIGN PRINCIPLE', 584, 290, 300, '#1977B8');
    txt(s, 'principle-copy', 'Don’t make people read a directory.\nMake the next decision feel possible.', 584, 330, 560, 74, 28, C.ink, true);
    label(s, 'task-kicker', 'EXACTLY THREE DEMO TASKS', 64, 500, 360, C.purple);
    const tasks = [
      ['01', 'Compare costs', 'Stay or move?'],
      ['02', 'Find assistance', 'Which leads fit?'],
      ['03', 'Prepare & follow up', 'What happens next?'],
    ];
    tasks.forEach(([n, title, sub], i) => {
      const x = 64 + i * 384;
      box(s, `task-${n}`, x, 536, 352, 94, i === 0 ? C.lavender : i === 1 ? '#FFF0ED' : '#E7F7F2', 20, lineSoft);
      txt(s, `task-number-${n}`, n, x + 20, 558, 42, 26, 16, i === 0 ? C.purple : i === 1 ? '#D55A49' : '#23866F', true);
      txt(s, `task-title-${n}`, title, x + 76, 550, 230, 26, 19, C.ink, true);
      txt(s, `task-sub-${n}`, sub, x + 76, 580, 230, 22, 14, C.muted);
    });
    footer(s, 2);
  }

  // 03 — flow
  {
    const s = presentation.slides.add();
    s.background.fill = C.cloud;
    label(s, 'flow-kicker', 'THE CORE EXPERIENCE', 64, 52, 300);
    txt(s, 'flow-title', 'From “I don’t know where to start”\nto a real next step.', 64, 88, 820, 90, 38, C.ink, true);
    txt(s, 'flow-copy', 'Three connected moments keep the user oriented.', 66, 196, 520, 30, 18, C.muted);
    const steps = [
      { x: 64, tone: C.blue, n: '01', title: 'Answer three things', body: 'Need · timing · ZIP', icon: '⌁' },
      { x: 432, tone: C.lavender, n: '02', title: 'See explainable leads', body: 'Fit · status · source', icon: '✦' },
      { x: 800, tone: '#FFF0ED', n: '03', title: 'Keep going', body: 'Files · call notes · plan', icon: '✓' },
    ];
    steps.forEach((stp, i) => {
      box(s, `flow-card-${i}`, stp.x, 284, 312, 260, stp.tone, 28, lineSoft);
      circle(s, `flow-icon-${i}`, stp.x + 28, 316, 54, C.white);
      txt(s, `flow-icon-text-${i}`, stp.icon, stp.x + 28, 329, 54, 28, 22, C.purple, true, 'center');
      label(s, `flow-num-${i}`, stp.n, stp.x + 28, 398, 60, C.purple);
      txt(s, `flow-title-${i}`, stp.title, stp.x + 28, 430, 256, 34, 24, C.ink, true);
      txt(s, `flow-body-${i}`, stp.body, stp.x + 28, 480, 256, 28, 17, C.muted);
      if (i < 2) arrow(s, stp.x + 326, 390, C.purple);
    });
    box(s, 'flow-bottom', 64, 584, 1048, 54, C.white, 27, lineSoft);
    txt(s, 'flow-bottom-text', 'The interface always answers: What is this? What is confirmed? What can I do next?', 92, 600, 990, 22, 16, C.ink, true, 'center');
    footer(s, 3);
  }

  // 04 — live demo proof
  {
    const s = presentation.slides.add();
    s.background.fill = C.white;
    label(s, 'demo-kicker', 'LIVE DEMO PROOF', 64, 52, 300);
    txt(s, 'demo-title', 'The prototype is built around action,\nnot explanation.', 64, 88, 820, 90, 38, C.ink, true);
    txt(s, 'demo-copy', 'Each task ends with a visible state change the evaluator can see.', 66, 196, 740, 30, 18, C.muted);
    box(s, 'screen-frame', 64, 270, 310, 336, C.cloud, 28, lineSoft);
    addImage(s, 'compare-screen', `${assetRoot}/screen1.png`, 83, 284, 272, 300, 'contain', 18);
    label(s, 'screen-label', 'TASK 01', 420, 276, 200, C.purple);
    txt(s, 'screen-title', 'Compare costs', 420, 310, 360, 38, 27, C.ink, true);
    txt(s, 'screen-body', 'Enter real inputs,\nchange the horizon,\nsee the stay/move outcome.', 420, 365, 420, 98, 20, C.muted);
    rule(s, 420, 488, 410);
    label(s, 'live-note-label', 'WHAT THE USER CAN DO', 420, 510, 260, C.purple);
    txt(s, 'live-note', 'Edit · toggle · calculate · undo', 420, 542, 420, 28, 18, C.ink, true);
    box(s, 'proof-card', 872, 270, 344, 336, C.lavender, 28);
    label(s, 'proof-label', 'TASKS 02 + 03', 900, 300, 230, C.purple);
    txt(s, 'proof-title', 'Matches →\nplan →\nfollow-up', 900, 346, 270, 120, 31, C.ink, true);
    txt(s, 'proof-copy', 'Real file picker\nLocal document reuse\nSaved provider call notes', 900, 500, 260, 76, 17, C.muted, true);
    footer(s, 4);
  }

  // 05 — architecture / implementation
  {
    const s = presentation.slides.add();
    s.background.fill = C.cloud;
    label(s, 'build-kicker', 'IMPLEMENTATION', 64, 52, 280);
    txt(s, 'build-title', 'Built for a phone.\nResilient by default.', 64, 88, 600, 90, 38, C.ink, true);
    txt(s, 'build-copy', 'Expo Go for the demo; React Native + TypeScript for the product surface.', 66, 196, 690, 30, 18, C.muted);
    box(s, 'stack-card', 64, 282, 514, 310, C.white, 26, lineSoft);
    const stack = [
      ['RUNTIME', 'Expo SDK 58  ·  Expo Router  ·  React Native'],
      ['STATE', 'Zustand + AsyncStorage  ·  no account required'],
      ['DATA', 'Curated catalog  ·  HUD benchmarks  ·  ZIP boundaries'],
      ['FILES', 'Real PDF/image picker  →  device cache  →  reusable Documents library'],
    ];
    stack.forEach(([head, body], i) => {
      const y = 314 + i * 66;
      label(s, `stack-head-${i}`, head, 94, y, 120, i === 2 ? '#1977B8' : C.purple);
      txt(s, `stack-body-${i}`, body, 94, y + 24, 428, 24, 14.5, C.ink, true);
      if (i < stack.length - 1) rule(s, 94, y + 54, 420, C.line);
    });
    box(s, 'architecture-frame', 622, 282, 594, 310, C.white, 26, lineSoft);
    addImage(s, 'architecture-image', `${assetRoot}/screen2.png`, 646, 322, 546, 234, 'contain', 18);
    label(s, 'hardcoded-label', 'HARDCODED / CURATED DATA IS LABELED', 64, 626, 440, C.purple);
    txt(s, 'hardcoded-copy', 'Provider leads and HUD values are reference data; the UI shows source dates and asks users to verify intake.', 470, 626, 746, 24, 14, C.muted, false, 'right');
    footer(s, 5);
  }

  // 06 — feedback decisions
  {
    const s = presentation.slides.add();
    s.background.fill = C.white;
    label(s, 'feedback-kicker', 'FEEDBACK → PRODUCT DECISIONS', 64, 52, 420);
    txt(s, 'feedback-title', 'The final pass is quieter,\nclearer, and more honest.', 64, 88, 780, 90, 38, C.ink, true);
    txt(s, 'feedback-copy', 'High-risk issues became interaction rules, not extra paragraphs.', 66, 196, 720, 30, 18, C.muted);
    const rows = [
      ['CLARITY', '#7 · #9', 'Recovery states, urgent entry, no swipe-only gate', C.blue],
      ['TRUST', '#10 · #11 · #12 · #14 · #15', 'Validated inputs, timing, source dates, match reasons', C.lavender],
      ['CONTINUITY', '#18 · #19 · #21 · #22 · #23 · #24 · #26', 'Reusable files, dates, undo, notes, referrals, locations', '#FFF0ED'],
      ['DELIVERY', '#27 · #28 · #29 · #30', 'Source / ReadMe / Team packets + editable final deck', '#E7F7F2'],
    ];
    rows.forEach(([head, issue, outcome, tone], i) => {
      const y = 280 + i * 76;
      box(s, `feedback-row-${i}`, 64, y, 1152, 60, tone, 18, lineSoft);
      label(s, `feedback-head-${i}`, head, 88, y + 18, 160, i === 1 ? C.purple : i === 2 ? '#D55A49' : i === 3 ? '#23866F' : '#1977B8');
      txt(s, `feedback-issue-${i}`, issue, 278, y + 17, 230, 24, 14, C.ink, true);
      txt(s, `feedback-outcome-${i}`, outcome, 530, y + 17, 630, 24, 15, C.ink, false);
    });
    box(s, 'quality-card', 64, 602, 1152, 44, C.ink, 20);
    txt(s, 'quality-text', 'QUALITY ARGUMENT  ·  Reduce cognitive load, expose uncertainty, preserve recovery, and keep the next action reachable.', 88, 615, 1100, 18, 13, C.white, true, 'center');
    footer(s, 6);
  }

  // 07 — ready + honest limits
  {
    const s = presentation.slides.add();
    s.background.fill = C.cloud;
    label(s, 'ready-kicker', 'READY FOR REVIEW', 64, 52, 300);
    txt(s, 'ready-title', 'Show the work.\nName the limits.', 64, 88, 620, 90, 38, C.ink, true);
    box(s, 'run-card', 64, 264, 516, 286, C.purple, 28);
    txt(s, 'run-title', 'Run locally', 94, 300, 300, 34, 28, C.white, true);
    txt(s, 'run-command-1', 'npm ci\nnpm run web', 94, 356, 380, 68, 22, C.white, true);
    txt(s, 'run-command-2', 'Expo Go:  npx expo start --go --lan', 94, 458, 400, 24, 15, '#E9E3FF', true);
    txt(s, 'run-commit', 'Verified code: c80e3e2', 94, 510, 360, 20, 13, '#E9E3FF', false);
    box(s, 'limit-card', 626, 264, 590, 286, C.white, 28, lineSoft);
    label(s, 'limit-label', 'HUMAN-OWNED BEFORE SUBMISSION', 658, 300, 420, C.purple);
    txt(s, 'limit-copy', '• Teammate confirmation for individual contributions\n• Physical target-device run + 8-minute rehearsal\n• Demo signup, final ZIP upload, grading access\n\nThese are documented as open dependencies — not silently claimed as complete.', 658, 344, 510, 130, 18, C.ink, true);
    label(s, 'repo-label', 'GITHUB', 64, 600, 120, C.purple);
    txt(s, 'repo-link', 'github.com/rigshank/HomeHearts', 160, 598, 470, 26, 18, C.ink, true);
    txt(s, 'repo-note', 'Source, ReadMe, Team, and this editable deck are in final-deliverables/.', 660, 600, 556, 26, 14, C.muted, false, 'right');
    footer(s, 7, 'HOMEHEARTS / DP6 HANDOFF');
  }

  return { slides: presentation.slides.items.length };
}, { artifactType: 'presentation', create: true, title: 'HomeHearts DP6 Final' });

nodeRepl.write(JSON.stringify(deck));
