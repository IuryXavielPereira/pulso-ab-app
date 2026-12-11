import { allowAdminRead, allowAdminWrite } from '../../../lib/admin-request';
import { common, parseExperiment, readExperiments, upsertExperiment } from '../../../lib/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const reply = (data, status = 200) => Response.json(data, { status, headers: common });

export async function GET(request) {
  if (!allowAdminRead(request)) return reply({ error: 'Origem não permitida.' }, 403);
  try { return reply({ experiments: await readExperiments() }); }
  catch { return reply({ error: 'Não foi possível ler os experimentos.' }, 500); }
}
export async function PUT(request) {
  if (!allowAdminWrite(request)) {
    return reply({ error: 'Origem ou tipo de envio não permitido.' }, 403);
  }
  let draft;
  try { draft = await parseExperiment(request); }
  catch (error) { return reply({ error: error.message }, 400); }
  try {
    const result = await upsertExperiment(draft);
    return result.error ? reply({ error: result.error }, result.status) : reply(result);
  } catch { return reply({ error: 'Não foi possível gravar o experimento.' }, 500); }
}
