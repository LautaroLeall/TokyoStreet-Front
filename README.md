# Tokyo Street — 3.ª Edición (Frontend Oficial)

Aplicación web SPA **Mobile-First + Escena 3D Cyber-Tokyo** desarrollada en **React 19 + Vite 6 + Tailwind CSS 3.4 + Three.js + Framer Motion + Supabase** para el festival **Tokyo Street — 3.ª edición** (domingo 13 de diciembre de 2026, de 13:00 a 21:00 hs, Club Sportivo Floresta — Av. Colón 471, San Miguel de Tucumán).

- **Sitio en Producción (Vercel):** `https://tokyo-street-3va.vercel.app`
- **Backend en Producción (Supabase · São Paulo `sa-east-1`):** `https://eppbynkygdbjqtrvnxyh.supabase.co`
- **Repositorio Frontend:** `https://github.com/LautaroLeall/TokyoStreet-Front`
- **Repositorio Backend:** `https://github.com/LautaroLeall/TokyoStreet-Back`

---

## Módulos de la Plataforma

1. **Landing Page Oficial (`/`) + Subrutas Legales (`/privacidad`, `/bases`)**:
   - **Portada `100dvh` + Escena WebGL 3D persistente:** cuenta regresiva sincronizada (`before` / `live` / `ended`), escenario 3D doble cara en escritorio y coreografía de profundidad al hacer scroll.
   - **7 atractivos principales** con tótem holográfico 3D interactivo.
   - **10 invitados especiales y jurados oficiales:** selector 3D interactivo (`ARK`, `Kidd.Moi`, `Quantum` — Ivy, Sabb y Lucy —, `Jony Cosplay`, `Robin`, `Micky-San`, `Pola` y **Martín Cancino**) con filtros por disciplina y visor de flyer completo.
   - **Entradas y Sorteos Oficiales:** **CREDIMAS** como único canal activo de anticipadas al valor de preventa (`$6.500` en efectivo o 3 cuotas sin interés en 4 sucursales), **entrada en puerta `$8.000`**, ingresos gratuitos para niños hasta 10 años y personas con **CUD vigente** (acompañante paga), más bloque de **3 sorteos oficiales en Instagram** (`@moogalactico`, `@beruluv` y `@tarjetacredimas`, 12 entradas en juego) con vigencia automática por fecha y visor HD.
   - **5 Competencias oficiales (`$800.000+` en premios):** Cosplay General, Pasarela Cosplay, K-Pop, Dibujo (temática libre · jurado Martín Cancino) y Canto (cupos agotados), con preinscripción validada en tiempo real y envío directo a `wa.me`.
   - **Convocatoria de Stands:** configurador guiado en 3 pasos con validaciones estrictas, credencial 3D en vivo y envío directo a `wa.me`.
   - **Cronograma Oficial (13:00–21:00 hs · 13 bloques con filtros, modo en vivo y flyer HD), Ubicación y Transporte (Líneas 3, 10, 18 + Corredor Mate de Luna), Galería 2.ª edición, FAQ y 404 3D autónomo.**
   - **Fuente única de contenido:** [`src/content/event.config.js`](./src/content/event.config.js).

2. **Ecosistema Interactivo en Vivo — 100% Supabase Real (0% Datos Mockeados)**:
   - **`/pasaporte` y `/s/:token`:** libreta digital oficial de 15 sellos _Hanko_, activación con DNI + WhatsApp validados, recuperación de sesión, detector de navegador embebido (IG/WA/FB/TikTok), PIN temporal de 6 dígitos (60 s) y Ticket Ganador con reloj anti-captura.
   - **`/stand`:** panel minimalista en 1 sola línea para feriantes con QR dinámico de 75 s, sondeo en tiempo real, `WakeLock`, canje por PIN de 6 dígitos, actividad en vivo y aviso automático si la organización pausa/cierra el juego o completa el cupo.
   - **`/org`:** panel minimalista de control directivo con 4 secciones (`Mesa`, `Control`, `Stands` hasta 500 puestos + CSV + accesos automáticos, `Ganadores` + exportación CSV), cierre automático al validar el último ganador del cupo y **contador real de ingresos a la web en tiempo real** por canal (Instagram, WhatsApp, Compartido, Directo) y por sección.

---

## Variables de Entorno (`.env` / Vercel)

Configurar únicamente variables públicas (nunca incluir `SUPABASE_SECRET_KEY` en el Frontend ni en Vercel):

```env
VITE_SUPABASE_URL=https://eppbynkygdbjqtrvnxyh.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_Rg0a3A0bVKxEVtlkRvxuEg_9bsYnenJ
VITE_APP_URL=https://tokyo-street-3va.vercel.app
```

---

## Instalación, Tests y Scripts

```bash
cd Frontend
npm install
npm run dev        # Servidor local en http://localhost:5173
npm test           # Suite completa de tests (Vitest + Testing Library + SEO + Seguridad + Performance)
npm run lint       # Verificación estricta ESLint (--max-warnings 0)
npm run build      # Compilación + SEO automático (sitemap con imágenes, robots, llms.txt y prerender por ruta)
npm run check:prod # Auditoría integral automática: lint + build + suite completa de tests
```

Consultá [`Doc/README.md`](./Doc/README.md) para ver la arquitectura técnica, el detalle de testing y la bitácora completa de entregas.
