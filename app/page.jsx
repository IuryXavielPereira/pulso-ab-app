'use client';
import {useMemo,useRef,useState} from 'react';
import {demo,measure} from './analysis.mjs';
import {limit,importCsv,guess,guessMode,inspectVariants,calculate,mappingHelp,maxVariantOptions} from './importer.mjs';
const e=importCsv(demo),nf=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2}),ni=new Intl.NumberFormat('pt-BR');
const fmt=n=>nf.format(n), signed=n=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n));
const labels={aggregate:['Variante','Usuários expostos','Usuários convertidos'],people:['Variante','ID do usuário','Coluna de conversão'],events:['Variante','ID do usuário','Nome do evento']};
const verdict={positive:'B teve taxa maior no recorte',negative:'B teve taxa menor no recorte',uncertain:'O intervalo inclui zero'};
export default function Page(){
 const [data,setData]=useState(e),[mode,setMode]=useState('aggregate'),[cols,setCols]=useState(()=>guess(e.headers,'aggregate'));
 const [a,setA]=useState(''),[b,setB]=useState(''),[target,goal]=useState(''),[exposure,expose]=useState(''),[order,setOrder]=useState('');
 const [name,setName]=useState('Hero do simulador'),[metric,setMetric]=useState('Clique no simulador');
 const [file,setFile]=useState(''),[uploadError,setUploadError]=useState(''),[feedback,setFeedback]=useState('');
 const seq=useRef(0),picker=useRef(null);
 const variantColumn=cols[0];
 const {groups,tooMany}=useMemo(()=>inspectVariants(data.rows,variantColumn),[data,variantColumn]);
 const first=groups.includes(a)?a:groups.length===2?groups[0]:'',second=groups.includes(b)?b:groups.length===2?groups.find(v=>v!==first):'';
 const {analysis,error,result}=useMemo(()=>{try{const result=calculate(data.rows,cols,first,second,mode,target,exposure,order);return{analysis:measure(...result),result};}catch(err){return{error:err.message};}},[data,cols,first,second,mode,target,exposure,order]);
 const prompt=tooMany?'A coluna Variante tem mais de '+maxVariantOptions+' valores distintos. Escolha a coluna que identifica o grupo do teste, não o ID de cada usuário.':mappingHelp(data.headers,cols,labels[mode],mode);
 const m=analysis, title=name.trim()||(file?file.replace(/\.(csv|tsv)$/i,''):'Experimento sem título'), measureName=metric.trim()||(mode==='people'&&cols[2]!==''?data.headers[Number(cols[2])]:'Conversão');
 const interval=m?signed(m.lo)+' a '+signed(m.hi)+' p.p.':'';
 const summary=m?title+' | '+measureName+': '+result[0].name+' '+fmt(m.a)+'%; '+result[1].name+' '+fmt(m.b)+'%. Diferença de '+signed(m.delta)+' p.p. (IC 95%: '+interval+'). '+verdict[m.verdict]+'.':'';
 function reset(next,nextMode){setData(next);setMode(nextMode);setCols(guess(next.headers,nextMode));setA('');setB('');goal('');expose('');setOrder('');setFeedback('');}
 async function upload(event){
  const f=event.target.files?.[0];if(!f)return;const n=++seq.current;
  try{
   if(f.size>limit)throw Error('O limite de importação é de 10 MB.');
   const next=importCsv(await f.text());if(n!==seq.current)return;
   reset(next,guessMode(next.headers));setFile(f.name);setUploadError('');setName('');setMetric('');
  }catch(err){if(n===seq.current)setUploadError(err.message+' O arquivo anterior foi mantido.');}
  finally{if(n===seq.current&&picker.current)picker.current.value='';}
 }
 function sample(){seq.current++;if(picker.current)picker.current.value='';reset(e,'aggregate');setName('Hero do simulador');setMetric('Clique no simulador');setFile('');setUploadError('');}
 function download(){const url=URL.createObjectURL(new Blob([demo],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='pulso-ab-exemplo.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function copy(){try{await navigator.clipboard.writeText(summary);setFeedback('Resumo copiado.');}catch{setFeedback('Selecione o texto do resumo pra copiar.');}}
 const options=data.headers.map((h,j)=><option value={String(j)} key={j}>{h} (coluna {j+1})</option>);
 return <main><header><p className="eyebrow">Pulso A/B · MVP local</p><h1>Relatórios de experimentos A/B</h1><p>Importe seu arquivo, escolha as variantes e veja o resultado com a margem de incerteza.</p></header>
 <div className="layout"><section className="card input"><h2>Dados do experimento</h2>
 <label htmlFor="file"><strong>Importar CSV</strong></label><input id="file" ref={picker} type="file" accept=".csv,.tsv,text/csv" onChange={upload}/>
 <p className="note data">{file||'Exemplo fictício carregado'} · {ni.format(data.rows.length)} linhas</p><p className="error" role="alert">{uploadError}</p>
 <div className="actions"><button onClick={sample}>Usar exemplo</button><button onClick={download}>Baixar CSV modelo</button></div>
 <label className="field">Formato dos dados<select value={mode} onChange={e=>reset(data,e.target.value)}><option value="aggregate">Totais por variante</option><option value="people">Usuários com indicador de conversão</option><option value="events">Eventos com exposição e conversão</option></select></label>
 <fieldset><legend>Mapear colunas</legend>{labels[mode].map((label,i)=><label key={label} className="field">{label}<select value={cols[i]} onChange={e=>{setFeedback('');setCols(cols.map((v,j)=>i===j?e.target.value:v));if(i===0){setA('');setB('');}}}><option value="">Selecione uma coluna</option>{options}</select></label>)}
 <label className="field">Controle A<select disabled={tooMany} value={first} onChange={e=>{setA(e.target.value);setFeedback('');}}><option value="">Escolha uma variante</option>{groups.map(v=><option key={v}>{v}</option>)}</select></label>
 <label className="field">Comparar com B<select disabled={tooMany} value={second} onChange={e=>{setB(e.target.value);setFeedback('');}}><option value="">Escolha outra variante</option>{groups.map(v=><option key={v}>{v}</option>)}</select></label>
 {mode==='events'&&<><label className="field">Evento de exposição<input value={exposure} onChange={e=>expose(e.target.value)}/></label><label className="field">Evento de conversão<input value={target} onChange={e=>goal(e.target.value)}/></label><label className="field">Coluna de data/hora ou ordem<select value={order} onChange={e=>setOrder(e.target.value)}><option value="">Selecione uma coluna</option>{options}</select></label><small>Inclua todas as exposições do período. Só contamos conversões na exposição ou depois dela, dentro do recorte do CSV.</small></>}
 {tooMany&&<p className="error" role="alert">A coluna selecionada tem mais de {maxVariantOptions} valores distintos. Escolha a coluna do grupo do teste.</p>}</fieldset><label className="field">Nome do experimento<input maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label className="field">Métrica<input maxLength={100} value={metric} onChange={e=>setMetric(e.target.value)}/></label><small>O arquivo é processado no navegador. Se usar dados por pessoa, envie somente IDs pseudonimizados.</small></section>
 <section className="card report" aria-labelledby="report"><span className="tag">{file?'Prévia do relatório':'Relatório de exemplo'}</span><h2 id="report">{title}</h2><p className="note">{measureName}</p>
 {m?<><div className="stats">{result.map((v,i)=><div key={v.name} className="stat"><span>{i?'B':'A'} · {v.name}</span><strong>{fmt(i?m.b:m.a)}%</strong><span>{ni.format(v.conversions)} / {ni.format(v.users)}</span></div>)}<div className="stat"><span>Diferença B − A</span><strong>{signed(m.delta)} p.p.</strong><span>{m.lift===null?'Variação relativa indefinida':signed(m.lift)+'% relativo'}</span></div></div>
 <div className="bars" aria-label="Taxa observada por variante">{[['A',m.a],['B',m.b]].map(([label,v])=><div key={label} className="barrow"><span>{label}</span><div className="track"><div className="fill" style={{width:v/Math.max(m.a,m.b,.01)*100+'%'}}/></div><strong>{fmt(v)}%</strong></div>)}</div>
 <div className="insight"><strong>{verdict[m.verdict]}</strong><p>Intervalo de confiança de 95% da diferença: <b>{interval}</b>.</p></div><h3>Resumo para compartilhar</h3><p className="text" aria-live="polite">{summary}</p>
 <details open><summary>Como interpretar</summary><small>Intervalo Newcombe-Wilson. Pressupõe grupos independentes, uma conversão por pessoa e análise planejada de amostra fixa. Testes em andamento ou com alocação adaptativa pedem outra interpretação.</small></details>
 <div className="actions"><button className="primary" onClick={()=>window.print()}>Salvar PDF</button><button onClick={copy}>Copiar resumo</button></div><small aria-live="polite">{feedback}</small></>:<p className={prompt?"note":"error"} role="status">{prompt||error}</p>}</section></div><footer className="foot"><small>Beta local. Sem publicação, armazenamento remoto ou cobrança.</small></footer></main>;
}
