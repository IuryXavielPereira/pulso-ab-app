import { useRef, useState } from 'react';
import { VARIANTS } from '../../domain/experiment';
import './preview-links.css';

export default function PreviewLinks({ experimentId, onGenerate }) {
  const [pending, setPending] = useState('');
  const [link, setLink] = useState(null);
  const [status, setStatus] = useState('');
  const input = useRef(null);

  async function generate(variant) {
    setPending(variant);
    setLink(null);
    setStatus('');
    try { setLink(await onGenerate(experimentId, variant)); }
    catch (error) { setStatus(error.message); }
    finally { setPending(''); }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(link.url); setStatus('Link copiado.'); }
    catch {
      input.current?.focus();
      input.current?.select();
      setStatus('Link selecionado. Use Ctrl+C para copiar.');
    }
  }

  return <div className="preview-links">
    <p className="hint">Usa o código já salvo, mesmo em rascunho. Expira em 24 horas. Nesta demo, só abre neste computador.</p>
    <div className="preview-actions">
      {VARIANTS.map(variant => <button key={variant} type="button" className="button secondary" disabled={!experimentId || Boolean(pending)} onClick={() => generate(variant)}>
        {pending === variant ? 'Gerando…' : 'Gerar link de ' + variant}
      </button>)}
    </div>
    {!experimentId && <p className="hint">Salve o teste para liberar as prévias.</p>}
    {link && <div className="preview-result">
      <label className="field-label" htmlFor="preview-link">Prévia da versão {link.variant}</label>
      <input id="preview-link" ref={input} readOnly value={link.url} />
      <div className="preview-actions">
        <button className="button secondary" type="button" onClick={copy}>Copiar link</button>
        <a className="button secondary" href={link.url} target="_blank" rel="noopener noreferrer">Abrir prévia <span aria-hidden="true">↗</span></a>
      </div>
    </div>}
    {status && <p className="hint" role="status">{status}</p>}
  </div>;
}
