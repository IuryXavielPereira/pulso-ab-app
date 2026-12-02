import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demo,readCsv,infer,mapRows,measure} from '../app/analysis.mjs';
test('exemplo: diferença, lift e intervalo',()=>{const c=readCsv(demo);const d=measure(...mapRows(c.rows,infer(c.headers),0));assert.equal(d.a,4);assert.ok(Math.abs(d.b-4.6)<1e-9);assert.ok(Math.abs(d.lift-15)<1e-9);assert.ok(d.lo>0&&d.lo<0.1&&d.hi>1.1&&d.hi<1.3);});
test('CSV com BOM, aspas, nomes diferentes, ponto e vírgula e colunas extras',()=>{const c=readCsv('\uFEFF"Users";"Campaign";"Conversions";"Variant"\r\n100;"Launch; BR";10;"Control"\r\n100;"Launch; BR";15;"Test"');assert.deepEqual(infer(c.headers),['3','0','2']);const d=measure(...mapRows(c.rows,infer(c.headers),1));assert.ok(Math.abs(d.delta+5)<1e-9);assert.equal(d.verdict,'uncertain');});
test('controle zero retorna lift indefinido e intervalo utilizável',()=>{const d=measure({users:100,conversions:0},{users:100,conversions:2});assert.equal(d.lift,null);assert.ok(d.lo<0&&d.hi>0);});
test('dados inválidos não entram no cálculo',()=>{assert.throws(()=>readCsv('A,B,C\n1,2,3'));assert.throws(()=>readCsv('A,B,C\n"z,1,0\nB,2,1'));assert.throws(()=>mapRows([['A','5','6'],['B','5','1']],['0','1','2'],0));assert.throws(()=>mapRows([['A','5','1'],['A','5','1']],['0','1','2'],0));assert.throws(()=>mapRows([['A','5','1'],['B','5','1']],['0','1','1'],0));});

