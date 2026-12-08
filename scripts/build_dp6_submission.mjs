import fs from "node:fs/promises";
import path from "node:path";
import { Presentation, PresentationFile } from "/Users/abhijithutla/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";

const workspaceDir = "/Users/abhijithutla/UTD_Fall2026/HCI/HomeHearts_DP4";
const buildDir = path.join(workspaceDir, ".codex-deck-build", "dp6-submission");
const renderDir = path.join(buildDir, "rendered");
const draftPath = path.join(buildDir, "HomeHearts_DP6_Final.draft.pptx");
const finalPath = path.join(workspaceDir, "final-deliverables", "HomeHearts_DP6_Final.pptx");

const W = 1280;
const H = 720;
const C = {
  canvas: "#FBFAFE",
  lavenderCanvas: "#F4F0FF",
  ink: "#211F2B",
  muted: "#726D7F",
  softMuted: "#9A94A8",
  border: "#E2DCEF",
  purple: "#6C4EE3",
  purpleDark: "#3B247B",
  purpleDeep: "#291650",
  purpleSoft: "#EDE6FF",
  lavender: "#D9C9FF",
  coral: "#E96D61",
  coralSoft: "#FFF0EC",
  green: "#2D906F",
  greenSoft: "#EAF8F1",
  blue: "#2B83C6",
  blueSoft: "#EAF5FF",
  white: "#FFFFFF",
  black: "#18151F",
};

const assetPaths = {
  logo: path.join(workspaceDir, "src/logo.png"),
  hero: path.join(workspaceDir, "src/homescreenicon.png"),
  landing: path.join(workspaceDir, "brag-output-2026-12-05-224743/brag.jpg"),
  intake: path.join(workspaceDir, ".codex-deck-assets/dp3/ppt/media/image35.png"),
  matches: path.join(workspaceDir, ".codex-deck-assets/dp3/ppt/media/image28.png"),
  compare: path.join(workspaceDir, ".codex-deck-assets/dp3/ppt/media/image26.png"),
  prep: path.join(workspaceDir, ".codex-deck-assets/dp3/ppt/media/image27.png"),
  script: path.join(workspaceDir, ".codex-deck-assets/dp3/ppt/media/image39.png"),
};

const blobs = {};
const noLine = { style: "solid", fill: "none", width: 0 };

function addShape(slide, geometry, position, fill = "none", line = noLine, extra = {}) {
  return slide.shapes.add({ geometry, position, fill, line, ...extra });
}

function addText(slide, value, position, style = {}) {
  const shape = slide.shapes.add({ geometry: "textbox", position, fill: "none", line: noLine });
  shape.text = value;
  shape.text.insets = 0;
  shape.text.style = {
    typeface: style.typeface || "Aptos",
    fontSize: style.fontSize || "18pt",
    color: style.color || C.ink,
    bold: style.bold || false,
    alignment: style.alignment || "left",
    verticalAlignment: style.verticalAlignment || "top",
    lineSpacing: style.lineSpacing,
    wrap: "square",
    autoFit: "shrinkText",
  };
  return shape;
}

function addRule(slide, x1, y1, x2, y2, color = C.border, width = 1) {
  return addShape(slide, "line", { left: x1, top: y1, width: x2 - x1, height: y2 - y1 }, "none", {
    style: "solid", fill: color, width,
  });
}

function addPill(slide, value, x, y, width, height, fill, color = C.purpleDark, fontSize = "10pt") {
  const pill = addShape(slide, "roundRect", { left: x, top: y, width, height }, fill, noLine, { borderRadius: height / 2 });
  pill.text = value;
  pill.text.insets = 0;
  pill.text.style = {
    typeface: "Aptos", fontSize, color, bold: true, alignment: "center", verticalAlignment: "middle", autoFit: "shrinkText",
  };
  return pill;
}

function addLabel(slide, value, x, y, width = 260, color = C.purple) {
  return addText(slide, value.toUpperCase(), { left: x, top: y, width, height: 22 }, { fontSize: "10pt", color, bold: true });
}

function addPage(slide, page, total = 9, dark = false) {
  addText(slide, `${String(page).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, { left: 1140, top: 680, width: 76, height: 18 }, { fontSize: "9pt", color: dark ? "#BFB0EA" : C.softMuted, alignment: "right" });
}

function addAmbient(slide, variant = 0, opacity = 1) {
  const left = variant % 2 === 0 ? -190 : 860;
  const right = variant % 2 === 0 ? 850 : -180;
  addShape(slide, "ellipse", { left, top: -180, width: 620, height: 300 }, opacity === 1 ? "#F0E9FF" : "#EDE7FF", noLine);
  addShape(slide, "ellipse", { left: right, top: 540, width: 620, height: 300 }, opacity === 1 ? "#F1EBFF" : "#EEE8FF", noLine);
  addRule(slide, 64, 180 + variant * 12, 1216, 180 + variant * 12, "#E6DDF7", 1.1);
  addRule(slide, 64, 320 + variant * 9, 1216, 320 + variant * 9, "#E7E2F6", 1.1);
}

function addBrand(slide, dark = false) {
  slide.images.add({ blob: blobs.logo, contentType: "image/png", alt: "HomeHearts logo", fit: "contain", position: { left: 64, top: 25, width: 36, height: 36 } });
  addText(slide, "HomeHearts", { left: 108, top: 29, width: 175, height: 24 }, { fontSize: "14pt", color: dark ? C.white : C.ink, bold: true, verticalAlignment: "middle" });
  addText(slide, "DP6 FINAL", { left: 1072, top: 31, width: 86, height: 18 }, { fontSize: "9pt", color: dark ? "#CFC2F0" : C.purple, bold: true, alignment: "right" });
  addRule(slide, 1171, 31, 1216, 31, dark ? "#705B9E" : C.border, 1);
}

function iconSvg(name, color = C.purple) {
  const common = `stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
  const body = {
    heart: `<path ${common} d="M12 20.2s-7-4.2-7-9.1A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 3.1c0 4.9-7 9.1-7 9.1Z"/>`,
    compare: `<path ${common} d="M5 18V9M11 18V5M17 18v-7M3.5 18h15"/>`,
    pin: `<path ${common} d="M12 21s6-5.5 6-11a6 6 0 0 0-12 0c0 5.5 6 11 6 11Z"/><circle ${common} cx="12" cy="10" r="2"/>`,
    checklist: `<rect ${common} x="4" y="4" width="16" height="16" rx="3"/><path ${common} d="m8 12 2.2 2.2L16.5 8"/>`,
    folder: `<path ${common} d="M4 7.5h6l1.6 2H20v8.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path ${common} d="M4 7.5V5.8A1.8 1.8 0 0 1 5.8 4H9l1.6 2H18a2 2 0 0 1 2 2v1.5"/>`,
    phone: `<path ${common} d="M7.2 4.5 9.4 8 7.8 10.2a14 14 0 0 0 6 6l2.2-1.6 3.5 2.2c.6.4.8 1.1.5 1.8l-.7 1.4c-.4.8-1.3 1.2-2.2 1A15.8 15.8 0 0 1 2.8 7.2c-.2-.9.2-1.8 1-2.2l1.4-.7c.7-.3 1.5-.1 2 .2Z"/>`,
    arrow: `<path ${common} d="M4 12h15M13.5 6.5 19 12l-5.5 5.5"/>`,
    check: `<path ${common} d="m5 12 4 4 10-10"/>`,
  }[name] || "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`;
}

function addIcon(slide, name, x, y, width, height, color = C.purple, bg = null) {
  if (bg) addShape(slide, "roundRect", { left: x, top: y, width, height }, bg, noLine, { borderRadius: 15 });
  slide.images.add({ svg: iconSvg(name, color), alt: `${name} icon`, fit: "contain", position: { left: x + width * 0.22, top: y + height * 0.22, width: width * 0.56, height: height * 0.56 } });
}

function addTitle(slide, title, subtitle = "", dark = false) {
  addText(slide, title, { left: 64, top: 75, width: 860, height: 56 }, { fontSize: "30pt", color: dark ? C.white : C.ink, bold: true, lineSpacing: 0.92 });
  if (subtitle) addText(slide, subtitle, { left: 64, top: 137, width: 820, height: 32 }, { fontSize: "14pt", color: dark ? "#D9D0F2" : C.muted });
}

function addPhone(slide, key, x, y, width, height, label, accent = C.purple) {
  addShape(slide, "roundRect", { left: x, top: y, width, height }, C.purpleDeep, noLine, { borderRadius: 28, shadow: "shadow-lg" });
  addShape(slide, "roundRect", { left: x + 7, top: y + 8, width: width - 14, height: height - 16 }, C.white, noLine, { borderRadius: 23 });
  slide.images.add({ blob: blobs[key], contentType: "image/png", alt: `${label} screen`, fit: "cover", geometry: "roundRect", borderRadius: 22, position: { left: x + 10, top: y + 11, width: width - 20, height: height - 22 } });
  addShape(slide, "roundRect", { left: x + width * 0.36, top: y + 16, width: width * 0.28, height: 8 }, C.black, noLine, { borderRadius: 4 });
  addPill(slide, label, x + 8, y + height + 12, width - 16, 28, accent, C.white, "9pt");
}

function addCard(slide, x, y, width, height, fill = C.white, line = C.border, radius = 22) {
  return addShape(slide, "roundRect", { left: x, top: y, width, height }, fill, { style: "solid", fill: line, width: 1 }, { borderRadius: radius, shadow: "shadow-sm" });
}

function addRow(slide, y, issue, fix, color = C.purple) {
  addCard(slide, 64, y, 1152, 58, C.white, C.border, 16);
  addText(slide, issue, { left: 88, top: y + 13, width: 300, height: 28 }, { fontSize: "13pt", color: C.ink, bold: true });
  addRule(slide, 408, y + 14, 408, y + 44, C.border, 1);
  addText(slide, fix, { left: 440, top: y + 13, width: 744, height: 30 }, { fontSize: "11pt", color: C.muted });
  addShape(slide, "ellipse", { left: 388, top: y + 22, width: 9, height: 9 }, color, noLine);
}

function addMiniMetric(slide, x, y, width, value, label, fill, valueColor = C.ink) {
  addCard(slide, x, y, width, 80, fill, fill, 18);
  addText(slide, value, { left: x + 16, top: y + 13, width: width - 32, height: 29 }, { fontSize: "20pt", color: valueColor, bold: true });
  addText(slide, label, { left: x + 16, top: y + 48, width: width - 32, height: 20 }, { fontSize: "10pt", color: C.muted });
}

async function writeBlob(filePath, blob) {
  await fs.writeFile(filePath, new Uint8Array(await blob.arrayBuffer()));
}

function buildDeck() {
  const deck = Presentation.create({ slideSize: { width: W, height: H } });

  // 1. Title / introduction
  {
    const slide = deck.slides.add();
    slide.background.fill = C.canvas;
    addAmbient(slide, 0);
    addShape(slide, "ellipse", { left: 350, top: -190, width: 600, height: 290 }, "#F7F3FF", noLine);
    slide.images.add({ blob: blobs.logo, contentType: "image/png", alt: "HomeHearts logo", fit: "contain", position: { left: 540, top: 128, width: 200, height: 170 } });
    addLabel(slide, "A calmer way forward", 440, 330, 400, C.purple);
    addText(slide, "HomeHearts", { left: 310, top: 369, width: 660, height: 72 }, { fontSize: "40pt", color: C.ink, bold: true, alignment: "center" });
    addText(slide, "One step at a time", { left: 350, top: 454, width: 580, height: 34 }, { fontSize: "17pt", color: C.purple, bold: true, alignment: "center" });
    addText(slide, "Team 17, Abhijith Utla, Krishang Mandala, Sreyasri Surapaneni, AJ Yaseen", { left: 105, top: 652, width: 1070, height: 22 }, { fontSize: "10pt", color: C.muted, alignment: "center" });
    slide.speakerNotes.text = "HomeHearts is a Dallas-first housing assistance prototype. The product promise is simple: make a difficult housing moment easier to start, one clear next step at a time.";
    addPage(slide, 1);
  }

  // 2. POV and target users
  {
    const slide = deck.slides.add();
    slide.background.fill = C.canvas;
    addAmbient(slide, 1);
    addBrand(slide);
    addTitle(slide, "Housing help should start with the person", "We designed for a stressful moment and a small screen");
    addLabel(slide, "Our point of view", 64, 220, 180, C.purple);
    addText(slide, "When housing changes quickly, people need a clear place to see options and save the next step.", { left: 64, top: 258, width: 640, height: 104 }, { fontSize: "24pt", color: C.ink, bold: true, lineSpacing: 0.98 });
    addRule(slide, 64, 392, 706, 392, C.lavender, 3);
    addLabel(slide, "Who we designed for", 64, 428, 220, C.coral);
    addText(slide, "Adults facing rent pressure, displacement, or an urgent move who need help without knowing where to start.", { left: 64, top: 464, width: 640, height: 82 }, { fontSize: "15pt", color: C.muted, lineSpacing: 1.05 });
    addCard(slide, 790, 220, 370, 330, C.white, C.border, 28);
    addLabel(slide, "What mattered most", 826, 254, 220, C.purple);
    const north = [
      ["01", "Clarity", "Show the next step."],
      ["02", "Dignity", "Keep the tone respectful."],
      ["03", "Momentum", "Keep progress in one place."],
    ];
    north.forEach(([number, title, detail], index) => {
      const y = 306 + index * 76;
      addPill(slide, number, 826, y, 40, 26, index === 1 ? C.coralSoft : C.purpleSoft, index === 1 ? C.coral : C.purple, "9pt");
      addText(slide, title, { left: 884, top: y - 1, width: 150, height: 24 }, { fontSize: "14pt", bold: true });
      addText(slide, detail, { left: 884, top: y + 27, width: 230, height: 24 }, { fontSize: "10.5pt", color: C.muted });
    });
    slide.speakerNotes.text = "The POV comes from needfinding: housing instability is not only a search problem. People also need to understand cost trade-offs, gather documents gradually, and know whether a lead is current. The target user is an adult dealing with a housing change who needs a low-friction phone path.";
    addPage(slide, 2);
  }

  // 3. Tasks
  {
    const slide = deck.slides.add();
    slide.background.fill = C.lavenderCanvas;
    addAmbient(slide, 0);
    addBrand(slide);
    addLabel(slide, "Main tasks", 64, 76, 280, C.purple);
    addText(slide, "The three tasks we built around", { left: 64, top: 106, width: 760, height: 58 }, { fontSize: "31pt", color: C.ink, bold: true });
    addText(slide, "Each one gives the user a next step", { left: 64, top: 170, width: 680, height: 28 }, { fontSize: "14pt", color: C.muted });
    const tasks = [
      { x: 64, icon: "compare", color: C.purple, fill: C.purpleSoft, number: "01", title: "Compare costs", detail: "Compare staying with the cost of moving after a rent increase.", footer: "Decision aid" },
      { x: 432, icon: "pin", color: C.coral, fill: C.coralSoft, number: "02", title: "Find assistance", detail: "Answer three questions and review Dallas leads.", footer: "Local leads" },
      { x: 800, icon: "checklist", color: C.green, fill: C.greenSoft, number: "03", title: "Prepare a plan", detail: "Add a document, save a plan, and prepare for a call.", footer: "Follow-up" },
    ];
    tasks.forEach((task) => {
      addCard(slide, task.x, 270, 320, 270, task.fill, task.color, 26);
      addPill(slide, task.number, task.x + 24, 294, 44, 26, task.color, C.white, "9pt");
      addIcon(slide, task.icon, task.x + 252, 291, 44, 44, task.color, C.white);
      addText(slide, task.title, { left: task.x + 24, top: 364, width: 260, height: 36 }, { fontSize: "18pt", bold: true });
      addText(slide, task.detail, { left: task.x + 24, top: 416, width: 270, height: 78 }, { fontSize: "11pt", color: C.muted, lineSpacing: 1.05 });
      addText(slide, task.footer, { left: task.x + 24, top: 510, width: 160, height: 18 }, { fontSize: "9pt", color: task.color, bold: true });
    });
    slide.speakerNotes.text = "These are the three final prototype tasks from the DP work: cost comparison, local assistance matching, and preparation/follow-up. They are deliberately different kinds of help: a decision aid, a search-and-verify path, and a continuity tool.";
    addPage(slide, 3);
  }

  // 4. Heuristic violations and fixes
  {
    const slide = deck.slides.add();
    slide.background.fill = C.canvas;
    addAmbient(slide, 1);
    addBrand(slide);
    addLabel(slide, "UI revisions", 64, 76, 330, C.purple);
    addText(slide, "What we fixed after feedback", { left: 64, top: 106, width: 720, height: 54 }, { fontSize: "30pt", bold: true });
    addText(slide, "DP5 review led to changes in both layout and behavior", { left: 64, top: 168, width: 780, height: 28 }, { fontSize: "14pt", color: C.muted });
    addRow(slide, 230, "Navigation & recovery", "Added back actions, reachable bottom buttons, and a refresh screen.", C.purple);
    addRow(slide, 298, "Cost labels", "Separated move-in costs, added 3/12-month views, totals, and break-even.", C.coral);
    addRow(slide, 366, "Match details", "Added status, checked date, service area, source, and call-to-verify.", C.blue);
    addRow(slide, 434, "Documents", "Added PDF/image picking with preview, replace, remove, and paper-ready states.", C.green);
    addRow(slide, 502, "Plan controls", "Synced document readiness, reschedule/skip/undo, and local-save wording.", C.purple);
    addRow(slide, 570, "Call follow-up", "Added source-linked contact, copy support, and call notes.", C.coral);
    slide.speakerNotes.text = "This slide is the heuristic-violation evidence. DP5 reviewers found ambiguity around cost labels, match confidence, source freshness, back navigation, documents, and plan controls. DP6 addresses each one with a concrete UI or behavior change.";
    addPage(slide, 4);
  }

  // 5. Other usability issues / limits
  {
    const slide = deck.slides.add();
    slide.background.fill = C.purpleDeep;
    addShape(slide, "ellipse", { left: 860, top: -180, width: 580, height: 310 }, "#3B247B", noLine);
    addShape(slide, "ellipse", { left: -220, top: 545, width: 600, height: 280 }, "#382274", noLine);
    addBrand(slide, true);
    addLabel(slide, "What we addressed", 64, 76, 300, C.lavender);
    addText(slide, "What works, and what does not", { left: 64, top: 106, width: 900, height: 54 }, { fontSize: "29pt", color: C.white, bold: true });
    addText(slide, "The prototype stays clear about its limits", { left: 64, top: 168, width: 760, height: 30 }, { fontSize: "14pt", color: "#DCD3F2" });
    addCard(slide, 64, 242, 548, 330, "#39256F", "#5F4D94", 26);
    addLabel(slide, "Addressed", 96, 274, 160, C.lavender);
    const addressed = [
      "Checked dates and source links",
      "Bottom actions stay reachable",
      "Error screen includes refresh",
      "Saved work is local, not submitted",
      "Example data is labeled",
    ];
    addressed.forEach((item, index) => {
      const y = 322 + index * 47;
      addIcon(slide, "check", 96, y, 24, 24, C.green);
      addText(slide, item, { left: 134, top: y + 1, width: 430, height: 31 }, { fontSize: "11pt", color: "#EEE9FA" });
    });
    addCard(slide, 668, 242, 548, 330, "#39256F", "#5F4D94", 26);
    addLabel(slide, "Still limited", 700, 274, 160, "#FFC7BF");
    const limited = [
      "No account or cross-device sync",
      "No reminders, maps, or application submission",
      "Providers still need human verification",
      "ZIP and county boundaries are approximate",
      "Supabase is optional staging, not a finished feature",
    ];
    limited.forEach((item, index) => {
      const y = 322 + index * 47;
      addIcon(slide, "arrow", 700, y, 24, 24, C.coral);
      addText(slide, item, { left: 738, top: y + 1, width: 430, height: 31 }, { fontSize: "11pt", color: "#EEE9FA" });
    });
    addText(slide, "The app helps users prepare. Providers still make the final decision.", { left: 64, top: 618, width: 1040, height: 24 }, { fontSize: "11pt", color: "#DCD3F2", bold: true });
    slide.speakerNotes.text = "The remaining items are not hidden. Accounts, sync, reminders, maps, and real application submission require a larger privacy and service integration scope. For DP6, the better usability decision is to state those limits clearly and keep the local-first experience trustworthy.";
    addPage(slide, 5, 9, true);
  }

  // 6. Quality argument and visuals
  {
    const slide = deck.slides.add();
    slide.background.fill = C.lavenderCanvas;
    addAmbient(slide, 0);
    addBrand(slide);
    addLabel(slide, "Why this interface works", 64, 76, 240, C.purple);
    addText(slide, "Less reading, clearer next steps", { left: 64, top: 106, width: 780, height: 54 }, { fontSize: "30pt", bold: true });
    addText(slide, "The screen shows what to do without hiding important details", { left: 64, top: 168, width: 720, height: 28 }, { fontSize: "14pt", color: C.muted });
    addPhone(slide, "intake", 82, 244, 190, 410, "Find help", C.purple);
    addPhone(slide, "compare", 304, 244, 190, 410, "Compare costs", C.coral);
    addPhone(slide, "prep", 526, 244, 190, 410, "Prepare", C.green);
    addCard(slide, 770, 238, 446, 422, C.white, C.border, 28);
    const quality = [
      ["01", "Clear hierarchy", "One main action per screen."],
      ["02", "Trustworthy details", "Status, dates, sources, and limits stay visible."],
      ["03", "Saved progress", "Files, notes, and next steps remain on the device."],
      ["04", "Made for phones", "Safe areas, touch targets, and reachable actions."],
    ];
    quality.forEach(([number, title, detail], index) => {
      const y = 270 + index * 84;
      addPill(slide, number, 804, y, 36, 24, C.purpleSoft, C.purple, "9pt");
      addText(slide, title, { left: 858, top: y - 1, width: 290, height: 24 }, { fontSize: "13pt", bold: true });
      addText(slide, detail, { left: 858, top: y + 27, width: 320, height: 36 }, { fontSize: "10.5pt", color: C.muted, lineSpacing: 1.02 });
    });
    slide.speakerNotes.text = "The quality argument is intentionally short: HomeHearts uses visual hierarchy to reduce reading, keeps uncertainty visible, preserves work, and behaves like a phone product. The goal is not decoration; it is a clearer path through a stressful problem.";
    addPage(slide, 6);
  }

  // 7. Libraries, frameworks, hardcoded data, and architecture
  {
    const slide = deck.slides.add();
    slide.background.fill = C.canvas;
    addAmbient(slide, 1);
    addBrand(slide);
    addLabel(slide, "Implementation", 64, 76, 180, C.purple);
    addText(slide, "What we used", { left: 64, top: 106, width: 740, height: 54 }, { fontSize: "30pt", bold: true });
    addText(slide, "The same Expo project runs on a phone and in the browser", { left: 64, top: 168, width: 720, height: 28 }, { fontSize: "14pt", color: C.muted });
    const layers = [
      ["Screens", "Expo Router, React Native, React Native Web", C.purpleSoft, C.purple],
      ["Logic", "TypeScript, cost, matching, planning, validation", C.blueSoft, C.blue],
      ["State", "Zustand, AsyncStorage, local-first persistence", C.greenSoft, C.green],
      ["Device", "Document Picker, File System, Linking, Clipboard", C.coralSoft, C.coral],
    ];
    layers.forEach(([title, detail, fill, color], index) => {
      const y = 242 + index * 64;
      addCard(slide, 64, y, 710, 50, fill, fill, 16);
      addText(slide, title, { left: 86, top: y + 14, width: 100, height: 22 }, { fontSize: "12pt", color, bold: true });
      addText(slide, detail, { left: 212, top: y + 14, width: 520, height: 22 }, { fontSize: "11pt", color: C.ink });
      if (index < layers.length - 1) addRule(slide, 118, y + 50, 118, y + 64, C.border, 2);
    });
    addCard(slide, 824, 242, 392, 242, C.white, C.border, 24);
    addLabel(slide, "Data in the demo", 856, 270, 220, C.purple);
    addText(slide, "Provider leads", { left: 856, top: 310, width: 300, height: 23 }, { fontSize: "13pt", bold: true });
    addText(slide, "Sources, checked dates, service areas", { left: 856, top: 338, width: 320, height: 22 }, { fontSize: "10.5pt", color: C.muted });
    addText(slide, "HUD rent values", { left: 856, top: 374, width: 300, height: 23 }, { fontSize: "13pt", bold: true });
    addText(slide, "FY2027 ZIP reference values, not live listings", { left: 856, top: 402, width: 320, height: 22 }, { fontSize: "10.5pt", color: C.muted });
    addCard(slide, 824, 510, 392, 128, C.purpleDeep, C.purpleDeep, 24);
    addLabel(slide, "Technical base", 856, 538, 130, C.lavender);
    addText(slide, "Expo SDK 58, RN 0.88, TypeScript", { left: 856, top: 572, width: 325, height: 25 }, { fontSize: "14pt", color: C.white, bold: true });
    addText(slide, "Vercel preview, no login required", { left: 856, top: 604, width: 325, height: 20 }, { fontSize: "10pt", color: "#DCD3F2" });
    slide.speakerNotes.text = "The implementation uses Expo SDK 58, React Native, TypeScript, and Expo Router. The domain logic is separated from UI, local state persists through AsyncStorage, and phone capabilities handle files, calls, and copy. The catalog, HUD benchmarks, and ZIP boundaries are the hardcoded or curated data called out in Source.pdf.";
    addPage(slide, 7);
  }

  // 8. Prototype details and access
  {
    const slide = deck.slides.add();
    slide.background.fill = C.purpleDeep;
    addShape(slide, "ellipse", { left: 860, top: -180, width: 600, height: 320 }, "#3B247B", noLine);
    addShape(slide, "ellipse", { left: -200, top: 560, width: 600, height: 260 }, "#382274", noLine);
    addBrand(slide, true);
    addLabel(slide, "Open the prototype", 64, 76, 220, C.lavender);
    addText(slide, "The demo works on a phone or browser", { left: 64, top: 106, width: 800, height: 54 }, { fontSize: "30pt", color: C.white, bold: true });
    addText(slide, "Use the link for the fastest walkthrough", { left: 64, top: 168, width: 760, height: 28 }, { fontSize: "14pt", color: "#DCD3F2" });
    addCard(slide, 64, 240, 520, 190, "#39256F", "#5F4D94", 24);
    addLabel(slide, "Access", 96, 270, 120, C.lavender);
    addText(slide, "homehearts.vercel.app", { left: 96, top: 308, width: 450, height: 34 }, { fontSize: "22pt", color: C.white, bold: true });
    addText(slide, "https://homehearts.vercel.app", { left: 96, top: 352, width: 440, height: 24 }, { fontSize: "11pt", color: "#DCD3F2" });
    addPill(slide, "NO ACCOUNT REQUIRED", 96, 386, 190, 28, C.purple, C.white, "9pt");
    addCard(slide, 64, 456, 520, 170, "#39256F", "#5F4D94", 24);
    addLabel(slide, "Target device", 96, 486, 160, C.lavender);
    addText(slide, "iPhone or Android, portrait", { left: 96, top: 522, width: 420, height: 28 }, { fontSize: "16pt", color: C.white, bold: true });
    addText(slide, "Minimum: Expo Go compatible with SDK 58. The project has no custom native OS minimum. Use the browser preview if Expo Go is unavailable.", { left: 96, top: 558, width: 430, height: 48 }, { fontSize: "10pt", color: "#DCD3F2", lineSpacing: 1.02 });
    addPhone(slide, "matches", 690, 222, 190, 402, "Matches", C.coral);
    addPhone(slide, "prep", 922, 222, 190, 402, "Prepare", C.green);
    addText(slide, "Two working screens from the prototype", { left: 690, top: 660, width: 422, height: 18 }, { fontSize: "9pt", color: "#BFB0EA", alignment: "center" });
    slide.speakerNotes.text = "The hosted preview is the easiest access path. For a phone, use a compatible Expo Go SDK 58 client. The minimum is defined by the compatible Expo Go client because the project does not declare a custom native build minimum. The repository branch and downloadable ZIP are in the ReadMe and Source documents.";
    addPage(slide, 8, 9, true);
  }

  // 9. Status and handoff
  {
    const slide = deck.slides.add();
    slide.background.fill = C.canvas;
    addAmbient(slide, 0);
    addBrand(slide);
    addLabel(slide, "Wrap-up", 64, 76, 180, C.purple);
    addText(slide, "Ready for the live demo", { left: 64, top: 106, width: 900, height: 54 }, { fontSize: "30pt", bold: true });
    addText(slide, "We will show the app in the same order users would use it", { left: 64, top: 168, width: 850, height: 28 }, { fontSize: "14pt", color: C.muted });
    const timeline = [
      ["DP1", "Needfinding", "housing uncertainty"],
      ["DP2", "Ideas", "Aid Compass, True Cost, Apply Easy"],
      ["DP3–4", "Prototype", "first mobile build"],
      ["DP5", "Review", "peer feedback"],
      ["DP6", "Final", "revised UI, working flows, docs"],
    ];
    timeline.forEach(([stage, title, detail], index) => {
      const x = 64 + index * 230;
      addPill(slide, stage, x, 254, 72, 28, index === 4 ? C.purple : C.purpleSoft, index === 4 ? C.white : C.purple, "9pt");
      if (index < timeline.length - 1) addRule(slide, x + 75, 268, x + 210, 268, C.lavender, 2);
      addText(slide, title, { left: x, top: 304, width: 180, height: 24 }, { fontSize: "14pt", bold: true });
      addText(slide, detail, { left: x, top: 336, width: 184, height: 40 }, { fontSize: "10.5pt", color: C.muted, lineSpacing: 1.02 });
    });
    addCard(slide, 64, 432, 720, 158, C.white, C.border, 24);
    addLabel(slide, "Demo order", 96, 462, 150, C.coral);
    addText(slide, "1  Find help   2  Compare costs   3  Save a plan", { left: 96, top: 502, width: 650, height: 30 }, { fontSize: "16pt", color: C.ink, bold: true });
    addText(slide, "The same path a user would take", { left: 96, top: 544, width: 500, height: 24 }, { fontSize: "12pt", color: C.muted });
    addCard(slide, 824, 432, 392, 158, C.purpleSoft, C.purpleSoft, 24);
    addLabel(slide, "Verification", 856, 462, 150, C.purple);
    addText(slide, "82 unit tests", { left: 856, top: 500, width: 260, height: 24 }, { fontSize: "14pt", bold: true });
    addText(slide, "Lint, typecheck, Expo Doctor 20/20, web export", { left: 856, top: 536, width: 320, height: 36 }, { fontSize: "10pt", color: C.muted, lineSpacing: 1.02 });
    slide.speakerNotes.text = "Close with the exact demo sequence. The implementation and documentation checks passed. The only remaining operational item is a physical rehearsal with the target phone, classroom network, and the final provider links checked before the presentation.";
    addPage(slide, 9);
  }

  return deck;
}

async function main() {
  await fs.mkdir(buildDir, { recursive: true });
  await fs.mkdir(renderDir, { recursive: true });
  await fs.mkdir(path.dirname(finalPath), { recursive: true });
  for (const [key, filePath] of Object.entries(assetPaths)) blobs[key] = await fs.readFile(filePath);
  const presentation = buildDeck();
  for (const [index, slide] of presentation.slides.items.entries()) {
    const png = await presentation.export({ slide, format: "png", scale: 1.25 });
    await writeBlob(path.join(renderDir, `slide-${String(index + 1).padStart(2, "0")}.png`), png);
  }
  const pptx = await PresentationFile.exportPptx(presentation);
  await pptx.save(draftPath);
  console.log(JSON.stringify({ draftPath, finalPath, renderDir, slides: presentation.slides.items.length }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
