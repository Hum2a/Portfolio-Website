#!/usr/bin/env node
/**
 * Refresh src/config/projects.json from GitHub, optional portfolio.json files,
 * and npm. Manual copy is kept unless a field is empty or listed in sync.unlock.
 *
 *   node scripts/sync-projects.mjs
 *   node scripts/sync-projects.mjs --only=imposter,specimen-archive
 *   node scripts/sync-projects.mjs --screenshots
 *   node scripts/sync-projects.mjs --dry-run
 *
 * Auth: GITHUB_TOKEN or GH_TOKEN. Public repos work without a token at a lower
 * rate limit. An optional PORTFOLIO_SYNC_TOKEN in GitHub Actions is the same idea.
 * The script never merges a pull request.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeProject, notablePulls, parseRepoUrl } from './lib/project-sync.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const PROJECTS_PATH = join(ROOT, 'src/config/projects.json');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const screenshots = args.includes('--screenshots');
const onlyArg = args.find((arg) => arg.startsWith('--only='));
const only = onlyArg
  ? new Set(onlyArg.slice('--only='.length).split(',').map((part) => part.trim()).filter(Boolean))
  : null;

function token() {
  if (process.env.PORTFOLIO_SYNC_TOKEN) return process.env.PORTFOLIO_SYNC_TOKEN;
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

const auth = token();

async function github(path) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'humza-portfolio-sync',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (auth) headers.Authorization = `Bearer ${auth}`;
  const response = await fetch(`https://api.github.com${path}`, { headers });
  if (response.status === 404) return null;
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub ${response.status} ${path}: ${text.slice(0, 180)}`);
  }
  return response.json();
}

async function readRepoJson(owner, repo, path) {
  const file = await github(
    `/repos/${owner}/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`
  );
  if (!file || file.type !== 'file' || !file.content) return null;
  const raw = Buffer.from(file.content, 'base64').toString('utf8');
  return JSON.parse(raw);
}

async function npmMeta(name) {
  if (!name) return null;
  const encoded = name.startsWith('@')
    ? `@${encodeURIComponent(name.slice(1))}`
    : encodeURIComponent(name);
  const registryPath = name.startsWith('@')
    ? name.replace('/', '%2F')
    : encodeURIComponent(name);
  try {
    const pkgRes = await fetch(`https://registry.npmjs.org/${registryPath}`);
    if (!pkgRes.ok) return { name, version: null, weeklyDownloads: null };
    const pkg = await pkgRes.json();
    let weeklyDownloads = null;
    try {
      const downloads = await fetch(`https://api.npmjs.org/downloads/point/last-week/${encoded}`);
      if (downloads.ok) {
        const body = await downloads.json();
        weeklyDownloads = typeof body.downloads === 'number' ? body.downloads : null;
      }
    } catch {
      weeklyDownloads = null;
    }
    return {
      name,
      version: pkg['dist-tags']?.latest ?? null,
      weeklyDownloads,
    };
  } catch {
    return { name, version: null, weeklyDownloads: null };
  }
}

async function loadRemote(project) {
  const parsed = parseRepoUrl(project.repoUrl);
  if (!parsed) return { error: 'no github repo URL' };
  const { owner, repo } = parsed;
  const repoPath = `${owner}/${repo}`;
  try {
    const info = await github(`/repos/${owner}/${repo}`);
    if (!info) return { repo: repoPath, error: 'repository not found' };
    let latestRelease = null;
    try {
      const release = await github(`/repos/${owner}/${repo}/releases/latest`);
      if (release) {
        latestRelease = {
          tag: release.tag_name,
          name: release.name,
          publishedAt: release.published_at,
        };
      }
    } catch {
      latestRelease = null;
    }
    const pulls = await github(
      `/repos/${owner}/${repo}/pulls?state=closed&sort=updated&direction=desc&per_page=15`
    );
    const recentPulls = notablePulls(
      (Array.isArray(pulls) ? pulls : []).map((pull) => ({
        number: pull.number,
        title: pull.title,
        mergedAt: pull.merged_at,
      }))
    );
    let portfolio = null;
    try {
      portfolio = await readRepoJson(owner, repo, 'portfolio.json');
    } catch {
      portfolio = null;
    }
    if (!portfolio) {
      try {
        const pkg = await readRepoJson(owner, repo, 'package.json');
        if (pkg?.portfolio && typeof pkg.portfolio === 'object') portfolio = pkg.portfolio;
      } catch {
        portfolio = null;
      }
    }
    const npmName = portfolio?.npm || project.npm || null;
    const npm = await npmMeta(npmName);
    return {
      repo: repoPath,
      portfolio,
      github: {
        description: info.description || '',
        topics: info.topics || [],
        homepage: typeof info.homepage === 'string' ? info.homepage : '',
        defaultBranch: info.default_branch,
        lastPush: info.pushed_at,
        latestRelease,
        recentPulls,
      },
      npm,
      syncedAt: new Date().toISOString(),
    };
  } catch (error) {
    return { repo: repoPath, error: error.message };
  }
}

function imageFolder(project) {
  const image = project.caseStudy?.sections?.[0]?.image;
  if (typeof image === 'string') {
    const match = image.match(/^\/images\/([^/]+)\//);
    if (match) return match[1];
  }
  return null;
}

function looksLikeChallenge(probe) {
  const title = (probe.title || '').toLowerCase();
  const text = (probe.text || '').toLowerCase();
  return (
    title.includes('just a moment') ||
    title.includes('attention required') ||
    text.includes('verify you are human') ||
    text.includes('cf-browser-verification')
  );
}

async function captureScreenshots(projects) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({
    args: ['--disable-blink-features=AutomationControlled'],
  });
  const shared = {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    locale: 'en-GB',
    serviceWorkers: 'block',
  };
  const desktop = await browser.newContext({
    ...shared,
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
  });
  const mobile = await browser.newContext({
    ...shared,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  for (const context of [desktop, mobile]) {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
    });
  }
  const saved = [];
  for (const project of projects) {
    if (!project.liveUrl || project.status === 'deploying') continue;
    const folder = imageFolder(project);
    if (!folder) continue;
    const dir = join(ROOT, 'public/images', folder);
    mkdirSync(dir, { recursive: true });
    const detail = args.includes('--detail');
    const targets = [
      [desktop, join(dir, 'hero.png'), false],
      [mobile, join(dir, 'hero-mobile.png'), false],
    ];
    if (detail) targets.push([desktop, join(dir, 'detail.png'), true]);
    for (const [context, file, scrolled] of targets) {
      const page = await context.newPage();
      try {
        await page.goto(project.liveUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await page.waitForTimeout(8000);
        const probe = await page
          .evaluate(() => ({
            title: document.title,
            text: document.body ? document.body.innerText.slice(0, 240) : '',
          }))
          .catch(() => ({ title: '', text: '' }));
        if (looksLikeChallenge(probe)) {
          console.warn(`screenshot skipped ${project.id} (${file}): bot challenge`);
          continue;
        }
        if (scrolled) {
          await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.9)));
          await page.waitForTimeout(800);
        }
        await page.screenshot({ path: file, fullPage: false, timeout: 20000 });
        saved.push(file);
        console.log(`screenshot ${project.id} -> ${file}`);
      } catch (error) {
        console.warn(`screenshot failed ${project.id}: ${error.message.split('\n')[0]}`);
      } finally {
        await page.close().catch(() => {});
      }
    }
  }
  await browser.close();
  return saved;
}

async function main() {
  const catalogue = JSON.parse(readFileSync(PROJECTS_PATH, 'utf8'));
  const summary = [];
  for (const project of catalogue.projects) {
    if (only && !only.has(project.id)) continue;
    if (!parseRepoUrl(project.repoUrl)) continue;
    const remote = await loadRemote(project);
    if (remote.error && !remote.github) {
      summary.push({ id: project.id, error: remote.error });
      console.warn(`${project.id}: ${remote.error}`);
      const merged = mergeProject(project, { ...remote, syncedAt: new Date().toISOString() });
      Object.assign(project, merged.project);
      continue;
    }
    const merged = mergeProject(project, remote);
    Object.assign(project, merged.project);
    summary.push({ id: project.id, changes: merged.changes, repo: remote.repo });
    console.log(`${project.id}: ${merged.changes.join(', ') || 'unchanged'}`);
  }

  if (screenshots) {
    const shotProjects = catalogue.projects.filter((project) => !only || only.has(project.id));
    await captureScreenshots(shotProjects);
  }

  if (!dryRun) {
    writeFileSync(PROJECTS_PATH, `${JSON.stringify(catalogue, null, 2)}\n`);
  } else {
    console.log('dry run: projects.json not written');
  }
  const failed = summary.filter((row) => row.error);
  if (failed.length) {
    console.warn(`${failed.length} repo fetch(es) failed`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
