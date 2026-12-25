import { it, expect } from 'vitest';
import { seed } from './seed';
import { preview, resolve, load } from './state';
import { validatePortfolio } from './validation';
function recorded() {
 const p=seed();
 return resolve(p,preview(p,'Horizon','Orion',['W001'],'record-1'),'approved','2026-12-21T12:00:00Z');
}
it.each(['', '  ', null, 123, {}, []])('rejects malformed scenario ID %j', id=>{
 const p=recorded();
 Object.assign(p.history[0].scenario,{id});
 expect(()=>validatePortfolio(p)).toThrow();
 const raw=JSON.stringify(p);
 const result=load({getItem:()=>raw,setItem:()=>{throw Error('unexpected write')}});
 expect(result.recovered).toBe(true);
});
it('preserves valid historical records on load',()=>{
 const p=recorded(), raw=JSON.stringify(p);
 expect(load({getItem:()=>raw,setItem:()=>{}})).toEqual({portfolio:p,recovered:false});
});
