import { common, forTestSite, readExperiments, testHeaders } from '../../lib/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  if (!forTestSite(request)) return new Response(null, { status: 403, headers: common });
  try {
    const params = new URL(request.url).searchParams;
    const id = params.get('id');
    const variant = params.get('variant');
    const url = params.get('url');
    const experiment = (await readExperiments()).find(item => item.enabled && item.url === url && (!id || item.id === id));
    if (!experiment) return new Response(null, { status: 204, headers: testHeaders });
    // Preserve the cached loader from the single-script prototype only for its migrated experiment.
    const key = !id && !variant && experiment.id === 'home-inicial' ? 'B' : variant;
    if (!['A','B'].includes(key) || (!id && experiment.id !== 'home-inicial') ||
        (key === 'A' && experiment.weightB === 100) || (key === 'B' && experiment.weightB === 0)) {
      return new Response(null, { status: 204, headers: testHeaders });
    }
    const code = experiment.variants[key];
    if (!code.trim()) return new Response(null, { status: 204, headers: testHeaders });
    return new Response(code, { headers: { ...testHeaders, 'Content-Type': 'text/javascript; charset=utf-8' } });
  } catch { return new Response(null, { status: 503, headers: testHeaders }); }
}
