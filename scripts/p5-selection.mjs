/**
 * Curated Persona 5 art slots for the portfolio Phantom Thieves easter egg.
 * Only official art under Cloudflare’s 25 MiB per-file limit.
 * Manifest ids come from @hum2a/persona5-assets (v2).
 */

/** @typedef {{ slot: string, assetId: string, maxEdge: number, note?: string }} AssetPick */

/** @type {AssetPick[]} */
export const SELECTION = [
  // —— UI / identity ——
  {
    slot: 'ui.ptLogo',
    assetId: 'art-persona-5-key-visuals-and-promo-phantom-thieves-logo',
    maxEdge: 512,
    note: 'Phantom Thieves logo',
  },
  {
    slot: 'ui.p5Logo',
    assetId: 'art-persona-5-key-visuals-and-promo-persona-5-logo',
    maxEdge: 640,
    note: 'Persona 5 wordmark',
  },
  {
    slot: 'ui.groupKeyArt',
    assetId: 'art-persona-5-key-visuals-and-promo-phantom-thieves-of-heart-group-2-p5',
    maxEdge: 1280,
    note: 'Phantom Thieves group key art',
  },

  // —— Joker / Arsène ——
  {
    slot: 'egg.jokerPortrait',
    assetId: 'art-persona-5-characters-joker-protagonist-portraits-p5-hero-masked-portrait',
    maxEdge: 512,
    note: 'Joker masked portrait',
  },
  {
    slot: 'egg.jokerAllOut',
    assetId:
      'art-persona-5-characters-joker-protagonist-all-out-and-finishing-touch-persona-5-all-out-attack-protagonist',
    maxEdge: 1280,
    note: 'Joker All-Out Attack',
  },
  {
    slot: 'egg.jokerFinish',
    assetId:
      'art-persona-5-characters-joker-protagonist-all-out-and-finishing-touch-joker-finishingtouch',
    maxEdge: 1280,
    note: 'Joker Finishing Touch',
  },
  {
    slot: 'egg.arsene',
    assetId: 'art-persona-5-personas-arsene',
    maxEdge: 720,
    note: 'Arsène',
  },

  // —— Party All-Out cards (montage) ——
  {
    slot: 'egg.skullAllOut',
    assetId:
      'art-persona-5-characters-ryuji-sakamoto-skull-all-out-and-finishing-touch-ryuji-all-out',
    maxEdge: 960,
    note: 'Skull All-Out',
  },
  {
    slot: 'egg.pantherAllOut',
    assetId:
      'art-persona-5-characters-ann-takamaki-panther-all-out-and-finishing-touch-ann-all-out',
    maxEdge: 960,
    note: 'Panther All-Out',
  },
  {
    slot: 'egg.monaAllOut',
    assetId:
      'art-persona-5-characters-morgana-mona-all-out-and-finishing-touch-morgana-all-out',
    maxEdge: 960,
    note: 'Mona All-Out',
  },
  {
    slot: 'egg.foxAllOut',
    assetId:
      'art-persona-5-characters-yusuke-kitagawa-fox-all-out-and-finishing-touch-yusuke-all-out',
    maxEdge: 960,
    note: 'Fox All-Out',
  },
  {
    slot: 'egg.queenAllOut',
    assetId:
      'art-persona-5-characters-makoto-niijima-queen-all-out-and-finishing-touch-makoto-all-out',
    maxEdge: 960,
    note: 'Queen All-Out',
  },
  {
    slot: 'egg.noirAllOut',
    assetId:
      'art-persona-5-characters-haru-okumura-noir-all-out-and-finishing-touch-haru-all-out',
    maxEdge: 960,
    note: 'Noir All-Out',
  },
  {
    slot: 'egg.oracleAllOut',
    assetId:
      'art-persona-5-characters-futaba-sakura-oracle-all-out-and-finishing-touch-futaba-all-out',
    maxEdge: 960,
    note: 'Oracle All-Out',
  },
];

/** Cloudflare Workers static asset per-file limit. */
export const MAX_BYTES = 25 * 1024 * 1024;
