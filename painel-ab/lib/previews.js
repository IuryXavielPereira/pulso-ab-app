import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { readFile, writeFile, rename, unlink, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { readExperiments } from './config';
import { VARIANTS } from '../domain/experiment';

const file = process.env.AB_PREVIEW_FILE || (process.env.AB_CONFIG_FILE
  ? process.env.AB_CONFIG_FILE + '.previas.json'
  : join(process.cwd(), 'data', 'previas.json'));
const digest = token => createHash('sha256').update(token).digest('hex');
const validId = id => typeof id === 'string' && /^[a-z0-9-]{1,60}$/.test(id);
const lifetime = 24 * 60 * 60 * 1000;
let queue = Promise.resolve();

async function readLinks() {
  try { return JSON.parse(await readFile(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}
export function createPreview(id, variant) {
  const operation = queue.then(async () => {
    if (!validId(id) || !VARIANTS.includes(variant)) return { status: 400, error: 'Informe um teste e uma versão válidos.' };
    const experiment = (await readExperiments()).find(item => item.id === id);
    if (!experiment) return { status: 404, error: 'Salve o experimento antes de gerar uma prévia.' };
    const now = Date.now();
    const links = (await readLinks()).filter(item => item.expiresAt > now);
    if (links.length >= 150) return { status: 429, error: 'Limite de links ativos atingido. Aguarde um link expirar.' };
    const token = randomBytes(32).toString('base64url');
    const expiresAt = now + lifetime;
    links.push({ hash: digest(token), id, variant, url: experiment.url, code: experiment.variants[variant], expiresAt });
    const temp = file + '.' + randomUUID() + '.tmp';
    await mkdir(dirname(file), { recursive: true });
    try {
      await writeFile(temp, JSON.stringify(links), { flag: 'wx' });
      await rename(temp, file);
    } finally { await unlink(temp).catch(() => {}); }
    const url = new URL(experiment.url);
    url.hash = new URLSearchParams({ 'ab-preview': '1', teste: id, versao: variant, token }).toString();
    return { url: url.href, variant, expiresAt };
  });
  queue = operation.catch(() => {});
  return operation;
}
export async function findPreview({ token, id, variant, url }) {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token) || !validId(id) ||
      !VARIANTS.includes(variant) || !url) return undefined;
  const hash = digest(token);
  return (await readLinks()).find(item => item.hash === hash && item.id === id &&
    item.variant === variant && item.url === url && item.expiresAt > Date.now());
}
