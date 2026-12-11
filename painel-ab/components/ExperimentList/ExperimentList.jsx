import './experiment-list.css';

export default function ExperimentList({ items, selectedId, disabled, onSelect, onCreate }) {
  return <section className="surface experiment-list" aria-label="Testes salvos">
    <button type="button" className="button primary new-experiment" disabled={disabled} onClick={onCreate}>+ Novo teste A/B</button>
    <p className="list-label">Testes salvos</p>
    {items.length ? <ul>{items.map(item =>
      <li key={item.id}><button type="button" disabled={disabled} aria-pressed={item.id === selectedId} onClick={() => onSelect(item)}>
        <span>{item.name}</span><small>{item.enabled ? 'Ativo' : 'Rascunho'}</small>
      </button></li>)}</ul> : <p className="hint">Nenhum teste salvo.</p>}
  </section>;
}
