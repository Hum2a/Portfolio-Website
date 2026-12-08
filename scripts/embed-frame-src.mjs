/**
 * frame-src origins for project live-site iframes.
 *
 * The portfolio CSP lives in a meta tag in index.html. Vite's embed-frame-src
 * plugin appends every embeddable liveUrl origin at build (and dev) time.
 * `node scripts/embed-frame-src.mjs --check` fails the build if a built HTML
 * shell does not carry exactly that directive.
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PROJECTS_PATH = join(ROOT, 'src', 'config', 'projects.json');
const SOURCE_HTML = join(ROOT, 'index.html');
const BUILD_DIR = join(ROOT, 'build');

const CSP_META_RE =
  /<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"\s*\/?>/i;

/** Sources we will never add. Pre-existing wildcards in index.html stay as they are. */
const REJECTED_SOURCES = new Set(['*', 'https:', 'http:', 'https://*', 'http://*']);

export function embeddableLiveOrigins(projects) {
  const origins = new Set();
  for (const project of projects || []) {
    if (project.embeddable !== true || !project.liveUrl) continue;
    let url;
    try {
      url = new URL(project.liveUrl);
    } catch {
      throw new Error(
        `embeddable project "${project.id}" has an invalid liveUrl: ${project.liveUrl}`
      );
    }
    if (url.protocol !== 'https:') {
      throw new Error(
        `embeddable project "${project.id}" liveUrl must use https: (${project.liveUrl})`
      );
    }
    if (url.username || url.password) {
      throw new Error(
        `embeddable project "${project.id}" liveUrl must not include credentials`
      );
    }
    if (!url.hostname || url.hostname.includes('*') || url.origin.includes('*')) {
      throw new Error(
        `embeddable project "${project.id}" liveUrl origin must be a concrete host (${project.liveUrl})`
      );
    }
    origins.add(url.origin);
  }
  return [...origins].sort();
}

export function loadEmbeddableLiveOrigins(
  projectsPath = PROJECTS_PATH
) {
  const data = JSON.parse(readFileSync(projectsPath, 'utf8'));
  return embeddableLiveOrigins(data.projects);
}

function splitDirectives(csp) {
  const parts = csp
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean);
  const idx = parts.findIndex((part) => part === 'frame-src' || part.startsWith('frame-src '));
  if (idx < 0) {
    throw new Error('Content-Security-Policy has no frame-src directive');
  }
  return { parts, idx };
}

/**
 * Append concrete https origins to frame-src. Every other directive is unchanged.
 * @param {string} csp
 * @param {string[]} origins
 */
export function applyEmbedFrameSrc(csp, origins) {
  const { parts, idx } = splitDirectives(csp);
  const tokens = parts[idx].split(/\s+/);
  const sources = tokens.slice(1);
  for (const origin of origins) {
    if (
      REJECTED_SOURCES.has(origin) ||
      origin.includes('*') ||
      !/^https:\/\/[^/\s]+$/.test(origin)
    ) {
      throw new Error(`refusing frame-src source "${origin}"`);
    }
    if (!sources.includes(origin)) sources.push(origin);
  }
  parts[idx] = ['frame-src', ...sources].join(' ');
  return `${parts.join('; ')};`;
}

export function readCspMeta(html) {
  const match = html.match(CSP_META_RE);
  if (!match) throw new Error('HTML is missing the Content-Security-Policy meta tag');
  return match[1];
}

function expectedCsp() {
  const source = readCspMeta(readFileSync(SOURCE_HTML, 'utf8'));
  return applyEmbedFrameSrc(source, loadEmbeddableLiveOrigins());
}

function walkIndexHtml(dir, files = []) {
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkIndexHtml(full, files);
    else if (entry.isFile() && entry.name === 'index.html') files.push(full);
  }
  return files;
}

export function selfTest() {
  const source = readCspMeta(readFileSync(SOURCE_HTML, 'utf8'));
  const unchanged = applyEmbedFrameSrc(source, []);
  if (normalizeCsp(unchanged) !== normalizeCsp(source)) {
    throw new Error('applyEmbedFrameSrc changed the CSP when given no origins');
  }
  const { parts: before } = splitDirectives(normalizeCsp(source));
  const origins = loadEmbeddableLiveOrigins();
  if (!origins.includes('https://bombaclart.humza.website')) {
    throw new Error('expected https://bombaclart.humza.website from projects.json');
  }
  if (!origins.includes('https://stockfish.humza.website')) {
    throw new Error('expected https://stockfish.humza.website from projects.json');
  }
  const next = applyEmbedFrameSrc(source, origins);
  const { parts: after } = splitDirectives(next);
  if (before.length !== after.length) {
    throw new Error('frame-src update changed the number of CSP directives');
  }
  for (let i = 0; i < before.length; i += 1) {
    if (before[i].startsWith('frame-src')) continue;
    if (before[i] !== after[i]) {
      throw new Error(`directive changed: "${before[i]}" → "${after[i]}"`);
    }
  }
  const frame = after.find((part) => part.startsWith('frame-src'));
  for (const origin of origins) {
    if (!frame.split(/\s+/).includes(origin)) {
      throw new Error(`frame-src is missing ${origin}`);
    }
  }
  const tokens = frame.split(/\s+/).slice(1);
  for (const token of tokens) {
    if (REJECTED_SOURCES.has(token)) {
      throw new Error(`frame-src contains forbidden source ${token}`);
    }
  }
  let threw = false;
  try {
    applyEmbedFrameSrc(source, ['*']);
  } catch {
    threw = true;
  }
  if (!threw) throw new Error('wildcard frame-src source was accepted');
  console.log(`embed frame-src self-test ok (${origins.length} origins)`);
  return origins;
}

function normalizeCsp(csp) {
  return `${splitDirectives(csp).parts.join('; ')};`;
}

export function checkBuiltHtml() {
  const origins = selfTest();
  const expected = expectedCsp();
  const files = walkIndexHtml(BUILD_DIR).filter((file) => statSync(file).isFile());
  if (files.length === 0) {
    throw new Error(`no index.html under ${BUILD_DIR} — run vite build first`);
  }
  const missing = [];
  for (const file of files) {
    const csp = readCspMeta(readFileSync(file, 'utf8'));
    if (normalizeCsp(csp) !== normalizeCsp(expected)) {
      missing.push(file);
    }
  }
  if (missing.length) {
    throw new Error(
      `frame-src does not match embeddable liveUrl origins in ${missing.length} file(s), e.g. ${missing[0]}`
    );
  }
  console.log(
    `frame-src check ok (${files.length} HTML shells, ${origins.join(', ')})`
  );
}

const isDirect =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirect) {
  const check = process.argv.includes('--check');
  const testOnly = process.argv.includes('--self-test');
  try {
    if (check) checkBuiltHtml();
    else if (testOnly) selfTest();
    else {
      console.log(loadEmbeddableLiveOrigins().join('\n'));
    }
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
