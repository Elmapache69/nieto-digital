# Nieto Digital — PWA (Versión 1 / MVP)

Aplicación web progresiva (PWA) pensada para adultos mayores: botones grandes, alto contraste, lectura en voz alta y funciona sin internet después de abrirse una vez.

## 1. Personalizar tu número de WhatsApp
Abre `app.js` y cambia la línea:
```js
whatsappNumber: "56900000000",
```
por tu número real (sin `+` ni espacios, ejemplo `56987654321`).

## 2. Probarla en tu computador
Desde esta carpeta ejecuta:
```powershell
python -m http.server 8080
```
Luego abre `http://localhost:8080` en Chrome o Edge (puedes activar la vista de celular con `F12`).

## 3. Publicarla gratis ($0)
Puedes subir esta carpeta tal cual (sin instalar nada) a:
- **Cloudflare Pages** (arrastrar la carpeta)
- **Netlify Drop** (`app.netlify.com/drop`)
- **GitHub Pages**

Al abrir el enlace HTTPS en un celular Android/iPhone, el navegador permite instalarla como app en la pantalla de inicio.
