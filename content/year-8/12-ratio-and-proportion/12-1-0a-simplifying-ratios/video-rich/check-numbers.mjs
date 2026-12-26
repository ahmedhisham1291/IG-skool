// Prints every number of the lesson; lib/data.js stops here, and in the page, if one is wrong.
//   node video-rich/check-numbers.mjs
await import('./lib/data.js');
for (const [name, value] of Object.entries(globalThis.D)) console.log(name, JSON.stringify(value));
