export const demo='variante,usuarios,conversoes\nControle,10000,400\nNova oferta,10000,460\n';
export function readRows(text,sep){
 let rows=[],row=[],field='',quoted=false,after=false;
 const cell=()=>{row.push(field.trim());field='';after=false;};
 const line=()=>{cell();if(row.some(Boolean))rows.push(row);row=[];};
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;after=true;}}else field+=c;continue;}
  if(c===sep){cell();continue;}if(c==='\n'){line();continue;}
  if(after){if(!/\s/.test(c))throw Error('Aspas em posição inválida.');continue;}
  if(c==='"'){if(field.trim())throw Error('Aspas em posição inválida.');field='';quoted=true;}else field+=c;
 }
 if(quoted)throw Error('O CSV tem aspas sem fechamento.');line();return rows;
}
export function readCsv(text){
 for(const sep of [',',';','\t']){
  try{
   const [headers,...rows]=readRows(text,sep);
   if(headers?.length>=3&&headers.every(Boolean)&&rows.length===2&&rows.every(r=>r.length===headers.length))return{headers,rows};
  }catch{}
 }
 throw Error('Envie um CSV com cabeçalho e duas linhas de dados: uma por variante. Use vírgula, ponto e vírgula ou tabulação.');
}
const names=[
 /^(variantes?|grupos?|variants?|groups?|variation|variacao|versao|arms?)$/,
 /^(usuarios?|users?|totalusers|n|visitors|visitantes|amostra|samplesize)$/,
 /^(conversoes?|conversions?|convertedusers|convertingusers|usuariosconvertidos|successes|sucessos)$/
];
export function infer(headers){
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 return names.map(pattern=>{
  const hits=headers.map((value,i)=>pattern.test(norm(value))?i:-1).filter(i=>i>=0);
  return hits.length===1?String(hits[0]):'';
 });
}
export function mapRows(rows,columns,control){
 if(columns.some(c=>c==='')||new Set(columns).size!==3)throw Error('Selecione três colunas diferentes.');
 const values=rows.map(row=>{
  const [name,u,c]=columns.map(i=>row[Number(i)]);
  const users=Number(u),conversions=Number(c);
  if(!name||!/^\d+$/.test(u)||!/^\d+$/.test(c)||!Number.isSafeInteger(users)||!Number.isSafeInteger(conversions)||users<1||conversions>users)throw Error('Use nomes de variante distintos, usuários inteiros positivos e conversões inteiras entre zero e o número de usuários. Não use separador de milhar.');
  return{name,users,conversions};
 });
 if(values[0].name===values[1].name)throw Error('As variantes precisam ter nomes distintos.');
 return control===1?[values[1],values[0]]:values;
}
function wilson(x,n){
 const z=1.959963984540054,z2=z*z,p=x/n,d=1+z2/n;
 const mid=(p+z2/(2*n))/d,m=z*Math.sqrt(p*(1-p)/n+z2/(4*n*n))/d;
 return [Math.max(0,mid-m),Math.min(1,mid+m)];
}
export function measure(a,b){
 const pa=a.conversions/a.users,pb=b.conversions/b.users,d=pb-pa;
 const [al,ah]=wilson(a.conversions,a.users),[bl,bh]=wilson(b.conversions,b.users);
 const lo=d-Math.hypot(pb-bl,ah-pa),hi=d+Math.hypot(bh-pb,pa-al);
 return {a:pa*100,b:pb*100,delta:d*100,lift:pa===0?null:d/pa*100,lo:lo*100,hi:hi*100,verdict:lo>0?'positive':hi<0?'negative':'uncertain'};
}
