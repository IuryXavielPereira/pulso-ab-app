import './code-editor.css';
import { VARIANTS } from '../../domain/experiment';

export default function CodeEditor({ variant, code, enabled, onVariantChange, onCodeChange, onEnabledChange }) {
  const lines = code ? code.split(/\r?\n/).length : 0;
  return <>
    <div className="variant-picker" aria-label="Versão sendo editada">
      {VARIANTS.map(key => <button key={key} className="button secondary" type="button" aria-pressed={key === variant} onClick={() => onVariantChange(key)}>Versão {key}</button>)}
    </div>
    <div className="code-editor">
      <div className="code-bar"><label htmlFor="code">JavaScript · Versão {variant}</label><span>{lines} {lines === 1 ? 'linha' : 'linhas'}</span></div>
      <textarea id="code" name="code" rows={10} spellCheck={false} wrap="off" value={code} onChange={event => onCodeChange(event.target.value)} placeholder="// Sem código: mantém a página original." />
    </div>
    <label className="toggle-row">
      <span><strong>Ativar teste nesta URL</strong><small>Desative e salve para voltar à página original.</small></span>
      <input type="checkbox" role="switch" checked={enabled} onChange={event => onEnabledChange(event.target.checked)} />
    </label>
  </>;
}
