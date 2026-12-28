// Recovered from popup/popup.bundle.js (esbuild output); original source was not committed.
import { jsPDF } from 'jspdf';

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN_TOP = 26;
const MARGIN_BOTTOM = 26;
const MARGIN_LEFT = 30;
const MARGIN_RIGHT = 30;
const CONTENT_W = PAGE_W - MARGIN_LEFT - MARGIN_RIGHT;
const USABLE_H = PAGE_H - MARGIN_TOP - MARGIN_BOTTOM;
const NAME_SIZE = 15.5;
const CONTACT_SIZE = 10.2;
const SECTION_TITLE_SIZE = 11.4;
const BULLET_INDENT = 7.5;
const BODY_MIN = 10;
const BODY_MAX = 12.8;
const BODY_STEP = 0.1;
const LINE_HEIGHT_FACTOR = 1.26;
const ASCENT_RATIO = 0.75;
const DESCENT_RATIO = 0.25;
const VISUAL_GAP = 1.5;
function gapLineToText(fontSize) {
  return VISUAL_GAP + fontSize * ASCENT_RATIO;
}
function gapTextToUnderline(fontSize) {
  return fontSize * DESCENT_RATIO + 1;
}
const JUSTIFY = true;
const SECTION_BOTTOM_GAP_FACTOR = 0.3;
const EMPTY_LINE_GAP_FACTOR = 0.2;
const BOTTOM_BREATHING_ROOM = 3;
const ENTRY_GAP_FACTOR = 0.22;
function renderClassicLayout(doc, resumeData, bodySize, dryRun) {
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
  function drawTextAt(text, x2, yPos, font, style, fontSize) {
    if (!dryRun) {
      doc.setFont(font || "times", style || "normal");
      doc.setFontSize(fontSize);
      doc.text(text, x2, yPos);
    }
  }
  function hLine(x1, x2, lineWidth) {
    if (!dryRun) {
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
  function wrappedText(text, x2, maxWidth, fontSize, lh, font, style) {
    doc.setFont(font || "times", style || "normal");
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
  function rightAlignedText(text, fontSize, font, style, baselineY) {
    doc.setFont(font || "times", style || "normal");
    doc.setFontSize(fontSize);
    const tw = doc.getTextWidth(text);
    if (!dryRun) doc.text(text, PAGE_W - MARGIN_RIGHT - tw, baselineY);
  }
  y3 = MARGIN_TOP + NAME_SIZE * ASCENT_RATIO;
  const name = (resumeData.name || "Name").toUpperCase();
  doc.setFont("times", "bold");
  doc.setFontSize(NAME_SIZE);
  const nameWidth = doc.getTextWidth(name);
  drawTextAt(name, (PAGE_W - nameWidth) / 2, y3, "times", "bold", NAME_SIZE);
  y3 += NAME_SIZE * 0.4;
  const contact = resumeData.contact || {};
  const contactParts = [
    contact.email,
    contact.phone,
    contact.linkedin,
    contact.location
  ].filter(Boolean);
  if (contactParts.length > 0) {
    const contactStr = contactParts.join("  |  ");
    doc.setFont("times", "normal");
    doc.setFontSize(CONTACT_SIZE);
    const contactWidth = doc.getTextWidth(contactStr);
    y3 += CONTACT_SIZE * ASCENT_RATIO;
    if (contactWidth > CONTENT_W) {
      wrappedText(contactStr, MARGIN_LEFT, CONTENT_W, CONTACT_SIZE, CONTACT_SIZE * 1.3, "times", "normal");
    } else {
      drawTextAt(contactStr, (PAGE_W - contactWidth) / 2, y3, "times", "normal", CONTACT_SIZE);
      y3 += CONTACT_SIZE * DESCENT_RATIO;
    }
  }
  y3 += 3;
  hLine(MARGIN_LEFT, PAGE_W - MARGIN_RIGHT, 0.7);
  y3 += gapLineToText(SECTION_TITLE_SIZE);
  function renderSectionTitle(title) {
    const minNeeded = SECTION_TITLE_SIZE * DESCENT_RATIO + gapTextToUnderline(SECTION_TITLE_SIZE) + gapLineToText(bodySize) + lineHeight;
    if (y3 + minNeeded > PAGE_H - MARGIN_BOTTOM) {
      pageBreak();
      y3 = MARGIN_TOP + SECTION_TITLE_SIZE * ASCENT_RATIO;
    }
    drawTextAt(title.toUpperCase(), MARGIN_LEFT, y3, "times", "bold", SECTION_TITLE_SIZE);
    y3 += gapTextToUnderline(SECTION_TITLE_SIZE);
    hLine(MARGIN_LEFT, PAGE_W - MARGIN_RIGHT, 0.4);
    y3 += gapLineToText(bodySize);
  }
  function sectionGap(isLast) {
    y3 += bodySize * (isLast ? EMPTY_LINE_GAP_FACTOR : SECTION_BOTTOM_GAP_FACTOR);
  }
  const sectionRenderers = [];
  if (resumeData.summary && resumeData.summary.trim()) {
    sectionRenderers.push(() => {
      renderSectionTitle("Summary");
      wrappedText(resumeData.summary, MARGIN_LEFT, CONTENT_W, bodySize, lineHeight, "times", "normal");
    });
  }
  if (resumeData.experience && resumeData.experience.length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Experience");
      for (let i = 0; i < resumeData.experience.length; i++) {
        const entry = resumeData.experience[i];
        if (i > 0) y3 += bodySize * ENTRY_GAP_FACTOR;
        checkPageBreak(lineHeight * 2);
        const companyLine = [entry.company, entry.location].filter(Boolean).join(", ");
        const baseY = y3;
        wrappedText(companyLine, MARGIN_LEFT, CONTENT_W * 0.7, bodySize, lineHeight, "times", "bold");
        if (entry.dates) {
          rightAlignedText(entry.dates, bodySize, "times", "normal", baseY);
        }
        if (entry.title) {
          wrappedText(entry.title, MARGIN_LEFT, CONTENT_W * 0.7, bodySize, lineHeight, "times", "italic");
        }
        for (const bullet of entry.bullets || []) {
          checkPageBreak(lineHeight);
          drawTextAt("\u2022", MARGIN_LEFT + 4, y3, "times", "normal", bodySize);
          wrappedText(bullet, MARGIN_LEFT + BULLET_INDENT + 4, CONTENT_W - BULLET_INDENT - 4, bodySize, lineHeight, "times", "normal");
        }
      }
    });
  }
  if (resumeData.education && resumeData.education.length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Education");
      for (let i = 0; i < resumeData.education.length; i++) {
        const edu = resumeData.education[i];
        if (i > 0) y3 += bodySize * ENTRY_GAP_FACTOR;
        checkPageBreak(lineHeight * 2);
        const schoolLine = [edu.school, edu.location].filter(Boolean).join(", ");
        const baseY = y3;
        wrappedText(schoolLine, MARGIN_LEFT, CONTENT_W * 0.7, bodySize, lineHeight, "times", "bold");
        if (edu.dates) {
          rightAlignedText(edu.dates, bodySize, "times", "normal", baseY);
        }
        if (edu.degree) {
          const degreeLine = edu.gpa ? `${edu.degree} (GPA: ${edu.gpa})` : edu.degree;
          wrappedText(degreeLine, MARGIN_LEFT, CONTENT_W, bodySize, lineHeight, "times", "italic");
        }
        for (const detail of edu.details || []) {
          checkPageBreak(lineHeight);
          drawTextAt("\u2022", MARGIN_LEFT + 4, y3, "times", "normal", bodySize);
          wrappedText(detail, MARGIN_LEFT + BULLET_INDENT + 4, CONTENT_W - BULLET_INDENT - 4, bodySize, lineHeight, "times", "normal");
        }
      }
    });
  }
  if (resumeData.skills && Object.keys(resumeData.skills).length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Skills");
      const skillEntries = Object.entries(resumeData.skills);
      for (const [category, skills] of skillEntries) {
        if (!Array.isArray(skills) || skills.length === 0) continue;
        checkPageBreak(lineHeight);
        doc.setFont("times", "bold");
        doc.setFontSize(bodySize);
        const catLabel = category + ": ";
        const catWidth = doc.getTextWidth(catLabel);
        drawTextAt(catLabel, MARGIN_LEFT, y3, "times", "bold", bodySize);
        doc.setFont("times", "normal");
        const skillsText = skills.join(", ");
        const skillsWidth = doc.getTextWidth(skillsText);
        if (catWidth + skillsWidth <= CONTENT_W) {
          drawTextAt(skillsText, MARGIN_LEFT + catWidth, y3, "times", "normal", bodySize);
          y3 += lineHeight;
        } else {
          wrappedText(skillsText, MARGIN_LEFT + catWidth, CONTENT_W - catWidth, bodySize, lineHeight, "times", "normal");
        }
      }
    });
  }
  if (resumeData.certifications && resumeData.certifications.length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Certifications");
      for (const cert of resumeData.certifications) {
        checkPageBreak(lineHeight);
        const certName = typeof cert === "string" ? cert : cert.name || "";
        const certDates = typeof cert === "object" ? cert.dates : null;
        if (certDates) {
          const baseY = y3;
          wrappedText(certName, MARGIN_LEFT, CONTENT_W * 0.7, bodySize, lineHeight, "times", "normal");
          rightAlignedText(certDates, bodySize, "times", "normal", baseY);
        } else {
          wrappedText(certName, MARGIN_LEFT, CONTENT_W, bodySize, lineHeight, "times", "normal");
        }
      }
    });
  }
  if (resumeData.projects && resumeData.projects.length > 0) {
    sectionRenderers.push(() => {
      renderSectionTitle("Projects");
      for (let i = 0; i < resumeData.projects.length; i++) {
        const project = resumeData.projects[i];
        if (i > 0) y3 += bodySize * ENTRY_GAP_FACTOR;
        checkPageBreak(lineHeight * 2);
        if (project.name) {
          wrappedText(project.name, MARGIN_LEFT, CONTENT_W, bodySize, lineHeight, "times", "bold");
        }
        if (project.description) {
          wrappedText(project.description, MARGIN_LEFT, CONTENT_W, bodySize, lineHeight, "times", "normal");
        }
        for (const bullet of project.bullets || []) {
          checkPageBreak(lineHeight);
          drawTextAt("\u2022", MARGIN_LEFT + 4, y3, "times", "normal", bodySize);
          wrappedText(bullet, MARGIN_LEFT + BULLET_INDENT + 4, CONTENT_W - BULLET_INDENT - 4, bodySize, lineHeight, "times", "normal");
        }
      }
    });
  }
  for (let i = 0; i < sectionRenderers.length; i++) {
    sectionRenderers[i]();
    sectionGap(i === sectionRenderers.length - 1);
  }
  const totalHeight = (pages - 1) * USABLE_H + (y3 - MARGIN_TOP);
  return totalHeight;
}
function chooseFontSize(resumeData, targetPages) {
  const maxHeight = USABLE_H * targetPages - BOTTOM_BREATHING_ROOM;
  const measureDoc = new jsPDF({ unit: "pt", format: "letter", orientation: "portrait" });
  for (let size2 = BODY_MAX; size2 >= BODY_MIN; size2 -= BODY_STEP) {
    const height = renderClassicLayout(
      measureDoc,
      resumeData,
      size2,
      /* dryRun */
      true
    );
    if (height <= maxHeight) {
      return size2;
    }
  }
  return BODY_MIN;
}
export function renderClassic(doc, resumeData, targetPages) {
  const bodySize = chooseFontSize(resumeData, targetPages);
  console.log(`[CHARIS] Classic template: ${bodySize}pt for ${targetPages}-page target`);
  renderClassicLayout(
    doc,
    resumeData,
    bodySize,
    /* dryRun */
    false
  );
}
