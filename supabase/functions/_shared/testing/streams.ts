// A request body that arrives in chunks with no declared length, counting what the reader pulled.
export const CHUNK_BYTES = 1024;

export function countedStream(totalBytes: number): {
  body: ReadableStream<Uint8Array>;
  pulled: () => number;
} {
  let sent = 0;
  const body = new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        if (sent >= totalBytes) return controller.close();
        const size = Math.min(CHUNK_BYTES, totalBytes - sent);
        sent += size;
        controller.enqueue(new Uint8Array(size).fill(0x20));
      },
    },
    { highWaterMark: 0 },
  );
  return { body, pulled: () => sent };
}

/** A POST whose body is streamed: no content-length unless one is given. */
export function streamedPost(
  body: ReadableStream<Uint8Array>,
  headers: Record<string, string> = {},
): Request {
  return new Request('http://localhost/fn', { method: 'POST', headers, body });
}
