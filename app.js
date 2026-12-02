'use strict';
const demo='variante,usuarios,conversoes\nA,10000,400\nB,10000,460\n';
const el=id=>document.getElementById(id);
const nf=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2,minimumFractionDigits:1});
const ni=new Intl.NumberFormat('pt-BR');
const pct=n=>nf.format(n)+'%';
function parse(text){
 const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/).filter(s=>s.trim());
 if(lines.length!==3) throw Error('O CSV precisa de um cabeçalho e exatamente duas linhas de dados.');
 const sep=lines[0].includes(';')?';':',';
 const cells=s=>s.split(sep).map(x=>x.trim().replace(/^"|"$/g,''));
 if(cells(lines[0]).map(x=>x.toLowerCase()).join(',')!=='variante,usuarios,conversoes') throw Error('Use o cabeçalho variante,usuarios,conversoes, nessa ordem.');
 const result={};
 for(const line of lines.slice(1)){
  const [v,u,c,...extra]=cells(line);
  const k=v.toUpperCase();
  if(!['A','B'].includes(k)||result[k]||extra.length||!/^\d+$/.test(u)||!/^\d+$/.test(c)) throw Error('Use uma linha A, uma linha B e contagens inteiras.');
  const users=Number(u), conversions=Number(c);
  if(!Number.isSafeInteger(users)||!Number.isSafeInteger(conversions)||users<1||conversions>users) throw Error('Os usuários precisam ser positivos, e as conversões não podem superar os usuários.');
  result[k]={users,conversions};
 }
 return result;
}
function measure({A,B}){
 const a=100*A.conversions/A.users,b=100*B.conversions/B.users,delta=b-a;
 return {a,b,delta,lift:a===0?null:100*delta/a};
}
function render(data,isDemo,filename){
 const {A,B}=data,{a,b,delta,lift}=measure(data);
 const signed=(n,unit)=>(n>0?'+':n<0?'−':'')+nf.format(Math.abs(n))+unit;
 el('report').textContent=isDemo?'Clique no simulador':'Conversão por variante';
 el('source').textContent=isDemo?'Exemplo fictício: clique no simulador.':'Arquivo local: '+filename;
 el('counts').textContent='A: '+ni.format(A.conversions)+' de '+ni.format(A.users)+' · B: '+ni.format(B.conversions)+' de '+ni.format(B.users);
 el('a').textContent=el('labelA').textContent=pct(a);el('b').textContent=el('labelB').textContent=pct(b);
 el('lift').textContent=lift===null?'N/D':signed(lift,'%');
 const scale=Math.max(a,b,0.01);el('barA').style.width=(a/scale*100)+'%';el('barB').style.width=(b/scale*100)+'%';
 el('summary').textContent='A taxa observada foi de '+pct(a)+' no controle A e '+pct(b)+' na variante B ('+signed(delta,' p.p.')+'). '+(isDemo?'A métrica é clique no simulador, não venda.':'O resultado descreve a amostra importada.');
 el('error').textContent='';el('feedback').textContent='';
}
if(typeof module!=='undefined') module.exports={parse,measure,demo};
if(typeof document!=='undefined'){
 render(parse(demo),true);
 el('file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>100000)throw Error('Use um CSV agregado de até 100 KB.');render(parse(await f.text()),false,f.name);}catch(err){el('error').textContent=err.message+' O último relatório válido foi mantido.';}});
 el('reset').onclick=()=>{el('file').value='';render(parse(demo),true);};
 el('csv').onclick=()=>{const url=URL.createObjectURL(new Blob([demo],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='exemplo-ab.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 el('print').onclick=()=>window.print();
 el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('summary').textContent);el('feedback').textContent='Resumo copiado.';}catch{el('feedback').textContent='O navegador bloqueou a cópia. Selecione o texto do resumo para copiar.';}};
}
