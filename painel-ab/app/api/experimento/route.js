import { common, forTestSite, readExperiments, testHeaders } from '../../../lib/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  if (!forTestSite(request)) return new Response(null, { status: 403, headers: common });
  try {
    const url = new URL(request.url).searchParams.get('url');
    const experiment = (await readExperiments()).find(item => item.enabled && item.url === url);
    if (!experiment) return new Response(null, { status: 204, headers: testHeaders });
    const { id, weightB } = experiment;
    return Response.json({ id, weightB }, { headers: testHeaders });
  } catch { return new Response(null, { status: 503, headers: testHeaders }); }
}
