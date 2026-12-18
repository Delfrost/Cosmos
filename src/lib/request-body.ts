import { NextResponse } from 'next/server';

const MAX_JSON_BYTES = 64 * 1024;

class RequestBodyError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function readJson(request: Request): Promise<unknown> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestBodyError('Expected a JSON request', 415);
  }

  const reader = request.body?.getReader();
  if (!reader) throw new RequestBodyError('A JSON body is required', 400);

  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_JSON_BYTES) {
        await reader.cancel().catch(() => {});
        throw new RequestBodyError('Request is too large', 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error instanceof RequestBodyError) throw error;
    await reader.cancel().catch(() => {});
    throw new RequestBodyError('Invalid JSON body', 400);
  } finally {
    reader.releaseLock();
  }
}

export function requestBodyError(error: unknown) {
  if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
}
