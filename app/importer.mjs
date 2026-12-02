import {readRows} from './analysis.mjs';
export const limit=10*1024*1024;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const key=s=>norm(s).replace(/[^a-z0-9]/g,'');
export function importCsv(text){
 const candidates=[];
 for(const sep of [',',';','\t']){
  try {
   const [headers,...rows]=readRows(text,sep);
   if(headers?.length>=3&&headers.every(Boolean)&&rows.length>=2&&rows.every(r=>r.length===headers.length))candidates.push({headers,rows});
  }catch{}
 }
 if(candidates.length!==1)throw Error(candidates.length?'Separador ambíguo. Exporte o arquivo com um único separador.':'Não consegui ler a tabela. Use CSV UTF-8 com cabeçalho na primeira linha e linhas com o mesmo número de colunas.');
 return candidates[0];
}
const group=/^(variant|variante|variation|variacao|version|versao|group|grupo|arm|experimentvariant)s?$/;
const id=/^(userid|userpseudoid|idusuario|participantid|playerid|visitorid|idparticipante)$/;
const users=/^(users?|usuarios?|totalusers|visitors|visitantes|sample(size)?|amostra|n|exposedusers)$/;
const success=/^(conversoes?|conversions?|convertedusers|convertingusers|usuariosconvertidos|successes|sucessos)$/;
const flag=/^(converted|didconvert|converteu|retained|retention[0-9]*|convertedflag|conversionflag)$/;
const event=/^(eventname|event|evento|nomeevento)$/;
function find(headers,re){const hits=headers.map((v,i)=>re.test(key(v))?String(i):'').filter(Boolean);return hits.length===1?hits[0]:'';}
export function guess(headers,mode){
 return [group,mode==='aggregate'?users:id,mode==='aggregate'?success:mode==='events'?event:flag].map(re=>find(headers,re));
}
export function guessMode(headers){
 if(find(headers,id)!=='')return find(headers,event)!==''?'events':'people';
 return 'aggregate';
}
export const maxVariantOptions = 100;
export function inspectVariants(rows,col){
 if(col==='')return {groups:[],tooMany:false};
 const groups=new Set(),index=Number(col);
 for(const row of rows){
  if(row[index])groups.add(row[index]);
  if(groups.size>maxVariantOptions)return {groups:[],tooMany:true};
 }
 return {groups:[...groups],tooMany:false};
}
const yes=['true','1','yes','sim','verdadeiro','y'];
const no=['false','0','no','nao','falso','n'];
function int(v){return /^\d+$/.test(v)&&Number.isSafeInteger(Number(v))?Number(v):NaN;}
export function calculate(rows,cols,a,b,mode,target='',exposure='',orderCol=''){
 if(cols.some(c=>c==='')||new Set(cols).size!==3)throw Error('Mapeie três colunas diferentes.');
 if(!a||!b||a===b)throw Error('Escolha duas variantes diferentes para comparar.');
 const pair=[a,b],out=pair.map(name=>({name,users:0,conversions:0}));
 const order=orderCol===''?null:Number(orderCol);
 if(mode==='events'&&(!target.trim()||!exposure.trim()||target.trim()===exposure.trim()||order===null||cols.includes(orderCol)))throw Error('Informe exposição, conversão e uma coluna de data/hora ou ordem diferente das outras.');
 const ids=new Map();
 const scans=new Map();
 for(const row of rows){
  const [name,x,y]=cols.map(i=>row[Number(i)]);
  if(!pair.includes(name))continue;
  const dest=out[pair.indexOf(name)];
  if(mode==='aggregate'){
   if(dest.users)throw Error('A variante tem mais de uma linha agregada. Use totais únicos por variante para não contar pessoas duas vezes.');
   const n=int(x),c=int(y);
   if(!Number.isFinite(n)||!Number.isFinite(c)||n<1||c>n)throw Error('Usuários e conversões devem ser contagens inteiras válidas, sem separador de milhar.');
   dest.users=n;dest.conversions=c;continue;
  }
  if(!x)throw Error('Há linha sem ID de usuário nas variantes selecionadas.');
  const prev=ids.get(x);
  if(prev&&prev!==name)throw Error('Há usuário nas duas variantes. Confira a atribuição antes de calcular.');
  ids.set(x,name);
  let item=scans.get(x);
  if(!item){item={dest,converted:false,firstExposure:Infinity,lastConversion:-Infinity};scans.set(x,item);}
  if(mode==='people'){
   const v=norm(y);
   if(!yes.includes(v)&&!no.includes(v))throw Error('A coluna de conversão precisa indicar sim/não, true/false ou 1/0. Valores vazios não viram zero.');
   if(item.seen!==undefined&&item.seen!==yes.includes(v))throw Error('Um mesmo usuário tem valores de conversão conflitantes.');
   item.seen=yes.includes(v);
  }else if(y===target.trim()||y===exposure.trim()){
   const t=row[order];const when=/^\d+$/.test(t)?Number(t):/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/i.test(t)?Date.parse(t):NaN;
   if(!Number.isFinite(when))throw Error('Ordem inválida. Use números inteiros ou data ISO com fuso.');
   if(y===exposure.trim())item.firstExposure=Math.min(item.firstExposure,when);
   else item.lastConversion=Math.max(item.lastConversion,when);
  }
 }
 for(const item of scans.values()){
  if(mode==='events'&&!Number.isFinite(item.firstExposure))continue;
  item.dest.users++;
  if(mode==='people'?item.seen:item.lastConversion>=item.firstExposure)item.dest.conversions++;
 }
 if(out.some(x=>!x.users))throw Error('Não encontrei usuários expostos nas duas variantes selecionadas.');
 return out;
}

export function mappingHelp(headers,cols,labels,mode){
 const missing=cols.map((value,i)=>value===''?i:-1).filter(i=>i>=0);
 if(!missing.length)return '';
 const fields=missing.map(i=>labels[i]).join(', ');
 if(mode==='people'&&missing.length===1&&missing[0]===2){
  const candidates=headers.filter(v=>flag.test(key(v))).slice(0,6);
  return 'Escolha a coluna de conversão'+(candidates.length?' ('+candidates.join(' ou ')+')':'')+'.';
 }
 return 'Falta escolher: '+fields+'.';
}
