import React, { useEffect, useMemo, useRef, useState } from 'react';
import { P5_ART_AVAILABLE, P5_ART_INDEX } from './p5AssetIndex.generated';
import { useReducedMotion } from '@/lib/motion';
import './phantom-thieves.css';

type Stage = 'card' | 'mode' | 'aoa' | 'finish';

type PhantomThievesModeProps = {
  onExit: () => void;
};

const AOA_SLOTS = [
  'egg.jokerAllOut',
  'egg.skullAllOut',
  'egg.pantherAllOut',
  'egg.monaAllOut',
  'egg.foxAllOut',
  'egg.queenAllOut',
  'egg.noirAllOut',
  'egg.oracleAllOut',
  'egg.jokerFinish',
] as const;

function preload(urls: Array<string | null | undefined>) {
  for (const url of urls) {
    if (!url) continue;
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }
}

export default function PhantomThievesMode({ onExit }: PhantomThievesModeProps) {
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>('card');
  const [aoaIndex, setAoaIndex] = useState(0);
  const timers = useRef<number[]>([]);

  const art = useMemo(
    () => ({
      available: P5_ART_AVAILABLE,
      ptLogo: P5_ART_INDEX['ui.ptLogo'],
      group: P5_ART_INDEX['ui.groupKeyArt'],
      portrait: P5_ART_INDEX['egg.jokerPortrait'],
      arsene: P5_ART_INDEX['egg.arsene'],
      aoa: AOA_SLOTS.map((slot) => P5_ART_INDEX[slot]).filter(
        (url): url is string => Boolean(url),
      ),
    }),
    [],
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-phantom-thieves', 'true');
    preload([
      art.ptLogo,
      art.group,
      art.portrait,
      art.arsene,
      ...art.aoa,
    ]);

    const clear = () => {
      for (const id of timers.current) window.clearTimeout(id);
      timers.current = [];
    };

    const wait = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, reducedMotion ? Math.min(ms, 80) : ms);
      timers.current.push(id);
    };

    wait(reducedMotion ? 400 : 1600, () => setStage('mode'));
    wait(reducedMotion ? 900 : 4200, () => {
      if (art.aoa.length > 0) setStage('aoa');
      else setStage('finish');
    });

    return () => {
      clear();
      document.documentElement.removeAttribute('data-phantom-thieves');
    };
  }, [art, reducedMotion]);

  useEffect(() => {
    if (stage !== 'aoa' || art.aoa.length === 0) return;

    let i = 0;
    const stepMs = reducedMotion ? 120 : 380;
    const id = window.setInterval(() => {
      i += 1;
      if (i >= art.aoa.length) {
        window.clearInterval(id);
        setStage('finish');
        return;
      }
      setAoaIndex(i);
    }, stepMs);

    return () => window.clearInterval(id);
  }, [stage, art.aoa, reducedMotion]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onExit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit]);

  const statusText =
    stage === 'card'
      ? 'Calling card received. Take your heart.'
      : stage === 'aoa' || stage === 'finish'
        ? 'All-out attack.'
        : 'Phantom Thieves mode active. Press Escape to return.';

  return (
    <div className="p5-egg" data-stage={stage} role="presentation">
      <div className="p5-egg__scrim" aria-hidden="true" />

      <div className="p5-egg__card" aria-hidden={stage !== 'card'}>
        <p className="p5-egg__card-eyebrow">Calling card // Phantom Thieves</p>
        <div>
          <h2 className="p5-egg__card-title">Take Your Heart</h2>
          <p className="p5-egg__card-body">
            Sir Humza Butt — your polished portfolio facade has been noted. We
            will steal the boredom that hides the spark beneath.
          </p>
        </div>
        <p className="p5-egg__card-footer">
          {art.available ? 'Official art loaded · Esc to bail' : 'Text-only raid · Esc to bail'}
        </p>
      </div>

      <div className="p5-egg__banner" aria-hidden="true">
        <div className="p5-egg__banner-inner">
          {art.ptLogo ? (
            <img
              className="p5-egg__banner-logo"
              src={art.ptLogo}
              alt=""
              width={28}
              height={28}
              decoding="async"
            />
          ) : null}
          Phantom Thieves mode
        </div>
      </div>

      <div className="p5-egg__art-rail" aria-hidden="true">
        {art.portrait ? (
          <img
            className="p5-egg__art p5-egg__art--portrait"
            src={art.portrait}
            alt=""
            decoding="async"
          />
        ) : null}
        {art.arsene ? (
          <img
            className="p5-egg__art p5-egg__art--persona"
            src={art.arsene}
            alt=""
            decoding="async"
          />
        ) : null}
      </div>

      {(stage === 'aoa' || stage === 'finish') && art.aoa.length > 0 ? (
        <div className="p5-egg__aoa" aria-hidden="true">
          <div className="p5-egg__aoa-frame">
            {art.aoa.map((src, index) => (
              <img
                key={src}
                className={`p5-egg__aoa-img${index === aoaIndex ? ' is-active' : ''}`}
                src={src}
                alt=""
                decoding="async"
              />
            ))}
            <p className="p5-egg__aoa-label">
              {stage === 'finish' ? 'Finishing touch' : 'All-out attack'}
            </p>
          </div>
        </div>
      ) : null}

      <div className="p5-egg__hud">
        <button type="button" className="p5-egg__btn" onClick={onExit}>
          Return to reality
        </button>
        <p className="p5-egg__hint">Esc</p>
      </div>

      <p className="p5-egg__status" role="status" aria-live="polite">
        {statusText}
      </p>
    </div>
  );
}
