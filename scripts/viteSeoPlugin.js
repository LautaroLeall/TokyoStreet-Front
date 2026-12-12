import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_ORIGIN = "https://tokyo-street-3va.vercel.app";

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeHtmlAttr(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function resolveSiteOrigin(envOrigin) {
  const raw = (envOrigin || process.env.VITE_APP_URL || DEFAULT_ORIGIN).trim();
  return raw.replace(/\/+$/, "") || DEFAULT_ORIGIN;
}

function buildHomeGraph(origin, eventConfig) {
  const performers = (eventConfig.lineup?.members || []).map((m) => ({
    "@type":
      m.id === "ark"
        ? "MusicGroup"
        : m.id?.startsWith("quantum")
          ? "DanceGroup"
          : "Person",
    name: m.name,
    description: `${m.role} — ${m.specialty}`,
    image: `${origin}${m.image}`,
    ...(m.instagramUrl ? { sameAs: m.instagramUrl } : {}),
  }));

  const subEvents = (eventConfig.schedule?.blocks || []).map((b) => ({
    "@type": "Event",
    name: b.title,
    description: b.stageNote || `${b.categoryLabel} — Tokyo Street 3.ª Edición`,
    startDate: b.startIso,
    endDate: b.endIso,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
  }));

  const faqEntities = (eventConfig.faq?.items || []).map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${origin}/#organization`,
        name: "Organización Tokyo Street",
        url: `${origin}/`,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/brand/logo-tokyo-street-3ra.webp`,
        },
        sameAs: [
          eventConfig.brand?.instagramUrl ||
            "https://www.instagram.com/tokyostreet.tuc/",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: `${origin}/`,
        name: "Tokyo Street — 3.ª Edición",
        inLanguage: "es-AR",
        publisher: { "@id": `${origin}/#organization` },
      },
      {
        "@type": "Festival",
        "@id": `${origin}/#festival`,
        name: "Tokyo Street — 3.ª edición",
        alternateName: "Tokyo Street Tucumán 2026",
        url: `${origin}/`,
        description:
          "Festival oficial de anime, K-Pop, cosplay, dibujo, Show Vocaloid, +70 stands, gastronomía asiática y Pasaporte QR de 15 sellos en San Miguel de Tucumán.",
        inLanguage: "es-AR",
        startDate: eventConfig.event?.startIso || "2026-12-13T13:00:00-03:00",
        endDate: eventConfig.event?.endIso || "2026-12-13T21:00:00-03:00",
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        isAccessibleForFree: false,
        image: [
          `${origin}/og-tokyo-street.jpg`,
          `${origin}/brand/logo-tokyo-street-3ra.webp`,
          ...(eventConfig.schedule?.flyer?.src
            ? [`${origin}${eventConfig.schedule.flyer.src}`]
            : []),
        ],
        location: {
          "@type": "Place",
          name: eventConfig.event?.venue?.name || "Club Sportivo Floresta",
          address: {
            "@type": "PostalAddress",
            streetAddress: eventConfig.event?.venue?.address || "Av. Colón 471",
            addressLocality:
              eventConfig.event?.venue?.city || "San Miguel de Tucumán",
            addressRegion: "Tucumán",
            postalCode: "T4000",
            addressCountry: "AR",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: -26.8359,
            longitude: -65.2239,
          },
        },
        performer: performers,
        ...(subEvents.length ? { subEvent: subEvents } : {}),
        organizer: { "@id": `${origin}/#organization` },
        offers: [
          ...(eventConfig.tickets?.credimas
            ? [
                {
                  "@type": "Offer",
                  name: "Entrada Anticipada — CREDIMAS (efectivo o 3 cuotas sin interés)",
                  price: String(eventConfig.tickets?.priceNumber || 6500),
                  priceCurrency: "ARS",
                  availability: "https://schema.org/InStock",
                  validFrom: "2026-11-01T00:00:00-03:00",
                  url: `${origin}/#entradas`,
                },
              ]
            : []),
          {
            "@type": "Offer",
            name: "Entrada en Puerta — Club Sportivo Floresta (13/12)",
            price: String(eventConfig.tickets?.door?.priceNumber || 8000),
            priceCurrency: "ARS",
            availability: "https://schema.org/InStock",
            validFrom: "2026-12-13T13:00:00-03:00",
            url: `${origin}/#entradas`,
          },
          {
            "@type": "Offer",
            name: "Ingreso Gratuito — Niños hasta 10 años y Personas con CUD vigente",
            price: "0",
            priceCurrency: "ARS",
            availability: "https://schema.org/InStock",
            url: `${origin}/#entradas`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${origin}/#faq`,
        mainEntity: faqEntities,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Inicio — Tokyo Street 3.ª Edición",
            item: `${origin}/`,
          },
        ],
      },
    ],
  };
}

function buildSubrouteJsonLd(origin, routeMeta, eventConfig) {
  const graph = [
    {
      "@type": "WebPage",
      "@id": `${origin}${routeMeta.path}#webpage`,
      url: `${origin}${routeMeta.path}`,
      name: routeMeta.title,
      description: routeMeta.description,
      inLanguage: "es-AR",
      isPartOf: { "@id": `${origin}/#website` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Tokyo Street — 3.ª Edición",
          item: `${origin}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: routeMeta.breadcrumbName,
          item: `${origin}${routeMeta.path}`,
        },
      ],
    },
  ];

  if (routeMeta.path === "/pasaporte") {
    const steps = (eventConfig.passportTeaser?.steps || []).map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: s.title,
      text: s.description,
    }));
    graph.push({
      "@type": "HowTo",
      name: "Cómo completar el Pasaporte QR de 15 Sellos en Tokyo Street",
      description:
        "Guía paso a paso para activar tu Pasaporte Digital con DNI, escanear 15 stands distintos y obtener tu Ticket Ganador.",
      step: steps,
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

function buildSitemapXml(origin, eventConfig, lastmod) {
  const lineupImages = (eventConfig.lineup?.members || []).map((m) => ({
    loc: `${origin}${m.image}`,
    title: `${m.name} — ${m.role} en Tokyo Street Tucumán`,
    caption: `${m.name} (${m.specialty}) en Tokyo Street 3.ª Edición, Club Sportivo Floresta`,
  }));

  const galleryImages = (eventConfig.gallery?.items || []).map((g) => ({
    loc: `${origin}${g.src}`,
    title: g.caption || "Tokyo Street Tucumán — Galería oficial",
    caption: g.alt || "Recuerdo oficial del festival Tokyo Street en Tucumán",
  }));

  const promoImages = [
    ...(eventConfig.schedule?.flyer?.src
      ? [
          {
            loc: `${origin}${eventConfig.schedule.flyer.src}`,
            title:
              "Cronograma oficial — Tokyo Street 3.ª Edición (13:00 a 21:00 hs)",
            caption:
              eventConfig.schedule.flyer.alt ||
              "Cronograma oficial de shows y concursos de Tokyo Street en Tucumán",
          },
        ]
      : []),
    ...(!eventConfig.giveaways?.closed
      ? (eventConfig.giveaways?.items || []).flatMap((g) =>
          (g.images || []).map((img) => ({
            loc: `${origin}${img.src}`,
            title: `${g.badge} ${g.hostHandle} — ${g.prizeHighlight} para Tokyo Street`,
            caption: img.alt || `${g.title} — ${g.prizeDetail}`,
          })),
        )
      : []),
  ];

  const homeImages = [
    {
      loc: `${origin}/og-tokyo-street.jpg`,
      title: "Tokyo Street — 3.ª Edición · Domingo 13 de diciembre en Tucumán",
      caption:
        "Festival de Anime, K-Pop, Cosplay, Dibujo, +70 stands y Pasaporte QR en Club Sportivo Floresta",
    },
    {
      loc: `${origin}/brand/logo-tokyo-street-3ra.webp`,
      title: "Logo oficial Tokyo Street 3.ª Edición",
      caption: "Identidad visual oficial de Tokyo Street Tucumán 2026",
    },
    ...promoImages,
    ...lineupImages,
    ...galleryImages,
  ];

  const renderImages = (imgs) =>
    imgs
      .map(
        (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
      <image:caption>${escapeXml(img.caption)}</image:caption>
    </image:image>`,
      )
      .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${escapeXml(`${origin}/`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
${renderImages(homeImages)}
  </url>
  <url>
    <loc>${escapeXml(`${origin}/pasaporte`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${escapeXml(`${origin}/bases`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.4</priority>
  </url>
  <url>
    <loc>${escapeXml(`${origin}/privacidad`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.4</priority>
  </url>
</urlset>
`;
}

function buildRobotsTxt(origin) {
  return `# Tokyo Street — 3.ª Edición · Robots Policy (Autogenerado en build)
User-agent: *
Allow: /
Disallow: /stand
Disallow: /stand/
Disallow: /org
Disallow: /org/
Disallow: /s/

User-agent: Googlebot
Allow: /
Disallow: /stand
Disallow: /org
Disallow: /s/

User-agent: Googlebot-Image
Allow: /

Sitemap: ${origin}/sitemap.xml
`;
}

function buildLlmsTxt(origin, eventConfig) {
  const lineupLines = (eventConfig.lineup?.members || [])
    .map((m) => `- ${m.name} (${m.role} — ${m.specialty})`)
    .join("\n");

  const contestLines = (eventConfig.contests?.items || [])
    .map(
      (c) =>
        `- ${c.title}: ${c.prizeSummary || c.prizes?.map((p) => `${p.place} ${p.reward || p.amount || ""}`.trim()).join(" / ") || "Premios oficiales"} (${c.status === "closed" ? "Inscripciones cerradas" : "Inscripciones abiertas"})`,
    )
    .join("\n");

  const scheduleLines = (eventConfig.schedule?.blocks || [])
    .map((b) => `- ${b.time}: ${b.title}`)
    .join("\n");

  const giveawayLines = !eventConfig.giveaways?.closed
    ? (eventConfig.giveaways?.items || [])
        .map(
          (g) =>
            `- ${g.hostHandle} (${g.badge}): ${g.prizeDetail} — ${g.drawDateLabel} (${g.instagramUrl})`,
        )
        .join("\n")
    : "";

  const faqLines = (eventConfig.faq?.items || [])
    .map((f) => `- **${f.question}** ${f.answer}`)
    .join("\n");

  const presaleLine = eventConfig.tickets?.credimas
    ? `  - **Anticipadas:** ${eventConfig.tickets?.priceFormatted || "$6.500"} ARS en CREDIMAS.\n`
    : "  - **Anticipadas:** Venta anticipada finalizada.\n";

  const giveawaysSection = giveawayLines
    ? `\n## Sorteos Oficiales de Entradas en Instagram\n${giveawayLines}\n`
    : "";

  return `# Tokyo Street — 3.ª Edición (San Miguel de Tucumán)

> Festival oficial de anime, K-Pop, cosplay, dibujo, Show Vocaloid, +70 stands, gastronomía asiática y Pasaporte QR de 15 Sellos en San Miguel de Tucumán, Argentina.

## Datos Oficiales del Evento
- **Sitio Oficial:** ${origin}/
- **Fecha y Horario:** ${eventConfig.event?.dateLabel || "Domingo 13 de diciembre de 2026"}, ${eventConfig.event?.hoursLabel || "13:00 a 21:00 hs"}
- **Sede:** ${eventConfig.event?.venue?.name || "Club Sportivo Floresta"} — ${eventConfig.event?.venue?.fullAddress || "Av. Colón 471, San Miguel de Tucumán, Tucumán"}
- **Entradas:**
${presaleLine}  - **Entrada en puerta (13/12 — único canal disponible):** ${eventConfig.tickets?.door?.priceFormatted || "$8.000"} ARS en boletería del Club Sportivo Floresta desde las 13:00 hs.
  - **Ingresos gratuitos:** Niños de hasta 10 años gratis (acompañados por un adulto responsable) y Personas con CUD vigente gratis (acompañante abona entrada).
- **Stands:** ${eventConfig.standsCall?.closed ? "Convocatoria cerrada · +70 stands confirmados." : "+70 stands."}
- **Instagram Oficial:** ${eventConfig.brand?.instagramUrl || "https://www.instagram.com/tokyostreet.tuc/"}

## Cronograma Oficial (${eventConfig.event?.hoursLabel || "13:00 a 21:00 hs"})
${scheduleLines}
- ${eventConfig.schedule?.bonusNote || "Además, durante todo el evento habrá sorteos y regalitos para los asistentes."}
${giveawaysSection}
## Páginas Principales
- [Inicio y Programa Completo](${origin}/)
- [Pasaporte Digital QR — 15 Sellos](${origin}/pasaporte)
- [Bases y Condiciones](${origin}/bases)
- [Aviso de Privacidad](${origin}/privacidad)

## Invitados Especiales y Jurados (${eventConfig.lineup?.members?.length || 10} figuras confirmadas)
${lineupLines}

## Concursos Oficiales ($800.000+ en premios)
${contestLines}

## Preguntas Frecuentes
${faqLines}
`;
}

function replaceMetaInHtml(
  html,
  { origin, path: routePath, title, description, jsonLd, noscriptHtml },
) {
  const fullUrl = `${origin}${routePath}`;
  const ogImage = `${origin}/og-tokyo-street.jpg`;

  let out = html;
  out = out.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeXml(title)}</title>`,
  );
  out = out.replace(
    /<meta name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtmlAttr(description)}" />`,
  );
  out = out.replace(
    /<link rel="canonical"[^>]*\/>/,
    `<link rel="canonical" href="${escapeHtmlAttr(fullUrl)}" />`,
  );
  out = out.replace(
    /<meta property="og:url"[^>]*\/>/,
    `<meta property="og:url" content="${escapeHtmlAttr(fullUrl)}" />`,
  );
  out = out.replace(
    /<meta property="og:title"[^>]*\/>/,
    `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`,
  );
  out = out.replace(
    /<meta property="og:description"[^>]*\/>/,
    `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`,
  );
  out = out.replace(
    /<meta property="og:image"[^>]*\/>/,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`,
  );
  out = out.replace(
    /<meta name="twitter:url"[^>]*\/>/,
    `<meta name="twitter:url" content="${escapeHtmlAttr(fullUrl)}" />`,
  );
  out = out.replace(
    /<meta name="twitter:title"[^>]*\/>/,
    `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`,
  );
  out = out.replace(
    /<meta name="twitter:description"[^>]*\/>/,
    `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`,
  );
  out = out.replace(
    /<meta name="twitter:image"[^>]*\/>/,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`,
  );

  const jsonLdScript = `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n  </script>`;
  if (out.includes("<!-- SEO_JSONLD_START -->")) {
    out = out.replace(
      /<!-- SEO_JSONLD_START -->[\s\S]*?<!-- SEO_JSONLD_END -->/,
      `<!-- SEO_JSONLD_START -->\n  ${jsonLdScript}\n  <!-- SEO_JSONLD_END -->`,
    );
  } else {
    out = out.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      jsonLdScript,
    );
  }

  if (noscriptHtml && out.includes("<!-- SEO_NOSCRIPT_START -->")) {
    out = out.replace(
      /<!-- SEO_NOSCRIPT_START -->[\s\S]*?<!-- SEO_NOSCRIPT_END -->/,
      `<!-- SEO_NOSCRIPT_START -->\n  <noscript>${noscriptHtml}</noscript>\n  <!-- SEO_NOSCRIPT_END -->`,
    );
  }

  return out;
}

const PRERENDER_ROUTES = [
  {
    file: "pasaporte.html",
    path: "/pasaporte",
    breadcrumbName: "Pasaporte QR — 15 Sellos",
    title: "Pasaporte QR 15 Sellos · Tokyo Street — 3.ª Edición",
    description:
      "Activá tu Pasaporte Digital con DNI, escaneá 15 stands distintos con QR dinámico en Tokyo Street (13/12 en Club Sportivo Floresta, Tucumán) y ganá premios oficiales.",
    noscriptHtml:
      "<main><h1>Pasaporte Digital QR — 15 Sellos · Tokyo Street 3.ª Edición</h1><p>Activá tu pasaporte el domingo 13 de diciembre en Club Sportivo Floresta (Av. Colón 471, San Miguel de Tucumán), sumá 15 sellos en stands distintos y canjeá tu Ticket Ganador en Mesa de Organización.</p><nav><a href='/'>Volver al inicio</a> · <a href='/bases'>Bases y Condiciones</a> · <a href='/privacidad'>Privacidad</a></nav></main>",
  },
  {
    file: "bases.html",
    path: "/bases",
    breadcrumbName: "Bases y Condiciones",
    title: "Bases y Condiciones · Pasaporte Tokyo Street — 3.ª Edición",
    description:
      "Reglamento oficial de participación, acreditación de 15 sellos QR, cupo de premios y validación con DNI físico para Tokyo Street 3.ª Edición en Tucumán.",
    noscriptHtml:
      "<main><h1>Bases y Condiciones — Tokyo Street 3.ª Edición</h1><p>Reglamento oficial del Pasaporte Digital de 15 Sellos de Tokyo Street en San Miguel de Tucumán.</p><nav><a href='/'>Inicio</a> · <a href='/pasaporte'>Pasaporte QR</a> · <a href='/privacidad'>Aviso de Privacidad</a></nav></main>",
  },
  {
    file: "privacidad.html",
    path: "/privacidad",
    breadcrumbName: "Aviso de Privacidad",
    title: "Aviso de Privacidad · Tokyo Street — 3.ª Edición",
    description:
      "Política de privacidad y tratamiento de datos personales del Pasaporte Digital de 15 Sellos de Tokyo Street 3.ª Edición (San Miguel de Tucumán).",
    noscriptHtml:
      "<main><h1>Aviso de Privacidad — Tokyo Street 3.ª Edición</h1><p>Política de protección de datos personales del Pasaporte Digital de Tokyo Street.</p><nav><a href='/'>Inicio</a> · <a href='/pasaporte'>Pasaporte QR</a> · <a href='/bases'>Bases y Condiciones</a></nav></main>",
  },
];

export function tokyoSeoAutomationPlugin(rootDir) {
  let resolvedOutDir = path.join(rootDir, "dist");
  let siteOrigin = DEFAULT_ORIGIN;
  let cachedEventConfig = null;

  async function loadEventConfig() {
    if (cachedEventConfig) return cachedEventConfig;
    const configPath = path.join(rootDir, "src/content/event.config.js");
    const mod = await import(
      `${pathToFileURL(configPath).href}?t=${Date.now()}`
    );
    cachedEventConfig = mod.EVENT_CONFIG;
    return cachedEventConfig;
  }

  return {
    name: "tokyo-seo-automation",
    configResolved(config) {
      resolvedOutDir = path.resolve(rootDir, config.build.outDir || "dist");
      siteOrigin = resolveSiteOrigin(config.env?.VITE_APP_URL);
    },
    async transformIndexHtml(html) {
      const eventConfig = await loadEventConfig();
      const homeGraph = buildHomeGraph(siteOrigin, eventConfig);
      return replaceMetaInHtml(html, {
        origin: siteOrigin,
        path: "/",
        title:
          "Tokyo Street — 3.ª Edición · Festival Anime, K-Pop y Cosplay en Tucumán",
        description:
          "Domingo 13 de diciembre de 2026 de 13:00 a 21:00 hs en Club Sportivo Floresta (Av. Colón 471, San Miguel de Tucumán). Invitados ARK y Kidd.Moi, Show Vocaloid, K-Pop, concursos de Cosplay, K-Pop y Dibujo ($800.000+ en premios), +70 stands y Pasaporte QR de 15 Sellos.",
        jsonLd: homeGraph,
      });
    },
    async closeBundle() {
      if (!fs.existsSync(resolvedOutDir)) return;
      const indexPath = path.join(resolvedOutDir, "index.html");
      if (!fs.existsSync(indexPath)) return;

      const eventConfig = await loadEventConfig();
      const lastmod = new Date().toISOString().slice(0, 10);
      const baseHtml = fs.readFileSync(indexPath, "utf8");

      // 1. Generar sitemap.xml (con Google Image Sitemap) y robots.txt + llms.txt en dist/ y public/
      const sitemapXml = buildSitemapXml(siteOrigin, eventConfig, lastmod);
      const robotsTxt = buildRobotsTxt(siteOrigin);
      const llmsTxt = buildLlmsTxt(siteOrigin, eventConfig);

      const publicDir = path.join(rootDir, "public");
      for (const targetDir of [resolvedOutDir, publicDir]) {
        if (!fs.existsSync(targetDir)) continue;
        fs.writeFileSync(
          path.join(targetDir, "sitemap.xml"),
          sitemapXml,
          "utf8",
        );
        fs.writeFileSync(path.join(targetDir, "robots.txt"), robotsTxt, "utf8");
        fs.writeFileSync(path.join(targetDir, "llms.txt"), llmsTxt, "utf8");
      }

      // 2. Prerenderizar HTML estático por cada ruta pública indexable (cleanUrls en Vercel = HTTP 200 instantáneo sin redirect)
      for (const routeMeta of PRERENDER_ROUTES) {
        const routeJsonLd = buildSubrouteJsonLd(
          siteOrigin,
          routeMeta,
          eventConfig,
        );
        const routeHtml = replaceMetaInHtml(baseHtml, {
          origin: siteOrigin,
          path: routeMeta.path,
          title: routeMeta.title,
          description: routeMeta.description,
          jsonLd: routeJsonLd,
          noscriptHtml: routeMeta.noscriptHtml,
        });
        fs.writeFileSync(
          path.join(resolvedOutDir, routeMeta.file),
          routeHtml,
          "utf8",
        );
      }
    },
  };
}
