/**
 * Pure merge for the portfolio sync. Network access stays in scripts/sync-projects.mjs.
 *
 * A non-empty field is a manual override and is kept. `sync.unlock` names fields a
 * remote portfolio.json may replace even when they already have a value. Empty
 * fields can be filled from portfolio.json, then from GitHub (homepage, package name).
 * `sync.observed` is always rewritten from the latest fetch.
 */

export const PROTECTED_FIELDS = [
  'id',
  'route',
  'name',
  'logo',
  'gradient',
  'featured',
  'priority',
  'visible',
  'categories',
  'caseStudy',
  'description',
  'tags',
  'highlights',
  'status',
  'embeddable',
  'comingSoon',
  'dateAdded',
  'dateUpdated',
  'liveUrl',
  'npm',
  'repoUrl',
];

const PORTFOLIO_FIELD_MAP = {
  title: 'name',
  summary: 'description',
  highlights: 'highlights',
  tags: 'tags',
  categories: 'categories',
  liveUrl: 'liveUrl',
  repoUrl: 'repoUrl',
  npm: 'npm',
  status: 'status',
};

export function parseRepoUrl(repoUrl) {
  if (!repoUrl || typeof repoUrl !== 'string') return null;
  const match = repoUrl.match(/^https:\/\/github\.com\/([^/\s]+)\/([^/\s#?]+)/i);
  if (!match) return null;
  const repo = match[2].replace(/\.git$/, '');
  if (!match[1] || !repo) return null;
  return { owner: match[1], repo };
}

export function isDependabotTitle(title) {
  return /dependabot|bump |chore\(deps\)|build\(deps\)/i.test(title || '');
}

export function isEmpty(value) {
  if (value == null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function canWrite(project, field) {
  const unlock = Array.isArray(project.sync?.unlock) ? project.sync.unlock : [];
  if (unlock.includes(field)) return true;
  if (PROTECTED_FIELDS.includes(field)) return isEmpty(project[field]);
  return true;
}

function assign(next, project, field, value) {
  if (isEmpty(value)) return false;
  if (!isEmpty(next[field]) && JSON.stringify(next[field]) !== JSON.stringify(project[field])) {
    return false;
  }
  if (!canWrite(project, field)) return false;
  if (JSON.stringify(project[field]) === JSON.stringify(value)) return false;
  next[field] = value;
  return true;
}

/**
 * @param {object} project existing catalogue entry
 * @param {object} remote { portfolio, github, npm }
 * @returns {{ project: object, changes: string[] }}
 */
export function mergeProject(project, remote) {
  const next = structuredClone(project);
  const changes = [];
  const portfolio = remote.portfolio && typeof remote.portfolio === 'object' ? remote.portfolio : null;

  if (portfolio) {
    for (const [remoteKey, field] of Object.entries(PORTFOLIO_FIELD_MAP)) {
      if (assign(next, project, field, portfolio[remoteKey])) {
        changes.push(field);
      }
    }
  }

  const github = remote.github || null;
  if (github) {
    if (assign(next, project, 'liveUrl', github.homepage)) changes.push('liveUrl');
    if (assign(next, project, 'description', github.description)) changes.push('description');
  }

  const observed = {
    syncedAt: remote.syncedAt || new Date().toISOString(),
    repo: remote.repo || null,
    description: github?.description ?? null,
    topics: github?.topics ?? [],
    homepage: github?.homepage ?? null,
    defaultBranch: github?.defaultBranch ?? null,
    lastPush: github?.lastPush ?? null,
    latestRelease: github?.latestRelease ?? null,
    recentPulls: github?.recentPulls ?? [],
    portfolio: Boolean(portfolio),
    npm: remote.npm
      ? {
          name: remote.npm.name || project.npm || null,
          version: remote.npm.version ?? null,
          weeklyDownloads: remote.npm.weeklyDownloads ?? null,
        }
      : null,
    error: remote.error || null,
  };

  const prev = project.sync?.observed;
  const observedChanged = JSON.stringify(prev) !== JSON.stringify(observed);
  next.sync = {
    ...(project.sync || {}),
    observed,
  };
  if (observedChanged) changes.push('sync.observed');

  return { project: next, changes };
}

export function notablePulls(pulls, limit = 5) {
  return (pulls || [])
    .filter((pull) => pull && pull.mergedAt && pull.title && !isDependabotTitle(pull.title))
    .slice(0, limit)
    .map((pull) => ({
      number: pull.number,
      title: pull.title,
      mergedAt: pull.mergedAt,
    }));
}
