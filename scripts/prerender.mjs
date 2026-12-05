import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const distRoot = path.join(projectRoot, 'dist');
const templatePath = path.join(distRoot, 'index.html');
const fallbackPath = path.join(distRoot, '404.html');
let routeCount = 0;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;',
  })[character]);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function setMeta(html, attribute, key, content) {
  const escapedKey = escapeRegExp(key);
  const pattern = new RegExp(
    `<meta\\b(?=[^>]*\\b${attribute}=["']${escapedKey}["'])[^>]*>`,
    'i',
  );
  const tag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', `  ${tag}\n  </head>`);
}

function removeMeta(html, attribute, key) {
  const escapedKey = escapeRegExp(key);
  const pattern = new RegExp(
    `<meta\\b(?=[^>]*\\b${attribute}=["']${escapedKey}["'])[^>]*>\\s*`,
    'gi',
  );
  return html.replace(pattern, '');
}

function setDocumentLanguage(html, metadata) {
  return html.replace(
    /<html\b[^>]*>/i,
    `<html lang="${metadata.language}" dir="${metadata.direction}" data-language="${metadata.language}">`,
  );
}

function setHeadMetadata(template, metadata) {
  let html = setDocumentLanguage(template, metadata);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(metadata.title)}</title>`);
  html = setMeta(html, 'name', 'description', metadata.description);
  html = setMeta(html, 'name', 'robots', metadata.noindex ? 'noindex, follow' : 'index, follow');
  html = setMeta(html, 'property', 'og:type', 'website');
  html = setMeta(html, 'property', 'og:title', metadata.title);
  html = setMeta(html, 'property', 'og:description', metadata.description);
  html = setMeta(html, 'property', 'og:locale', metadata.locale);
  html = setMeta(html, 'property', 'og:site_name', metadata.siteName);
  html = setMeta(html, 'name', 'twitter:card', metadata.socialImage ? 'summary_large_image' : 'summary');
  html = setMeta(html, 'name', 'twitter:title', metadata.title);
  html = setMeta(html, 'name', 'twitter:description', metadata.description);
  if (metadata.socialImage) {
    html = setMeta(html, 'property', 'og:image', metadata.socialImage);
    html = setMeta(html, 'property', 'og:image:width', '1200');
    html = setMeta(html, 'property', 'og:image:height', '630');
    html = setMeta(html, 'property', 'og:image:alt', metadata.socialImageAlt);
    html = setMeta(html, 'name', 'twitter:image', metadata.socialImage);
    html = setMeta(html, 'name', 'twitter:image:alt', metadata.socialImageAlt);
  } else {
    html = removeMeta(html, 'property', 'og:image');
    html = removeMeta(html, 'property', 'og:image:width');
    html = removeMeta(html, 'property', 'og:image:height');
    html = removeMeta(html, 'property', 'og:image:alt');
    html = removeMeta(html, 'name', 'twitter:image');
    html = removeMeta(html, 'name', 'twitter:image:alt');
  }

  html = metadata.canonical
    ? setMeta(html, 'property', 'og:url', metadata.canonical)
    : removeMeta(html, 'property', 'og:url');
  html = metadata.alternateLocale
    ? setMeta(html, 'property', 'og:locale:alternate', metadata.alternateLocale)
    : removeMeta(html, 'property', 'og:locale:alternate');

  html = html.replace(
    /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>\s*/gi,
    '',
  ).replace(
    /<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=["'])[^>]*>\s*/gi,
    '',
  );

  const links = [];
  if (metadata.canonical) {
    links.push(`<link rel="canonical" href="${escapeHtml(metadata.canonical)}" />`);
    metadata.alternates.forEach(({ language, url }) => {
      links.push(`<link rel="alternate" hreflang="${language}" href="${escapeHtml(url)}" />`);
    });
  }
  if (links.length > 0) {
    html = html.replace('</head>', `  ${links.join('\n  ')}\n  </head>`);
  }
  html = html.replace(
    /<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>\s*/gi,
    '',
  );
  if (metadata.structuredData) {
    const jsonLd = JSON.stringify(metadata.structuredData).replace(/</g, '\\u003c');
    html = html.replace(
      '</head>',
      `  <script type="application/ld+json">${jsonLd}</script>\n  </head>`,
    );
  }
  return html;
}

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  }));
  return nested.flat();
}

async function rewriteSourceAssetUrls(html, outputFiles, basePath) {
  const escapedBasePath = escapeRegExp(basePath);
  const sourceAssetPattern = new RegExp(
    `${escapedBasePath}src/assets/([^"'\\x60\\s)]+)`,
    'g',
  );
  const sourceAssets = [...new Set([...html.matchAll(sourceAssetPattern)].map((match) => match[1]))];

  for (const sourceAsset of sourceAssets) {
    const sourceName = path.posix.basename(sourceAsset);
    const extension = path.posix.extname(sourceName);
    const stem = sourceName.slice(0, -extension.length);
    const matchingFiles = outputFiles.filter((file) => {
      const outputName = path.basename(file);
      return outputName.startsWith(`${stem}-`) && path.extname(outputName) === extension;
    });

    if (matchingFiles.length !== 1) {
      throw new Error(
        `Expected one built asset for "${sourceAsset}", found ${matchingFiles.length}.`,
      );
    }

    const relativeAsset = path.relative(distRoot, matchingFiles[0]).split(path.sep).join('/');
    html = html.replaceAll(
      `${basePath}src/assets/${sourceAsset}`,
      `${basePath}${relativeAsset}`,
    );
  }

  return html;
}

function routeOutputPaths(pathname) {
  if (pathname === '/') return ['index.html'];
  const routePath = pathname.replace(/^\/+|\/+$/g, '');
  return [`${routePath}/index.html`, `${routePath}.html`];
}

async function writeRoute(pathname, html) {
  await Promise.all(routeOutputPaths(pathname).map(async (relativePath) => {
    const outputPath = path.join(distRoot, relativePath);
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html, 'utf8');
  }));
}

const vite = await createServer({
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
});
let fallbackHtml;

try {
  const [{ BASE_URL, renderPublicPath }, { PUBLIC_PAGE_PATHS }, { getLocalizedPath, getPageMetadata }, { SITE_URL }] = await Promise.all([
    vite.ssrLoadModule('/src/seo/prerenderEntry.jsx'),
    vite.ssrLoadModule('/src/routes/publicRouteDefinitions.js'),
    vite.ssrLoadModule('/src/seo/pageMetadata.js'),
    vite.ssrLoadModule('/src/data/portfolioData.js'),
  ]);
  const basePath = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  const template = await readFile(templatePath, 'utf8');
  const outputFiles = await listFiles(path.join(distRoot, 'assets'));
  const sitemapEntries = [];

  for (const language of ['en', 'ar']) {
    for (const pagePath of PUBLIC_PAGE_PATHS) {
      const localizedPath = getLocalizedPath(pagePath, language);
      const metadata = getPageMetadata(localizedPath, language);
      const markup = await renderPublicPath(localizedPath);
      let html = setHeadMetadata(template, metadata);
      const rootPattern = /<div id="root"><\/div>/;
      if (!rootPattern.test(html)) throw new Error('The Vite HTML template is missing its empty root element.');
      html = html.replace(
        rootPattern,
        `<div id="root" data-prerendered-path="${escapeHtml(localizedPath)}">${markup}</div>`,
      );
      html = await rewriteSourceAssetUrls(html, outputFiles, basePath);
      await writeRoute(localizedPath, html);
      sitemapEntries.push(metadata);
      routeCount += 1;
    }
  }
  const fallbackTemplate = await readFile(fallbackPath, 'utf8');
  fallbackHtml = setHeadMetadata(
    fallbackTemplate,
    getPageMetadata('/__not-found__', 'en'),
  ).replace(/<div id="root"[^>]*><\/div>/, '<div id="root"></div>');

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...sitemapEntries.map((metadata) => [
      '  <url>',
      `    <loc>${escapeXml(metadata.canonical)}</loc>`,
      ...metadata.alternates.map(({ language, url }) => (
        `    <xhtml:link rel="alternate" hreflang="${escapeXml(language)}" href="${escapeXml(url)}" />`
      )),
      '  </url>',
    ].join('\n')),
    '</urlset>',
    '',
  ].join('\n');
  const sitePath = new URL(SITE_URL).pathname;
  const robots = [
    'User-agent: *',
    `Allow: ${sitePath.endsWith('/') ? sitePath : `${sitePath}/`}`,
    `Sitemap: ${new URL('sitemap.xml', SITE_URL).href}`,
    '',
  ].join('\n');
  await Promise.all([
    writeFile(path.join(distRoot, 'sitemap.xml'), sitemap, 'utf8'),
    writeFile(path.join(distRoot, 'robots.txt'), robots, 'utf8'),
  ]);
} finally {
  await vite.close();
}

await writeFile(fallbackPath, fallbackHtml, 'utf8');

console.log(`Prerendered ${routeCount} language routes.`);
