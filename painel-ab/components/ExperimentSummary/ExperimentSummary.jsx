import './experiment-summary.css';

export default function ExperimentSummary({ saved, draft, unavailable, sections }) {
  const state = saved ? (saved.enabled ? 'Ativo' : 'Rascunho') : (draft ? 'Não salvo' : unavailable ? 'Não disponível' : 'Carregando');
  return <aside className="sidebar" aria-label="Resumo do experimento">
    <div className="summary surface">
      <p className="eyebrow">EXPERIMENTO LOCAL</p>
      <p className="project-name">{saved?.name || 'Novo teste A/B'}</p>
      <span className={'pill ' + (saved?.enabled ? 'active' : '')}><span className="dot"/>{state}</span>
      <div className="summary-meta"><span>Página salva</span><code>{saved?.url || '—'}</code></div>
    </div>
    <nav className="jump" aria-label="Seções do painel">
      {sections.map(({ id, number, title }) => <a key={id} href={'#' + id}><span>{number}</span> {title}</a>)}
    </nav>
  </aside>;
}
