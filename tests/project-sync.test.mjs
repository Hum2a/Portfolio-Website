import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  isDependabotTitle,
  mergeProject,
  notablePulls,
  parseRepoUrl,
} from '../scripts/lib/project-sync.mjs';

const base = {
  id: 'example',
  name: 'Example',
  description: 'Hand-written summary.',
  highlights: ['Kept on purpose.'],
  tags: ['TypeScript'],
  liveUrl: 'https://example.com',
  npm: 'example-pkg',
  repoUrl: 'https://github.com/Hum2a/example',
  caseStudy: { claim: 'Stay put.' },
};

const remote = {
  repo: 'Hum2a/example',
  syncedAt: '2026-12-10T00:00:00.000Z',
  portfolio: {
    title: 'Remote title',
    summary: 'Remote summary that must not clobber.',
    highlights: ['Remote highlight'],
    liveUrl: 'https://remote.example',
    npm: 'remote-pkg',
    status: 'live',
  },
  github: {
    description: 'GitHub description',
    topics: ['react'],
    homepage: 'https://github-homepage.example',
    defaultBranch: 'master',
    lastPush: '2026-12-10T00:00:00Z',
    latestRelease: { tag: 'v1.2.0', name: '1.2.0', publishedAt: '2026-12-01T00:00:00Z' },
    recentPulls: [{ number: 4, title: 'Ship the kit', mergedAt: '2026-12-10T00:00:00Z' }],
  },
  npm: { name: 'example-pkg', version: '1.2.0', weeklyDownloads: 12 },
};

test('parseRepoUrl reads owner and repo', () => {
  assert.deepEqual(parseRepoUrl('https://github.com/Hum2a/playground'), {
    owner: 'Hum2a',
    repo: 'playground',
  });
  assert.equal(parseRepoUrl('https://example.com/nope'), null);
});

test('merge keeps written fields and records the fetch', () => {
  const { project, changes } = mergeProject(base, remote);
  assert.equal(project.description, 'Hand-written summary.');
  assert.deepEqual(project.highlights, ['Kept on purpose.']);
  assert.equal(project.liveUrl, 'https://example.com');
  assert.equal(project.npm, 'example-pkg');
  assert.equal(project.name, 'Example');
  assert.equal(project.caseStudy.claim, 'Stay put.');
  assert.equal(project.status, 'live');
  assert.equal(project.sync.observed.npm.version, '1.2.0');
  assert.equal(project.sync.observed.latestRelease.tag, 'v1.2.0');
  assert.equal(project.sync.observed.recentPulls[0].title, 'Ship the kit');
  assert.ok(changes.includes('sync.observed'));
  assert.equal(changes.includes('description'), false);
});

test('unlock lets portfolio.json replace a field', () => {
  const { project } = mergeProject({ ...base, sync: { unlock: ['description', 'highlights'] } }, remote);
  assert.equal(project.description, 'Remote summary that must not clobber.');
  assert.deepEqual(project.highlights, ['Remote highlight']);
  assert.equal(project.liveUrl, 'https://example.com');
});

test('empty fields fill from portfolio.json before the GitHub homepage', () => {
  const { project } = mergeProject(
    { ...base, liveUrl: '', description: '', status: undefined, highlights: [] },
    remote
  );
  assert.equal(project.liveUrl, 'https://remote.example');
  assert.equal(project.description, 'Remote summary that must not clobber.');
  assert.equal(project.status, 'live');
  assert.deepEqual(project.highlights, ['Remote highlight']);
});

test('notable pulls drop dependency bumps', () => {
  assert.equal(isDependabotTitle('Bump vite from 1 to 2'), true);
  const pulls = notablePulls([
    { number: 1, title: 'Bump vite from 1 to 2', mergedAt: '2026-12-01' },
    { number: 2, title: 'Finish the website', mergedAt: '2026-12-02' },
    { number: 3, title: 'Open and unmerged', mergedAt: null },
  ]);
  assert.deepEqual(pulls, [
    { number: 2, title: 'Finish the website', mergedAt: '2026-12-02' },
  ]);
});
