// The page MathView shows: rendered content, the bundled KaTeX style sheet and one fixed script
// that reports the page height. Inter is bundled too, so the words around the maths match the app. A Content-Security-Policy allows nothing else: no network, no
// other script (the script is allowed by its hash), fonts and images only from data URIs.
import { colors } from '../theme';
import { INTER_CSS } from './interCss.generated';
import { KATEX_CSS } from './katexCss.generated';

export interface MathTextStyle {
  fontSize: number;
  lineHeight: number;
  color: string;
  fontFamily: string;
}

/** The only script in the page: posts `{"type":"height","value":n}` when the height changes. */
export const HEIGHT_SCRIPT =
  '(function(){var last=-1;function send(){var h=Math.ceil(document.body.getBoundingClientRect().height);' +
  "if(h!==last){last=h;window.ReactNativeWebView.postMessage(JSON.stringify({type:'height',value:h}));}}" +
  'if(window.ResizeObserver){new ResizeObserver(send).observe(document.body);}' +
  "window.addEventListener('load',send);document.fonts&&document.fonts.ready.then(send);send();})();";

/** sha256 of HEIGHT_SCRIPT, base64. A test recomputes it. */
export const HEIGHT_SCRIPT_SHA256 = '+n4mCRkx4JM6oA/p3spS4KMG+a+bM+t2OSD6TihcP6Y=';

/** Tallest page a message may report; anything else is ignored. */
export const MAX_REPORTED_HEIGHT = 20_000;

/** Reads a message from the page. Only a well-formed height is accepted. */
export function parseHeightMessage(data: unknown): number | null {
  if (typeof data !== 'string' || data.length > 64) return null;
  let value: unknown;
  try {
    value = JSON.parse(data);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null) return null;
  const message = value as { type?: unknown; value?: unknown };
  if (message.type !== 'height' || typeof message.value !== 'number') return null;
  if (!Number.isFinite(message.value) || message.value < 0) return null;
  if (message.value > MAX_REPORTED_HEIGHT) return null;
  return Math.ceil(message.value);
}

/** Text styles for rendered content under `scope` (a class on the web, `body` in the WebView). */
export function contentCss(scope: string, style: MathTextStyle): string {
  const s = scope;
  return [
    `${s}{font-family:${style.fontFamily};font-size:${style.fontSize}px;line-height:${style.lineHeight}px;color:${style.color};overflow-wrap:break-word;-webkit-text-size-adjust:100%}`,
    `${s} p,${s} ul,${s} ol,${s} h3,${s} h4,${s} h5,${s} .display{margin:0 0 12px}`,
    `${s} > :last-child{margin-bottom:0}`,
    `${s} h3,${s} h4,${s} h5{font-size:1.15em;font-weight:600}`,
    `${s} strong{font-weight:600}`,
    `${s} ul,${s} ol{padding-left:1.4em}`,
    `${s} li{margin:0 0 4px}`,
    `${s} code{font-family:ui-monospace,Menlo,monospace;font-size:0.9em}`,
    `${s} .katex{font-size:1.1em}`,
    `${s} .katex-display{margin:0;padding:4px 0;overflow-x:auto;overflow-y:hidden}`,
    `${s} .math-error{color:${colors.danger}}`,
  ].join('');
}

/** The whole page for the WebView. `body` must come from blocksToHtml (escaped and sanitised). */
export function buildDocument(body: string, style: MathTextStyle): string {
  const csp = [
    "default-src 'none'",
    "style-src 'unsafe-inline'",
    'font-src data:',
    'img-src data:',
    `script-src 'sha256-${HEIGHT_SCRIPT_SHA256}'`,
  ].join('; ');
  return [
    '<!DOCTYPE html><html><head><meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${csp}">`,
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">',
    `<style>${INTER_CSS}${KATEX_CSS}</style>`,
    '<style>html,body{margin:0;padding:0;background:transparent;-webkit-user-select:none;user-select:none}',
    `${contentCss('body', style)}</style>`,
    `</head><body>${body}<script>${HEIGHT_SCRIPT}</script></body></html>`,
  ].join('');
}
