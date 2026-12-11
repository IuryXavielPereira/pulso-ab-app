import { readFile, writeFile, rename, unlink, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { Script } from 'node:vm';
import { HOME_URL, VARIANTS } from '../domain/experiment';

export const target = new URL(HOME_URL).origin;
const database = process.env.AB_CONFIG_FILE || join(process.cwd(), 'data', 'experimentos.json');
const legacyFile = join(process.cwd(), 'data', 'ab-config.json');
export const common = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
let queue = Promise.resolve();

export function panelOrigin(request) {
  const host = request.headers.get('host');
  return /^127\.0\.0\.1:529[34]$/.test(host || '') ? 'http://' + host : null;
}
export function forTestSite(request) {
  return panelOrigin(request) && request.headers.get('origin') === target;
}
export const testHeaders = { ...common, 'Access-Control-Allow-Origin': target, Vary: 'Origin' };

export async function readExperiments() {
  try { return JSON.parse(await readFile(database, 'utf8')).experiments; }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (process.env.AB_CONFIG_FILE) return [];
  try {
    const legacy = JSON.parse(await readFile(legacyFile, 'utf8'));
    if (!legacy.code && !legacy.enabled) return [];
    return [{
      id: 'home-inicial',
      name: 'Experimento da Home',
      url: legacy.url,
      enabled: legacy.enabled,
      weightB: 100,
      variants: { A: '', B: legacy.code || '' }
    }];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

export async function parseExperiment(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Envio vazio.');
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 160000) {
      await reader.cancel();
      throw new Error('Envio grande demais.');
    }
    chunks.push(Buffer.from(value));
  }
  const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  if (!name || name.length > 80) throw new Error('Informe um nome de até 80 caracteres.');
  if (input.id !== null && (typeof input.id !== 'string' || !/^[a-z0-9-]{1,60}$/.test(input.id))) throw new Error('Identificador inválido.');
  if (!Number.isInteger(input.weightB) || input.weightB < 0 || input.weightB > 100 || typeof input.enabled !== 'boolean') throw new Error('Informe uma divisão de tráfego entre 0 e 100%.');
  const url = new URL(input.url);
  if (url.origin !== target || url.username || url.password || url.hash) throw new Error('Use uma URL da demo local, sem fragmento.');
  const variants = {};
  for (const key of VARIANTS) {
    const code = input.variants?.[key];
    if (typeof code !== 'string' || Buffer.byteLength(code) > 50000) throw new Error('Cada versão pode ter até 50 KB de JavaScript.');
    try { new Script(code, { filename: 'variante-' + key + '.js' }); }
    catch (error) { throw new Error('Versão ' + key + ': ' + error.message); }
    variants[key] = code;
  }
  if (input.enabled && !((input.weightB < 100 && variants.A.trim()) || (input.weightB > 0 && variants.B.trim()))) {
    throw new Error('Adicione código a uma versão que vai receber tráfego antes de ativar.');
  }
  return { id: input.id, name, url: url.href, enabled: input.enabled, weightB: input.weightB, variants };
}

export function upsertExperiment(config) {
  const operation = queue.then(async () => {
    const current = await readExperiments();
    if (config.id && !current.some(item => item.id === config.id)) return { status: 404, error: 'Experimento não encontrado.' };
    if (config.enabled && current.some(item => item.enabled && item.url === config.url && item.id !== config.id)) {
      return { status: 409, error: 'Já existe um teste ativo nesta URL. Desative o anterior para ativar este.' };
    }
    const experiment = { ...config, id: config.id || randomUUID() };
    const experiments = config.id ? current.map(item => item.id === config.id ? experiment : item) : [experiment, ...current];
    const temp = database + '.' + randomUUID() + '.tmp';
    await mkdir(dirname(database), { recursive: true });
    try {
      await writeFile(temp, JSON.stringify({ experiments }, null, 2), { flag: 'wx' });
      await rename(temp, database);
    } finally { await unlink(temp).catch(() => {}); }
    return { experiment, experiments };
  });
  queue = operation.catch(() => {});
  return operation;
}
