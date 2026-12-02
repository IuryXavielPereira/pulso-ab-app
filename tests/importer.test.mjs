import {test} from 'node:test';
import assert from 'node:assert/strict';
import {importCsv,guess,guessMode,calculate} from '../app/importer.mjs';
test('detecta e agrega arquivo detalhado, com aliases e colunas extras',()=>{const x=importCsv('userid;version;retention_7;extra\nx;gate_30;TRUE;q\ny;gate_30;false;q\nz;gate_40;FALSE;q'); assert.equal(guessMode(x.headers),'people');assert.deepEqual(calculate(x.rows,guess(x.headers,'people'),'gate_30','gate_40','people').map(v=>[v.users,v.conversions]),[[2,1],[1,0]]);});
test('eventos deduplicam e contam só conversão na exposição ou depois',()=>{const x=importCsv('version,userid,event_name,ts\nA,1,buy,1\nA,1,view,2\nA,2,view,1\nA,2,buy,2\nA,2,buy,3\nB,3,view,1\nB,4,buy,2');assert.deepEqual(calculate(x.rows,guess(x.headers,'events'),'A','B','events','buy','view','3').map(v=>[v.users,v.conversions]),[[2,1],[1,0]]);});
test('não soma totais repetidos e recusa atribuição cruzada',()=>{const x=importCsv('variante,usuarios,conversoes\nA,1,0\nB,1,1\nA,2,1');assert.throws(()=>calculate(x.rows,guess(x.headers,'aggregate'),'A','B','aggregate'));assert.throws(()=>calculate([['A','x','1'],['B','x','1']],['0','1','2'],'A','B','people'));});
test('permite selecionar duas variantes num arquivo com mais grupos',()=>{const x=importCsv('variante,usuarios,conversoes\nA,3,2\nB,2,1\nC,5,1');assert.deepEqual(calculate(x.rows,guess(x.headers,'aggregate'),'C','B','aggregate').map(v=>v.name),['C','B']);});

import {mappingHelp} from '../app/importer.mjs';
test('diz qual métrica falta sem adivinhar entre duas colunas',()=>{const h=['userid','version','retention_1','retention_7'];const cols=guess(h,'people');assert.deepEqual(cols,['1','0','']);assert.match(mappingHelp(h,cols,['Variante','ID do usuário','Coluna de conversão'],'people'),/retention_1 ou retention_7/);cols[2]='3';assert.equal(mappingHelp(h,cols,[],'people'),'');});

import {inspectVariants,maxVariantOptions} from '../app/importer.mjs';
test('não renderiza milhares de IDs como variantes e interrompe cedo',()=>{
 let inspected=0;
 function* rows(){for(let i=0;i<90189;i++){inspected++;yield [String(i)];}}
 assert.deepEqual(inspectVariants(rows(),'0'),{groups:[],tooMany:true});
 assert.equal(inspected,maxVariantOptions+1);
});
test('mantém as duas variantes normais mesmo em arquivo grande',()=>{
 const rows=Array.from({length:90189},(_,i)=>[i%2?'gate_40':'gate_30']);
 assert.deepEqual(inspectVariants(rows,'0'),{groups:['gate_30','gate_40'],tooMany:false});
 assert.deepEqual(inspectVariants(rows,''),{groups:[],tooMany:false});
});
