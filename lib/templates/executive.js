// Recovered from popup/popup.bundle.js (esbuild output); original source was not committed.
import { jsPDF } from 'jspdf';

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN_TOP = 30;
const MARGIN_BOTTOM = 30;
const MARGIN_LEFT = 38;
const MARGIN_RIGHT = 38;
const CONTENT_W = PAGE_W - MARGIN_LEFT - MARGIN_RIGHT;
const USABLE_H = PAGE_H - MARGIN_TOP - MARGIN_BOTTOM;
const NAME_SIZE = 20;
const CONTACT_SIZE = 10.2;
const SECTION_TITLE_SIZE = 11.4;
const BULLET_INDENT = 7.5;
const BODY_MIN = 10;
const BODY_MAX = 13;
const BODY_STEP = 0.1;
const LINE_HEIGHT_FACTOR = 1.28;
const ASCENT_RATIO = 0.75;
const DESCENT_RATIO = 0.25;
const SECTION_GAP = 8;
const ENTRY_GAP = 4.5;
const BOTTOM_BREATHING = 3.2;
const JUSTIFY = true;
const ACCENT = [60, 60, 60];
const TEXT_COLOR = [40, 40, 40];
const MUTED_COLOR = [110, 110, 110];
const RULE_COLOR = [180, 180, 180];
function renderExecutiveLayout(doc, resumeData, bodySize, dryRun) {
  const lineHeight = bodySize * LINE_HEIGHT_FACTOR;
  let y3 = MARGIN_TOP;
  let pages = 1;
  function pageBreak() {
    if (!dryRun) doc.addPage();
    pages++;
    y3 = MARGIN_TOP;
  }
  function checkPageBreak(needed) {
    if (y3 + needed > PAGE_H - MARGIN_BOTTOM) {
      pageBreak();
      y3 = MARGIN_TOP + bodySize * ASCENT_RATIO;
    }
  }
  function setColor(rgb) {
    if (!dryRun) doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  }
  function drawTextAt(text, x2, yPos, style, fontSize) {
    if (!dryRun) {
      doc.setFont("helvetica", style || "normal");
      doc.setFontSize(fontSize);
      doc.text(text, x2, yPos);
    }
  }
  function hLine(x1, x2, lineWidth, color) {
    if (!dryRun) {
      doc.setDrawColor(color[0], color[1], color[2]);
      doc.setLineWidth(lineWidth);
      doc.line(x1, y3, x2, y3);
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
  function wrappedText(text, x2, maxWidth, fontSize, lh, style) {
    doc.setFont("helvetica", style || "normal");
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (let li = 0; li < lines.length; li++) {
      if (y3 + fontSize * DESCENT_RATIO > PAGE_H - MARGIN_BOTTOM) {
        pageBreak();
        y3 = MARGIN_TOP + fontSize * ASCENT_RATIO;
      }
      if (!dryRun) {
        const isLastLine = li === lines.length - 1;
        if (JUSTIFY && !isLastLine && lines.length > 1) {
          drawJustifiedLine(lines[li], x2, y3, maxWidth);
        } else {
          doc.text(lines[li], x2, y3);
        }
      }
      y3 += lh;
    }
    return lines.length;
  }
  function rightAlignedText(text, fontSize, style, baselineY) {
    doc.setFont("helvetica", style || "normal");
    doc.setFontSize(fontSize);
    const tw = doc.getTextWidth(text);
    if (!dryRun) doc.text(text, PAGE_W - MARGIN_RIGHT - tw, baselineY);
  }
  y3 = MARGIN_TOP + NAME_SIZE * ASCENT_RATIO;
  setColor(TEXT_COLOR);
  const name = (resumeData.name || "Name").toUpperCase();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(NAME_SIZE);
  const nameWidth = doc.getTextWidth(name);
  drawTextAt(name, (PAGE_W - nameWidth) / 2, y3, "bold", NAME_SIZE);
  y3 += NAME_SIZE * 0.35;
  const contact = resumeData.contact || {};
  const contactParts = [contact.email, contact.phone, contact.linkedin, contact.location].filter(Boolean);
  if (contactParts.length > 0) {
    y3 += CONTACT_SIZE * ASCENT_RATIO + 2;
    setColor(MUTED_COLOR);
    const contactStr = contactParts.join("    \xB7    ");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(CONTACT_SIZE);
    const cw = doc.getTextWidth(contactStr);
    if (cw > CONTENT_W) {
      wrappedText(contactStr, MARGIN_LEFT, CONTENT_W, CONTACT_SIZE, CONTACT_SIZE * 1.3, "normal");
    } else {
      drawTextAt(contactStr, (PAGE_W - cw) / 2, y3, "normal", CONTACT_SIZE);
      y3 += CONTACT_SIZE * DESCENT_RATIO;
    }
  }
  y3 += 8;
  hLine(PAGE_W / 2 - 80, PAGE_W / 2 + 80, 0.5, RULE_COLOR);
  y3 += 10;
  function renderSectionTitle(title) {
    const needed = SECTION_GAP + SECTION_TITLE_SIZE + lineHeight;
    if (y3 + needed > PAGE_H - MARGIN_BOTTOM) {
      pageBreak();
      y3 = MARGIN_TOP;
    }
    y3 += SECTION_GAP;
    setColor(ACCENT);
    drawTextAt(title.toUpperCase(), MARGIN_LEFT, y3, "bold", SECTION_TITLE_SIZE);
    const titleWidth = doc.getTextWidth(title.toUpperCase());
    y3 += SECTION_TITLE_SIZE * DESCENT_RATIO + 2;
    if (!dryRun) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(SECTION_TITLE_SIZE);
    }
    hLine(MARGIN_LEFT, MARGIN_LEFT + titleWidth, 0.4, RULE_COLOR);
    y3 += bodySize * ASCENT_RATIO + 2;
    setColor(TEXT_COLOR);
  }
  const sectionRenderers = [];
  if (resumeData.experience && resumeData.experience.length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Experience");
      for (let i = 0; i < resumeData.experience.length; i++) {
        const entry = resumeData.experience[i];
        if (i > 0) y3 += ENTRY_GAP;
        checkPageBreak(lineHeight * 2);
        setColor(TEXT_COLOR);
        const baseY = y3;
        wrappedText(entry.title || "", MARGIN_LEFT, CONTENT_W * 0.65, bodySize, lineHeight, "bold");
        if (entry.dates) {
          setColor(MUTED_COLOR);
          rightAlignedText(entry.dates, bodySize * 0.9, "normal", baseY);
          setColor(TEXT_COLOR);
        }
        const companyLine = [entry.company, entry.location].filter(Boolean).join(", ");
        setColor(MUTED_COLOR);
        wrappedText(companyLine, MARGIN_LEFT, CONTENT_W, bodySize * 0.95, lineHeight * 0.9, "italic");
        setColor(TEXT_COLOR);
        y3 += 1;
        for (const bullet of entry.bullets || []) {
          checkPageBreak(lineHeight);
          drawTextAt("\u2022", MARGIN_LEFT + 3, y3, "normal", bodySize);
          wrappedText(bullet, MARGIN_LEFT + BULLET_INDENT + 3, CONTENT_W - BULLET_INDENT - 3, bodySize, lineHeight, "normal");
        }
      }
    });
  }
  if (resumeData.education && resumeData.education.length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Education");
      for (let i = 0; i < resumeData.education.length; i++) {
        const edu = resumeData.education[i];
        if (i > 0) y3 += ENTRY_GAP;
        checkPageBreak(lineHeight * 2);
        setColor(TEXT_COLOR);
        const baseY = y3;
        wrappedText(edu.school || "", MARGIN_LEFT, CONTENT_W * 0.65, bodySize, lineHeight, "bold");
        if (edu.dates) {
          setColor(MUTED_COLOR);
          rightAlignedText(edu.dates, bodySize * 0.9, "normal", baseY);
          setColor(TEXT_COLOR);
        }
        if (edu.degree) {
          const degreeLine = edu.gpa ? `${edu.degree} (GPA: ${edu.gpa})` : edu.degree;
          setColor(MUTED_COLOR);
          wrappedText(degreeLine, MARGIN_LEFT, CONTENT_W, bodySize * 0.95, lineHeight * 0.9, "italic");
          setColor(TEXT_COLOR);
        }
        for (const detail of edu.details || []) {
          checkPageBreak(lineHeight);
          drawTextAt("\u2022", MARGIN_LEFT + 3, y3, "normal", bodySize);
          wrappedText(detail, MARGIN_LEFT + BULLET_INDENT + 3, CONTENT_W - BULLET_INDENT - 3, bodySize, lineHeight, "normal");
        }
      }
    });
  }
  if (resumeData.skills && Object.keys(resumeData.skills).length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Skills");
      for (const [category, skills] of Object.entries(resumeData.skills)) {
        if (!Array.isArray(skills) || skills.length === 0) continue;
        checkPageBreak(lineHeight);
        setColor(TEXT_COLOR);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(bodySize);
        const catLabel = category + ": ";
        const catWidth = doc.getTextWidth(catLabel);
        drawTextAt(catLabel, MARGIN_LEFT, y3, "bold", bodySize);
        doc.setFont("helvetica", "normal");
        const skillsText = skills.join(", ");
        const skillsWidth = doc.getTextWidth(skillsText);
        if (catWidth + skillsWidth <= CONTENT_W) {
          drawTextAt(skillsText, MARGIN_LEFT + catWidth, y3, "normal", bodySize);
          y3 += lineHeight;
        } else {
          wrappedText(skillsText, MARGIN_LEFT + catWidth, CONTENT_W - catWidth, bodySize, lineHeight, "normal");
        }
        y3 += 2;
      }
    });
  }
  if (resumeData.certifications && resumeData.certifications.length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Certifications");
      for (const cert of resumeData.certifications) {
        checkPageBreak(lineHeight);
        setColor(TEXT_COLOR);
        const certName = typeof cert === "string" ? cert : cert.name || "";
        const certDates = typeof cert === "object" ? cert.dates : null;
        if (certDates) {
          const baseY = y3;
          wrappedText(certName, MARGIN_LEFT, CONTENT_W * 0.7, bodySize, lineHeight, "normal");
          setColor(MUTED_COLOR);
          rightAlignedText(certDates, bodySize * 0.9, "normal", baseY);
          setColor(TEXT_COLOR);
        } else {
          wrappedText(certName, MARGIN_LEFT, CONTENT_W, bodySize, lineHeight, "normal");
        }
      }
    });
  }
  if (resumeData.projects && resumeData.projects.length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Projects");
      for (let i = 0; i < resumeData.projects.length; i++) {
        const project = resumeData.projects[i];
        if (i > 0) y3 += ENTRY_GAP;
        checkPageBreak(lineHeight * 2);
        setColor(TEXT_COLOR);
        if (project.name) wrappedText(project.name, MARGIN_LEFT, CONTENT_W, bodySize, lineHeight, "bold");
        if (project.description) {
          setColor(MUTED_COLOR);
          wrappedText(project.description, MARGIN_LEFT, CONTENT_W, bodySize * 0.95, lineHeight * 0.9, "italic");
          setColor(TEXT_COLOR);
        }
        for (const bullet of project.bullets || []) {
          checkPageBreak(lineHeight);
          drawTextAt("\u2022", MARGIN_LEFT + 3, y3, "normal", bodySize);
          wrappedText(bullet, MARGIN_LEFT + BULLET_INDENT + 3, CONTENT_W - BULLET_INDENT - 3, bodySize, lineHeight, "normal");
        }
      }
    });
  }
  for (let i = 0; i < sectionRenderers.length; i++) {
    sectionRenderers[i]();
    y3 += bodySize * (i === sectionRenderers.length - 1 ? 0.3 : 0.6);
  }
  return (pages - 1) * USABLE_H + (y3 - MARGIN_TOP);
}
function chooseFontSize(resumeData, targetPages) {
  const maxHeight = USABLE_H * targetPages - BOTTOM_BREATHING;
  const measureDoc = new jsPDF({ unit: "pt", format: "letter", orientation: "portrait" });
  for (let size2 = BODY_MAX; size2 >= BODY_MIN; size2 -= BODY_STEP) {
    const height = renderExecutiveLayout(measureDoc, resumeData, size2, true);
    if (height <= maxHeight) return size2;
  }
  return BODY_MIN;
}
export function renderExecutive(doc, resumeData, targetPages) {
  const bodySize = chooseFontSize(resumeData, targetPages);
  console.log(`[CHARIS] Executive template: ${bodySize}pt for ${targetPages}-page target`);
  renderExecutiveLayout(doc, resumeData, bodySize, false);
}
