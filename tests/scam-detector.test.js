import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { analyzeScamText, analyzeChecklist } from "../src/scam-detector.js";

function assertScamResultShape(result, expectedLevel) {
  assert.equal(result.level, expectedLevel);
  assert.equal(typeof result.title, "string");
  assert.ok(result.title.trim().length > 0, "title no debe estar vacío");
  assert.equal(typeof result.advice, "string");
  assert.ok(result.advice.trim().length > 0, "advice no debe estar vacío");
  assert.ok(Array.isArray(result.reasons), "reasons debe ser un arreglo");
  assert.equal(typeof result.score, "number");
}

function assertChecklistResultShape(result, expectedLevel) {
  assert.equal(result.level, expectedLevel);
  assert.equal(typeof result.title, "string");
  assert.ok(result.title.trim().length > 0, "title no debe estar vacío");
  assert.equal(typeof result.advice, "string");
  assert.ok(result.advice.trim().length > 0, "advice no debe estar vacío");
}

test("analyzeScamText: mensaje vacío o solo espacios devuelve level 'empty'", () => {
  for (const input of ["", "   ", "\n\t  \n"]) {
    const result = analyzeScamText(input);
    assertScamResultShape(result, "empty");
    assert.equal(result.reasons.length, 0);
    assert.equal(result.score, 0);
  }
});

test("analyzeScamText: SMS falso de BancoEstado con enlace sospechoso y urgencia devuelve 'danger'", () => {
  const sms =
    "BancoEstado: Su cuenta RUT ha sido bloqueada por seguridad. " +
    "Ingrese urgente en https://bancoestado-seguridad-cl.top/validar dentro de 2 horas.";

  const result = analyzeScamText(sms);
  assertScamResultShape(result, "danger");
  assert.ok(result.reasons.length > 0);
  assert.ok(result.score > 0);
});

test("analyzeScamText: estafa de código de 6 dígitos de WhatsApp devuelve 'danger'", () => {
  const message =
    "Hola, te envié por error un código de 6 dígitos de WhatsApp por SMS. " +
    "Por favor reenvíamelo urgente para recuperar mi cuenta.";

  const result = analyzeScamText(message);
  assertScamResultShape(result, "danger");
  assert.ok(result.reasons.length > 0);
  assert.ok(result.score > 0);
});

test("analyzeScamText: estafa de 'Hola mamá cambié de número necesito transferencia urgente' devuelve 'danger'", () => {
  const message =
    "Hola mamá, se me echó a perder el teléfono y cambié de número. " +
    "Necesito que me hagas una transferencia urgente de $180.000, después te explico.";

  const result = analyzeScamText(message);
  assertScamResultShape(result, "danger");
  assert.ok(result.reasons.length > 0);
  assert.ok(result.score > 0);
});

test("analyzeScamText: estafa de paquete retenido Correos/Chilexpress con enlace .xyz devuelve 'danger'", () => {
  const message =
    "CorreosChile / Chilexpress: Su paquete está retenido en aduana por falta de pago de $1.990. " +
    "Regularice ahora en http://correos-entrega-cl.xyz/pago";

  const result = analyzeScamText(message);
  assertScamResultShape(result, "danger");
  assert.ok(result.reasons.length > 0);
  assert.ok(result.score > 0);
});

test("analyzeScamText: mensaje normal de un familiar devuelve 'safe'", () => {
  const message = "Hola mamá, el domingo vamos a almorzar a Melipilla";

  const result = analyzeScamText(message);
  assertScamResultShape(result, "safe");
});

test("analyzeChecklist: pedir código o clave siempre devuelve 'danger'", () => {
  const onlyCode = analyzeChecklist({
    hasLink: false,
    asksCodeOrKey: true,
    isUrgent: false
  });
  assertChecklistResultShape(onlyCode, "danger");

  const codeAndUrgent = analyzeChecklist({
    hasLink: false,
    asksCodeOrKey: true,
    isUrgent: true
  });
  assertChecklistResultShape(codeAndUrgent, "danger");

  const allChecked = analyzeChecklist({
    hasLink: true,
    asksCodeOrKey: true,
    isUrgent: true
  });
  assertChecklistResultShape(allChecked, "danger");
});

test("analyzeChecklist: 2 o más marcas sin código devuelve 'danger'", () => {
  const linkAndUrgent = analyzeChecklist({
    hasLink: true,
    asksCodeOrKey: false,
    isUrgent: true
  });
  assertChecklistResultShape(linkAndUrgent, "danger");
});

test("analyzeChecklist: 1 marca (sin código) devuelve 'warning'", () => {
  const onlyLink = analyzeChecklist({
    hasLink: true,
    asksCodeOrKey: false,
    isUrgent: false
  });
  assertChecklistResultShape(onlyLink, "warning");

  const onlyUrgent = analyzeChecklist({
    hasLink: false,
    asksCodeOrKey: false,
    isUrgent: true
  });
  assertChecklistResultShape(onlyUrgent, "warning");
});

test("analyzeChecklist: 0 marcas devuelve 'empty'", () => {
  const none = analyzeChecklist({
    hasLink: false,
    asksCodeOrKey: false,
    isUrgent: false
  });
  assertChecklistResultShape(none, "empty");
});

test("manifest.webmanifest: es JSON válido y cumple campos mínimos de PWA", async () => {
  const manifestUrl = new URL("../manifest.webmanifest", import.meta.url);
  const raw = await readFile(manifestUrl, "utf8");
  const manifest = JSON.parse(raw);

  assert.equal(typeof manifest.name, "string");
  assert.ok(manifest.name.trim().length > 0, "name no debe estar vacío");

  assert.equal(typeof manifest.short_name, "string");
  assert.ok(manifest.short_name.trim().length > 0, "short_name no debe estar vacío");

  assert.equal(typeof manifest.start_url, "string");
  assert.ok(manifest.start_url.trim().length > 0, "start_url no debe estar vacío");

  assert.equal(manifest.display, "standalone");

  assert.ok(Array.isArray(manifest.icons), "icons debe ser un arreglo");
  assert.ok(manifest.icons.length > 0, "icons no debe estar vacío");
  for (const icon of manifest.icons) {
    assert.equal(typeof icon.src, "string");
    assert.ok(icon.src.trim().length > 0, "cada icono debe tener src");
  }
});

test("analyzeScamText: dominio falso imitando institución chilena (SII) devuelve 'danger'", () => {
  const message = "Revise su devolución en https://sii-devolucion-bono.cl/entrar";

  const result = analyzeScamText(message);
  assertScamResultShape(result, "danger");
  assert.ok(result.reasons.length > 0);
  assert.ok(result.score > 0);
});

test("analyzeScamText: dominio oficial .gob.cl sin urgencia ni solicitud de claves devuelve 'safe'", () => {
  const message = "Puede revisar información en https://www.chileatiende.gob.cl/fichas";

  const result = analyzeScamText(message);
  assertScamResultShape(result, "safe");
});

test("analyzeScamText: dominio falso imitando banco chileno devuelve 'danger'", () => {
  const message = "Ingrese a https://bancoestado-personas.com/clave";

  const result = analyzeScamText(message);
  assertScamResultShape(result, "danger");
  assert.ok(result.reasons.length > 0);
  assert.ok(result.score > 0);
});
