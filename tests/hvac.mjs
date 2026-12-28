import assert from 'node:assert/strict';
import {HVAC_CODES,searchHvac,setupHvac} from '../hvac-codes.js';
assert.ok(HVAC_CODES.length>=469);
assert.equal(new Set(HVAC_CODES.map(x=>x.brand+'|'+x.series+'|'+x.code)).size,HVAC_CODES.length);
assert.ok(searchHvac('E1','Midea').some(x=>x.category==='Comunicación'));
assert.ok(searchHvac('E1','Gree').some(x=>x.category==='Refrigerante'));
assert.equal(searchHvac('EC 07','Midea')[0].code,'EC07');
assert.equal(searchHvac('ch 05','LG')[0].code,'CH05');
assert.ok(searchHvac('sensor','','Sensores').every(x=>x.category==='Sensores'));
assert.equal(searchHvac('ZZZZ999').length,0);
assert.equal(new Set(HVAC_CODES.map(x=>x.brand)).size,10);
assert.equal(HVAC_CODES.filter(x=>x.brand==='Gree').length,198);
assert.ok(searchHvac('F0','Gree').length>=5);
assert.ok(searchHvac('F0','Gree').every(x=>x.code==='F0'&&x.category==='Refrigerante'&&x.checks.includes('termistor')));
assert.ok(searchHvac('Gree F0').length>=5);
assert.ok(searchHvac('Gree F0').every(x=>x.brand==='Gree'&&x.code==='F0'));
assert.ok(searchHvac('F0').some(x=>x.brand==='Midea'&&x.category==='Electricidad'));
assert.ok(searchHvac('F0').some(x=>x.brand==='Gree'&&x.category==='Refrigerante'));
assert.ok(searchHvac('Fo','Gree').length>0&&searchHvac('Fo','Gree').every(x=>x.code==='Fo'));
assert.equal(searchHvac('F0','Gree','','Vireo R32').length,1);
assert.equal(searchHvac('E9','Gree','','Livo GEN4 9–24k BTU')[0].category,'Estado');
assert.ok(searchHvac('11','Fujitsu').some(x=>x.category==='Comunicación'));
assert.ok(searchHvac('E554','Samsung').some(x=>x.category==='Refrigerante'));
assert.ok(searchHvac('E7','Haier').some(x=>x.category==='Comunicación'));
assert.ok(searchHvac('P5','Mitsubishi Electric').some(x=>x.category==='Drenaje'));
assert.ok(searchHvac('E5','Friedrich').some(x=>x.category==='Inverter'));
assert.ok(searchHvac('H2','Gree').some(x=>x.meaning.includes('electrostática')));
assert.equal(searchHvac('!!!').length,0);
assert.ok(HVAC_CODES.every(x=>x.brand&&x.series&&x.code&&x.meaning&&/^https:\/\//.test(x.source)));
// Simula los controles reales sin cargar datos privados ni autenticarse.
class MockControl {
 constructor(){this.value='';this.options=[];this.listeners={};}
 add(opt){this.options.push(opt);}
 replaceChildren(...opts){this.options=opts;this.value=opts[0]?.value||'';}
 addEventListener(event,fn){this.listeners[event]=fn;}
 fire(event){this.listeners[event]();}
}
globalThis.Option=class {constructor(text,value){this.text=text;this.value=value;}};
const controls=Object.fromEntries(['hvacQuery','hvacBrand','hvacSeries','hvacCategory','hvacClear','hvacMore','hvacResults','hvacCount'].map(id=>[id,new MockControl()]));
setupHvac(id=>controls[id],s=>String(s));
assert.ok(controls.hvacBrand.options.some(x=>x.value==='Gree'));
controls.hvacBrand.value='Gree';controls.hvacBrand.fire('change');
assert.ok(controls.hvacSeries.options.some(x=>x.value==='Vireo R32'));
assert.ok(!controls.hvacSeries.options.some(x=>x.value.startsWith('Mr. Slim')));
controls.hvacQuery.value='F0';controls.hvacQuery.fire('input');
assert.ok(controls.hvacResults.innerHTML.includes('Protección')&&controls.hvacResults.innerHTML.includes('termistor')&&!controls.hvacResults.innerHTML.includes('Midea'));
controls.hvacSeries.value='Vireo R32';controls.hvacSeries.fire('change');
assert.match(controls.hvacCount.textContent,/^1 coincidencias/);
controls.hvacBrand.value='Samsung';controls.hvacBrand.fire('change');
assert.equal(controls.hvacSeries.value,'');
controls.hvacClear.fire('click');
assert.equal(controls.hvacQuery.value,'');
assert.equal(controls.hvacBrand.value,'');
assert.equal(controls.hvacMore.hidden,false);
console.log('HVAC: '+HVAC_CODES.length+' referencias; cobertura, filtros y controles verificados');
