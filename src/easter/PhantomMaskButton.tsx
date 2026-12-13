import React from 'react';
import { requestPhantomThievesMode } from './triggers';
import './phantom-mask-button.css';

/**
 * Tiny near-invisible Phantom Thieves mask in the footer.
 * Does not change the professional look — opacity stays near zero until focus/hover.
 */
export function PhantomMaskButton() {
  return (
    <button
      type="button"
      className="p5-mask-btn"
      aria-label="A curious mask"
      title=""
      onClick={() => requestPhantomThievesMode()}
    >
      <svg
        className="p5-mask-btn__icon"
        viewBox="0 0 32 20"
        width="18"
        height="12"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill="currentColor"
          d="M2 10c1.5-6 7-9 14-9s12.5 3 14 9c-1.2 5.5-6.2 8.5-14 8.5S3.2 15.5 2 10zm6.2-1.2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm15.6 0c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zM10 14.2c1.4.8 3.2 1.3 6 1.3s4.6-.5 6-1.3c-.9 1.6-3 2.6-6 2.6s-5.1-1-6-2.6z"
        />
      </svg>
    </button>
  );
}
