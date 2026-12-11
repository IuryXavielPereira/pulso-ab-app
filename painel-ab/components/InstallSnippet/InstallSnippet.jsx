import { useEffect, useRef, useState } from 'react';
import { PANEL_ORIGIN, createSnippet } from '../../domain/experiment';
import './install-snippet.css';

export default function InstallSnippet() {
  const [copied, setCopied] = useState('');
  const [origin, setOrigin] = useState(PANEL_ORIGIN);
  const snippetBox = useRef(null);
  const snippet = createSnippet(origin);

  useEffect(() => { setOrigin(window.location.origin); }, []);

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied('Snippet copiado.');
    } catch {
      snippetBox.current?.focus();
      snippetBox.current?.select();
      setCopied('Snippet selecionado. Use Ctrl+C para copiar.');
    }
  }

  return <>
    <div className="snippet-row">
      <input aria-label="Snippet de instalação" value={snippet} ref={snippetBox} readOnly />
      <button className="button secondary" type="button" onClick={copySnippet}>{copied === 'Snippet copiado.' ? 'Copiado' : 'Copiar snippet'}</button>
    </div>
    {copied && <p className="hint" role="status">{copied}</p>}
  </>;
}
