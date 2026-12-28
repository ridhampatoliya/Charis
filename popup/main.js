// Recovered from popup/popup.bundle.js (esbuild output); original source was not committed.
import { parseResumeFile } from '../lib/parser.js';
import { downloadResumePdf } from '../lib/pdfgen.js';
import { downloadResumeDocx } from '../lib/docxgen.js';
import { DEFAULT_SESSION_STATE, SESSION_STORAGE_KEY, mergeSessionState } from '../lib/session.js';

const STORAGE_KEYS = {
  FILE_BASE64: "resumeFileBase64",
  FILE_NAME: "resumeFileName",
  FILE_TYPE: "resumeFileType",
  PARSED: "resumeParsed",
  UPLOADED_AT: "resumeUploadedAt"
};
const MAX_STORAGE_BYTES = 4 * 1024 * 1024;
const SESSION_KEY = SESSION_STORAGE_KEY;
let sessionState = { ...DEFAULT_SESSION_STATE };
let tailoredResumeCache = null;
let resumeMetrics = null;
let resumeFileName = null;
const MODE_LABELS = {
  conservative: "Steady",
  aggressive: "Aggressive",
  wizard: "Wizard"
};
function mergeIntoSession(patchOrUpdater) {
  sessionState = typeof patchOrUpdater === "function" ? patchOrUpdater(sessionState) || sessionState : mergeSessionState(sessionState, patchOrUpdater);
  return sessionState;
}
async function saveSessionState(patchOrUpdater) {
  const next = mergeIntoSession(patchOrUpdater);
  await chrome.storage.local.set({ [SESSION_KEY]: next });
  return next;
}
function generateRequestId() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
const stepperState = { done: /* @__PURE__ */ new Set(), active: 1 };
function updateStepper(active, doneUpTo) {
  stepperState.active = active;
  stepperState.done = /* @__PURE__ */ new Set();
  for (let i3 = 1; i3 < active; i3++) stepperState.done.add(i3);
  if (doneUpTo) {
    for (let i3 = 1; i3 <= doneUpTo; i3++) stepperState.done.add(i3);
  }
  for (let i3 = 1; i3 <= 4; i3++) {
    const stepEl = document.querySelector(`.step[data-step="${i3}"]`);
    if (!stepEl) continue;
    stepEl.classList.remove("step-active", "step-done");
    if (stepperState.done.has(i3)) {
      stepEl.classList.add("step-done");
      const dot = stepEl.querySelector(".step-dot");
      if (dot) dot.textContent = "\u2713";
    } else if (i3 === active) {
      stepEl.classList.add("step-active");
      const dot = stepEl.querySelector(".step-dot");
      if (dot) dot.textContent = String(i3);
    } else {
      const dot = stepEl.querySelector(".step-dot");
      if (dot) dot.textContent = String(i3);
    }
  }
  for (let i3 = 1; i3 <= 3; i3++) {
    const lineEl = document.querySelector(`.step-line[data-line="${i3}"]`);
    if (!lineEl) continue;
    if (stepperState.done.has(i3)) {
      lineEl.classList.add("line-done");
    } else {
      lineEl.classList.remove("line-done");
    }
  }
}
function showSpinner(spinnerId, btnId) {
  const spinner = document.getElementById(spinnerId);
  const btn = document.getElementById(btnId);
  if (spinner) spinner.classList.remove("hidden");
  if (btn) {
    const textEl = btn.querySelector(".btn-text");
    if (textEl) textEl.style.opacity = "0.7";
    btn.disabled = true;
  }
}
function hideSpinner(spinnerId, btnId) {
  const spinner = document.getElementById(spinnerId);
  const btn = document.getElementById(btnId);
  if (spinner) spinner.classList.add("hidden");
  if (btn) {
    const textEl = btn.querySelector(".btn-text");
    if (textEl) textEl.style.opacity = "1";
    btn.disabled = false;
  }
}
let tailorTimerInterval = null;
function startTailorTimer(modeLabel, initialSeconds = 0) {
  let seconds = Math.max(0, initialSeconds);
  const statusEl = document.getElementById("status");
  const render = () => {
    if (statusEl) {
      statusEl.textContent = `Tailoring (${modeLabel})\u2026 ${seconds}s`;
      statusEl.className = "status status-pulse";
    }
  };
  render();
  tailorTimerInterval = setInterval(() => {
    seconds += 1;
    render();
  }, 1e3);
}
function stopTailorTimer() {
  if (tailorTimerInterval) {
    clearInterval(tailorTimerInterval);
    tailorTimerInterval = null;
  }
  const statusEl = document.getElementById("status");
  if (statusEl) statusEl.classList.remove("status-pulse");
}
function flashElement(el, className = "flash-green") {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  el.addEventListener("animationend", () => el.classList.remove(className), { once: true });
}
function shakeElement(el) {
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
  el.addEventListener("animationend", () => el.classList.remove("shake"), { once: true });
}
function showBtnSuccess(btnId, successText, originalText, duration = 2e3) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const textEl = btn.querySelector(".btn-text") || btn;
  const orig = originalText || textEl.textContent;
  textEl.textContent = "\u2713 " + successText;
  btn.classList.add("btn-success");
  setTimeout(() => {
    textEl.textContent = orig;
    btn.classList.remove("btn-success");
  }, duration);
}
let hasResumeStored = false;
function updateJobHint() {
  const hintEl = document.getElementById("job-hint");
  if (!hintEl) return;
  if (!hasResumeStored) {
    hintEl.textContent = "Upload a resume to get started";
  } else {
    hintEl.textContent = "";
  }
}
function updateGetJobBtnState() {
  const btn = document.getElementById("get-job-btn");
  if (!btn) return;
  if (!hasResumeStored) {
    btn.disabled = true;
  } else {
    btn.disabled = false;
  }
  updateJobHint();
}
function setStatus(text2, isError = false, persist = true) {
  const el = document.getElementById("status");
  if (!el) return;
  el.textContent = text2;
  el.className = "status " + (isError ? "status-error" : "");
  if (isError) {
    if (text2.toLowerCase().includes("resume")) {
    } else if (text2.toLowerCase().includes("job") || text2.toLowerCase().includes("linkedin") || text2.toLowerCase().includes("connect")) {
      shakeElement(document.getElementById("get-job-btn"));
    } else if (text2.toLowerCase().includes("tailor")) {
      shakeElement(document.getElementById("tailor-btn"));
    } else if (text2.toLowerCase().includes("pdf")) {
      shakeElement(document.getElementById("download-btn"));
    } else if (text2.toLowerCase().includes("docx")) {
      shakeElement(document.getElementById("download-docx-btn"));
    }
  }
  if (persist) {
    saveSessionState((state) => ({
      ...state2,
      statusMessage: text2,
      statusIsError: isError
    }));
  }
}
function setUploadState(hasResume, fileName) {
  const zone = document.getElementById("upload-zone");
  const current = document.getElementById("current-resume");
  const replaceBtn = document.getElementById("replace-btn");
  if (!zone || !current || !replaceBtn) return;
  hasResumeStored = hasResume;
  if (hasResume) {
    zone.classList.add("hidden");
    current.classList.remove("hidden");
    current.querySelector(".current-name").textContent = fileName || "Resume";
    replaceBtn.classList.remove("hidden");
  } else {
    zone.classList.remove("hidden");
    current.classList.add("hidden");
    replaceBtn.classList.add("hidden");
  }
  updateGetJobBtnState();
}
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
function base64ToFreshArrayBuffer(base64) {
  const binaryStr = atob(base64);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i3 = 0; i3 < binaryStr.length; i3++) {
    bytes[i3] = binaryStr.charCodeAt(i3);
  }
  return bytes.buffer;
}
async function hydrateStateFromStorage() {
  const stored = await chrome.storage.local.get([
    SESSION_KEY,
    STORAGE_KEYS.FILE_NAME,
    STORAGE_KEYS.PARSED,
    STORAGE_KEYS.UPLOADED_AT,
    "tailoredResume"
  ]);
  sessionState = mergeSessionState(
    DEFAULT_SESSION_STATE,
    stored[SESSION_KEY] || {}
  );
  tailoredResumeCache = stored.tailoredResume || null;
  resumeMetrics = stored[STORAGE_KEYS.PARSED]?.metrics || null;
  resumeFileName = stored[STORAGE_KEYS.FILE_NAME] || null;
  const hasResume = !!(resumeFileName && stored[STORAGE_KEYS.PARSED]);
  setUploadState(hasResume, resumeFileName || null);
  applySessionToUI();
}
async function saveResumeWithBase64(file, base64, parsed) {
  const sizeEstimate = base64.length * 3 / 4;
  if (sizeEstimate > MAX_STORAGE_BYTES) {
    setStatus("File too large for storage (~4MB limit).", true);
    return;
  }
  await chrome.storage.local.set({
    [STORAGE_KEYS.FILE_BASE64]: base64,
    [STORAGE_KEYS.FILE_NAME]: file.name,
    [STORAGE_KEYS.FILE_TYPE]: file.type,
    [STORAGE_KEYS.PARSED]: parsed,
    [STORAGE_KEYS.UPLOADED_AT]: Date.now()
  });
  resumeMetrics = parsed.metrics;
  resumeFileName = file.name;
  setUploadState(true, file.name);
  setStatus("Resume saved.");
  flashElement(document.getElementById("current-resume"));
  applySessionToUI();
}
async function handleFile(file) {
  const name = (file.name || "").toLowerCase();
  const type2 = (file.type || "").toLowerCase();
  const isPdf = type2 === "application/pdf" || name.endsWith(".pdf");
  const isDocx = type2 === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || name.endsWith(".docx");
  if (!isPdf && !isDocx) {
    setStatus("Please choose a PDF or DOCX file.", true);
    return;
  }
  setStatus("Parsing\u2026");
  try {
    const dataUrl = await readFileAsDataURL(file);
    const base64ForStorage = dataUrl.split(",")[1];
    const parsingBuffer = base64ToFreshArrayBuffer(base64ForStorage);
    const parsed = await parseResumeFile(file, parsingBuffer);
    await saveResumeWithBase64(file, base64ForStorage, parsed);
  } catch (err) {
    console.error("[CHARIS] Parse error:", err);
    setStatus(err.message || "Failed to parse resume.", true);
  }
}
function setupUploadInput(input) {
  if (!input) return;
  input.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    input.value = "";
  });
}
function setupReplaceButton(btn) {
  if (!btn) return;
  btn.addEventListener("click", () => {
    const input = document.getElementById("file-input");
    if (input) input.click();
  });
}
async function ensureContentScript(tabId) {
  try {
    await chrome.tabs.sendMessage(tabId, { type: "PING" });
  } catch {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content/content.js"]
    });
    await new Promise((r) => setTimeout(r, 300));
  }
}
async function getJobFromPage() {
  const previewEl = document.getElementById("job-preview");
  if (!previewEl) return;
  if (!hasResumeStored) {
    setStatus("Upload a resume to get started.", true);
    return;
  }
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      setStatus("Could not get current tab.", true);
      return;
    }
    if (!tab.url || !tab.url.includes("linkedin.com/jobs")) {
      setStatus("Navigate to a LinkedIn job posting first.", true);
      return;
    }
    showSpinner("job-spinner", "get-job-btn");
    setStatus("Getting job details\u2026");
    previewEl.classList.add("hidden");
    await ensureContentScript(tab.id);
    const response = await chrome.tabs.sendMessage(tab.id, { type: "GET_JOB_DESCRIPTION" });
    hideSpinner("job-spinner", "get-job-btn");
    if (response.ok) {
      capturedJob = {
        title: response.title,
        company: response.company,
        description: response.description
      };
      await saveSessionState({
        job: capturedJob,
        step: 3
      });
      renderJobPreview(capturedJob);
      setStatus("Job details captured.");
      flashElement(previewEl);
      showTailorSection();
      applySessionToUI();
    } else {
      setStatus(response.error || "Could not get job details.", true);
    }
  } catch (err) {
    hideSpinner("job-spinner", "get-job-btn");
    console.error("[CHARIS] Job extraction error:", err);
    if (err.message && err.message.includes("Receiving end does not exist")) {
      setStatus("Could not connect to page. Refresh the LinkedIn page and try again.", true);
    } else {
      setStatus(err.message || "Failed to get job details.", true);
    }
  }
}
let capturedJob = null;
let selectedRefinePrompt = "";
let isPro = false;
function getRefineInstruction() {
  const customEl = document.getElementById("refine-custom");
  const custom = customEl && customEl.value ? customEl.value.trim() : "";
  const selected = selectedRefinePrompt ? selectedRefinePrompt.trim() : "";
  if (!isPro && custom) return selected || null;
  if (!selected && !custom) return null;
  if (selected && custom) return `${selected} Additional instruction: ${custom}`;
  return selected || custom;
}
function setTailorSectionVisibility(visible) {
  const section = document.getElementById("tailor-section");
  if (!section) return;
  if (visible) {
    section.classList.remove("hidden");
  } else {
    section.classList.add("hidden");
  }
}
function showTailorSection() {
  setTailorSectionVisibility(true);
}
function renderJobPreview(job) {
  const previewEl = document.getElementById("job-preview");
  if (!previewEl) return;
  if (!job) {
    previewEl.classList.add("hidden");
    previewEl.innerHTML = "";
    return;
  }
  const descLen = job.description.length;
  const wordCount = job.description.trim().split(/\s+/).length;
  const shortDesc = descLen > 200 ? job.description.slice(0, 200) + "\u2026" : job.description;
  previewEl.innerHTML = `<strong>${escapeHtml(job.title)}</strong><br><span class="job-company">${escapeHtml(job.company)}</span><br><p class="job-desc-preview">${escapeHtml(shortDesc)}</p><span class="job-meta">Full description: ${wordCount} words, ${descLen} chars</span>`;
  previewEl.classList.remove("hidden");
}
function renderTailorResult(result2) {
  const resultEl = document.getElementById("tailor-result");
  const templateSection = document.getElementById("template-section");
  const downloadRow = document.getElementById("download-row");
  if (!resultEl || !templateSection || !downloadRow) return;
  if (!result2) {
    resultEl.classList.add("hidden");
    templateSection.classList.add("hidden");
    downloadRow.classList.add("hidden");
    resultEl.innerHTML = "";
    return;
  }
  let html = "";
  if (result2.changes) {
    html += `<div class="tailor-changes"><strong>Changes made:</strong> ${escapeHtml(result2.changes)}</div>`;
  }
  if (result2.alignmentSummary || Array.isArray(result2.alignmentGaps) && result2.alignmentGaps.length > 0) {
    const summary = result2.alignmentSummary ? `<p>${escapeHtml(result2.alignmentSummary)}</p>` : "";
    const gaps = (result2.alignmentGaps || []).map((gap) => `<li>${escapeHtml(gap)}</li>`).join("");
    html += `<div class="tailor-gaps">
      <strong>Gaps to review:</strong>
      ${summary}
      ${gaps ? `<ul>${gaps}</ul>` : "<p>No major gaps identified.</p>"}
    </div>`;
  }
  html += `<h3>${escapeHtml(result2.name)}</h3>`;
  if (result2.summary) {
    html += `<h4>Summary</h4><p>${escapeHtml(result2.summary)}</p>`;
  }
  if (result2.experience && result2.experience.length > 0) {
    html += `<h4>Experience</h4>`;
    for (const exp of result2.experience) {
      html += `<p><strong>${escapeHtml(exp.company)}</strong> \u2014 ${escapeHtml(exp.title)}</p>`;
    }
  }
  if (result2.education && result2.education.length > 0) {
    html += `<h4>Education</h4>`;
    for (const edu of result2.education) {
      html += `<p>${escapeHtml(edu.school || "")} \u2014 ${escapeHtml(edu.degree || "")}</p>`;
    }
  }
  if (result2.skills && Object.keys(result2.skills).length > 0) {
    html += `<h4>Skills</h4>`;
    for (const [cat, skills] of Object.entries(result2.skills)) {
      html += `<p><strong>${escapeHtml(cat)}:</strong> ${escapeHtml(Array.isArray(skills) ? skills.join(", ") : "")}</p>`;
    }
  }
  const totalWords = result2.totalWords || "?";
  const originalWords = resumeMetrics?.totalWords || "?";
  html += `<span class="tailor-meta">Tailored: ~${totalWords} words (original: ${originalWords})</span>`;
  resultEl.innerHTML = html;
  resultEl.classList.remove("hidden");
  templateSection.classList.remove("hidden");
  downloadRow.classList.remove("hidden");
  updateDocxButtonState();
}
function syncTailorProgressUI() {
  const tailoring = sessionState.tailoring || DEFAULT_SESSION_STATE.tailoring;
  if (tailoring.status === "running") {
    const elapsed = tailoring.startedAt ? Math.max(0, Math.floor((Date.now() - tailoring.startedAt) / 1e3)) : 0;
    hideSpinner("download-spinner", "download-btn");
    hideSpinner("download-docx-spinner", "download-docx-btn");
    hideSpinner("job-spinner", "get-job-btn");
    showSpinner("tailor-spinner", "tailor-btn");
    stopTailorTimer();
    startTailorTimer(MODE_LABELS[tailoring.mode] || "Steady", elapsed);
  } else {
    hideSpinner("tailor-spinner", "tailor-btn");
    stopTailorTimer();
    if (tailoring.status === "error" && tailoring.error) {
      setStatus(tailoring.error, true);
    }
  }
}
function setSelectedMode(modeValue) {
  const radios = document.querySelectorAll('input[name="tailor-mode"]');
  let selected = false;
  radios.forEach((radio) => {
    if (radio.value === modeValue) {
      radio.checked = true;
      selected = true;
    }
  });
  if (!selected && radios[0]) {
    radios[0].checked = true;
  }
}
function setSelectedTemplate(templateValue) {
  const cards = document.querySelectorAll(".template-card");
  let matched = false;
  cards.forEach((card) => {
    const radio = card.querySelector('input[type="radio"]');
    if (radio) {
      const isMatch = radio.value === templateValue;
      radio.checked = isMatch;
      card.classList.toggle("template-selected", isMatch);
      if (isMatch) matched = true;
    }
  });
  if (!matched && cards[0]) {
    const radio = cards[0].querySelector('input[type="radio"]');
    if (radio) radio.checked = true;
    cards[0].classList.add("template-selected");
  }
  updateDocxButtonState();
}
function applySessionToUI() {
  capturedJob = sessionState.job || null;
  renderJobPreview(capturedJob);
  if (hasResumeStored && capturedJob) {
    showTailorSection();
  } else {
    setTailorSectionVisibility(false);
  }
  setSelectedMode(sessionState.lastMode || "conservative");
  setSelectedTemplate(sessionState.template || "classic");
  setStatus(sessionState.statusMessage || "", sessionState.statusIsError, false);
  if (tailoredResumeCache) {
    renderTailorResult(tailoredResumeCache);
  } else {
    renderTailorResult(null);
  }
  syncTailorProgressUI();
  const step = (() => {
    if (!hasResumeStored) return 1;
    if (hasResumeStored && !capturedJob) return 2;
    if (hasResumeStored && capturedJob && !tailoredResumeCache) return 3;
    if (tailoredResumeCache) return 4;
    return sessionState.step || 1;
  })();
  updateStepper(step);
  updateResetBanner(step >= 4 && !!tailoredResumeCache);
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (changes[SESSION_KEY]) {
    sessionState = mergeSessionState(
      DEFAULT_SESSION_STATE,
      changes[SESSION_KEY].newValue || {}
    );
    applySessionToUI();
  }
  if (Object.prototype.hasOwnProperty.call(changes, "tailoredResume")) {
    tailoredResumeCache = changes.tailoredResume.newValue || null;
    applySessionToUI();
  }
});
chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "TAILOR_STATUS") {
    if (message.status === "success") {
      setStatus("Resume tailored successfully.");
    } else if (message.status === "error") {
      setStatus(message.error || "Failed to tailor resume.", true);
    }
  }
});
function updateResetBanner(show) {
  const banner = document.getElementById("top-reset-banner");
  if (!banner) return;
  banner.classList.toggle("hidden", !show);
}
async function tailorMyResume() {
  const tailorBtn = document.getElementById("tailor-btn");
  const resultEl = document.getElementById("tailor-result");
  if (!resultEl) return;
  const stored = await chrome.storage.local.get([STORAGE_KEYS.PARSED, STORAGE_KEYS.FILE_NAME]);
  const parsed = stored[STORAGE_KEYS.PARSED];
  if (!parsed || !parsed.fullText || !parsed.metrics) {
    setStatus("Upload a resume first.", true);
    return;
  }
  if (!capturedJob) {
    setStatus("Get a job description first.", true);
    return;
  }
  showSpinner("tailor-spinner", "tailor-btn");
  resultEl.classList.add("hidden");
  if (sessionState.tailoring.status === "running") {
    setStatus("Tailoring already in progress.", false);
    return;
  }
  const modeRadio = document.querySelector('input[name="tailor-mode"]:checked');
  const mode = modeRadio ? modeRadio.value : "conservative";
  const modeLabel = MODE_LABELS[mode] || "Steady";
  const requestId = generateRequestId();
  showSpinner("tailor-spinner", "tailor-btn");
  startTailorTimer(modeLabel);
  tailoredResumeCache = null;
  chrome.storage.local.remove("tailoredResume");
  renderTailorResult(null);
  await saveSessionState({
    lastMode: mode,
    tailoring: {
      status: "running",
      mode,
      startedAt: Date.now(),
      finishedAt: null,
      error: null,
      requestId
    },
    step: 3
  });
  setStatus("Tailoring in progress\u2026");
  try {
    const response = await chrome.runtime.sendMessage({
      type: "START_TAILORING",
      payload: {
        rawText: parsed.fullText,
        metrics: parsed.metrics,
        jobTitle: capturedJob.title,
        jobCompany: capturedJob.company,
        jobDescription: capturedJob.description,
        mode,
        requestId,
        refineInstruction: getRefineInstruction()
      }
    });
    if (!response?.ok) {
      throw new Error(response?.error || "Failed to start tailoring.");
    }
  } catch (err) {
    console.error("[CHARIS] Tailor start error:", err);
    hideSpinner("tailor-spinner", "tailor-btn");
    stopTailorTimer();
    setStatus(err?.message || "Failed to start tailoring.", true);
    saveSessionState({
      tailoring: {
        status: "error",
        error: err?.message || "Failed to start tailoring.",
        finishedAt: Date.now(),
        requestId: null
      }
    });
  }
}
async function handleDownloadPdf() {
  const downloadBtn = document.getElementById("download-btn");
  try {
    showSpinner("download-spinner", "download-btn");
    setStatus("Generating PDF\u2026");
    const stored = await chrome.storage.local.get([
      "tailoredResume",
      STORAGE_KEYS.PARSED,
      STORAGE_KEYS.FILE_NAME
    ]);
    const tailored = stored.tailoredResume;
    const originalMetrics = stored[STORAGE_KEYS.PARSED]?.metrics;
    const originalName = stored[STORAGE_KEYS.FILE_NAME] || "resume";
    if (!tailored || !tailored.name) {
      hideSpinner("download-spinner", "download-btn");
      setStatus("No tailored resume found. Tailor first.", true);
      return;
    }
    const templateRadio = document.querySelector('input[name="resume-template"]:checked');
    let template2 = templateRadio ? templateRadio.value : "classic";
    let pdfResume = tailored;
    if (template2 === "compact") {
      template2 = "classic";
      pdfResume = { ...tailored, summary: "" };
    } else if (template2 === "modern") {
      pdfResume = { ...tailored, summary: "" };
    }
    const baseName = originalName.replace(/\.(pdf|docx)$/i, "");
    const filename = `${baseName}_tailored.pdf`;
    await downloadResumePdf(pdfResume, originalMetrics, filename, template2);
    hideSpinner("download-spinner", "download-btn");
    setStatus("PDF downloaded.");
    showBtnSuccess("download-btn", "Downloaded!", "Download PDF");
    updateStepper(4, 4);
  } catch (err) {
    hideSpinner("download-spinner", "download-btn");
    console.error("[CHARIS] PDF error:", err);
    setStatus(err.message || "Failed to generate PDF.", true);
  }
}
async function handleDownloadDocx() {
  try {
    showSpinner("download-docx-spinner", "download-docx-btn");
    setStatus("Generating DOCX\u2026");
    const stored = await chrome.storage.local.get([
      "tailoredResume",
      STORAGE_KEYS.FILE_NAME
    ]);
    const tailored = stored.tailoredResume;
    const originalName = stored[STORAGE_KEYS.FILE_NAME] || "resume";
    if (!tailored || !tailored.name) {
      hideSpinner("download-docx-spinner", "download-docx-btn");
      setStatus("No tailored resume found. Tailor first.", true);
      return;
    }
    const templateRadio = document.querySelector('input[name="resume-template"]:checked');
    let template2 = templateRadio ? templateRadio.value : "classic";
    let docxResume = tailored;
    if (template2 === "compact") {
      template2 = "classic";
      docxResume = { ...tailored, summary: "" };
    } else if (template2 === "modern") {
      docxResume = { ...tailored, summary: "" };
    }
    const baseName = originalName.replace(/\.(pdf|docx)$/i, "");
    const filename = `${baseName}_tailored.docx`;
    await downloadResumeDocx(docxResume, filename, template2);
    hideSpinner("download-docx-spinner", "download-docx-btn");
    setStatus("DOCX downloaded.");
    showBtnSuccess("download-docx-btn", "Downloaded!", "Download DOCX");
    updateStepper(4, 4);
  } catch (err) {
    hideSpinner("download-docx-spinner", "download-docx-btn");
    console.error("[CHARIS] DOCX error:", err);
    setStatus(err.message || "Failed to generate DOCX.", true);
  }
}
const DOCX_SUPPORTED_TEMPLATES = /* @__PURE__ */ new Set(["classic", "modern"]);
function updateDocxButtonState() {
  const docxBtn = document.getElementById("download-docx-btn");
  if (!docxBtn) return;
  const templateRadio = document.querySelector('input[name="resume-template"]:checked');
  const template2 = templateRadio ? templateRadio.value : "classic";
  if (DOCX_SUPPORTED_TEMPLATES.has(template2)) {
    docxBtn.disabled = false;
    docxBtn.title = "Download as editable Word document";
  } else {
    docxBtn.disabled = true;
    docxBtn.title = "DOCX is available for Classic and Modern templates only";
  }
}
function escapeHtml(text2) {
  const div = document.createElement("div");
  div.textContent = text2;
  return div.innerHTML;
}
async function handleReset() {
  tailoredResumeCache = null;
  capturedJob = null;
  selectedRefinePrompt = "";
  const refineButtons = document.querySelectorAll(".refine-btn");
  refineButtons.forEach((btn) => btn.classList.remove("active"));
  const refineCustom = document.getElementById("refine-custom");
  if (refineCustom) refineCustom.value = "";
  await chrome.storage.local.remove("tailoredResume");
  const nextState = {
    ...DEFAULT_SESSION_STATE,
    lastMode: sessionState.lastMode || "conservative",
    template: sessionState.template || "classic"
  };
  sessionState = nextState;
  await chrome.runtime.sendMessage({ type: "RESET_SESSION" }).catch(() => {
  });
  await chrome.storage.local.set({ [SESSION_KEY]: nextState });
  setStatus("", false);
  applySessionToUI();
}
document.addEventListener("DOMContentLoaded", () => {
  hydrateStateFromStorage();
  isPro = true;
  const refineButtonsInit = document.querySelectorAll(".refine-btn");
  refineButtonsInit.forEach((btn) => {
    btn.dataset.locked = "";
    const desc = btn.getAttribute("data-desc");
    if (desc) btn.title = desc;
  });
  const upgradeRow = document.getElementById("refine-upgrade");
  if (upgradeRow) upgradeRow.classList.add("hidden");
  const openOptions = document.getElementById("open-options");
  if (openOptions) {
    openOptions.addEventListener("click", (e) => {
      e.preventDefault();
      chrome.runtime.openOptionsPage();
    });
  }
  setupUploadInput(document.getElementById("file-input"));
  setupReplaceButton(document.getElementById("replace-btn"));
  const getJobBtn = document.getElementById("get-job-btn");
  if (getJobBtn) getJobBtn.addEventListener("click", getJobFromPage);
  const tailorBtn = document.getElementById("tailor-btn");
  if (tailorBtn) tailorBtn.addEventListener("click", tailorMyResume);
  const downloadBtn = document.getElementById("download-btn");
  if (downloadBtn) downloadBtn.addEventListener("click", handleDownloadPdf);
  const downloadDocxBtn = document.getElementById("download-docx-btn");
  if (downloadDocxBtn) downloadDocxBtn.addEventListener("click", handleDownloadDocx);
  const templateCards = document.querySelectorAll(".template-card");
  templateCards.forEach((card) => {
    card.addEventListener("click", () => {
      templateCards.forEach((c) => c.classList.remove("template-selected"));
      card.classList.add("template-selected");
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
      updateDocxButtonState();
      if (radio) saveSessionState({ template: radio.value });
    });
  });
  const modeRadios = document.querySelectorAll('input[name="tailor-mode"]');
  modeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      saveSessionState({ lastMode: radio.value });
    });
  });
  const refineCustom = document.getElementById("refine-custom");
  const refineCounter = document.getElementById("refine-counter");
  if (refineCustom && refineCounter) {
    const updateCount = () => {
      refineCounter.textContent = String(refineCustom.value.length);
    };
    refineCustom.addEventListener("input", updateCount);
    updateCount();
  }
  const refineButtonsHandlers = document.querySelectorAll(".refine-btn");
  refineButtonsHandlers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextPrompt = btn.getAttribute("data-prompt") || "";
      const isActive = btn.classList.contains("active");
      refineButtonsHandlers.forEach((b) => b.classList.remove("active"));
      if (isActive) {
        selectedRefinePrompt = "";
        return;
      }
      btn.classList.add("active");
      selectedRefinePrompt = nextPrompt;
    });
  });
  const resetBtn = document.getElementById("reset-btn");
  if (resetBtn) resetBtn.addEventListener("click", handleReset);
  const topResetBtn = document.getElementById("top-reset-btn");
  if (topResetBtn) topResetBtn.addEventListener("click", handleReset);
});
