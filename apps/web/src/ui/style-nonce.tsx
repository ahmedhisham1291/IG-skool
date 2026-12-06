'use client';

import { setNonce } from 'get-nonce';

// Radix layers (dialog, sheet, menu) add a small <style> element to lock page scrolling. Under
// the nonce CSP that element needs the page's nonce; get-nonce is where those libraries read it.
// Render once near the root, before any layer opens.

function StyleNonce({ nonce }: { nonce: string }) {
  if (nonce) setNonce(nonce);
  return null;
}

export { StyleNonce };
