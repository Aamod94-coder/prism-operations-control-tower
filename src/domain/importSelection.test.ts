import { it, expect } from 'vitest';
import { createImportSelection } from './importSelection';
import { importPortfolio } from './csv';
import { readFileSync } from 'node:fs';
const file=(text:string)=>({name:'valid.csv',size:text.length,text:async()=>text});
it('invalidates a valid selection when an oversized file replaces it',async()=>{
 const s=createImportSelection();
 await s.select(0,file('old'));
 await s.select(0,{...file('bad'),size:2000001});
 expect(s.contents()[0]).toBeNull();
});
it('invalidates previous contents on read failure',async()=>{
 const s=createImportSelection();
 await s.select(0,file('old'));
 await s.select(0,{...file(''),text:async()=>{throw Error('read failed')}});
 expect(s.contents()[0]).toBeNull();
});
it('keeps the newest selection when reads finish out of order',async()=>{
 const s=createImportSelection();
 let finish!:(v:string)=>void;
 const old=s.select(0,{...file('old'),text:()=>new Promise<string>(r=>{finish=r})});
 expect(s.contents()[0]).toBeNull();
 await s.select(0,file('new'));
 finish('old'); await old;
 expect(s.contents()[0]).toBe('new');
});
it('exposes only current successful selections for validation',async()=>{
 const s=createImportSelection();
 await s.select(0,file('projects')); await s.select(1,file('workers')); await s.select(2,file('allocations'));
 expect(s.contents()).toEqual(['projects','workers','allocations']);
 let finish!:(v:string)=>void;
 const pending=s.select(1,{...file(''),text:()=>new Promise<string>(r=>{finish=r})});
 expect(s.contents()[1]).toBeNull();
 finish('replacement'); await pending;
 expect(s.contents()[1]).toBe('replacement');
});
it('rejects invalid replacement CSV and imports the latest valid selection',async()=>{
 const s=createImportSelection();
 const samples=['projects','workers','allocations'].map(n=>readFileSync('samples/'+n+'.csv','utf8'));
 for(let i=0;i<3;i++) await s.select(i,file(samples[i]));
 await s.select(0,file('invalid'));
 let values=s.contents();
 expect(importPortfolio(values[0]!,values[1]!,values[2]!,'2026-12-21').portfolio).toBeUndefined();
 await s.select(0,file(samples[0]));
 values=s.contents();
 expect(importPortfolio(values[0]!,values[1]!,values[2]!,'2026-12-21').portfolio?.projects.length).toBeGreaterThan(0);
});
