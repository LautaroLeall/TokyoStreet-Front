import fs from "node:fs";
import path from "node:path";
import { EVENT_CONFIG } from "@/content/event.config";

const FRONTEND_ROOT = path.resolve(__dirname, "../..");
const BACKEND_ROOT = path.resolve(FRONTEND_ROOT, "../Backend");
const SRC_ROOT = path.join(FRONTEND_ROOT, "src");
const PUBLIC_ROOT = path.join(FRONTEND_ROOT, "public");

function walkFiles(
  dir,
  ignoreDirs = new Set(["node_modules", "dist", ".git"]),
) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, ignoreDirs));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

describe("Auditoría Integral de Producción — SEO, Rapidez, Activos, Limpieza y Seguridad", () => {
  describe("1. SEO Técnico, Open Graph, Schema.org y Crawlability", () => {
    const html = fs.readFileSync(
      path.join(FRONTEND_ROOT, "index.html"),
      "utf8",
    );

    it("define idioma es-AR, viewport responsive, título y meta description óptimos", () => {
      expect(html).toContain('<html lang="es-AR">');
      expect(html).toContain('name="viewport"');
      const titleMatch = html.match(/<title>([^<]+)<\/title>/);
      expect(titleMatch?.[1].length).toBeGreaterThanOrEqual(30);
      expect(titleMatch?.[1].length).toBeLessThanOrEqual(80);

      const descMatch = html.match(
        /<meta name="description"\s+content="([^"]+)"/,
      );
      expect(descMatch?.[1].length).toBeGreaterThanOrEqual(100);
      expect(html).toContain('name="geo.region" content="AR-T"');
      expect(html).toContain(
        '<link rel="preconnect" href="https://eppbynkygdbjqtrvnxyh.supabase.co" crossorigin />',
      );
      expect(html).toContain("<noscript>");
    });

    it("apunta canonical, Open Graph y Twitter Cards con URLs absolutas a https://tokyo-street-3va.vercel.app", () => {
      expect(html).toContain(
        '<link rel="canonical" href="https://tokyo-street-3va.vercel.app/" />',
      );
      expect(html).toContain(
        'property="og:url" content="https://tokyo-street-3va.vercel.app/"',
      );
      expect(html).toContain(
        'property="og:image" content="https://tokyo-street-3va.vercel.app/og-tokyo-street.jpg"',
      );
      expect(html).toContain(
        'name="twitter:image" content="https://tokyo-street-3va.vercel.app/og-tokyo-street.jpg"',
      );
      expect(html).not.toContain("tokyostreet.com.ar");
    });

    it("contiene JSON-LD Schema.org Festival válido y parseable con ofertas vigentes", () => {
      const ldMatch = html.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      );
      expect(ldMatch).not.toBeNull();
      const jsonLd = JSON.parse(ldMatch[1]);
      expect(jsonLd["@type"]).toBe("Festival");
      expect(jsonLd.startDate).toBe("2026-12-13T13:00:00-03:00");
      expect(jsonLd.location.name).toBe("Club Sportivo Floresta");
      expect(Array.isArray(jsonLd.offers)).toBe(true);
      expect(jsonLd.offers.map((o) => o.price)).toEqual(["6500", "8000", "0"]);
      expect(jsonLd.offers[0].url).toBe(
        "https://tokyo-street-3va.vercel.app/#entradas",
      );
      expect(jsonLd.image[0]).toBe(
        "https://tokyo-street-3va.vercel.app/og-tokyo-street.jpg",
      );
      expect(html).not.toMatch(/akarumi/i);
    });

    it("robots.txt, sitemap.xml y site.webmanifest están alineados a producción y bloquean rutas privadas", () => {
      const robots = fs.readFileSync(
        path.join(PUBLIC_ROOT, "robots.txt"),
        "utf8",
      );
      expect(robots).toContain("Disallow: /stand");
      expect(robots).toContain("Disallow: /org");
      expect(robots).toContain("Disallow: /s/");
      expect(robots).toContain(
        "Sitemap: https://tokyo-street-3va.vercel.app/sitemap.xml",
      );

      const sitemap = fs.readFileSync(
        path.join(PUBLIC_ROOT, "sitemap.xml"),
        "utf8",
      );
      expect(sitemap).toContain(
        "<loc>https://tokyo-street-3va.vercel.app/</loc>",
      );
      expect(sitemap).toContain(
        "<loc>https://tokyo-street-3va.vercel.app/pasaporte</loc>",
      );
      expect(sitemap).not.toContain("tokyostreet.com.ar");

      const manifest = JSON.parse(
        fs.readFileSync(path.join(PUBLIC_ROOT, "site.webmanifest"), "utf8"),
      );
      expect(manifest.short_name).toBe("Tokyo Street");
      expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe("2. Integridad de Activos, Contenido (10 Figuras / 5 Concursos) y Presupuesto de Rapidez", () => {
    it("todas las imágenes críticas y de event.config.js existen físicamente y respetan presupuesto WebP", () => {
      const criticalAssets = [
        "/og-tokyo-street.jpg",
        "/favicon.svg",
        "/favicon-32x32.png",
        "/apple-touch-icon.png",
        "/icon-512.png",
        "/brand/logo-tokyo-street-3ra.webp",
        "/brand/logo-header.webp",
        "/brand/hero-set.webp",
      ];

      for (const rel of criticalAssets) {
        const abs = path.join(PUBLIC_ROOT, rel.replace(/^\//, ""));
        expect(fs.existsSync(abs), `Falta activo crítico: ${rel}`).toBe(true);
      }

      const logoSizeKb =
        fs.statSync(path.join(PUBLIC_ROOT, "brand/logo-tokyo-street-3ra.webp"))
          .size / 1024;
      expect(logoSizeKb).toBeLessThanOrEqual(100);

      expect(EVENT_CONFIG.lineup.members).toHaveLength(10);
      expect(
        EVENT_CONFIG.lineup.members.some((p) =>
          p.name.includes("Martín Cancino"),
        ),
      ).toBe(true);
      expect(EVENT_CONFIG.contests.items).toHaveLength(5);

      for (const person of EVENT_CONFIG.lineup.members) {
        const abs = path.join(PUBLIC_ROOT, person.image.replace(/^\//, ""));
        expect(fs.existsSync(abs), `Falta foto lineup: ${person.image}`).toBe(
          true,
        );
        expect(person.image.endsWith(".webp")).toBe(true);
        const kb = fs.statSync(abs).size / 1024;
        expect(kb, `${person.image} supera 250 KB`).toBeLessThanOrEqual(250);
      }

      for (const photo of EVENT_CONFIG.gallery.items) {
        const abs = path.join(PUBLIC_ROOT, photo.src.replace(/^\//, ""));
        expect(fs.existsSync(abs), `Falta foto galería: ${photo.src}`).toBe(
          true,
        );
        expect(photo.src.endsWith(".webp")).toBe(true);
        const kb = fs.statSync(abs).size / 1024;
        expect(kb, `${photo.src} supera 150 KB`).toBeLessThanOrEqual(150);
      }

      expect(EVENT_CONFIG.schedule.blocks).toHaveLength(13);
      expect(EVENT_CONFIG.giveaways.items).toHaveLength(3);

      const promoFiles = [
        EVENT_CONFIG.schedule.flyer.src,
        ...EVENT_CONFIG.giveaways.items.flatMap((g) =>
          g.images.map((img) => img.src),
        ),
      ];
      expect(promoFiles).toHaveLength(5);
      for (const rel of promoFiles) {
        const abs = path.join(PUBLIC_ROOT, rel.replace(/^\//, ""));
        expect(fs.existsSync(abs), `Falta flyer promo: ${rel}`).toBe(true);
        expect(rel.endsWith(".webp")).toBe(true);
        const kb = fs.statSync(abs).size / 1024;
        expect(kb, `${rel} supera 200 KB`).toBeLessThanOrEqual(200);
      }
    });

    it("vercel.json incluye rewrites SPA sin conflicto cleanUrls, caché inmutable, HSTS y X-Robots-Tag solo en rutas privadas", () => {
      const vercel = JSON.parse(
        fs.readFileSync(path.join(FRONTEND_ROOT, "vercel.json"), "utf8"),
      );
      expect(vercel.cleanUrls).not.toBe(true);
      expect(vercel.trailingSlash).toBe(false);
      expect(vercel.rewrites).toContainEqual({
        source: "/pasaporte",
        destination: "/pasaporte.html",
      });
      expect(vercel.rewrites).toContainEqual({
        source: "/bases",
        destination: "/bases.html",
      });
      expect(vercel.rewrites).toContainEqual({
        source: "/privacidad",
        destination: "/privacidad.html",
      });
      expect(vercel.rewrites[vercel.rewrites.length - 1]).toEqual({
        source: "/(.*)",
        destination: "/index.html",
      });

      const noIndexRules = vercel.headers.filter((h) =>
        h.headers.some((item) => item.key === "X-Robots-Tag"),
      );
      const noIndexSources = noIndexRules.map((h) => h.source);
      expect(noIndexSources).toContain("/org");
      expect(noIndexSources).toContain("/stand");
      expect(noIndexSources).toContain("/s/(.*)");
      for (const src of noIndexSources) {
        expect(src).not.toMatch(/\/\(.*\|s\)\(\.\*\)/);
      }

      const headerKeys = vercel.headers.flatMap((h) =>
        h.headers.map((item) => item.key),
      );
      expect(headerKeys).toContain("Cache-Control");
      expect(headerKeys).toContain("X-Robots-Tag");
      expect(headerKeys).toContain("Strict-Transport-Security");
      expect(headerKeys).toContain("X-Content-Type-Options");
      expect(headerKeys).toContain("X-Frame-Options");
      expect(headerKeys).toContain("Permissions-Policy");
    });

    it("el build automático (viteSeoPlugin) genera @graph Rich Snippets, Google Image Sitemap, llms.txt y HTML prerrenderizado por ruta", () => {
      const distRoot = path.join(FRONTEND_ROOT, "dist");
      if (!fs.existsSync(distRoot)) return;

      const distHome = fs.readFileSync(
        path.join(distRoot, "index.html"),
        "utf8",
      );
      const ldMatch = distHome.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      );
      expect(ldMatch).not.toBeNull();
      const graphObj = JSON.parse(ldMatch[1]);
      const types = graphObj["@graph"].map((n) => n["@type"]);
      expect(types).toContain("Organization");
      expect(types).toContain("WebSite");
      expect(types).toContain("Festival");
      expect(types).toContain("FAQPage");
      expect(types).toContain("BreadcrumbList");

      const festivalNode = graphObj["@graph"].find(
        (n) => n["@type"] === "Festival",
      );
      expect(festivalNode.performer).toHaveLength(10);
      expect(festivalNode.offers).toHaveLength(3);
      expect(festivalNode.offers.map((o) => o.price)).toEqual([
        "6500",
        "8000",
        "0",
      ]);
      expect(festivalNode.subEvent).toHaveLength(13);
      expect(festivalNode.location.geo["@type"]).toBe("GeoCoordinates");

      const faqNode = graphObj["@graph"].find((n) => n["@type"] === "FAQPage");
      expect(faqNode.mainEntity.length).toBeGreaterThanOrEqual(9);

      const distSitemap = fs.readFileSync(
        path.join(distRoot, "sitemap.xml"),
        "utf8",
      );
      expect(distSitemap).toContain(
        'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"',
      );
      expect(distSitemap).toContain("jurado-dibujo-martin.webp");
      expect(distSitemap).toContain("cronograma-oficial.webp");
      expect(distSitemap).toContain("sorteo-beruluv-1.webp");

      const distLlms = fs.readFileSync(path.join(distRoot, "llms.txt"), "utf8");
      expect(distLlms).toContain("Tokyo Street");
      expect(distLlms).toContain("Martín Cancino");
      expect(distLlms).not.toContain("undefined");
      expect(distLlms).not.toMatch(/akarumi/i);
      expect(distLlms).toContain("$150.000");
      expect(distLlms).toContain("$6.500");
      expect(distLlms).toContain("$8.000");
      expect(distLlms).toContain("CUD");
      expect(distLlms).toContain("Show Vocaloid");
      expect(distLlms).toContain("@beruluv");
      expect(distLlms).toContain("@moogalactico");
      expect(distLlms).toContain("@tarjetacredimas");

      for (const route of [
        { file: "pasaporte.html", path: "/pasaporte", mustInclude: "HowTo" },
        {
          file: "bases.html",
          path: "/bases",
          mustInclude: "Bases y Condiciones",
        },
        {
          file: "privacidad.html",
          path: "/privacidad",
          mustInclude: "Aviso de Privacidad",
        },
      ]) {
        const abs = path.join(distRoot, route.file);
        expect(
          fs.existsSync(abs),
          `Falta HTML prerrenderizado: ${route.file}`,
        ).toBe(true);
        const routeHtml = fs.readFileSync(abs, "utf8");
        expect(routeHtml).toContain(
          `<link rel="canonical" href="https://tokyo-street-3va.vercel.app${route.path}" />`,
        );
        expect(routeHtml).toContain(
          `property="og:url" content="https://tokyo-street-3va.vercel.app${route.path}"`,
        );
        expect(routeHtml).toContain(route.mustInclude);
      }
    });
  });

  describe("3. Limpieza Total (0% Mocks, 0 Emojis, 0 Secretos en Frontend, Migraciones Backend)", () => {
    it("no existe mockEventStore.js ni referencias a mocks/demos en src/", () => {
      expect(
        fs.existsSync(path.join(SRC_ROOT, "services/mockEventStore.js")),
      ).toBe(false);

      const sourceFiles = walkFiles(SRC_ROOT).filter(
        (f) => !f.includes(`${path.sep}__tests__${path.sep}`),
      );
      const forbiddenPattern =
        /mockEventStore|ts_mock_|is_mock|demo123456|onDemoLogin|onQuickDemoLogin|handleDemoOrgLogin|quickDemoLogin|simulateClientScan|onSimulateScan|getLocalAnalytics/;

      for (const file of sourceFiles) {
        const content = fs.readFileSync(file, "utf8");
        expect(
          forbiddenPattern.test(content),
          `Referencia mock prohibida en ${path.relative(FRONTEND_ROOT, file)}`,
        ).toBe(false);
      }
    });

    it("no existen secretos de backend (sb_secret_ / service_role) en ningún archivo trackeado del Frontend", () => {
      const sourceFiles = walkFiles(SRC_ROOT);
      for (const file of sourceFiles) {
        if (file.endsWith("seoAndProductionAudit.test.js")) continue;
        const content = fs.readFileSync(file, "utf8");
        expect(
          /sb_secret_|SUPABASE_SECRET_KEY|SUPABASE_SERVICE_ROLE_KEY/.test(
            content,
          ),
          `Secreto de servidor detectado en ${path.relative(FRONTEND_ROOT, file)}`,
        ).toBe(false);
      }
    });

    it("no existen referencias residuales a Akarumi Yume ni venta de entradas virtuales", () => {
      const filesToAudit = [
        ...walkFiles(SRC_ROOT).filter(
          (f) => !f.includes(`${path.sep}__tests__${path.sep}`),
        ),
        path.join(FRONTEND_ROOT, "index.html"),
        path.join(FRONTEND_ROOT, "scripts/viteSeoPlugin.js"),
        path.join(FRONTEND_ROOT, "README.md"),
      ];

      for (const file of filesToAudit) {
        const content = fs.readFileSync(file, "utf8");
        expect(
          /akarumi|tickets\.online|tickets\.physical/i.test(content),
          `Referencia obsoleta detectada en ${path.relative(FRONTEND_ROOT, file)}`,
        ).toBe(false);
      }
    });

    it("mantiene 0 emojis en el código fuente de src/", () => {
      const sourceFiles = walkFiles(SRC_ROOT).filter(
        (f) => !f.includes(`${path.sep}__tests__${path.sep}`),
      );
      const emojiRegex = /\p{Emoji_Presentation}/u;
      for (const file of sourceFiles) {
        const content = fs.readFileSync(file, "utf8");
        expect(
          emojiRegex.test(content),
          `Emoji detectado en ${path.relative(FRONTEND_ROOT, file)}`,
        ).toBe(false);
      }
    });

    it("el Backend tiene exactamente las 5 migraciones SQL limpias y 0 archivos seed.sql", () => {
      expect(fs.existsSync(path.join(BACKEND_ROOT, "supabase/seed.sql"))).toBe(
        false,
      );
      const migrationsDir = path.join(BACKEND_ROOT, "supabase/migrations");
      const sqlFiles = fs
        .readdirSync(migrationsDir)
        .filter((f) => f.endsWith(".sql"))
        .sort();
      expect(sqlFiles).toEqual([
        "20261109000001_schema_base.sql",
        "20261109000002_participant_functions.sql",
        "20261109000003_stand_functions.sql",
        "20261109000004_org_functions.sql",
        "20261109000005_security_rls.sql",
      ]);

      const schemaSql = fs.readFileSync(
        path.join(migrationsDir, "20261109000001_schema_base.sql"),
        "utf8",
      );
      expect(schemaSql).toContain("public.site_visits");
      expect(schemaSql).toContain("access_password");
      expect(schemaSql).not.toMatch(/insert\s+into\s+public\.stands/i);
      expect(schemaSql).not.toMatch(/insert\s+into\s+public\.participants/i);

      const partSql = fs.readFileSync(
        path.join(migrationsDir, "20261109000002_participant_functions.sql"),
        "utf8",
      );
      expect(partSql).toContain("passport_already_complete");
      expect(partSql).toContain("prize_cap_reached");

      const standSql = fs.readFileSync(
        path.join(migrationsDir, "20261109000003_stand_functions.sql"),
        "utf8",
      );
      expect(standSql).toContain("passport_already_complete");
      expect(standSql).toContain("prize_cap_reached");
      expect(standSql).toContain("for update");

      const rlsSql = fs.readFileSync(
        path.join(migrationsDir, "20261109000005_security_rls.sql"),
        "utf8",
      );
      expect(rlsSql).toContain(
        "grant all on all tables in schema public to service_role",
      );
      expect(rlsSql).toContain("stands_read_org_only");
    });

    it("0 clases Tailwind CSS ignoradas/fantasma en el CSS compilado de producción", () => {
      const distAssets = path.join(FRONTEND_ROOT, "dist/assets");
      if (!fs.existsSync(distAssets)) return;

      const cssFile = fs
        .readdirSync(distAssets)
        .find((f) => f.endsWith(".css"));
      expect(cssFile).toBeTruthy();
      const css = fs.readFileSync(path.join(distAssets, cssFile), "utf8");

      const sourceFiles = walkFiles(SRC_ROOT).filter(
        (f) => !f.includes(`${path.sep}__tests__${path.sep}`),
      );
      const tokenRe =
        /\b(?:(?:sm|md|lg|xl|2xl|hover|focus|focus-within|active|disabled|group-hover|min-\[\d+px\]):)*(?:(?:text|bg|border|ring|from|via|to|fill|stroke|divide)-danger(?:\/\d+)?|(?:h|w|p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|gap|space-y|space-x)-(?:13|15|17|18|19|21|22|23|25|26|27|29|30|31|33|34|35)|(?:text|bg|border|ring|from|via|to|divide)-[a-z]+(?:-\d+)?\/(?!0\b|5\b|10\b|15\b|20\b|25\b|30\b|35\b|40\b|45\b|50\b|55\b|60\b|65\b|70\b|75\b|80\b|85\b|90\b|95\b|100\b)\d+)\b/g;

      const missing = [];
      for (const file of sourceFiles) {
        const txt = fs.readFileSync(file, "utf8");
        for (const m of txt.match(tokenRe) || []) {
          const esc = m.replace(/[:/[\]]/g, (c) => `\\${c}`);
          if (!css.includes(`.${esc}`)) {
            missing.push(`${m} (${path.relative(FRONTEND_ROOT, file)})`);
          }
        }
      }
      expect(missing).toEqual([]);
    });

    it("la documentación de Frontend y Backend existe y está sincronizada con producción", () => {
      const frontReadme = fs.readFileSync(
        path.join(FRONTEND_ROOT, "README.md"),
        "utf8",
      );
      expect(frontReadme).toContain("https://tokyo-street-3va.vercel.app");
      expect(frontReadme).toContain("Martín Cancino");
      expect(frontReadme).toContain("check:prod");

      const backReadme = fs.readFileSync(
        path.join(BACKEND_ROOT, "README.md"),
        "utf8",
      );
      expect(backReadme).toContain("eppbynkygdbjqtrvnxyh");
      expect(backReadme).toContain("site_visits");
      expect(backReadme).not.toContain("seed.sql");
    });
  });
});
