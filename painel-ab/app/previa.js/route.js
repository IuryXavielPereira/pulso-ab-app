import { common, forTestSite, testHeaders } from '../../lib/config';
import { findPreview } from '../../lib/previews';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  if (!forTestSite(request)) return new Response(null, { status: 403, headers: common });
  try {
    const params = new URL(request.url).searchParams;
    const preview = await findPreview({
      token: params.get('token'), id: params.get('teste'), variant: params.get('versao'), url: params.get('url')
    });
    if (!preview) return new Response(null, { status: 404, headers: testHeaders });
    return new Response(preview.code || '/* Esta versão mantém a página original. */', {
      headers: { ...testHeaders, 'Content-Type': 'text/javascript; charset=utf-8' }
    });
  } catch { return new Response(null, { status: 503, headers: testHeaders }); }
}
