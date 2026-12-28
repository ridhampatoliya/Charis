# Charis

[![CI](https://github.com/ridhampatoliya/Charis/actions/workflows/ci.yml/badge.svg)](https://github.com/ridhampatoliya/Charis/actions/workflows/ci.yml)

AI-powered resume tailoring for LinkedIn job posts — fast, focused, and ATS-friendly.

<p align="center">
  <img src="assets/demo.gif" alt="Charis demo: capture a LinkedIn job, pick a mode, download a tailored resume" width="720" />
</p>

<p align="center"><sub><a href="assets/demo.mp4">Full-quality video</a></sub></p>

## Why Charis

Charis helps you align your resume with a specific job description without inventing facts. You get a tailored version that stays faithful to your experience while improving relevance, clarity, and keyword alignment.

## What it does

- Pulls job title, company, and description from the active LinkedIn job page
- Tailors your resume in **Steady**, **Aggressive**, or **Wizard** modes
- Optional refinement actions (e.g., shorten bullets, ATS keyword boost, relevance reordering)
- Keeps output ATS-safe (no tables/graphics)
- Exports to PDF (and DOCX for supported templates)

## How it works

```mermaid
flowchart LR
    A[Resume PDF / DOCX] -->|pdf.js / docx parse| B[Raw text + metrics<br/>word count, pages]
    C[LinkedIn job page] -->|content script| D[Title, company,<br/>description]
    B --> E[Mode prompt<br/>Steady / Aggressive / Wizard<br/>+ preservation rules]
    D --> E
    E -->|OpenAI, structured JSON| F[Schema validation]
    F --> G[Changes made +<br/>gaps to review]
    F --> H[Template render<br/>PDF / DOCX]
```

- **Content script** (`content/content.js`): reads the job title, company and description from the active LinkedIn job page.
- **Parser** (`lib/parser.js`): extracts text from PDF or DOCX locally in the browser.
- **Tailor** (`lib/tailor.js`): mode-specific system prompts share one set of *preservation rules* (no new employers, dates, tools or metrics). The model must return resume JSON in a fixed schema.
- **Schema** (`lib/schema.js`): validates the model output before anything is rendered and rejects malformed or incomplete results.
- **Render** (`lib/pdfgen.js`): ATS-safe templates with no tables or graphics.
- **Fact check** (`lib/factcheck.js`): a deterministic check that every employer, date, school, degree, certification and number in the output also appears in the source resume.

## Install

1. Clone this repo.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the repo folder.

## Development

```bash
npm install
npm test        # unit tests: schema, fact check, prompts (mocked API), PDF templates
npm run build   # rebuild popup/popup.bundle.js from popup/main.js
npm run eval    # live fact-preservation eval (needs OPENAI_API_KEY)
```

### Fact-preservation eval

`eval/` runs 5 synthetic resumes through all three modes with the real model. It then uses `lib/factcheck.js` to count invented facts (employers, years, schools, degrees, certifications, metrics) and dropped job entries. It also plants **bait**: tools and credentials the job post asks for but the resume lacks (Anaplan, PyTorch, Kinaxis, DCF/LBO, CPA…). It checks whether any of them shows up in the tailored resume. Job titles and wording are not checked, because rewording them is the point of tailoring.

**Latest run** (Dec 2026, `gpt-5.2`, 5 resumes × 3 modes × 2 repeats = 30 runs):

| Check | Before prompt fix (15 runs) | After (30 runs) |
|---|---|---|
| Invented employers, dates, schools, degrees, certs or numbers | 0 | **0** |
| Job entries dropped | 0 | **0** |
| Job-post tools or credentials claimed in skills, bullets, projects or certs | 0 | **0** |
| Summaries padded with job-post terms (e.g. "eager to support DCF/LBO modeling") | 7 / 15 | **1 / 30** |
| Skills not named in the source resume | 2 | **0 / 133** |

The fix was in the prompts. Requirements the resume doesn't meet now go *only* in `alignmentGaps` (about 6 per run). Summaries must describe what the candidate has done, not how they fit the target job. The skills list may contain only skills named in the source resume. Every "N+ years" claim matched the employment dates.

Run `npm run eval` to reproduce. `node eval/rescore.js` re-checks saved outputs without calling the API.

## Setup (API key)

1) Open the extension popup  
2) Click **Settings**  
3) Paste your OpenAI API key and save

Your API key is stored locally in Chrome storage and is never committed to this repo.

## Templates

- Classic (No Summary)
- Modern (No Summary)
- Executive
- Classic

## Privacy & safety

Your resume and job description are used only to generate a tailored version. The tool is designed to avoid fabricating experience, tools, or metrics.

## Screenshots

### 1. Upload your resume

<p align="center">
  <img src="assets/screenshots/01-upload.png" alt="Upload resume" width="320" />
</p>

Start by uploading your PDF or DOCX resume. Charis uses this as the base document for tailoring.

### 2. Capture the job and choose a mode

<p align="center">
  <img src="assets/screenshots/02-job.png" alt="Job captured and tailoring modes" width="320" />
</p>

Pull the job description from the active LinkedIn page, then pick **Steady**, **Aggressive**, or **Wizard** depending on how strongly you want the resume reframed.

### 3. Apply optional refinements

<p align="center">
  <img src="assets/screenshots/03-refine.png" alt="Refinement actions" width="320" />
</p>

Use targeted refinement actions such as ATS boosting, bullet shortening, relevance ordering, or role alignment.

### 4. Review changes and download

<p align="center">
  <img src="assets/screenshots/04-download.png" alt="Download outputs" width="320" />
</p>

Review the generated changes, inspect gaps to address, choose a template, and export the tailored resume.

## License

This project is **source-available** under the **PolyForm Noncommercial 1.0.0** license.  
Commercial use is not permitted. See `LICENSE`.
