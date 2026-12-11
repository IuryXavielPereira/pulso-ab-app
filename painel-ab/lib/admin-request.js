import { panelOrigin } from './config';

export function allowAdminRead(request) {
  const panel = panelOrigin(request);
  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  return Boolean(panel && (!origin || origin === panel) && (!site || site === 'same-origin'));
}
export function allowAdminWrite(request) {
  return allowAdminRead(request) && request.headers.get('origin') === panelOrigin(request) &&
    /^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '');
}
export async function readSmallJson(request, limit = 2048) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Envio vazio.');
  const chunks = [];
  let bytes = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > limit) {
      await reader.cancel();
      throw new Error('Envio grande demais.');
    }
    chunks.push(Buffer.from(value));
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
