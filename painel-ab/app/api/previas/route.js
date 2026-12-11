import { common } from '../../../lib/config';
import { allowAdminWrite, readSmallJson } from '../../../lib/admin-request';
import { createPreview } from '../../../lib/previews';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const reply = (data, status = 200) => Response.json(data, { status, headers: common });

export async function POST(request) {
  if (!allowAdminWrite(request)) return reply({ error: 'Origem ou tipo de envio não permitido.' }, 403);
  let body;
  try { body = await readSmallJson(request); }
  catch { return reply({ error: 'Envio inválido ou grande demais.' }, 400); }
  try {
    const preview = await createPreview(body?.id, body?.variant);
    return preview.error ? reply({ error: preview.error }, preview.status) : reply(preview, 201);
  } catch { return reply({ error: 'Não foi possível gerar a prévia.' }, 500); }
}
