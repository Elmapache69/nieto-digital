/**
 * Módulo puro de detección de estafas digitales orientado a Chile.
 * Compatible con navegador (ES Modules) y Node.js.
 */

const URL_TOKEN_REGEX =
  /(?:https?:\/\/|www\.)[^\s<>"']+|(?:bit\.ly|tinyurl\.com|tinyurl|t\.co|ow\.ly|is\.gd|cutt\.ly|rb\.gy|goo\.gl)(?:\/[^\s<>"']*)?|(?:[a-z0-9-]+\.)+(?:cl|com|net|org|info|xyz|top|click|tk|ml|ga|cf|gq|online|site|vip|work|support)(?:\/[^\s<>"']*)?/gi;

const CODE_OR_KEY_REGEX =
  /(c[oó]digo|6\s*d[ií]gitos|seis\s*d[ií]gitos|clave\s*[uú]nica|clave|pin|contrase[ñn]a|cvv|cve|coordenadas|digipass|token|n[uú]mero\s+de\s+tarjeta|datos\s+de\s+(?:su\s+)?tarjeta)/i;

const URGENCY_OR_LURE_REGEX =
  /(urgente|inmediato|inmediatamente|ahora\s+mismo|[uú]ltimo\s+aviso|24\s*horas|48\s*horas|bloquead[oa]|suspendid[oa]|desactivad[oa]|embargo|multa|demanda|judicial|retenid[oa]|aduana|premio|ganaste|ganador|sorteo|bono|subsidio|devoluci[oó]n|reembolso)/i;

const IMPERSONATION_REGEX =
  /(cambi[eé]\s+de\s+n[uú]mero|nuevo\s+n[uú]mero|soy\s+tu\s+hij[oa]|transferencia|dep[oó]sito|bancoestado|banco\s+estado|santander|bci|banco\s+de\s+chile|bancochile|falabella|scotiabank|ita[uú]|bice|coopeuch|tenpo|mach|correos\s+de\s+chile|correoschile|correos|chilexpress|blue\s*express|bluexpress|starken)/i;

const OFFICIAL_INSTITUTION_DOMAINS = [
  "bancoestado.cl",
  "sii.cl",
  "correos.cl",
  "chilexpress.cl",
  "santander.cl",
  "bci.cl",
  "bancochile.cl",
  "fonasa.cl"
];

const IMPERSONATED_BRANDS = [
  "bancoestado",
  "chileatiende",
  "fonasa",
  "correos",
  "chilexpress",
  "santander",
  "bancochile",
  "sii"
];

/**
 * Extrae el nombre de dominio limpio desde un token de URL.
 * @param {string} token
 * @returns {string}
 */
function extractHostname(token) {
  const cleaned = token
    .replace(/^https?:\/\//i, "")
    .replace(/[.,;:!?)]+$/, "")
    .split(/[/?#]/)[0]
    .split(":")[0];
  return cleaned.toLowerCase();
}

/**
 * Determina si el hostname pertenece a un dominio oficial del Estado o institución chilena.
 * @param {string} host
 * @returns {{ isGobCl: boolean, isOfficialInstitution: boolean }}
 */
function classifyOfficialHost(host) {
  const isGobCl = /(?:^|\.)gob\.cl$/i.test(host);
  const isOfficialInstitution = OFFICIAL_INSTITUTION_DOMAINS.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
  return { isGobCl, isOfficialInstitution };
}

/**
 * Analiza los enlaces presentes en el texto distinguiendo dominios oficiales .gob.cl
 * y detectando dominios falsos que imitan bancos o instituciones chilenas.
 * @param {string} text
 * @returns {{ hasSuspiciousLink: boolean, hasOfficialGobLink: boolean, hasLookalikeDomain: boolean }}
 */
function inspectLinks(text) {
  const matches = text.match(URL_TOKEN_REGEX) || [];
  let hasSuspiciousLink = false;
  let hasOfficialGobLink = false;
  let hasLookalikeDomain = false;

  for (const token of matches) {
    const host = extractHostname(token);
    if (!host) continue;

    const { isGobCl, isOfficialInstitution } = classifyOfficialHost(host);

    if (isGobCl) {
      hasOfficialGobLink = true;
    } else {
      hasSuspiciousLink = true;
      if (
        !isOfficialInstitution &&
        IMPERSONATED_BRANDS.some((brand) => host.includes(brand))
      ) {
        hasLookalikeDomain = true;
      }
    }
  }

  return { hasSuspiciousLink, hasOfficialGobLink, hasLookalikeDomain };
}

/**
 * Evalúa un texto (SMS, WhatsApp o correo) para detectar señales de estafa en Chile.
 * @param {string} rawText
 * @returns {{ level: "danger" | "warning" | "safe" | "empty", title: string, advice: string, reasons: string[], score: number }}
 */
export function analyzeScamText(rawText) {
  if (typeof rawText !== "string" || !rawText.trim()) {
    return {
      level: "empty",
      title: "Escriba o pegue un mensaje primero",
      advice:
        "Si no puede copiar el mensaje, use la Opción 2 de abajo marcando las casillas.",
      reasons: [],
      score: 0
    };
  }

  const text = rawText.trim();
  const textWithoutUrls = text.replace(URL_TOKEN_REGEX, " ");
  const reasons = [];
  let score = 0;

  const { hasSuspiciousLink, hasOfficialGobLink, hasLookalikeDomain } =
    inspectLinks(text);

  if (hasLookalikeDomain) {
    reasons.push(
      "usa una página web falsa que imita a un banco o institución chilena"
    );
    score += 3;
  }

  if (hasSuspiciousLink) {
    reasons.push("trae un enlace sospechoso o acortado para apretar");
    score += 2;
  }

  if (CODE_OR_KEY_REGEX.test(text)) {
    reasons.push("pide códigos de 6 dígitos, claves, PIN o datos de tarjeta");
    score += 3;
  }

  if (URGENCY_OR_LURE_REGEX.test(textWithoutUrls)) {
    reasons.push("usa urgencia, amenazas de bloqueo/multa o premios/bonos falsos");
    score += 2;
  }

  if (IMPERSONATION_REGEX.test(text)) {
    reasons.push(
      "nombra bancos chilenos, empresas de encomiendas o cambio de número familiar"
    );
    score += 2;
  }

  if (score >= 3 || reasons.length >= 2) {
    return {
      level: "danger",
      title: "Alerta: muy probable estafa",
      advice: `No responda ni apriete enlaces. Señales detectadas: ${reasons.join(", ")}. Bórrelo o consúltenos por WhatsApp.`,
      reasons,
      score
    };
  }

  if (reasons.length === 1) {
    return {
      level: "warning",
      title: "Precaución: posible engaño",
      advice: `Se detectó una señal de alerta (${reasons[0]}). No entregue datos y confirme primero con su familia o con Nieto Digital.`,
      reasons,
      score
    };
  }

  const officialNote = hasOfficialGobLink
    ? " El enlace termina en .gob.cl (sitio oficial del Estado), pero igual"
    : " Igual";

  return {
    level: "safe",
    title: "No se ven señales típicas de estafa",
    advice: `${officialNote.trimStart()} recuerde: nunca entregue claves, códigos de 6 números ni dinero sin confirmar antes.`,
    reasons: [],
    score: 0
  };
}

/**
 * Evalúa la lista rápida de 3 preguntas cuando el usuario no puede copiar el mensaje.
 * @param {{ hasLink?: boolean, asksCodeOrKey?: boolean, isUrgent?: boolean }} [checks]
 * @returns {{ level: "danger" | "warning" | "empty", title: string, advice: string }}
 */
export function analyzeChecklist({
  hasLink = false,
  asksCodeOrKey = false,
  isUrgent = false
} = {}) {
  const count = [hasLink, asksCodeOrKey, isUrgent].filter(Boolean).length;

  if (asksCodeOrKey || count >= 2) {
    return {
      level: "danger",
      title: "Peligro: es casi seguro una estafa",
      advice:
        "Cuelgue o borre el mensaje de inmediato. Ningún banco ni institución seria pide códigos o claves así."
    };
  }

  if (count === 1) {
    return {
      level: "warning",
      title: "Precaución: mejor no responder todavía",
      advice:
        "Tómese 5 minutos y confirme llamando al número antiguo de su familiar o al teléfono oficial de su banco."
    };
  }

  return {
    level: "empty",
    title: "Marque al menos una opción",
    advice:
      "Si tiene dudas con un mensaje, tómele una foto a la pantalla y mándenosla por WhatsApp."
  };
}
