'use client';

import { useEffect, useState } from 'react';
import SectionCard from '../components/SectionCard/SectionCard';
import CodeEditor from '../components/CodeEditor/CodeEditor';
import ExperimentSummary from '../components/ExperimentSummary/ExperimentSummary';
import ExperimentList from '../components/ExperimentList/ExperimentList';
import InstallSnippet from '../components/InstallSnippet/InstallSnippet';
import PreviewLinks from '../components/PreviewLinks/PreviewLinks';
import { EMPTY_EXPERIMENT, EXAMPLE_CODE, HOME_URL, SECTIONS, hasChanges } from '../domain/experiment';
import { getExperiments, saveExperiment, generatePreview } from '../services/config-api';

export default function Home() {
  const [experiments, setExperiments] = useState([]);
  const [draft, setDraft] = useState(null);
  const [variant, setVariant] = useState('A');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const saved = experiments.find(item => item.id === draft?.id);
  const dirty = hasChanges(draft, saved);

  useEffect(() => {
    const abort = new AbortController();
    getExperiments(abort.signal).then(({ experiments }) => {
      setExperiments(experiments);
      setDraft(experiments[0] || EMPTY_EXPERIMENT);
    }).catch(error => { if (error.name !== 'AbortError') setError(error.message); });
    return () => abort.abort();
  }, []);

  function select(item) {
    if (item === saved && !dirty) return;
    if (dirty && (draft?.id || draft?.name || draft?.variants.A || draft?.variants.B) &&
        !window.confirm('Descartar as alterações ainda não salvas?')) return;
    setDraft(item);
    setVariant('A');
    setStatus('');
    setError('');
  }
  function change(key, value) {
    setDraft(current => ({ ...current, [key]: value }));
    setStatus('');
    setError('');
  }
  function changeCode(code) { change('variants', { ...draft.variants, [variant]: code }); }
  function loadExample() {
    if (draft.variants.B.trim() && !window.confirm('Substituir o código da variante B pelo exemplo?')) return;
    change('variants', { ...draft.variants, B: EXAMPLE_CODE });
    setVariant('B');
    setStatus('Exemplo carregado na versão B. Salve para aplicar.');
  }
  async function save(event) {
    event.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setError('');
    setStatus('');
    try {
      const result = await saveExperiment(draft);
      setExperiments(result.experiments);
      setDraft(result.experiment);
      setStatus(result.experiment.enabled ? 'Teste ativo. Recarregue a página de teste.' : 'Rascunho salvo. Ative quando estiver pronto.');
    } catch (error) { setError(error.message); }
    finally { setSaving(false); }
  }

  return <>
    <header className="topbar"><div className="top-inner">
      <div className="identity"><span className="mark" aria-hidden="true"><i/><i/><i/></span><span>Painel A/B</span></div>
      <span className="environment"><span className="dot"/> Ambiente local</span>
    </div></header>
    <main className="workspace">
      <div className="hero">
        <div><p className="eyebrow">ESPAÇO DE TESTE</p><h1>Experimentos A/B</h1>
        <p>Crie testes na cópia local do Deixe Sua Marca, sem tracking.</p></div>
        <a className="button secondary preview" href={saved?.url || HOME_URL} target="_blank" rel="noopener">Abrir página de teste <span aria-hidden="true">↗</span></a>
      </div>
      <div className="workspace-grid">
        <div className="experiment-sidebar">
          <ExperimentList items={experiments} selectedId={draft?.id} onSelect={select} onCreate={() => select(EMPTY_EXPERIMENT)} disabled={!draft || saving} />
          <ExperimentSummary saved={saved} draft={draft} unavailable={Boolean(error)} sections={SECTIONS} />
        </div>
        <div className="editor-stack">
          <form onSubmit={save} aria-label="Configuração do experimento">
            <fieldset disabled={!draft || saving}>
              <SectionCard {...SECTIONS[0]}>
                <div className="experiment-fields">
                  <label className="field-label" htmlFor="name">Nome do teste</label>
                  <input id="name" required maxLength={80} value={draft?.name || ''} onChange={event => change('name', event.target.value)} placeholder="Ex.: Título da Home" />
                  <label className="field-label" htmlFor="url">URL exata</label>
                  <input id="url" name="url" type="url" required value={draft?.url || ''} onChange={event => change('url', event.target.value)} placeholder={HOME_URL} />
                  <label className="field-label" htmlFor="weight-b">Tráfego da versão B (%)</label>
                  <div className="traffic-controls">
                    <input id="weight-b" name="weightB" type="number" min={0} max={100} step={1} required value={draft?.weightB ?? 50} onChange={event => change('weightB', event.target.value === '' ? '' : Number(event.target.value))} />
                    <span className="traffic-split">A: {100 - (draft?.weightB || 0)}% · B: {draft?.weightB || 0}%</span>
                  </div>
                  <p className="hint">Só um teste pode ficar ativo por URL. Em 50/50, a escolha fica no navegador.</p>
                </div>
              </SectionCard>
              <SectionCard {...SECTIONS[1]} action={<button type="button" className="button secondary example" onClick={loadExample}>Carregar exemplo B</button>}>
                <CodeEditor variant={variant} code={draft?.variants[variant] || ''} enabled={draft?.enabled ?? false} onVariantChange={setVariant} onCodeChange={changeCode} onEnabledChange={value => change('enabled', value)} />
              </SectionCard>
            </fieldset>
            <div className="save-row">
              <div>
                <p className={error ? 'error' : 'save-note'} role={error ? 'alert' : 'status'}>
                  {error || status || (dirty ? 'Alterações não salvas' : draft ? 'Configuração atual salva' : 'Carregando configuração…')}
                </p>
                <p className="hint">Recarregue a página de teste depois de salvar.</p>
              </div>
              <button className="button primary" type="submit" disabled={!dirty || saving}>{saving ? 'Salvando…' : 'Salvar teste'}</button>
            </div>
          </form>
          <SectionCard {...SECTIONS[2]}><PreviewLinks key={saved?.id || "novo"} experimentId={saved?.id} onGenerate={generatePreview} /></SectionCard>
          <SectionCard {...SECTIONS[3]} className="install"><InstallSnippet /></SectionCard>
        </div>
      </div>
    </main>
  </>;
}
