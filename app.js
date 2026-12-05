import { analyzeScamText, analyzeChecklist } from "./src/scam-detector.js";
import { ALERTS, GUIDES } from "./src/data.js";
import { ICONS } from "./src/icons.js";

// =============================================================
// CONFIGURACIÓN PERSONAL (cambia este número por tu WhatsApp)
// Formato internacional sin "+" ni espacios. Ej: 56912345678
// =============================================================
const CONFIG = {
  whatsappNumber: "56900000000",
  brandName: "Nieto Digital Melipilla"
};

const STORAGE_KEYS = {
  largeFont: "nieto_large_font",
  highContrast: "nieto_high_contrast",
  familyContact: "nieto_family_contact",
  shieldChecklist: "nieto_shield_checklist"
};

function setButtonContent(element, iconSvg, text) {
  element.innerHTML = iconSvg;
  const label = document.createElement("span");
  label.textContent = text;
  element.appendChild(label);
}

function stripLeadingEmojis(text) {
  return String(text || "")
    .replace(/^(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\s]+)/u, "")
    .trim();
}

// --- Navegación ---
const views = document.querySelectorAll(".view");
const bottomNavButtons = document.querySelectorAll(".bottom-nav-btn");

function updateBottomNav(viewName) {
  bottomNavButtons.forEach((btn) => {
    const isActive = btn.dataset.nav === viewName;
    btn.classList.toggle("active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });
}

function showView(viewName) {
  stopSpeech();
  views.forEach((v) => v.classList.remove("active"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) {
    target.classList.add("active");
    updateBottomNav(viewName);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

document.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-nav]");
  if (navBtn) {
    showView(navBtn.dataset.nav);
  }
});

// --- Accesibilidad: letra grande y alto contraste ---
const btnFont = document.getElementById("btn-font-size");
if (localStorage.getItem(STORAGE_KEYS.largeFont) === "1") {
  document.body.classList.add("large-font");
  btnFont.setAttribute("aria-pressed", "true");
}

btnFont.addEventListener("click", () => {
  const isLarge = document.body.classList.toggle("large-font");
  btnFont.setAttribute("aria-pressed", String(isLarge));
  localStorage.setItem(STORAGE_KEYS.largeFont, isLarge ? "1" : "0");
});

const btnHighContrast = document.getElementById("btn-high-contrast");
if (localStorage.getItem(STORAGE_KEYS.highContrast) === "1") {
  document.body.classList.add("high-contrast");
  btnHighContrast.setAttribute("aria-pressed", "true");
}

btnHighContrast.addEventListener("click", () => {
  const isContrast = document.body.classList.toggle("high-contrast");
  btnHighContrast.setAttribute("aria-pressed", String(isContrast));
  localStorage.setItem(STORAGE_KEYS.highContrast, isContrast ? "1" : "0");
});

// --- Lectura en voz alta (Web Speech API) ---
const btnStopSpeech = document.getElementById("btn-stop-speech");
let activeUtterance = null;

function setStopSpeechVisible(visible) {
  btnStopSpeech.classList.toggle("hidden", !visible);
}

function stopSpeech() {
  activeUtterance = null;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  setStopSpeechVisible(false);
}

function speakText(text) {
  if (!("speechSynthesis" in window)) {
    alert("Su celular no tiene lectura en voz alta disponible en este navegador.");
    return;
  }
  stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-CL";
  utterance.rate = 0.92;
  activeUtterance = utterance;

  utterance.onend = () => {
    if (activeUtterance === utterance) {
      activeUtterance = null;
      setStopSpeechVisible(false);
    }
  };
  utterance.onerror = () => {
    if (activeUtterance === utterance) {
      activeUtterance = null;
      setStopSpeechVisible(false);
    }
  };

  setStopSpeechVisible(true);
  window.speechSynthesis.speak(utterance);
}

btnStopSpeech.addEventListener("click", stopSpeech);

// --- Enlaces de WhatsApp ---
function buildWhatsAppUrlForNumber(phone, message) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function buildWhatsAppUrl(message) {
  return buildWhatsAppUrlForNumber(CONFIG.whatsappNumber, message);
}

document.getElementById("wa-direct-link").href = buildWhatsAppUrl(
  "Hola Nieto Digital, necesito ayuda con mi celular."
);
document.getElementById("wa-member-link").href = buildWhatsAppUrl(
  "Hola Nieto Digital, quiero inscribirme en la Membresía Escudo Digital ($5.000 al año)."
);
document.getElementById("wa-share-link").href = `https://wa.me/?text=${encodeURIComponent(
  "Hola, te recomiendo Nieto Digital: una aplicación gratuita y muy clara para revisar si un mensaje es estafa y proteger el celular. Ábrela aquí: https://elmapache69.github.io/nieto-digital/"
)}`;

// --- Contacto familiar de confianza ---
function normalizeChileanPhone(rawPhone) {
  let digits = String(rawPhone || "").replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) {
    digits = digits.slice(1);
  }
  if (digits.length === 9 && digits.startsWith("9")) {
    return `56${digits}`;
  }
  if (digits.length === 11 && digits.startsWith("569")) {
    return digits;
  }
  if (digits.length === 8) {
    return `569${digits}`;
  }
  if (digits.length >= 10 && digits.startsWith("56")) {
    return digits;
  }
  return "";
}

function getFamilyContact() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.familyContact);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const name = typeof parsed?.name === "string" ? parsed.name.trim() : "";
    const phone = normalizeChileanPhone(parsed?.phone);
    if (!name || !phone) return null;
    return { name, phone };
  } catch {
    return null;
  }
}

function saveFamilyContact(name, phone) {
  localStorage.setItem(
    STORAGE_KEYS.familyContact,
    JSON.stringify({ name: name.trim(), phone })
  );
}

const familySavedBox = document.getElementById("family-saved");
const familyForm = document.getElementById("family-form");
const familyNameInput = document.getElementById("family-name");
const familyPhoneInput = document.getElementById("family-phone");
const familyDisplayName = document.getElementById("family-display-name");
const familyDisplayPhone = document.getElementById("family-display-phone");
const btnFamilyWa = document.getElementById("btn-family-wa");
const btnFamilyCall = document.getElementById("btn-family-call");
const btnFamilyEdit = document.getElementById("btn-family-edit");
const btnFamilyCancel = document.getElementById("btn-family-cancel");
const familyError = document.getElementById("family-error");

function showFamilyError(message) {
  if (!message) {
    familyError.textContent = "";
    familyError.classList.add("hidden");
    return;
  }
  familyError.textContent = message;
  familyError.classList.remove("hidden");
}

function renderFamilyCard() {
  const contact = getFamilyContact();
  showFamilyError("");

  if (contact) {
    familyDisplayName.textContent = contact.name;
    familyDisplayPhone.textContent = `+${contact.phone}`;
    setButtonContent(
      btnFamilyWa,
      ICONS.messageCircle,
      `Escribir a ${contact.name} por WhatsApp`
    );
    btnFamilyWa.href = buildWhatsAppUrlForNumber(
      contact.phone,
      `Hola ${contact.name}, ¿me puedes ayudar con una duda en mi celular?`
    );
    setButtonContent(btnFamilyCall, ICONS.phone, `Llamar a ${contact.name}`);
    btnFamilyCall.href = `tel:+${contact.phone}`;

    familySavedBox.classList.remove("hidden");
    familyForm.classList.add("hidden");
    btnFamilyCancel.classList.add("hidden");
  } else {
    familySavedBox.classList.add("hidden");
    familyForm.classList.remove("hidden");
    btnFamilyCancel.classList.add("hidden");
  }
}

familyForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = familyNameInput.value.trim();
  const normalizedPhone = normalizeChileanPhone(familyPhoneInput.value);

  if (!name) {
    showFamilyError("Por favor escriba el nombre de su familiar.");
    familyNameInput.focus();
    return;
  }
  if (!normalizedPhone) {
    showFamilyError(
      "Por favor escriba un celular válido de 9 dígitos (ejemplo: 912345678)."
    );
    familyPhoneInput.focus();
    return;
  }

  saveFamilyContact(name, normalizedPhone);
  renderFamilyCard();
});

btnFamilyEdit.addEventListener("click", () => {
  const contact = getFamilyContact();
  if (contact) {
    familyNameInput.value = contact.name;
    familyPhoneInput.value = contact.phone.startsWith("56")
      ? contact.phone.slice(2)
      : contact.phone;
  }
  showFamilyError("");
  familySavedBox.classList.add("hidden");
  familyForm.classList.remove("hidden");
  btnFamilyCancel.classList.remove("hidden");
  familyNameInput.focus();
});

btnFamilyCancel.addEventListener("click", () => {
  renderFamilyCard();
});

renderFamilyCard();

// --- Verificador de estafas ---
const scamInput = document.getElementById("scam-text");
const resultBox = document.getElementById("checker-result");

function getResultIcon(visualLevel) {
  if (visualLevel === "danger") return ICONS.alertCircle;
  if (visualLevel === "safe") return ICONS.checkCircle;
  return ICONS.info;
}

function renderResult(level, title, advice, sampleText) {
  const visualLevel = level === "empty" ? "warning" : level;
  const cleanTitle = stripLeadingEmojis(title);
  resultBox.className = `result-box result-${visualLevel}`;
  resultBox.innerHTML = "";

  const header = document.createElement("div");
  header.className = "result-header";
  header.innerHTML = getResultIcon(visualLevel);

  const heading = document.createElement("h3");
  heading.textContent = cleanTitle;
  header.appendChild(heading);

  const body = document.createElement("p");
  body.textContent = advice;

  const speakRow = document.createElement("div");
  speakRow.className = "btn-row";
  const speakBtn = document.createElement("button");
  speakBtn.type = "button";
  speakBtn.className = "btn-speak";
  speakBtn.id = "btn-speak-result";
  setButtonContent(speakBtn, ICONS.volume, "Escuchar");
  speakBtn.addEventListener("click", () => {
    speakText(`${cleanTitle}. ${advice}`);
  });
  speakRow.appendChild(speakBtn);

  resultBox.append(header, body, speakRow);

  const family = getFamilyContact();
  if (family) {
    const familyMsg = sampleText
      ? `Hola ${family.name}, ¿me ayudas a revisar si esto es estafa? Me llegó este mensaje: "${sampleText}"`
      : `Hola ${family.name}, tengo dudas con un mensaje o llamada sospechosa. ¿Podemos revisarlo?`;

    const familyLink = document.createElement("a");
    familyLink.className = "btn btn-whatsapp full-width";
    familyLink.href = buildWhatsAppUrlForNumber(family.phone, familyMsg);
    familyLink.target = "_blank";
    familyLink.rel = "noopener";
    setButtonContent(familyLink, ICONS.messageCircle, `Preguntar a ${family.name}`);
    resultBox.appendChild(familyLink);
  }

  const nietoMsg = sampleText
    ? `Hola Nieto Digital, ¿esto es estafa? Me llegó este mensaje: "${sampleText}"`
    : "Hola Nieto Digital, tengo dudas con un mensaje o llamada sospechosa.";

  const nietoLink = document.createElement("a");
  nietoLink.className = "btn btn-whatsapp full-width";
  nietoLink.href = buildWhatsAppUrl(nietoMsg);
  nietoLink.target = "_blank";
  nietoLink.rel = "noopener";
  setButtonContent(nietoLink, ICONS.messageCircle, "Consultar a Nieto Digital");
  resultBox.appendChild(nietoLink);

  resultBox.classList.remove("hidden");
  resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function runTextAnalysis() {
  const raw = scamInput.value.trim();
  const result = analyzeScamText(scamInput.value);
  renderResult(
    result.level,
    result.title,
    result.advice,
    result.level !== "empty" ? raw : ""
  );
}

document.getElementById("btn-analyze-text").addEventListener("click", runTextAnalysis);

document.getElementById("btn-demo-scam").addEventListener("click", () => {
  scamInput.value =
    "BancoEstado: su CuentaRUT fue bloqueada, ingrese urgente en https://bancoestado-seguridad.xyz";
  runTextAnalysis();
});

document.getElementById("btn-demo-safe").addEventListener("click", () => {
  scamInput.value = "Hola mamá, el domingo vamos a almorzar a Melipilla";
  runTextAnalysis();
});

document.getElementById("btn-clear-text").addEventListener("click", () => {
  scamInput.value = "";
  resultBox.classList.add("hidden");
});

document.getElementById("btn-analyze-checks").addEventListener("click", () => {
  const result = analyzeChecklist({
    hasLink: document.getElementById("chk-link").checked,
    asksCodeOrKey: document.getElementById("chk-code").checked,
    isUrgent: document.getElementById("chk-urgent").checked
  });
  renderResult(result.level, result.title, result.advice, "");
});

// --- Render de Alertas ---
const alertsList = document.getElementById("alerts-list");
ALERTS.forEach((item) => {
  const card = document.createElement("article");
  card.className = "info-card";
  card.innerHTML = `
    <span class="badge badge-danger">${item.badge}</span>
    <h3>${item.title}</h3>
    <p>${item.summary}</p>
    <button type="button" class="btn-speak"></button>
  `;
  const speakBtn = card.querySelector(".btn-speak");
  setButtonContent(speakBtn, ICONS.volume, "Escuchar alerta");
  speakBtn.addEventListener("click", () => {
    speakText(`${item.title}. ${item.summary}`);
  });
  alertsList.appendChild(card);
});

// --- Mi escudo personal (Guías) ---
const shieldCheckboxes = document.querySelectorAll("[data-shield-step]");
const shieldSummary = document.getElementById("shield-summary");
const shieldProgressBar = document.getElementById("shield-progressbar");
const shieldProgressFill = document.getElementById("shield-progress-fill");

function loadShieldChecklist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.shieldChecklist);
    if (!raw) return [false, false, false, false];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [false, false, false, false];
    return [0, 1, 2, 3].map((i) => Boolean(parsed[i]));
  } catch {
    return [false, false, false, false];
  }
}

function saveShieldChecklist(steps) {
  localStorage.setItem(STORAGE_KEYS.shieldChecklist, JSON.stringify(steps));
}

function updateShieldUI(steps) {
  const doneCount = steps.filter(Boolean).length;
  const total = steps.length;
  shieldSummary.textContent = `Lleva ${doneCount} de ${total} pasos listos`;
  shieldProgressBar.setAttribute("aria-valuenow", String(doneCount));
  shieldProgressFill.style.width = `${(doneCount / total) * 100}%`;
}

const initialShieldSteps = loadShieldChecklist();
shieldCheckboxes.forEach((checkbox) => {
  const index = Number(checkbox.dataset.shieldStep);
  checkbox.checked = Boolean(initialShieldSteps[index]);
  checkbox.addEventListener("change", () => {
    const currentSteps = [0, 1, 2, 3].map((i) => {
      const input = document.querySelector(`[data-shield-step="${i}"]`);
      return Boolean(input && input.checked);
    });
    saveShieldChecklist(currentSteps);
    updateShieldUI(currentSteps);
  });
});
updateShieldUI(initialShieldSteps);

// --- Render de Guías (Acordeones) ---
const guidesList = document.getElementById("guides-list");
GUIDES.forEach((guide) => {
  const card = document.createElement("details");
  card.className = "guide-card";

  const summary = document.createElement("summary");
  summary.className = "guide-summary";
  const summaryTitle = document.createElement("span");
  summaryTitle.textContent = guide.title;
  const chevron = document.createElement("span");
  chevron.className = "guide-chevron";
  chevron.setAttribute("aria-hidden", "true");
  chevron.innerHTML = ICONS.chevronRight;
  summary.append(summaryTitle, chevron);

  const body = document.createElement("div");
  body.className = "guide-body";
  const ol = document.createElement("ol");
  guide.steps.forEach((stepText) => {
    const li = document.createElement("li");
    li.textContent = stepText;
    ol.appendChild(li);
  });

  const speakBtn = document.createElement("button");
  speakBtn.type = "button";
  speakBtn.className = "btn-speak";
  setButtonContent(speakBtn, ICONS.volume, "Escuchar guía");
  speakBtn.addEventListener("click", () => {
    speakText(`${guide.title}. ${guide.steps.join(". ")}`);
  });

  body.append(ol, speakBtn);
  card.append(summary, body);
  guidesList.appendChild(card);
});

// --- PWA: Service Worker e Instalación ---
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

let deferredPrompt = null;
const installBanner = document.getElementById("install-banner");
const btnInstall = document.getElementById("btn-install");

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBanner.classList.remove("hidden");
});

btnInstall.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBanner.classList.add("hidden");
});
