import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import { getCanonicalServiceId } from './src/lib/service-ids.mjs';

function normalizeSiteUrl(value) {
  const raw = value || 'https://atakang7.github.io';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, '');
}

function normalizeBasePath(value) {
  const raw = String(value || '/saaprep').trim();
  if (!raw || raw === '/') return '';
  return `/${raw.replace(/^\/+|\/+$/g, '')}`;
}

function stripBasePath(pathname, basePath) {
  if (!basePath) return pathname;
  if (pathname === basePath) return '/';
  if (pathname.startsWith(`${basePath}/`)) return pathname.slice(basePath.length) || '/';
  return pathname;
}

function readJson(relativePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(new URL(relativePath, import.meta.url), 'utf-8'));
  } catch {
    return fallback;
  }
}

function getCanonicalServicePaths() {
  const paths = new Set();
  const topics = readJson('./topic-pages.json', []);
  const taxonomy = readJson('./taxonomy-tree.json', null);

  topics.forEach((topic) => {
    (topic.core_services || []).forEach((service) => {
      paths.add(`/services/${getCanonicalServiceId(service.name)}`);
    });
  });

  (taxonomy?.level_2_and_3?.concepts || []).forEach((concept) => {
    (concept.clusters || []).forEach((cluster) => {
      (cluster.services || []).forEach((serviceName) => {
        paths.add(`/services/${getCanonicalServiceId(serviceName)}`);
      });
    });
  });

  return paths;
}

const siteUrl = normalizeSiteUrl(
  process.env.PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    process.env.URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL
);
const basePath = normalizeBasePath(process.env.PUBLIC_BASE_PATH || process.env.BASE_PATH || '/saaprep');

const canonicalServicePaths = getCanonicalServicePaths();

export default defineConfig({
  site: siteUrl,
  base: basePath || undefined,
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = stripBasePath(new URL(page).pathname.replace(/\/$/, '') || '/', basePath);
        if (pathname.startsWith('/api/')) return false;
        if (pathname.startsWith('/services/')) return canonicalServicePaths.has(pathname);
        return true;
      },
      serialize: (item) => {
        const pathname = new URL(item.url).pathname;
        const isIndexableHub = ['/', '/practice', '/concepts', '/services'].includes(pathname.replace(/\/$/, '') || '/');

        return {
          ...item,
          changefreq: isIndexableHub ? 'weekly' : 'monthly',
          priority: isIndexableHub ? 0.9 : 0.7,
          lastmod: new Date().toISOString()
        };
      }
    })
  ],
  server: {
    port: 4321,
    strictPort: true,
    host: true
  }
});
