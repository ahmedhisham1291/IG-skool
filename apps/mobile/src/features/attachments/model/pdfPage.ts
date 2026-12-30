// The bundled page that shows a PDF inside the app (docs/adr/0084). It carries pdf.js from the
// app bundle and the file's bytes as base64 in a data block that never runs; it has no network,
// no files and no other script, so it can only draw the pages it was built with. Pages are drawn on
// canvases as they come near the screen and cleared when far away; there is no text layer, so
// nothing on the page can be selected, copied or shared.
import { MAX_ATTACHMENT_BYTES } from '@ig-skool/shared';
import { unpack } from '@/lib/packed';
import { colors } from '@/ui';
import {
  PDFJS_LIB,
  PDFJS_LIB_SHA256,
  PDFJS_WORKER,
  PDFJS_WORKER_SHA256,
} from './pdfViewer.generated';

/** Base64 of the largest file the viewer takes (MAX_ATTACHMENT_BYTES). */
export const MAX_PDF_BASE64 = Math.ceil(MAX_ATTACHMENT_BYTES / 3) * 4;

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

/** The most pages the page lays out; a longer document answers `failed`, as the app reads it. */
export const MAX_PDF_PAGES = 10_000;

/** How long the viewer waits for any message of the page before it shows the error and its
 * retry. Each progress message starts the wait again, and each retry waits once longer. */
export const PDF_DRAW_LIMIT_MS = 60_000;

/** The longest the viewer waits for a drawing in all, progress or not, before the same error and
 * retry; each retry waits once longer. The bytes are already on the phone, so this covers only
 * reading and laying out a file of at most 20 MB on a slow phone, with room to spare. */
export const PDF_TOTAL_LIMIT_MS = 10 * 60_000;

/** The page says how far it got after reading the file, then every this many pages. */
export const PDF_PROGRESS_EVERY = 25;

/**
 * The page's own script. It reads the bytes from the data block, draws the pages, and answers
 * `progress` once the file is read and every PDF_PROGRESS_EVERY pages, then `shown` with the page
 * count, or `failed` (also above MAX_PDF_PAGES).
 */
export const VIEWER_SCRIPT =
  '(function(){var lib=globalThis.pdfjsLib,root=document.getElementById("pages");' +
  'function send(m){window.ReactNativeWebView.postMessage(JSON.stringify(m));}' +
  'function bytes(b){var s=atob(b),n=s.length,o=new Uint8Array(n);for(var i=0;i<n;i++)o[i]=s.charCodeAt(i);return o;}' +
  'function draw(h){if(h.drawn)return;h.drawn=true;var c=document.createElement("canvas"),' +
  'r=Math.min(window.devicePixelRatio||1,2),v=h.page.getViewport({scale:root.clientWidth/h.base.width*r});' +
  'c.width=Math.floor(v.width);c.height=Math.floor(v.height);h.el.appendChild(c);' +
  'h.task=h.page.render({canvas:c,viewport:v});h.task.promise.catch(function(){});}' +
  'function clear(h){if(!h.drawn)return;h.drawn=false;if(h.task)h.task.cancel();' +
  'var c=h.el.firstChild;if(c){c.width=0;c.height=0;h.el.removeChild(c);}}' +
  'async function show(b){try{var doc=await lib.getDocument({data:bytes(b),isEvalSupported:false,' +
  'useSystemFonts:true,enableXfa:false,useWasm:false,useWorkerFetch:false,disableAutoFetch:true}).promise;' +
  `if(doc.numPages>${MAX_PDF_PAGES}){send({type:"failed"});return;}` +
  'send({type:"progress",pages:0});' +
  'var all=[],seen=new IntersectionObserver(function(es){es.forEach(function(e){' +
  'var h=all[e.target.dataset.i];if(e.isIntersecting)draw(h);else clear(h);});},{rootMargin:"150% 0px"});' +
  'for(var i=1;i<=doc.numPages;i++){var p=await doc.getPage(i),base=p.getViewport({scale:1}),' +
  'el=document.createElement("div");el.className="page";el.dataset.i=String(i-1);' +
  'el.style.aspectRatio=base.width+" / "+base.height;root.appendChild(el);' +
  'all.push({page:p,base:base,el:el,drawn:false,task:null});seen.observe(el);' +
  `if(i%${PDF_PROGRESS_EVERY}===0&&i<doc.numPages)send({type:"progress",pages:i});}` +
  'send({type:"shown",pages:doc.numPages});}catch(e){send({type:"failed"});}}' +
  'var f=document.getElementById("file");show(f.textContent);f.remove();})();';

/** sha256 of VIEWER_SCRIPT, base64. A test recomputes it and the two pdf.js hashes. */
export const VIEWER_SCRIPT_SHA256 = 've40zg6F7COGyWVKpyLJa3SYHpIjxcbch5fYChV9Hdg=';

/** Only the three scripts, by hash; canvases, decoded images and fonts from memory. */
export const PDF_PAGE_CSP = [
  "default-src 'none'",
  `script-src 'sha256-${PDFJS_WORKER_SHA256}' 'sha256-${PDFJS_LIB_SHA256}' 'sha256-${VIEWER_SCRIPT_SHA256}'`,
  "style-src 'unsafe-inline'",
  'img-src data: blob:',
  'font-src data: blob:',
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const STYLE =
  `html,body{margin:0;background:${colors.paper};-webkit-user-select:none;user-select:none;` +
  '-webkit-touch-callout:none}' +
  '#pages{display:flex;flex-direction:column;gap:12px;padding:12px}' +
  `.page{width:100%;background:${colors.surface};border:1px solid ${colors.line}}` +
  '.page canvas{display:block;width:100%;height:100%}';

/**
 * The whole page for one file: its bytes in a data block, then pdf.js and the viewer script, in
 * this order. Null when the bytes are not plain base64 of an allowed size, so nothing but base64
 * characters is ever placed in the page.
 */
export function buildPdfPage(base64: string): string | null {
  if (base64.length > MAX_PDF_BASE64 || !BASE64.test(base64)) return null;
  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    `<meta http-equiv="Content-Security-Policy" content="${PDF_PAGE_CSP}">` +
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=4">' +
    `<style>${STYLE}</style></head><body><div id="pages"></div>` +
    `<script type="application/octet-stream" id="file">${base64}</script>` +
    `<script type="module">${unpack(PDFJS_WORKER)}</script>` +
    `<script type="module">${unpack(PDFJS_LIB)}</script>` +
    `<script type="module">${VIEWER_SCRIPT}</script>` +
    '</body></html>'
  );
}

export type PdfPageMessage =
  { type: 'shown'; pages: number } | { type: 'progress'; pages: number } | { type: 'failed' };

function pageCount(value: unknown, min: number): number | null {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= min &&
    value <= MAX_PDF_PAGES
    ? value
    : null;
}

/** Reads a message from the page. Anything but the three well-formed messages is ignored. */
export function parsePdfPageMessage(data: unknown): PdfPageMessage | null {
  if (typeof data !== 'string' || data.length > 64) return null;
  let value: unknown;
  try {
    value = JSON.parse(data);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null) return null;
  const message = value as { type?: unknown; pages?: unknown };
  if (message.type === 'failed') return { type: 'failed' };
  if (message.type === 'progress') {
    const pages = Object.keys(message).length === 2 ? pageCount(message.pages, 0) : null;
    return pages === null ? null : { type: 'progress', pages };
  }
  if (message.type !== 'shown') return null;
  const pages = pageCount(message.pages, 1);
  return pages === null ? null : { type: 'shown', pages };
}
