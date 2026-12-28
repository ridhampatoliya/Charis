// Recovered from popup/popup.bundle.js (esbuild output); original source was not committed.
import { AlignmentType, BorderStyle, Document, Packer, Paragraph, TabStopPosition, TabStopType, TextRun } from 'docx';

const STYLE_CLASSIC = {
  font: "Times New Roman",
  nameSize: 32,
  // half-points → 16pt
  contactSize: 20,
  // 10pt
  sectionSize: 24,
  // 12pt
  bodySize: 22,
  // 11pt
  smallSize: 20,
  // 10pt
  lineSpacing: 252,
  // ~1.05x
  textColor: "333333",
  mutedColor: "666666",
  accentColor: "000000",
  nameAlign: AlignmentType.CENTER,
  contactAlign: AlignmentType.CENTER,
  sectionBorder: true,
  // horizontal rule under section titles
  skipSummary: false,
  sectionBefore: 260,
  sectionAfter: 80,
  entryBefore: 60,
  bulletBefore: 20,
  bulletAfter: 20,
  bodyBefore: 20,
  bodyAfter: 40,
  subtitleAfter: 40,
  nameAfter: 40,
  contactAfter: 120,
  skillBefore: 20,
  skillAfter: 40,
  margins: { top: 720, bottom: 720, left: 720, right: 720 }
};
const STYLE_MODERN = {
  font: "Calibri",
  nameSize: 34,
  // 17pt
  contactSize: 19,
  // 9.5pt
  sectionSize: 23,
  // 11.5pt
  bodySize: 21,
  // 10.5pt
  smallSize: 19,
  // 9.5pt
  lineSpacing: 252,
  // ~1.05x
  textColor: "333333",
  mutedColor: "777777",
  accentColor: "0A66C2",
  nameAlign: AlignmentType.LEFT,
  contactAlign: AlignmentType.LEFT,
  sectionBorder: false,
  skipSummary: false,
  sectionBefore: 220,
  sectionAfter: 60,
  entryBefore: 50,
  bulletBefore: 18,
  bulletAfter: 18,
  bodyBefore: 18,
  bodyAfter: 36,
  subtitleAfter: 36,
  nameAfter: 30,
  contactAfter: 100,
  skillBefore: 18,
  skillAfter: 36,
  margins: { top: 720, bottom: 720, left: 720, right: 720 }
};
function mkSectionTitle(title, s3) {
  const opts = {
    spacing: { before: s3.sectionBefore, after: s3.sectionAfter },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: s3.sectionSize,
        font: s3.font,
        color: s3.accentColor
      })
    ]
  };
  if (s3.sectionBorder) {
    opts.border = {
      bottom: { style: BorderStyle.SINGLE, size: 1, color: "AAAAAA" }
    };
  }
  return new Paragraph(opts);
}
function mkEntryHeader(leftText, rightText, bold, s3) {
  const children = [
    new TextRun({
      text: leftText,
      bold,
      size: s3.bodySize,
      font: s3.font,
      color: s3.textColor
    })
  ];
  if (rightText) {
    children.push(
      new TextRun({
        text: "	" + rightText,
        bold: false,
        size: s3.smallSize,
        font: s3.font,
        color: s3.mutedColor
      })
    );
  }
  return new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
    spacing: { before: s3.entryBefore, after: 0 },
    children
  });
}
function mkSubtitle(text, s3) {
  return new Paragraph({
    spacing: { before: 0, after: s3.subtitleAfter },
    children: [
      new TextRun({
        text: text,
        italics: true,
        size: s3.smallSize,
        font: s3.font,
        color: s3.mutedColor
      })
    ]
  });
}
function mkBullet(text, s3) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: s3.bulletBefore, after: s3.bulletAfter, line: s3.lineSpacing },
    children: [
      new TextRun({
        text: text,
        size: s3.bodySize,
        font: s3.font,
        color: s3.textColor
      })
    ]
  });
}
function mkBody(text, s3) {
  return new Paragraph({
    spacing: { before: s3.bodyBefore, after: s3.bodyAfter, line: s3.lineSpacing },
    children: [
      new TextRun({
        text: text,
        size: s3.bodySize,
        font: s3.font,
        color: s3.textColor
      })
    ]
  });
}
function mkSkillLine(category, skills, s3) {
  return new Paragraph({
    spacing: { before: s3.skillBefore, after: s3.skillAfter, line: s3.lineSpacing },
    children: [
      new TextRun({
        text: category + ": ",
        bold: true,
        size: s3.bodySize,
        font: s3.font,
        color: s3.textColor
      }),
      new TextRun({
        text: skills.join(", "),
        size: s3.bodySize,
        font: s3.font,
        color: s3.textColor
      })
    ]
  });
}
function buildSingleColumn(resumeData, s3) {
  const children = [];
  children.push(
    new Paragraph({
      alignment: s3.nameAlign,
      spacing: { after: s3.nameAfter },
      children: [
        new TextRun({
          text: (resumeData.name || "Name").toUpperCase(),
          bold: true,
          size: s3.nameSize,
          font: s3.font,
          color: s3.textColor
        })
      ]
    })
  );
  const contact = resumeData.contact || {};
  const parts = [contact.email, contact.phone, contact.linkedin, contact.location].filter(Boolean);
  if (parts.length > 0) {
    children.push(
      new Paragraph({
        alignment: s3.contactAlign,
        spacing: { after: s3.contactAfter },
        children: [
          new TextRun({
            text: parts.join("  |  "),
            size: s3.contactSize,
            font: s3.font,
            color: s3.mutedColor
          })
        ]
      })
    );
  }
  if (!s3.skipSummary && resumeData.summary && resumeData.summary.trim()) {
    children.push(mkSectionTitle("Summary", s3));
    children.push(mkBody(resumeData.summary, s3));
  }
  if (resumeData.experience && resumeData.experience.length > 0) {
    children.push(mkSectionTitle("Experience", s3));
    for (const entry of resumeData.experience) {
      children.push(mkEntryHeader(entry.title || "", entry.dates || "", true, s3));
      const compLine = [entry.company, entry.location].filter(Boolean).join(", ");
      if (compLine) children.push(mkSubtitle(compLine, s3));
      for (const b of entry.bullets || []) children.push(mkBullet(b, s3));
    }
  }
  if (resumeData.education && resumeData.education.length > 0) {
    children.push(mkSectionTitle("Education", s3));
    for (const edu of resumeData.education) {
      children.push(mkEntryHeader(edu.school || "", edu.dates || "", true, s3));
      if (edu.degree) {
        const deg = edu.gpa ? `${edu.degree} (GPA: ${edu.gpa})` : edu.degree;
        children.push(mkSubtitle(deg, s3));
      }
      for (const d2 of edu.details || []) children.push(mkBullet(d2, s3));
    }
  }
  if (resumeData.skills && Object.keys(resumeData.skills).length > 0) {
    children.push(mkSectionTitle("Skills", s3));
    for (const [cat, sk] of Object.entries(resumeData.skills)) {
      if (!Array.isArray(sk) || sk.length === 0) continue;
      children.push(mkSkillLine(cat, sk, s3));
    }
  }
  if (resumeData.certifications && resumeData.certifications.length > 0) {
    children.push(mkSectionTitle("Certifications", s3));
    for (const cert of resumeData.certifications) {
      const name = typeof cert === "string" ? cert : cert.name || "";
      const dates = typeof cert === "object" ? cert.dates : null;
      children.push(mkEntryHeader(name, dates || "", false, s3));
    }
  }
  if (resumeData.projects && resumeData.projects.length > 0) {
    children.push(mkSectionTitle("Projects", s3));
    for (const proj of resumeData.projects) {
      if (proj.name) children.push(mkEntryHeader(proj.name, "", true, s3));
      if (proj.description) children.push(mkSubtitle(proj.description, s3));
      for (const b of proj.bullets || []) children.push(mkBullet(b, s3));
    }
  }
  return { children, margins: s3.margins };
}
export async function downloadResumeDocx(resumeData, filename, template) {
  const style = template === "modern" ? STYLE_MODERN : STYLE_CLASSIC;
  const result = buildSingleColumn(resumeData, style);
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: result.margins
          }
        },
        children: result.children
      }
    ]
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a3 = document.createElement("a");
  a3.href = url;
  a3.download = filename || "tailored_resume.docx";
  document.body.appendChild(a3);
  a3.click();
  document.body.removeChild(a3);
  URL.revokeObjectURL(url);
}
