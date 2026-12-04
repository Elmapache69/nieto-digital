// =============================================================
// CONFIGURACIÓN PERSONAL (cambia este número por tu WhatsApp)
// Formato internacional sin "+" ni espacios. Ej: 56912345678
// =============================================================
const CONFIG = {
  whatsappNumber: "56900000000",
  brandName: "Nieto Digital Melipilla"
};

// Alertas de estafas reales frecuentes en Chile
const ALERTS = [
  {
    id: "banco-sms",
    badge: "MUY FRECUENTE",
    title: "Mensaje falso del banco (SMS o WhatsApp)",
    summary:
      "Llega un mensaje que dice 'Su cuenta fue bloqueada' o 'Tiene un cargo desconocido' con un enlace azul. Nunca apriete ese enlace: los bancos no piden claves por mensaje."
  },
  {
    id: "codigo-whatsapp",
    badge: "MUY FRECUENTE",
    title: "Robo de WhatsApp con código de 6 dígitos",
    summary:
      "Le llega un SMS con un código de 6 números y alguien le pide que se lo reenvíe porque se equivocó. Nunca entregue ese código: sirve para robarle su WhatsApp."
  },
  {
    id: "hijo-nuevo-numero",
    badge: "ESTAFA DE FAMILIAR",
    title: "'Hola mamá, cambié de número, necesito plata'",
    summary:
      "Le escriben de un número desconocido haciéndose pasar por un hijo en apuros. Antes de hacer nada, llame usted al número antiguo de su familiar."
  },
  {
    id: "paquete-retenido",
    badge: "SMS FALSO",
    title: "Paquete retenido o aduana por pagar",
    summary:
      "Dice que tiene una encomienda detenida y pide pagar un monto pequeño con tarjeta en un enlace. Es falso y buscan robarle los datos de su tarjeta."
  }
];

// Guías paso a paso en lenguaje simple
const GUIDES = [
  {
    id: "antiestafas",
    title: "1. Tres reglas para no caer en estafas",
    steps: [
      "Si el mensaje trae un enlace azul desconocido, no lo toque.",
      "Si lo apuran diciendo 'hágalo ahora mismo', desconfíe y cuelgue.",
      "Antes de transferir o dar datos, pregúntele a un hijo o a Nieto Digital."
    ]
  },
  {
    id: "verificacion-whatsapp",
    title: "2. Proteger su WhatsApp (verificación en dos pasos)",
    steps: [
      "Abra WhatsApp y toque los tres puntitos arriba a la derecha.",
      "Entre a Ajustes, luego a Cuenta y toque Verificación en dos pasos.",
      "Toque Activar y elija un número secreto de 6 dígitos. Anótelo en un cuaderno en su casa."
    ]
  },
  {
    id: "clave-unica",
    title: "3. Clave Única y trámites seguros",
    steps: [
      "Su Clave Única es personal: nunca se la dicte a nadie por teléfono.",
      "Entre solo desde páginas oficiales que terminan en punto gob punto cl, como chileatiende.gob.cl.",
      "Si no recuerda su clave, puede recuperarla en chileatiende.gob.cl o en oficina."
    ]
  },
  {
    id: "banca-segura",
    title: "4. Revisar el banco sin riesgos",
    steps: [
      "Use siempre la aplicación oficial de su banco, nunca enlaces que llegan por mensaje.",
      "Para mirar su saldo no necesita entregar claves a terceros.",
      "Si pierde su tarjeta o sospecha un engaño, llame de inmediato al número de emergencia atrás de su tarjeta."
    ]
  }
];

// --- Navegación ---
const views = document.querySelectorAll(".view");

function showView(viewName) {
  stopSpeech();
  views.forEach((v) => v.classList.remove("active"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) {
    target.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

document.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-nav]");
  if (navBtn) {
    showView(navBtn.dataset.nav);
  }
});

// --- Accesibilidad: letra grande ---
const btnFont = document.getElementById("btn-font-size");
if (localStorage.getItem("nieto_large_font") === "1") {
  document.body.classList.add("large-font");
  btnFont.setAttribute("aria-pressed", "true");
}

btnFont.addEventListener("click", () => {
  const isLarge = document.body.classList.toggle("large-font");
  btnFont.setAttribute("aria-pressed", String(isLarge));
  localStorage.setItem("nieto_large_font", isLarge ? "1" : "0");
});

// --- Lectura en voz alta (Web Speech API) ---
function stopSpeech() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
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
  window.speechSynthesis.speak(utterance);
}

// --- Enlaces de WhatsApp ---
function buildWhatsAppUrl(message) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

document.getElementById("wa-direct-link").href = buildWhatsAppUrl(
  "Hola Nieto Digital, necesito ayuda con mi celular."
);
document.getElementById("wa-member-link").href = buildWhatsAppUrl(
  "Hola Nieto Digital, quiero inscribirme en la Membresía Escudo Digital ($5.000 al año)."
);

// --- Verificador de estafas ---
const scamInput = document.getElementById("scam-text");
const resultBox = document.getElementById("checker-result");

function renderResult(level, title, advice, sampleText) {
  resultBox.className = `result-box result-${level}`;
  const waMsg = sampleText
    ? `Hola Nieto Digital, ¿esto es estafa? Me llegó este mensaje: "${sampleText}"`
    : "Hola Nieto Digital, tengo dudas con un mensaje o llamada sospechosa.";

  resultBox.innerHTML = `
    <h3>${title}</h3>
    <p>${advice}</p>
    <div class="btn-row">
      <button type="button" class="btn-speak" id="btn-speak-result">🔊 Escuchar</button>
    </div>
    <a class="btn btn-whatsapp full-width" href="${buildWhatsAppUrl(waMsg)}" target="_blank" rel="noopener">
      💬 Consultar por WhatsApp
    </a>
  `;
  resultBox.classList.remove("hidden");

  document.getElementById("btn-speak-result").addEventListener("click", () => {
    speakText(`${title}. ${advice}`);
  });
}

document.getElementById("btn-analyze-text").addEventListener("click", () => {
  const raw = scamInput.value.trim();
  if (!raw) {
    renderResult(
      "warning",
      "⚠️ Escriba o pegue un mensaje primero",
      "Si no puede copiar el mensaje, use la Opción 2 de abajo marcando las casillas.",
      ""
    );
    return;
  }

  const text = raw.toLowerCase();
  const reasons = [];

  if (/(https?:\/\/|www\.|bit\.ly|tinyurl|\.xyz|\.top|\.click)/i.test(text)) {
    reasons.push("trae un enlace para apretar");
  }
  if (/(c[oó]digo|6 d[ií]gitos|clave|pin|contrase[ñn]a|cvv|tarjeta)/i.test(text)) {
    reasons.push("pide claves, códigos o datos de tarjeta");
  }
  if (/(urgente|inmediato|bloquead|suspendid|embargo|multa|retenid|premio|ganaste|bono)/i.test(text)) {
    reasons.push("usa urgencia, amenazas o premios falsos");
  }
  if (/(cambi[eé] de n[uú]mero|transferencia|dep[oó]sito|bancoestado|santander|chilexpress|correos)/i.test(text)) {
    reasons.push("nombra bancos, encomiendas o cambio de número");
  }

  if (reasons.length >= 2) {
    renderResult(
      "danger",
      "🔴 ALERTA: Muy probable estafa",
      `No responda ni apriete enlaces. Señales detectadas: ${reasons.join(", ")}. Bórrelo o consúltenos por WhatsApp.`,
      raw
    );
  } else if (reasons.length === 1) {
    renderResult(
      "warning",
      "🟡 TENGA CUIDADO: Puede ser engaño",
      `Se detectó una señal de alerta (${reasons[0]}). No entregue datos y confirme primero con su familia o con Nieto Digital.`,
      raw
    );
  } else {
    renderResult(
      "safe",
      "🟢 No se ven señales típicas de estafa",
      "Igual recuerde: nunca entregue claves, códigos de 6 números ni dinero sin confirmar antes.",
      raw
    );
  }
});

document.getElementById("btn-clear-text").addEventListener("click", () => {
  scamInput.value = "";
  resultBox.classList.add("hidden");
});

document.getElementById("btn-analyze-checks").addEventListener("click", () => {
  const link = document.getElementById("chk-link").checked;
  const code = document.getElementById("chk-code").checked;
  const urgent = document.getElementById("chk-urgent").checked;
  const count = [link, code, urgent].filter(Boolean).length;

  if (code || count >= 2) {
    renderResult(
      "danger",
      "🔴 PELIGRO: Es casi seguro una estafa",
      "Cuelgue o borre el mensaje de inmediato. Ningún banco ni institución seria pide códigos o claves así.",
      ""
    );
  } else if (count === 1) {
    renderResult(
      "warning",
      "🟡 PRECAUCIÓN: Mejor no responder todavía",
      "Tómese 5 minutos y confirme llamando al número antiguo de su familiar o al teléfono oficial de su banco.",
      ""
    );
  } else {
    renderResult(
      "warning",
      "Marque al menos una opción",
      "Si tiene dudas con un mensaje, tómele una foto a la pantalla y mándenosla por WhatsApp.",
      ""
    );
  }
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
    <button type="button" class="btn-speak">🔊 Escuchar alerta</button>
  `;
  card.querySelector(".btn-speak").addEventListener("click", () => {
    speakText(`${item.title}. ${item.summary}`);
  });
  alertsList.appendChild(card);
});

// --- Render de Guías ---
const guidesList = document.getElementById("guides-list");
GUIDES.forEach((guide) => {
  const card = document.createElement("article");
  card.className = "info-card";
  const stepsHtml = guide.steps.map((s) => `<li>${s}</li>`).join("");
  card.innerHTML = `
    <h3>${guide.title}</h3>
    <ol>${stepsHtml}</ol>
    <button type="button" class="btn-speak">🔊 Escuchar guía</button>
  `;
  card.querySelector(".btn-speak").addEventListener("click", () => {
    speakText(`${guide.title}. ${guide.steps.join(". ")}`);
  });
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
