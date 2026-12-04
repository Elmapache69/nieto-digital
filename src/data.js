/**
 * Datos estáticos de alertas frecuentes en Chile y guías paso a paso de Nieto Digital.
 * Compatible con navegador (ES Modules) y Node.js.
 */

export const ALERTS = [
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
      "Dice que tiene una encomienda detenida en Correos, Chilexpress o Starken y pide pagar un monto pequeño con tarjeta en un enlace. Es falso y buscan robarle los datos de su tarjeta."
  },
  {
    id: "falso-bono-premio",
    badge: "BONO O PREMIO FALSO",
    title: "Falso bono del Estado o premio que no jugó",
    summary:
      "Prometen un bono por cobrar o un premio urgente si entra a un enlace. Los bonos reales se revisan solo en chileatiende.gob.cl y nunca piden clave ni datos de tarjeta."
  }
];

export const GUIDES = [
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
    title: "2. WhatsApp y verificación en dos pasos",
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
      "Su Clave Única es personal: nunca se la dicte a nadie por teléfono ni la mande por WhatsApp.",
      "Entre solo desde páginas oficiales que terminan en punto gob punto cl, como chileatiende.gob.cl.",
      "Si no recuerda su clave, puede recuperarla en chileatiende.gob.cl o pidiendo ayuda presencial en su oficina más cercana."
    ]
  },
  {
    id: "banca-segura",
    title: "4. Banca segura sin riesgos",
    steps: [
      "Use siempre la aplicación oficial de su banco, nunca enlaces que llegan por mensaje.",
      "Para mirar su saldo o recibir un pago no necesita entregar claves ni códigos a terceros.",
      "Si pierde su tarjeta o sospecha un engaño, llame de inmediato al número de emergencia que aparece atrás de su tarjeta."
    ]
  },
  {
    id: "fotos-espacio",
    title: "5. Fotos y liberar espacio en el celular",
    steps: [
      "Abra WhatsApp, toque los tres puntitos, entre a Ajustes y luego a Almacenamiento y datos.",
      "En Descarga automática, desactive fotos y videos con datos móviles para que no se llene el teléfono con cadenas.",
      "Entre a la galería o a Google Fotos y borre videos repetidos o capturas viejas que ya no necesite."
    ]
  },
  {
    id: "radio-entretencion",
    title: "6. Radio y entretención en su celular",
    steps: [
      "Si su celular tiene radio FM, conecte los audífonos con cable (funcionan como antena) y abra la aplicación Radio.",
      "También puede escuchar radios chilenas o música en YouTube escribiendo el nombre de su emisora o artista favorito.",
      "Si usa YouTube o radio por internet, conéctese al Wi-Fi de su casa para no gastar su plan de datos."
    ]
  }
];
