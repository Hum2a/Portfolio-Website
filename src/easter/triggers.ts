/** Shared event name for the Phantom Thieves easter egg. */
export const PHANTOM_TRIGGER_EVENT = 'portfolio:phantom-thieves';

export function requestPhantomThievesMode(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(PHANTOM_TRIGGER_EVENT));
}

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
] as const;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

/**
 * Listens for Konami code or typing "joker" (when not in a form field).
 * Returns an unsubscribe function.
 */
export function listenForPhantomTriggers(onTrigger: () => void): () => void {
  let konamiIndex = 0;
  let typed = '';

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isTypingTarget(event.target)) {
      konamiIndex = 0;
      typed = '';
      return;
    }

    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

    if (key === KONAMI[konamiIndex]) {
      konamiIndex += 1;
      if (konamiIndex === KONAMI.length) {
        konamiIndex = 0;
        typed = '';
        onTrigger();
      }
    } else {
      konamiIndex = key === KONAMI[0] ? 1 : 0;
    }

    if (key.length === 1 && /[a-z]/.test(key)) {
      typed = (typed + key).slice(-8);
      if (typed.endsWith('joker')) {
        typed = '';
        onTrigger();
      }
    }
  };

  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}
