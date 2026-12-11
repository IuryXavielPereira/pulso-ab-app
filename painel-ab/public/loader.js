(() => {
  if (window.__dsmABInstalled || location.origin !== 'http://127.0.0.1:5291') return;
  window.__dsmABInstalled = true;
  const source = document.currentScript.src;
  const currentUrl = () => location.origin + location.pathname + location.search;
  const url = currentUrl();

  function choose({ id, weightB }) {
    if (weightB === 0) return 'A';
    if (weightB === 100) return 'B';
    const key = 'painel-ab:v1:' + id;
    try {
      const previous = localStorage.getItem(key);
      if (previous === 'A' || previous === 'B') return previous;
      const selected = Math.random() * 100 < weightB ? 'B' : 'A';
      localStorage.setItem(key, selected);
      return selected;
    } catch { return 'A'; }
  }

  async function load() {
    const endpoint = new URL('/api/experimento', source);
    endpoint.searchParams.set('url', url);
    const response = await fetch(endpoint, { credentials: 'omit', signal: AbortSignal.timeout(1800) });
    if (!response.ok || response.status === 204) return;
    const config = await response.json();
    if (!/^[a-z0-9-]{1,60}$/.test(config.id || '') ||
        !Number.isInteger(config.weightB) || config.weightB < 0 || config.weightB > 100 ||
        currentUrl() !== url) return;

    const asset = new URL('/variante.js', source);
    asset.searchParams.set('url', url);
    asset.searchParams.set('id', config.id);
    asset.searchParams.set('variant', choose(config));
    const script = document.createElement('script');
    script.src = asset.href;
    script.async = true;
    script.crossOrigin = 'anonymous';
    document.head.append(script);
  }
  const isPreview = hash => new URLSearchParams(hash.slice(1)).has('ab-preview');
  window.addEventListener('hashchange', ({ oldURL, newURL }) => {
    if (isPreview(new URL(oldURL).hash) || isPreview(new URL(newURL).hash)) {
      // A fragment-only navigation reuses the document. Start clean to enter or leave preview.
      location.reload();
    }
  });

  const preview = new URLSearchParams(location.hash.slice(1));
  if (preview.has('ab-preview')) {
    const asset = new URL('/previa.js', source);
    asset.searchParams.set('url', url);
    for (const key of ['teste', 'versao', 'token']) asset.searchParams.set(key, preview.get(key) || '');
    const script = document.createElement('script');
    script.src = asset.href;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.referrerPolicy = 'no-referrer';
    document.head.append(script);
    return; // Never assign or run a regular experiment while previewing, even if the link fails.
  }
  load().catch(() => { /* The original page remains visible if the configuration cannot load. */ });
})();
