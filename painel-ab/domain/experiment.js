export const HOME_URL = 'http://127.0.0.1:5291/';
export const PANEL_ORIGIN = 'http://127.0.0.1:5293';
export const SECTIONS = [
  { id: 'pagina', number: '01', title: 'Página e tráfego', description: 'Defina a URL exata e como dividir as visitas entre A e B.' },
  { id: 'codigo', number: '02', title: 'Variantes', description: 'Cada navegador recebe só o código da versão sorteada.' },
  { id: 'previa', number: '03', title: 'Prévia por link', description: 'Abra A ou B sem passar pelo sorteio.' },
  { id: 'instalacao', number: '04', title: 'Instalação', description: 'Instale este snippet uma vez no head da página de teste.' }
];
export const VARIANTS = ['A', 'B'];
export const EMPTY_EXPERIMENT = { id: null, name: '', url: HOME_URL, enabled: false, weightB: 50, variants: { A: '', B: '' } };
export const EXAMPLE_CODE = `(() => {
  const apply = () => {
    const title = document.querySelector('#home-title');
    if (!title) return false;
    title.textContent = 'Título da variante B';
    return true;
  };
  if (apply()) return;
  const observer = new MutationObserver(() => { if (apply()) observer.disconnect(); });
  observer.observe(document.getElementById('root'), { childList: true, subtree: true });
  setTimeout(() => observer.disconnect(), 5000);
})();`;
export function createSnippet(origin) {
  return '<script defer src="' + origin + '/loader.js"></script>';
}
export function hasChanges(draft, saved) {
  return Boolean(draft && (!saved || ['name','url','enabled','weightB'].some(key => draft[key] !== saved[key]) ||
    VARIANTS.some(key => draft.variants[key] !== saved.variants[key])));
}
