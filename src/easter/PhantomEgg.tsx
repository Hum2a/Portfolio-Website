import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { PHANTOM_TRIGGER_EVENT, listenForPhantomTriggers } from './triggers';

const PhantomThievesMode = lazy(() => import('./PhantomThievesMode'));

/**
 * Lightweight listener. The heavy CSS/UI only load after a trigger fires,
 * so the normal portfolio stays Lighthouse-clean.
 */
export default function PhantomEgg() {
  const [active, setActive] = useState(false);

  const activate = useCallback(() => {
    setActive(true);
  }, []);

  const exit = useCallback(() => {
    setActive(false);
  }, []);

  useEffect(() => {
    const stopKeys = listenForPhantomTriggers(activate);
    const onCustom = () => activate();
    window.addEventListener(PHANTOM_TRIGGER_EVENT, onCustom);
    return () => {
      stopKeys();
      window.removeEventListener(PHANTOM_TRIGGER_EVENT, onCustom);
    };
  }, [activate]);

  if (!active) return null;

  return (
    <Suspense fallback={null}>
      <PhantomThievesMode onExit={exit} />
    </Suspense>
  );
}
