// Recovered from popup/popup.bundle.js (esbuild output); original source was not committed.
import { jsPDF } from 'jspdf';

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN_TOP = 32;
const MARGIN_BOTTOM = 32;
const MARGIN_LEFT = 20;
const MARGIN_RIGHT = 22;
const SIDEBAR_W = 152;
const GUTTER = 14;
const SIDEBAR_LEFT = MARGIN_LEFT;
const SIDEBAR_RIGHT = SIDEBAR_LEFT + SIDEBAR_W;
const MAIN_LEFT = SIDEBAR_RIGHT + GUTTER;
const MAIN_W = PAGE_W - MARGIN_RIGHT - MAIN_LEFT;
const SIDEBAR_CONTENT_W = SIDEBAR_W - 16;
const SIDEBAR_PAD = 12;
const USABLE_H = PAGE_H - MARGIN_TOP - MARGIN_BOTTOM;
const NAME_SIZE = 16;
const SECTION_TITLE_SIZE = 10;
const CONTACT_SIZE = 8;
const BULLET_INDENT = 6.5;
const BODY_MIN = 9.5;
const BODY_MAX = 11.5;
const BODY_STEP = 0.1;
const LINE_HEIGHT_FACTOR = 1.34;
const ASCENT_RATIO = 0.75;
const DESCENT_RATIO = 0.25;
const SECTION_GAP = 10;
const ENTRY_GAP = 6;
const BOTTOM_BREATHING = 5;
const JUSTIFY = true;
const SIDEBAR_BG = [240, 244, 248];
const ACCENT = [10, 102, 194];
const TEXT_DARK = [33, 33, 33];
const TEXT_MUTED = [100, 100, 100];
function renderCompactLayout(doc, resumeData, bodySize, dryRun) {
  const lineHeight = bodySize * LINE_HEIGHT_FACTOR;
  const smallSize = bodySize * 0.9;
  const smallLH = smallSize * LINE_HEIGHT_FACTOR;
  let pages = 1;
  let sideY = MARGIN_TOP;
  let mainY = MARGIN_TOP;
  function setColor(rgb) {
    if (!dryRun) doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  }
  function drawSidebarBg() {
    if (!dryRun) {
      doc.setFillColor(SIDEBAR_BG[0], SIDEBAR_BG[1], SIDEBAR_BG[2]);
      doc.rect(SIDEBAR_LEFT, 0, SIDEBAR_W, PAGE_H, "F");
    }
  }
  function drawTextAt(text, x2, yPos, style, fontSize) {
    if (!dryRun) {
      doc.setFont("helvetica", style || "normal");
      doc.setFontSize(fontSize);
      doc.text(text, x2, yPos);
    }
  }
  function drawJustifiedLine(line, x2, yPos, maxWidth) {
    const words = line.split(/\s+/).filter((w2) => w2);
    if (words.length <= 1) {
      doc.text(line, x2, yPos);
      return;
    }
    const wordsWidth = words.reduce((sum, w2) => sum + doc.getTextWidth(w2), 0);
    const gap = (maxWidth - wordsWidth) / (words.length - 1);
    let curX = x2;
    for (let i = 0; i < words.length; i++) {
      doc.text(words[i], curX, yPos);
      curX += doc.getTextWidth(words[i]) + gap;
    }
  }
  function sideWrapped(text, fontSize, lh, style) {
    doc.setFont("helvetica", style || "normal");
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, SIDEBAR_CONTENT_W);
    for (let li = 0; li < lines.length; li++) {
      if (!dryRun) {
        const isLastLine = li === lines.length - 1;
        if (JUSTIFY && !isLastLine && lines.length > 1) {
          drawJustifiedLine(lines[li], SIDEBAR_LEFT + SIDEBAR_PAD, sideY, SIDEBAR_CONTENT_W);
        } else {
          doc.text(lines[li], SIDEBAR_LEFT + SIDEBAR_PAD, sideY);
        }
      }
      sideY += lh;
    }
    return lines.length;
  }
  function mainWrapped(text, x2, maxWidth, fontSize, lh, style) {
    doc.setFont("helvetica", style || "normal");
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (let li = 0; li < lines.length; li++) {
      if (!dryRun) {
        const isLastLine = li === lines.length - 1;
        if (JUSTIFY && !isLastLine && lines.length > 1) {
          drawJustifiedLine(lines[li], x2, mainY, maxWidth);
        } else {
          doc.text(lines[li], x2, mainY);
        }
      }
      mainY += lh;
    }
    return lines.length;
  }
  function mainRightAligned(text, fontSize, style, baselineY) {
    doc.setFont("helvetica", style || "normal");
    doc.setFontSize(fontSize);
    const tw = doc.getTextWidth(text);
    if (!dryRun) doc.text(text, PAGE_W - MARGIN_RIGHT - tw, baselineY);
  }
  drawSidebarBg();
  mainY = MARGIN_TOP + NAME_SIZE * ASCENT_RATIO;
  sideY = mainY;
  setColor(TEXT_DARK);
  const name = (resumeData.name || "Name").toUpperCase();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(NAME_SIZE);
  drawTextAt(name, MAIN_LEFT, mainY, "bold", NAME_SIZE);
  mainY += NAME_SIZE * 0.45;
  if (resumeData.summary && resumeData.summary.trim()) {
    mainY += bodySize * ASCENT_RATIO * 0.3;
  }
  if (!dryRun) {
    doc.setDrawColor(ACCENT[0], ACCENT[1], ACCENT[2]);
    doc.setLineWidth(1);
    doc.line(MAIN_LEFT, mainY, MAIN_LEFT + 50, mainY);
  }
  mainY += 8;
  sideY = MARGIN_TOP + NAME_SIZE * ASCENT_RATIO + NAME_SIZE * 0.45 + 8;
  function renderSideSection(title) {
    sideY += SECTION_GAP;
    setColor(ACCENT);
    drawTextAt(title.toUpperCase(), SIDEBAR_LEFT + SIDEBAR_PAD, sideY, "bold", SECTION_TITLE_SIZE);
    sideY += SECTION_TITLE_SIZE * DESCENT_RATIO + CONTACT_SIZE * ASCENT_RATIO + 3;
    setColor(TEXT_DARK);
  }
  const contact = resumeData.contact || {};
  const contactItems = [
    { label: contact.email },
    { label: contact.phone },
    { label: contact.linkedin },
    { label: contact.location }
  ].filter((c) => c.label);
  if (contactItems.length > 0) {
    renderSideSection("Contact");
    for (const item of contactItems) {
      setColor(TEXT_DARK);
      sideWrapped(item.label, CONTACT_SIZE, CONTACT_SIZE * 1.4, "normal");
      sideY += 1;
    }
  }
  if (resumeData.skills && Object.keys(resumeData.skills).length > 0) {
    renderSideSection("Skills");
    for (const [category, skills] of Object.entries(resumeData.skills)) {
      if (!Array.isArray(skills) || skills.length === 0) continue;
      setColor(TEXT_DARK);
      sideWrapped(category, smallSize, smallLH, "bold");
      sideY -= 1;
      setColor(TEXT_MUTED);
      sideWrapped(skills.join(", "), CONTACT_SIZE, CONTACT_SIZE * 1.35, "normal");
      sideY += 2;
    }
  }
  if (resumeData.education && resumeData.education.length > 0) {
    renderSideSection("Education");
    for (let i = 0; i < resumeData.education.length; i++) {
      const edu = resumeData.education[i];
      if (i > 0) sideY += ENTRY_GAP;
      setColor(TEXT_DARK);
      sideWrapped(edu.school || "", smallSize, smallLH, "bold");
      if (edu.degree) {
        setColor(TEXT_MUTED);
        sideWrapped(edu.degree, CONTACT_SIZE, CONTACT_SIZE * 1.35, "normal");
      }
      if (edu.dates) {
        setColor(TEXT_MUTED);
        sideWrapped(edu.dates, CONTACT_SIZE, CONTACT_SIZE * 1.35, "normal");
      }
      if (edu.gpa) {
        setColor(TEXT_MUTED);
        sideWrapped(`GPA: ${edu.gpa}`, CONTACT_SIZE, CONTACT_SIZE * 1.35, "normal");
      }
    }
  }
  if (resumeData.certifications && resumeData.certifications.length > 0) {
    renderSideSection("Certifications");
    for (const cert of resumeData.certifications) {
      const certName = typeof cert === "string" ? cert : cert.name || "";
      setColor(TEXT_DARK);
      sideWrapped(certName, CONTACT_SIZE, CONTACT_SIZE * 1.35, "normal");
      sideY += 1;
    }
  }
  function renderMainSection(title) {
    mainY += SECTION_GAP;
    setColor(ACCENT);
    drawTextAt(title.toUpperCase(), MAIN_LEFT, mainY, "bold", SECTION_TITLE_SIZE);
    mainY += SECTION_TITLE_SIZE * DESCENT_RATIO + bodySize * ASCENT_RATIO + 2;
    setColor(TEXT_DARK);
  }
  if (resumeData.summary && resumeData.summary.trim()) {
    renderMainSection("Summary");
    setColor(TEXT_DARK);
    mainWrapped(resumeData.summary, MAIN_LEFT, MAIN_W, bodySize, lineHeight, "normal");
  }
  if (resumeData.experience && resumeData.experience.length > 0) {
    renderMainSection("Experience");
    for (let i = 0; i < resumeData.experience.length; i++) {
      const entry = resumeData.experience[i];
      if (i > 0) mainY += ENTRY_GAP;
      setColor(TEXT_DARK);
      const baseY = mainY;
      mainWrapped(entry.title || "", MAIN_LEFT, MAIN_W * 0.65, bodySize, lineHeight, "bold");
      if (entry.dates) {
        setColor(TEXT_MUTED);
        mainRightAligned(entry.dates, bodySize * 0.85, "normal", baseY);
        setColor(TEXT_DARK);
      }
      const companyLine = [entry.company, entry.location].filter(Boolean).join(", ");
      setColor(TEXT_MUTED);
      mainWrapped(companyLine, MAIN_LEFT, MAIN_W, smallSize, smallLH, "italic");
      setColor(TEXT_DARK);
      for (const bullet of entry.bullets || []) {
        drawTextAt("\u2022", MAIN_LEFT + 2, mainY, "normal", bodySize);
        mainWrapped(bullet, MAIN_LEFT + BULLET_INDENT, MAIN_W - BULLET_INDENT, bodySize, lineHeight, "normal");
      }
    }
  }
  if (resumeData.projects && resumeData.projects.length > 0) {
    renderMainSection("Projects");
    for (let i = 0; i < resumeData.projects.length; i++) {
      const project = resumeData.projects[i];
      if (i > 0) mainY += ENTRY_GAP;
      setColor(TEXT_DARK);
      if (project.name) mainWrapped(project.name, MAIN_LEFT, MAIN_W, bodySize, lineHeight, "bold");
      if (project.description) {
        setColor(TEXT_MUTED);
        mainWrapped(project.description, MAIN_LEFT, MAIN_W, smallSize, smallLH, "italic");
        setColor(TEXT_DARK);
      }
      for (const bullet of project.bullets || []) {
        drawTextAt("\u2022", MAIN_LEFT + 2, mainY, "normal", bodySize);
        mainWrapped(bullet, MAIN_LEFT + BULLET_INDENT, MAIN_W - BULLET_INDENT, bodySize, lineHeight, "normal");
      }
    }
  }
  const totalHeight = Math.max(sideY - MARGIN_TOP, mainY - MARGIN_TOP);
  return totalHeight;
}
function chooseFontSize(resumeData, targetPages) {
  const maxHeight = USABLE_H * targetPages - BOTTOM_BREATHING;
  const measureDoc = new jsPDF({ unit: "pt", format: "letter", orientation: "portrait" });
  for (let size2 = BODY_MAX; size2 >= BODY_MIN; size2 -= BODY_STEP) {
    const height = renderCompactLayout(measureDoc, resumeData, size2, true);
    if (height <= maxHeight) return size2;
  }
  return BODY_MIN;
}
export function renderCompact(doc, resumeData, targetPages) {
  const bodySize = chooseFontSize(resumeData, targetPages);
  console.log(`[CHARIS] Compact template: ${bodySize}pt for ${targetPages}-page target`);
  renderCompactLayout(doc, resumeData, bodySize, false);
}
