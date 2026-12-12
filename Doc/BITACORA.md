# Bitácora de Desarrollo — Frontend Tokyo Street

Registro cronológico de entregas, decisiones de interfaz, optimizaciones y pruebas.

---

## [2026-11-07] — Fase 1 (Épicas E0 + E1 + E2): Base Técnica, Branding y Entrega 1 (Landing Oficial)

### Avances realizados

- **Repositorio y Blindaje (`E0-1`, `E0-2`, `E0-3`)**:
  - Configuración en rama de trabajo `LautyGod` (`TokyoStreet-Front`).
  - `.gitignore` estricto (bloquea `.env*`, `node_modules/`, `dist/`, `desktop.ini`), `.env.example` documentado y `eslint.config.js` con `--max-warnings 0`.
  - Configuración de `vercel.json` con rewrites SPA, caché inmutable en `/assets/*`, caché `stale-while-revalidate` en `/brand/*` y `/gallery/*`, y `Permissions-Policy: camera=(self)` lista para el lector QR del Pasaporte.
- **Pipeline de Imágenes y Marca (`E1-3`, `E1-4`)**:
  - Conversión de los `.png` originales de `img/` (505 KB – 1,32 MB) a WebP optimizados:
    - `logo-tokyo-street-3ra.webp`: **51,3 KB** (-94%).
    - `logo-header.webp` (sin cinta inferior para barra de 56 px): **16,0 KB**.
    - `hero-set.webp` (recortado sin marca de agua de 2.ª edición y reemplazando el emblema de cedro de la sede anterior por una luna limpia con reflejo neón): **89,2 KB**.
    - `fotos-01.webp` a `fotos-06.webp` (800×1200 px 2:3): entre **71,7 KB y 112,2 KB** (todas ≤ 120 KB).
  - Generación de `favicon.svg` (monograma `"TS"`), íconos PNG (`32`, `180`, `512`) y tarjeta `og-tokyo-street.jpg` (`1200×630` px) para previsualización en Instagram y WhatsApp.
- **Sistema de Diseño Neón Nocturno (`E1-1`, `E1-2`)**:
  - Tokens en `tailwind.config.js` (`navy-950/900/800`, `pink-400/500/600`, `cyan-300/400`, `lilac-300`, `ok`, `warn`, `bad`), fuentes Google no bloqueantes (`Russo One`, `Inter`, `JetBrains Mono` y subset de 2 caracteres `東京`) y respeto total de `prefers-reduced-motion`.
  - Componentes atómicos accesibles: `NeonButton` (`#CC0060` con contraste AA 5.6:1 y soporte polimórfico `as`), `SurfaceCard`, `HexBadge`, `SectionHeading`, `FormField` (`16px` anti-zoom iOS), `BottomSheetModal`, `Accordion` y `HankoStamp`.
- **Fuente Única de Contenido (`E0-4` — `src/content/event.config.js`)**:
  - Centralización completa de textos, precios, jurados, requisitos, rubros de stands, FAQ, interruptores (`showGallery`, `purchaseUrl`, `hours`, `busLines`) y borradores legales.
- **Landing Page Oficial (`E2-1` a `E2-11`)**:
  - Portada con cuenta regresiva sincronizada con reloj del servidor y 3 estados automáticos (`before`, `live`, `ended`).
  - Secciones completas de Atractivos, Entradas (`$6.500`), Concursos con formularios en _Bottom Sheet_ y armado `wa.me` (más previsualización copiable mientras la organización confirma números en `event.config.js`), Solicitud de Stands con chips de los 9 rubros, Teaser del Pasaporte de 15 sellos, Ubicación/Cronograma, Galería 2.ª edición, FAQ, vistas legales (`/privacidad`, `/bases`) y página `404`.
  - Ruteo con `React.lazy` para `/pasaporte`, `/s/:token`, `/stand` y `/org`.

### Pendientes de la organización para completar configuración en `event.config.js`

- `A2`: **RESUELTO** (Canal oficial de venta de entradas online por WhatsApp con Sahra Luna `(381) 333-2116`).
- `A3`: Horarios de atención de Akarumi Yume Manga Café (`tickets.physical.hours`).
- `A4`: **RESUELTO** (Líneas 3, 10, 18 en la puerta, corredor 4, 118, 130 por Mate de Luna, medios de pago SUBE/Contactless/NFC, boleto $1.700 y app Cuándo SUBO).
- `A5`: **RESUELTO** (WhatsApp oficiales de jurados y reservas de stands vinculados).
- `C1`: Aprobación final del texto de Privacidad y Bases y Condiciones.

---

## [2026-11-07] — Evolución Visual 3D, Motion Design Anime y Blindaje Responsive Una-Línea

### Avances realizados

- **Hero 100% Pantalla Completa (`100dvh`) + Escenario 3D Interactivo**:
  - Ajuste exacto de `HeroSection` (`min-h-[calc(100dvh-3.5rem)]`) combinado con `TopNavbar` (`3.5rem`) y cinta electrónica continua `NeonMarquee` al pie.
  - Creación de `Hero3DStage` con perspectiva CSS 3D multicapa (`translateZ`), inclinación reactiva al cursor, anillos orbitales neón, carteles verticales estilo Shibuya (`東京` / `ストリート`) y métricas flotantes.
  - Cuenta regresiva viva con transición vertical de dígitos (`AnimatePresence mode="popLayout"`).
- **Sistema de Transiciones de Entrada y Salida (`framer-motion`)**:
  - `PreloaderGate`: portal holográfico 3D de apertura una vez por sesión (~0,88 s) con salida suave.
  - `NeonScrollProgress`: barra láser superior con física de resorte (`useScroll` + `useSpring`).
  - `TopNavbar`: scroll-spy (`useActiveSection`) con subrayado láser deslizante (`layoutId`).
  - `BottomSheetModal`, `Accordion`, `ToastContext`, pestañas de `ScheduleLocationSection`, visor cero-scroll de `GallerySection` y rutas de `AppRoutes` con animaciones completas tanto de **entrada** como de **salida** (`AnimatePresence`).
- **Interacciones Temáticas del Evento y Confirmaciones**:
  - `Tilt3DCard`: tarjetas 3D con spotlight holográfico y esquineros cyber-anime en Atractivos (Bento simétrico con marcas de agua kanji `音 舞 装 市 光 味 声`), Pases perforados de Entradas, Concursos, Sede e Instagram.
  - `PassportTeaserSection`: simulador 3D interactivo de 15 sellos _Hanko_ en vivo directamente en la Landing, con estampado animado, barra de progreso dinámica y banner demostrativo al llegar a `15/15`.
  - `StampConfirmationBurst` + `AnimatedCopyButton`: confirmación con impacto de sello japonés (`完了 · LISTO`), onda expansiva y estado animado de copiado en formularios de Concursos y Stands.
- **Regla Estricta de Tipografía en Una Sola Línea y Responsive**:
  - Aplicación sistemática de `whitespace-nowrap`, `min-w-0`, `truncate` y escalas fluidas `clamp()` en botones, insignias, chips, navegación, precios, premios y encabezados breves para evitar quiebres indeseados desde `320px` hasta `1440px+`.
  - Limpieza de avisos preliminares en `/privacidad` y `/bases`, píldora superior redundante del Hero y visor de galería 100% libre de scroll.
- **Escena WebGL 3D Real (`three`), Scroll Inercial (`lenis`), Partículas (`canvas-confetti`) y Paridad Total en Subrutas**:
  - Creación de `CyberTokyo3DCanvas` y `CyberTokyoBackdrop` (lazy-loaded) con piso 3D de perspectiva en movimiento, anillos giroscópicos y cristal octaedro wireframe en cian/rosa más partículas ascendentes con paralaje al cursor.
  - Evolución de `Hero3DStage` con giro 3D real de 180° (`backface-visibility: hidden`) que revela al dorso el Pase Oficial 3.ª Edición con QR, más atracción magnética (`MagneticWrapper`) en CTAs principales y botón flotante `FloatingBackToTop`.
  - Rediseño integral 3D e interactivo de `/pasaporte` (`PassportEntryPage` con cuenta regresiva en vivo, simulador 3D completo de 15 sellos _Hanko_, explosión neón con `canvas-confetti`, Ticket Ganador demostrativo con `QRCodeSVG` y pestaña animada de guía + código de respaldo de 6 dígitos), `/privacidad` y `/bases` (`LegalPage` con conmutador deslizante `layoutId`, cabecera orbital 3D y cláusulas en `Tilt3DCard`), además de `/s/:token`, `/stand`, `/org`, `404` y pie compartido `SiteFooter`.
- **Reemplazo 100% del Formulario de Stands por Configurador Guiado en 3 Pasos + Credencial 3D en Vivo**:
  - Nuevos módulos `ValidatedField`, `StandWizardSteps`, `StandLive3DPass` y `StandsSection` con persistencia de borrador en `sessionStorage`, navegación animada en 3 pasos (`01 Identidad`, `02 Espacio`, `03 Propuesta`) y feedback de sacudida ante errores.
  - Validaciones exhaustivas en tiempo real en `validators.js`: nombre comercial libre de spam/URLs, nombre y apellido completos reales (solo letras), sanitizador y normalizador telefónico argentino con vista previa `+54 9 ...` y rechazo de secuencias falsas, extractor automático de `@usuario` desde enlaces de Instagram, rubro secundario opcional, opciones operativas técnicas (`220V`, `Perchero`, `Gastronómico`) y sugerencias inteligentes de productos por rubro con medidor de calidad descriptiva (sin solicitar ciudad/procedencia y con participación en el Circuito Pasaporte QR incluida de carácter obligatorio).
  - Credencial Holográfica 3D lateral (`StandLive3DPass`) que refleja los datos en vivo, insignia fija de `Circuito Pasaporte QR incluido`, barra de completitud (`0%`–`100%`) y vista previa desplegable del mensaje estructurado de WhatsApp.
- **Rediseño Editorial Anti-IA (Eliminación de Exceso de Cards) + Coreografía 3D de Empuje al Scroll + Cursor Cyber-Anime**:
  - **Des-cardificación editorial**: reemplazo masivo de grillas repetitivas de tarjetas por composiciones abiertas de líneas arquitectónicas de neón, numeración `01..08` en contorno (`SectionHeading`, `text-stroke-cyan`, `text-stroke-pink`), directorio interactivo con Tótem Holográfico 3D flotante en `AttractionsSection`, único boleto perforado + columnas abiertas en `TicketsSection`, franjas estilo Lineup de Festival en `ContestsSection`, formulario abierto + credencial colgante limpia sin sub-cajas en `StandsSection` / `StandLive3DPass`, eje láser vertical en `PassportTeaserSection`, sede abierta + visor HUD en `ScheduleLocationSection`, acordeón sin cajas en `Accordion` / `FaqFooterSection` y cláusulas editoriales abiertas en `/privacidad`, `/bases` y `/pasaporte`.
  - **Coreografía 3D continua al hacer scroll (`ScrollStage3D.jsx`, `RevealMotion.jsx`, `CyberTokyo3DCanvas.jsx`)**: `ScrollPushSection` y `HeroScrollPushWrapper` hacen que cada sección emerja desde profundidad 3D empujando a la anterior y vuelva a replegarse/desaparecer en 3D al salir por arriba; `RevealBlock` y `StaggerGrid` animan bidireccionalmente entrada y salida; `ScrollKineticRibbon` desplaza tipografía japonesa/urbana en scrubbing horizontal; y el motor WebGL `CyberTokyo3DCanvas` acelera la calle 3D, banca la cámara y gira los anillos en función de la velocidad del scroll.
  - **Cursor interactivo propio (`CyberCursor.jsx`)**: estela luminosa neón cian/rosa sobre `<canvas>` + chispas radiales al hacer clic, anillo HUD con física de resorte que se estira según el ángulo y velocidad de movimiento, mira de bloqueo en elementos interactivos, haz vertical en campos de texto y etiquetas contextuales (`GIRAR 3D`, `INSCRIBIR`, `SELLAR 印`, `AMPLIAR`, `COMPRAR`), desactivándose automáticamente en dispositivos táctiles y `prefers-reduced-motion`.
- **Refinamiento Minimalista y Responsive de `TopNavbar` y `SiteFooter` (`scrollToHero.js`)**:
  - **Logo clickeable hacia el Hero (`#inicio`)**: salto inercial suave con Lenis (`scrollToHeroSmooth` y `scrollToSectionSmooth`) tanto estando dentro de `/` como volviendo vía SPA desde `/pasaporte`, `/privacidad` o `/bases`, con realce lumínico al apoyar el puntero.
  - **Navbar despejada (`TopNavbar.jsx`)**: eliminación de enlaces duplicados en escritorio (5 anclas limpias + 1 link ligero `Pasaporte` + 1 CTA `Entradas`), cristal adaptativo según scroll y menú móvil minimalista con ícono de 2 trazos láser animados a `X` sin modales recargados.
  - **Footer rediseñado 100% (`SiteFooter.jsx` y limpieza en `FaqFooterSection.jsx`)**: eliminación del doble cierre redundante, estructura aireada con logo interactivo, fecha/sede en 2 líneas concisas, 2 columnas cortas (`Festival` e `Información`) legibles sin saturación en móvil y franja inferior discreta sin solaparse con el botón flotante de subida.
- **Integración Oficial de Invitados Especiales, Jurados (`.webp`), Números Directos de WhatsApp (`A5`) y Concursos Actualizados**:
  - **Activos oficiales en `public/lineup/`**: incorporación de los 9 retratos `.webp` oficiales (`ARK`, `Kidd.Moi`, `Ivy`, `Sabb`, `Lucy` de `Quantum`, `Jony Cosplay`, `Robin`, `Micky-San` y `Pola`).
  - **Nueva sección `03 // Invitados especiales y jurados` (`LineupSection.jsx`)**: escenario 3D interactivo tipo _Character Select_ sin grilla repetitiva de cards, con filtros editoriales (`Todos`, `Invitados`, `K-Pop`, `Cosplay`, `Canto`), retrato 3D reactivo al cursor con encuadre superior limpio sobre el lienzo oscuro, selector táctil circular de los 9 protagonistas y visor cero-scroll para el flyer completo `4:5`.
  - **Canales directos de WhatsApp (`A5` resuelto en `event.config.js`)**: activación de enlaces `wa.me` reales para reservas de Stands (`(381) 333-2116` -> `5493813332116`), Concurso Cosplay y Pasarela Cosplay (`381 344-8263` -> `5493813448263` + `@Jony_cosplay`), y Concurso de Canto con selector visual de jurados con avatar (`Micky-San` `381 339-9822` y `Pola` `381 595-9919`) en `ContestInscriptionModal.jsx`.
  - **Actualización de bases y competencias (`ContestsSection.jsx`)**: edad mínima de Canto ajustada a **13 años en adelante** (`minAge: 13`, amateur + entrada al evento), incorporación del **2.º lugar (`Diploma`)** en Pasarela Cosplay, suma del **Concurso de K-Pop** evaluado por `Ivy`, `Sabb` y `Lucy` (`Quantum`) con avatares circulares en cada tira de competencia, y renumeración secuencial `01` a `09` en toda la Landing.
- **Blindaje de Scroll Externo en Modales/Navbar, Protección de Formularios y Scrollbars Cyber-Tokyo**:
  - **`useLockBodyScroll.js` + `SmoothScrollProvider.jsx`**: bloqueo integral con conteo de referencias sobre `html`, `body`, compensación de ancho de scrollbar, pausa/reanudación oficial de `Lenis` (`stop()` / `start()`) y guardas de rueda, touch y teclado que impiden cualquier desplazamiento externo detrás de modales, menú móvil o preloader.
  - **Cierre inteligente en `BottomSheetModal.jsx` y `ContestInscriptionModal.jsx`**: los visores informativos/fotográficos (`GallerySection`, `LineupSection`) cierran al tocar afuera o presionar `Escape`, mientras que los modales de preinscripción (`closeOnBackdrop={false}`, `closeOnEscape={false}`) **solo cierran desde el botón `X`** (destacando sutilmente la `X` si el usuario toca afuera por accidente) para evitar perder datos ya cargados.
  - **Scroll interno limpio y barra general personalizada (`index.css`)**: scroll nativo fluido (`data-lenis-prevent`, `overscroll-contain`, `.no-scrollbar`) sin barra visible dentro de modales largos, y barra de scroll general de `7px` con pista nocturna `#080020` y cápsula degradada neón rosa-violeta-cian.
- **Auditoría Integral, Fluidez Instantánea entre Rutas (`AppShell`), Limpieza de Código Muerto, Rendimiento y SEO**:
  - **Transición de rutas sin trabas ni recreación de GPU (`AppShell.jsx`, `AppRoutes.jsx`, `CyberTokyo3DCanvas.jsx`)**: extracción de `TopNavbar`, `CyberTokyoBackdrop` (WebGL persistente con interpolación suave de `variant` `"hero"` <-> `"ambient"` vía `variantRef`), grilla/speedlines y `SiteFooter` a un shell persistente único; eliminación de `transform` (`y`/`scale`) en el contenedor de rutas (que expandía los `position: fixed` a la altura completa del documento ~`6.500 px` y disparaba `ResizeObserver` sobre el framebuffer WebGL); agrupación de `/privacidad` y `/bases` bajo `/legal`; y precarga en segundo plano (`requestIdleCallback`) de `PassportEntryPage` y `LegalPage`.
  - **Eliminación de código, CSS y dependencias sin uso**: borrado de `FormField.jsx`, `formFieldStyles.js` y `SurfaceCard.jsx`; desinstalación de `@types/react` y `@types/react-dom`; y limpieza de selectores huérfanos en `index.css` (`.single-line`, `.neon-divider`, `.translate-z-12`, `.hex-ribbon`), preservando `@supabase/supabase-js`, `supabaseClient.js` y `validateDni` listos para la **Entrega 2** (`Backend/` + Pasaporte en vivo, `0 KB` de impacto hoy).
  - **Desduplicación escalable**: centralización de `formatCountdownUnits` en `time.js`, hook compartido `usePassportSimulator.js` para el simulador de 15 sellos (`PassportTeaserSection` + `PassportEntryPage`), y componente `PortalStatusCard.jsx` compartido entre `/s/:token`, `/stand` y `/org`.
  - **Optimización de carga móvil, LCP y caché CDN**: importación dinámica bajo demanda de `canvas-confetti` (`confettiBurst.js`), carga diferida solo en escritorio (`>= 1024px`) para `Hero3DStage` (ahorrando también `qrcode.react` en el arranque móvil de `/`), dimensiones explícitas `width`/`height` en retratos `.webp`, prioridad de red limpia para el logo principal y extensión de cabeceras `Cache-Control` en `vercel.json` para `/lineup/*`.
  - **SEO por ruta y datos estructurados (`usePageMeta.js`, `index.html`)**: actualización dinámica de `<title>`, `meta description`, `<link rel="canonical">` y directiva `noindex, nofollow` en rutas operativas (`/s/:token`, `/stand`, `/org`, `404`), más enriquecimiento de `Schema.org` (`Event`) con monto actualizado de premios (`$650.000+`) y artistas invitados (`ARK`, `Kidd.Moi`, `Quantum`).
  - **Pantalla `404` Autónoma e Inmersiva en 3D (`NotFoundPage.jsx`, `AppShell.jsx`, `knownRoutes.js`)**: ocultación total de `TopNavbar` y `SiteFooter` en rutas inexistentes conservando el fondo WebGL 3D activo (`variant="hero"`), más monumento holográfico `404` multicapa en CSS 3D real (`translateZ(-55px)` a `+64px`) reactivo al cursor con anillos giroscópicos, carteles verticales estilo Shibuya (`迷子` / `東京`), escáner láser, interferencia cromática anime, giro interactivo de `360°` con onda expansiva al hacer clic y acciones magnéticas de retorno.
- **Actualización de Cartelera de Concursos (`event.config.js`, `ContestsSection.jsx`, `ContestInscriptionModal.jsx`)**:
  - **Concurso de Canto cerrado por cupos completos**: etiqueta de aviso `Cupos agotados`, botón deshabilitado que impide inscripciones adicionales y resguardo interno en modal informativo.
  - **Concurso de K-Pop confirmado con premios y canal oficial**: incorporación de las categorías Grupal (1.º \$100.000 + Diploma / 2.º \$50.000 + Diploma) y Solista (1.º \$50.000 + Diploma / 2.º Diploma), evaluado por Quantum con enlace directo de inscripción vía DM de Instagram a `@tokyostreet.tuc`.
  - **Anuncio del nuevo Concurso de Dibujo**: 5.ª competencia incorporada con ícono temático `Palette`, estado `Próximamente · Abre la semana que viene` y enlace a novedades en Instagram.
  - **Pozo total de premios en efectivo actualizado a \$650.000+**: reflejado en métricas del Hero y Open Graph.
- **Guía de Transporte Urbano Oficial y Medios de Pago (`E2-9`, `A4 Resuelto`)**:
  - **Líneas directas en la puerta (`event.config.js`, `ScheduleLocationSection.jsx`)**: incorporación de **Línea 3** (blanco con rojo y azul, parada Av. Colón y Lamadrid), **Línea 10** (blanco con verde y negro, parada misma cuadra o Lamadrid al 2200) y **Línea 18** (blanco con vivos naranja, parada a 1-2 cuadras sobre Gral. Paz).
  - **Corredor Av. Mate de Luna a 4 cuadras (400 m al sur)**: guía de combinación para asistentes desde Yerba Buena, El Manantial o microcentro con **Líneas 4, 118 y 130** bajando en Av. Mate de Luna y Av. Colón.
  - **Medios de pago y tarifa plana en San Miguel de Tucumán**: especificación del boleto urbano plano a **\$1.700**, compatibilidad con **Tarjeta SUBE física**, **Débito / Crédito Contactless (Visa/Mastercard)** y **NFC (celular/reloj)**, con advertencia explícita sobre el fin del uso de la Tarjeta Ciudadana (y habilitación de QR Red Bus Tucumán y tarjetas Metropolitana/Independencia en interurbanas 118/130).
  - **App oficial en tiempo real**: recomendación de la app oficial **Cuándo SUBO** (Android / iOS) para ver la frecuencia en directo de las líneas 3, 10 y 18.
  - **Nueva pregunta en FAQ (`faq.items`)**: respuesta detallada sobre cómo llegar en colectivo y cómo abonar el boleto.
- **Canal Oficial de Venta Online y Formulario de Inscripción para K-Pop (`E2-3`, `E2-4`, `A2 Resuelto`)**:
  - **Venta de entradas online oficial (`tickets.online`, `TicketsSection.jsx`)**: canal habilitado por WhatsApp directo con **Sahra Luna** (`+54 9 381 333-2116` / `5493813332116`) con mensaje pre-armado oficial para reserva de 2.ª preventa (\$6.500) y chip de contacto en sección.
  - **Concurso de K-Pop integrado al formulario interactivo (`contests.items`, `ContestInscriptionModal.jsx`)**: abandono de canal externo de Instagram; K-Pop ahora abre el modal oficial de inscripción web, valida solista/grupo y tema, y redirecciona automáticamente a WhatsApp con el mensaje estructurado hacia Sahra Luna para confirmación.
  - **Actualización de FAQ (`faq.items`)**: respuesta de compra de entradas actualizada con el canal directo de WhatsApp de Sahra Luna.

---

## [2026-11-09] — Fase 2: Pasaporte Digital, Circuitos QR, Panel de Stand y Panel de Organización

- **Servicios de Integración con Supabase (`passportService.js`, `staffService.js`)**:
  - `ensureAnonymousSession`: gestión de sesión anónima transparente con persistencia en `localStorage`.
  - RPCs de asistente (`getMyPassport`, `registerParticipant`, `recoverSession`, `generateNumericCode`, `redeemQrToken`, `getPublicStatus`).
  - RPCs de feriante (`standGetSummary`, `standGenerateQr`, `standCreditByCode`).
  - RPCs directivas (`orgGetDashboard`, `orgListStands`, `orgSetStandStatus`, `orgListTokens`, `orgRevokeToken`, `orgListWinners`, `orgVerifyTicket`, `orgMarkDelivered`, `orgUpdateSettings`).
- **Pasaporte del Asistente (`PassportEntryPage.jsx`, `/pasaporte`)**:
  - Conexión con Supabase y modo híbrido: si está registrado muestra la libreta oficial en vivo (15 sellos reales, datos de puestos, timestamps de Tucumán y barra de progreso); si no está registrado ofrece el simulador 3D y el banner de activación con DNI en 15 segundos.
  - `RegisterPassportModal.jsx`: formulario accesible con validación estricta de DNI (7–9 dígitos) y WhatsApp argentino, más pestaña para recuperar sesión desde otro celular (`recover_session`).
  - `NumericCodeModal.jsx`: generación de PIN temporal de 6 dígitos con cuenta regresiva regresiva y botón de copiado para asistentes cuya cámara no enfoque.
  - `WinnerTicketModal.jsx`: ticket digital con código verificable (`TS-XXXX-XXXX`), QR para lectura rápida en Mesa de Informes (Stand 70), DNI del titular, posición de ganador (#X de 100) y confeti reactivo.
- **Ruta de Canje de Sellos por QR Dinámico (`RedeemTokenPage.jsx`, `/s/:token`)**:
  - Auto-detección del estado del asistente: si no tiene pasaporte activado, resguarda el token en `sessionStorage` y lo guía a activar su cuenta; una vez activada, acredita el sello automáticamente.
  - Validación atómica contra la DB, mensajes amigables para token expirado, stand repetido o cooldown, y celebración con ráfaga neón de confeti si completó los 15 sellos.
- **Panel del Feriante (`StandPanelPage.jsx`, `/stand`)**:
  - Exclusión automática de `TopNavbar` y `SiteFooter` en `AppShell.jsx` para maximizar el área útil en pantallas móviles.
  - HUD superior compacto para celular con número de puesto, indicador pulsante "EN VIVO" y selector táctil de 3 secciones (QR 75s, PIN Manual, Ventas).
  - Mostrador de QR Dinámico: visor con miras HUD anime, escáner láser neón animado barriendo el código, rotación automática cada 75 segundos (`stand_generate_qr`) con barra regresiva que advierte en los últimos 10 s, y botón para modo kiosco / pantalla completa.
  - Acreditación por PIN numérico de 6 dígitos con teclado grande para el pulgar, feedback táctil con `StampConfirmationBurst` y ráfaga de confeti.
  - Métricas de puesto en tiempo real (sellos otorgados, compradores únicos e historial reciente protegiendo datos personales).
- **Panel de Organización & Mesa de Informes (`OrgPanelPage.jsx`, `/org`)**:
  - Exclusión de `TopNavbar` y `SiteFooter` en `AppShell.jsx` para operación 100% focalizada en mesa de informes.
  - Navegación móvil por solapas táctiles directas (Mesa 70, Control Killswitch, Stands, Ganadores).
  - Mesa de Canje (Stand 70): verificación rápida con prefijo `TS-`, tarjeta holográfica con DNI gigante sin ofuscar para cotejo en 2 segundos contra documento físico, botón gigante para confirmar entrega en mano con un toque y celebración con confeti.
  - Interruptor Maestro (Killswitch): apertura, pausa o cierre inmediato con 3 botones táctiles de control maestro.
  - Catálogo interactivo de 70 puestos adaptado en tarjetas touch para celular (sin tablas anchas) con buscador y botones para pausar/activar al instante.
  - Auditoría y listado de ganadores ordenado por puesto (#1 a #100).
- **Mejora Integral UI/UX 100% Responsiva y Modo Demostración Autónomo (Zero-Cost Dev)**:
  - **Motor Mock Interactivo (`passportService.js`, `staffService.js`)**: permite navegar, interactuar, probar el registro con DNI, el canje de sellos, la rotación del QR de 75 s, el PIN y la verificación en Mesa 70 sin necesidad de proyecto activo en Supabase Cloud hoy (modo puente hasta la contratación del Plan Pro previa al evento).
  - **Escalabilidad Ergonómica de `HankoStamp.jsx`**: redimensionamiento dinámico (`h-16 w-16 min-[360px]:h-18 sm:h-22`) con tipografía proporcional que garantiza cero overflow o cortes horizontales en celulares ultra compactos (iPhone SE, Galaxy A pequeño, desde 320 px).
  - **Pestañas y Formularios Táctiles Fluídos (`PassportEntryPage`, `StandPanelPage`, `OrgPanelPage`)**: barras de solapas con desplazamiento suave sin barras visibles (`no-scrollbar`), `touch-action: manipulation` para eliminar retardos de pulsación de 300 ms en navegadores móviles (iOS Safari, Samsung Internet, Android Chrome) y botones de reseteo rápido ("×") en inputs de búsqueda.
  - **Buscador y Filtro de Estado en Ganadores (`OrgPanelPage.jsx`)**: búsqueda en tiempo real por DNI, nombre o código de ticket, filtros por estado (`Todos`, `Pendientes`, `Entregados`) y botón directo para cargar cualquier ganador en Mesa 70 con 1 toque.
  - **Accesos Rápidos de Prueba en Stand (`StandPanelPage.jsx`)**: selectores de 1 clic para alternar entre Stand 1 (Manga Café), Stand 4 (K-Pop) y Stand 7 (Ramen).
  - **Ocultación de Navbar y Footer en `/s/:token` (`AppShell.jsx`)**: la pantalla de escaneo del asistente ahora es 100% limpia sin barras superiores ni inferiores.
  - **Supresión de badges redundantes**: eliminados los badges en `PortalStatusCard.jsx` y `StandPanelPage.jsx` ("Auto-renovación continua").
  - **Rediseño natural de `/org` (`OrgPanelPage.jsx`)**: reemplazo de múltiples cards aisladas por una tira unificada de métricas, listas compactas con divisores para los 70 stands y ganadores, y redacción humana y directa para el equipo organizador.
  - **Paginación y búsqueda multicriterio en Stands (`OrgPanelPage.jsx`)**: paginación reactiva de a 10, 15 o 25 puestos con navegación numérica táctil y buscador en tiempo real por nombre, número de puesto o rubro/categoría.

---

## [2026-11-12] — Incorporación Oficial de CREDIMAS como Nuevo Punto de Venta Físico Multiciudad

- **Punto de Venta Físico Multiciudad y Financiación Regional (`event.config.js`, `TicketsSection.jsx`, `Hero3DStage.jsx`)**:
  - **Partner Oficial**: Integración destacada de **CREDIMAS — Todo más fácil**.
  - **Financiación sin interés**: Habilitación de **3 cuotas sin interés con Tarjeta Credimas** en todas sus sucursales oficiales.
  - **Política Familiar**: Entrada **100% gratuita para niños de hasta 10 años** (inclusive, acompañados por un adulto responsable).
  - **Precio Oficial Confirmado**: \$6.500 ARS (2.ª Preventa oficial).
  - **Red de 4 Sucursales Presenciales en Tucumán**:
    1. _Casa Central_: San Martín 880, San Miguel de Tucumán.
    2. _Banda del Río Salí_: Av. San Martín 141.
    3. _Yerba Buena_: Av. Aconquija 2047.
    4. _Tafí Viejo_: San Martín 160.
  - **Horarios Unificados de Atención**: Lunes a Viernes de 08:30 a 13:30 hs / Sábados de 09:00 a 13:00 hs.
- **Actualización Integral de la Experiencia de Usuario (`TicketsSection.jsx`, `Hero3DStage.jsx`, `faq.items`)**:
  - **Hero 3D**: Sello directo en el talón del boleto 3D indicando venta física en Credimas (4 ciudades) y Akarumi.
  - **Sección de Entradas (`#entradas`)**: Bloque protagonista de alta jerarquía con insignia fucsia brillante de Credimas, grilla táctil de las 4 sucursales con accesos directos a Google Maps, sello de 3 cuotas sin interés y aviso de pase libre infantil.
  - **Canales Complementarios**: Coexistencia armónica con la venta online por WhatsApp (Sahra Luna) y el punto friki en Akarumi Yume Manga Café.
  - **Preguntas Frecuentes (`faq.items`)**: Respuestas actualizadas sobre compra de entradas y menores gratis con todas las opciones presenciales y virtuales.

---

## [2026-11-13] — Apertura Oficial del Concurso de Dibujo (Temática Libre · $150.000 en Premios)

- **Lanzamiento Oficial del Concurso de Dibujo (`event.config.js`, `ContestsSection.jsx`, `ContestInscriptionModal.jsx`)**:
  - **Temática**: Libre (abierto a ilustración tradicional, digital, estilos manga/anime, cómic o técnica propia).
  - **Categorías y Premios**:
    - **1.º premio**: \$100.000 + Diploma.
    - **2.º premio**: \$50.000 + Diploma.
  - **Nivel de Participación**: Abierto e inclusivo para todos los niveles ("No importa si recién empezás o si ya llevás años dibujando").
  - **Requisito**: Contar con entrada al evento.
  - **Coordinación y Canal de Inscripción**: Formulario web interactivo conectado directamente con el WhatsApp oficial de **Sahra Luna** (`(381) 333-2116` / `5493813332116`), con respaldo de consultas vía Instagram oficial `@tokyostreet.tuc`.
- **Actualización de Métricas y Pozo del Festival (`event.config.js`, `index.html`)**:
  - Pozo total de premios en efectivo del festival actualizado de **\$650.000+** a **\$800.000+** (Hero Stats, cinta electrónica Neón Marquee y Open Graph).
  - Pestaña del concurso en la Landing con estado abierto (`status: "open"`), botón directo `Inscribirme`, modal interactivo con ícono dinámico `Palette` y mensaje adaptado para firmas/técnicas artísticas.

---

## [2026-11-14] — Unificación de Marca Personal y Dominio Oficial (lautarolealdev.com)

- **Créditos de Desarrollo y Dominio Propio Unificado (`event.config.js`, `SiteFooter.jsx`)**:
  - Unificación de los servicios profesionales y portafolio de Lautaro Leal bajo el nuevo dominio oficial propio **`https://lautarolealdev.com`**.
  - Footer oficial actualizado con link dual minimalista en una sola línea: **`Lautaro Leal · lautarolealdev.com`** con transiciones neón cian/rosa, accesibilidad y etiquetas dinámicas de cursor (`DEV` y `WEB`).

---

## [2026-11-14] — Cierre Integral Fases 1, 2 y 3: Normalización Backend/Frontend, UX de Pasaporte/Stand y Herramientas Administrativas en `/org`

- **Fase 1 · Homologación del Contrato JSON Mock ↔ Supabase (`passportService.js`, `staffService.js`, `RedeemTokenPage.jsx`)**:
  - Normalización automática mediante `normalizePassportResponse()` para garantizar que el Frontend consuma la misma estructura tanto en Modo Demostración (sin costo de nube) como al conectar las RPCs de PostgreSQL (`progress`, `stamp_count`, `winner`/`ticket`, `stamp`/`stand`, `prize_status`).
  - Mapa completo de códigos de error oficiales (`04_FUNCIONES_Y_REGLAS.md` §6: `code_expired`, `code_already_used`, `code_revoked`, `invalid_code`, `already_stamped`, `stand_disabled`, `game_not_open`, etc.) en `/s/:token`, junto con soporte para el estado `exhausted` (15 sellos completados cuando el cupo de premios ya se agotó).
- **Fase 2 · Mejoras de Experiencia en `/pasaporte`, `/s/:token` y `/stand`**:
  - **Detector de Navegador Integrado (`E4-5`)**: Banner preventivo en `/pasaporte` y `/s/:token` cuando el asistente abre el link dentro de Instagram, WhatsApp, Facebook o TikTok WebView, recomendando abrir en Chrome o Safari para no perder la sesión de su libreta.
  - **Inspección de Sellos Acreditados (`E4-2`, `HankoStamp.jsx`, `PassportEntryPage.jsx`)**: Al tocar cualquier casillero sellado en la Libreta Oficial se despliega una tarjeta con el número y nombre del puesto, categoría/rubro, método de acreditación (`QR en puesto` o `PIN 6 dígitos`) y hora exacta.
  - **Ticket Ganador con Reloj Anti-Captura (`06_DISENO_UI_UX.md` §5.3, `WinnerTicketModal.jsx`)**: Reloj digital en tiempo real con segundos (`HH:MM:SS`), fecha y hora de emisión y leyenda de verificación en Mesa 70.
  - **Panel de Stand con Sondeo en Vivo y WakeLock (`E5-2`, `StandPanelPage.jsx`)**: Sondeo cada 3.5 s mediante `standCheckToken` que muestra el overlay verde `"✔ Sello acreditado"` durante 2 s cuando el cliente escanea el QR, activa `navigator.wakeLock` para evitar que se apague la pantalla del celular del feriante, cambia el color del contador en los últimos 15 s / 5 s y aclara honestamente que las métricas reflejan sellos entregados y no ventas cobradas.
- **Fase 3 · Herramientas Operativas Completas en `/org` (`OrgPanelPage.jsx`)**:
  - **Solapa Control (`E6-3`, `E6-6`)**: Edición directa del **Cupo Máximo de Premios (`prize_cap`)** y panel de supervisión de los **Últimos Códigos QR Emitidos** con botón para revocar tokens activos al instante.
  - **Solapa Stands (`E6-4`, `E6-5`)**: Formulario desplegable para crear o editar stands individuales (`orgUpsertStand`), importador masivo por **CSV** (`orgImportStands`) y generador/descargador en CSV de los **70 accesos de feriantes** (`stand01@tokyostreet.com.ar` … `stand70@tokyostreet.com.ar`) conectado a la Edge Function `admin-create-stand-users`.
  - **Solapa Ganadores (`E6-9`)**: Botón **Exportar CSV** con codificación UTF-8 BOM para abrir directamente en Excel con orden de llegada, código `TS-XXXX-XXXX`, nombre, DNI, WhatsApp, estado y fecha de entrega.

---

## [2026-11-15] — Modularización Integral (< 500 Líneas por Archivo) y Estandarización 100% Vectorial con `lucide-react`

- **Desacoplamiento en Hooks, Utilidades, Servicios y Subcomponentes (< 500 líneas por módulo)**:
  - **Sección de Stands (`StandsSection.jsx`: de 653 a 376 líneas)**: Extracción de toda la lógica del wizard de 3 pasos, validaciones por paso, persistencia en `sessionStorage` y formateo de WhatsApp al custom hook `src/hooks/useStandInquiryWizard.js` (276 líneas), y compactación de `StandWizardSteps.jsx` (490 líneas).
  - **Pasaporte Digital (`PassportEntryPage.jsx`: de 1.005 a 452 líneas)**: Separación de la libreta oficial en vivo e inspector de sellos en `src/features/passport/components/PassportLiveBookTab.jsx` (255 líneas) y del simulador 3D y guía paso a paso en `src/features/passport/components/PassportSimulatorAndGuideTabs.jsx` (215 líneas).
  - **Panel de Stand (`StandPanelPage.jsx`: de 873 a 335 líneas)**: Extracción del ciclo de vida del QR de 75 s, sondeo en vivo (`standCheckToken` cada 3.5 s), `navigator.wakeLock`, modo Tótem y canje por PIN a `src/hooks/useStandCounter.js` (246 líneas), y separación de las vistas de login y mostrador QR en `src/features/stand/components/StandCounterViews.jsx` (267 líneas).
  - **Panel de Organización (`OrgPanelPage.jsx`: de 1.866 a 375 líneas)**: Extracción de exportadores y parser CSV a `src/lib/csvExport.js` (75 líneas), estado y acciones administrativas a `src/hooks/useOrgDashboard.js` (402 líneas), solapas de Mesa 70 y Control Global a `src/features/org/components/OrgMesaAndControlTabs.jsx` (495 líneas) y solapas de 70 Stands y Ganadores a `src/features/org/components/OrgStandsAndWinnersTabs.jsx` (426 líneas).
  - **Capa de Servicios (`staffService.js`: de 1.444 a 499 líneas | `passportService.js`: de 578 a 430 líneas)**: Extracción del catálogo semilla de 70 stands, almacén en memoria y persistencia mock a `src/services/mockEventStore.js` (234 líneas) y unificación de invocaciones RPC mediante `callStaffRpc`.
- **Eliminación Total de Emojis y Símbolos Improvisados (`0 emojis` en `src/`)**:
  - Reemplazo de todos los emojis y glifos Unicode en `whatsapp.js`, `StandWizardSteps.jsx`, `ValidatedField.jsx`, `WinnerTicketModal.jsx`, `PassportLiveBookTab.jsx`, `StandCounterViews.jsx`, `OrgMesaAndControlTabs.jsx` y `OrgStandsAndWinnersTabs.jsx` por íconos vectoriales de `lucide-react` (`Zap`, `Check`, `CheckCircle2`, `Sparkles`, `X`, `RefreshCw`, `ArrowRight`, `Plus`) y viñetas tipográficas limpias (`•`).

---

## [2026-11-20] — Puesta a Producción Real (0% Mocks), Rediseño Minimalista `/org` y `/stand`, Contador de Visitas en Vivo, SEO y Suite Integral de Tests

- **Eliminación 100% de Datos Mockeados y Conexión Productiva a Supabase São Paulo (`eppbynkygdbjqtrvnxyh`)**:
  - Eliminación total de `src/services/mockEventStore.js` y de todos los botones/flujos de prueba en `/pasaporte` (`+1 Sello Demo`, `Simular 15/15 Ganador`), `/stand` (`Prueba rápida #1/#4/#29`, `Simular escaneo`) y `/org` (`Modo prueba`).
  - Reescritura de `passportService.js`, `staffService.js` y `analyticsService.js` operando al 100% contra las RPCs reales de PostgreSQL y la Edge Function `admin-create-stand-users` (`sa-east-1`), reduciendo sus bundles a `< 5 KB` sin comprimir (`< 2 KB` gzip).
  - `/org` arranca con `0/0 stands`, `0 participantes`, `0 ganadores` y `0 visitas` reales, sin claves hardcodeadas.
- **Rediseño Minimalista Single-Line de `/org` y `/stand` + Control Real de Cupo**:
  - Encabezados y barras de pestañas en **1 sola línea** con subrayado láser, eliminando tarjetas anidadas y quiebres de renglón en móvil.
  - Escalabilidad de stands hasta `500` puestos con selector `Participa / No juega` y cierre automático del circuito al validar en `/org` el último premio del cupo (`prize_cap`), reflejado en vivo en `/stand`.
- **Contador de Ingresos a la Web en Tiempo Real (`analyticsService.js`, `AppShell.jsx`, `OrgMesaAndControlTabs.jsx`)**:
  - Registro automático de cada ingreso/navegación en `public.site_visits` vía `track_site_visit`, diferenciando canal de entrada (`Instagram`, `WhatsApp`, `Compartido`, `Directo` + generador de links `?ref=ig`, `?ref=wp`, `?ref=share`) y sección visitada (`Inicio`, `Entradas`, `Concursos`, `Stands`, `Pasaporte`, `/stand`, `/org`).
- **Correcciones Técnicas Clave (`ValidatedField.jsx`, `useActiveSection.js`)**:
  - Soporte dual (props directas + `children`) en `ValidatedField.jsx` con validaciones estrictas de nombre real, DNI argentino, WhatsApp y PIN de 6 dígitos.
  - Reemplazo de `IntersectionObserver` con thresholds fijos en `useActiveSection.js` por cálculo preciso con `getBoundingClientRect()`, resolviendo el resaltado activo de secciones altas como `#concursos` en `TopNavbar`.
- **Automatización Integral de SEO y Velocidad en Build (`scripts/viteSeoPlugin.js`, `index.html`, `usePageMeta.js`, `vercel.json`)**:
  - Creación de plugin propio de Vite (`tokyoSeoAutomationPlugin`) que corre automáticamente en cada `vite build` (y cada deploy en Vercel) leyendo `VITE_APP_URL` y `event.config.js`:
    - Genera automáticamente `sitemap.xml` con extensión **Google Image Sitemap** (`xmlns:image`, `<lastmod>` dinámico y las fotos WebP de las 10 figuras + galería + OG card).
    - Genera automáticamente `robots.txt` y `llms.txt` (para buscadores de IA: ChatGPT Search, Perplexity, Gemini, Google AI Overviews).
    - Inyecta el grafo `Schema.org @graph` completo (`Organization`, `WebSite`, `Festival` con 10 `performer`, `GeoCoordinates` de Club Floresta y 2 `offers`, `FAQPage` autogenerado con las 8 dudas frecuentes y `BreadcrumbList`).
    - Prerrenderiza archivos HTML estáticos por ruta pública (`dist/pasaporte.html` con `Schema.org HowTo`, `dist/bases.html` y `dist/privacidad.html`) servidos con `rewrites` explícitos y `trailingSlash: false` en Vercel (`HTTP 200` instantáneo en rutas públicas y fallback SPA en `/org`, `/stand`, `/s/*`).
  - Preconexión rápida `preconnect`/`dns-prefetch` a Supabase São Paulo, Geo SEO local (`AR-T`, San Miguel de Tucumán), `<noscript>` semántico, `X-Robots-Tag: noindex, nofollow` en `/org`, `/stand` y `/s/*`, y comando único `npm run check:prod`.
- **Suite Integral de Pruebas Automatizadas (`Vitest` + `React Testing Library` + `jsdom`) y Auditoría CSS/UI**:
  - Incorporación de `npm run check:prod` (`lint` + `build` + 7 suites de tests): validadores, analítica/CSV, servicios Supabase, escenarios end-to-end completos (1 ganador, 2 ganadores, cambio de límite, pausa/cierre, desactivación de stands, creación de stands/usuarios), render completo sección por sección de toda la Landing y subpáginas, auditoría SEO/`dist/`, 0 mocks/emojis/secretos y **0 clases Tailwind CSS ignoradas en producción** (se corrigieron 22 clases CSS fantasma: token `danger`, espaciados `13`/`18`/`22` en `tailwind.config.js` y opacidades múltiplo de 5 en `TopNavbar`, `BottomSheetModal`, `AppShell`, `SiteFooter`, `AttractionsSection`, `Hero3DStage` y `StandsSection`).
  - Tiempo real completo en `/pasaporte` (sondeo silencioso cada 1,5 s con PIN abierto y 3 s en libreta), vista mejorada de ganador (pendiente vs entregado), ocultación automática de botones QR/PIN al completar 15 sellos o al agotarse el cupo en `/pasaporte` y `/stand`, contraseña automática por defecto y copia completa de credenciales en `/org`.

---

## [2026-11-20] — Incorporación Oficial de Martín Cancino como Jurado del Concurso de Dibujo

- **Cartelera de Invitados y Jurados (`event.config.js`, `LineupSection.jsx`)**:
  - Incorporación del ilustrador y caricaturista **Martín Cancino** (`@martincancinoarte`) como **10.ª figura confirmada** del Lineup oficial (`kanji: "画"`, especialidad `Ilustrador & Caricaturista`, flyer oficial `/lineup/jurado-dibujo-martin.webp`).
  - Nueva pestaña de filtrado **`Jurado Dibujo`** (`group: "dibujo"`) en la sección `#invitados` con enlace directo al concurso y a su perfil oficial de Instagram (`https://www.instagram.com/martincancinoarte/`).
- **Sección de Concursos (`event.config.js`, `ContestsSection.jsx`)**:
  - Actualización de la ficha del **Concurso de Dibujo** con el avatar circular de **Martín Cancino**, etiqueta `Jurado: Martín Cancino`, enlace a `@martincancinoarte` y mantenimiento del canal de inscripción web coordinado vía WhatsApp con **Sahra Luna**.

---

## [2026-11-21] — Modularización Integral del Panel Organización (`/org`)

- **División de archivos > 500 líneas en módulos enfocados (< 340 líneas cada uno)**:
  - Reemplazo de `OrgMesaAndControlTabs.jsx` (607 líneas) por `OrgLoginView.jsx` (86), `OrgMesaTab.jsx` (175), `OrgControlTab.jsx` (185) y `OrgTrafficPanel.jsx` (124).
  - Reemplazo de `OrgStandsAndWinnersTabs.jsx` (728 líneas) por `OrgStandsTab.jsx` (330), `OrgStandToolsPanels.jsx` (223), `OrgStandRow.jsx` (79) y `OrgWinnersTab.jsx` (143).
  - Separación de `useOrgDashboard.js` (652 líneas) en `useOrgDashboard.js` (250), `useOrgStandsManager.js` (271) y `useOrgMesaAndWinners.js` (146), manteniendo intacto su contrato de retorno.
  - Extracción de constantes y formato de portapapeles de accesos a `src/lib/orgConstants.js` (75) y `src/lib/standAccessClipboard.js` (62), validado con `npm run check:prod` (`0` warnings ESLint, build OK y `48/48` tests Vitest en verde).
- **Endurecimiento Final de Sincronización en Tiempo Real (`useStandCounter.js`, `WinnerTicketModal.jsx`, `PassportEntryPage.jsx`, `RedeemTokenPage.jsx`, `useOrgDashboard.js`, `useOrgMesaAndWinners.js`)**:
  - `/stand` (sondeo cada `2 s`): regeneración automática si `/org` revoca el QR (`revoked`/`expired`), actualización inmediata de `stand_status`, cierre de sesión limpio ante revocación de credenciales y desacoplo del vencimiento de 75 s del updater del contador.
  - `/pasaporte` y `WinnerTicketModal`: actualización en vivo cada `2 s` cuando el ticket está pendiente en Mesa (pasa a `"PREMIO ENTREGADO"` o `"Cupo Agotado"` sin recargar), cierre automático del modal PIN con aviso si se pausa/cierra el juego y corrección de clase CSS (`text-lg`).
  - `/s/:token`: detección inmediata de juego cerrado/cupo completo/pausado incluso para usuarios aún no registrados.
  - `/org` (sondeo cada `3 s`): actualización en vivo de la lista de stands en la solapa `Stands` y sincronización automática del ticket abierto en `Mesa` para operación multi-dispositivo.

---

## [2026-12-04] — Cronograma Oficial Completo, Actualización de Entradas (CREDIMAS + Puerta + CUD) y Sorteos en Instagram

- **Optimización de Activos Promocionales (`public/promos/*.webp`)**:
  - Conversión de los 5 flyers oficiales a formato `.webp` optimizado (`68 KB` – `126,5 KB` c/u): `cronograma-oficial.webp`, `sorteo-moogalactico.webp`, `sorteo-beruluv-1.webp`, `sorteo-beruluv-2.webp` y `sorteo-credimas.webp`.
- **Reestructuración Oficial de Entradas y Accesos (`event.config.js`, `TicketsSection.jsx`, `HeroSection.jsx`, `Hero3DStage.jsx`, `LandingPage.jsx`)**:
  - Eliminación total del canal de anticipadas virtuales por WhatsApp (`tickets.online`) y de Akarumi Yume Manga Café (`tickets.physical`) en toda la interfaz, metadatos, `index.html`, `llms.txt` y documentación (conservando el WhatsApp de Sahra Luna exclusivamente para concursos K-Pop/Dibujo y reservas de stands).
  - Consolidación de **CREDIMAS** como **único canal activo de anticipadas** al valor oficial de preventa (`$6.500`), detallando pago en **efectivo** o **3 cuotas sin interés con Tarjeta Credimas** en las 4 sucursales.
  - Incorporación oficial de la **Entrada en Puerta (`$8.000`)** el domingo 13/12 en Club Sportivo Floresta y los **Accesos Gratuitos Oficiales**: niños hasta 10 años acompañados por un adulto responsable y **personas con CUD vigente** (acompañante abona entrada).
- **Módulo de Sorteos Oficiales en Instagram (`components/TicketGiveawaysSection.jsx`, anclaje `#sorteos`)**:
  - Exhibición de los 3 sorteos oficiales (`@moogalactico` cierre 7/12, `@beruluv` sortea 10/12 con visor interactivo de 2 slides y `@tarjetacredimas` sortea 11/12 — 12 entradas en juego), estado automático por fecha (`Activo ahora` / `Últimos días` / `Sorteo finalizado`), pasos claros y Lightbox HD.
- **Cronograma Oficial y Modularización (`ScheduleLocationSection.jsx`, `components/ScheduleTimelinePanel.jsx`, `components/VenueTransitPanel.jsx`, `SiteFooter.jsx`)**:
  - División de `ScheduleLocationSection.jsx` (573 líneas) en 3 módulos enfocados (`< 260` líneas c/u) con `Cronograma oficial` como pestaña principal y soporte directo de anclaje `#cronograma`.
  - Carga de los **13 bloques horarios oficiales** (`13:00` a `21:00 hs`), filtros por categoría (`Todos`, `Shows y Jurados`, `Concursos`, `Apertura y Cierre`), indicador en vivo `"Ahora en escenario"` para el 13/12, banner de sorteos y regalitos durante toda la jornada y Lightbox HD del flyer oficial.
- **SEO Automatizado y Tests Anti-Regresión (`index.html`, `scripts/viteSeoPlugin.js`, `seoAndProductionAudit.test.js`, `allPagesAndSections.test.jsx`)**:
  - `Schema.org Festival` ampliado a 3 ofertas (`$6.500`, `$8.000`, `$0` menores/CUD) y 13 `subEvent` horarios; flyers sumados al Google Image Sitemap; `llms.txt` y FAQ actualizados; y test anti-regresión garantizando 0 referencias residuales a Akarumi Yume o entradas virtuales.
- **Limpieza y Coreografía de Scroll en Todas las Pantallas (`ScrollStage3D.jsx`, `RevealMotion.jsx`, `SectionHeading.jsx`, `SmoothScrollProvider.jsx`, `scrollToHero.js`, `CyberTokyo3DCanvas.jsx`, `index.css` y todas las secciones de `features/landing/`)**:
  - Coreografía de entrada y salida de secciones anclada a los bordes del viewport (`["start end", "start 68%"]` al entrar y `["end 28%", "end start"]` al salir) en `ScrollPushSection`: las secciones mantienen animaciones vivas de profundidad y haz láser neón trazado 1:1 con el scroll, con meseta 100% estable mientras se lee cualquier parte (incluso en secciones muy altas de móvil/tablet/notebook) y soporte `preserveSticky` para el tótem 3D de Atractivos.
  - Retroceso suave con meseta segura (`0%–35%` firme) en `HeroScrollPushWrapper`, franjas cinéticas fluidas 1:1 en `ScrollKineticRibbon`, y revelados bidireccionales individuales (`RevealBlock`, `StaggerItem`, `SectionHeading`, sucursales CREDIMAS, 3 Sorteos y 13 filas del Cronograma) sin anidamientos `opacity: 0` ni cortes 3D.
  - Eliminación del conflicto `html { scroll-behavior: smooth }` contra `Lenis`; `Lenis` restringido a escritorio con puntero fino (`hover: hover` y `pointer: fine`) dejando el scroll 100% nativo en teléfonos y tablets; y cacheo de `scrollHeight` vía `ResizeObserver` + adaptación de DPR/partículas en `CyberTokyo3DCanvas.jsx`.
  - Unificación del ritmo vertical (`py-10 sm:py-14 lg:py-16`) en las 9 secciones de la Landing y ajuste compacto del Hero en móvil/tablet (`lg:min-h-[calc(100dvh-3.5rem)]`).
  - Auditoría visual real en navegador en 4 viewports (`375×812`, `768×1024`, `1280×720`, `1440×900`): envoltura de `.btn-laser-sheen` y `.ticket-notches` en `@layer components` para no pisar `fixed` del botón flotante volver-arriba, ajuste de salto de línea en el copyright del footer y pasos del Pasaporte en móvil, y mayor margen en pestañas del Cronograma (`0` errores de consola, `0` desbordes horizontales, `0` imágenes rotas).
- **Simplificación de Gestión de Stands (100% Frontend sin tocar Supabase — `OrgStandToolsPanels.jsx`, `OrgStandsTab.jsx`, `OrgStandRow.jsx`, `useOrgStandsManager.js`, `csvExport.js`, `standAccessClipboard.js`, `StandPanelPage.jsx`, `HankoStamp.jsx`, `PassportLiveBookTab.jsx`, `RedeemTokenPage.jsx`)**:
  - Formulario de alta simplificado a **solo Nombre + Clave opcional** (ID interno/correo `standXX@tokyostreet.com.ar`, rubro `General` y estado `Participa` automáticos).
  - Carga masiva directa pegando **1 nombre de stand por línea** (omite automáticamente nombres ya existentes para sumar nuevos lotes sin duplicar).
  - Ocultación de `#número de puesto` y `rubro` en la lista de `/org`, encabezado de `/stand`, mensaje copiable de acceso, sellos Hanko y detalle de `/pasaporte` / `/s/:token`.
  - **Exportador universal de accesos de stands y provisión automática (`standCredentialsExport.js`, `OrgStandToolsPanels.jsx`, `OrgStandsTab.jsx`, `OrgStandRow.jsx`, `useOrgStandsManager.js`, `staffService.js`, `Backend/supabase/config.toml`)**: eliminación de los botones redundantes `Accesos`/`Acceso` en barra y filas para dejar una barra limpia (`+ Nuevo`, `Lista`, `Exportar`); generación automática de cuentas y claves al importar `Lista` y al abrir `Exportar` solo para stands faltantes sin sobrescribir claves existentes; descarga en **Excel nativo (`.xlsx` OOXML sin dependencias externas, encabezado estilizado, autofiltro, fila fija y UTF-8 completo)**, **TXT legible (`.txt`)** y **Copiar todos** para WhatsApp; refresco automático de JWT + extracción detallada de errores Edge Function y configuración `verify_jwt = false` para `admin-create-stand-users` (con validación JWT + rol `org` íntegra dentro de la función).

---

## [2026-12-12] — Modo Víspera / Día del Evento (Cierre de Concursos, Stands, Anticipadas y Sorteos)

- **Entradas únicamente en puerta (`event.config.js`, `TicketsSection.jsx`, `Hero3DStage.jsx`, `LandingPage.jsx`, `ScheduleTimelinePanel.jsx`, `SiteFooter.jsx`)**:
  - Retiro del canal de anticipadas CREDIMAS (`$6.500`) y de los 3 sorteos previos finalizados (`7/12`, `10/12` y `11/12`); boleto principal y accesos enfocados exclusivamente en **Entrada en puerta (`$8.000` ARS)** el domingo 13/12 desde las 13:00 hs + ingresos gratuitos (niños hasta 10 años y personas con **CUD vigente**, acompañante paga).
- **Cierre total de Concursos y Convocatoria de Stands (`ContestsSection.jsx`, `StandsSection.jsx`, `LineupSection.jsx`, `HeroSection.jsx`)**:
  - Los 5 concursos (`Canto`, `Cosplay`, `Pasarela Cosplay`, `K-Pop`, `Dibujo`) pasan a estado **`Inscripciones cerradas`** con banner resumen y acceso rápido al `#cronograma` (sin botones de inscripción ni WhatsApp).
  - La sección `#stands` reemplaza el configurador de postulación por la vista de **Convocatoria cerrada · +70 stands confirmados**, mostrando rubros de la feria y accesos directos al `/pasaporte` y `#cronograma`.
  - Botón secundario del Hero redirigido directamente a `#cronograma` (`Ver cronograma oficial`) y actualización completa de FAQ, `index.html`, `viteSeoPlugin.js` (`Schema.org`, `sitemap.xml`, `llms.txt`) y tests automatizados.
