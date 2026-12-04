# Arquitectura del Frontend — Tokyo Street 3.ª Edición

## 1. Stack Tecnológico y Criterios de Producción

- **Core**: React 19 + Vite 6 (JavaScript ESM `.jsx` / `.js`, alias `@` → `./src`).
- **Estilos y 3D**: Tailwind CSS 3.4 + primitivas CSS 3D aceleradas por GPU (`perspective: 1100px`, `preserve-3d`, `translateZ`) con tokens de identidad Neón Nocturno (`#0C0030`, `#18003C`, `#F00078`, `#CC0060`, `#84F0FC`).
- **Iconografía 100% Vectorial**: Uso exclusivo de íconos vectoriales de `lucide-react` (`0 emojis` en `src/`).
- **Motion Design**: `framer-motion` + `lenis` (scroll inercial suave con bloqueo en modales) + `canvas-confetti` (carga dinámica bajo demanda) con soporte integral de `useReducedMotion()` y `<AnimatePresence>`.
- **Escena WebGL 3D Persistente**: `three` aislado en chunk diferido (`three-vendor`) dentro de `AppShell` mediante `CyberTokyoBackdrop` y `CyberTokyo3DCanvas`, interpolando entre `"hero"` y `"ambient"` sin recrear el contexto GPU al navegar.
- **Tipografías**: `Russo One` (display), `Inter` (lectura/UI), `JetBrains Mono` (códigos/premios) y subset japonés optimizado en `Noto Sans JP`, cargadas de forma no bloqueante.
- **Ruteo, Automatización SEO 100% en Build y Code Splitting**: React Router v7 con `React.lazy` por vista, precarga `requestIdleCallback`, metadatos dinámicos + Open Graph + Twitter Cards por ruta (`usePageMeta`), plugin propio `scripts/viteSeoPlugin.js` que en cada `vite build` (local y Vercel) autogenera `sitemap.xml` con extensión Google Image Sitemap (`xmlns:image`, incluyendo flyers de cronograma y sorteos), `robots.txt`, `llms.txt`, el grafo `Schema.org` (`Organization`, `WebSite`, `Festival` con 10 artistas, 13 `subEvent` horarios, `GeoCoordinates` y 3 `offers` oficiales, `FAQPage`, `HowTo`, `BreadcrumbList`) y los HTML prerrenderizados estáticos (`pasaporte.html`, `bases.html`, `privacidad.html`) servidos directo por `rewrites` en `vercel.json` sin conflicto con el fallback SPA (`/org`, `/stand`, `/s/*`); cabeceras `HSTS`, `X-Robots-Tag: noindex` exclusivamente en `/org`, `/stand` y `/s/*` y caché CDN en `vercel.json`; y `manualChunks` en Vite (`react-vendor`, `motion`, `three-vendor`, `supabase`, `qr`).
- **Scroll-Spy Preciso (`useActiveSection.js`)**: Cálculo geométrico en vivo mediante `getBoundingClientRect()` (en lugar de `IntersectionObserver` con thresholds fijos) para garantizar la detección exacta de secciones altas como `#concursos` y `#stands` en `TopNavbar`.
- **Integración 100% Supabase Real (0% Mocks)**:
  - `@supabase/supabase-js` y `supabaseClient.js` aislados por code splitting.
  - `src/services/passportService.js`, `src/services/staffService.js` y `src/services/analyticsService.js` operan directamente contra PostgreSQL (RPCs `SECURITY DEFINER`), Supabase Auth (anónimo + staff) y la Edge Function `admin-create-stand-users` en São Paulo (`sa-east-1`), sin datos mockeados ni botones de prueba.
- **Calidad y Testing Automatizado**: Vitest + React Testing Library + `jsdom` + ESLint (`--max-warnings 0`), cubriendo validadores, servicios, componentes UI (`/org`, `/stand`, `/pasaporte`, `ValidatedField`, `TopNavbar`), auditoría SEO, integridad de activos, limpieza (0 mocks / 0 emojis / 0 secretos) y presupuesto de rendimiento del build.

---

## 2. Árbol de Directorios (`src/`)

```text
src/
├── __tests__/          # Suite completa de tests (validadores, analytics, CSV, servicios, UI, SEO y auditoría)
├── components/
│   ├── layout/         # AppShell (shell persistente + trackSiteVisit), TopNavbar, SiteFooter, SmoothScrollProvider
│   ├── three/          # CyberTokyoBackdrop + CyberTokyo3DCanvas (escena WebGL 3D persistente)
│   └── ui/             # NeonButton, Tilt3DCard, HexBadge, SectionHeading, ValidatedField,
│                       # BottomSheetModal, Accordion, HankoStamp, PortalStatusCard, CyberCursor,
│                       # PreloaderGate, NeonScrollProgress, RevealMotion, ScrollStage3D,
│                       # FloatingControls, StampConfirmationBurst
├── content/
│   └── event.config.js # Única fuente de textos, 10 invitados/jurados, 5 concursos, premios, contactos y FAQ
├── context/
│   └── ToastContext.jsx # Avisos flotantes con AnimatePresence (+ ToastContextValue.js)
├── features/
│   ├── landing/        # HeroSection, Hero3DStage (lazy desktop), NeonMarquee, AttractionsSection,
│   │                   # LineupSection, TicketsSection, ContestsSection, ContestInscriptionModal,
│   │                   # StandsSection + StandWizardSteps + StandLive3DPass,
│   │                   # PassportTeaserSection, ScheduleLocationSection, GallerySection, FaqFooterSection
│   │                   # + components/: TicketGiveawaysSection, ScheduleTimelinePanel, VenueTransitPanel
│   ├── legal/          # LegalPage (/privacidad y /bases — lazy)
│   ├── passport/       # PassportEntryPage (/pasaporte), RedeemTokenPage (/s/:token) y
│   │                   # components/: PassportLiveBookTab, PassportSimulatorAndGuideTabs,
│   │                   # RegisterPassportModal, NumericCodeModal, WinnerTicketModal
│   ├── stand/          # StandPanelPage (/stand) y components/StandCounterViews
│   │                   # (StandLoginView, StandQrStage con sondeo en vivo, cierre por cupo y WakeLock)
│   ├── org/            # OrgPanelPage (/org) y components/:
│   │                   # OrgLoginView, OrgMesaTab, OrgControlTab, OrgTrafficPanel,
│   │                   # OrgStandsTab, OrgStandToolsPanels, OrgStandRow, OrgWinnersTab
│   └── misc/           # NotFoundPage (404 3D interactivo sin Navbar ni Footer — lazy)
├── hooks/              # useEventClock, useActiveSection, useLockBodyScroll, usePageMeta,
│                       # usePassportSimulator, useStandInquiryWizard, useStandCounter,
│                       # useOrgDashboard (+ useOrgStandsManager, useOrgMesaAndWinners), useToast
├── lib/                # time.js, validators.js, whatsapp.js, csvExport.js, scrollToHero.js,
│                       # confettiBurst.js, supabaseClient.js, orgConstants.js, standAccessClipboard.js
├── routes/             # AppRoutes.jsx + knownRoutes.js
├── services/           # passportService.js, staffService.js y analyticsService.js (100% Supabase real)
└── styles/             # index.css (primitivas 3D, speedlines, scrollbars cyber-Tokyo)
```
